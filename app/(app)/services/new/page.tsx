import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ReceiveForm, type AppointmentOption } from "@/components/services/ReceiveForm";
import { AccessDenied } from "@/components/shell/AccessDenied";
import { RoleGate } from "@/components/shell/RoleGate";
import { formatShort, nowTime } from "@/lib/date";
import { formatPhone } from "@/lib/format";
import { CLIENT_OPTIONS, getClient, getVehicle, shortName, vehicleName } from "@/lib/mock/clients";
import { appointmentsOn, getAppointment, type Appointment } from "@/lib/mock/schedule";
import { homeFor } from "@/lib/roles";
import { getRole, getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Nuevo servicio · Motor al Día" };

// Recibir vehículo (Servicios.dc.html, vista «Crear servicio»).
// ?appointment={id} empieza con esa cita; ?client={id}, en «Vehículo»; ?vehicle={id}, en «Motivo».
// Un id que no existe se ignora.
export default function NewServicePage({ searchParams }: PageProps<"/services/new">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="services">
        <NewService searchParams={searchParams} />
      </RoleGate>
    </Suspense>
  );
}

async function NewService({ searchParams }: Pick<PageProps<"/services/new">, "searchParams">) {
  // El mecánico ve los servicios, pero no recibe vehículos.
  const role = await getRole();
  if (role === "mechanic") return <AccessDenied homeHref={homeFor(role)} />;

  const { appointment, client, vehicle } = await searchParams;
  const today = await getToday();

  // Solo se reciben citas «Programada»: las de hoy y, si el enlace trae una de otro día, también esa.
  const requested = typeof appointment === "string" ? getAppointment(appointment, today) : undefined;
  const selected = requested?.status === "Programada" ? requested : undefined;
  const pending = appointmentsOn(today, today).filter((a) => a.status === "Programada");
  if (selected && selected.date !== today) pending.push(selected);

  const car = typeof vehicle === "string" ? getVehicle(vehicle) : undefined;
  const owner = car ? getClient(car.clientId) : typeof client === "string" ? getClient(client) : undefined;

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            <Link href="/services">Servicios</Link>
            <span>›</span>
            <span>Nuevo servicio</span>
          </div>
          <h1>Recibir vehículo</h1>
        </div>
      </div>
      <ReceiveForm
        key={`${selected?.id ?? ""}|${owner?.id ?? ""}|${car?.id ?? ""}`}
        appointments={pending.map((a) => appointmentOption(a, today))}
        clients={CLIENT_OPTIONS}
        initial={{ appointmentId: selected?.id ?? "", clientId: owner?.id ?? "", vehicleId: car?.id ?? "" }}
        now={`${today}T${nowTime()}`}
      />
    </div>
  );
}

function appointmentOption(a: Appointment, today: string): AppointmentOption {
  const client = getClient(a.clientId);
  const vehicle = getVehicle(a.vehicleId);
  const car = vehicle ? vehicleName(vehicle) : "";
  const isToday = a.date === today;
  const summary = `${a.time} · ${client ? shortName(client) : ""} · ${car}`;
  return {
    id: a.id,
    isToday,
    label: isToday ? summary : `${formatShort(a.date)} · ${summary}`,
    when: `${isToday ? "Hoy" : formatShort(a.date)} ${a.time}`,
    client: client?.name ?? "",
    phone: client ? formatPhone(client.phone) : "",
    vehicle: vehicle ? `${car} · ${vehicle.plates}` : "",
    reason: a.reason,
  };
}
