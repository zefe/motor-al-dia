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

// Fila de «Próximas citas»; sale de lib/mock/schedule.ts.
export type UpcomingRow = { id: string; time: string; client: string; car: string; reason: string; day: string };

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

const pad2 = (n: number) => String(n).padStart(2, "0");

// «Citas de hoy» sale de la agenda: citas no canceladas del día y cuántas siguen por recibir.
export function buildKpis(todayCount: number, toReceive: number): Kpi[] {
  return [
    {
      label: "Citas de hoy",
      value: pad2(todayCount),
      hint: `${toReceive} ${toReceive === 1 ? "vehículo" : "vehículos"} por recibir`,
      href: "/schedule",
      ownerOnly: true,
      tone: "amber",
    },
    ...KPIS,
  ];
}

const KPIS: Kpi[] = [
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

