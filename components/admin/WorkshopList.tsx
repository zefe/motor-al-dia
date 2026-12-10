"use client";
// Talleres registrados, con búsqueda y filtros en estado local (Admin.dc.html, «Talleres»).
import Link from "next/link";
import { useState } from "react";
import { WorkshopAccessModal } from "@/components/admin/WorkshopAccessModal";
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { formatPhone } from "@/lib/format";
import { fold } from "@/lib/mock/clients";
import type { Workshop, WorkshopStatus } from "@/lib/mock/workshops";

export const WORKSHOP_STATUS: Record<WorkshopStatus, { label: string; tone: string }> = {
  active: { label: "Activo", tone: "t-green" },
  inactive: { label: "Inactivo", tone: "t-gray" },
  pending: { label: "Pendiente de confirmación", tone: "t-amber" },
};

const FILTERS: { label: string; status: WorkshopStatus | null }[] = [
  { label: "Todos", status: null },
  { label: "Activos", status: "active" },
  { label: "Inactivos", status: "inactive" },
  { label: "Pendientes", status: "pending" },
];

// Anchos fijos para que las columnas coincidan entre filas aunque cambien los botones.
const CONTACT_COL = "flex-[1.6_1_170px]";
const STATUS_COL = "flex-[0_0_206px]";
const ACTIONS_COL = "flex-wrap justify-end @min-[1000px]:w-[226px]";

export function WorkshopList() {
  const { state } = useSimulation();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<WorkshopStatus | null>(null);
  const [changing, setChanging] = useState<Workshop | null>(null);

  const query = fold(q.trim());
  const visible = state.workshops.filter(
    (w) => (!filter || w.status === filter) && fold(`${w.name} ${w.city} ${w.owner}`).includes(query),
  );

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <h1>Talleres</h1>
          <span className="muted">{summary(state.workshops)}</span>
        </div>
        <div className="actions">
          <Link href="/admin/workshops/new" className="btn btn-p">
            <Icon name="plus" size={18} strokeWidth={2.2} />
            Registrar taller
          </Link>
        </div>
      </div>
      <Alert variant="info" icon="padlock" title="Solo el administrador de la plataforma">
        Únicamente Motor al Día puede registrar talleres y activar o desactivar el acceso de sus dueños.
      </Alert>

      <div className="row gap-3">
        <label className="search">
          <Icon name="search" size={18} strokeWidth={2} />
          <input
            className="inp"
            type="search"
            placeholder="Buscar taller, dueño o ciudad"
            aria-label="Buscar taller"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <div className="chips" role="group" aria-label="Filtrar por estado">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              className={f.status === filter ? "chip on" : "chip"}
              aria-pressed={f.status === filter}
              onClick={() => setFilter(f.status)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card flat">
        <div className="list">
          {/* Más angosto, las filas ocupan dos renglones y el encabezado ya no coincide. */}
          <div className="lrow lh @max-[1000px]:hidden" aria-hidden="true">
            <div className="c-main">Taller</div>
            <div className="c">Dueño</div>
            <div className={`c ${CONTACT_COL}`}>Contacto</div>
            <div className={STATUS_COL}>Estado</div>
            <div className={`c-end ${ACTIONS_COL}`} />
          </div>
          {visible.map((w) => (
            <div key={w.id} className="lrow cursor-default">
              <div className="c-main">
                <span className="t1 wrap-anywhere">{w.name}</span>
                <span className="t2">
                  {w.city && `${w.city} · `}desde {w.since}
                </span>
              </div>
              <div className="c">{w.owner}</div>
              <div className={`c small ${CONTACT_COL}`}>
                <div className="wrap-anywhere">{w.email}</div>
                {w.phone && <div className="faint num">{formatPhone(w.phone)}</div>}
              </div>
              <div className={STATUS_COL}>
                <span className={`tag ${WORKSHOP_STATUS[w.status].tone}`}>{WORKSHOP_STATUS[w.status].label}</span>
                {w.status === "pending" && <div className="faint mt-1">{w.sentNote}</div>}
              </div>
              <div className={`c-end ${ACTIONS_COL}`}>
                <WorkshopActions workshop={w} onChangeAccess={() => setChanging(w)} />
              </div>
            </div>
          ))}
          {visible.length === 0 && (
            <div className="empty">
              <h3 className="text-tx">Sin resultados</h3>
              <p>Prueba con otro nombre o quita el filtro.</p>
            </div>
          )}
        </div>
      </div>

      <WorkshopAccessModal workshop={changing} onClose={() => setChanging(null)} />
      <SimulationToast />
    </div>
  );
}

function WorkshopActions({ workshop, onChangeAccess }: { workshop: Workshop; onChangeAccess: () => void }) {
  const { dispatch } = useSimulation();
  const { id, name, status } = workshop;
  return (
    <>
      <Link href={`/admin/workshops/${id}/edit`} className="btn btn-s btn-sm" aria-label={`Editar ${name}`}>
        Editar
      </Link>
      {status === "active" && (
        <button type="button" className="btn btn-d btn-sm" aria-label={`Desactivar ${name}`} onClick={onChangeAccess}>
          Desactivar
        </button>
      )}
      {status === "inactive" && (
        <button type="button" className="btn btn-ok btn-sm" aria-label={`Activar ${name}`} onClick={onChangeAccess}>
          Activar
        </button>
      )}
      {status === "pending" && (
        <button
          type="button"
          className="btn btn-g btn-sm"
          aria-label={`Reenviar correo a ${name}`}
          onClick={() => dispatch({ type: "resendConfirmation", id })}
        >
          Reenviar correo
        </button>
      )}
    </>
  );
}

// «6 registrados · 4 activos · 1 inactivo · 1 pendiente de confirmar»
function summary(workshops: Workshop[]): string {
  const count = (status: WorkshopStatus) => workshops.filter((w) => w.status === status).length;
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  return [
    plural(workshops.length, "registrado"),
    plural(count("active"), "activo"),
    plural(count("inactive"), "inactivo"),
    `${plural(count("pending"), "pendiente")} de confirmar`,
  ].join(" · ");
}
