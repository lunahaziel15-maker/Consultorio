"use client";

import React, { useState, useEffect, useRef} from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  Sparkles,
  Calendar,
  MapPin,
  ShieldCheck,
  Star,
  CheckCircle2,
  ArrowUpRight,
  X,
  Clock,
  Phone,
  Scan,
} from "lucide-react";
import ToothPieceShowcase from "@/components/ToothPieceShowcase";
import DentalArchSelector from "@/components/DentalArchSelector";
import WhiteningArchSlider from "@/components/WhiteningArchSlider";
import { SPECIALISTS, saveAppointment, inferSpecialistByTreatment } from "@/lib/appointmentsStore";

const getLocalTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};


const TECH_STEPS = [
  {
    id: "escaner",
    title: "Escáner 3D",
    desc: "Ves tu boca en pantalla en tiempo real sin pastas ni moldes incómodos.",
    badge: "Precisión micrométrica",
    metric: "60 seg",
    metricLabel: "Escaneo digital completo",
  },
  {
    id: "radiografia",
    title: "Radiografía digital",
    desc: "Imagen inmediata con 90% menos radiación para detectar caries ocultas al instante.",
    badge: "Diagnóstico HD",
    metric: "0 seg",
    metricLabel: "Revelado instantáneo en sillón",
  },
  {
    id: "sala",
    title: "Sala preparada",
    desc: "Anestesia digital controlada y música ambiental para una sesión sin ansiedad.",
    badge: "Protocolo Sin Dolor",
    metric: "100%",
    metricLabel: "Confort térmico y acústico",
  },
  {
    id: "esterilizado",
    title: "Material esterilizado",
    desc: "Instrumental sellado en autoclave hospitalario abierto frente a ti antes de iniciar.",
    badge: "Bioseguridad Certificada",
    metric: "ISO",
    metricLabel: "Control bacteriológico estricto",
  },
];

const DOCTORS = [
  {
    name: "Dra. Valeria Mendoza",
    role: "Rehabilitación & Estética Digital",
    exp: "11 años de experiencia • Especialidad UNAM",
    initials: "VM",
  },
  {
    name: "Dr. Sebastián Torres",
    role: "Implantología & Cirugía Guiada 3D",
    exp: "14 años de experiencia • Posgrado en Implantología",
    initials: "ST",
  },
  {
    name: "Dr. Mateo Castellanos",
    role: "Ortodoncia Invisible & Armonización",
    exp: "9 años de experiencia • Certificación Invisalign",
    initials: "MC",
  },
];

const REVIEWS = [
  {
    quote:
      "Vi mi boca en 3D antes de empezar. Así sí me animé y cero dolor.",
    author: "Fernanda R.",
    treatment: "Profilaxis & Resinas",
  },
  {
    quote:
      "Me entregaron el precio cerrado desde la primera cita, sin sorpresas.",
    author: "Carlos M.",
    treatment: "Implante Dental 3D",
  },
  {
    quote:
      "Cerraron el espacio de mis dientes en meses, sin brackets metálicos.",
    author: "Sofía L.",
    treatment: "Alineadores Invisibles",
  },
  {
    quote:
      "Todo limpio y explicado paso a paso. Volví con toda mi familia.",
    author: "Alejandro G.",
    treatment: "Limpieza Ultrasónica",
  },
];

const FOUR_STEPS = [
  {
    num: "01",
    title: "Pides tu cita",
    desc: "En línea o por WhatsApp. Te confirmamos horario sin esperas.",
  },
  {
    num: "02",
    title: "Revisión y escaneo",
    desc: "Ves tu boca en pantalla 3D y te explicamos todo sin prisas.",
  },
  {
    num: "03",
    title: "Tu plan con precio",
    desc: "Sabes exactamente qué haremos y cuánto cuesta antes de empezar.",
  },
  {
    num: "04",
    title: "Empezamos",
    desc: "Sin dolor y a tu ritmo, con seguimiento personalizado.",
  },
];

const AI_TREATMENT_OPTIONS = [
  "Valoración Digital 3D",
  "Profilaxis / Limpieza Dental",
  "Restauración / Resina Estética",
  "Blanqueamiento + Restauración",
  "Implantes Dentales 3D",
  "Coronas de Porcelana",
  "Endodoncia",
  "Ortodoncia / Alineadores Invisibles",
];

const stripAsterisks = (value: string) => value.replace(/\*+/g, "");

