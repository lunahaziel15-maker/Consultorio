"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

interface ScrollMotionStageProps {
  children: React.ReactNode;
  className?: string;
}

export default function ScrollMotionStage({
  children,
  className = "",
}: ScrollMotionStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 92%", "start 22%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  const y = useTransform(smooth, [0, 1], [44, 0]);
  const scale = useTransform(smooth, [0, 1], [0.975, 1]);
  const opacity = useTransform(smooth, [0, 0.45, 1], [0.45, 0.92, 1]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <motion.div
        style={{ y, scale, opacity }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
