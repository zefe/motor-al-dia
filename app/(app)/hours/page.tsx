import type { Metadata } from "next";
import { Suspense } from "react";
import { HoursForm, type ScheduledRow } from "@/components/hours/HoursForm";
import { RoleGate } from "@/components/shell/RoleGate";
import { formatShort, formatWeekdayShort } from "@/lib/date";
import { getClient, getVehicle } from "@/lib/mock/clients";
import { allAppointments } from "@/lib/mock/schedule";
import { getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Horarios y capacidad · Motor al Día" };

// Horarios y capacidad del taller (Horarios.dc.html).
export default function HoursPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="hours">
        <Hours />
      </RoleGate>
    </Suspense>
  );
}

// Las citas por atender, para avisar cuáles quedan fuera del nuevo horario.
async function Hours() {
  const today = await getToday();
  const scheduled: ScheduledRow[] = allAppointments(today)
    .filter((a) => a.status === "Programada" && a.date >= today)
    .map((a) => {
      const vehicle = getVehicle(a.vehicleId);
      return {
        id: a.id,
        date: a.date,
        time: a.time,
        dayLabel: `${formatWeekdayShort(a.date)} ${formatShort(a.date)}`,
        client: getClient(a.clientId)?.name ?? "",
        vehicle: vehicle ? `${vehicle.make} ${vehicle.model}` : "",
      };
    });
  return <HoursForm scheduled={scheduled} />;
}
