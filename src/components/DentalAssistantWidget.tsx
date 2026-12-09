"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Send,
  X,
  Calendar,
  Bot,
  ArrowUpRight,
} from "lucide-react";

interface Message {
  id: string;
  sender: "ai" | "user";
  text: string;
  actionLabel?: string;
  actionTreatment?: string;
}

interface DentalAssistantWidgetProps {
  onOpenBooking: (treatment?: string) => void;
  whatsappNumber?: string;
}

const QUICK_QUESTIONS = [
  "¿Cuánto cuesta una limpieza?",
  "Tengo dolor de muela urgente",
  "Ortodoncia invisible 3D",
  "Ubicación y horarios",
];

export default function DentalAssistantWidget({
  onOpenBooking,
  whatsappNumber = "524771234567",
}: DentalAssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Hola, soy el asistente clínico de Orvia Dental. Puedo darte precios exactos, resolver dudas sobre tratamientos sin dolor o apartarte una cita hoy mismo. ¿En qué te ayudo?",
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  const generateClinicalReply = (
    query: string
  ): Omit<Message, "id" | "sender"> => {
    const q = query.toLowerCase();

    if (
      q.includes("dolor") ||
      q.includes("urgencia") ||
      q.includes("muela") ||
      q.includes("sangra")
    ) {
      return {
        text: "El dolor dental requiere atención inmediata. Contamos con espacios prioritarios hoy mismo con protocolo de anestesia digital sin dolor y radiografía digital incluida.",
        actionLabel: "Agendar Urgencia Hoy",
        actionTreatment: "Alivio Inmediato de Dolor",
      };
    }

    if (
      q.includes("limpieza") ||
      q.includes("profilaxis") ||
      q.includes("sarro") ||
      q.includes("precio") ||
      q.includes("cuesta")
    ) {
      return {
        text: "La Profilaxis Ultrasónica Air-Flow (cero dolor y máxima frescura) tiene un costo de $950 MXN e incluye diagnóstico con cámara intraoral.",
        actionLabel: "Reservar Profilaxis ($950)",
        actionTreatment: "Profilaxis Ultrasónica Air-Flow",
      };
    }

    if (
      q.includes("invisible") ||
      q.includes("ortodoncia") ||
      q.includes("brackets") ||
      q.includes("alinear")
    ) {
      return {
        text: "Trabajamos con alineadores transparentes diseñados mediante escaneo 3D (sin moldes incómodos). Desde la primera cita ves una simulación digital de tu resultado.",
        actionLabel: "Agendar Escaneo 3D",
        actionTreatment: "Alineadores Invisibles 3D",
      };
    }

    if (
      q.includes("ubicacion") ||
      q.includes("ubicación") ||
      q.includes("horario") ||
      q.includes("donde") ||
      q.includes("dónde")
    ) {
      return {
        text: "Atendemos de Lunes a Viernes de 9:30 AM a 7:30 PM y Sábados de 9:30 AM a 2:30 PM en Blvd. Campestre #1420, Jardines del Moral, con estacionamiento privado.",
        actionLabel: "Elegir Horario en Línea",
        actionTreatment: "Valoración Digital",
      };
    }

    return {
      text: "Con gusto te orientamos. Todos nuestros tratamientos comienzan con un diagnóstico digital transparente donde conoces el costo total antes de iniciar.",
      actionLabel: "Agendar Valoración Digital",
      actionTreatment: "Valoración Digital",
    };
  };

  const handleSend = (textToSend?: string) => {
    const cleanText = (textToSend ?? input).trim();
    if (!cleanText) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), sender: "user", text: cleanText },
    ]);
    if (!textToSend) setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateClinicalReply(cleanText);
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), sender: "ai", ...reply },
      ]);
      setIsTyping(false);
    }, 500);
  };

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hola Orvia Dental, me gustaría recibir información y agendar una valoración."
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* VENTANA DEL ASISTENTE IA CLÍNICO */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-[340px] sm:w-[375px] bg-white rounded-[28px] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18)] border border-slate-200/80 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-900">
                      Asistente Orvia IA
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Respuestas y cotización inmediata
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar asistente"
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mensajes */}
            <div className="p-4 h-[280px] overflow-y-auto space-y-3 bg-[#F8FAFC]">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      m.sender === "user"
                        ? "bg-[#3B66F5] text-white rounded-br-sm"
                        : "bg-white text-slate-700 border border-slate-200/70 rounded-bl-sm"
                    }`}
                  >
                    {m.text}
                  </div>

                  {m.actionLabel && (
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        onOpenBooking(m.actionTreatment);
                      }}
                      className="mt-1.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/70 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3 h-3" />
                      {m.actionLabel}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-1 px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200/70 w-16">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.3s]" />
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Preguntas rápidas */}
            <div className="px-3.5 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-[11px] text-slate-600 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-white border-t border-slate-100 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe tu duda o síntoma..."
                className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-full px-3.5 py-2 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                aria-label="Enviar mensaje"
                className="w-8 h-8 rounded-full bg-[#3B66F5] hover:bg-blue-700 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DOCK UNIFICADO MINIMALISTA (Una sola cápsula de cristal limpia) */}
      <div className="flex items-center p-1.5 rounded-full bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.16)]">
        {/* Acceso discreto a WhatsApp */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Escribir por WhatsApp"
          aria-label="Escribir por WhatsApp"
          className="w-9 h-9 rounded-full flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 fill-current"
            aria-hidden="true"
          >
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z" />
          </svg>
        </a>

        <span className="w-[1px] h-4 bg-slate-200 mx-1" />

        {/* Botón Principal Asistente IA */}
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#3B66F5] hover:bg-blue-700 text-white text-xs font-medium transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
          <span>{isOpen ? "Cerrar" : "Asistente IA"}</span>
        </button>
      </div>
    </div>
  );
}