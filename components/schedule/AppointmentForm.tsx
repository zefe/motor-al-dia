"use client";
// Nueva cita (Agenda.dc.html, vista «Nueva cita»): cinco pasos sobre los datos ficticios. Guardar es simulado.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { searchClients } from "@/lib/mock/clients";
import type { Slot } from "@/lib/mock/schedule";

export type ClientOption = {
  id: string;
  name: string;
  initials: string;
  phone: string; // 10 dígitos, para buscar
  phoneLabel: string;
  vehicles: { id: string; label: string }[]; // «Nissan Versa 2018 · JKL-482-B»
};

export type DateOption = { date: string; weekday: string; day: number; label: string }; // label: «Mié 9 dic»

type AppointmentFormProps = {
  clients: ClientOption[];
  dates: DateOption[];
  slots: Record<string, Slot[]>; // por fecha de `dates`
  initial: { clientId: string; vehicleId: string; reason: string; date: string; time: string };
  cancelHref: string;
};

type Field = "client" | "vehicle" | "reason" | "slot";
type Errors = Partial<Record<Field, string>>;

const places = (n: number) => (n === 1 ? "1 lugar" : `${n} lugares`);

export function AppointmentForm({ clients, dates, slots, initial, cancelHref }: AppointmentFormProps) {
  const router = useRouter();
  const initialClient = clients.find((c) => c.id === initial.clientId) ?? null;
  const [client, setClient] = useState<ClientOption | null>(initialClient);
  const [q, setQ] = useState(initialClient?.name ?? "");
  const [vehicleId, setVehicleId] = useState(initial.vehicleId);
  const [reason, setReason] = useState(initial.reason);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [errors, setErrors] = useState<Errors>({});

  const results = client || !q.trim() ? [] : searchClients(q, clients).slice(0, 5);
  const daySlots = date ? (slots[date] ?? []) : [];
  const dateLabel = dates.find((d) => d.date === date)?.label;

  // Un error se quita en cuanto se corrige su campo.
  const clear = (...fields: Field[]) =>
    setErrors((prev) => {
      const next = { ...prev };
      for (const f of fields) delete next[f];
      return next;
    });

  function pickClient(c: ClientOption) {
    clear("client", ...(c.vehicles.length === 1 ? (["vehicle"] as const) : []));
    setClient(c);
    setQ(c.name);
    setVehicleId(c.vehicles.length === 1 ? c.vehicles[0].id : "");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Errors = {};
    if (!client) next.client = "Elige un cliente.";
    if (!vehicleId) next.vehicle = "Elige un vehículo.";
    if (!reason.trim()) next.reason = "Escribe el motivo de la visita.";
    if (!date || !time) next.slot = "Elige un horario.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    router.push(`/schedule?date=${date}&saved=1`);
  }

  const err = (field: Field) => errors[field] && <span className="err">{errors[field]}</span>;

  return (
    <div className="card w-full max-w-[820px]">
      <form className="form" noValidate onSubmit={onSubmit}>
        <div className="field">
          <label className="lbl" htmlFor="appt-client">
            1 · Cliente
          </label>
          <label className="search block w-full flex-none">
            <Icon name="search" size={18} strokeWidth={2} />
            <input
              id="appt-client"
              className={errors.client ? "inp bad" : "inp"}
              placeholder="Buscar por nombre o teléfono"
              autoComplete="off"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                if (client) {
                  setClient(null);
                  setVehicleId("");
                }
              }}
            />
          </label>
          {client && (
            <div className="inset between">
              <div className="row gap-3">
                <div className="av">{client.initials}</div>
                <div>
                  <div className="font-semibold">{client.name}</div>
                  <div className="faint num">{client.phoneLabel}</div>
                </div>
              </div>
              <span className="tag t-green">Seleccionado</span>
            </div>
          )}
          {results.length > 0 && (
            <div className="stack gap-2" role="list" aria-label="Clientes encontrados">
              {results.map((c) => (
                <button key={c.id} type="button" className="appt" role="listitem" onClick={() => pickClient(c)}>
                  <div className="row min-w-0 gap-3">
                    <div className="av">{c.initials}</div>
                    <div className="min-w-0">
                      <div className="font-semibold">{c.name}</div>
                      <div className="faint num">{c.phoneLabel}</div>
                    </div>
                  </div>
                  <span className="faint">Elegir</span>
                </button>
              ))}
            </div>
          )}
          {!client && q.trim() && results.length === 0 && (
            <span className="faint">Sin resultados para «{q.trim()}».</span>
          )}
          {err("client")}
          <Link href="/clients/new" className="btn btn-g btn-sm self-start">
            + Registrar cliente nuevo
          </Link>
        </div>

        <div className="field">
          <span className="lbl">2 · Vehículo</span>
          {client ? (
            <div className="chips">
              {client.vehicles.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={v.id === vehicleId ? "chip on min-h-11" : "chip min-h-11"}
                  aria-pressed={v.id === vehicleId}
                  onClick={() => {
                    setVehicleId(v.id);
                    clear("vehicle");
                  }}
                >
                  {v.label}
                </button>
              ))}
              <Link href={`/vehicles/new?client=${client.id}`} className="chip min-h-11">
                + Registrar vehículo
              </Link>
            </div>
          ) : (
            <span className="faint">Elige primero un cliente.</span>
          )}
          {err("vehicle")}
        </div>

        <div className="field">
          <label className="lbl" htmlFor="mot">
            3 · Motivo de la visita
          </label>
          <textarea
            id="mot"
            className={errors.reason ? "inp bad min-h-20" : "inp min-h-20"}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              clear("reason");
            }}
          />
          {err("reason")}
        </div>

        <div className="field">
          <span className="lbl">4 · Fecha</span>
          <div className="chips">
            {dates.map((d) => (
              <button
                key={d.date}
                type="button"
                className={`chip flex min-h-[52px] flex-col justify-center px-4 leading-[1.2] ${d.date === date ? "on" : ""}`}
                aria-pressed={d.date === date}
                onClick={() => {
                  setDate(d.date);
                  // Conservar el horario solo si en la nueva fecha sigue teniendo lugar.
                  if (!(slots[d.date] ?? []).some((s) => s.time === time && s.free > 0)) setTime("");
                }}
              >
                <span className="text-xs">{d.weekday}</span>
                <b>{d.day}</b>
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="lbl">5 · Horario disponible{dateLabel && ` · ${dateLabel}`}</span>
          {date ? (
            <div className="slots">
              {daySlots.map((s) => {
                const full = s.free === 0;
                return (
                  <button
                    key={s.time}
                    type="button"
                    className={full ? "slot full" : s.time === time ? "slot on" : "slot"}
                    disabled={full}
                    aria-pressed={s.time === time}
                    aria-label={`${s.time}, ${full ? "sin espacios" : places(s.free)}`}
                    onClick={() => {
                      setTime(s.time);
                      clear("slot");
                    }}
                  >
                    {s.time}
                    <small>{full ? "Sin espacios" : places(s.free)}</small>
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="faint">Elige primero una fecha.</span>
          )}
          {err("slot")}
        </div>

        <div className="formbar">
          <Link href={cancelHref} className="btn btn-g">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-p">
            Guardar cita
          </button>
        </div>
      </form>
    </div>
  );
}
