"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useDeviceCapability } from "./DeviceCapabilityProvider";

interface MilestoneExhibit {
  id: string;
  index: string;
  year: string;
  metric: string;
  title: string;
  outcome: string;
  src: string;
}

const MILESTONE_EXHIBITS: MilestoneExhibit[] = [
  {
    id: "naac-accreditation",
    index: "01",
    year: "2024",
    metric: "NAAC A+ (3.54)",
    title: "Autonomous Institutional Accreditation",
    outcome: "Highest grade awarded in the college's six-decade history.",
    src: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&h=1350&q=80",
  },
  {
    id: "robotics-centre",
    index: "02",
    year: "2023",
    metric: "₹18.4 Cr",
    title: "Centre for Autonomous Robotics",
    outcome: "AICTE & DST-funded interdisciplinary research bay.",
    src: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&h=1350&q=80",
  },
  {
    id: "global-alliances",
    index: "03",
    year: "2022",
    metric: "45+ MoUs",
    title: "Global Industry & Academic Alliances",
    outcome: "Joint labs with Pune manufacturing leaders and European universities.",
    src: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&h=1350&q=80",
  },
  {
    id: "doctoral-ecosystem",
    index: "04",
    year: "2021",
    metric: "140+ Papers",
    title: "Doctoral Research & Patent Ecosystem",
    outcome: "Expanded Ph.D. research centre with 14 granted engineering patents.",
    src: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&h=1350&q=80",
  },
  {
    id: "curriculum-reform",
    index: "05",
    year: "2020",
    metric: "94.6%",
    title: "Outcome-Based Curriculum Reform",
    outcome: "Project-first engineering syllabus lifting core placements.",
    src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&h=1350&q=80",
  },
  {
    id: "central-library",
    index: "06",
    year: "2019",
    metric: "12,000+",
    title: "Central Innovation & Heritage Library",
    outcome: "24/7 digital archive and commons serving alumni & scholars.",
    src: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&h=1350&q=80",
  },
];

// Render 12 caption slots (2 full wrapped sets) so wrapped edges stay populated smoothly
const CAPTION_SLOTS = Array.from({ length: 12 }, (_, slot) => ({
  slot,
  exhibit: MILESTONE_EXHIBITS[slot % MILESTONE_EXHIBITS.length],
}));

