import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/shell/AccessDenied";
import { RoleGate } from "@/components/shell/RoleGate";
import { VehicleForm } from "@/components/vehicles/VehicleForm";
import { getClient, getVehicle, OWNER_OPTIONS, vehicleModel, vehicleName } from "@/lib/mock/clients";
import { homeFor } from "@/lib/roles";
import { getRole } from "@/lib/session";

export const metadata: Metadata = { title: "Editar vehículo · Motor al Día" };

// Edición de vehículo: mismo formulario que el alta, con los datos precargados.
export default function EditVehiclePage({ params }: PageProps<"/vehicles/[id]/edit">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="vehicles">
        <EditVehicle params={params} />
      </RoleGate>
    </Suspense>
  );
}

async function EditVehicle({ params }: Pick<PageProps<"/vehicles/[id]/edit">, "params">) {
  const role = await getRole();
  if (role === "mechanic") return <AccessDenied homeHref={homeFor(role)} />;

  const { id } = await params;
  const vehicle = getVehicle(id);
  if (!vehicle) notFound();
  const owner = getClient(vehicle.clientId);
  const name = vehicleName(vehicle);

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            {owner && (
              <>
                <Link href={`/clients/${owner.id}`}>{owner.name}</Link>
                <span>›</span>
              </>
            )}
            <Link href={`/vehicles/${vehicle.id}`}>{name}</Link>
            <span>›</span>
            <span>Editar</span>
          </div>
          <h1>Editar vehículo</h1>
        </div>
      </div>
      <VehicleForm
        key={vehicle.id}
        vehicleId={vehicle.id}
        owners={OWNER_OPTIONS}
        initial={{
          clientId: vehicle.clientId,
          make: vehicle.make,
          model: vehicleModel(vehicle),
          year: String(vehicle.year),
          plates: vehicle.plates,
          km: vehicle.km === null ? "" : String(vehicle.km),
          vin: vehicle.vin ?? "",
        }}
      />
    </div>
  );
}