const TREATMENT_BUTTONS = [
  "Valoración Digital 3D",
  "Profilaxis / Limpieza Dental",
  "Restauración / Resina Estética",
  "Blanqueamiento + Restauración",
  "Implantes Dentales 3D",
  "Coronas de Porcelana",
  "Endodoncia",
  "Ortodoncia / Alineadores Invisibles",
];

export default function Home() {
  const aiScrollRef = useRef<HTMLDivElement | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);
const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<"privacidad" | "cofepris" | null>(null);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState<{ role: "assistant" | "user"; text: string }[]>([
    {
      role: "assistant",
      text: "Hola, soy el Asistente IA de Dental Life en Leon. Con gusto te comparto informacion sobre nuestros tratamientos, escaneo 3D, horarios o precios de la pagina. Si en algun momento deseas agendar una consulta, sera totalmente opcional.",
    },
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showChatTreatments, setShowChatTreatments] = useState(false);
  const [showTreatmentSelector, setShowTreatmentSelector] = useState(false);

  useEffect(() => {
    if (aiScrollRef.current) {
      aiScrollRef.current.scrollTop = aiScrollRef.current.scrollHeight;
    }
  }, [aiMessages, isAiLoading, showChatTreatments, isAiOpen]);



  const [selectedTreatment, setSelectedTreatment] = useState("Valoración Digital 3D");
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<"" | "vm" | "st" | "mc">("");
  const [bookingDetail, setBookingDetail] = useState<string>("");
  const [assignedSpecialistName, setAssignedSpecialistName] = useState<string>("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [activeTech, setActiveTech] = useState(0);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("10:00 AM");

  const handleOpenBooking = (
    treatmentName = "Valoración Digital 3D",
    detail = "",
    specialistId: "" | "vm" | "st" | "mc" = ""
  ) => {
    setSelectedTreatment(treatmentName);
    setSelectedSpecialistId(specialistId);
    setBookingDetail(detail);
    setPatientName("");
    setPatientPhone("");
    setBookingDate(getLocalTodayISO());
    setBookingSuccess(false);
    setIsBookingOpen(true);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const targetDoc =
      SPECIALISTS.find((s) => s.id === selectedSpecialistId) ||
      inferSpecialistByTreatment(selectedTreatment);

    saveAppointment({
      specialistId: targetDoc.id,
      specialistName: targetDoc.name,
      treatment: selectedTreatment,
      detail: bookingDetail || undefined,
      patientName,
      patientPhone,
      date: bookingDate,
      time: bookingTime,
    });

    setAssignedSpecialistName(targetDoc.name);
    setBookingSuccess(true);
  };


  const handleSendAi = async (customText?: string) => {
    const query = (customText ?? aiInput).trim();
    if (!query || isAiLoading) return;

    const cleanText = query.replace(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}]/gu,
      ""
    );

    const lower = cleanText.toLowerCase();
    const isTreatmentChoice = cleanText.startsWith("Tratamiento seleccionado:");
    const asksTreatmentOrQuote =
      !isTreatmentChoice &&
      (lower.includes("cotiz") ||
        lower.includes("tratamiento") ||
        lower.includes("precio") ||
        lower.includes("costo"));

    if (asksTreatmentOrQuote) {
      setShowChatTreatments(true);
    } else if (isTreatmentChoice) {
      setShowChatTreatments(false);
    }

    const nextHistory: { role: "assistant" | "user"; text: string }[] = [
      ...aiMessages,
      { role: "user", text: cleanText },
    ];


    setAiMessages(nextHistory);
    if (!customText) setAiInput("");
    setIsAiLoading(true);

    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextHistory }),
      });

      const data = await res.json();
      const rawReply =
        res.ok && typeof data?.reply === "string" && data.reply.trim()
          ? data.reply.trim()
          : "Con mucho gusto te atiendo. Por el momento tuve un inconveniente de conexion; si gustas, puedes intentarlo de nuevo o pedir una consulta cuando lo consideres oportuno, sin ningun compromiso.";

      const sanitizedReply = rawReply.replace(/\*+/g, "");
      setAiMessages((prev) => [...prev, { role: "assistant", text: sanitizedReply }]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Con mucho gusto te atiendo. No fue posible establecer comunicacion en este momento; puedes volver a intentarlo cuando gustes, y agendar una consulta siempre sera una opcion libre y sin compromiso.",
        },
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 620], [0, 95]);
  const heroBgScale = useTransform(scrollY, [0, 620], [1, 1.06]);
  const heroBgFade = useTransform(scrollY, [180, 620], [1, 0.25]);

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-[#0089C4] selection:text-white" >
      {/* =====================================================================
          1. HERO AZUL CLÍNICO MONUMENTAL
      ===================================================================== */}
      <section className="relative bg-[#0089C4] text-white overflow-hidden h-[100svh] min-h-[600px] max-h-[760px] flex flex-col justify-between" >
        <motion.div className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden bg-[#0089C4]"
          style={{
            y: heroBgY,
            scale: heroBgScale,
            opacity: heroBgFade,
            maskImage:
              "linear-gradient(to bottom, black 74%, rgba(0,0,0,0.85) 84%, rgba(0,0,0,0.4) 93%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 74%, rgba(0,0,0,0.85) 84%, rgba(0,0,0,0.4) 93%, transparent 100%)",
          }}
          
        >
          <img className="w-full h-[112%] max-w-none object-cover object-bottom"
            src="/inicio-ceruleo.png"
            alt="Dental Life arcada dental 3D"
            
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0077AB]/25 via-transparent to-transparent"  />
        </motion.div>

        {/* NAVBAR INTEGRADA SOBRE EL HERO */}
        <header className="relative z-30 w-full max-w-7xl mx-auto flex items-center justify-between px-6 md:px-12 py-4" >
          <a className="flex items-center gap-2.5 group" href="#" >
            <img className="h-8 sm:h-9 w-auto object-contain"
              src="/letras-logo.png"
              alt="Dental Life"
              
            />
          </a>

          <nav className="hidden lg:flex items-center justify-center gap-7 mx-auto text-xs font-medium text-white/90" >
            <a className="hover:text-white transition-colors" href="#tratamientos" >
              Tratamientos
            </a>
            <a className="hover:text-white transition-colors" href="#diagnostico-arcada" >
              Diagnóstico 3D
            </a>
            <a className="hover:text-white transition-colors" href="#resultados" >
              Casos
            </a>
            <a className="hover:text-white transition-colors" href="#equipo" >
              Equipo
            </a>
            <a className="hover:text-white transition-colors" href="#proceso" >
              Cómo funciona
            </a>
          </nav>
        </header>

        {/* CONTENIDO PRINCIPAL */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-6 md:px-12 pt-0 pb-44 sm:pb-52 lg:pb-60 my-auto" >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" >
            <motion.div className="lg:col-span-7 space-y-4"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 text-[10px] font-semibold uppercase tracking-[0.18em] text-white" >
                CLÍNICA DENTAL DIGITAL • LEÓN
              </div>

              <h1 className="font-display text-4xl sm:text-5xl md:text-[62px] font-medium tracking-tight text-white leading-[0.98] drop-shadow-[0_2px_16px_rgba(14,82,175,0.28)]" >
                Recupera <br />
                tu sonrisa
              </h1>

              <p className="text-white/95 text-xs sm:text-sm leading-relaxed max-w-md drop-shadow-[0_1px_10px_rgba(14,82,175,0.22)]" >
                Implantes, carillas y ortodoncia planificados en 3D, con tu plan
                y tu precio cerrados desde la primera cita.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-4" >
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleOpenBooking("Valoración Digital 3D")}
                  className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#F5F2EB] hover:bg-white text-slate-900 font-semibold text-xs sm:text-sm shadow-lg shadow-blue-950/20 transition-all cursor-pointer"
                >
                  <span>Agenda tu cita</span>
                  <span className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" >
                    <ArrowUpRight className="w-4 h-4"  />
                  </span>
                </motion.button>
              </div>
            </motion.div>

            {/* Tarjetas de confianza a la derecha */}
            <motion.div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: "easeOut" }}
              
            >
              <div className="p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 w-full sm:w-auto lg:w-72" >
                <span className="font-display text-2xl sm:text-3xl font-semibold text-white block" >
                  98%
                </span>
                <span className="text-xs text-white/90" >
                  de pacientes vuelven y nos recomiendan
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center gap-3 w-full sm:w-auto lg:w-72" >
                <div className="w-9 h-9 rounded-full bg-white/20 border border-white/35 flex items-center justify-center font-display font-semibold text-xs text-white shrink-0" >
                  4.9★
                </div>
                <div>
                  <p className="text-xs font-semibold text-white" >
                    Atención sin dolor
                  </p>
                  <p className="text-[11px] text-white/90" >
                    +480 sonrisas restauradas con escaneo 3D
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. TRATAMIENTOS PIEZA POR PIEZA + SIMULADOR DE ARCADA EN AZUL CLÍNICO
      ===================================================================== */}
      <div className="pt-2 lg:pt-4" >
        <ToothPieceShowcase onSelectTreatment={handleOpenBooking} />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <DentalArchSelector onOpenBooking={handleOpenBooking} />
        </motion.div>
      </div>

      {/* =====================================================================
          3. CASOS REALES: ARRASTRA Y MIRA LO QUE CAMBIA (FONDO BLANCO LIMPIO)
      ===================================================================== */}
      <motion.section className="py-24 px-6 md:px-14 bg-white text-slate-900 relative overflow-hidden"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        id="resultados"
        
      >
        <div className="max-w-6xl mx-auto relative z-10" >
          <div className="text-center max-w-xl mx-auto mb-14" >
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0089C4]" >
              CASOS REALES
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-slate-900 mt-2 leading-[1.08]" >
              Arrastra y mira <br />
              lo que cambia
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" >
            {/* Tarjeta Clínica Izquierda */}
            <div className="lg:col-span-5 p-7 sm:p-8 rounded-3xl bg-white text-slate-900 border border-white/80 shadow-[0_24px_50px_-14px_rgba(7,25,48,0.26)] space-y-5" >
              <span className="inline-block px-3 py-1 rounded-full bg-sky-100 text-[#0089C4] text-xs font-semibold" >
                Blanqueamiento + Restauración
              </span>
              <h3 className="font-display text-2xl font-semibold text-slate-900" >
                Eliminación de caries y sarro profundo
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed" >
                Devolvemos la estructura, el brillo y la salud completa del
                esmalte en una sola sesión clínica sin sensibilidad posterior.
              </p>

              <div className="pt-3 border-t border-slate-200/80 grid grid-cols-2 gap-4 text-xs" >
                <div>
                  <span className="text-slate-400 block" >Duración</span>
                  <span className="font-semibold text-slate-900" >1 sesión (45 min)</span>
                </div>
                <div>
                  <span className="text-slate-400 block" >Sensibilidad</span>
                  <span className="font-semibold text-emerald-600" >0% sin dolor</span>
                </div>
              </div>

              <button
                onClick={() => handleOpenBooking("Restauración y Blanqueamiento")}
                className="w-full py-3.5 rounded-full bg-[#071930] hover:bg-[#0F2F57] text-white font-semibold text-xs transition-colors cursor-pointer shadow-sm"
              >
                Quiero este resultado
              </button>
            </div>

            {/* Comparador Interactivo Derecha */}
            <div className="lg:col-span-7" >
              <WhiteningArchSlider />
            </div>
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          4. QUIÉN TE ATIENDE
      ===================================================================== */}
      <motion.section className="py-24 px-6 md:px-14 bg-gradient-to-b from-[#0089C4] via-[#0089C4] to-[#0076AB] text-white"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        id="equipo"
        
      >
        <div className="max-w-6xl mx-auto" >
          <div className="text-center max-w-xl mx-auto mb-14" >
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-100" >
              EQUIPO CLÍNICO
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white mt-2" >
              Quién te atiende
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7" >
            {DOCTORS.map((doc, idx) => (
              <motion.div className="group rounded-[28px] bg-white p-7 sm:p-8 shadow-[0_24px_50px_-14px_rgba(7,25,48,0.26)] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1.5"
                key={doc.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6" >
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#071930] to-[#0F2F57] text-white flex items-center justify-center font-display text-xl font-semibold tracking-tight shadow-md shrink-0 group-hover:scale-105 transition-transform" >
                      {doc.initials}
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-[#0089C4] text-[11px] font-semibold" >
                      <ShieldCheck className="w-3.5 h-3.5"  />
                      Certificado
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-slate-900 tracking-tight" >
                    {doc.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#0089C4] mt-1" >
                    {doc.role}
                  </p>
                  <p className="text-xs text-slate-500 mt-3 leading-relaxed" >
                    {doc.exp}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between" >
                  <span className="text-[11px] font-medium text-slate-400" >
                    Cédula verificada
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenBooking("Valoración Digital 3D", "", idx === 0 ? "vm" : idx === 1 ? "st" : "mc")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-[#0089C4] transition-colors cursor-pointer"
                  >
                    <span>Agendar</span>
                    <ArrowUpRight className="w-3.5 h-3.5"  />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          5. VES TU BOCA ANTES DE TOCARLA (TECNOLOGÍA INTERACTIVA)
      ===================================================================== */}
      <motion.section className="py-14 sm:py-16 px-6 md:px-14 bg-white border-y border-slate-100"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        id="tecnologia"
        
      >
        <div className="max-w-6xl mx-auto" >
          <div className="max-w-xl mb-8" >
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400" >
              TECNOLOGÍA Y CONFORT
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900 mt-1.5 leading-[1.08]" >
              Ves tu boca <br />
              antes de tocarla
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center" >
            <div className="lg:col-span-5 divide-y divide-slate-200/80 border-y border-slate-200/80" >
              {TECH_STEPS.map((step, idx) => {
                const isSelected = activeTech === idx;
                return (
                  <button
                    key={step.id}
                    onClick={() => setActiveTech(idx)}
                    className={`w-full py-3.5 px-3 text-left transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                      isSelected ? "bg-slate-50 rounded-2xl shadow-2xs" : ""
                    }`}
                  >
                    <div>
                      <h3 className="`font-display text-lg font-medium ${
                          isSelected ? "text-[#0089C4]" : "text-slate-800""
                        `}
                      >
                        {step.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed" >
                        {step.desc}
                      </p>
                    </div>
                    <span className="`w-2 h-2 rounded-full mt-2 shrink-0 ${
                        isSelected ? "bg-[#0089C4]" : "bg-slate-300""
                      `}
                    />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7" >
              <AnimatePresence mode="wait">
                <motion.div className="rounded-3xl bg-gradient-to-br from-[#0089C4] to-[#1FA4DC] text-white p-8 sm:p-12 shadow-xl relative overflow-hidden min-h-[270px] flex flex-col justify-between"
                  key={TECH_STEPS[activeTech].id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  
                >
                  <div className="flex items-center justify-between" >
                    <span className="px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-medium" >
                      {TECH_STEPS[activeTech].badge}
                    </span>
                    <Scan className="w-6 h-6 text-cyan-200"  />
                  </div>

                  <div className="my-8" >
                    <span className="font-display text-5xl sm:text-6xl font-semibold block" >
                      {TECH_STEPS[activeTech].metric}
                    </span>
                    <span className="text-sm text-blue-100 mt-1 block" >
                      {TECH_STEPS[activeTech].metricLabel}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-blue-50/90 max-w-md leading-relaxed" >
                    {TECH_STEPS[activeTech].desc}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          6. LO QUE DICEN AL SALIR
      ===================================================================== */}
      <motion.section className="py-24 px-6 md:px-14 bg-gradient-to-b from-[#0089C4] to-[#29AEE8] text-white"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        
      >
        <div className="max-w-6xl mx-auto" >
          <div className="text-center max-w-xl mx-auto mb-14" >
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80" >
              PACIENTES REALES
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white mt-2" >
              Lo que dicen al salir
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" >
            {REVIEWS.map((rev) => (
              <div className="p-6 rounded-3xl bg-white text-slate-900 shadow-lg shadow-blue-950/10 flex flex-col justify-between space-y-6"
                key={rev.author}
                
              >
                <div>
                  <div className="flex items-center gap-0.5 text-amber-400 mb-3" >
                    {[...Array(5)].map((_, i) => (
                      <Star className="w-3.5 h-3.5 fill-current" key={i}  />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed" >
                    “{rev.quote}”
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100" >
                  <span className="text-xs font-bold text-slate-900 block" >
                    {rev.author}
                  </span>
                  <span className="text-[11px] text-slate-400" >
                    {rev.treatment}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          7. DE LA CITA A TU PLAN, EN CUATRO PASOS
      ===================================================================== */}
      <motion.section className="py-14 sm:py-16 px-6 md:px-14 bg-white"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        id="proceso"
        
      >
        <div className="max-w-6xl mx-auto" >
          <div className="max-w-xl mb-8" >
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400" >
              CÓMO FUNCIONA
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900 mt-1.5 leading-[1.08]" >
              De la cita a tu plan, <br />
              en cuatro pasos
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center" >
            <div className="lg:col-span-6 space-y-5" >
              {FOUR_STEPS.map((st) => (
                <div className="flex items-start gap-4" key={st.num} >
                  <span className="font-display text-xs font-bold text-[#0089C4] bg-blue-50 px-2.5 py-1 rounded-full mt-0.5" >
                    {st.num}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-medium text-slate-900" >
                      {st.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed" >
                      {st.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-6" >
              <div className="rounded-[32px] bg-[#F4F7FC] border border-slate-200/80 p-7 sm:p-9 shadow-sm space-y-6" >
                <div className="flex items-center justify-between" >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#0089C4]" >
                      PRESUPUESTO DIGITAL TRANSPARENTE
                    </span>
                    <h3 className="font-display text-xl font-semibold text-slate-900 mt-0.5" >
                      Plan de Tratamiento
                    </h3>
                  </div>
                  <ShieldCheck className="w-6 h-6 text-emerald-600"  />
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200/70 space-y-3 text-xs" >
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100" >
                    <span className="text-slate-600" >
                      Escaneo Intraoral 3D + Diagnóstico
                    </span>
                    <span className="font-semibold text-emerald-600" >
                      Incluido
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100" >
                    <span className="text-slate-600" >
                      Profilaxis Ultrasónica Air-Flow
                    </span>
                    <span className="font-semibold text-slate-900" >
                      $950 MXN
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5" >
                    <span className="text-slate-600" >
                      Restauración Biomimética (por pieza)
                    </span>
                    <span className="font-semibold text-slate-900" >
                      $1,100 MXN
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2" >
                  <div className="text-xs text-slate-500" >
                    Sin cargos ocultos • Pagos flexibles
                  </div>
                  <button
                    onClick={() => handleOpenBooking("Valoración Digital 3D")}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0089C4] hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>Agendar mi cita ahora</span>
                    <ArrowUpRight className="w-4 h-4"  />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          FOOTER CLÍNICO
      ===================================================================== */}
      <footer className="bg-[#0089C4] text-white py-14 px-6 md:px-14" >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-white/20" >
          <div className="space-y-2" >
            <div className="flex items-center gap-2" >
              <img className="h-8 w-auto object-contain"
                src="/letras-logo.png"
                alt="Dental Life"
                
              />
            </div>
            <p className="text-xs text-white/90 max-w-sm" >
              Odontología de alta precisión, tratamientos sin dolor y
              precios transparentes desde la primera consulta.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-white/95" >
            <div className="flex items-start gap-2" >
              <MapPin className="w-4 h-4 text-sky-100 shrink-0 mt-0.5"  />
              <span>Blvd. Campestre #1420, Jardines del Moral, León, Gto.</span>
            </div>
            <div className="flex items-start gap-2" >
              <Clock className="w-4 h-4 text-sky-100 shrink-0 mt-0.5"  />
              <span>Lun–Vie 9:30–19:30 • Sáb 9:30–14:30</span>
            </div>
            <div className="flex items-center gap-2" >
              <Phone className="w-4 h-4 text-sky-100 shrink-0"  />
              <span>(477) 123-4567</span>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/85 gap-2" >
          <span>© {currentYear} Dental Life. Todos los derechos reservados.</span>
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/90" >
            <button
              type="button"
              onClick={() => setLegalModal("privacidad")}
              className="hover:text-white transition-colors underline-offset-4 hover:underline cursor-pointer"
            >
              Aviso de Privacidad
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setLegalModal("cofepris")}
              className="hover:text-white transition-colors underline-offset-4 hover:underline cursor-pointer"
            >
              Permiso COFEPRIS
            </button>
          </div>
        </div>
      </footer>

      {/* BOTON FLOTANTE REDONDO DEL ASISTENTE IA */}
      <button
        type="button"
        onClick={() => setIsAiOpen((prev) => !prev)}
        aria-label="Abrir Asistente IA de Dental Life"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-[#0089C4] to-[#1FA4DC] hover:from-[#154688] hover:to-[#2563EB] text-white shadow-xl shadow-blue-950/30 border border-white/25 flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
      >
        <img className="w-10 h-10 object-contain pointer-events-none select-none" src="/Logo-assistente.png" alt="Asistente IA Dental Life"  />
      
      </button>

      {/* VENTANA DE CONVERSACION DEL ASISTENTE IA */}
      {isAiOpen && (
        <div className="fixed bottom-24 right-5 z-50 w-[92vw] sm:w-[390px] max-h-[75vh] rounded-3xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden flex flex-col" >
          <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#1956A6] to-[#2B76D2] text-white shrink-0" >
            <div className="flex items-center gap-2.5" >
              <div className="w-9 h-9 rounded-full bg-[#0089C4] border border-white/25 flex items-center justify-center shrink-0" >
                <img className="w-6 h-6 object-contain pointer-events-none select-none"
                  src="/Logo-assistente.png"
                  alt="Asistente IA Dental Life"
                  
                />
              </div>
              <div>
                <p className="text-xs font-semibold leading-tight" >Asistente IA • Dental Life</p>
                <p className="text-[11px] text-blue-100" >En línea • León, Gto.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAiOpen(false)}
              aria-label="Cerrar Asistente IA"
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4"  />
            </button>
          </div>

          <div className="p-4 space-y-3 flex-1 min-h-[180px] max-h-[46vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] bg-slate-50/70 text-xs"
            ref={aiScrollRef}
            
          >
            {aiMessages.map((msg, idx) => (
              <div className="`flex ${msg.role === "user" ? "justify-end" : "justify-start""
                key={idx}
                `}
              >
                <div className="`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-2xs whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-[#0089C4] text-white rounded-br-sm"
                      : "bg-white text-slate-700 border border-slate-200/80 rounded-bl-sm""
                  `}
                >
                  {msg.text.replace(/\*+/g, "")}
                </div>
              </div>
            ))}

            {showChatTreatments && !isAiLoading && (
              <div className="flex justify-start" >
                <div className="w-full max-w-[92%] rounded-2xl p-3 bg-white border border-slate-200/90 shadow-2xs space-y-2" >
                  <p className="text-[11px] font-semibold text-slate-700" >
                    Selecciona un tratamiento para ver detalles:
                  </p>
                  <div className="flex flex-col gap-1.5" >
                    {TREATMENT_BUTTONS.map((treatment) => (
                      <button
                        key={treatment}
                        type="button"
                        onClick={() =>
                          handleSendAi(`Tratamiento seleccionado: ${treatment}`)
                        }
                        className="w-full text-left px-3 py-2 rounded-xl border border-[#0089C4]/25 bg-sky-50/70 hover:bg-[#0089C4] text-[#0089C4] hover:text-white text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        {treatment}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {isAiLoading && (
              <div className="flex justify-start" >
                <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed bg-white text-slate-500 border border-slate-200/80 rounded-bl-sm" >
                  Redactando respuesta...
                </div>
              </div>
            )}
          </div>

          <div className="px-4 pt-2.5 pb-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5 shrink-0" >
            <button
              type="button"
              disabled={isAiLoading}
              onClick={() => handleSendAi("Quiero cotizar un tratamiento")}
              className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0089C4] text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              Cotizar tratamiento
            </button>
            <button
              type="button"
              disabled={isAiLoading}
              onClick={() => handleSendAi("¿Qué horarios y ubicación tienen?")}
              className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0089C4] text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              Horarios y ubicación
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAiOpen(false);
                handleOpenBooking("Valoración Digital 3D");
              }}
              className="px-2.5 py-1 rounded-full bg-[#0089C4] hover:bg-blue-800 text-white text-[11px] font-medium transition-colors cursor-pointer"
            >
              Agendar cita
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendAi();
            }}
            className="p-3 bg-white flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Escribe tu duda dental..."
              className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0089C4] focus:bg-white"
            />
            <button className="px-4 py-2 rounded-full bg-[#0089C4] hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer"
              type="submit"
              
            >
              Enviar
            </button>
          </form>
        </div>
      )}

      {/* MODAL PARA COTIZAR Y AGENDAR CITA */}
      {isBookingOpen && (
        <div
          onClick={() => setIsBookingOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white text-slate-900 p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4" >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#0089C4]" >
                  COTIZACIÓN Y CITA DIGITAL
                </span>
                <h3 className="font-display text-xl font-semibold text-slate-900 mt-0.5" >
                  Agenda o cotiza tu tratamiento
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBookingOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Cerrar modal"
              >
                <X className="w-4 h-4"  />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="py-6 text-center space-y-3" >
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto"  />
                <h4 className="font-display text-lg font-semibold text-slate-900" >
                  ¡Solicitud recibida en Dental Life!
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto" >
                  Notificamos directamente a <strong>{assignedSpecialistName}</strong> sobre tu cita de <strong>{selectedTreatment}</strong>
                  {bookingDate ? ` para el ${bookingDate}` : ""}
                  {bookingTime ? ` a las ${bookingTime}` : ""}. Nuestro equipo en León te contactará para confirmar tu cotización y horario.
                </p>
                <div className="pt-2" >
                  <button
                    type="button"
                    onClick={() => {
                      setBookingSuccess(false);
                      setIsBookingOpen(false);
                    }}
                    className="px-5 py-2.5 rounded-full bg-[#0089C4] hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Listo
                  </button>
                </div>
              </div>
            ) : (
              <form className="space-y-4 text-xs" onSubmit={handleConfirmBooking} >
                <div>
                  <label className="block font-semibold text-slate-700 mb-1" >
                    Tratamiento o cotización
                  </label>
                  <select
                    value={selectedTreatment}
                    onChange={(e) => { setSelectedTreatment(e.target.value); setPatientName(""); setPatientPhone(""); }}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0089C4]"
                  >
                    <option value="Valoración Digital 3D">Valoración Digital 3D</option>
                    <option value="Implante Dental">Implante Dental</option>
                    <option value="Resina Estética / Endodoncia">Resina Estética / Endodoncia</option>
                    <option value="Corona de Porcelana">Corona de Porcelana</option>
                    <option value="Profilaxis / Limpieza Dental">Profilaxis / Limpieza Dental</option>
                    <option value="Ortodoncia">Ortodoncia</option>
                    <option value="Restauración y Blanqueamiento">Restauración y Blanqueamiento</option>
                    <option value="Cotización General de Plan">Cotización General de Plan</option>
                  </select>
                  {bookingDetail && (
                    <div className="mt-2.5 p-3 rounded-xl bg-sky-50/80 border border-sky-100 text-xs text-slate-700 leading-relaxed" >
                      <span className="font-semibold text-[#0089C4] block mb-0.5" >
                        Detalle de tu diagnóstico:
                      </span>
                      {bookingDetail}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1" >
                    Especialista asignado (notificación directa)
                  </label>
                  <select
                    value={selectedSpecialistId}
                    onChange={(e) => setSelectedSpecialistId(e.target.value as "" | "vm" | "st" | "mc")}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:border-[#0089C4]"
                  >
                    <option value="">Asignación automática según tratamiento</option>
                    <option value="vm">Dra. Valeria Mendoza — Rehabilitación & Estética</option>
                    <option value="st">Dr. Sebastián Torres — Implantología 3D</option>
                    <option value="mc">Dr. Mateo Castellanos — Ortodoncia Invisible</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" >
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1" >
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      required
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Ej. Valeria López"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1" >
                      Teléfono / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder="477 000 0000"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" >
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1" >
                      Fecha preferida
                    </label>
                    <input
                      type="date"
                      min={getLocalTodayISO()}
                      value={bookingDate && bookingDate >= getLocalTodayISO() ? bookingDate : getLocalTodayISO()}
                      onChange={(e) => setBookingDate(e.target.value)}
                      style={{ width: "100%", minWidth: 0, maxWidth: "100%", boxSizing: "border-box" }}
                      className="w-full min-w-0 max-w-full block rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1" >
                      Horario
                    </label>
                    <select
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 bg-white focus:outline-none focus:border-blue-600"
                    >
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="12:00 PM">12:00 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                      <option value="06:00 PM">06:00 PM</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5" >
                  <button
                    type="button"
                    onClick={() => setIsBookingOpen(false)}
                    className="px-4 py-2.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0089C4] hover:bg-blue-800 text-white font-semibold transition-colors cursor-pointer"
                    type="submit"
                    
                  >
                    <Calendar className="w-4 h-4"  />
                    <span>Confirmar cotización / cita</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL LEGAL: AVISO DE PRIVACIDAD Y PERMISO COFEPRIS */}
      {legalModal && (
        <div
          onClick={() => setLegalModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white text-slate-800 p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3" >
              <h3 className="text-lg font-bold text-slate-900" >
                {legalModal === "privacidad"
                  ? "Aviso de Privacidad — Dental Life"
                  : "Permiso Sanitario COFEPRIS — Dental Life"}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-semibold px-2 py-1 rounded-lg cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            {legalModal === "privacidad" ? (
              <div className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed" >
                <p>
                  <strong>Dental Life</strong> (León, Guanajuato) recaba y trata sus datos personales y de salud exclusivamente para agendar citas, integrar su expediente clínico odontológico, elaborar planes de tratamiento y dar seguimiento a su atención.
                </p>
                <p>
                  Usted puede ejercer en cualquier momento sus derechos de Acceso, Rectificación, Cancelación y Oposición (ARCO) comunicándose directamente con nuestra clínica.
                </p>
              </div>
            ) : (
              <div className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed" >
                <p>
                  Los servicios de odontología, diagnóstico digital y estética dental de <strong>Dental Life</strong> en León, Guanajuato operan bajo regulación sanitaria aplicable en materia de salud y publicidad sanitaria.
                </p>
                <p className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700" >
                  <strong>Clave / Folio de Aviso o Permiso Sanitario:</strong> Pendiente de asignar / Capturar folio oficial de la clínica.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
