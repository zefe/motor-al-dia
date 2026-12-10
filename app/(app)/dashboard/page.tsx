import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { RecentServices } from "@/components/dashboard/RecentServices";
import { TodayList, UpcomingAppointments } from "@/components/dashboard/SidePanels";
import { RoleGate } from "@/components/shell/RoleGate";
import { Icon } from "@/components/ui/Icon";
import { addDays, formatLong, formatShort } from "@/lib/date";
import { getClient, getVehicle, vehicleName } from "@/lib/mock/clients";
import { buildKpis, serviceSummary, type UpcomingRow } from "@/lib/mock/dashboard";
import { appointmentsOn, upcomingAppointments } from "@/lib/mock/schedule";
import { USERS } from "@/lib/roles";
import { getRole, getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Inicio · Motor al Día" };

// Panel de inicio (Panel.dc.html), con variantes por rol.
export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="dashboard">
        <Dashboard />
      </RoleGate>
    </Suspense>
  );
}

async function Dashboard() {
  const role = await getRole();
  // El mecánico no agenda, no cobra ni da de alta: sin acciones ni indicadores de dinero/citas.
  const canOperate = role !== "mechanic";
  // Fecha, «Citas de hoy» y «Próximas citas» salen de la agenda (lib/mock/schedule.ts).
  const today = await getToday();
  const todays = appointmentsOn(today, today).filter((a) => a.status !== "Cancelada");
  const toReceive = todays.filter((a) => a.status === "Programada").length;
  // «En proceso», «Listos», saldo, recientes y «Para hoy» salen de los servicios (lib/mock/services.ts).
  const summary = serviceSummary(today);
  const kpis = buildKpis({ todayCount: todays.length, toReceive, ...summary.kpis }).filter((kpi) => canOperate || !kpi.ownerOnly);
  const tomorrow = addDays(today, 1);
  const upcoming: UpcomingRow[] = upcomingAppointments(2).map((a) => {
    const vehicle = getVehicle(a.vehicleId);
    return {
      id: a.id,
      time: a.time,
      client: getClient(a.clientId)?.name ?? "",
      car: vehicle ? vehicleName(vehicle) : "",
      reason: a.reason,
      day: a.date === today ? "Hoy" : a.date === tomorrow ? "Mañana" : formatShort(a.date),
    };
  });

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <span className="faint">{formatLong(today)}</span>
          <h1>Buenos días, {USERS[role].firstName}</h1>
        </div>
        {canOperate && (
          <div className="actions">
            <Link href="/services/new" className="btn btn-p">
              <Icon name="plus" size={18} strokeWidth={2.2} />
              Nuevo servicio
            </Link>
            <Link href="/schedule/new" className="btn btn-s">
              Nueva cita
            </Link>
            <Link href="/clients/new" className="btn btn-s">
              Nuevo cliente
            </Link>
          </div>
        )}
      </div>

      {!canOperate && (
        <div className="alert a-info">
          <Icon name="info" />
          <div>
            <b>Vista de mecánico</b>
            Puedes ver todos los servicios, actualizar su estado y agregar notas y fotos. Los presupuestos y pagos
            los maneja recepción.
          </div>
        </div>
      )}

      <KpiGrid kpis={kpis} />

      <div className="two">
        <RecentServices services={summary.recent} />
        <div className="stack gap-5">
          {canOperate && <UpcomingAppointments appointments={upcoming} />}
          <TodayList items={summary.todayItems} />
        </div>
      </div>
    </div>
  );
}
