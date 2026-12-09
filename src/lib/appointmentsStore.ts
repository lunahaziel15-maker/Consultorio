export interface SpecialistAppointment {
  id: string;
  specialistId: "vm" | "st" | "mc";
  specialistName: string;
  treatment: string;
  detail?: string;
  patientName: string;
  patientPhone: string;
  date: string;
  time: string;
  createdAt: string;
  isNew: boolean;
  status: "pendiente" | "confirmada";
}

export interface SpecialistProfile {
  id: "vm" | "st" | "mc";
  name: string;
  role: string;
  exp: string;
  initials: string;
  pin: string;
}

export const SPECIALISTS: SpecialistProfile[] = [
  {
    id: "vm",
    name: "Dra. Valeria Mendoza",
    role: "Rehabilitación & Estética Digital",
    exp: "11 años de experiencia • Especialidad UNAM",
    initials: "VM",
    pin: "1111",
  },
  {
    id: "st",
    name: "Dr. Sebastián Torres",
    role: "Implantología & Cirugía Guiada 3D",
    exp: "14 años de experiencia • Posgrado en Implantología",
    initials: "ST",
    pin: "2222",
  },
  {
    id: "mc",
    name: "Dr. Mateo Castellanos",
    role: "Ortodoncia Invisible & Armonización",
    exp: "9 años de experiencia • Certificación Invisalign",
    initials: "MC",
    pin: "3333",
  },
];

const STORAGE_KEY = "orvia_specialist_appointments_v1";

export function inferSpecialistByTreatment(treatment: string): SpecialistProfile {
  const t = treatment.toLowerCase();
  if (t.includes("implante") || t.includes("corona") || t.includes("cirug")) {
    return SPECIALISTS[1]; // Dr. Sebastián Torres
  }
  if (t.includes("ortodoncia") || t.includes("alineador")) {
    return SPECIALISTS[2]; // Dr. Mateo Castellanos
  }
  return SPECIALISTS[0]; // Dra. Valeria Mendoza
}

export function getAppointments(): SpecialistAppointment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SpecialistAppointment[]) : [];
  } catch {
    return [];
  }
}

export function saveAppointment(
  appt: Omit<SpecialistAppointment, "id" | "createdAt" | "isNew" | "status">
): SpecialistAppointment {
  const all = getAppointments();
  const created: SpecialistAppointment = {
    ...appt,
    id: `apt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    isNew: true,
    status: "pendiente",
  };
  const updated = [created, ...all];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("orvia-appointments-updated"));
  return created;
}

export function markAllReadForSpecialist(specialistId: "vm" | "st" | "mc") {
  const updated = getAppointments().map((a) =>
    a.specialistId === specialistId ? { ...a, isNew: false } : a
  );
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("orvia-appointments-updated"));
}

export function toggleConfirmAppointment(id: string) {
  const updated = getAppointments().map((a) =>
    a.id === id
      ? {
          ...a,
          isNew: false,
          status: a.status === "confirmada" ? ("pendiente" as const) : ("confirmada" as const),
        }
      : a
  );
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("orvia-appointments-updated"));
}
export function buildConfirmationMessageText(apt: SpecialistAppointment): string {
  const lines = [
    "Hola *" + apt.patientName + "*, te saludamos de *Dental Life* (León, Gto.).",
    "",
    "Tu cita ha sido *CONFIRMADA* con *" + apt.specialistName + "*.",
    "",
    "• *Tratamiento:* " + apt.treatment,
  ];

  if (apt.detail) {
    lines.push("• *Detalle seleccionado:* " + apt.detail);
  }

  lines.push("• *Fecha:* " + (apt.date || "Por confirmar"));
  lines.push("• *Horario:* " + apt.time);
  lines.push("• *Ubicación:* Blvd. Campestre #1420, Jardines del Moral, León, Gto.");
  lines.push("");
  lines.push("Por favor responde *CONFIRMO* para asegurar tu lugar. ¡Te esperamos!");

  return lines.join("\n");
}

export function buildPatientSmsUrl(apt: SpecialistAppointment): string {
  const digits = String(apt.patientPhone || "").replace(/\D/g, "");
  const cleanText = buildConfirmationMessageText(apt).replace(/\*/g, "");
  return "sms:" + digits + "?body=" + encodeURIComponent(cleanText);
}

export function buildPatientWhatsAppUrl(apt: SpecialistAppointment): string {
  const digits = String(apt.patientPhone || "").replace(/\D/g, "");
  const normalizedPhone =
    digits.length === 10
      ? "52" + digits
      : digits.startsWith("521") && digits.length === 13
      ? "52" + digits.slice(3)
      : digits;
  const text = buildConfirmationMessageText(apt);
  return "https://wa.me/" + normalizedPhone + "?text=" + encodeURIComponent(text);
}
