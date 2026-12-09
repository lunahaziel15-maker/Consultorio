"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

interface SectionBridgeProps {
  fromColor: string;
  toColor: string;
  accentColor?: string;
  flip?: boolean;
}

export default function SectionBridge({
  fromColor,
  toColor,
}: SectionBridgeProps) {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 26,
    restDelta: 0.001,
  });

  // Desvanecimiento limpio y continuo vinculado al scroll (sin ondas, sin curvas, sin puntos)
  const opacity = useTransform(smooth, [0, 0.5, 1], [0.85, 1, 0.85]);
  const scaleY = useTransform(smooth, [0, 0.5, 1], [1.15, 1, 1.15]);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      style={{
        opacity,
        scaleY,
        background: `linear-gradient(180deg, ${fromColor} 0%, ${toColor} 100%)`,
      }}
      className="relative w-full h-24 sm:h-32 -my-12 sm:-my-16 z-20 pointer-events-none select-none"
    />
  );
}
