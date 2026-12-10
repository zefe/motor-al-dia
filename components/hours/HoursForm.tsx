"use client";
// Horarios y capacidad (Horarios.dc.html). Guardar es simulado: la agenda no cambia.
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { DayPreview } from "@/components/hours/DayPreview";
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";
import { Alert } from "@/components/ui/Alert";
import { useVisit } from "@/components/ui/useVisit";
import { isOutside, slotsOf, TIMEZONES, type Range, type WorkshopHours } from "@/lib/mock/hours";

const DAYS = [
  { short: "L", name: "Lunes" },
  { short: "M", name: "Martes" },
  { short: "M", name: "Miércoles" },
  { short: "J", name: "Jueves" },
  { short: "V", name: "Viernes" },
  { short: "S", name: "Sábado" },
  { short: "D", name: "Domingo" },
];
const SATURDAY = 5;

// 06:00 a 22:00, cada hora.
const TIMES = Array.from({ length: 17 }, (_, i) => `${String(i + 6).padStart(2, "0")}:00`);

const DURATIONS: { value: WorkshopHours["duration"]; label: string }[] = [
  { value: 30, label: "30 minutos" },
  { value: 60, label: "1 hora" },
  { value: 90, label: "1 hora 30 min" },
  { value: 120, label: "2 horas" },
];

// La capacidad se edita como texto, para poder borrarla y marcar el error.
type Draft = Omit<WorkshopHours, "capacity"> & { capacity: string };

const toDraft = (hours: WorkshopHours): Draft => ({ ...hours, capacity: String(hours.capacity) });

// Cita «Programada» de hoy en adelante.
export type ScheduledRow = {
  id: string;
  date: string; // ISO
  time: string; // "10:00"
  dayLabel: string; // «Mié 9 dic»
  client: string;
  vehicle: string; // «Chevrolet Spark»
};

export function HoursForm({ scheduled }: { scheduled: ScheduledRow[] }) {
  // Al salir de la ruta se descarta lo que no se guardó.
  const visit = useVisit();
  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <h1>Horarios y capacidad</h1>
          <span className="muted">
            Define cuándo atiendes y cuántos vehículos recibes por horario. La agenda usa estos datos.
          </span>
        </div>
      </div>
      <Fields key={visit} scheduled={scheduled} />
      <SimulationToast />
    </div>
  );
}

