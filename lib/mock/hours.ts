// Horarios y capacidad del taller (Horarios.dc.html).
// Guardarlos es simulado: la agenda sigue usando los horarios de `schedule.ts`.
import { weekdayOf } from "@/lib/date";
import { CAPACITY, type Appointment } from "@/lib/mock/schedule";

export type Range = { open: string; close: string }; // "09:00"

export type WorkshopHours = {
  days: boolean[]; // lunes a domingo
  weekday: Range; // lunes a viernes, y domingo si se activa
  saturday: Range;
  duration: 30 | 60 | 90 | 120;
  capacity: number; // 1 a 10
  timezone: string;
};

export const TIMEZONES = [
  "Centro de México (Guadalajara, CDMX, Monterrey)",
  "Pacífico (Mazatlán, Hermosillo)",
  "Noroeste (Tijuana)",
  "Sureste (Cancún)",
];

const SATURDAY = 5; // posición en `days`

export const BASE_HOURS: WorkshopHours = {
  days: [true, true, true, true, true, true, false],
  weekday: { open: "09:00", close: "18:00" },
  saturday: { open: "09:00", close: "14:00" },
  duration: 60,
  capacity: CAPACITY,
  timezone: TIMEZONES[0],
};

function toMinutes(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

function toTime(minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  return `${h}:${String(minutes % 60).padStart(2, "0")}`;
}

// Horarios en los que cabe una cita completa antes del cierre.
export function slotsOf(range: Range, duration: number): string[] {
  const close = toMinutes(range.close);
  const slots: string[] = [];
  for (let m = toMinutes(range.open); m + duration <= close; m += duration) slots.push(toTime(m));
  return slots;
}

// Una cita queda fuera si su día está apagado o si empieza antes de abrir o desde el cierre.
// La duración no influye: una cita que empieza dentro del horario se conserva.
export function isOutside(appointment: Pick<Appointment, "date" | "time">, hours: WorkshopHours): boolean {
  const day = (weekdayOf(appointment.date) + 6) % 7;
  if (!hours.days[day]) return true;
  const range = day === SATURDAY ? hours.saturday : hours.weekday;
  return appointment.time < range.open || appointment.time >= range.close;
}
