"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import ScrollReveal from "./ScrollReveal";
import TextType from "./TextType";
import PrincipalSignature from "./PrincipalSignature";

const PULL_QUOTE_TEXT =
  "\u201CAn engineering college is measured not by the noise of its announcements, but by the quiet competence of its graduates ten years after convocation.\u201D";

const PULL_QUOTE_WORDS = PULL_QUOTE_TEXT.split(" ");

function FastQuoteWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  // All words complete opacity: 1 and blur(0px) strictly by scrollYProgress = 0.45
  const start = (index / total) * 0.34;
  const end = Math.min(start + 0.11, 0.45);
  const opacity = useTransform(progress, [start, end], [0.2, 1]);
  const blur = useTransform(progress, [start, end], [3, 0]);
  const filter = useTransform(blur, (v) => `blur(${v.toFixed(2)}px)`);

  return (
    <motion.span
      style={{ opacity, filter }}
      className="mr-[0.26em] inline-block will-change-[filter,opacity]"
    >
      {word}
    </motion.span>
  );
}

export default function PrincipalsDesk() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 85%", "end 60%"],
  });

  const lineScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <section
      ref={sectionRef}
      id="vision"
      className="relative scroll-mt-20 border-t border-hairline bg-obsidian py-24 md:py-28 lg:py-32 transition-colors duration-250"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column — Sticky with generous breathing room below navbar */}
          <div className="self-start lg:sticky lg:top-32 lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3.5"
            >
              <span className="h-px w-8 bg-champagne/80" />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.26em] text-champagne">
                01 / From the Principal&apos;s Desk
              </span>
            </motion.div>

            <div className="mt-3.5">
              <TextType
                as="h2"
                text="Stewarding an institution built to endure."
                typingSpeed={34}
                loop={false}
                startOnVisible={true}
                showCursor={true}
                hideCursorOnComplete={true}
                cursorStyle="bar"
                cursorColor="#D4AF37"
                cursorBlinkDuration={0.55}
                typeEffect="fade"
                className="font-serif text-[clamp(1.85rem,3vw,2.65rem)] font-medium leading-[1.08] tracking-[-0.02em] text-ivory"
              />
            </div>

            <blockquote className="mt-6 border-l border-champagne/70 pl-5 md:pl-6">
              <p className="font-serif text-[clamp(1.25rem,1.9vw,1.65rem)] font-normal italic leading-[1.36] text-ivory/92">
                {PULL_QUOTE_WORDS.map((word, index) => (
                  <FastQuoteWord
                    key={`${word}-${index}`}
                    word={word}
                    index={index}
                    total={PULL_QUOTE_WORDS.length}
                    progress={scrollYProgress}
                  />
                ))}
              </p>
              <footer className="mt-3.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                Convocation Address &middot; Autumn 2025
              </footer>
            </blockquote>
          </div>

          {/* Right Column — Welcome Note + PrincipalSignature */}
          <div className="relative lg:col-span-7 lg:pl-14 xl:pl-16">
            {/* Razor-smooth vertical gold hairline dead-center in the 64px gutter */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-8 hidden w-[1.5px] -translate-x-1/2 lg:block"
            >
              <motion.div
                style={{ scaleY: lineScaleY }}
                className="h-full w-full origin-top bg-gradient-to-b from-transparent via-[#D4AF37] to-transparent"
              />
            </div>

            <div className="max-w-[64ch] space-y-6">
              <ScrollReveal
                baseOpacity={0.14}
                enableBlur={true}
                baseRotation={0}
                blurStrength={2.5}
                stagger={0.025}
                highlightColor="#D4AF37"
                wordAnimationEnd="center 46%"
                containerClassName="m-0"
                textClassName="font-sans text-[17px] font-light leading-[1.82] text-ivory/88 md:text-[18px]"
              >
                Welcome to the Deccan Institute of Engineering &amp; Technology. For nearly six decades, our campus in Pune has held to a simple conviction: rigorous fundamentals outlast every passing technological fashion. As industries across energy, mobility, and computation undergo profound transformation, our obligation to students grows deeper—not merely to train them for their first placement, but to cultivate disciplined judgement that serves them across an entire career.
              </ScrollReveal>

              <ScrollReveal
                baseOpacity={0.14}
                enableBlur={true}
                baseRotation={0}
                blurStrength={2.5}
                stagger={0.025}
                highlightColor="#D4AF37"
                wordAnimationEnd="center 50%"
                containerClassName="m-0"
                textClassName="font-sans text-[17px] font-light leading-[1.82] text-ivory/88 md:text-[18px]"
              >
                Under our autonomous framework, we have renewed our laboratories, strengthened research partnerships with national institutes and manufacturing leaders, and placed mentorship at the heart of faculty life. Every classroom, workshop, and seminar here exists to ask one enduring question: how do we build systems that are reliable, humane, and worthy of public trust?
              </ScrollReveal>

              <ScrollReveal
                baseOpacity={0.14}
                enableBlur={true}
                baseRotation={0}
                blurStrength={2.5}
                stagger={0.03}
                wordAnimationEnd="center 58%"
                containerClassName="m-0"
                textClassName="font-sans text-[17px] font-light leading-[1.82] text-ivory/88 md:text-[18px]"
              >
                I invite scholars, alumni, and industry partners to join us in this continuing work.
              </ScrollReveal>
            </div>

            {/* Dedicated Signature Block */}
            <div className="mt-12 max-w-[64ch] border-t border-hairline pt-8">
              <PrincipalSignature />

              <div className="flex flex-col gap-1">
                <span className="font-serif text-[20px] tracking-[0.01em] text-ivory">
                  Dr. Arvind Kulkarni
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">
                  Principal &amp; Professor of Mechanical Engineering
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted/80">
                  Deccan Institute of Engineering &amp; Technology, Pune
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
