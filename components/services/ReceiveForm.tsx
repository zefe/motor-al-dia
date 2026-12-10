"use client";
// Recibir vehículo (Servicios.dc.html, vista «Crear servicio»): con cita o sin cita. Crear es simulado.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { searchClients, type ClientOption } from "@/lib/mock/clients";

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
  clients: ClientOption[];
  initial: { appointmentId: string; clientId: string; vehicleId: string }; // "" si no viene en el enlace
  now: string; // «2026-12-09T10:05», hora del taller
};

type ModeProps = ReceiveFormProps & { onCreate: () => void };

// La ruta queda montada al salir (<Activity>): después de crear, el formulario vuelve a empezar vacío.
export function ReceiveForm(props: ReceiveFormProps) {
  const router = useRouter();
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

  function onCreate() {
    created.current = true;
    router.push("/services?saved=1");
  }

  return <Modes key={attempt} {...props} onCreate={onCreate} />;
}

function Modes(props: ModeProps) {
  const [withAppointment, setWithAppointment] = useState(Boolean(props.initial.appointmentId));

  return (
    <div className="card w-full max-w-[820px]">
      <div className="seg self-start" role="group" aria-label="Tipo de ingreso">
        <button
          type="button"
          className={withAppointment ? "on" : ""}
          aria-pressed={withAppointment}
          onClick={() => setWithAppointment(true)}
        >
          Viene con cita
        </button>
        <button
          type="button"
          className={withAppointment ? "" : "on"}
          aria-pressed={!withAppointment}
          onClick={() => setWithAppointment(false)}
        >
          Llegó sin cita
        </button>
      </div>
      {/* Los dos modos siguen montados: cambiar de uno a otro no borra lo capturado. */}
      <div hidden={!withAppointment}>
        <WithAppointment {...props} />
      </div>
      <div hidden={withAppointment}>
        <WalkIn {...props} />
      </div>
    </div>
  );
}

// ---------- Viene con cita ----------

function WithAppointment({ appointments, initial, now, onCreate }: ModeProps) {
  const [appointmentId, setAppointmentId] = useState(initial.appointmentId);
  const [missing, setMissing] = useState(false);
  const appointment = appointments.find((a) => a.id === appointmentId);
  const reception = useReception(appointment?.reason ?? "", now);

  if (appointments.length === 0) {
    return (
      <div className="form">
        <p className="muted">No hay citas por recibir hoy.</p>
        <FormBar>
          <CancelLink />
        </FormBar>
      </div>
    );
  }

  function pick(id: string) {
    setAppointmentId(id);
    setMissing(false);
    reception.setReason(appointments.find((a) => a.id === id)?.reason ?? "");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMissing(!appointment);
    // Se validan los dos para mostrar todos los errores a la vez.
    if (reception.validate() && appointment) onCreate();
  }

  return (
    <form className="form" noValidate onSubmit={onSubmit}>
      <div className="field">
        <label className="lbl" htmlFor="receive-appointment">
          {appointments.every((a) => a.isToday) ? "Cita de hoy" : "Cita"}
        </label>
        <select
          id="receive-appointment"
          className={missing ? "inp bad" : "inp"}
          value={appointmentId}
          aria-invalid={missing}
          aria-describedby="receive-appointment-hint"
          onChange={(e) => pick(e.target.value)}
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
        <span id="receive-appointment-hint" className={missing ? "err" : "help"}>
          {missing ? "Elige una cita." : "Los datos del cliente, vehículo y motivo se toman de la cita."}
        </span>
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

      <ReceptionFields id="appt" reception={reception} />

      <FormBar>
        <CancelLink />
        <button type="submit" className="btn btn-p">
          Crear servicio
        </button>
      </FormBar>
    </form>
  );
}

// ---------- Llegó sin cita ----------

const STEPS = ["Cliente", "Vehículo", "Motivo"];

