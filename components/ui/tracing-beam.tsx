"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

export const TracingBeam = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 72%", "end 55%"],
  });

  const contentRef = useRef<HTMLDivElement>(null);
  const [svgHeight, setSvgHeight] = useState(0);

  useEffect(() => {
    const node = contentRef.current;
    if (!node) return;

    const measure = () => setSvgHeight(node.offsetHeight);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const y1 = useSpring(
    useTransform(scrollYProgress, [0, 0.85], [30, Math.max(svgHeight, 100)]),
    {
      stiffness: 420,
      damping: 80,
    }
  );
  const y2 = useSpring(
    useTransform(scrollYProgress, [0, 1], [30, Math.max(svgHeight - 160, 40)]),
    {
      stiffness: 420,
      damping: 80,
    }
  );

  return (
    <motion.div
      ref={ref}
      className={cn("relative h-full w-full", className)}
    >
      <div className="pointer-events-none absolute -left-2 top-2 hidden sm:block md:-left-10">
        <div className="ml-[2px] flex h-4 w-4 items-center justify-center rounded-full border border-[rgba(212,175,55,0.5)] bg-obsidian">
          <div className="h-1.5 w-1.5 rounded-full bg-champagne" />
        </div>
        <svg
          viewBox={`0 0 20 ${Math.max(svgHeight, 1)}`}
          width="20"
          height={Math.max(svgHeight, 1)}
          className="ml-0 block"
          aria-hidden="true"
        >
          <motion.path
            d={`M 10 0 V ${svgHeight}`}
            fill="none"
            stroke="#8E929B"
            strokeOpacity="0.2"
            strokeWidth="1"
          />
          <motion.path
            d={`M 10 0 V ${svgHeight}`}
            fill="none"
            stroke="url(#gold-tracing-gradient)"
            strokeWidth="1.5"
            className="motion-reduce:hidden"
          />
          <defs>
            <motion.linearGradient
              id="gold-tracing-gradient"
              gradientUnits="userSpaceOnUse"
              x1="0"
              x2="0"
              y1={y1}
              y2={y2}
            >
              <stop stopColor="#D4AF37" stopOpacity="0" />
              <stop offset="0.25" stopColor="#D4AF37" stopOpacity="0.95" />
              <stop offset="0.6" stopColor="#EAD07A" stopOpacity="1" />
              <stop offset="1" stopColor="#D4AF37" stopOpacity="0" />
            </motion.linearGradient>
          </defs>
        </svg>
      </div>
      <div ref={contentRef} className="sm:pl-8 md:pl-4">
        {children}
      </div>
    </motion.div>
  );
};
