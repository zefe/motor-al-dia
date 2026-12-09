// Clientes, vehículos y servicios ficticios (Clientes.dc.html, Vehiculos.dc.html, Agenda.dc.html).
// Sin persistencia: guardar en los formularios es simulado y no cambia estos datos.
import { digits, formatPhone } from "@/lib/format";
import type { ServiceStatus } from "@/lib/mock/dashboard";

export type Client = {
  id: string;
  name: string;
  initials: string;
  phone: string; // 10 dígitos sin espacios
  since: string; // «Cliente desde {since}»
  balance: number; // saldo pendiente en pesos; 0 si no debe
};

export type Vehicle = {
  id: string;
  clientId: string;
  make: string;
  model: string; // «Versa»: va en el nombre corto del vehículo
  trim: string | null; // «Advance»: solo en «Datos del vehículo» (Modelo: Versa Advance)
  year: number;
  plates: string;
  km: number | null; // null → «Sin capturar»
  vin: string | null;
  color: string | null;
};

export type ServiceSummary = {
  id: string; // "1".."4" coinciden con RECENT_SERVICES del panel; el resto "s5"…
  vehicleId: string;
  folio: string;
  reason: string;
  receivedOn: string; // ISO
  km: number | null;
  status: ServiceStatus;
  total: number | null; // null → «—»
  balance: number | null;
  quote?: { version: number; amount: number };
};

export const CLIENTS: Client[] = [
  { id: "1", name: "Juan Pérez Ramírez", initials: "JP", phone: "3314582290", since: "marzo 2024", balance: 3650 },
  { id: "2", name: "María López Gutiérrez", initials: "ML", phone: "3320876614", since: "agosto 2023", balance: 0 },
  { id: "3", name: "Roberto Sánchez", initials: "RS", phone: "3339011175", since: "enero 2025", balance: 1200 },
  { id: "4", name: "Ana Martínez", initials: "AM", phone: "3317664402", since: "junio 2024", balance: 0 },
  { id: "5", name: "Luis Ortega", initials: "LO", phone: "3326509033", since: "noviembre 2023", balance: 0 },
  { id: "6", name: "Carmen Ruiz", initials: "CR", phone: "3331227741", since: "febrero 2025", balance: 0 },
  { id: "7", name: "Laura Díaz", initials: "LD", phone: "3319045528", since: "septiembre 2024", balance: 0 },
  { id: "8", name: "Pedro Gómez Lara", initials: "PG", phone: "3322907713", since: "mayo 2026", balance: 0 },
  { id: "9", name: "Jorge Núñez", initials: "JN", phone: "3318440926", since: "enero 2026", balance: 0 },
  { id: "10", name: "Sofía Vargas", initials: "SV", phone: "3327315580", since: "marzo 2026", balance: 0 },
  { id: "11", name: "Mario Delgado", initials: "MD", phone: "3331068847", since: "septiembre 2025", balance: 0 },
  { id: "12", name: "Elena Rojas", initials: "ER", phone: "3315592360", since: "noviembre 2026", balance: 0 },
];