function WalkIn({ clients, initial, now, onCreate }: ModeProps) {
  const initialClient = clients.find((c) => c.id === initial.clientId) ?? null;
  const [step, setStep] = useState(initial.vehicleId ? 3 : initialClient ? 2 : 1);
  const [client, setClient] = useState<ClientOption | null>(initialClient);
  const [q, setQ] = useState(initialClient?.name ?? "");
  const [vehicleId, setVehicleId] = useState(initial.vehicleId || onlyVehicle(initialClient));
  const [error, setError] = useState(""); // del paso actual (cliente o vehículo)
  const reception = useReception("", now);

  const vehicle = client?.vehicles.find((v) => v.id === vehicleId);
  const results = client || !q.trim() ? [] : searchClients(q, clients).slice(0, 5);

  function goTo(next: number) {
    setError("");
    setStep(next);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 1) {
      if (client) goTo(2);
      else setError("Elige un cliente.");
    } else if (step === 2) {
      if (vehicle) goTo(3);
      else setError("Elige un vehículo.");
    } else if (reception.validate()) {
      onCreate();
    }
  }

  return (
    <div className="stack gap-4">
      <ol className="steps m-0 list-none p-0" aria-label="Pasos">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={`step ${i + 1 < step ? "done" : i + 1 === step ? "now" : ""}`}
            aria-current={i + 1 === step ? "step" : undefined}
          >
            <div className="dot" />
            {label}
          </li>
        ))}
      </ol>

      <form className="form" noValidate onSubmit={onSubmit}>
        {step === 1 && (
          <>
            <label className="search block w-full flex-none">
              <Icon name="search" size={18} strokeWidth={2} />
              <input
                className={error ? "inp bad" : "inp"}
                placeholder="Buscar cliente por nombre o teléfono"
                aria-label="Buscar cliente"
                aria-invalid={Boolean(error)}
                autoComplete="off"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setClient(null);
                  setVehicleId("");
                }}
              />
            </label>
            {client && (
              <div className="inset between">
                <ClientSummary client={client} />
                <span className="tag t-green">Encontrado</span>
              </div>
            )}
            {results.length > 0 && (
              <div className="stack gap-2" aria-label="Clientes encontrados">
                {results.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="appt"
                    onClick={() => {
                      setClient(c);
                      setQ(c.name);
                      setVehicleId(onlyVehicle(c));
                      setError("");
                    }}
                  >
                    <ClientSummary client={c} />
                    <span className="faint">Elegir</span>
                  </button>
                ))}
              </div>
            )}
            {!client && q.trim() && results.length === 0 && (
              <span className="faint">Sin resultados para «{q.trim()}».</span>
            )}
            {error && <span className="err">{error}</span>}
            <div className="row">
              <span className="faint">¿No está registrado?</span>
              <Link href="/clients/new" className="btn btn-g btn-sm">
                + Registrar cliente nuevo
              </Link>
            </div>
          </>
        )}

        {step === 2 && client && (
          <>
            <span className="lbl">Vehículo de {client.name}</span>
            <div className="chips">
              {client.vehicles.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`chip min-h-12 ${v.id === vehicleId ? "on" : ""}`}
                  aria-pressed={v.id === vehicleId}
                  onClick={() => {
                    setVehicleId(v.id);
                    setError("");
                  }}
                >
                  {v.label}
                </button>
              ))}
              <Link href={`/vehicles/new?client=${client.id}`} className="chip min-h-12">
                + Registrar otro vehículo
              </Link>
            </div>
            {error && <span className="err">{error}</span>}
          </>
        )}

        {step === 3 && (
          <>
            <div className="inset">
              <div className="kv">
                <div>
                  <span>Cliente</span>
                  <b>{client?.name}</b>
                </div>
                <div>
                  <span>Vehículo</span>
                  <b>{vehicle?.label}</b>
                </div>
                <div>
                  <span>Cita relacionada</span>
                  <b className="faint font-medium">Sin cita</b>
                </div>
              </div>
            </div>
            <ReceptionFields id="walkin" reception={reception} />
          </>
        )}

        <FormBar>
          {step === 1 ? (
            <CancelLink />
          ) : (
            <button type="button" className="btn btn-g" onClick={() => goTo(step - 1)}>
              Atrás
            </button>
          )}
          <button type="submit" className="btn btn-p">
            {step === 3 ? "Crear servicio" : "Continuar"}
          </button>
        </FormBar>
      </form>
    </div>
  );
}

