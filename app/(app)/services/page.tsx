import type { Metadata } from "next";
import { Suspense } from "react";
import { ServiceList, type ServiceRow } from "@/components/services/ServiceList";
import { RoleGate } from "@/components/shell/RoleGate";
import { formatShort } from "@/lib/date";
import { formatMoney } from "@/lib/format";
import { getClient, getVehicle, shortName, vehicleName } from "@/lib/mock/clients";
import { allServices } from "@/lib/mock/services";
import { totals } from "@/lib/service-totals";
import { getRole, getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Servicios · Motor al Día" };

// Lista de servicios (Servicios.dc.html, vista «Lista»).
export default function ServicesPage({ searchParams }: PageProps<"/services">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="services">
        <Services searchParams={searchParams} />
      </RoleGate>
    </Suspense>
  );
}

async function Services({ searchParams }: { searchParams: PageProps<"/services">["searchParams"] }) {
  const { saved } = await searchParams;
  const today = await getToday();
  // El mecánico no recibe vehículos ni ve saldos.
  const canOperate = (await getRole()) !== "mechanic";

  const rows: ServiceRow[] = allServices(today).map((s) => {
    const vehicle = getVehicle(s.vehicleId);
    const client = vehicle && getClient(vehicle.clientId);
    const car = vehicle ? vehicleName(vehicle) : "";
    const plates = vehicle?.plates ?? "";
    const { balance } = totals(s);
    return {
      id: s.id,
      folio: s.folio,
      car,
      plates,
      client: client ? shortName(client) : "",
      search: `${car} ${plates} ${client?.name ?? ""}`,
      date: s.received.date,
      dateLabel: dateLabel(s.received.date, today),
      reason: s.reason,
      status: s.status,
      balance: canOperate ? { label: balance === null ? "—" : formatMoney(balance), due: !!balance } : null,
    };
  });

  return <ServiceList rows={rows} today={today} canOperate={canOperate} saved={saved === "1"} />;
}

// «Hoy», «23 nov» o, si es de otro año, «12 jun 2025».
function dateLabel(date: string, today: string): string {
  if (date === today) return "Hoy";
  const year = date.slice(0, 4);
  return year === today.slice(0, 4) ? formatShort(date) : `${formatShort(date)} ${year}`;
}
