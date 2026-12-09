import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DayPanel } from "@/components/schedule/DayPanel";
import { MonthCalendar } from "@/components/schedule/MonthCalendar";
import { RoleGate } from "@/components/shell/RoleGate";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { isValidISO, isValidMonth, monthOf } from "@/lib/date";
import { datesWithAppointments } from "@/lib/mock/schedule";
import { getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Agenda · Motor al Día" };

// Agenda (Agenda.dc.html, vista «Agenda»). Día y mes en la URL: ?date=YYYY-MM-DD&month=YYYY-MM.
export default function SchedulePage({ searchParams }: PageProps<"/schedule">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="schedule">
        <Schedule searchParams={searchParams} />
      </RoleGate>
    </Suspense>
  );
}

async function Schedule({ searchParams }: Pick<PageProps<"/schedule">, "searchParams">) {
  const { date: dateParam, month: monthParam, saved } = await searchParams;
  const today = await getToday();
  // Sin parámetros, o con una fecha inválida: hoy y su mes.
  const date = typeof dateParam === "string" && isValidISO(dateParam) ? dateParam : today;
  const month = typeof monthParam === "string" && isValidMonth(monthParam) ? monthParam : monthOf(date);

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <h1>Agenda</h1>
          <span className="muted">Capacidad: 2 vehículos por horario · citas de 1 hora</span>
        </div>
        <div className="actions">
          <Link href="/schedule/new" className="btn btn-p">
            <Icon name="plus" size={18} strokeWidth={2.2} />
            Nueva cita
          </Link>
        </div>
      </div>

      {saved === "1" && (
        <Alert variant="ok" title="Cita guardada (simulación)">
          En la versión real quedará apartado el lugar en ese horario.
        </Alert>
      )}

      <div className="flex flex-wrap items-start gap-5">
        <MonthCalendar
          month={month}
          selected={date}
          today={today}
          withAppointments={datesWithAppointments(month, today)}
        />
        <DayPanel date={date} today={today} />
      </div>
      <p className="faint m-0">
        Los clientes no agendan directamente en esta versión: las citas las registra el personal del taller.
      </p>
    </div>
  );
}