// Con un solo vehículo no hay nada que elegir.
function onlyVehicle(client: ClientOption | null): string {
  return client?.vehicles.length === 1 ? client.vehicles[0].id : "";
}

function ClientSummary({ client }: { client: ClientOption }) {
  const cars = client.vehicles.length;
  return (
    <div className="row min-w-0 gap-3">
      <div className="av">{client.initials}</div>
      <div className="min-w-0">
        <div className="font-semibold">{client.name}</div>
        <div className="faint num">
          {client.phoneLabel} · {cars} {cars === 1 ? "vehículo" : "vehículos"}
        </div>
      </div>
    </div>
  );
}

// ---------- Campos de recepción, comunes a los dos modos ----------

type ReceptionErrors = { reason?: string; received?: string; km?: string };

function useReception(initialReason: string, now: string) {
  const [reason, setReason] = useState(initialReason);
  const [touched, setTouched] = useState<string | null>(null); // null: sin tocar, sigue a `now`
  const [km, setKm] = useState("");
  const [errors, setErrors] = useState<ReceptionErrors>({});
  const received = touched ?? now;

  // Un error se quita en cuanto se corrige su campo.
  const change = (field: keyof ReceptionErrors, set: (value: string) => void) => (value: string) => {
    set(value);
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  function validate(): boolean {
    const next: ReceptionErrors = {};
    if (!reason.trim()) next.reason = "Escribe el motivo de ingreso.";
    if (!received) next.received = "Indica la fecha y hora.";
    if (!/^[\d,]*$/.test(km.trim())) next.km = "Escribe solo números.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  return {
    values: { reason, received, km },
    errors,
    setReason: change("reason", setReason),
    setReceived: change("received", setTouched),
    setKm: change("km", setKm),
    validate,
  };
}

function ReceptionFields({ id, reception }: { id: string; reception: ReturnType<typeof useReception> }) {
  const { values, errors, setReason, setReceived, setKm } = reception;
  const inp = (field: keyof ReceptionErrors) => ({
    id: `${id}-${field}`,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${id}-${field}-err` : undefined,
  });
  const cls = (field: keyof ReceptionErrors) => (errors[field] ? "inp bad" : "inp");
  const err = (field: keyof ReceptionErrors) =>
    errors[field] && (
      <span id={`${id}-${field}-err`} className="err">
        {errors[field]}
      </span>
    );

  return (
    <>
      <div className="field">
        <label className="lbl" htmlFor={`${id}-reason`}>
          Motivo de ingreso
        </label>
        <textarea
          {...inp("reason")}
          className={`${cls("reason")} min-h-20`}
          value={values.reason}
          onChange={(e) => setReason(e.target.value)}
        />
        {err("reason")}
      </div>
      <div className="fgrid">
        <div className="field">
          <label className="lbl" htmlFor={`${id}-received`}>
            Fecha y hora de recepción
          </label>
          <input
            {...inp("received")}
            type="datetime-local"
            className={`${cls("received")} scheme-dark`}
            value={values.received}
            onChange={(e) => setReceived(e.target.value)}
          />
          {err("received")}
        </div>
        <div className="field">
          <label className="lbl" htmlFor={`${id}-km`}>
            Kilometraje al ingresar <span className="opt">· puede esperar</span>
          </label>
          <input
            {...inp("km")}
            className={cls("km")}
            inputMode="numeric"
            placeholder="Ej. 52,100"
            value={values.km}
            onChange={(e) => setKm(e.target.value)}
          />
          {err("km")}
        </div>
      </div>
      <div className="alert a-info">
        <Icon name="info" />
        <div>El diagnóstico y el presupuesto se agregan después, desde el detalle del servicio.</div>
      </div>
    </>
  );
}

function FormBar({ children }: { children: ReactNode }) {
  return <div className="formbar">{children}</div>;
}

function CancelLink() {
  return (
    <Link href="/services" className="btn btn-g">
      Cancelar
    </Link>
  );
}
