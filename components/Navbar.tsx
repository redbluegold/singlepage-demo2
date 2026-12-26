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

    // Live class switch without freezing the Hero 3D canvas in a View Transition screenshot
    document.documentElement.classList.toggle("dark", nextDark);
    setIsDark(nextDark);
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // Ignore storage access restrictions
    }

    // Launch cascading hexagonal ripple from the toggle button's exact viewport center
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
        mobile ? "h-10 w-10" : "h-9 w-9"
      }`}
    >
      {isDark ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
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

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    scrollTo(href);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-hairline bg-[var(--nav-scrolled-bg)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-6 md:px-12 lg:px-16">
        {/* Monogram */}
        <button
          type="button"
          onClick={() => handleNavClick("#top")}
          aria-label="Scroll to top — Dr. Arvind Kulkarni"
          className="group flex items-center gap-3.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne focus-visible:ring-offset-4 focus-visible:ring-offset-obsidian"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-none border border-hairline-accent transition-colors duration-300 group-hover:border-champagne">
            <span className="font-serif text-[15px] font-medium tracking-[0.04em] text-ivory">
              AK
            </span>
          </span>
          <span className="hidden flex-col items-start text-left sm:flex">
            <span className="font-serif text-[14px] leading-tight tracking-[0.02em] text-ivory">
              Arvind Kulkarni
            </span>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-muted">
              Deccan Inst. of Tech
            </span>
          </span>
        </button>

        {/* Desktop Links + Live Ripple Theme Toggle */}
        <div className="hidden items-center gap-8 md:flex">
          <nav aria-label="Primary" className="flex items-center gap-9">
            {NAV_LINKS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNavClick(item.href)}
                className="group relative py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted transition-colors duration-300 hover:text-ivory focus-visible:outline-none focus-visible:text-ivory"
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

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <HexRippleThemeButton mobile />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-hairline text-ivory transition-colors hover:border-champagne"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="border-b border-hairline bg-obsidian/95 px-6 pb-8 pt-4 backdrop-blur-lg md:hidden"
          >
            <div className="flex flex-col divide-y divide-hairline">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className="flex items-center justify-between py-4 text-left font-mono text-[12px] uppercase tracking-[0.22em] text-ivory transition-colors hover:text-champagne"
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] text-muted">{item.index}</span>
                </button>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
