// Clientes y vehículos ficticios (Clientes.dc.html, Vehiculos.dc.html, Agenda.dc.html).
// Sus servicios y el saldo del cliente salen de lib/mock/services.ts.
// Sin persistencia: guardar en los formularios es simulado y no cambia estos datos.
import { digits, formatPhone } from "@/lib/format";

export type Client = {
  id: string;
  name: string;
  initials: string;
  phone: string; // 10 dígitos sin espacios
  since: string; // «Cliente desde {since}»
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

export const CLIENTS: Client[] = [
  { id: "1", name: "Juan Pérez Ramírez", initials: "JP", phone: "3314582290", since: "marzo 2024" },
  { id: "2", name: "María López Gutiérrez", initials: "ML", phone: "3320876614", since: "agosto 2023" },
  { id: "3", name: "Roberto Sánchez", initials: "RS", phone: "3339011175", since: "enero 2025" },
  { id: "4", name: "Ana Martínez", initials: "AM", phone: "3317664402", since: "junio 2024" },
  { id: "5", name: "Luis Ortega", initials: "LO", phone: "3326509033", since: "noviembre 2023" },
  { id: "6", name: "Carmen Ruiz", initials: "CR", phone: "3331227741", since: "febrero 2025" },
  { id: "7", name: "Laura Díaz", initials: "LD", phone: "3319045528", since: "septiembre 2024" },
  { id: "8", name: "Pedro Gómez Lara", initials: "PG", phone: "3322907713", since: "mayo 2026" },
  { id: "9", name: "Jorge Núñez", initials: "JN", phone: "3318440926", since: "enero 2026" },
  { id: "10", name: "Sofía Vargas", initials: "SV", phone: "3327315580", since: "marzo 2026" },
  { id: "11", name: "Mario Delgado", initials: "MD", phone: "3331068847", since: "septiembre 2025" },
  { id: "12", name: "Elena Rojas", initials: "ER", phone: "3315592360", since: "noviembre 2026" },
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
  // El Vento de Elena no tiene servicios: estado «Este vehículo aún no tiene servicios».
  { id: "v14", clientId: "12", make: "VW", model: "Vento", trim: "Comfortline", year: 2017, plates: "JLX-640-A", km: null, vin: null, color: null },
];

export function getClient(id: string): Client | undefined {
  return CLIENTS.find((c) => c.id === id);
}

export function getVehicle(id: string): Vehicle | undefined {
  return VEHICLES.find((v) => v.id === id);
}

export function vehiclesOf(clientId: string): Vehicle[] {
  return VEHICLES.filter((v) => v.clientId === clientId);
}

// «Juan Pérez Ramírez» → «Juan Pérez», como en las listas del prototipo.
export function shortName(client: Pick<Client, "name">): string {
  return client.name.split(" ").slice(0, 2).join(" ");
}

// «Nissan Versa 2018»
export function vehicleName(v: Vehicle): string {
  return `${v.make} ${v.model} ${v.year}`;
}

// «Versa Advance»
export function vehicleModel(v: Vehicle): string {
  return v.trim ? `${v.model} ${v.trim}` : v.model;
}

// Otro cliente con el mismo celular (compara solo dígitos).
export function findByPhone(phone: string, exceptId?: string): Client | undefined {
  const d = digits(phone);
  if (!d) return undefined;
  return CLIENTS.find((c) => c.id !== exceptId && c.phone === d);
}

// Sin mayúsculas ni acentos, para comparar búsquedas.
export function fold(s: string): string {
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

// Clientes con sus vehículos, para elegir en «Nueva cita» y «Recibir vehículo».
export type ClientOption = {
  id: string;
  name: string;
  initials: string;
  phone: string; // 10 dígitos, para buscar
  phoneLabel: string;
  vehicles: { id: string; label: string }[]; // «Nissan Versa 2018 · JKL-482-B»
};

export const CLIENT_OPTIONS: ClientOption[] = CLIENTS.map((c) => ({
  id: c.id,
  name: c.name,
  initials: c.initials,
  phone: c.phone,
  phoneLabel: formatPhone(c.phone),
  vehicles: vehiclesOf(c.id).map((v) => ({ id: v.id, label: `${vehicleName(v)} · ${v.plates}` })),
}));
