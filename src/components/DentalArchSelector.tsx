"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Sparkles, ArrowUpRight, RotateCcw, Stethoscope } from "lucide-react";
import teethData from "../../public/teeth-masks.json";

interface ToothPolygon {
  id: string;
  num: number;
  arch: "upper" | "lower";
  points: string;
}

const TEETH: ToothPolygon[] = teethData.teeth as ToothPolygon[];
const ALL_IDS = TEETH.map((t) => t.id);

// Nombres anatómicos exactos para las 16 piezas superiores y 16 inferiores (de izquierda a derecha en pantalla)
const TOOTH_NAMES: Record<number, string> = {
  1: "Tercer molar derecho (Muela del juicio)",
  2: "Segundo molar derecho",
  3: "Primer molar derecho",
  4: "Segundo premolar derecho",
  5: "Primer premolar derecho",
  6: "Canino derecho (Colmillo)",
  7: "Incisivo lateral derecho",
  8: "Incisivo central derecho",
  9: "Incisivo central izquierdo",
  10: "Incisivo lateral izquierdo",
  11: "Canino izquierdo (Colmillo)",
  12: "Primer premolar izquierdo",
  13: "Segundo premolar izquierdo",
  14: "Primer molar izquierdo",
  15: "Segundo molar izquierdo",
  16: "Tercer molar izquierdo (Muela del juicio)",
};

interface ProblemOption {
  id: string;
  label: string;
  treatment: string;
  description: string;
  unitPrice: number;
  unitLabel: string;
  isGlobal?: boolean;
}

const PROBLEMS: ProblemOption[] = [
  {
    id: "dolor",
    label: "Dolor o sensibilidad",
    treatment: "Resina Estética / Endodoncia",
    description: "Alivio inmediato, eliminación de infección y sellado estético sin dolor.",
    unitPrice: 1200,
    unitLabel: "por pieza",
  },
  {
    id: "caries",
    label: "Caries / Diente picado",
    treatment: "Resina Estética / Endodoncia",
    description: "Limpieza profunda de caries y reconstrucción al tono natural del esmalte.",
    unitPrice: 1350,
    unitLabel: "por pieza",
  },
  {
    id: "fractura",
    label: "Pieza rota o desgastada",
    treatment: "Corona de Porcelana",
    description: "Funda cerámica diseñada en 3D para devolver fuerza y estética completa.",
    unitPrice: 4200,
    unitLabel: "por pieza",
  },
  {
    id: "faltante",
    label: "Diente faltante",
    treatment: "Implante Dental",
    description: "Reemplazo fijo de raíz y corona con titanio biocompatible de alta precisión.",
    unitPrice: 14500,
    unitLabel: "por pieza",
  },
  {
    id: "limpieza",
    label: "Sarro / Encías inflamadas",
    treatment: "Profilaxis / Limpieza Dental",
    description: "Eliminación profunda de sarro, placa y pulido clínico en una sola sesión.",
    unitPrice: 850,
    unitLabel: "sesión completa",
    isGlobal: true,
  },
  {
    id: "ortodoncia",
    label: "Dientes chuecos / Mordida",
    treatment: "Ortodoncia",
    description: "Alineación progresiva con escaneo digital 3D y mensualidades flexibles.",
    unitPrice: 1800,
    unitLabel: "mensualidad",
    isGlobal: true,
  },
];

function getToothFullName(t: ToothPolygon): string {
  const archLabel = t.arch === "upper" ? "Superior" : "Inferior";
  const baseName = TOOTH_NAMES[t.num] || `Pieza #${t.num}`;
  return `${baseName} (${archLabel})`;
}

