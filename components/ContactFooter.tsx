"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Clock, Copy, Mail, MapPin } from "lucide-react";
import TextType from "./TextType";
import { MessagePrincipalForm } from "./PaperPlaneSend";
import HexRodBackground from "./HexRodBackground";

const OFFICIAL_EMAIL = "principal@dietpune.edu.in";

export default function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_EMAIL);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = OFFICIAL_EMAIL;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <footer
      id="contact"
      className="relative scroll-mt-20 overflow-visible border-t border-hairline bg-surface transition-colors duration-300"
    >
      {/* Dedicated clipped background wrapper for the subtle footer 3D hex rods (never clips paper plane) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <HexRodBackground variant="footer" />
      </div>

      {/* Interactive foreground strictly overflow-visible so orbital paper-plane flight clears freely */}
      <div className="relative z-10 mx-auto max-w-[1440px] overflow-visible px-6 py-20 md:px-12 md:py-24 lg:px-16">
        {/* Top Heading + Direct Message Form (Paper Plane Send) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 gap-12 overflow-visible border-b border-hairline pb-14 lg:grid-cols-12 lg:items-start"
        >
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4">
              <span className="h-px w-8 bg-champagne" />
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-champagne">
                04 / Official Correspondence
              </span>
            </div>
            <div className="mt-4">
              <TextType
                as="h2"
                text="Office of the Principal"
                typingSpeed={38}
                loop={false}
                startOnVisible={true}
                showCursor={true}
                hideCursorOnComplete={true}
                cursorStyle="bar"
                cursorColor="var(--accent-champagne)"
                cursorBlinkDuration={0.55}
                typeEffect="fade"
                className="font-serif text-[clamp(2.1rem,3.6vw,3.2rem)] font-medium leading-[1.08] tracking-[-0.02em] text-ivory"
              />
            </div>

            <p className="mt-5 max-w-[44ch] text-[14.5px] leading-[1.72] text-muted">
              For academic collaborations, accreditation inquiries, keynote
              invitations, or institutional governance correspondence, dispatch
              a direct note to the Principal&apos;s Secretariat.
            </p>
          </div>

          <div className="relative overflow-visible lg:col-span-7">
            <div className="overflow-visible rounded-none bg-surface/55 backdrop-blur-[2px]">
              <MessagePrincipalForm />
            </div>
          </div>
        </motion.div>

        {/* Structured 4-Column Footer Grid */}
        <div className="grid grid-cols-1 divide-y divide-hairline sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {/* Official Email + Copy Button */}
          <div className="flex flex-col justify-between py-10 sm:pr-8 lg:py-12">
            <div>
              <div className="flex items-center gap-2.5 text-champagne">
                <Mail className="h-4 w-4" />
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                  Official Email
                </span>
              </div>
              <a
                href={`mailto:${OFFICIAL_EMAIL}`}
                className="mt-4 block font-mono text-[13.5px] text-ivory transition-colors hover:text-champagne"
              >
                {OFFICIAL_EMAIL}
              </a>
            </div>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-live="polite"
              className="mt-6 inline-flex w-fit items-center gap-2.5 rounded-none border border-hairline bg-obsidian/70 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-champagne" />
                  <span className="text-champagne">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>

          {/* Office Hours */}
          <div className="py-10 sm:border-l sm:border-hairline sm:pl-8 lg:px-8 lg:py-12">
            <div className="flex items-center gap-2.5 text-champagne">
              <Clock className="h-4 w-4" />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                Office Hours
              </span>
            </div>
            <div className="mt-4 space-y-3 text-[13.5px] leading-[1.6]">
              <div>
                <p className="text-ivory">Monday &mdash; Friday</p>
                <p className="font-mono text-[11.5px] text-muted">
                  09:30 &ndash; 17:00 IST
                </p>
              </div>
              <div>
                <p className="text-ivory">Saturday</p>
                <p className="font-mono text-[11.5px] text-muted">
                  10:00 &ndash; 13:00 IST &middot; By Appt.
                </p>
              </div>
            </div>
          </div>

          {/* Campus Address */}
          <div className="py-10 sm:border-t sm:border-hairline sm:pr-8 lg:border-t-0 lg:px-8 lg:py-12">
            <div className="flex items-center gap-2.5 text-champagne">
              <MapPin className="h-4 w-4" />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                Campus Address
              </span>
            </div>
            <address className="mt-4 not-italic text-[13.5px] leading-[1.7] text-ivory/90">
              Main Administrative Block
              <br />
              Deccan Institute of Engineering &amp; Technology
              <br />
              Shivajinagar Campus, Pune
              <br />
              Maharashtra 411004, India
            </address>
          </div>

          {/* Scholarly & Executive Profiles */}
          <div className="flex flex-col justify-between py-10 sm:border-l sm:border-t sm:border-hairline sm:pl-8 lg:border-t-0 lg:py-12 lg:pl-8">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                Academic Profiles
              </span>
              <div className="mt-4 flex flex-col divide-y divide-hairline border-y border-hairline">
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-3.5 text-[14px] text-ivory transition-colors hover:text-champagne"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-4 w-4 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-champagne" />
                </a>
                <a
                  href="https://scholar.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-3.5 text-[14px] text-ivory transition-colors hover:text-champagne"
                >
                  <span>Google Scholar</span>
                  <ArrowUpRight className="h-4 w-4 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-champagne" />
                </a>
              </div>
            </div>

            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted/85">
              ORCID &middot; 0000-0002-4187-6902
            </p>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-hairline pt-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-none border border-hairline-accent font-serif text-[11px] text-ivory">
              AK
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              &copy; {new Date().getFullYear()} The Executive Editorial &middot; Dr. Arvind Kulkarni
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Autonomous &middot; Affiliated to SPPU Pune
          </span>
        </div>
      </div>
    </footer>
  );
}
