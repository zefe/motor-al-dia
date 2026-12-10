// Datos del panel de inicio (Panel.dc.html), calculados desde la agenda y los servicios.
import { formatMoney } from "@/lib/format";
import { getClient, getVehicle, shortName, vehicleName } from "@/lib/mock/clients";
import { allServices, isClosed, type ServiceStatus } from "@/lib/mock/services";
import { totals } from "@/lib/service-totals";

export type RecentService = { id: string; car: string; client: string; plate: string; status: ServiceStatus };

// Fila de «Próximas citas»; sale de lib/mock/schedule.ts.
export type UpcomingRow = { id: string; time: string; client: string; car: string; reason: string; day: string };

// Pendientes del día («Para hoy»). tag usa las clases .tag del sistema visual.
export type TodayItem = { id: string; title: string; detail: string; tag: string; tagClass: "t-green" | "t-amber" };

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

export type KpiValues = {
  todayCount: number; // citas no canceladas de hoy
  toReceive: number; // de esas, las que siguen por recibir
  inProgress: number; // servicios abiertos que no están listos para entrega
  ready: number; // servicios listos para entrega
  balance: number; // suma de los saldos pendientes
  withBalance: number; // servicios con saldo mayor que 0
};

const pad2 = (n: number) => String(n).padStart(2, "0");

export function buildKpis(v: KpiValues): Kpi[] {
  return [
    {
      label: "Citas de hoy",
      value: pad2(v.todayCount),
      hint: `${v.toReceive} ${v.toReceive === 1 ? "vehículo" : "vehículos"} por recibir`,
      href: "/schedule",
      ownerOnly: true,
      tone: "amber",
    },
    {
      label: "En proceso",
      value: pad2(v.inProgress),
      hint: "Servicios activos",
      href: "/services",
      ownerOnly: false,
      tone: "blue",
    },
    {
      label: "Listos para entrega",
      value: pad2(v.ready),
      hint: "Clientes por avisar",
      href: "/services",
      ownerOnly: false,
      tone: "green",
    },
    {
      label: "Saldo pendiente",
      value: formatMoney(v.balance),
      hint: `En ${v.withBalance} ${v.withBalance === 1 ? "servicio" : "servicios"}`,
      href: "/services",
      ownerOnly: true,
      tone: "coral",
    },
  ];
}

// Conteos, «Servicios recientes» y «Para hoy» a partir de los servicios.
export function serviceSummary(today: string): {
  kpis: Pick<KpiValues, "inProgress" | "ready" | "balance" | "withBalance">;
  recent: RecentService[];
  todayItems: TodayItem[];
} {
  const services = allServices(today).map((s) => {
    const vehicle = getVehicle(s.vehicleId);
    const client = vehicle && getClient(vehicle.clientId);
    return {
      ...s,
      car: vehicle ? vehicleName(vehicle) : "",
      plate: vehicle?.plates ?? "",
      client: client ? shortName(client) : "",
      balance: totals(s).balance ?? 0,
    };
  });
  const open = services.filter((s) => !isClosed(s.status));
  const ready = open.filter((s) => s.status === "Listo para entrega");
  const waiting = open.filter((s) => s.status === "Esperando autorización");
  const owing = services.filter((s) => s.balance > 0);

  return {
    kpis: {
      inProgress: open.length - ready.length,
      ready: ready.length,
      balance: owing.reduce((sum, s) => sum + s.balance, 0),
      withBalance: owing.length,
    },
    recent: open.slice(0, 4).map(({ id, car, client, plate, status }) => ({ id, car, client, plate, status })),
    todayItems: [
      ...ready.map((s) => ({
        id: s.id,
        title: `${s.car} listo`,
        detail: `${s.client} · avisar por WhatsApp`,
        tag: "Listo",
        tagClass: "t-green" as const,
      })),
      ...waiting.map((s) => ({
        id: s.id,
        title: s.car,
        detail: s.quotes.length > 1 ? "Nueva versión del presupuesto sin respuesta" : "Presupuesto sin respuesta",
        tag: "Esperando",
        tagClass: "t-amber" as const,
      })),
    ],
  };
}
