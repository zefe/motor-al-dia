// Agenda ficticia (Agenda.dc.html), generada respecto a hoy en la zona del taller.
// Las citas del día 24 del prototipo caen en el «día ancla» (primer día abierto desde hoy);
// las del 25, en el siguiente día abierto; los 6 días abiertos anteriores tienen citas ya recibidas.
// Sin persistencia: crear, reprogramar o cancelar es simulado y no cambia estos datos.
import { addDays, formatShort, isSaturday, isSunday, monthOf, nowTime, todayISO } from "@/lib/date";

export type AppointmentStatus = "Programada" | "Recibida" | "Cancelada";

export type Appointment = {
  id: string;
  clientId: string;
  vehicleId: string;
  reason: string;
  date: string; // ISO
  time: string; // "10:00"
  status: AppointmentStatus;
  createdAt: string; // «21 nov · 17:12»
  createdBy: string;
  cancelled?: { at: string; by: string; reason: string };
};

export type Slot = { time: string; used: number; free: number };

export const CAPACITY = 2; // vehículos por horario
export const WEEKDAY_HOURS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
export const SATURDAY_HOURS = ["09:00", "10:00", "11:00", "12:00", "13:00"];
// Domingo: cerrado.

const RECEPTION = "Paola Medina";

type Template = Omit<Appointment, "date" | "createdAt" | "createdBy" | "cancelled"> & { cancelReason?: string };

// Día 24 del prototipo.
const ANCHOR_DAY: Template[] = [
  { id: "a1", time: "09:00", clientId: "4", vehicleId: "v5", reason: "Cambio de aceite", status: "Recibida" },
  { id: "a2", time: "10:00", clientId: "6", vehicleId: "v8", reason: "Revisión general", status: "Programada" },
  { id: "a3", time: "10:00", clientId: "8", vehicleId: "v10", reason: "Servicio de 20,000 km", status: "Programada" },
  { id: "a4", time: "12:00", clientId: "7", vehicleId: "v9", reason: "Revisar frenos", status: "Recibida" },
  {
    id: "a5", time: "13:00", clientId: "9", vehicleId: "v11", reason: "Alineación", status: "Cancelada",
    cancelReason: "El cliente pidió cambiar de día",
  },
  { id: "a6", time: "16:00", clientId: "10", vehicleId: "v12", reason: "Cambio de llantas", status: "Programada" },
];

// Día 25 del prototipo.
const NEXT_DAY: Template[] = [
  { id: "a7", time: "09:00", clientId: "11", vehicleId: "v13", reason: "Afinación", status: "Programada" },
  { id: "a8", time: "11:00", clientId: "12", vehicleId: "v14", reason: "Ruido en suspensión", status: "Programada" },
];

// Días abiertos anteriores al ancla, del más cercano al más lejano: citas ya recibidas.
const PAST_DAYS: Template[][] = [
  [
    { id: "a9", time: "09:00", clientId: "5", vehicleId: "v6", reason: "Revisión de luces del tablero", status: "Recibida" },
    { id: "a10", time: "11:00", clientId: "1", vehicleId: "v2", reason: "Revisión de suspensión", status: "Recibida" },
  ],
  [{ id: "a11", time: "10:00", clientId: "2", vehicleId: "v3", reason: "Cambio de clutch", status: "Recibida" }],
  [
    { id: "a12", time: "09:00", clientId: "1", vehicleId: "v1", reason: "Ruido al frenar", status: "Recibida" },
    { id: "a13", time: "12:00", clientId: "3", vehicleId: "v4", reason: "Servicio de 130,000 km", status: "Recibida" },
  ],
  [{ id: "a14", time: "10:00", clientId: "4", vehicleId: "v5", reason: "Revisión de aire acondicionado", status: "Recibida" }],
  [{ id: "a15", time: "11:00", clientId: "6", vehicleId: "v8", reason: "Alineación y balanceo", status: "Recibida" }],
  [
    { id: "a16", time: "09:00", clientId: "5", vehicleId: "v7", reason: "Cambio de frenos traseros", status: "Recibida" },
    { id: "a17", time: "13:00", clientId: "10", vehicleId: "v12", reason: "Revisión de batería", status: "Recibida" },
  ],
];

