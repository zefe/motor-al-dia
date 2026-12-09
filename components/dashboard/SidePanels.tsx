// Columna derecha del panel (Panel.dc.html): «Próximas citas» y «Para hoy».
import Link from "next/link";
import type { TodayItem, UpcomingRow } from "@/lib/mock/dashboard";

export function UpcomingAppointments({ appointments }: { appointments: UpcomingRow[] }) {
  return (
    <div className="card">
      <div className="card-t">
        <h3>Próximas citas</h3>
        <Link href="/schedule" className="btn btn-g btn-sm">
          Agenda
        </Link>
      </div>
      <div className="stack gap-[10px]">
        {appointments.map((a) => (
          <Link key={a.id} href={`/schedule/${a.id}`} className="appt">
            <div className="row min-w-0 flex-nowrap gap-[14px]">
              <div className="num w-[52px] text-[17px] font-semibold">{a.time}</div>
              <div className="min-w-0">
                <div className="font-semibold">{a.client}</div>
                <div className="faint">
                  {a.car} · {a.reason}
                </div>
              </div>
            </div>
            <span className="faint">{a.day}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function TodayList({ items }: { items: TodayItem[] }) {
  return (
    <div className="card">
      <h3>Para hoy</h3>
      <div className="stack gap-[10px]">
        {items.map((item) => (
          <div key={item.title} className="inset between">
            <div>
              <div className="font-semibold">{item.title}</div>
              <div className="faint">{item.detail}</div>
            </div>
            <span className={`tag ${item.tagClass}`}>{item.tag}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
