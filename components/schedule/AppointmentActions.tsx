"use client";
// Detalle de la cita con sus acciones (Agenda.dc.html, vista «Detalle de cita»).
// Cancelar es simulado: cambia solo el estado local; al recargar la cita vuelve a «Programada».
import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { StatusTag } from "@/components/ui/StatusTag";
import { formatShort, nowTime, todayISO } from "@/lib/date";
import type { Appointment } from "@/lib/mock/schedule";

type Cancellation = NonNullable<Appointment["cancelled"]>;

type AppointmentActionsProps = {
  id: string;
  status: Appointment["status"];
  time: string;
  clientName: string;
  phone: string; // «33 2290 7713»
  vehicleLabel: string; // «Nissan Sentra 2019 · JHG-774-A»
  whenLabel: string; // «Martes 8 de diciembre · 10:00»
  whenShort: string; // «martes 8 de diciembre a las 10:00», para el modal
  reason: string;
  createdAt: string;
  createdBy: string;
  cancelled?: Cancellation;
  userName: string; // usuario simulado del rol activo: firma la cancelación
  saved: boolean;
};

// «8 dic · 08:10» → «el 8 dic a las 08:10»
function when(at: string): string {
  const [day, hour] = at.split(" · ");
  return hour ? `el ${day} a las ${hour}` : at;
}

export function AppointmentActions(props: AppointmentActionsProps) {
  const [localCancel, setLocalCancel] = useState<Cancellation | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [motive, setMotive] = useState("");

  // La ruta queda montada (oculta) al navegar: cerrar el modal al salir.
  useEffect(() => () => setConfirming(false), []);

  useEffect(() => {
    if (!confirming) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setConfirming(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirming]);

  const cancellation = localCancel ?? props.cancelled;
  const status = localCancel ? "Cancelada" : props.status;

  function doCancel() {
    setLocalCancel({ at: `${formatShort(todayISO())} · ${nowTime()}`, by: props.userName, reason: motive.trim() });
    setConfirming(false);
  }

  return (
    <>
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            <Link href="/schedule">Agenda</Link>
            <span>›</span>
            <span>Cita</span>
          </div>
          <h1>Cita de {props.clientName}</h1>
        </div>
        <StatusTag status={status} className="h-[30px] text-sm" />
      </div>

      {props.saved && status !== "Cancelada" && (
        <Alert variant="ok" title="Cita guardada (simulación)">
          En la versión real quedará apartado el lugar en ese horario.
        </Alert>
      )}
      {status === "Cancelada" && cancellation && (
        <Alert variant="err" title="Cita cancelada" icon="x-circle">
          Cancelada por {cancellation.by} {when(cancellation.at)}
          {cancellation.reason && ` · Motivo: ${cancellation.reason.replace(/\.$/, "")}`}. El lugar de las {props.time}{" "}
          quedó libre.
        </Alert>
      )}

      <div className="two">
        <div className="card">
          <div className="kv">
            <div>
              <span>Cliente</span>
              <b>{props.clientName}</b>
            </div>
            <div>
              <span>Teléfono</span>
              <b className="num">{props.phone}</b>
            </div>
            <div>
              <span>Vehículo</span>
              <b>{props.vehicleLabel}</b>
            </div>
            <div>
              <span>Fecha y hora</span>
              <b>{props.whenLabel}</b>
            </div>
            <div className="col-span-full">
              <span>Motivo</span>
              <b>{props.reason}</b>
            </div>
          </div>
          {status === "Programada" && (
            <>
              <div className="hr" />
              <div className="actions">
                <Link href={`/services/new?appointment=${props.id}`} className="btn btn-p">
                  Registrar recepción
                </Link>
                <Link href={`/schedule/new?from=${props.id}`} className="btn btn-s">
                  Reprogramar
                </Link>
                <button type="button" className="btn btn-d" onClick={() => setConfirming(true)}>
                  Cancelar cita
                </button>
              </div>
            </>
          )}
          {status === "Cancelada" && (
            <>
              <div className="hr" />
              <Link href={`/schedule/new?from=${props.id}`} className="btn btn-s self-start">
                Agendar de nuevo
              </Link>
            </>
          )}
        </div>

        <div className="card">
          <h3>Historial de la cita</h3>
          <div className="tl">
            {status === "Cancelada" && cancellation && (
              <div className="tl-i">
                <div className="tl-d rd" />
                <div>
                  <div className="font-semibold">Cancelada</div>
                  <div className="faint">
                    {cancellation.at} · {cancellation.by}
                  </div>
                </div>
              </div>
            )}
            <div className="tl-i">
              <div className="tl-d or" />
              <div>
                <div className="font-semibold">Cita creada</div>
                <div className="faint">
                  {props.createdAt} · {props.createdBy}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {confirming && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setConfirming(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="cx-title">
            <h2 id="cx-title">¿Cancelar la cita?</h2>
            <p className="muted m-0">
              {props.clientName} · {props.whenShort}. El lugar quedará disponible para otro cliente.
            </p>
            <div className="field">
              <label className="lbl" htmlFor="cxm">
                Motivo <span className="opt">· opcional</span>
              </label>
              <input
                id="cxm"
                className="inp"
                placeholder="Ej. El cliente pidió cambiar de día"
                value={motive}
                autoFocus
                onChange={(e) => setMotive(e.target.value)}
              />
            </div>
            <div className="actions justify-end">
              <button type="button" className="btn btn-g" onClick={() => setConfirming(false)}>
                No, mantener
              </button>
              <button type="button" className="btn btn-d" onClick={doCancel}>
                Sí, cancelar cita
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
