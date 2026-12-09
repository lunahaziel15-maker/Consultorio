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
    title: "EscÃ¡ner 3D",
    desc: "Ves tu boca en pantalla en tiempo real sin pastas ni moldes incÃ³modos.",
    badge: "PrecisiÃ³n micromÃ©trica",
    metric: "60 seg",
    metricLabel: "Escaneo digital completo",
  },
  {
    id: "radiografia",
    title: "RadiografÃ­a digital",
    desc: "Imagen inmediata con 90% menos radiaciÃ³n para detectar caries ocultas al instante.",
    badge: "DiagnÃ³stico HD",
    metric: "0 seg",
    metricLabel: "Revelado instantÃ¡neo en sillÃ³n",
  },
  {
    id: "sala",
    title: "Sala preparada",
    desc: "Anestesia digital controlada y mÃºsica ambiental para una sesiÃ³n sin ansiedad.",
    badge: "Protocolo Sin Dolor",
    metric: "100%",
    metricLabel: "Confort tÃ©rmico y acÃºstico",
  },
  {
    id: "esterilizado",
    title: "Material esterilizado",
    desc: "Instrumental sellado en autoclave hospitalario abierto frente a ti antes de iniciar.",
    badge: "Bioseguridad Certificada",
    metric: "ISO",
    metricLabel: "Control bacteriolÃ³gico estricto",
  },
];

const DOCTORS = [
  {
    name: "Dra. Valeria Mendoza",
    role: "RehabilitaciÃ³n & EstÃ©tica Digital",
    exp: "11 aÃ±os de experiencia • Especialidad UNAM",
    initials: "VM",
  },
  {
    name: "Dr. SebastiÃ¡n Torres",
    role: "ImplantologÃ­a & CirugÃ­a Guiada 3D",
    exp: "14 aÃ±os de experiencia • Posgrado en ImplantologÃ­a",
    initials: "ST",
  },
  {
    name: "Dr. Mateo Castellanos",
    role: "Ortodoncia Invisible & ArmonizaciÃ³n",
    exp: "9 aÃ±os de experiencia • CertificaciÃ³n Invisalign",
    initials: "MC",
  },
];

const REVIEWS = [
  {
    quote:
      "Vi mi boca en 3D antes de empezar. AsÃ­ sÃ­ me animÃ© y cero dolor.",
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
      "Cerraron el espacio de mis dientes en meses, sin brackets metÃ¡licos.",
    author: "SofÃ­a L.",
    treatment: "Alineadores Invisibles",
  },
  {
    quote:
      "Todo limpio y explicado paso a paso. VolvÃ­ con toda mi familia.",
    author: "Alejandro G.",
    treatment: "Limpieza UltrasÃ³nica",
  },
];

const FOUR_STEPS = [
  {
    num: "01",
    title: "Pides tu cita",
    desc: "En lÃ­nea o por WhatsApp. Te confirmamos horario sin esperas.",
  },
  {
    num: "02",
    title: "RevisiÃ³n y escaneo",
    desc: "Ves tu boca en pantalla 3D y te explicamos todo sin prisas.",
  },
  {
    num: "03",
    title: "Tu plan con precio",
    desc: "Sabes exactamente quÃ© haremos y cuÃ¡nto cuesta antes de empezar.",
  },
  {
    num: "04",
    title: "Empezamos",
    desc: "Sin dolor y a tu ritmo, con seguimiento personalizado.",
  },
];

const AI_TREATMENT_OPTIONS = [
  "ValoraciÃ³n Digital 3D",
  "Profilaxis / Limpieza Dental",
  "RestauraciÃ³n / Resina EstÃ©tica",
  "Blanqueamiento + RestauraciÃ³n",
  "Implantes Dentales 3D",
  "Coronas de Porcelana",
  "Endodoncia",
  "Ortodoncia / Alineadores Invisibles",
];

const stripAsterisks = (value: string) => value.replace(/\*+/g, "");

