"use client";

import React, { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

export default function DentalMotionHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 110, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 110, damping: 22 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  const cleanProgress = useMotionValue(0);

  const cleanClipPath = useTransform(cleanProgress, (p) => {
    const percent = Math.min(100, Math.max(0, p * 100));
    return `inset(0% 0% ${100 - percent}% 0%)`;
  });

  const dirtyClipPath = useTransform(cleanProgress, (p) => {
    const percent = Math.min(100, Math.max(0, p * 100));
    return `inset(${percent}% 0% 0% 0%)`;
  });

  const waveTop = useTransform(cleanProgress, (p) => `${p * 100}%`);
  const waveOpacity = useTransform(
    cleanProgress,
    [0, 0.06, 0.94, 1],
    [0, 1, 1, 0]
  );

  useAnimationFrame((time) => {
    const cycle = (time % 8000) / 8000;
    if (cycle < 0.16) {
      cleanProgress.set(0);
    } else if (cycle < 0.66) {
      const t = (cycle - 0.16) / 0.5;
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      cleanProgress.set(eased);
    } else if (cycle < 0.9) {
      cleanProgress.set(1);
    } else {
      const fadeBack = 1 - (cycle - 0.9) / 0.1;
      cleanProgress.set(Math.max(0, fadeBack));
    }
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    const dpr = window.devicePixelRatio || 1;
    const width = 440;
    const height = 460;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const cx = width / 2;
    const cy = height / 2 - 10;

    const palette = ["#06b6d4", "#10b981", "#38bdf8", "#2dd4bf", "#bae6fd"];
    const particles = Array.from({ length: 52 }, (_, i) => ({
      angle: (i / 52) * Math.PI * 2,
      radiusX: 112 + (i % 5) * 14,
      radiusY: 30 + (i % 4) * 9,
      tilt: ((i % 3) - 1) * 0.38,
      speed: 0.015 + (i % 4) * 0.004,
      yOffset: ((i % 7) - 3) * 28,
      size: 1.8 + (i % 3) * 1.1,
      color: palette[i % palette.length],
    }));

    let tick = 0;

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const cycle = (performance.now() % 8000) / 8000;
      const isCleaning = cycle >= 0.16 && cycle <= 0.68;
      const boost = isCleaning ? 2.1 : 1;

      for (let ribbon = 0; ribbon < 3; ribbon++) {
        const baseAngle =
          tick * (0.022 + ribbon * 0.006) * boost + ribbon * 2.1;
        const tilt = (ribbon - 1) * 0.42;
        const rx = 135 + ribbon * 14;
        const ry = 38 + ribbon * 6;
        const verticalShift = Math.sin(tick * 0.02 + ribbon) * 35;

        ctx.beginPath();
        const arcLength = 2.0;
        for (let a = 0; a <= arcLength; a += 0.08) {
          const theta = baseAngle + a;
          const rawX = Math.cos(theta) * rx;
          const rawY = Math.sin(theta) * ry;

          const rotX = rawX * Math.cos(tilt) - rawY * Math.sin(tilt);
          const rotY = rawX * Math.sin(tilt) + rawY * Math.cos(tilt);

          const px = cx + rotX;
          const py = cy + verticalShift + rotY;

          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }

        const grad = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy);
        grad.addColorStop(0, "rgba(186, 230, 253, 0)");
        grad.addColorStop(
          0.5,
          ribbon === 1
            ? "rgba(52, 211, 153, 0.85)"
            : "rgba(125, 211, 252, 0.85)"
        );
        grad.addColorStop(1, "rgba(186, 230, 253, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = isCleaning ? 3.5 : 2;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      particles.forEach((p) => {
        p.angle += p.speed * boost;
        const rawX = Math.cos(p.angle) * p.radiusX;
        const rawY = Math.sin(p.angle) * p.radiusY;
        const depth = Math.sin(p.angle);

        const rotX = rawX * Math.cos(p.tilt) - rawY * Math.sin(p.tilt);
        const rotY = rawX * Math.sin(p.tilt) + rawY * Math.cos(p.tilt);

        const px = cx + rotX;
        const py =
          cy + p.yOffset + Math.sin(tick * 0.025 + p.angle) * 12 + rotY;

        const scale = 0.75 + (depth + 1) * 0.35;
        const alpha = 0.28 + (depth + 1) * 0.38;

        ctx.beginPath();
        ctx.arc(px, py, p.size * scale, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = depth > 0 ? 10 : 3;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1100 }}
      className="relative w-full h-[430px] sm:h-[480px] flex items-center justify-center select-none"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 m-auto w-[440px] h-[460px] pointer-events-none z-20"
      />

      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        animate={{ y: [-9, 9, -9] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10 w-[250px] sm:w-[295px] aspect-[600/680] flex items-center justify-center cursor-grab active:cursor-grabbing drop-shadow-[0_26px_34px_rgba(10,30,66,0.32)]"
      >
        <motion.div
          style={{ clipPath: dirtyClipPath }}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
                              <img
            src="/sucio.png"
            alt="Diente antes de restauración y profilaxis"
            draggable={false}
            style={{
              transform: "translate(0.6%, 1.2%) scale(1.02, 1.04)",
              transformOrigin: "50% 65%",
            }}
            className="w-full h-full object-contain"
          />
        </motion.div>

        <motion.div
          style={{ clipPath: cleanClipPath }}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <img
            src="/diente-limpio-sync.png"
            alt="Diente restaurado, blanco y fresco"
            draggable={false}
            style={{
              filter: "brightness(1.05) contrast(1.03) saturate(1.12)",
            }}
            className="w-full h-full object-fill"
          />
        </motion.div>

        <motion.div
          style={{ top: waveTop, opacity: waveOpacity }}
          className="absolute inset-x-0 -translate-y-1/2 pointer-events-none z-30 flex items-center justify-center"
        >
          <div className="w-[118%] h-10 bg-gradient-to-r from-transparent via-cyan-300/75 to-transparent blur-md rounded-full" />
          <div className="absolute w-[110%] h-[3px] bg-gradient-to-r from-transparent via-emerald-200 to-transparent shadow-[0_0_18px_#22d3ee]" />
        </motion.div>
      </motion.div>

      <motion.div
        animate={{
          scaleX: [0.82, 1.08, 0.82],
          opacity: [0.18, 0.32, 0.18],
        }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 w-40 h-5 rounded-full bg-slate-900/35 blur-md pointer-events-none z-0"
      />
    </div>
  );
}




