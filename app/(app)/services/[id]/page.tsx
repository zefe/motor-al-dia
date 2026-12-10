import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ServiceDetail } from "@/components/services/ServiceDetail";
import { RoleGate } from "@/components/shell/RoleGate";
import { formatStamp } from "@/lib/date";
import { getClient, getVehicle } from "@/lib/mock/clients";
import { getAppointment } from "@/lib/mock/schedule";
import { getService } from "@/lib/mock/services";
import { getOrigin, getRole, getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Detalle del servicio · Motor al Día" };

// Detalle del servicio (ServicioDetalle.dc.html). La pestaña (?tab=) la lee ServiceDetail en el navegador:
// si la leyera esta página, cambiar de pestaña pediría datos al servidor.
export default function ServicePage({ params }: PageProps<"/services/[id]">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="services">
        <Service params={params} />
      </RoleGate>
    </Suspense>
  );
}

async function Service({ params }: Pick<PageProps<"/services/[id]">, "params">) {
  const { id } = await params;
  const role = await getRole();
  const today = await getToday();
  const origin = await getOrigin();
  const service = getService(id, today);
  const vehicle = service && getVehicle(service.vehicleId);
  const client = vehicle && getClient(vehicle.clientId);
  if (!service || !vehicle || !client) notFound();

  const appointment = service.appointmentId ? getAppointment(service.appointmentId, today) : undefined;

  return (
    <ServiceDetail
      key={service.id}
      service={service}
      vehicle={vehicle}
      client={client}
      appointmentLabel={appointment ? formatStamp(appointment) : "Sin cita"}
      role={role}
      origin={origin}
    />
  );
}
