// Talleres ficticios de la plataforma (Admin.dc.html).
// Son los datos base: los cambios simulados viven en el contexto de simulación.
export type WorkshopStatus = "active" | "inactive" | "pending";

export type Workshop = {
  id: string;
  name: string;
  city: string; // "Zapopan, Jal.", puede ir vacía
  since: string; // «mar 2026»
  owner: string;
  email: string;
  phone: string; // 10 dígitos, o vacío
  status: WorkshopStatus;
  sentNote: string; // «Correo enviado hace 2 h», solo si está pendiente
};

export const WORKSHOPS: Workshop[] = [
  {
    id: "1", name: "Taller Mecánico El Pistón", city: "Zapopan, Jal.", since: "mar 2026",
    owner: "Ricardo Flores", email: "ricardo@elpiston.mx", phone: "3312345678", status: "active", sentNote: "",
  },
  {
    id: "2", name: "Autoservicio Las Águilas", city: "Guadalajara, Jal.", since: "abr 2026",
    owner: "Fernando Ríos", email: "fernando@lasaguilas.mx", phone: "3336112040", status: "active", sentNote: "",
  },
  {
    id: "3", name: "Taller Hermanos Vega", city: "Tlaquepaque, Jal.", since: "jun 2026",
    owner: "Óscar Vega", email: "oscar@hnosvega.mx", phone: "3336578821", status: "active", sentNote: "",
  },
  {
    id: "4", name: "Mecánica Express Tonalá", city: "Tonalá, Jal.", since: "ago 2026",
    owner: "Raúl Méndez", email: "raul@mecanicaexpress.mx", phone: "3336834410", status: "active", sentNote: "",
  },
  {
    id: "5", name: "Frenos y Clutch del Sur", city: "Tlajomulco, Jal.", since: "sep 2026",
    owner: "Silvia Navarro", email: "silvia@frenosdelsur.mx", phone: "3337981102", status: "inactive", sentNote: "",
  },
  {
    id: "6", name: "Refacciones y Servicio Gómez", city: "El Salto, Jal.", since: "nov 2026",
    owner: "Gerardo Gómez", email: "gerardo@refaccionesyservicio.mx", phone: "3335550192", status: "pending",
    sentNote: "Correo enviado hace 2 h",
  },
];