export default function DentalArchSelector({
  onOpenBooking,
}: {
  onOpenBooking: (treatment?: string, detail?: string) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [problemId, setProblemId] = useState<string>("dolor");

  const toggleTooth = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allSelected = selected.length === ALL_IDS.length && ALL_IDS.length > 0;

  const toggleAll = () => {
    setSelected(allSelected ? [] : [...ALL_IDS]);
  };

  const activeProblem = useMemo(
    () => PROBLEMS.find((p) => p.id === problemId) || PROBLEMS[0],
    [problemId]
  );

  const selectedTeethList = useMemo(
    () => TEETH.filter((t) => selected.includes(t.id)),
    [selected]
  );

  const estimatedPrice = useMemo(() => {
    if (selectedTeethList.length === 0) return 0;
    if (activeProblem.isGlobal) return activeProblem.unitPrice;
    return activeProblem.unitPrice * selectedTeethList.length;
  }, [selectedTeethList, activeProblem]);

  const bookingDetail = useMemo(() => {
    if (selectedTeethList.length === 0) return "";
    const names = selectedTeethList.map((t) => getToothFullName(t)).join(", ");
    return `${activeProblem.label} · ${selectedTeethList.length} ${
      selectedTeethList.length === 1 ? "pieza" : "piezas"
    }: ${names} (Cotización est. desde $${estimatedPrice.toLocaleString("es-MX")} MXN)`;
  }, [selectedTeethList, activeProblem, estimatedPrice]);

  return (
    <section
      id="diagnostico-arcada"
      className="relative py-16 md:py-22 px-6 md:px-14 bg-gradient-to-b from-[#0089C4] via-[#0089C4] to-[#0076AB] overflow-hidden select-none"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-100">
            ORIENTACIÓN Y PRE-COTIZACIÓN INTERACTIVA
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-[42px] font-medium tracking-tight text-white mt-2 leading-[1.1]">
            ¿Qué diente o muela te molesta?
          </h2>
          <p className="text-sm text-white/85 mt-2.5">
            Toca en la arcada las piezas donde sientes dolor o necesitas atención y
            elige el síntoma para ver el tratamiento y cotización estimada.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* COLUMNA IZQUIERDA: ARCADA ANATÓMICA INTERACTIVA */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div
              style={{ aspectRatio: `${teethData.width} / ${teethData.height}` }}
              className="relative w-full max-w-[345px] drop-shadow-[0_24px_38px_rgba(7,25,48,0.34)]"
            >
              <svg
                viewBox={`0 0 ${teethData.width} ${teethData.height}`}
                className="w-full h-full overflow-visible"
                aria-label="Arcada dental interactiva"
              >
                <defs>
                  <clipPath id="selectedTeethClip">
                    {TEETH.filter((t) => selected.includes(t.id)).map((t) => (
                      <polygon key={`clip-${t.id}`} points={t.points} />
                    ))}
                  </clipPath>
                </defs>

                <image
                  href="/Boca-dientes-clean.png"
                  width={teethData.width}
                  height={teethData.height}
                />

                {selected.length > 0 && (
                  <image
                    href="/Boca-dientes-azul.png"
                    width={teethData.width}
                    height={teethData.height}
                    clipPath="url(#selectedTeethClip)"
                  />
                )}

                {TEETH.map((t) => {
                  const isSelected = selected.includes(t.id);
                  const isHovered = hoveredId === t.id;
                  return (
                    <polygon
                      key={t.id}
                      points={t.points}
                      onClick={() => toggleTooth(t.id)}
                      onMouseEnter={() => setHoveredId(t.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      fill={
                        !isSelected && isHovered
                          ? "rgba(56, 189, 248, 0.16)"
                          : "transparent"
                      }
                      stroke={
                        isSelected
                          ? "#0284C7"
                          : isHovered
                          ? "#0089C4"
                          : "transparent"
                      }
                      strokeWidth={isSelected ? "1.35" : isHovered ? "1.1" : "0"}
                      strokeLinejoin="round"
                      className="cursor-pointer transition-colors duration-150"
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          {/* COLUMNA DERECHA: DIAGNÓSTICO DE PIEZA, PROBLEMA Y COTIZACIÓN RECOMENDADA */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-[28px] p-7 sm:p-9 shadow-[0_22px_55px_-15px_rgba(15,23,42,0.09)] border border-slate-200/70">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0089C4]">
                    1. ¿QUÉ MOLESTIA TIENES?
                  </span>
                  <h3 className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-slate-900 mt-0.5">
                    Diagnóstico y cotización
                  </h3>
                </div>

                {selected.length > 0 && (
                  <button
                    onClick={() => setSelected([])}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Limpiar ({selected.length})
                  </button>
                )}
              </div>

              {/* Selector de síntoma / problema */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {PROBLEMS.map((prob) => {
                  const active = prob.id === problemId;
                  return (
                    <button
                      key={prob.id}
                      type="button"
                      onClick={() => setProblemId(prob.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                        active
                          ? "bg-[#0089C4] text-white border-[#0089C4] shadow-sm"
                          : "bg-slate-50 text-slate-600 border-slate-200/80 hover:border-slate-300 hover:text-slate-900"
                      }`}
                    >
                      {prob.label}
                    </button>
                  );
                })}
              </div>

              {/* Resultado dinámico: piezas identificadas + cotización recomendada */}
              <div className="mt-5 min-h-[195px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  {selectedTeethList.length === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col items-center justify-center text-center gap-2 py-8 px-5 rounded-2xl bg-slate-50/85 border border-dashed border-slate-200 text-slate-500"
                    >
                      <Stethoscope className="w-5 h-5 text-[#0089C4]" />
                      <p className="text-xs sm:text-sm font-medium text-slate-700">
                        Toca en la imagen el diente o muela que te molesta
                      </p>
                      <p className="text-xs text-slate-400 max-w-sm">
                        Identificaremos exactamente qué pieza es y te mostraremos el
                        tratamiento y costo estimado para{" "}
                        <span className="text-slate-600 font-medium">
                          {activeProblem.label.toLowerCase()}
                        </span>
                        .
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`${problemId}-${selectedTeethList.length}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3.5"
                    >
                      {/* Bloque 1: Piezas exactas identificadas */}
                      <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-100">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Piezas señaladas ({selectedTeethList.length})
                          </span>
                          <span className="text-[11px] font-medium text-[#0089C4]">
                            {activeProblem.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 max-h-[76px] overflow-y-auto pr-1">
                          {selectedTeethList.map((t) => (
                            <span
                              key={t.id}
                              onClick={() => toggleTooth(t.id)}
                              title="Clic para quitar esta pieza"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-sky-100 text-[11px] font-medium text-slate-700 hover:border-red-200 hover:text-red-600 transition-colors cursor-pointer"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#0089C4]" />
                              {getToothFullName(t)}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Bloque 2: Tratamiento y Cotización Recomendada */}
                      <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-100/90 flex items-start gap-3.5">
                        <div className="w-9 h-9 rounded-xl bg-[#0089C4] text-white flex items-center justify-center shrink-0 mt-0.5">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900 leading-snug">
                              {activeProblem.treatment}
                            </p>
                            <span className="text-xs font-bold text-[#0089C4] bg-white px-2.5 py-0.5 rounded-full border border-sky-100">
                              Desde ${estimatedPrice.toLocaleString("es-MX")} MXN
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                            {activeProblem.description}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1.5">
                            Cálculo estimado ({activeProblem.isGlobal
                              ? activeProblem.unitLabel
                              : `${selectedTeethList.length} ${
                                  selectedTeethList.length === 1 ? "pieza" : "piezas"
                                } × $${activeProblem.unitPrice.toLocaleString("es-MX")} MXN`}) · Sujeto a valoración clínica.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col items-center">
                <button
                  type="button"
                  onClick={toggleAll}
                  className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded-sm flex items-center justify-center border transition-colors ${
                      allSelected
                        ? "bg-[#0089C4] border-[#0089C4] text-white"
                        : "bg-white border-slate-300"
                    }`}
                  >
                    {allSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span>Seleccionar toda la dentadura</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenBooking(activeProblem.treatment, bookingDetail)}
                  className="mt-4 w-full sm:w-auto min-w-[265px] px-7 py-3.5 rounded-full bg-[#0089C4] hover:bg-[#0073A6] text-white text-sm font-semibold shadow-[0_12px_26px_-6px_rgba(0,137,196,0.45)] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Solicitar esta cotización</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


