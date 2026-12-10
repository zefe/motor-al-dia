// Fechas del taller en America/Mexico_City. Solo Intl, sin dependencias.
// Las fechas viajan como texto ISO ("YYYY-MM-DD") y los meses como "YYYY-MM";
// la aritmética se hace en UTC para no depender de la zona del servidor.

export const TZ = "America/Mexico_City";

const WEEKDAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const WEEKDAYS_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
const MONTHS_SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;

function toUTC(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function fromUTC(d: Date): string {
  return d.toISOString().slice(0, 10);
}

// Fecha de hoy en la zona del taller.
export function todayISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

// Hora actual en la zona del taller, "HH:mm".
export function nowTime(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
}

export function isValidISO(value: string | undefined | null): value is string {
  if (typeof value !== "string" || !ISO_RE.test(value)) return false;
  const d = toUTC(value);
  return !Number.isNaN(d.getTime()) && fromUTC(d) === value;
}

export function isValidMonth(value: string | undefined | null): value is string {
  return typeof value === "string" && MONTH_RE.test(value) && isValidISO(`${value}-01`);
}

export function addDays(iso: string, n: number): string {
  const d = toUTC(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return fromUTC(d);
}

// 0 = domingo … 6 = sábado.
export function weekdayOf(iso: string): number {
  return toUTC(iso).getUTCDay();
}

export function isSunday(iso: string): boolean {
  return weekdayOf(iso) === 0;
}

export function isSaturday(iso: string): boolean {
  return weekdayOf(iso) === 6;
}

export function monthOf(iso: string): string {
  return iso.slice(0, 7);
}

export function addMonths(month: string, n: number): string {
  const d = toUTC(`${month}-01`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return fromUTC(d).slice(0, 7);
}

// Semanas del mes que empiezan en lunes; null rellena antes del día 1 y después del último.
export function monthGrid(month: string): (string | null)[][] {
  const first = `${month}-01`;
  const lead = (weekdayOf(first) + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let iso = first; monthOf(iso) === month; iso = addDays(iso, 1)) cells.push(iso);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function dayOf(iso: string): number {
  return toUTC(iso).getUTCDate();
}

// «Martes 24 de noviembre»
export function formatLong(iso: string): string {
  const d = toUTC(iso);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}`;
}

// «24 nov»
export function formatShort(iso: string): string {
  const d = toUTC(iso);
  return `${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]}`;
}

// «23 nov · 16:45»
export function formatStamp(stamp: { date: string; time: string }): string {
  return `${formatShort(stamp.date)} · ${stamp.time}`;
}

// «03 feb 2026» (día con dos dígitos, como el historial del prototipo)
export function formatShortYear(iso: string): string {
  return `${iso.slice(8, 10)} ${MONTHS_SHORT[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
}

// «Mar»
export function formatWeekdayShort(iso: string): string {
  return WEEKDAYS_SHORT[weekdayOf(iso)];
}

// «Noviembre 2026»
export function formatMonth(month: string): string {
  const name = MONTHS[Number(month.slice(5, 7)) - 1];
  return `${name[0].toUpperCase()}${name.slice(1)} ${month.slice(0, 4)}`;
}

// «24 de noviembre», para etiquetas accesibles.
export function formatDayMonth(iso: string): string {
  const d = toUTC(iso);
  return `${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}`;
}

// «dic 2026»
export function formatMonthShort(iso: string): string {
  return `${MONTHS_SHORT[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
}