function Fields({ scheduled }: { scheduled: ScheduledRow[] }) {
  const { state, dispatch } = useSimulation();
  const [draft, setDraft] = useState(() => toDraft(state.hours));
  const [editingSaturday, setEditingSaturday] = useState(false);
  const set = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));

  const saturdayOn = draft.days[SATURDAY];
  const capacity = /^\d+$/.test(draft.capacity) ? Number(draft.capacity) : NaN;
  const errors = {
    days: draft.days.some(Boolean) ? "" : "Elige al menos un día de atención.",
    weekday: rangeError(draft.weekday, draft.duration),
    saturday: saturdayOn ? rangeError(draft.saturday, draft.duration) : "",
    capacity: capacity >= 1 && capacity <= 10 ? "" : "Escribe un número entre 1 y 10.",
  };
  const valid = !Object.values(errors).some(Boolean);
  // Con algún dato incorrecto todavía no hay un horario nuevo con qué comparar.
  const outside = valid ? scheduled.filter((a) => isOutside(a, { ...draft, capacity })) : [];
  const saturdayOpen = editingSaturday || errors.saturday !== "";

  function setSaturday(changes: Partial<Range>) {
    setEditingSaturday(true); // que no se cierre sola al corregir un error
    set({ saturday: { ...draft.saturday, ...changes } });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!valid) return;
    const hours = { ...draft, capacity };
    dispatch({ type: "saveHours", hours });
    setDraft(toDraft(hours));
    setEditingSaturday(false);
  }

  function discard() {
    setDraft(toDraft(state.hours));
    setEditingSaturday(false);
  }

  return (
    <div className="two">
      <div className="card">
        <form className="form" noValidate onSubmit={onSubmit}>
          <div className="field">
            <span className="lbl">Días de atención</span>
            <div className="chips" role="group" aria-label="Días de atención">
              {DAYS.map((day, i) => (
                <button
                  key={day.name}
                  type="button"
                  className={`chip min-h-11 min-w-[52px] ${draft.days[i] ? "on" : ""}`}
                  aria-label={day.name}
                  aria-pressed={draft.days[i]}
                  onClick={() => set({ days: draft.days.map((on, j) => (j === i ? !on : on)) })}
                >
                  {day.short}
                </button>
              ))}
            </div>
            {errors.days && (
              <span className="err" role="alert">
                {errors.days}
              </span>
            )}
          </div>

          <div className="fgrid">
            <TimeSelect
              id="ho"
              label="Hora de apertura"
              value={draft.weekday.open}
              bad={errors.weekday !== ""}
              onChange={(open) => set({ weekday: { ...draft.weekday, open } })}
            />
            <TimeSelect
              id="hc"
              label="Hora de cierre"
              value={draft.weekday.close}
              bad={errors.weekday !== ""}
              error={errors.weekday}
              onChange={(close) => set({ weekday: { ...draft.weekday, close } })}
            />

            <div className="field full">
              <span className="lbl">Sábado</span>
              <div className="inset small">
                {!saturdayOn ? (
                  "Cerrado"
                ) : (
                  <>
                    <div className="row">
                      <span>
                        Horario especial: {draft.saturday.open} a {draft.saturday.close}
                      </span>
                      <button
                        type="button"
                        className="btn btn-g btn-sm"
                        aria-expanded={saturdayOpen}
                        disabled={errors.saturday !== ""}
                        onClick={() => setEditingSaturday(!saturdayOpen)}
                      >
                        {saturdayOpen ? "Listo" : "Cambiar"}
                      </button>
                    </div>
                    {saturdayOpen && (
                      <div className="fgrid mt-3">
                        <TimeSelect
                          id="so"
                          label="Apertura del sábado"
                          value={draft.saturday.open}
                          bad={errors.saturday !== ""}
                          onChange={(open) => setSaturday({ open })}
                        />
                        <TimeSelect
                          id="sc"
                          label="Cierre del sábado"
                          value={draft.saturday.close}
                          bad={errors.saturday !== ""}
                          error={errors.saturday}
                          onChange={(close) => setSaturday({ close })}
                        />
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="field">
              <label className="lbl" htmlFor="du">
                Duración estimada de cada cita
              </label>
              <select
                id="du"
                className="inp"
                value={draft.duration}
                onChange={(e) => set({ duration: Number(e.target.value) as WorkshopHours["duration"] })}
              >
                {DURATIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="lbl" htmlFor="ca">
                Vehículos por horario
              </label>
              <input
                id="ca"
                className={`inp num ${errors.capacity ? "bad" : ""}`}
                type="number"
                inputMode="numeric"
                min={1}
                max={10}
                step={1}
                value={draft.capacity}
                aria-invalid={errors.capacity !== ""}
                aria-describedby="ca-msg"
                onChange={(e) => set({ capacity: e.target.value })}
              />
              <span id="ca-msg" className={errors.capacity ? "err" : "help"}>
                {errors.capacity || "Cuántos vehículos puedes recibir al mismo tiempo."}
              </span>
            </div>

            <div className="field full">
              <label className="lbl" htmlFor="tz">
                Zona horaria
              </label>
              <select
                id="tz"
                className="inp"
                value={draft.timezone}
                onChange={(e) => set({ timezone: e.target.value })}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz}>{tz}</option>
                ))}
              </select>
            </div>
          </div>

          {outside.length > 0 && <OutsideAlert rows={outside} />}

          {/* En celular no se pega abajo: la barra inferior la taparía. */}
          <div className="formbar @max-[900px]:static">
            <button type="button" className="btn btn-g" onClick={discard}>
              Descartar cambios
            </button>
            <button type="submit" className="btn btn-p" disabled={!valid}>
              {outside.length > 0 ? "Guardar y revisar citas" : "Guardar horarios"}
            </button>
          </div>
        </form>
      </div>

      <DayPreview slots={slotsOf(draft.weekday, draft.duration)} capacity={capacity} valid={valid} />
    </div>
  );
}

function OutsideAlert({ rows }: { rows: ScheduledRow[] }) {
  return (
    <Alert variant="warn" title="Hay citas que quedan fuera del nuevo horario">
      Si guardas, estas citas se conservan pero tendrás que reprogramarlas:
      <div className="stack mt-2.5 gap-1.5">
        {rows.map((a) => (
          <Link
            key={a.id}
            href={`/schedule/${a.id}`}
            className="inset between bg-black/25 text-inherit hover:bg-black/40 hover:text-inherit"
          >
            <span>
              {a.dayLabel} · {a.time} · {a.client}
            </span>
            <span className="faint">{a.vehicle}</span>
          </Link>
        ))}
      </div>
    </Alert>
  );
}

type TimeSelectProps = {
  id: string;
  label: string;
  value: string;
  bad: boolean; // apertura y cierre se marcan juntos; el mensaje va solo en el cierre
  error?: string;
  onChange: (time: string) => void;
};

function TimeSelect({ id, label, value, bad, error, onChange }: TimeSelectProps) {
  return (
    <div className="field">
      <label className="lbl" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className={bad ? "inp bad" : "inp"}
        value={value}
        aria-invalid={bad}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => onChange(e.target.value)}
      >
        {TIMES.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      {error && (
        <span id={`${id}-err`} className="err">
          {error}
        </span>
      )}
    </div>
  );
}

// Las horas "HH:00" se comparan bien como texto.
function rangeError({ open, close }: Range, duration: number): string {
  if (close <= open) return "La hora de cierre debe ser después de la apertura.";
  return slotsOf({ open, close }, duration).length === 0 ? "En este horario no cabe ninguna cita." : "";
}