export function isOpen(date: string): boolean {
  return !isSunday(date);
}

export function hoursFor(date: string): string[] {
  if (isSunday(date)) return [];
  return isSaturday(date) ? SATURDAY_HOURS : WEEKDAY_HOURS;
}

// Primer día abierto a partir de `from` (incluido).
export function nextOpenDay(from: string): string {
  let d = from;
  while (!isOpen(d)) d = addDays(d, 1);
  return d;
}

// Los `n` días abiertos a partir de `from` (incluido).
export function nextOpenDays(from: string, n: number): string[] {
  const days: string[] = [];
  for (let d = nextOpenDay(from); days.length < n; d = nextOpenDay(addDays(d, 1))) days.push(d);
  return days;
}

// Último día abierto antes de `before` (sin incluirlo).
export function prevOpenDay(before: string): string {
  let d = addDays(before, -1);
  while (!isOpen(d)) d = addDays(d, -1);
  return d;
}

function place(t: Template, date: string): Appointment {
  const hours = hoursFor(date);
  // Un horario que ese día no existe (p. ej. 16:00 en sábado) pasa al último horario del día.
  const time = hours.includes(t.time) ? t.time : hours[hours.length - 1];
  const { cancelReason, ...rest } = t;
  return {
    ...rest,
    date,
    time,
    createdAt: `${formatShort(addDays(date, -3))} · 17:12`,
    createdBy: RECEPTION,
    cancelled: cancelReason ? { at: `${formatShort(date)} · 08:10`, by: RECEPTION, reason: cancelReason } : undefined,
  };
}

const cache = new Map<string, Appointment[]>();

// Todas las citas, ordenadas por fecha y hora. Se recalculan cuando cambia el día.
export function allAppointments(today: string = todayISO()): Appointment[] {
  const hit = cache.get(today);
  if (hit) return hit;

  const anchor = nextOpenDay(today);
  const next = nextOpenDay(addDays(anchor, 1));
  const list: Appointment[] = [
    ...ANCHOR_DAY.map((t) => place(t, anchor)),
    ...NEXT_DAY.map((t) => place(t, next)),
  ];
  let day = anchor;
  for (const templates of PAST_DAYS) {
    day = prevOpenDay(day);
    list.push(...templates.map((t) => place(t, day)));
  }
  list.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  cache.clear();
  cache.set(today, list);
  return list;
}

export function getAppointment(id: string, today?: string): Appointment | undefined {
  return allAppointments(today).find((a) => a.id === id);
}

export function appointmentsOn(date: string, today?: string): Appointment[] {
  return allAppointments(today).filter((a) => a.date === date);
}

// Lugares por horario; las citas canceladas no ocupan lugar.
export function slotsFor(date: string, today?: string): Slot[] {
  const day = appointmentsOn(date, today);
  return hoursFor(date).map((time) => {
    const used = day.filter((a) => a.time === time && a.status !== "Cancelada").length;
    return { time, used, free: Math.max(0, CAPACITY - used) };
  });
}

// Días del mes con al menos una cita no cancelada (punto «Con citas» del calendario).
export function datesWithAppointments(month: string, today?: string): Set<string> {
  return new Set(
    allAppointments(today)
      .filter((a) => monthOf(a.date) === month && a.status !== "Cancelada")
      .map((a) => a.date),
  );
}

// Siguientes citas «Programada» desde este momento.
export function upcomingAppointments(n: number, now: Date = new Date()): Appointment[] {
  const today = todayISO(now);
  const time = nowTime(now);
  return allAppointments(today)
    .filter((a) => a.status === "Programada" && (a.date > today || (a.date === today && a.time >= time)))
    .slice(0, n);
}
