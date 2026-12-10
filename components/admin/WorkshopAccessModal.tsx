"use client";
// Confirmación para activar o desactivar el acceso de un taller (Admin.dc.html).
// Un taller activo se desactiva; uno inactivo se activa.
import { useState } from "react";
import { useSimulation } from "@/components/simulation/SimulationProvider";
import { Modal } from "@/components/ui/Modal";
import { initialsOf } from "@/lib/format";
import type { Workshop } from "@/lib/mock/workshops";

type WorkshopAccessModalProps = {
  workshop: Workshop | null; // null: cerrado
  onClose: () => void;
};

const titleOf = (w: Workshop) => `¿${w.status === "active" ? "Desactivar" : "Activar"} ${w.name}?`;

export function WorkshopAccessModal({ workshop, onClose }: WorkshopAccessModalProps) {
  return (
    <Modal open={workshop !== null} onClose={onClose} label={workshop ? titleOf(workshop) : ""}>
      {workshop && <Content workshop={workshop} onClose={onClose} />}
    </Modal>
  );
}

// Aparte, para que la casilla y el motivo empiecen de nuevo en cada apertura.
function Content({ workshop, onClose }: { workshop: Workshop; onClose: () => void }) {
  const { dispatch } = useSimulation();
  const [notify, setNotify] = useState(true);
  const off = workshop.status === "active";

  return (
    <>
      <h2>{titleOf(workshop)}</h2>
      <div className="inset row gap-3">
        <div className="av">{initialsOf(workshop.owner)}</div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{workshop.owner}</div>
          <div className="faint">{workshop.name}</div>
        </div>
      </div>
      <p className="muted">
        {off
          ? "El dueño y el personal del taller no podrán iniciar sesión. La información del taller se conserva y puedes reactivarlo cuando quieras."
          : "El dueño y su personal podrán volver a iniciar sesión con sus correos y contraseñas."}
      </p>
      {off && (
        <div className="field">
          <label className="lbl" htmlFor="om">
            Motivo <span className="opt">· opcional, solo lo ve Motor al Día</span>
          </label>
          {/* Sin estado: el motivo no se guarda. */}
          <input id="om" className="inp" placeholder="Ej. Suscripción vencida" autoComplete="off" />
        </div>
      )}
      <label className="check">
        <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
        <span>Avisar al dueño por correo</span>
      </label>
      <div className="actions justify-end">
        <button type="button" className="btn btn-g" onClick={onClose}>
          Cancelar
        </button>
        <button
          type="button"
          className={off ? "btn btn-d" : "btn btn-ok"}
          onClick={() => {
            dispatch({ type: "setWorkshopAccess", id: workshop.id, active: !off, notify });
            onClose();
          }}
        >
          {off ? "Sí, desactivar" : "Sí, activar"}
        </button>
      </div>
    </>
  );
}
