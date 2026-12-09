// Datos ficticios del panel de inicio (Panel.dc.html). Sin persistencia.

export type ServiceStatus =
  | "Recibido"
  | "En diagnóstico"
  | "Esperando autorización"
  | "Autorizado"
  | "En reparación"
  | "Listo para entrega"
  | "Entregado"
  | "No autorizado"
  | "Cancelado";

export type RecentService = { id: string; car: string; client: string; plate: string; status: ServiceStatus };

export type Appointment = { time: string; client: string; car: string; reason: string; day: string };

export type KpiTone = "amber" | "blue" | "green" | "coral";

export type Kpi = {
  label: string;
  value: string;
  hint: string;
  href: string;
  // true: solo lo ven los roles que operan (dueño y recepción); el mecánico no.
  ownerOnly: boolean;
  tone: KpiTone;
};

export const TODAY_LABEL = "Martes 24 de noviembre";

export const KPIS: Kpi[] = [
  { label: "Citas de hoy", value: "03", hint: "2 vehículos por recibir", href: "/schedule", ownerOnly: true, tone: "amber" },
  { label: "En proceso", value: "04", hint: "Servicios activos", href: "/services", ownerOnly: false, tone: "blue" },
  { label: "Listos para entrega", value: "02", hint: "Clientes por avisar", href: "/services", ownerOnly: false, tone: "green" },
  { label: "Saldo pendiente", value: "$4,850", hint: "En 3 servicios", href: "/services", ownerOnly: true, tone: "coral" },
];

export const RECENT_SERVICES: RecentService[] = [
  { id: "1", car: "Nissan Versa 2018", client: "Juan Pérez", plate: "JKL-482-B", status: "Esperando autorización" },
  { id: "2", car: "Kia Rio 2020", client: "Laura Díaz", plate: "JRS-610-F", status: "En diagnóstico" },
  { id: "3", car: "Chevrolet Aveo 2016", client: "María López", plate: "HXR-903-A", status: "En reparación" },
  { id: "4", car: "VW Jetta 2015", client: "Roberto Sánchez", plate: "JMN-337-D", status: "Listo para entrega" },
];

// Pendientes del día («Para hoy»). tag usa las clases .tag del sistema visual.
export type TodayItem = { title: string; detail: string; tag: string; tagClass: "t-green" | "t-amber" };

export const TODAY_ITEMS: TodayItem[] = [
  { title: "VW Jetta 2015 listo", detail: "Roberto Sánchez · avisar por WhatsApp", tag: "Listo", tagClass: "t-green" },
  { title: "Nissan Versa 2018", detail: "Nueva versión del presupuesto sin respuesta", tag: "Esperando", tagClass: "t-amber" },
];

export const APPOINTMENTS: Appointment[] = [
  { time: "10:00", client: "Carmen Ruiz", car: "Ford Ranger 2017", reason: "Revisión general", day: "Hoy" },
  { time: "10:00", client: "Pedro Gómez", car: "Nissan Sentra 2019", reason: "Servicio de 20,000 km", day: "Hoy" },
];
