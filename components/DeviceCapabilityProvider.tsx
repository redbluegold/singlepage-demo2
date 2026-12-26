"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";

export type DeviceClass = "mobile" | "tablet" | "laptop" | "desktop";
export type InputMode = "touch" | "mouse";
export type OrientationMode = "portrait" | "landscape";

export interface DeviceCapabilityState {
  device: DeviceClass;
  input: InputMode;
  orientation: OrientationMode;
  isTouch: boolean;
  isTabletOrTouch: boolean;
  isMobile: boolean;
  isLaptop: boolean;
  reducedMotion: boolean;
  hydrated: boolean;
}

const DEFAULT_STATE: DeviceCapabilityState = {
  device: "desktop",
  input: "mouse",
  orientation: "landscape",
  isTouch: false,
  isTabletOrTouch: false,
  isMobile: false,
  isLaptop: false,
  reducedMotion: false,
  hydrated: false,
};

const DeviceCapabilityContext =
  createContext<DeviceCapabilityState>(DEFAULT_STATE);

export function useDeviceCapability() {
  return useContext(DeviceCapabilityContext);
}

function detectCapability(): DeviceCapabilityState {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const orientation: OrientationMode = h >= w ? "portrait" : "landscape";
  const input: InputMode = isCoarse ? "touch" : "mouse";

  let device: DeviceClass;
  if (w <= 767) {
    device = "mobile";
  } else if (
    (w >= 768 && w <= 1023) ||
    (isCoarse && w <= 1180 && orientation === "portrait")
  ) {
    device = "tablet";
  } else if (w >= 1024 && h <= 780) {
    device = "laptop";
  } else {
    device = "desktop";
  }

  return {
    device,
    input,
    orientation,
    isTouch: isCoarse,
    isTabletOrTouch: device === "tablet" || isCoarse,
    isMobile: device === "mobile",
    isLaptop: device === "laptop",
    reducedMotion,
    hydrated: true,
  };
}

export default function DeviceCapabilityProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, setState] = useState<DeviceCapabilityState>(DEFAULT_STATE);

  useEffect(() => {
    let rafId = 0;

    const apply = () => {
      const next = detectCapability();
      const root = document.documentElement;
      root.setAttribute("data-device", next.device);
      root.setAttribute("data-input", next.input);
      root.setAttribute("data-orientation", next.orientation);

      setState((prev) => {
        if (
          prev.hydrated &&
          prev.device === next.device &&
          prev.input === next.input &&
          prev.orientation === next.orientation &&
          prev.reducedMotion === next.reducedMotion
        ) {
          return prev;
        }
        return next;
      });
    };

    const scheduleApply = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(apply);
    };

    apply();

    const pointerQuery = window.matchMedia("(pointer: coarse)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    window.addEventListener("resize", scheduleApply, { passive: true });
    window.addEventListener("orientationchange", scheduleApply, {
      passive: true,
    });
    pointerQuery.addEventListener("change", scheduleApply);
    motionQuery.addEventListener("change", scheduleApply);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", scheduleApply);
      window.removeEventListener("orientationchange", scheduleApply);
      pointerQuery.removeEventListener("change", scheduleApply);
      motionQuery.removeEventListener("change", scheduleApply);
    };
  }, []);

  return (
    <DeviceCapabilityContext.Provider value={state}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </DeviceCapabilityContext.Provider>
  );
}
