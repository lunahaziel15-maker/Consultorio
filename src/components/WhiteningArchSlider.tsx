"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Sun, Sparkles } from "lucide-react";

export default function WhiteningArchSlider() {
  const [level, setLevel] = useState(50);
  const trackRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    const clamped = Math.round(Math.min(100, Math.max(0, ratio * 100)));
    setLevel(clamped);
  };

  const shadeLabel =
    level < 20
      ? "Tono Natural A3 (Antes)"
      : level < 52
      ? "Aclaramiento Gradual A2"
      : level < 84
      ? "Blanco Clínico A1"
      : "Blanco Radiante BL1 (Máximo)";

  return (
    <div className="relative rounded-3xl bg-gradient-to-b from-[#0095D4] via-[#0089C4] to-[#0074A8] p-6 sm:p-9 shadow-xl border border-white/25 overflow-hidden select-none">
      {/* Encabezado limpio */}
      <div className="relative z-20 flex items-center justify-between text-xs font-semibold mb-6">
        <span className="px-3 py-1 rounded-full bg-white/80 text-slate-700 backdrop-blur-xs shadow-2xs">
          {shadeLabel}
        </span>
        <span className="px-3 py-1 rounded-full bg-[#071930]/85 text-white flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-cyan-300" />
          {level}% Brillo
        </span>
      </div>

      {/* ESCENARIO REAL DE DENTADURA (Antes / Después revelado con el deslizador) */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative w-full max-w-[440px] aspect-[1200/560] flex items-center justify-center drop-shadow-[0_14px_22px_rgba(15,23,42,0.16)]">
          {/* Mitad derecha (antes del barrido): Dentadura sin aclarar recortada complementariamente */}
          <div
            style={{ clipPath: `inset(0 0 0 ${level}%)` }}
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <img
              src="/Dentadura-sucia-sync.png"
              alt="Dentadura antes de aclaramiento"
              draggable={false}
              className="w-full h-full object-fill"
            />
          </div>

          {/* Mitad izquierda (después del barrido): Dentadura aclarada calibrada al milímetro */}
          <div
            style={{ clipPath: `inset(0 ${100 - level}% 0 0)` }}
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <img
              src="/Dentadura-limpia-sync.png"
              alt="Dentadura después de aclaramiento"
              draggable={false}
              
              className="w-full h-full object-fill"
            />
          </div>

          {/* Línea sutil de transición clínica en el punto exacto del barrido */}
          {level > 2 && level < 98 && (
            <div
              style={{ left: `${level}%` }}
              className="absolute inset-y-2 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-white/90 to-transparent shadow-[0_0_12px_rgba(255,255,255,0.9)] pointer-events-none"
            />
          )}
        </div>

        {/* BARRA TÁCTIL CON SOLES Y PERILLA CIRCULAR */}
        <div className="relative z-30 mt-3 sm:mt-4 w-full max-w-[430px] h-14 sm:h-16 rounded-2xl bg-[#F4F2EE] shadow-[0_14px_30px_rgba(15,23,42,0.16),inset_0_2px_2px_rgba(255,255,255,0.9)] border border-white flex items-center gap-3.5 px-4 sm:px-5">
          <Sun className="w-4 h-4 text-slate-400 shrink-0" />

          <div
            ref={trackRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) updateFromClientX(e.clientX);
            }}
            className="relative flex-1 h-8 flex items-center cursor-pointer touch-none"
          >
            <div className="w-full h-[2px] bg-slate-300 rounded-full overflow-hidden">
              <div
                style={{ width: `${level}%` }}
                className="h-full bg-slate-500 transition-all duration-75"
              />
            </div>

            <motion.div
              style={{ left: `${level}%` }}
              className="absolute -translate-x-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-b from-white to-[#EAE7E1] shadow-[0_4px_10px_rgba(15,23,42,0.22),inset_0_1px_1px_#ffffff] border border-slate-200/80 flex items-center justify-center cursor-grab active:cursor-grabbing"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300/70" />
            </motion.div>
          </div>

          <Sun className="w-5 h-5 text-slate-700 shrink-0" />
        </div>
      </div>

      <p className="relative z-10 text-center text-[11px] text-white/90 mt-4 font-medium">
        Desliza el control de brillo para ver el aclaramiento pieza por pieza
      </p>
    </div>
  );
}





