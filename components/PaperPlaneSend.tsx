"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useAnimate } from "framer-motion";
import { Check } from "lucide-react";

const STORAGE_KEY = "principal_flights_taken";

export default function PaperPlaneSend({
  label = "Send to Principal",
  disabled = false,
  className = "",
  onTouchdown,
  onReset,
}: {
  label?: string;
  disabled?: boolean;
  className?: string;
  onTouchdown?: () => void;
  onReset?: () => void;
}) {
  const [scope, animate] = useAnimate();
  const [isBusy, setIsBusy] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const queueTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const runOrbitalFlight = async () => {
    if (disabled || isBusy) return;
    setIsBusy(true);

    // 0.00s – 0.12s: Pull-back & slide label up
    await Promise.all([
      animate(
        "[data-plane]",
        { x: -6, y: 2, rotate: -12, scale: 0.94, zIndex: 30 },
        { duration: 0.12, ease: "easeOut" }
      ),
      animate(
        "[data-send-label]",
        { y: -18, opacity: 0 },
        { duration: 0.12, ease: "easeOut" }
      ),
    ]);

    // 0.12s – 0.44s: Launch top-right above button (zIndex 30)
    await animate(
      "[data-plane]",
      { x: 68, y: -38, rotate: -22, scale: 1.12, zIndex: 30 },
      { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
    );

    // 0.44s – 0.76s: Switch behind opaque button fill (zIndex 0) & bank downward
    await animate("[data-plane]", { zIndex: 0 }, { duration: 0 });
    await animate(
      "[data-plane]",
      { x: -36, y: 40, rotate: 195, scale: 0.72 },
      { duration: 0.32, ease: "easeInOut" }
    );

    // 0.76s – 1.05s: Emerge from bottom (zIndex 30), return & crossfade into Check + DELIVERED
    await animate("[data-plane]", { zIndex: 30 }, { duration: 0 });
    await Promise.all([
      animate(
        "[data-plane]",
        { x: 0, y: 0, rotate: 360, scale: 1 },
        { duration: 0.29, ease: [0.16, 1, 0.3, 1] }
      ),
      animate(
        "[data-delivered-label]",
        { y: [18, 0], opacity: [0, 1] },
        { duration: 0.24, delay: 0.05, ease: [0.16, 1, 0.3, 1] }
      ),
      animate(
        "[data-plane-svg]",
        { opacity: 0 },
        { duration: 0.15, delay: 0.14 }
      ),
      animate(
        "[data-check-icon]",
        { opacity: 1, scale: [0.7, 1] },
        { duration: 0.15, delay: 0.14 }
      ),
    ]);

    // Exact 1.05s touchdown moment
    onTouchdown?.();

    // Auto-reset loop after holding DELIVERED for 2.8 seconds
    queueTimer(async () => {
      // Silently reset hidden plane transform so it never spins backwards
      await animate(
        "[data-plane]",
        { x: 0, y: 0, rotate: 0, scale: 1, zIndex: 30 },
        { duration: 0 }
      );

      // Smoothly crossfade back to Paper Plane & SEND TO PRINCIPAL
      await Promise.all([
        animate("[data-check-icon]", { opacity: 0, scale: 0.8 }, { duration: 0.2 }),
        animate("[data-plane-svg]", { opacity: 1 }, { duration: 0.35 }),
        animate("[data-delivered-label]", { y: -16, opacity: 0 }, { duration: 0.25 }),
        animate(
          "[data-send-label]",
          { y: [16, 0], opacity: [0, 1] },
          { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
        ),
      ]);

      await animate("[data-delivered-label]", { y: 18 }, { duration: 0 });
      setIsBusy(false);
      onReset?.();
    }, 2800);
  };

  return (
    <div ref={scope} className={`relative isolate inline-flex overflow-visible ${className}`}>
      <button
        type="submit"
        disabled={disabled || isBusy}
        onClick={runOrbitalFlight}
        aria-live="polite"
        className="group relative isolate inline-flex min-h-[48px] min-w-[238px] items-center justify-center overflow-visible rounded-none text-obsidian disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        {/* Layer 1 (z-10): Solid opaque fill & border — z-0 plane passes cleanly behind */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-none border border-champagne bg-champagne transition-colors duration-300 group-hover:brightness-105"
        />

        {/* Layer 2 (z-20): Clipped vertical label transitions */}
        <span className="relative z-20 inline-flex h-5 items-center overflow-hidden px-6 pr-12 font-mono text-[11px] font-medium uppercase tracking-[0.2em]">
          <span data-send-label className="inline-block whitespace-nowrap">
            {label}
          </span>
          <span
            data-delivered-label
            style={{ opacity: 0, transform: "translateY(18px)" }}
            className="absolute inset-x-0 left-6 right-12 inline-block whitespace-nowrap text-center"
          >
            Delivered
          </span>
        </span>

        {/* Layer 3 (z-30 default, switches to z-0 behind box during flight) */}
        <span
          data-plane
          aria-hidden="true"
          style={{ zIndex: 30 }}
          className="pointer-events-none absolute right-5 flex h-4 w-4 items-center justify-center"
        >
          <svg
            data-plane-svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="absolute h-4 w-4"
          >
            <path d="M22 2 11 13" />
            <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
          </svg>
          <Check
            data-check-icon
            style={{ opacity: 0 }}
            className="absolute h-4 w-4"
          />
        </span>
      </button>
    </div>
  );
}

export function MessagePrincipalForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [flightsTaken, setFlightsTaken] = useState(0);
  const [pulseCount, setPulseCount] = useState(false);

  // SSR-safe load from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!Number.isNaN(parsed) && parsed >= 0) {
          setFlightsTaken(parsed);
        }
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const canSubmit =
    name.trim().length > 1 &&
    email.trim().includes("@") &&
    message.trim().length > 4;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const handleTouchdown = () => {
    setFlightsTaken((prev) => {
      const next = prev + 1;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
    setPulseCount(true);
    window.setTimeout(() => setPulseCount(false), 600);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setMessage("");
  };

  const formattedCount = String(flightsTaken).padStart(2, "0");
  const flightLabel = flightsTaken === 1 ? "FLIGHT TAKEN" : "FLIGHTS TAKEN";

  return (
    <form
      onSubmit={handleSubmit}
      className="relative overflow-visible rounded-none border border-hairline bg-obsidian/75 p-6 md:p-8"
    >
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-hairline pb-4">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-champagne">
          Direct Dispatch &middot; Secretariat
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          Response within 2 working days
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Full Name
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Prof. Rohan Deshmukh"
            className="min-h-[48px] rounded-none border border-hairline bg-surface/60 px-4 py-3 text-base text-ivory placeholder:text-muted/55 transition-colors focus:border-champagne focus:outline-none sm:text-[14px]"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Return Email
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@institution.edu.in"
            className="min-h-[48px] rounded-none border border-hairline bg-surface/60 px-4 py-3 text-base text-ivory placeholder:text-muted/55 transition-colors focus:border-champagne focus:outline-none sm:text-[14px]"
          />
        </label>
      </div>

      <label className="mt-5 flex flex-col gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Message to the Principal
        </span>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Regarding academic collaboration, keynote invitation, or governance correspondence..."
          className="resize-none rounded-none border border-hairline bg-surface/60 px-4 py-3 text-base leading-relaxed text-ivory placeholder:text-muted/55 transition-colors focus:border-champagne focus:outline-none sm:text-[14px]"
        />
      </label>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-5 overflow-visible">
        {/* Odometer Flights Taken Counter */}
        <div
          aria-live="polite"
          className={`flex items-center gap-2 text-xs uppercase tracking-[0.12em] tabular-nums lining-nums transition-colors duration-300 ${
            pulseCount ? "text-champagne" : "text-muted"
          }`}
        >
          <span className="relative inline-flex h-4 min-w-[2ch] overflow-hidden font-semibold">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={formattedCount}
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-100%", opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block"
              >
                {formattedCount}
              </motion.span>
            </AnimatePresence>
          </span>
          <span>{flightLabel}</span>
        </div>

        <PaperPlaneSend
          label="Send to Principal"
          disabled={!canSubmit}
          onTouchdown={handleTouchdown}
          onReset={handleReset}
        />
      </div>
    </form>
  );
}
