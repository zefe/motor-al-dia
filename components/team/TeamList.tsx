"use client";
// Lista del equipo y qué puede hacer cada rol (Equipo.dc.html, vista «Lista»).
import Link from "next/link";
import { useState } from "react";
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { initialsOf } from "@/lib/format";
import type { TeamMember, TeamStatus } from "@/lib/mock/team";

const STATUS: Record<TeamStatus, { label: string; tone: string }> = {
  owner: { label: "Activo", tone: "t-green" },
  active: { label: "Activo", tone: "t-green" },
  invited: { label: "Invitación enviada", tone: "t-amber" },
  inactive: { label: "Inactivo", tone: "t-gray" },
};

const ROLES = [
  {
    name: "Recepcionista",
    can: "Clientes, vehículos, citas, servicios, presupuestos y pagos. No administra usuarios.",
  },
  {
    name: "Mecánico",
    can: "Ve todos los servicios, actualiza estados y agrega notas y fotos. No modifica presupuestos ni registra pagos.",
  },
];

// Anchos fijos para que las columnas coincidan entre filas aunque cambien los botones.
const STATUS_COL = "flex-[0_0_160px]";
const ACTIONS_COL = "justify-end @min-[1000px]:w-[290px]";

export function TeamList() {
  const { state, dispatch } = useSimulation();
  const [leaving, setLeaving] = useState<TeamMember | null>(null);

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <h1>Equipo del taller</h1>
          <span className="muted">
            Solo el dueño puede agregar, editar o desactivar a recepcionistas y mecánicos. La cuenta del dueño la
            administra Motor al Día.
          </span>
        </div>
        <div className="actions">
          <Link href="/team/new" className="btn btn-p">
            <Icon name="plus" size={18} strokeWidth={2.2} />
            Agregar usuario
          </Link>
        </div>
      </div>

      <div className="card flat">
        <div className="list">
          <div className="lrow lh hide-sm" aria-hidden="true">
            <div className="c-main">Nombre</div>
            <div className="c">Rol</div>
            <div className={STATUS_COL}>Estado</div>
            <div className={`c-end ${ACTIONS_COL}`} />
          </div>
          {state.team.map((m) => (
            <div key={m.id} className="lrow cursor-default">
              <div className="c-main flex-row items-center gap-3">
                <div className="av">{initialsOf(m.name)}</div>
                <div className="min-w-0">
                  <div className="t1">{m.name}</div>
                  <div className="t2 wrap-anywhere">{m.email}</div>
                </div>
              </div>
              <div className="c">{m.role}</div>
              <div className={STATUS_COL}>
                <span className={`tag ${STATUS[m.status].tone}`}>{STATUS[m.status].label}</span>
              </div>
              <div className={`c-end ${ACTIONS_COL}`}>
                <MemberActions member={m} onDeactivate={() => setLeaving(m)} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Qué puede hacer cada rol</h3>
        <div className="grid-auto">
          {ROLES.map((r) => (
            <div key={r.name} className="inset stack gap-1.5">
              <b>{r.name}</b>
              <span className="muted small">{r.can}</span>
            </div>
          ))}
        </div>
      </div>

      <Modal open={leaving !== null} onClose={() => setLeaving(null)} label="Desactivar usuario">
        <h2>¿Desactivar a {leaving?.name}?</h2>
        <p className="muted">
          Ya no podrá iniciar sesión. Su historial de notas, fotos y cambios se conserva. Puedes reactivarlo cuando
          quieras.
        </p>
        <div className="actions justify-end">
          <button type="button" className="btn btn-g" onClick={() => setLeaving(null)}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-d"
            onClick={() => {
              if (leaving) dispatch({ type: "deactivateMember", id: leaving.id });
              setLeaving(null);
            }}
          >
            Sí, desactivar
          </button>
        </div>
      </Modal>
      <SimulationToast />
    </div>
  );
}

function MemberActions({ member, onDeactivate }: { member: TeamMember; onDeactivate: () => void }) {
  const { dispatch } = useSimulation();
  const { id, name, status } = member;
  if (status === "owner") return <span className="faint">La administra Motor al Día</span>;

  return (
    <>
      <Link href={`/team/${id}/edit`} className="btn btn-s btn-sm" aria-label={`Editar a ${name}`}>
        Editar
      </Link>
      {status === "invited" && (
        <button
          type="button"
          className="btn btn-g btn-sm"
          aria-label={`Reenviar invitación a ${name}`}
          onClick={() => dispatch({ type: "resendInvitation", id })}
        >
          Reenviar
        </button>
      )}
      {status === "inactive" ? (
        <button
          type="button"
          className="btn btn-g btn-sm"
          aria-label={`Reactivar a ${name}`}
          onClick={() => dispatch({ type: "reactivateMember", id })}
        >
          Reactivar
        </button>
      ) : (
        <button type="button" className="btn btn-d btn-sm" aria-label={`Desactivar a ${name}`} onClick={onDeactivate}>
          Desactivar
        </button>
      )}
    </>
  );
}
