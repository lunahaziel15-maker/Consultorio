"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  Phone,
  Sparkles,
  User,
  ArrowLeft,
  ShieldCheck,
  CheckCheck,
} from "lucide-react";
import {
  SPECIALISTS,
  SpecialistProfile,
  SpecialistAppointment,
  getAppointments,
  markAllReadForSpecialist,
  toggleConfirmAppointment,
  buildPatientWhatsAppUrl,
} from "@/lib/appointmentsStore";

export default function SpecialistDashboardPage() {
  const [selectedDoc, setSelectedDoc] = useState<SpecialistProfile>(SPECIALISTS[0]);
  const [pinInput, setPinInput] = useState("");
  const [unlockedDocId, setUnlockedDocId] = useState<"vm" | "st" | "mc" | null>(null);
  const [pinError, setPinError] = useState(false);
  const [appointments, setAppointments] = useState<SpecialistAppointment[]>([]);

  const syncData = () => {
    setAppointments(getAppointments());
  };

  useEffect(() => {
    syncData();
    window.addEventListener("storage", syncData);
    window.addEventListener("orvia-appointments-updated", syncData);
    return () => {
      window.removeEventListener("storage", syncData);
      window.removeEventListener("orvia-appointments-updated", syncData);
    };
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === selectedDoc.pin) {
      setUnlockedDocId(selectedDoc.id);
      setPinError(false);
      setPinInput("");
    } else {
      setPinError(true);
    }
  };

  const activeDoc = SPECIALISTS.find((s) => s.id === unlockedDocId) || null;
  const myAppointments = activeDoc
    ? appointments.filter((a) => a.specialistId === activeDoc.id)
    : [];
  const unreadCount = myAppointments.filter((a) => a.isNew).length;

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-slate-900">
      <header className="bg-[#071930] text-white px-6 md:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/letras-logo.png"
            alt="Dental Life"
            className="h-7 w-auto object-contain"
          />
          <div>
            <span className="font-display font-semibold text-base tracking-tight block leading-none">
              Dental Life • Portal Clínico
            </span>
            <span className="text-[11px] text-slate-400">
              Agenda y notificaciones privadas por especialista
            </span>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver al sitio
        </Link>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {!activeDoc ? (
          <div className="max-w-xl mx-auto bg-white rounded-[28px] p-8 sm:p-10 shadow-lg border border-slate-200/80 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-sky-50 text-[#0089C4] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  Acceso a Panel de Especialista
                </h1>
                <p className="text-xs text-slate-500">
                  Selecciona tu perfil e ingresa tu PIN privado para ver únicamente tus citas.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SPECIALISTS.map((doc) => {
                const isSel = doc.id === selectedDoc.id;
                const count = appointments.filter(
                  (a) => a.specialistId === doc.id && a.isNew
                ).length;

                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      setSelectedDoc(doc);
                      setPinError(false);
                    }}
                    className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSel
                        ? "border-[#0089C4] bg-sky-50/60 shadow-xs"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    {count > 0 && (
                      <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold shadow-xs">
                        {count} nueva{count > 1 ? "s" : ""}
                      </span>
                    )}
                    <div className="w-10 h-10 rounded-xl bg-[#071930] text-white font-display font-semibold text-sm flex items-center justify-center mb-2.5">
                      {doc.initials}
                    </div>
                    <p className="text-xs font-semibold text-slate-900 leading-snug">
                      {doc.name}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                      {doc.role}
                    </p>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleUnlock} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  PIN de acceso para {selectedDoc.name}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center text-lg tracking-[0.5em] font-semibold focus:outline-none focus:border-[#0089C4]"
                />
                {pinError && (
                  <p className="text-xs text-rose-600 mt-1.5">
                    PIN incorrecto. Prueba con el PIN asignado a este especialista.
                  </p>
                )}
                <p className="text-[11px] text-slate-400 mt-2">
                  PINs: Dra. Valeria (<strong>1111</strong>) · Dr. Sebastián (
                  <strong>2222</strong>) · Dr. Mateo (<strong>3333</strong>)
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#0089C4] hover:bg-[#0073A6] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Entrar a mi panel privado
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#071930] text-white font-display text-xl font-semibold flex items-center justify-center shrink-0">
                  {activeDoc.initials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-display text-2xl font-semibold text-slate-900">
                      {activeDoc.name}
                    </h1>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Sesión privada
                    </span>
                  </div>
                  <p className="text-xs text-[#0089C4] font-medium mt-0.5">
                    {activeDoc.role}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllReadForSpecialist(activeDoc.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sky-50 hover:bg-sky-100 text-[#0089C4] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Marcar notificadas ({unreadCount})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setUnlockedDocId(null)}
                  className="px-4 py-2 rounded-full border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer"
                >
                  Cambiar especialista
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-[#0089C4] text-white text-xs">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-cyan-200 shrink-0" />
                <span>
                  {unreadCount > 0
                    ? `Tienes ${unreadCount} notificación${
                        unreadCount > 1 ? "es" : ""
                      } nueva${unreadCount > 1 ? "s" : ""} asignada${
                        unreadCount > 1 ? "s" : ""
                      } exclusivamente a tu agenda.`
                    : "Tu bandeja privada está al día. Solo tú recibes las citas agendadas contigo."}
                </span>
              </div>
              <span className="font-semibold shrink-0">
                Total: {myAppointments.length}
              </span>
            </div>

            {myAppointments.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-200 space-y-2">
                <Calendar className="w-7 h-7 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">
                  Aún no hay citas agendadas contigo
                </p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Cuando un paciente elija agendar con {activeDoc.name} en la página principal, su solicitud y notificación llegarán únicamente aquí.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {myAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className={`bg-white rounded-2xl p-5 sm:p-6 border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      apt.isNew
                        ? "border-[#0089C4] shadow-[0_10px_28px_-10px_rgba(0,137,196,0.28)]"
                        : "border-slate-200/80"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {apt.isNew && (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold uppercase tracking-wider">
                            Nueva notificación
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0089C4] text-xs font-semibold">
                          {apt.treatment}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Recibida {apt.createdAt}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-700">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                          <User className="w-3.5 h-3.5 text-[#0089C4]" />
                          {apt.patientName}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {apt.patientPhone}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {apt.date || "Fecha por confirmar"}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {apt.time}
                        </span>
                      </div>

                      {apt.detail && (
                        <p className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                          {apt.detail}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 flex flex-wrap items-center gap-2">
                      {apt.status === "confirmada" && (
                        <a
                          href={buildPatientWhatsAppUrl(apt)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold transition-colors shadow-xs"
                        >
                          WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const wasPending = apt.status !== "confirmada";
                          toggleConfirmAppointment(apt.id);
                          if (wasPending) {
                            window.open(buildPatientWhatsAppUrl(apt), "_blank", "noopener,noreferrer");
                          }
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          apt.status === "confirmada"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-[#0089C4] hover:bg-[#0073A6] text-white"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {apt.status === "confirmada" ? "Cita confirmada" : "Confirmar cita"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}