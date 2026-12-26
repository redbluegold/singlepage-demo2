"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useLenisScroll } from "./LenisProvider";

const NAV_LINKS = [
  { label: "Vision", href: "#vision", index: "01" },
  { label: "Milestones", href: "#milestones", index: "02" },
  { label: "Tenure", href: "#tenure", index: "03" },
  { label: "Contact", href: "#contact", index: "04" },
];

function HexRippleThemeButton({ mobile = false }: { mobile?: boolean }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const nextDark = !document.documentElement.classList.contains("dark");
    const nextTheme = nextDark ? "dark" : "light";

    document.documentElement.classList.toggle("dark", nextDark);
    setIsDark(nextDark);
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // Ignore storage access restrictions
    }

    window.dispatchEvent(
      new CustomEvent("hex-theme-ripple", {
        detail: { x, y, nextTheme },
      })
    );
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      className={`flex items-center justify-center rounded-none border border-hairline bg-transparent text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne ${
        mobile ? "h-11 w-11" : "h-8 w-8"
      }`}
    >
      {isDark ? (
        <Sun className={mobile ? "h-4 w-4" : "h-3.5 w-3.5"} aria-hidden="true" />
      ) : (
        <Moon className={mobile ? "h-4 w-4" : "h-3.5 w-3.5"} aria-hidden="true" />
      )}
    </button>
  );
}

export default function Navbar() {
  const { scrollTo } = useLenisScroll();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile drawer on Escape key and lock body scroll while open
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    scrollTo(href);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-hairline bg-[var(--nav-scrolled-bg)] backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 py-0 sm:px-6 md:px-12 lg:px-16">
          {/* Compact Monogram */}
          <button
            type="button"
            onClick={() => handleNavClick("#top")}
            aria-label="Scroll to top — Dr. Arvind Kulkarni"
            className="group flex min-h-[44px] items-center gap-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne focus-visible:ring-offset-4 focus-visible:ring-offset-obsidian md:min-h-0"
          >
            <span className="relative flex h-8 w-8 items-center justify-center rounded-none border border-hairline-accent transition-colors duration-300 group-hover:border-champagne">
              <span className="font-serif text-xs font-medium tracking-[0.04em] text-ivory">
                AK
              </span>
            </span>
            <span className="hidden flex-col items-start text-left sm:flex">
              <span className="font-serif text-sm leading-tight tracking-[0.015em] text-ivory">
                Arvind Kulkarni
              </span>
              <span className="font-mono text-[10px] uppercase leading-tight tracking-[0.16em] text-muted">
                Deccan Inst. of Tech
              </span>
            </span>
          </button>

          {/* Desktop Links + Compact Theme Toggle */}
          <div className="hidden items-center gap-7 md:flex">
            <nav aria-label="Primary" className="flex items-center gap-8">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className="group relative py-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted transition-colors duration-300 hover:text-ivory focus-visible:outline-none focus-visible:text-ivory"
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-champagne transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </button>
              ))}
            </nav>

            <HexRippleThemeButton />
          </div>

          {/* Mobile Controls — min 44x44px tap targets */}
          <div className="flex items-center gap-2 md:hidden">
            <HexRippleThemeButton mobile />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-slide-drawer"
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-none border border-hairline text-ivory transition-colors hover:border-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Height Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
            {/* Backdrop Scrim */}
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm"
            />

            {/* Slide-Over Panel */}
            <motion.aside
              id="mobile-slide-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 flex h-[100dvh] w-[min(86vw,340px)] flex-col justify-between border-l border-hairline bg-obsidian px-6 py-5"
            >
              <div>
                <div className="flex items-center justify-between border-b border-hairline pb-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-champagne">
                    Navigation
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-none border border-hairline text-ivory transition-colors hover:border-champagne"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Mobile" className="mt-4 flex flex-col divide-y divide-hairline">
                  {NAV_LINKS.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => handleNavClick(item.href)}
                      className="flex min-h-[56px] w-full items-center justify-between text-left font-serif text-2xl text-ivory transition-colors hover:text-champagne"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                        {item.index}
                      </span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="border-t border-hairline pt-5">
                <p className="font-serif text-base text-ivory">
                  Dr. Arvind Kulkarni
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Deccan Inst. of Engineering &amp; Tech
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