function tileHash(seed: number, x: number, y: number): number {
  const n = Math.sin(seed * 127.1 + x * 311.7 + y * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function createLoadingCanvas(
  exhibit: MilestoneExhibit,
  isDark: boolean
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 600;
  c.height = 900;
  const g = c.getContext("2d");
  if (!g) return c;

  g.fillStyle = isDark ? "#14161D" : "#EAE5D9";
  g.fillRect(0, 0, c.width, c.height);

  g.strokeStyle = isDark
    ? "rgba(244, 241, 234, 0.12)"
    : "rgba(20, 22, 29, 0.12)";
  g.lineWidth = 1;
  g.strokeRect(36, 36, 528, 828);

  g.fillStyle = isDark ? "#D4AF37" : "#9A7418";
  g.font = "500 20px sans-serif";
  g.fillText(`${exhibit.index}  ·  ${exhibit.year}`, 64, 92);

  g.fillStyle = isDark ? "#F4F1EA" : "#14161D";
  g.font = "500 32px Georgia, serif";
  g.fillText(exhibit.metric, 64, 780);
  return c;
}

export default function MilestonesGallery() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snapTrackRef = useRef<HTMLDivElement | null>(null);
  const captionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const { isMobile, isTabletOrTouch, reducedMotion } = useDeviceCapability();

  const imagesRef = useRef<Array<HTMLImageElement | HTMLCanvasElement>>([]);
  const loadedFlagsRef = useRef<boolean[]>(
    MILESTONE_EXHIBITS.map(() => false)
  );

  const isInViewRef = useRef(true);
  const isDraggingRef = useRef(false);
  const arrowPauseUntilRef = useRef(0);
  const driftFactorRef = useRef(1); // smoothly ramps 0 <-> 1 after drag or arrow click

  const themeRef = useRef({
    bg: "#0B0C10",
    border: "rgba(244, 241, 234, 0.14)",
    isDark: true,
  });

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [snapIndex, setSnapIndex] = useState(0);
  const useFallbackLayout = isMobile || isTabletOrTouch || reducedMotion;

  // Horizontal track motion value + spring inertia
  const scrollX = useMotionValue(0);
  const smoothScrollX = useSpring(scrollX, {
    stiffness: 120,
    damping: 24,
    mass: 0.9,
  });

  // 28px circular DRAG cursor spring
  const cursorRawX = useMotionValue(-100);
  const cursorRawY = useMotionValue(-100);
  const cursorX = useSpring(cursorRawX, { stiffness: 320, damping: 28, mass: 0.4 });
  const cursorY = useSpring(cursorRawY, { stiffness: 320, damping: 28, mass: 0.4 });

  // Sync canvas background & border colors from active computed CSS theme
  const syncThemeColors = useCallback(() => {
    const section = sectionRef.current;
    const isDark = document.documentElement.classList.contains("dark");
    const computedBg = section
      ? getComputedStyle(section).backgroundColor
      : isDark
      ? "#0B0C10"
      : "#F5F2EB";

    themeRef.current = {
      bg: computedBg || (isDark ? "#0B0C10" : "#F5F2EB"),
      border: isDark
        ? "rgba(244, 241, 234, 0.14)"
        : "rgba(20, 22, 29, 0.16)",
      isDark,
    };

    MILESTONE_EXHIBITS.forEach((exhibit, idx) => {
      if (!loadedFlagsRef.current[idx]) {
        imagesRef.current[idx] = createLoadingCanvas(exhibit, isDark);
      }
    });
  }, []);

  useEffect(() => {
    syncThemeColors();
    const observer = new MutationObserver(() => {
      requestAnimationFrame(syncThemeColors);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, [syncThemeColors]);

  // Scroll native snap track to a specific exhibit card
  const scrollSnapTo = useCallback((idx: number) => {
    const track = snapTrackRef.current;
    if (!track) return;
    const clamped =
      (idx + MILESTONE_EXHIBITS.length) % MILESTONE_EXHIBITS.length;
    const card = track.children[clamped] as HTMLElement | undefined;
    if (card) {
      card.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
      setSnapIndex(clamped);
    }
  }, []);

  const handleSnapScroll = () => {
    const track = snapTrackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    Array.from(track.children).forEach((child, idx) => {
      const el = child as HTMLElement;
      const elCenter = el.offsetLeft + el.clientWidth / 2;
      const dist = Math.abs(elCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setSnapIndex(closest);
  };

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    imagesRef.current = MILESTONE_EXHIBITS.map((exhibit) =>
      createLoadingCanvas(exhibit, isDark)
    );

    MILESTONE_EXHIBITS.forEach((exhibit, idx) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        imagesRef.current[idx] = img;
        loadedFlagsRef.current[idx] = true;
      };
      img.src = exhibit.src;
    });
  }, []);

  // Compact single-viewport-friendly card proportions (~2:3 ratio)
  const getMetrics = useCallback((viewWidth: number) => {
    const maxCardH = Math.min(Math.max(window.innerHeight * 0.5, 300), 420);
    const cardW = Math.min(Math.max(Math.round(maxCardH / 1.48), 210), 290);
    const cardH = Math.round(cardW * 1.48);
    const gap = Math.max(Math.round(viewWidth * 0.03), 26);
    const stride = cardW + gap;
    const totalW = stride * MILESTONE_EXHIBITS.length;
    return { cardW, cardH, gap, stride, totalW };
  }, []);

  const stepBy = useCallback(
    (deltaCards: number) => {
      const canvas = canvasRef.current;
      const viewW = canvas ? canvas.clientWidth : window.innerWidth;
      const { stride } = getMetrics(viewW);
      arrowPauseUntilRef.current = performance.now() + 650;
      scrollX.set(scrollX.get() + deltaCards * stride);
    },
    [getMetrics, scrollX]
  );

  // DPR-scaled HTML5 2D canvas + auto-drift + direct DOM-ref moving captions
  useEffect(() => {
    if (useFallbackLayout) return;

    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let lastTime = performance.now();

    const resize = () => {
      width = wrapper.clientWidth;
      const { cardH } = getMetrics(width);
      height = cardH + 16;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(wrapper);

    resize();
    window.addEventListener("resize", resize);

    const TILE = 16;
    const AUTO_DRIFT_PX_PER_SEC = 41.4; // 15% faster continuous drift (36 * 1.15)

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isInViewRef.current && width > 0 && height > 0) {
        // Pause ONLY while actively dragging or during Prev/Next arrow impulse (NO hover pause)
        const targetDrift =
          isDraggingRef.current || now < arrowPauseUntilRef.current ? 0 : 1;
        driftFactorRef.current += (targetDrift - driftFactorRef.current) * Math.min(1, dt * 4);

        if (driftFactorRef.current > 0.005) {
          scrollX.set(scrollX.get() - AUTO_DRIFT_PX_PER_SEC * driftFactorRef.current * dt);
        }

        const { cardW, cardH, stride, totalW } = getMetrics(width);
        const topY = (height - cardH) / 2;

        // Center 54% clear zone; outer 23% left/right dissolve into 16×16px tiles
        const edgeBand = width * 0.23;
        const leftSafe = edgeBand;
        const rightSafe = width - edgeBand;
        const currentOffset = smoothScrollX.get();
        const { bg, border } = themeRef.current;

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Normalize base offset modulo totalW for caption slot wrapping
        const wrappedOffset = ((currentOffset % totalW) + totalW) % totalW;

        // Update canvas cards + pixel-locked moving caption slots (zero React re-renders)
        let slotIdx = 0;
        const startCopy = Math.floor((-wrappedOffset - totalW * 0.5) / totalW);

        for (let copy = startCopy; copy < startCopy + 2; copy++) {
          for (let i = 0; i < MILESTONE_EXHIBITS.length; i++) {
            // Find wrapped X spanning smoothly across viewport
            let x =
              width / 2 - cardW / 2 + copy * totalW + i * stride + wrappedOffset;
            while (x < -totalW * 0.65) x += totalW * 2;
            while (x > width + totalW * 0.65) x -= totalW * 2;

            // Update matching caption div directly via ref
            const captionEl = captionRefs.current[slotIdx];
            slotIdx++;
            if (captionEl) {
              const cardCenter = x + cardW / 2;
              let capOpacity = 1;
              if (cardCenter < leftSafe + cardW * 0.35) {
                capOpacity = Math.max(
                  0,
                  Math.min(1, (x + cardW - leftSafe * 0.35) / (edgeBand + cardW * 0.35))
                );
              } else if (cardCenter > rightSafe - cardW * 0.35) {
                capOpacity = Math.max(
                  0,
                  Math.min(1, (width - x - leftSafe * 0.35) / (edgeBand + cardW * 0.35))
                );
              }

              captionEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
              captionEl.style.width = `${cardW}px`;
              captionEl.style.opacity =
                x + cardW < -80 || x > width + 80 ? "0" : capOpacity.toFixed(3);
            }

            if (x + cardW < -130 || x > width + 130) continue;

            const media = imagesRef.current[i];
            if (!media) continue;

            const mediaW =
              media instanceof HTMLImageElement
                ? media.naturalWidth || 600
                : media.width;
            const mediaH =
              media instanceof HTMLImageElement
                ? media.naturalHeight || 900
                : media.height;

            const srcAspect = mediaW / mediaH;
            const dstAspect = cardW / cardH;
            let cropX = 0;
            let cropY = 0;
            let cropW = mediaW;
            let cropH = mediaH;

            if (srcAspect > dstAspect) {
              cropW = mediaH * dstAspect;
              cropX = (mediaW - cropW) / 2;
            } else {
              cropH = mediaW / dstAspect;
              cropY = (mediaH - cropH) / 2;
            }

            // Crisp interior region inside center 54% clear zone
            const solidLeft = Math.max(x, leftSafe);
            const solidRight = Math.min(x + cardW, rightSafe);

            if (solidRight > solidLeft) {
              const sLeftFrac = (solidLeft - x) / cardW;
              const sWidthFrac = (solidRight - solidLeft) / cardW;
              ctx.globalAlpha = 1;
              ctx.drawImage(
                media,
                cropX + sLeftFrac * cropW,
                cropY,
                sWidthFrac * cropW,
                cropH,
                solidLeft,
                topY,
                solidRight - solidLeft,
                cardH
              );

              ctx.strokeStyle = border;
              ctx.lineWidth = 1;
              ctx.strokeRect(solidLeft, topY, solidRight - solidLeft, cardH);
            }

            // Outer 23% left/right edge pixel dissolve into 16×16px tiles
            const dissolveBands: Array<{
              start: number;
              end: number;
              dir: -1 | 1;
            }> = [];

            if (x < leftSafe) {
              dissolveBands.push({
                start: x,
                end: Math.min(x + cardW, leftSafe),
                dir: -1,
              });
            }
            if (x + cardW > rightSafe) {
              dissolveBands.push({
                start: Math.max(x, rightSafe),
                end: x + cardW,
                dir: 1,
              });
            }

            for (const band of dissolveBands) {
              const colsStart = Math.floor((band.start - x) / TILE);
              const colsEnd = Math.ceil((band.end - x) / TILE);
              const rows = Math.ceil(cardH / TILE);

              for (let col = colsStart; col < colsEnd; col++) {
                const localX = col * TILE;
                const tileW = Math.min(TILE, cardW - localX);
                if (tileW <= 0) continue;

                const screenX = x + localX;
                const tileCenterX = screenX + tileW / 2;
                const pastEdge =
                  band.dir === -1
                    ? (leftSafe - tileCenterX) / edgeBand
                    : (tileCenterX - rightSafe) / edgeBand;

                for (let row = 0; row < rows; row++) {
                  const localY = row * TILE;
                  const tileH = Math.min(TILE, cardH - localY);
                  if (tileH <= 0) continue;

                  const normalizedY =
                    (localY + tileH / 2 - cardH / 2) / (cardH / 2);
                  const cornerBias = 0.18 * normalizedY * normalizedY;
                  const noise = tileHash(i + 1, col, row) * 0.35;
                  const d = Math.max(
                    0,
                    Math.min(1, pastEdge + cornerBias + noise - 0.12)
                  );

                  if (d <= 0.25) {
                    ctx.globalAlpha = 1;
                    ctx.drawImage(
                      media,
                      cropX + (localX / cardW) * cropW,
                      cropY + (localY / cardH) * cropH,
                      (tileW / cardW) * cropW,
                      (tileH / cardH) * cropH,
                      screenX,
                      topY + localY,
                      tileW + 0.4,
                      tileH + 0.4
                    );
                  } else if (d < 0.95) {
                    const t = (d - 0.25) / 0.7;
                    const scale = 1 - t * 0.72;
                    const scatterX = band.dir * t * t * 95;
                    const scatterY = (tileHash(i + 7, row, col) - 0.5) * t * 42;

                    const dw = tileW * scale;
                    const dh = tileH * scale;
                    const dx = screenX + (tileW - dw) / 2 + scatterX;
                    const dy = topY + localY + (tileH - dh) / 2 + scatterY;

                    ctx.globalAlpha = Math.max(0, 1 - t);
                    ctx.drawImage(
                      media,
                      cropX + (localX / cardW) * cropW,
                      cropY + (localY / cardH) * cropH,
                      (tileW / cardW) * cropW,
                      (tileH / cardH) * cropH,
                      dx,
                      dy,
                      dw,
                      dh
                    );
                  }
                }
              }
            }

            ctx.globalAlpha = 1;
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      observer.disconnect();
    };
  }, [getMetrics, scrollX, smoothScrollX, useFallbackLayout]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startScroll: scrollX.get(),
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
    };
    isDraggingRef.current = true;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    cursorRawX.set(event.clientX - rect.left);
    cursorRawY.set(event.clientY - rect.top);

    const drag = dragStateRef.current;
    if (!drag.active) return;

    const now = performance.now();
    const dt = Math.max(now - drag.lastTime, 1);
    const dx = event.clientX - drag.lastX;
    drag.velocity = dx / dt;
    drag.lastX = event.clientX;
    drag.lastTime = now;

    scrollX.set(drag.startScroll + (event.clientX - drag.startX) * 1.15);
  };

  const handlePointerUp = () => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    drag.active = false;
    isDraggingRef.current = false;
    setIsDragging(false);

    const momentum = drag.velocity * 240;
    scrollX.set(scrollX.get() + momentum);
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      event.preventDefault();
      scrollX.set(scrollX.get() - event.deltaX * 1.2);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="milestones"
      aria-label="Institutional Milestones"
      className="w-full scroll-mt-20 border-y border-hairline bg-obsidian py-10 transition-colors duration-500 md:py-14"
    >
      {/* Header Strip — compact for clean single-viewport fit */}
      <div className="mx-auto mb-5 flex max-w-[1400px] flex-col justify-between gap-4 px-6 sm:flex-row sm:items-end md:mb-6 md:px-12">
        <div>
          <p className="text-[12px] font-medium tracking-[0.06em] text-champagne">
            02 / Institutional Milestones
          </p>
          <h2 className="mt-1.5 font-serif text-[clamp(1.85rem,3.2vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.02em] text-ivory">
            Defining Moments, 2018&ndash;Present
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden text-[12px] text-muted md:inline">
            {useFallbackLayout ? "Swipe or use arrows" : "Drag or scroll horizontally"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                useFallbackLayout ? scrollSnapTo(snapIndex - 1) : stepBy(1)
              }
              aria-label="Previous milestone"
              className="flex h-11 w-11 items-center justify-center rounded-none border border-hairline bg-transparent text-ivory transition-colors hover:border-champagne hover:text-champagne md:h-9 md:w-9"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                useFallbackLayout ? scrollSnapTo(snapIndex + 1) : stepBy(-1)
              }
              aria-label="Next milestone"
              className="flex h-11 w-11 items-center justify-center rounded-none border border-hairline bg-transparent text-ivory transition-colors hover:border-champagne hover:text-champagne md:h-9 md:w-9"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Pixel-Dissolve Canvas + Pixel-Locked Moving Captions */}
      {!useFallbackLayout ? (
        <div
          ref={wrapperRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerEnter={() => setIsHovering(true)}
          onPointerLeave={() => {
            setIsHovering(false);
            handlePointerUp();
          }}
          onWheel={handleWheel}
          className="relative w-full select-none overflow-hidden touch-pan-y md:cursor-none"
        >
          <canvas ref={canvasRef} className="block w-full" />

          {/* Per-card moving captions travelling 1:1 underneath each canvas image */}
          <div className="pointer-events-none relative mt-3.5 h-[132px] w-full overflow-hidden">
            {CAPTION_SLOTS.map(({ slot, exhibit }) => (
              <div
                key={slot}
                ref={(el) => {
                  captionRefs.current[slot] = el;
                }}
                style={{ opacity: 0 }}
                className="absolute left-0 top-0 text-left will-change-[transform,opacity]"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums lining-nums">
                  <span className="text-muted">{exhibit.index}</span>
                  <span className="text-muted/60">&middot;</span>
                  <span className="text-muted">{exhibit.year}</span>
                  <span className="text-muted/60">&middot;</span>
                  <span className="font-semibold text-champagne">
                    {exhibit.metric}
                  </span>
                </div>
                <h3 className="mt-1 whitespace-normal break-words font-serif text-base font-medium leading-snug text-ivory md:text-lg">
                  {exhibit.title}
                </h3>
                <p className="mt-1 whitespace-normal text-xs leading-relaxed text-muted">
                  {exhibit.outcome}
                </p>
              </div>
            ))}
          </div>

          {/* 28px spring-followed circular DRAG cursor ring */}
          <motion.div
            aria-hidden="true"
            style={{
              x: cursorX,
              y: cursorY,
              translateX: "-50%",
              translateY: "-50%",
            }}
            animate={{
              opacity: isHovering ? 1 : 0,
              scale: isDragging ? 0.85 : 1,
            }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none absolute left-0 top-0 hidden h-7 w-7 items-center justify-center rounded-full border border-champagne bg-obsidian/55 backdrop-blur-[2px] md:flex"
          >
            <span className="text-[6.5px] font-semibold tracking-[0.12em] text-ivory">
              DRAG
            </span>
          </motion.div>
        </div>
      ) : (
        /* Native CSS horizontal snap-scroll track for tablet, mobile, touch & reduced motion */
        <div>
          <div
            ref={snapTrackRef}
            onScroll={handleSnapScroll}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:gap-6 sm:px-12"
          >
            {MILESTONE_EXHIBITS.map((exhibit) => (
              <figure
                key={exhibit.id}
                className="w-[84vw] max-w-[320px] shrink-0 snap-center rounded-none border border-hairline bg-surface sm:w-[44vw] sm:max-w-[340px]"
              >
                <div className="aspect-[2/3] w-full overflow-hidden bg-obsidian">
                  <img
                    src={exhibit.src}
                    alt={exhibit.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <figcaption className="border-t border-hairline px-4 py-3.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums lining-nums">
                    <span className="text-muted">{exhibit.index}</span>
                    <span className="text-muted/60">&middot;</span>
                    <span className="text-muted">{exhibit.year}</span>
                    <span className="text-muted/60">&middot;</span>
                    <span className="font-semibold text-champagne">
                      {exhibit.metric}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-normal break-words font-serif text-base leading-snug text-ivory">
                    {exhibit.title}
                  </p>
                  <p className="mt-1 whitespace-normal text-xs leading-relaxed text-muted">
                    {exhibit.outcome}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Dot Indicators */}
          <div className="mt-3 flex items-center justify-center gap-2 px-6">
            {MILESTONE_EXHIBITS.map((exhibit, idx) => (
              <button
                key={exhibit.id}
                type="button"
                aria-label={`View milestone ${exhibit.index}: ${exhibit.title}`}
                onClick={() => scrollSnapTo(idx)}
                className={`h-1.5 rounded-none transition-all duration-300 ${
                  idx === snapIndex
                    ? "w-7 bg-champagne"
                    : "w-2 bg-hairline hover:bg-muted"
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
