import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppointmentForm, type ClientOption, type DateOption } from "@/components/schedule/AppointmentForm";
import { RoleGate } from "@/components/shell/RoleGate";
import { dayOf, formatShort, formatWeekdayShort } from "@/lib/date";
import { formatPhone } from "@/lib/format";
import { CLIENTS, vehicleName, vehiclesOf } from "@/lib/mock/clients";
import { getAppointment, nextOpenDays, slotsFor, type Slot } from "@/lib/mock/schedule";
import { getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Nueva cita · Motor al Día" };

const CLIENT_OPTIONS: ClientOption[] = CLIENTS.map((c) => ({
  id: c.id,
  name: c.name,
  initials: c.initials,
  phone: c.phone,
  phoneLabel: formatPhone(c.phone),
  vehicles: vehiclesOf(c.id).map((v) => ({ id: v.id, label: `${vehicleName(v)} · ${v.plates}` })),
}));

// Nueva cita (Agenda.dc.html, vista «Nueva cita»).
// ?from={id} precarga cliente, vehículo y motivo; ?date= y ?time= preseleccionan fecha y horario.
export default function NewAppointmentPage({ searchParams }: PageProps<"/schedule/new">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="schedule">
        <NewAppointment searchParams={searchParams} />
      </RoleGate>
    </Suspense>
  );
}

async function NewAppointment({ searchParams }: Pick<PageProps<"/schedule/new">, "searchParams">) {
  const { from, date: dateParam, time: timeParam } = await searchParams;
  const today = await getToday();

  const dates: DateOption[] = nextOpenDays(today, 6).map((d) => ({
    date: d,
    weekday: formatWeekdayShort(d),
    day: dayOf(d),
    label: `${formatWeekdayShort(d)} ${formatShort(d)}`,
  }));
  const slots: Record<string, Slot[]> = Object.fromEntries(dates.map((d) => [d.date, slotsFor(d.date, today)]));

  const source = typeof from === "string" ? getAppointment(from, today) : undefined;
  // Fecha y horario solo si están entre las opciones y el horario tiene lugar.
  const date = typeof dateParam === "string" && slots[dateParam] ? dateParam : "";
  const time =
    date && typeof timeParam === "string" && slots[date].some((s) => s.time === timeParam && s.free > 0)
      ? timeParam
      : "";

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            <Link href="/schedule">Agenda</Link>
            <span>›</span>
            <span>Nueva cita</span>
          </div>
          <h1>Nueva cita</h1>
        </div>
      </div>
      <AppointmentForm
        key={`${source?.id ?? ""}|${date}|${time}`}
        clients={CLIENT_OPTIONS}
        dates={dates}
        slots={slots}
        initial={{
          clientId: source?.clientId ?? "",
          vehicleId: source?.vehicleId ?? "",
          reason: source?.reason ?? "",
          date,
          time,
        }}
        cancelHref={source ? `/schedule/${source.id}` : "/schedule"}
      />
    </div>
  );
}
