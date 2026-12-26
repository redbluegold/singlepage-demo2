"use client";

import { motion } from "framer-motion";
import TextType from "./TextType";
import { TracingBeam } from "./ui/tracing-beam";

interface TimelineEntry {
  period: string;
  tag: string;
  role: string;
  institution: string;
  summary: string;
}

const LINEAGE: TimelineEntry[] = [
  {
    period: "2018 — Present",
    tag: "Principal",
    role: "Principal & Professor of Mechanical Engineering",
    institution: "Deccan Institute of Engineering & Technology, Pune",
    summary:
      "Conferred UGC autonomous status across eight departments, elevated accreditation to NAAC A+ (3.54), and secured ₹18.4 Cr in sponsored DST and industry grants.",
  },
  {
    period: "2012 — 2018",
    tag: "Dean",
    role: "Dean of Academic Affairs & Accreditation",
    institution: "Deccan Institute of Engineering & Technology, Pune",
    summary:
      "Led outcome-based curriculum reform, oversaw NBA Tier-I accreditation cycles, and launched the institute's faculty research incentive framework.",
  },
  {
    period: "2007 — 2012",
    tag: "HOD",
    role: "Head of Department, Thermal & Fluid Sciences",
    institution: "Government College of Engineering Research Wing, Karad",
    summary:
      "Established the Computational Fluid Dynamics & Clean Energy Laboratory and mentored 42 postgraduate theses in industrial heat transfer.",
  },
  {
    period: "2002 — 2007",
    tag: "Faculty",
    role: "Associate Professor & Sponsored Research Lead",
    institution: "Walchand-affiliated Research Consortium, Maharashtra",
    summary:
      "Directed collaborative thermal efficiency audits for state power utilities and published 38 peer-reviewed papers in indexed international journals.",
  },
  {
    period: "1998 — 2002",
    tag: "Ph.D.",
    role: "Doctor of Philosophy in Mechanical Engineering",
    institution: "Indian Institute of Technology Bombay, Mumbai",
    summary:
      "Dissertation focused on cryogenic heat-exchanger optimization and micro-channel cooling architectures for high-density power electronics.",
  },
];

export default function CareerTimeline() {
  return (
    <section
      id="tenure"
      className="scroll-mt-20 bg-obsidian py-24 md:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Header */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-4"
              >
                <span className="h-px w-8 bg-champagne/85" />
                <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-champagne">
                  03 / Academic Lineage
                </span>
              </motion.div>

              <div className="mt-5">
                <TextType
                  as="h2"
                  text="Career & institutional tenure"
                  typingSpeed={34}
                  loop={false}
                  startOnVisible={true}
                  showCursor={true}
                  cursorStyle="bar"
                  cursorColor="#D4AF37"
                  cursorBlinkDuration={0.55}
                  typeEffect="fade"
                  className="font-serif text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ivory"
                />
              </div>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.8,
                  delay: 0.14,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mt-5 max-w-[38ch] text-[15px] leading-[1.72] text-muted"
              >
                Fellow, Institution of Engineers (India). Former Member, Board
                of Studies in Mechanical Engineering, Savitribai Phule Pune
                University.
              </motion.p>
            </div>
          </div>

          {/* Right Vertical Timeline wrapped in Aceternity TracingBeam (Copper) */}
          <div className="lg:col-span-8 lg:pl-8">
            <TracingBeam>
              <div className="space-y-12 md:space-y-14">
                {LINEAGE.map((entry, index) => (
                  <motion.article
                    key={entry.period}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.28 }}
                    transition={{
                      duration: 0.78,
                      delay: index * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative border-b border-hairline pb-12 last:border-b-0 last:pb-0 md:pb-14"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-champagne">
                        {entry.period}
                      </span>
                      <span className="h-px w-4 bg-hairline" />
                      <span className="border border-hairline px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
                        {entry.tag}
                      </span>
                    </div>

                    <h3 className="mt-3.5 font-serif text-[clamp(1.35rem,2.2vw,1.8rem)] font-medium leading-[1.2] text-ivory">
                      {entry.role}
                    </h3>

                    <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                      {entry.institution}
                    </p>

                    <p className="mt-4 max-w-[60ch] text-[15px] font-light leading-[1.72] text-ivory/82">
                      {entry.summary}
                    </p>
                  </motion.article>
                ))}
              </div>
            </TracingBeam>
          </div>
        </div>
      </div>
    </section>
  );
}
