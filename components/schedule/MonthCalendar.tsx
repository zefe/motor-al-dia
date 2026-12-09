// Calendario mensual de la agenda (Agenda.dc.html). Cada día es un enlace que fija ?date= y ?month=.
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { addMonths, dayOf, formatDayMonth, formatMonth, isSunday, monthGrid, monthOf } from "@/lib/date";

type MonthCalendarProps = {
  month: string; // "YYYY-MM" que se muestra
  selected: string; // día elegido (ISO)
  today: string;
  withAppointments: Set<string>;
};

const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"];

const href = (date: string, month: string) => `/schedule?date=${date}&month=${month}`;

export function MonthCalendar({ month, selected, today, withAppointments }: MonthCalendarProps) {
  const prev = addMonths(month, -1);
  const next = addMonths(month, 1);

  return (
    <div className="card max-w-[420px] flex-[1_1_300px]">
      <div className="between">
        <h3>{formatMonth(month)}</h3>
        <div className="row gap-1">
          <Link href={href(selected, prev)} className="btn btn-g btn-icon btn-sm" aria-label="Mes anterior">
            <Icon name="chevron-left" size={18} strokeWidth={2} />
          </Link>
          <Link href={href(selected, next)} className="btn btn-g btn-icon btn-sm" aria-label="Mes siguiente">
            <Icon name="chevron-right" size={18} strokeWidth={2} />
          </Link>
        </div>
      </div>
      <div className="cal">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="dw" aria-hidden="true">
            {d}
          </span>
        ))}
        {monthGrid(month)
          .flat()
          .map((date, i) => {
            if (!date) return <span key={`pad-${i}`} aria-hidden="true" />;
            const cls = [
              isSunday(date) && "off",
              withAppointments.has(date) && "has",
              date === today && "today",
              date === selected && "on",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <Link
                key={date}
                href={href(date, monthOf(date))}
                className={cls}
                aria-label={formatDayMonth(date)}
                aria-current={date === selected ? "date" : undefined}
              >
                {dayOf(date)}
              </Link>
            );
          })}
      </div>
      <div className="row faint gap-[14px]">
        <span className="row gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-bl" aria-hidden="true" />
          Con citas
        </span>
        <span>Domingo: cerrado</span>
      </div>
    </div>
  );
}