export const VEHICLES: Vehicle[] = [
  { id: "v1", clientId: "1", make: "Nissan", model: "Versa", trim: "Advance", year: 2018, plates: "JKL-482-B", km: 86400, vin: null, color: "Gris plata" },
  { id: "v2", clientId: "1", make: "Toyota", model: "Hilux", trim: null, year: 2020, plates: "JTR-215-C", km: 52100, vin: null, color: "Blanco" },
  { id: "v3", clientId: "2", make: "Chevrolet", model: "Aveo", trim: "LT", year: 2016, plates: "HXR-903-A", km: 118300, vin: null, color: "Rojo" },
  { id: "v4", clientId: "3", make: "VW", model: "Jetta", trim: "Trendline", year: 2015, plates: "JMN-337-D", km: 134900, vin: "3VWLL7AJ5FM204511", color: "Negro" },
  { id: "v5", clientId: "4", make: "Honda", model: "CR-V", trim: "EX", year: 2019, plates: "JPD-118-E", km: 67250, vin: null, color: "Azul" },
  { id: "v6", clientId: "5", make: "Chevrolet", model: "Beat", trim: null, year: 2021, plates: "JUA-552-K", km: 38900, vin: null, color: "Gris oxford" },
  { id: "v7", clientId: "5", make: "Ford", model: "Lobo", trim: "XLT", year: 2014, plates: "JF-46-821", km: 172400, vin: null, color: "Blanco" },
  { id: "v8", clientId: "6", make: "Ford", model: "Ranger", trim: "XL", year: 2017, plates: "JW-28-417", km: 98600, vin: null, color: "Plata" },
  { id: "v9", clientId: "7", make: "Kia", model: "Rio", trim: "LX", year: 2020, plates: "JRS-610-F", km: 45800, vin: null, color: "Blanco" },
  { id: "v10", clientId: "8", make: "Nissan", model: "Sentra", trim: "Sense", year: 2019, plates: "JHG-774-A", km: 19800, vin: null, color: "Gris" },
  { id: "v11", clientId: "9", make: "Mazda", model: "CX-5", trim: "i Sport", year: 2018, plates: "JNB-903-C", km: 81200, vin: null, color: "Rojo" },
  { id: "v12", clientId: "10", make: "Chevrolet", model: "Spark", trim: null, year: 2019, plates: "JTF-236-B", km: 54300, vin: null, color: "Verde" },
  { id: "v13", clientId: "11", make: "Nissan", model: "Tsuru", trim: "GS I", year: 2015, plates: "JCM-781-D", km: 205600, vin: null, color: "Blanco" },
  { id: "v14", clientId: "12", make: "VW", model: "Vento", trim: "Comfortline", year: 2017, plates: "JLX-640-A", km: null, vin: null, color: null },
];

export const SERVICES: ServiceSummary[] = [
  // Nissan Versa de Juan: servicio actual e historial del prototipo.
  { id: "1", vehicleId: "v1", folio: "S-1042", reason: "Ruido al frenar y vibración", receivedOn: "2026-11-22", km: 86400, status: "Esperando autorización", total: null, balance: null, quote: { version: 2, amount: 4650 } },
  { id: "s5", vehicleId: "v1", folio: "S-0987", reason: "Afinación menor", receivedOn: "2026-06-12", km: 78900, status: "Entregado", total: 1650, balance: 0 },
  { id: "s6", vehicleId: "v1", folio: "S-0921", reason: "Cambio de llantas delanteras", receivedOn: "2026-02-03", km: 71200, status: "Entregado", total: 3980, balance: 500 },
  { id: "s7", vehicleId: "v1", folio: "S-0874", reason: "Cambio de amortiguadores", receivedOn: "2025-10-15", km: 64800, status: "No autorizado", total: null, balance: null },
  { id: "s8", vehicleId: "v1", folio: "S-0812", reason: "Servicio de 60,000 km", receivedOn: "2025-05-28", km: 60150, status: "Entregado", total: 2890, balance: 0 },
  { id: "s9", vehicleId: "v2", folio: "S-1048", reason: "Revisión de suspensión", receivedOn: "2026-11-24", km: 52100, status: "Recibido", total: null, balance: null },
  // Servicios del panel (RECENT_SERVICES).
  { id: "2", vehicleId: "v9", folio: "S-1047", reason: "Revisar frenos", receivedOn: "2026-11-24", km: 45800, status: "En diagnóstico", total: null, balance: null },
  { id: "3", vehicleId: "v3", folio: "S-1045", reason: "Cambio de clutch", receivedOn: "2026-11-23", km: 118300, status: "En reparación", total: 6200, balance: 0, quote: { version: 1, amount: 6200 } },
  { id: "4", vehicleId: "v4", folio: "S-1040", reason: "Servicio de 130,000 km", receivedOn: "2026-11-20", km: 134900, status: "Listo para entrega", total: 3400, balance: 1200, quote: { version: 1, amount: 3400 } },
  // Historial del resto.
  { id: "s10", vehicleId: "v5", folio: "S-1032", reason: "Cambio de aceite", receivedOn: "2026-11-18", km: 67250, status: "Entregado", total: 950, balance: 0 },
  { id: "s11", vehicleId: "v6", folio: "S-1049", reason: "Revisión de luces del tablero", receivedOn: "2026-11-24", km: 38900, status: "Entregado", total: 780, balance: 0 },
  { id: "s12", vehicleId: "v7", folio: "S-0950", reason: "Cambio de frenos traseros", receivedOn: "2026-04-10", km: 169800, status: "Entregado", total: 2450, balance: 0 },
  { id: "s13", vehicleId: "v8", folio: "S-1028", reason: "Alineación y balanceo", receivedOn: "2026-11-17", km: 98600, status: "Entregado", total: 900, balance: 0 },
  { id: "s14", vehicleId: "v10", folio: "S-0960", reason: "Servicio de 10,000 km", receivedOn: "2026-05-15", km: 10200, status: "Entregado", total: 1800, balance: 0 },
  { id: "s15", vehicleId: "v11", folio: "S-0899", reason: "Cambio de batería", receivedOn: "2026-01-20", km: 76500, status: "Entregado", total: 2300, balance: 0 },
  { id: "s16", vehicleId: "v12", folio: "S-0935", reason: "Afinación menor", receivedOn: "2026-03-08", km: 49100, status: "Entregado", total: 1400, balance: 0 },
  { id: "s17", vehicleId: "v13", folio: "S-0790", reason: "Reparación de radiador", receivedOn: "2025-09-02", km: 198700, status: "Entregado", total: 2100, balance: 0 },
  // El VW Vento de Elena (v14) no tiene servicios: estado «Este vehículo aún no tiene servicios».
];

