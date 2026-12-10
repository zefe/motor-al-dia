"use client";
// Lista de servicios con búsqueda y filtros en estado local (Servicios.dc.html, vista «Lista»).
import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { StatusTag } from "@/components/ui/StatusTag";
import { addDays, weekdayOf } from "@/lib/date";
import { fold } from "@/lib/mock/clients";
import type { ServiceStatus } from "@/lib/mock/services";

export type ServiceRow = {
  id: string;
  folio: string;
  car: string;
  plates: string;
  client: string;
  search: string; // vehículo, placas y nombre completo del cliente
  date: string; // ISO, para filtrar
  dateLabel: string; // «Hoy» · «23 nov»
  reason: string;
  status: ServiceStatus;
  balance: { label: string; due: boolean } | null; // null: el rol no ve saldos
};

type Period = "30d" | "today" | "week" | "month" | "all";

// `from`: primer día del periodo, o null si no tiene inicio.
const PERIODS: Record<Period, { label: string; count: string; from: (today: string) => string | null }> = {
  "30d": { label: "Últimos 30 días", count: "en los últimos 30 días", from: (t) => addDays(t, -30) },
  today: { label: "Hoy", count: "hoy", from: (t) => t },
  week: { label: "Esta semana", count: "esta semana", from: (t) => addDays(t, -((weekdayOf(t) + 6) % 7)) },
  month: { label: "Este mes", count: "este mes", from: (t) => `${t.slice(0, 7)}-01` },
  all: { label: "Todo", count: "en total", from: () => null },
};

const STATUSES: ServiceStatus[] = [
  "Recibido",
  "En diagnóstico",
  "Esperando autorización",
  "Autorizado",
  "En reparación",
  "Listo para entrega",
  "Entregado",
  "No autorizado",
  "Cancelado",
];
const FILTERS: ("Todos" | ServiceStatus)[] = ["Todos", ...STATUSES];

type Props = { rows: ServiceRow[]; today: string; canOperate: boolean; saved: boolean };

export function ServiceList({ rows, today, canOperate, saved }: Props) {
  const [q, setQ] = useState("");
  const [period, setPeriod] = useState<Period>("30d");
  const [status, setStatus] = useState<(typeof FILTERS)[number]>("Todos");

  const { count, from } = PERIODS[period];
  const start = from(today);
  // El texto bajo el título cuenta el periodo, sin importar la búsqueda ni el estado.
  const inPeriod = rows.filter((r) => start === null || r.date >= start);
  const text = fold(q.trim());
  const visible = inPeriod.filter(
    (r) => (status === "Todos" || r.status === status) && fold(r.search).includes(text),
  );

  function clear() {
    setQ("");
    setStatus("Todos");
    setPeriod("all");
  }

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <h1>Servicios</h1>
          <span className="muted">
            {inPeriod.length} {inPeriod.length === 1 ? "servicio" : "servicios"} {count}
          </span>
        </div>
        {canOperate && (
          <div className="actions">
            <Link href="/services/new" className="btn btn-p">
              <Icon name="plus" size={18} strokeWidth={2.2} />
              Nuevo servicio
            </Link>
          </div>
        )}
      </div>

      {saved && (
        <Alert variant="ok" title="Servicio creado (simulación)">
          En esta versión no se guarda información real.
        </Alert>
      )}

      <div className="row gap-3">
        <label className="search">
          <Icon name="search" size={18} strokeWidth={2} />
          <input
            className="inp"
            type="search"
            placeholder="Buscar por cliente, placa o vehículo"
            aria-label="Buscar servicio"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <select
          className="inp w-auto flex-[0_1_200px]"
          aria-label="Filtrar por fecha"
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
        >
          {Object.entries(PERIODS).map(([key, p]) => (
            <option key={key} value={key}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div
        className="chips flex-nowrap overflow-x-auto pb-1 [scrollbar-width:none]"
        role="group"
        aria-label="Filtrar por estado"
      >
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className={`chip shrink-0 whitespace-nowrap ${status === f ? "on" : ""}`}
            aria-pressed={status === f}
            onClick={() => setStatus(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="card flat">
        {visible.length === 0 ? (
          <div className="empty">
            <div className="ico">
              <Icon name="search" size={26} />
            </div>
            <h3 className="text-tx">No hay servicios con estos filtros</h3>
            <p>Prueba con otro estado o borra la búsqueda.</p>
            <button type="button" className="btn btn-s" onClick={clear}>
              Quitar filtros
            </button>
          </div>
        ) : (
          <div className="list">
            <div className="lrow lh hide-sm" aria-hidden="true">
              <div className="c-s basis-[70px]">Folio</div>
              <div className="c-main">Vehículo y cliente</div>
              <div className="c">Motivo</div>
              <div className="c">Estado</div>
              {canOperate && <div className="c-s text-right">Saldo</div>}
            </div>
            {visible.map((r) => (
              <Link key={r.id} href={`/services/${r.id}`} className="lrow">
                <div className="c-s faint num basis-[70px]">{r.folio}</div>
                <div className="c-main">
                  <span className="t1">
                    {r.car} <span className="faint font-medium">· {r.plates}</span>
                  </span>
                  <span className="t2">
                    {r.client} · {r.dateLabel}
                  </span>
                </div>
                <div className="c muted small @max-[760px]:basis-full">{r.reason}</div>
                <div className="c @max-[760px]:basis-auto">
                  <StatusTag status={r.status} />
                </div>
                {r.balance && (
                  <div className={`c-s num text-right ${r.balance.due ? "text-rd" : "text-tx2"}`}>
                    {r.balance.label}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
