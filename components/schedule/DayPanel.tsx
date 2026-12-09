// Panel del día de la agenda (Agenda.dc.html): una fila por horario con sus citas y lugares libres.
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { StatusTag } from "@/components/ui/StatusTag";
import { formatLong } from "@/lib/date";
import { getClient, getVehicle, vehicleName } from "@/lib/mock/clients";
import { appointmentsOn, CAPACITY, slotsFor } from "@/lib/mock/schedule";

const places = (n: number) => (n === 1 ? "1 lugar" : `${n} lugares`);

export function DayPanel({ date, today }: { date: string; today: string }) {
  const slots = slotsFor(date, today);
  const appts = appointmentsOn(date, today);
  const closed = slots.length === 0;
  const total = appts.filter((a) => a.status !== "Cancelada").length;
  const free = slots.length * CAPACITY - total;
  const summary = closed
    ? "Cerrado"
    : total === 0
      ? "Sin citas programadas"
      : `${total} ${total === 1 ? "cita" : "citas"} · ${free} ${free === 1 ? "lugar libre" : "lugares libres"}`;

  return (
    <div className="card flex-[999_1_420px]">
      <div>
        <h3>
          {formatLong(date)}
          {date === today && " · Hoy"}
        </h3>
        <span className="faint">{summary}</span>
      </div>

      {closed ? (
        <div className="empty">
          <div className="ico">
            <Icon name="calendar-x" size={26} />
          </div>
          <h3 className="text-tx">El taller no abre este día</h3>
          <p>Puedes cambiar los días de atención en Horarios y capacidad.</p>
        </div>
      ) : (
        <>
          {total === 0 && (
            <Alert variant="info" title="Día sin citas" icon="calendar">
              Todos los horarios tienen lugares disponibles.
            </Alert>
          )}
          <div>
            {slots.map((slot) => (
              <div key={slot.time} className="agenda-row">
                <div className="agenda-h num">{slot.time}</div>
                <div className="agenda-c">
                  {appts
                    .filter((a) => a.time === slot.time)
                    .map((a) => {
                      const vehicle = getVehicle(a.vehicleId);
                      return (
                        <Link
                          key={a.id}
                          href={`/schedule/${a.id}`}
                          className={a.status === "Cancelada" ? "appt cx" : "appt"}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold">{getClient(a.clientId)?.name}</div>
                            <div className="faint">
                              {vehicle ? vehicleName(vehicle) : ""} · {a.reason}
                            </div>
                          </div>
                          <StatusTag status={a.status} />
                        </Link>
                      );
                    })}
                  {slot.free > 0 ? (
                    <Link href={`/schedule/new?date=${date}&time=${slot.time}`} className="free">
                      <span>Disponible</span>
                      <span className="font-semibold text-gr">{places(slot.free)}</span>
                    </Link>
                  ) : (
                    <div className="text-[13px] font-semibold text-rd">Horario sin espacios</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
