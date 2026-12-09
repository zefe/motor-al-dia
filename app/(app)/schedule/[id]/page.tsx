import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppointmentActions } from "@/components/schedule/AppointmentActions";
import { RoleGate } from "@/components/shell/RoleGate";
import { formatLong, formatShort } from "@/lib/date";
import { formatPhone } from "@/lib/format";
import { getClient, getVehicle, vehicleName } from "@/lib/mock/clients";
import { getAppointment } from "@/lib/mock/schedule";
import { USERS } from "@/lib/roles";
import { getRole, getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Cita · Motor al Día" };

// Detalle de la cita (Agenda.dc.html, vista «Detalle de cita»).
export default function AppointmentPage({ params, searchParams }: PageProps<"/schedule/[id]">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="schedule">
        <AppointmentDetail params={params} searchParams={searchParams} />
      </RoleGate>
    </Suspense>
  );
}

async function AppointmentDetail({
  params,
  searchParams,
}: Pick<PageProps<"/schedule/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const { saved } = await searchParams;
  const appt = getAppointment(id, await getToday());
  if (!appt) notFound();
  const client = getClient(appt.clientId);
  const vehicle = getVehicle(appt.vehicleId);
  if (!client || !vehicle) notFound();
  const role = await getRole();
  // «Martes 8 dic», como el prototipo.
  const day = `${formatLong(appt.date).split(" ")[0]} ${formatShort(appt.date)}`;

  return (
    <div className="screen">
      <AppointmentActions
        key={appt.id}
        id={appt.id}
        status={appt.status}
        time={appt.time}
        clientName={client.name}
        phone={formatPhone(client.phone)}
        vehicleLabel={`${vehicleName(vehicle)} · ${vehicle.plates}`}
        whenLabel={`${day} · ${appt.time}`}
        whenShort={`${day[0].toLowerCase()}${day.slice(1)} a las ${appt.time}`}
        reason={appt.reason}
        createdAt={appt.createdAt}
        createdBy={appt.createdBy}
        cancelled={appt.cancelled}
        userName={USERS[role].name}
        saved={saved === "1"}
      />
    </div>
  );
}
