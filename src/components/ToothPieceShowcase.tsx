"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";

interface ToothPieceShowcaseProps {
  onSelectTreatment: (treatmentName?: string) => void;
}

const TREATMENTS = [
  {
    id: "profilaxis",
    tab: "Profilaxis",
    watermark: "PROFILAXIS",
    treatment: "Profilaxis / Limpieza Dental",
    headline: "Limpieza ultrasónica sin dolor",
    description:
      "Elimina sarro, manchas y placa bacteriana cuidando el esmalte con diagnóstico claro desde la primera cita.",
    note: "Diagnóstico 3D incluido",
    imageSrc: "/diente-limpio-sync.png",
  },
  {
    id: "implantes",
    tab: "Implantes",
    watermark: "IMPLANTES",
    treatment: "Implante Dental",
    headline: "Un diente fijo que no se mueve",
    description:
      "Lo planificamos en 3D y sabes el precio antes de empezar. Solución estable y estética de integración rápida.",
    note: "Diagnóstico 3D incluido",
    imageSrc: "/implante-clean.png",
  },
  {
    id: "coronas",
    tab: "Coronas",
    watermark: "CORONAS",
    treatment: "Corona de Porcelana",
    headline: "Resistencia y estética en cada pieza",
    description:
      "Restauramos dientes debilitados o fracturados con escaneo preciso y tono natural.",
    note: "Diagnóstico 3D incluido",
    imageSrc: "/corona.png",
  },
  {
    id: "ortodoncia",
    tab: "Ortodoncia",
    watermark: "ORTODONCIA",
    treatment: "Ortodoncia",
    headline: "Alineación planificada paso a paso",
    description:
      "Visualiza el avance de tu mordida y sonrisa en 3D con seguimiento clínico personalizado.",
    note: "Diagnóstico 3D incluido",
    imageSrc: "/ortodoncia.png",
  },
];

export default function ToothPieceShowcase({
  onSelectTreatment,
}: ToothPieceShowcaseProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchHandled = useRef(false);
  const wheelLockRef = useRef<number>(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const watermarkY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const watermarkOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.45, 0.15]);
  const pieceY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const pieceScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75, 1], [1, 0.55, 0.2]);

  const current = TREATMENTS[activeIdx];

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % TREATMENTS.length);
  };

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + TREATMENTS.length) % TREATMENTS.length);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
      touchHandled.current = false;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    if (
      touchHandled.current ||
      touchStartX.current === null ||
      touchStartY.current === null ||
      e.touches.length !== 1
    ) {
      return;
    }
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      touchHandled.current = true;
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const handleTouchEnd = () => {
    touchStartX.current = null;
    touchStartY.current = null;
    touchHandled.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 28) {
      const now = Date.now();
      if (now - wheelLockRef.current < 340) return;
      wheelLockRef.current = now;
      if (e.deltaX > 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <motion.section
      ref={sectionRef}
      id="tratamientos"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
      className="relative py-10 sm:py-14 bg-white text-slate-900 overflow-hidden select-none touch-pan-y"
    >
      <motion.div style={{ opacity: contentOpacity }} className="max-w-6xl mx-auto px-6 md:px-14">
        <div className="text-center max-w-xl mx-auto mb-5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            TRATAMIENTOS
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900 mt-1.5 leading-[1.06]">
            Lo que hacemos, <br />
            pieza por pieza
          </h2>
        </div>
      </motion.div>

      <div className="relative w-full flex items-center justify-center min-h-[240px] sm:min-h-[300px] md:min-h-[330px] overflow-hidden px-1 sm:px-2">
        <motion.div
          style={{ y: watermarkY, opacity: watermarkOpacity }}
          className="w-full flex items-center justify-center pointer-events-none select-none"
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={current.watermark}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.24 }}
              style={{
                fontSize: "clamp(3.2rem, 14.2vw, 13.2rem)",
                transform: "scaleX(1.04)",
              }}
              className="w-full text-center origin-center uppercase pointer-events-none select-none font-display font-bold tracking-[-0.045em] text-[#ECEEF2] leading-[0.86] whitespace-nowrap"
            >
              {current.watermark}
            </motion.span>
          </AnimatePresence>
        </motion.div>

        <motion.div
          style={{ y: pieceY, scale: pieceScale }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              drag="x"
              dragConstraints={{ left: -48, right: 48 }}
              dragElastic={0.25}
              dragSnapToOrigin
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24 }}
              whileDrag={{ cursor: "grabbing" }}
              style={{
                maskImage:
                  "radial-gradient(ellipse 74% 80% at 50% 50%, black 70%, transparent 99%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 74% 80% at 50% 50%, black 70%, transparent 99%)",
              }}
              className="cursor-grab active:cursor-grabbing flex flex-col items-center"
            >
              <img
                src={current.imageSrc}
                alt={current.treatment}
                draggable={false}
                className="w-44 h-52 sm:w-56 sm:h-64 md:w-64 md:h-72 object-contain pointer-events-none"
              />
              <div
                className="mt-3 inline-flex items-center justify-center gap-3 px-3.5 py-2 rounded-full bg-slate-100/90 border border-slate-200/80 shadow-xs select-none"
                role="tablist"
                aria-label="Indicador de tratamiento"
              >
                {TREATMENTS.map((item, dotIdx) => {
                  const isActive = activeIdx === dotIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Ir a ${item.tab}`}
                      onClick={() => setActiveIdx(dotIdx)}
                      className="relative h-3 flex items-center justify-center cursor-pointer focus:outline-none group"
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="toothPillIndicator"
                          initial={{ scaleX: 0.75 }}
                          animate={{ scaleX: 1 }}
                          transition={{ type: "spring", stiffness: 380, damping: 26, mass: 0.8 }}
                          className="block w-9 h-3 rounded-full bg-[#0089C4] ring-2 ring-[#0089C4]/25 shadow-sm"
                        />
                      ) : (
                        <motion.span
                          initial={false}
                          animate={{ scale: 1 }}
                          whileHover={{ scale: 1.25 }}
                          whileTap={{ scale: 0.9 }}
                          transition={{ type: "spring", stiffness: 460, damping: 24 }}
                          className="block w-3 h-3 rounded-full bg-slate-300 border border-slate-400/40 group-hover:bg-slate-400"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.section>
  );
}
