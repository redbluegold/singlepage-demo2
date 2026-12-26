"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import HexRodBackground from "./HexRodBackground";
import MagneticButton from "./MagneticButton";
import TextType from "./TextType";
import { useLenisScroll } from "./LenisProvider";

export default function Hero() {
  const { scrollTo } = useLenisScroll();
  const portraitRef = useRef<HTMLDivElement | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20, mass: 0.6 });

  const frameX = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);
  const frameY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);
  const backingX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const backingY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  const handlePortraitMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = portraitRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePortraitLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-obsidian pb-12 pt-20 lg:h-[100dvh] lg:min-h-[640px] lg:max-h-[960px] lg:pb-7 lg:pt-[72px]"
    >
      {/* True 3D Interactive Hexagonal Rod Grid background (full hero strength) */}
      <HexRodBackground variant="hero" />

      {/* Subtle architectural hairline vertical grid guide */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-hairline opacity-35 lg:block"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          {/* Left Column — Compact Single-Viewport Editorial Typography */}
          <div className="flex flex-col items-start lg:col-span-7 lg:pr-6">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="mb-3 flex items-center gap-3.5"
            >
              <span className="h-px w-8 bg-champagne" />
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-champagne">
                Office of the Principal
              </span>
            </motion.div>

            {/* Fluid Serif Name */}
            <div className="mb-3">
              <TextType
                as="h1"
                text={"Dr. Arvind\nKulkarni"}
                typingSpeed={65}
                initialDelay={200}
                loop={false}
                showCursor={true}
                hideCursorOnComplete={true}
                cursorStyle="bar"
                cursorColor="var(--accent-champagne)"
                cursorBlinkDuration={0.55}
                typeEffect="blur"
                className="font-serif text-[clamp(3.1rem,6.2vw,5.4rem)] font-medium leading-[0.99] tracking-[-0.028em] text-ivory"
              />
            </div>

            {/* Credentials Subline */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
            >
              Ph.D. (IIT Bombay) &nbsp;&middot;&nbsp; Deccan Institute of Engineering &amp; Technology, Pune
            </motion.p>

            {/* Institutional Vision */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
              className="mb-6 max-w-xl text-base font-light leading-relaxed text-ivory/90 lg:text-[18.5px]"
            >
              Cultivating ethical engineers, rigorous research, and resilient
              academic autonomy for India&apos;s next industrial century.
            </motion.p>

            {/* Compact CTA Row */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.82, ease: [0.22, 1, 0.36, 1] }}
              className="mb-6 flex flex-wrap items-center gap-5 lg:mb-8"
            >
              <MagneticButton
                ariaLabel="Read institutional vision"
                onClick={() => scrollTo("#vision")}
                className="!min-h-[48px] !px-5 !py-2.5 text-xs"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
                  Read Vision
                </span>
                <ArrowDownRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => scrollTo("#tenure")}
                className="inline-flex min-h-[44px] items-center font-mono text-[11px] uppercase tracking-[0.18em] text-muted underline decoration-hairline underline-offset-8 transition-colors duration-300 hover:text-ivory hover:decoration-champagne"
              >
                Tenure 2018 &ndash; Present
              </button>
            </motion.div>

            {/* Compact Bottom Stats Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.96 }}
              className="grid w-full max-w-[500px] grid-cols-3 gap-6 border-t border-hairline pt-5"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Tenure
                </p>
                <p className="mt-1 font-editorial-num text-[26px] font-normal leading-none tracking-[-0.01em] text-ivory">
                  08{" "}
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Yrs
                  </span>
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  NAAC Grade
                </p>
                <p className="mt-1 font-editorial-num text-[26px] font-normal leading-none tracking-[-0.01em] text-ivory">
                  A+{" "}
                  <span className="font-editorial-num text-[20px] text-champagne">
                    3.54
                  </span>
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Research
                </p>
                <p className="mt-1 font-editorial-num text-[26px] font-normal leading-none tracking-[-0.01em] text-ivory">
                  140+{" "}
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Papers
                  </span>
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Column — Clean Minimal Editorial Portrait Placeholder */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <motion.div
              ref={portraitRef}
              onPointerMove={handlePortraitMove}
              onPointerLeave={handlePortraitLeave}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[400px] lg:ml-auto lg:max-w-[420px]"
            >
              {/* Offset Architectural Backing Frame */}
              <motion.div
                aria-hidden="true"
                style={{ x: backingX, y: backingY }}
                className="pointer-events-none absolute -bottom-3 -right-3 h-full w-full border border-hairline-accent"
              />

              {/* Matte Architectural Placeholder Frame */}
              <motion.figure
                style={{ x: frameX, y: frameY }}
                className="relative flex aspect-[3/4] w-full flex-col justify-between rounded-none border border-hairline bg-surface/80 p-3.5 backdrop-blur-sm lg:h-[75vh] lg:max-h-[680px] lg:aspect-auto"
              >
                {/* Crisp Thin Corner Brackets */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-champagne"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-0 h-3 w-3 border-r border-t border-champagne"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l border-champagne"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b border-r border-champagne"
                />

                {/* Minimal Center Placeholder Indicator */}
                <div className="relative flex flex-1 flex-col items-center justify-center border border-dashed border-hairline px-6 text-center">
                  {/* Thin architectural crosshair */}
                  <div
                    aria-hidden="true"
                    className="relative mb-5 h-10 w-10 border border-hairline"
                  >
                    <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-hairline" />
                    <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-hairline" />
                    <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne/80" />
                  </div>

                  <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ivory/85">
                    Portrait Placeholder
                  </p>
                  <p className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-muted">
                    4 : 5 &middot; Replace with Faculty Photo
                  </p>
                </div>

                {/* Slim Bottom Caption Bar */}
                <figcaption className="mt-3 flex items-center justify-between border-t border-hairline pt-2.5">
                  <span className="font-serif text-[14px] tracking-[0.01em] text-ivory">
                    Dr. Arvind Kulkarni
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Pune &middot; EST. 1968
                  </span>
                </figcaption>
              </motion.figure>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
