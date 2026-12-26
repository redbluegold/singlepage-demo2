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

  const frameX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const frameY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const imageX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const imageY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const backingX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const backingY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  const handlePortraitMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = portraitRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
  };

  const handlePortraitLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-obsidian pt-[76px]"
    >
      {/* True 3D Interactive Hexagonal Rod Grid background */}
      <HexRodBackground />

      {/* Subtle architectural hairline vertical grid guide */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-hairline opacity-40 lg:block"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-16 md:px-12 lg:px-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left Column — Editorial Typography */}
          <div className="flex flex-col items-start lg:col-span-7 lg:pr-8">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mb-8 flex items-center gap-4"
            >
              <span className="h-px w-10 bg-champagne/80" />
              <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-champagne">
                Office of the Principal
              </span>
            </motion.div>

            {/* Oversized Serif Name — React Bits TextType */}
            <TextType
              as="h1"
              text={"Dr. Arvind\nKulkarni"}
              typingSpeed={65}
              initialDelay={220}
              loop={false}
              showCursor={true}
              cursorStyle="bar"
              cursorColor="#D4AF37"
              cursorBlinkDuration={0.55}
              typeEffect="blur"
              className="font-serif text-[clamp(3.3rem,7.6vw,6.8rem)] font-medium leading-[1.0] tracking-[-0.025em] text-ivory"
            />

            {/* Credentials Subline */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted"
            >
              Ph.D. (IIT Bombay) &nbsp;&middot;&nbsp; Deccan Institute of Engineering &amp; Technology, Pune
            </motion.p>

            {/* Hairline Divider */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.9, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className="my-8 h-px w-full max-w-[420px] origin-left bg-hairline"
            />

            {/* One-line Institutional Vision */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.78, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[540px] text-[17px] font-light leading-[1.65] text-ivory/90 md:text-[19px]"
            >
              Cultivating ethical engineers, rigorous research, and resilient
              academic autonomy for India&apos;s next industrial century.
            </motion.p>

            {/* Magnetic CTA */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.92, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 flex flex-wrap items-center gap-6"
            >
              <MagneticButton
                ariaLabel="Read institutional vision"
                onClick={() => scrollTo("#vision")}
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.22em]">
                  Read Vision
                </span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => scrollTo("#tenure")}
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted underline decoration-[rgba(142,146,155,0.4)] underline-offset-8 transition-colors duration-300 hover:text-ivory hover:decoration-champagne"
              >
                Tenure 2018 — Present
              </button>
            </motion.div>

            {/* Minimal Bottom Index Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 1.08 }}
              className="mt-14 grid w-full max-w-[540px] grid-cols-3 gap-6 border-t border-hairline pt-6"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  Tenure
                </p>
                <p className="mt-1 font-editorial-num text-[24px] font-normal leading-none tracking-[-0.01em] text-ivory">
                  08 <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Yrs</span>
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  NAAC Grade
                </p>
                <p className="mt-1 font-editorial-num text-[24px] font-normal leading-none tracking-[-0.01em] text-ivory">
                  A+ <span className="font-editorial-num text-[18px] text-champagne">3.54</span>
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  Research
                </p>
                <p className="mt-1 font-editorial-num text-[24px] font-normal leading-none tracking-[-0.01em] text-ivory">
                  140+ <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Papers</span>
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Column — Editorial-Framed Portrait with Hover Parallax */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <motion.div
              ref={portraitRef}
              onPointerMove={handlePortraitMove}
              onPointerLeave={handlePortraitLeave}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[400px] lg:max-w-[430px]"
            >
              {/* Offset Architectural Backing Frame */}
              <motion.div
                aria-hidden="true"
                style={{ x: backingX, y: backingY }}
                className="pointer-events-none absolute -bottom-4 -right-4 h-full w-full border border-hairline-accent"
              />

              {/* Primary Portrait Frame */}
              <motion.figure
                style={{ x: frameX, y: frameY }}
                className="relative overflow-hidden border border-hairline bg-surface p-3"
              >
                {/* Sharp 1px Corner Registration Marks */}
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

                {/* Inner Image Viewport */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-obsidian">
                  <motion.div
                    style={{ x: imageX, y: imageY }}
                    className="h-full w-full scale-[1.06]"
                  >
                    <img
                      src="/images/principal-portrait.jpg"
                      alt="Editorial portrait of Dr. Arvind Kulkarni, Principal of Deccan Institute of Engineering and Technology"
                      className="h-full w-full object-cover object-top brightness-[0.94] contrast-[1.04]"
                    />
                  </motion.div>

                  {/* Subtle Obsidian Editorial Edge Gradient */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C10]/65 via-transparent to-transparent"
                  />

                  {/* Subtle Top Plate Tag */}
                  <div className="pointer-events-none absolute left-4 top-4 border border-[rgba(244,241,234,0.16)] bg-[#0B0C10]/65 px-2.5 py-1 backdrop-blur-sm">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-ivory/90">
                      Plate 01
                    </span>
                  </div>
                </div>

                {/* Editorial Caption */}
                <figcaption className="mt-3 flex items-center justify-between border-t border-hairline pt-3">
                  <span className="font-serif text-[14px] tracking-[0.01em] text-ivory">
                    Dr. Arvind Kulkarni
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                    Pune &middot; EST. 1968
                  </span>
                </figcaption>
              </motion.figure>

              {/* Vertical Margin Coordinate Label */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 bottom-8 hidden -rotate-90 origin-bottom-left xl:block"
              >
                <span className="font-mono text-[9.5px] uppercase tracking-[0.26em] text-muted/70">
                  18.5204&deg; N &middot; 73.8567&deg; E
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
