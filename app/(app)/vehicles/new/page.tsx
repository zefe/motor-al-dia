import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccessDenied } from "@/components/shell/AccessDenied";
import { RoleGate } from "@/components/shell/RoleGate";
import { VehicleForm } from "@/components/vehicles/VehicleForm";
import { getClient, OWNER_OPTIONS } from "@/lib/mock/clients";
import { homeFor } from "@/lib/roles";
import { getRole } from "@/lib/session";

export const metadata: Metadata = { title: "Registrar vehículo · Motor al Día" };

// Alta de vehículo (Vehiculos.dc.html, vista «Registrar / editar»). ?client={id} preselecciona al propietario.
export default function NewVehiclePage({ searchParams }: PageProps<"/vehicles/new">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="vehicles">
        <NewVehicle searchParams={searchParams} />
      </RoleGate>
    </Suspense>
  );
}

async function NewVehicle({ searchParams }: Pick<PageProps<"/vehicles/new">, "searchParams">) {
  const role = await getRole();
  // El mecánico tiene la sección «vehicles», pero no registra ni edita.
  if (role === "mechanic") return <AccessDenied homeHref={homeFor(role)} />;

  const { client: clientParam } = await searchParams;
  const owner = typeof clientParam === "string" ? getClient(clientParam) : undefined;

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            {owner ? <Link href={`/clients/${owner.id}`}>{owner.name}</Link> : <Link href="/clients">Clientes</Link>}
            <span>›</span>
            <span>Agregar vehículo</span>
          </div>
          <h1>Registrar vehículo</h1>
        </div>
      </div>
      <VehicleForm
        key={owner?.id ?? "none"}
        owners={OWNER_OPTIONS}
        initial={{ clientId: owner?.id ?? "", make: "", model: "", year: "", plates: "", km: "", vin: "" }}
      />
    </div>
  );
}
