import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClientList, type ClientRow } from "@/components/clients/ClientList";
import { RoleGate } from "@/components/shell/RoleGate";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { formatShortYear } from "@/lib/date";
import { formatPhone } from "@/lib/format";
import { CLIENTS, lastServiceOn, vehiclesOf } from "@/lib/mock/clients";

export const metadata: Metadata = { title: "Clientes · Motor al Día" };

// Lista de clientes (Clientes.dc.html, vista «Lista»).
export default function ClientsPage({ searchParams }: PageProps<"/clients">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="clients">
        <Clients searchParams={searchParams} />
      </RoleGate>
    </Suspense>
  );
}

const ROWS: ClientRow[] = CLIENTS.map((c) => {
  const cars = vehiclesOf(c.id).length;
  const last = lastServiceOn(c.id);
  return {
    id: c.id,
    name: c.name,
    initials: c.initials,
    phone: c.phone,
    phoneLabel: formatPhone(c.phone),
    carsLabel: `${cars} ${cars === 1 ? "vehículo" : "vehículos"}`,
    lastLabel: last ? formatShortYear(last) : "Sin servicios todavía",
  };
});

async function Clients({ searchParams }: { searchParams: PageProps<"/clients">["searchParams"] }) {
  const { saved } = await searchParams;

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <h1>Clientes</h1>
          <span className="muted">{CLIENTS.length} clientes registrados</span>
        </div>
        <div className="actions">
          <Link href="/clients/new" className="btn btn-p">
            <Icon name="plus" size={18} strokeWidth={2.2} />
            Nuevo cliente
          </Link>
        </div>
      </div>
      {saved === "1" && (
        <Alert variant="ok" title="Cliente guardado (simulación)">
          En esta versión no se guarda información real.
        </Alert>
      )}
      <ClientList rows={ROWS} />
    </div>
  );
}
