"use client";
// Recibir vehículo (Servicios.dc.html, vista «Crear servicio»). Crear es simulado.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";

export type AppointmentOption = {
  id: string;
  isToday: boolean;
  label: string; // «10:00 · Pedro Gómez · Nissan Sentra 2019»
  when: string; // «Hoy 10:00»
  client: string;
  phone: string;
  vehicle: string; // «Nissan Sentra 2019 · JHG-774-A»
  reason: string;
};

type ReceiveFormProps = {
  appointments: AppointmentOption[]; // citas por recibir
  initialAppointmentId: string; // "" si no viene de una cita
  now: string; // «2026-12-09T10:05», hora del taller
};

type Field = "appointment" | "reason" | "received" | "km";
type Errors = Partial<Record<Field, string>>;

// La ruta queda montada al salir (<Activity>): después de crear, el formulario vuelve a empezar vacío.
export function ReceiveForm(props: ReceiveFormProps) {
  const [attempt, setAttempt] = useState(0);
  const created = useRef(false);

  useLayoutEffect(
    () => () => {
      if (!created.current) return;
      created.current = false;
      setAttempt((n) => n + 1);
    },
    [],
  );

  return (
    <Form
      key={attempt}
      {...props}
      onCreated={() => {
        created.current = true;
      }}
    />
  );
}

function Form({
  appointments,
  initialAppointmentId,
  now,
  onCreated,
}: ReceiveFormProps & { onCreated: () => void }) {
  const router = useRouter();
  const [appointmentId, setAppointmentId] = useState(initialAppointmentId);
  const appointment = appointments.find((a) => a.id === appointmentId);
  const [reason, setReason] = useState(appointment?.reason ?? "");
  const [received, setReceived] = useState<string | null>(null); // null: sin tocar, sigue a `now`
  const [km, setKm] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const receivedValue = received ?? now;

  // Un error se quita en cuanto se corrige su campo.
  const clear = (...fields: Field[]) =>
    setErrors((prev) => {
      const next = { ...prev };
      for (const f of fields) delete next[f];
      return next;
    });

  function pickAppointment(id: string) {
    setAppointmentId(id);
    setReason(appointments.find((a) => a.id === id)?.reason ?? "");
    clear("appointment", "reason");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Errors = {};
    if (!appointment) next.appointment = "Elige una cita.";
    if (!reason.trim()) next.reason = "Escribe el motivo de ingreso.";
    if (!receivedValue) next.received = "Indica la fecha y hora.";
    if (!/^[\d,]*$/.test(km.trim())) next.km = "Escribe solo números.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onCreated();
    router.push("/services?saved=1");
  }

  const inp = (field: Field) => (errors[field] ? "inp bad" : "inp");
  const err = (field: Field) =>
    errors[field] && (
      <span id={`receive-${field}-err`} className="err">
        {errors[field]}
      </span>
    );
  const aria = (field: Field) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `receive-${field}-err` : undefined,
  });

  if (appointments.length === 0) {
    return (
      <div className="card w-full max-w-[820px]">
        <p className="muted">No hay citas por recibir hoy.</p>
        <div className="formbar">
          <Link href="/services" className="btn btn-g">
            Cancelar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card w-full max-w-[820px]">
      <form className="form" noValidate onSubmit={onSubmit}>
        <div className="field">
          <label className="lbl" htmlFor="receive-appointment">
            {appointments.every((a) => a.isToday) ? "Cita de hoy" : "Cita"}
          </label>
          <select
            id="receive-appointment"
            className={inp("appointment")}
            value={appointmentId}
            {...aria("appointment")}
            onChange={(e) => pickAppointment(e.target.value)}
          >
            <option value="" disabled>
              Elige una cita
            </option>
            {appointments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
          {err("appointment") || (
            <span className="help">Los datos del cliente, vehículo y motivo se toman de la cita.</span>
          )}
        </div>

        {appointment && (
          <div className="inset">
            <div className="kv">
              <div>
                <span>Cliente</span>
                <b>{appointment.client}</b>
              </div>
              <div>
                <span>Teléfono</span>
                <b className="num">{appointment.phone}</b>
              </div>
              <div>
                <span>Vehículo</span>
                <b>{appointment.vehicle}</b>
              </div>
              <div>
                <span>Cita relacionada</span>
                <b>{appointment.when}</b>
              </div>
            </div>
          </div>
        )}

        <div className="field">
          <label className="lbl" htmlFor="receive-reason">
            Motivo de ingreso
          </label>
          <textarea
            id="receive-reason"
            className={`${inp("reason")} min-h-20`}
            value={reason}
            {...aria("reason")}
            onChange={(e) => {
              setReason(e.target.value);
              clear("reason");
            }}
          />
          {err("reason")}
        </div>

        <div className="fgrid">
          <div className="field">
            <label className="lbl" htmlFor="receive-date">
              Fecha y hora de recepción
            </label>
            <input
              id="receive-date"
              type="datetime-local"
              className={`${inp("received")} scheme-dark`}
              value={receivedValue}
              {...aria("received")}
              onChange={(e) => {
                setReceived(e.target.value);
                clear("received");
              }}
            />
            {err("received")}
          </div>
          <div className="field">
            <label className="lbl" htmlFor="receive-km">
              Kilometraje al ingresar <span className="opt">· puede esperar</span>
            </label>
            <input
              id="receive-km"
              className={inp("km")}
              inputMode="numeric"
              placeholder="Ej. 52,100"
              value={km}
              {...aria("km")}
              onChange={(e) => {
                setKm(e.target.value);
                clear("km");
              }}
            />
            {err("km")}
          </div>
        </div>

        <div className="alert a-info">
          <Icon name="info" />
          <div>El diagnóstico y el presupuesto se agregan después, desde el detalle del servicio.</div>
        </div>

        <div className="formbar">
          <Link href="/services" className="btn btn-g">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-p">
            Crear servicio
          </button>
        </div>
      </form>
    </div>
  );
}