const TREATMENT_BUTTONS = [
  "ValoraciÃ³n Digital 3D",
  "Profilaxis / Limpieza Dental",
  "RestauraciÃ³n / Resina EstÃ©tica",
  "Blanqueamiento + RestauraciÃ³n",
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



  const [selectedTreatment, setSelectedTreatment] = useState("ValoraciÃ³n Digital 3D");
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
    treatmentName = "ValoraciÃ³n Digital 3D",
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
    <div className="min-h-screen bg-white text-slate-900 selection:bg-[#0089C4] selection:text-white">
      {/* =====================================================================
          1. HERO AZUL CLÃNICO MONUMENTAL
      ===================================================================== */}
      <section className="relative bg-[#0089C4] text-white overflow-hidden h-[100svh] min-h-[600px] max-h-[760px] flex flex-col justify-between">
        <motion.div
          style={{
            y: heroBgY,
            scale: heroBgScale,
            opacity: heroBgFade,
            maskImage:
              "linear-gradient(to bottom, black 74%, rgba(0,0,0,0.85) 84%, rgba(0,0,0,0.4) 93%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 74%, rgba(0,0,0,0.85) 84%, rgba(0,0,0,0.4) 93%, transparent 100%)",
          }}
          className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden bg-[#0089C4]"
        >
          <img
            src="/inicio-ceruleo.png"
            alt="Dental Life arcada dental 3D"
            className="w-full h-[112%] max-w-none object-cover object-bottom"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0077AB]/25 via-transparent to-transparent" />
        </motion.div>

        {/* NAVBAR INTEGRADA SOBRE EL HERO */}
        <header className="relative z-30 w-full max-w-7xl mx-auto flex items-center justify-between px-6 md:px-12 py-4">
          <a href="#" className="flex items-center gap-2.5 group">
            <img
              src="/letras-logo.png"
              alt="Dental Life"
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </a>

          <nav className="hidden lg:flex items-center justify-center gap-7 mx-auto text-xs font-medium text-white/90">
            <a href="#tratamientos" className="hover:text-white transition-colors">
              Tratamientos
            </a>
            <a href="#diagnostico-arcada" className="hover:text-white transition-colors">
              DiagnÃ³stico 3D
            </a>
            <a href="#resultados" className="hover:text-white transition-colors">
              Casos
            </a>
            <a href="#equipo" className="hover:text-white transition-colors">
              Equipo
            </a>
            <a href="#proceso" className="hover:text-white transition-colors">
              Cómo funciona
            </a>
          </nav>
        </header>

        {/* CONTENIDO PRINCIPAL */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-6 md:px-12 pt-0 pb-44 sm:pb-52 lg:pb-60 my-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="lg:col-span-7 space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                CLÃNICA DENTAL DIGITAL • LEÓN
              </div>

              <h1 className="font-display text-4xl sm:text-5xl md:text-[62px] font-medium tracking-tight text-white leading-[0.98] drop-shadow-[0_2px_16px_rgba(14,82,175,0.28)]">
                Recupera <br />
                tu sonrisa
              </h1>

              <p className="text-white/95 text-xs sm:text-sm leading-relaxed max-w-md drop-shadow-[0_1px_10px_rgba(14,82,175,0.22)]">
                Implantes, carillas y ortodoncia planificados en 3D, con tu plan
                y tu precio cerrados desde la primera cita.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleOpenBooking("ValoraciÃ³n Digital 3D")}
                  className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#F5F2EB] hover:bg-white text-slate-900 font-semibold text-xs sm:text-sm shadow-lg shadow-blue-950/20 transition-all cursor-pointer"
                >
                  <span>Agenda tu cita</span>
                  <span className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </motion.button>
              </div>
            </motion.div>

            {/* Tarjetas de confianza a la derecha */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: "easeOut" }}
              className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end"
            >
              <div className="p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 w-full sm:w-auto lg:w-72">
                <span className="font-display text-2xl sm:text-3xl font-semibold text-white block">
                  98%
                </span>
                <span className="text-xs text-white/90">
                  de pacientes vuelven y nos recomiendan
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center gap-3 w-full sm:w-auto lg:w-72">
                <div className="w-9 h-9 rounded-full bg-white/20 border border-white/35 flex items-center justify-center font-display font-semibold text-xs text-white shrink-0">
                  4.9â˜…
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">
                    Atención sin dolor
                  </p>
                  <p className="text-[11px] text-white/90">
                    +480 sonrisas restauradas con escaneo 3D
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. TRATAMIENTOS PIEZA POR PIEZA + SIMULADOR DE ARCADA EN AZUL CLÃNICO
      ===================================================================== */}
      <div className="pt-2 lg:pt-4">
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
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        id="resultados"
        className="py-24 px-6 md:px-14 bg-white text-slate-900 relative overflow-hidden"
      >
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0089C4]">
              CASOS REALES
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-slate-900 mt-2 leading-[1.08]">
              Arrastra y mira <br />
              lo que cambia
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Tarjeta ClÃ­nica Izquierda */}
            <div className="lg:col-span-5 p-7 sm:p-8 rounded-3xl bg-white text-slate-900 border border-white/80 shadow-[0_24px_50px_-14px_rgba(7,25,48,0.26)] space-y-5">
              <span className="inline-block px-3 py-1 rounded-full bg-sky-100 text-[#0089C4] text-xs font-semibold">
                Blanqueamiento + RestauraciÃ³n
              </span>
              <h3 className="font-display text-2xl font-semibold text-slate-900">
                EliminaciÃ³n de caries y sarro profundo
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Devolvemos la estructura, el brillo y la salud completa del
                esmalte en una sola sesiÃ³n clÃ­nica sin sensibilidad posterior.
              </p>

              <div className="pt-3 border-t border-slate-200/80 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">DuraciÃ³n</span>
                  <span className="font-semibold text-slate-900">1 sesiÃ³n (45 min)</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Sensibilidad</span>
                  <span className="font-semibold text-emerald-600">0% sin dolor</span>
                </div>
              </div>

              <button
                onClick={() => handleOpenBooking("RestauraciÃ³n y Blanqueamiento")}
                className="w-full py-3.5 rounded-full bg-[#071930] hover:bg-[#0F2F57] text-white font-semibold text-xs transition-colors cursor-pointer shadow-sm"
              >
                Quiero este resultado
              </button>
            </div>

            {/* Comparador Interactivo Derecha */}
            <div className="lg:col-span-7">
              <WhiteningArchSlider />
            </div>
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          4. QUIÃ‰N TE ATIENDE
      ===================================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        id="equipo"
        className="py-24 px-6 md:px-14 bg-gradient-to-b from-[#0089C4] via-[#0089C4] to-[#0076AB] text-white"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-100">
              EQUIPO CLÃNICO
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white mt-2">
              QuiÃ©n te atiende
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {DOCTORS.map((doc, idx) => (
              <motion.div
                key={doc.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                className="group rounded-[28px] bg-white p-7 sm:p-8 shadow-[0_24px_50px_-14px_rgba(7,25,48,0.26)] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#071930] to-[#0F2F57] text-white flex items-center justify-center font-display text-xl font-semibold tracking-tight shadow-md shrink-0 group-hover:scale-105 transition-transform">
                      {doc.initials}
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-[#0089C4] text-[11px] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Certificado
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-slate-900 tracking-tight">
                    {doc.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#0089C4] mt-1">
                    {doc.role}
                  </p>
                  <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                    {doc.exp}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-400">
                    CÃ©dula verificada
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenBooking("ValoraciÃ³n Digital 3D", "", idx === 0 ? "vm" : idx === 1 ? "st" : "mc")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-[#0089C4] transition-colors cursor-pointer"
                  >
                    <span>Agendar</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          5. VES TU BOCA ANTES DE TOCARLA (TECNOLOGÃA INTERACTIVA)
      ===================================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        id="tecnologia"
        className="py-14 sm:py-16 px-6 md:px-14 bg-white border-y border-slate-100"
      >
        <div className="max-w-6xl mx-auto">
          <div className="max-w-xl mb-8">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              TECNOLOGÃA Y CONFORT
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900 mt-1.5 leading-[1.08]">
              Ves tu boca <br />
              antes de tocarla
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 divide-y divide-slate-200/80 border-y border-slate-200/80">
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
                      <h3
                        className={`font-display text-lg font-medium ${
                          isSelected ? "text-[#0089C4]" : "text-slate-800"
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                    <span
                      className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                        isSelected ? "bg-[#0089C4]" : "bg-slate-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={TECH_STEPS[activeTech].id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-3xl bg-gradient-to-br from-[#0089C4] to-[#1FA4DC] text-white p-8 sm:p-12 shadow-xl relative overflow-hidden min-h-[270px] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-medium">
                      {TECH_STEPS[activeTech].badge}
                    </span>
                    <Scan className="w-6 h-6 text-cyan-200" />
                  </div>

                  <div className="my-8">
                    <span className="font-display text-5xl sm:text-6xl font-semibold block">
                      {TECH_STEPS[activeTech].metric}
                    </span>
                    <span className="text-sm text-blue-100 mt-1 block">
                      {TECH_STEPS[activeTech].metricLabel}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-blue-50/90 max-w-md leading-relaxed">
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
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-24 px-6 md:px-14 bg-gradient-to-b from-[#0089C4] to-[#29AEE8] text-white"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">
              PACIENTES REALES
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white mt-2">
              Lo que dicen al salir
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {REVIEWS.map((rev) => (
              <div
                key={rev.author}
                className="p-6 rounded-3xl bg-white text-slate-900 shadow-lg shadow-blue-950/10 flex flex-col justify-between space-y-6"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-amber-400 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed">
                    â€œ{rev.quote}â€
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-900 block">
                    {rev.author}
                  </span>
                  <span className="text-[11px] text-slate-400">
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
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        id="proceso"
        className="py-14 sm:py-16 px-6 md:px-14 bg-white"
      >
        <div className="max-w-6xl mx-auto">
          <div className="max-w-xl mb-8">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              CÃ“MO FUNCIONA
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900 mt-1.5 leading-[1.08]">
              De la cita a tu plan, <br />
              en cuatro pasos
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              {FOUR_STEPS.map((st) => (
                <div key={st.num} className="flex items-start gap-4">
                  <span className="font-display text-xs font-bold text-[#0089C4] bg-blue-50 px-2.5 py-1 rounded-full mt-0.5">
                    {st.num}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-medium text-slate-900">
                      {st.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                      {st.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-[32px] bg-[#F4F7FC] border border-slate-200/80 p-7 sm:p-9 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#0089C4]">
                      PRESUPUESTO DIGITAL TRANSPARENTE
                    </span>
                    <h3 className="font-display text-xl font-semibold text-slate-900 mt-0.5">
                      Plan de Tratamiento
                    </h3>
                  </div>
                  <ShieldCheck className="w-6 h-6 text-emerald-600" />
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200/70 space-y-3 text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-600">
                      Escaneo Intraoral 3D + DiagnÃ³stico
                    </span>
                    <span className="font-semibold text-emerald-600">
                      Incluido
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-600">
                      Profilaxis UltrasÃ³nica Air-Flow
                    </span>
                    <span className="font-semibold text-slate-900">
                      $950 MXN
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-slate-600">
                      RestauraciÃ³n BiomimÃ©tica (por pieza)
                    </span>
                    <span className="font-semibold text-slate-900">
                      $1,100 MXN
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="text-xs text-slate-500">
                    Sin cargos ocultos • Pagos flexibles
                  </div>
                  <button
                    onClick={() => handleOpenBooking("ValoraciÃ³n Digital 3D")}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0089C4] hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>Agendar mi cita ahora</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          FOOTER CLÃNICO
      ===================================================================== */}
      <footer className="bg-[#0089C4] text-white py-14 px-6 md:px-14">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-white/20">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <img
                src="/letras-logo.png"
                alt="Dental Life"
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-white/90 max-w-sm">
              OdontologÃ­a de alta precisiÃ³n, tratamientos sin dolor y
              precios transparentes desde la primera consulta.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-white/95">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-sky-100 shrink-0 mt-0.5" />
              <span>Blvd. Campestre #1420, Jardines del Moral, LeÃ³n, Gto.</span>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-sky-100 shrink-0 mt-0.5" />
              <span>Lunâ€“Vie 9:30â€“19:30 • SÃ¡b 9:30â€“14:30</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-sky-100 shrink-0" />
              <span>(477) 123-4567</span>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/85 gap-2">
          <span>Â© {currentYear} Dental Life. Todos los derechos reservados.</span>
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/90">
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
        <img src="/Logo-assistente.png" alt="Asistente IA Dental Life" className="w-10 h-10 object-contain pointer-events-none select-none" />
      
      </button>

      {/* VENTANA DE CONVERSACION DEL ASISTENTE IA */}
      {isAiOpen && (
        <div className="fixed bottom-24 right-5 z-50 w-[92vw] sm:w-[390px] max-h-[75vh] rounded-3xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#1956A6] to-[#2B76D2] text-white shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#0089C4] border border-white/25 flex items-center justify-center shrink-0">
                <img
                  src="/Logo-assistente.png"
                  alt="Asistente IA Dental Life"
                  className="w-6 h-6 object-contain pointer-events-none select-none"
                />
              </div>
              <div>
                <p className="text-xs font-semibold leading-tight">Asistente IA • Dental Life</p>
                <p className="text-[11px] text-blue-100">En lÃ­nea • LeÃ³n, Gto.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAiOpen(false)}
              aria-label="Cerrar Asistente IA"
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            ref={aiScrollRef}
            className="p-4 space-y-3 flex-1 min-h-[180px] max-h-[46vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] bg-slate-50/70 text-xs"
          >
            {aiMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-2xs whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-[#0089C4] text-white rounded-br-sm"
                      : "bg-white text-slate-700 border border-slate-200/80 rounded-bl-sm"
                  }`}
                >
                  {msg.text.replace(/\*+/g, "")}
                </div>
              </div>
            ))}

            {showChatTreatments && !isAiLoading && (
              <div className="flex justify-start">
                <div className="w-full max-w-[92%] rounded-2xl p-3 bg-white border border-slate-200/90 shadow-2xs space-y-2">
                  <p className="text-[11px] font-semibold text-slate-700">
                    Selecciona un tratamiento para ver detalles:
                  </p>
                  <div className="flex flex-col gap-1.5">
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
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed bg-white text-slate-500 border border-slate-200/80 rounded-bl-sm">
                  Redactando respuesta...
                </div>
              </div>
            )}
          </div>

          <div className="px-4 pt-2.5 pb-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5 shrink-0">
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
              onClick={() => handleSendAi("Â¿QuÃ© horarios y ubicaciÃ³n tienen?")}
              className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0089C4] text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              Horarios y ubicaciÃ³n
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAiOpen(false);
                handleOpenBooking("ValoraciÃ³n Digital 3D");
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
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-[#0089C4] hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer"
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
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#0089C4]">
                  COTIZACIÃ“N Y CITA DIGITAL
                </span>
                <h3 className="font-display text-xl font-semibold text-slate-900 mt-0.5">
                  Agenda o cotiza tu tratamiento
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBookingOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Cerrar modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="font-display text-lg font-semibold text-slate-900">
                  Â¡Solicitud recibida en Dental Life!
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  Notificamos directamente a <strong>{assignedSpecialistName}</strong> sobre tu cita de <strong>{selectedTreatment}</strong>
                  {bookingDate ? ` para el ${bookingDate}` : ""}
                  {bookingTime ? ` a las ${bookingTime}` : ""}. Nuestro equipo en LeÃ³n te contactarÃ¡ para confirmar tu cotizaciÃ³n y horario.
                </p>
                <div className="pt-2">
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
              <form onSubmit={handleConfirmBooking} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tratamiento o cotizaciÃ³n
                  </label>
                  <select
                    value={selectedTreatment}
                    onChange={(e) => { setSelectedTreatment(e.target.value); setPatientName(""); setPatientPhone(""); }}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0089C4]"
                  >
                    <option value="ValoraciÃ³n Digital 3D">ValoraciÃ³n Digital 3D</option>
                    <option value="Implante Dental">Implante Dental</option>
                    <option value="Resina EstÃ©tica / Endodoncia">Resina EstÃ©tica / Endodoncia</option>
                    <option value="Corona de Porcelana">Corona de Porcelana</option>
                    <option value="Profilaxis / Limpieza Dental">Profilaxis / Limpieza Dental</option>
                    <option value="Ortodoncia">Ortodoncia</option>
                    <option value="RestauraciÃ³n y Blanqueamiento">RestauraciÃ³n y Blanqueamiento</option>
                    <option value="CotizaciÃ³n General de Plan">CotizaciÃ³n General de Plan</option>
                  </select>
                  {bookingDetail && (
                    <div className="mt-2.5 p-3 rounded-xl bg-sky-50/80 border border-sky-100 text-xs text-slate-700 leading-relaxed">
                      <span className="font-semibold text-[#0089C4] block mb-0.5">
                        Detalle de tu diagnÃ³stico:
                      </span>
                      {bookingDetail}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Especialista asignado (notificaciÃ³n directa)
                  </label>
                  <select
                    value={selectedSpecialistId}
                    onChange={(e) => setSelectedSpecialistId(e.target.value as "" | "vm" | "st" | "mc")}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:border-[#0089C4]"
                  >
                    <option value="">AsignaciÃ³n automÃ¡tica segÃºn tratamiento</option>
                    <option value="vm">Dra. Valeria Mendoza â€” RehabilitaciÃ³n & EstÃ©tica</option>
                    <option value="st">Dr. SebastiÃ¡n Torres â€” ImplantologÃ­a 3D</option>
                    <option value="mc">Dr. Mateo Castellanos â€” Ortodoncia Invisible</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      required
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Ej. Valeria LÃ³pez"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      TelÃ©fono / WhatsApp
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Fecha preferida
                    </label>
                    <input className="w-full min-w-0 max-w-full block"
                      type="date" style={{ width: "100%", minWidth: 0, maxWidth: "100%", boxSizing: "border-box" }}
                      min={getLocalTodayISO()}
                      value={bookingDate && bookingDate >= getLocalTodayISO() ? bookingDate : getLocalTodayISO()}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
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

                <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsBookingOpen(false)}
                    className="px-4 py-2.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0089C4] hover:bg-blue-800 text-white font-semibold transition-colors cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Confirmar cotizaciÃ³n / cita</span>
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
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {legalModal === "privacidad"
                  ? "Aviso de Privacidad â€” Dental Life"
                  : "Permiso Sanitario COFEPRIS â€” Dental Life"}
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
              <div className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
                <p>
                  <strong>Dental Life</strong> (LeÃ³n, Guanajuato) recaba y trata sus datos personales y de salud exclusivamente para agendar citas, integrar su expediente clÃ­nico odontolÃ³gico, elaborar planes de tratamiento y dar seguimiento a su atenciÃ³n.
                </p>
                <p>
                  Usted puede ejercer en cualquier momento sus derechos de Acceso, RectificaciÃ³n, CancelaciÃ³n y OposiciÃ³n (ARCO) comunicÃ¡ndose directamente con nuestra clÃ­nica.
                </p>
              </div>
            ) : (
              <div className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
                <p>
                  Los servicios de odontologÃ­a, diagnÃ³stico digital y estÃ©tica dental de <strong>Dental Life</strong> en LeÃ³n, Guanajuato operan bajo regulaciÃ³n sanitaria aplicable en materia de salud y publicidad sanitaria.
                </p>
                <p className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                  <strong>Clave / Folio de Aviso o Permiso Sanitario:</strong> Pendiente de asignar / Capturar folio oficial de la clÃ­nica.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