const CLOSED: ServiceStatus[] = ["Entregado", "Cancelado", "No autorizado"];

const byNewest = (a: ServiceSummary, b: ServiceSummary) => b.receivedOn.localeCompare(a.receivedOn);

export function getClient(id: string): Client | undefined {
  return CLIENTS.find((c) => c.id === id);
}

export function getVehicle(id: string): Vehicle | undefined {
  return VEHICLES.find((v) => v.id === id);
}

export function getService(id: string): ServiceSummary | undefined {
  return SERVICES.find((s) => s.id === id);
}

export function vehiclesOf(clientId: string): Vehicle[] {
  return VEHICLES.filter((v) => v.clientId === clientId);
}

// «Nissan Versa 2018»
export function vehicleName(v: Vehicle): string {
  return `${v.make} ${v.model} ${v.year}`;
}

// «Versa Advance»
export function vehicleModel(v: Vehicle): string {
  return v.trim ? `${v.model} ${v.trim}` : v.model;
}

// Servicios del vehículo, del más reciente al más antiguo.
export function servicesOf(vehicleId: string): ServiceSummary[] {
  return SERVICES.filter((s) => s.vehicleId === vehicleId).sort(byNewest);
}

// El servicio abierto más reciente (no entregado, cancelado ni no autorizado).
export function currentService(vehicleId: string): ServiceSummary | undefined {
  return servicesOf(vehicleId).find((s) => !CLOSED.includes(s.status));
}

// Historial: todos los servicios menos el actual.
export function historyOf(vehicleId: string): ServiceSummary[] {
  const current = currentService(vehicleId);
  return servicesOf(vehicleId).filter((s) => s !== current);
}

// Servicios de todos los vehículos del cliente, del más reciente al más antiguo.
export function clientServices(clientId: string): ServiceSummary[] {
  const ids = new Set(vehiclesOf(clientId).map((v) => v.id));
  return SERVICES.filter((s) => ids.has(s.vehicleId)).sort(byNewest);
}

// Fecha ISO del último servicio del cliente, o null si no tiene.
export function lastServiceOn(clientId: string): string | null {
  return clientServices(clientId)[0]?.receivedOn ?? null;
}

// Otro cliente con el mismo celular (compara solo dígitos).
export function findByPhone(phone: string, exceptId?: string): Client | undefined {
  const d = digits(phone);
  if (!d) return undefined;
  return CLIENTS.find((c) => c.id !== exceptId && c.phone === d);
}

function fold(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Filtra por nombre (sin mayúsculas ni acentos) o por dígitos del teléfono.
export function searchClients<T extends Pick<Client, "name" | "phone">>(q: string, clients: T[]): T[] {
  const text = fold(q.trim());
  if (!text) return clients;
  const d = digits(q);
  return clients.filter((c) => fold(c.name).includes(text) || (d.length > 0 && c.phone.includes(d)));
}

// Opciones del select «Cliente propietario» del formulario de vehículo.
export const OWNER_OPTIONS = CLIENTS.map((c) => ({ id: c.id, label: `${c.name} · ${formatPhone(c.phone)}` }));
