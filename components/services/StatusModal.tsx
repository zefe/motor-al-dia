// Modal «Cambiar estado» (ServicioDetalle.dc.html).
import { Modal } from "@/components/ui/Modal";
import { StatusTag } from "@/components/ui/StatusTag";
import type { ServiceStatus } from "@/lib/mock/services";

const HINTS: Record<ServiceStatus, string> = {
  Recibido: "El vehículo ingresó al taller",
  "En diagnóstico": "Revisando el vehículo",
  "Esperando autorización": "Presupuesto enviado al cliente",
  Autorizado: "El cliente aceptó el presupuesto",
  "En reparación": "Trabajo en curso",
  "Listo para entrega": "Avisar al cliente",
  Entregado: "Registrar la entrega",
  "No autorizado": "El cliente no aceptó",
  Cancelado: "Se detiene el servicio",
};

const ALL = Object.keys(HINTS) as ServiceStatus[];
const MECHANIC: ServiceStatus[] = ["En diagnóstico", "En reparación", "Listo para entrega"];

type StatusModalProps = {
  open: boolean;
  onClose: () => void;
  current: ServiceStatus;
  canOffice: boolean;
  onPick: (status: ServiceStatus) => void;
};

export function StatusModal({ open, onClose, current, canOffice, onPick }: StatusModalProps) {
  return (
    <Modal open={open} onClose={onClose} label="Cambiar estado">
      <h2>Cambiar estado del servicio</h2>
      <p className="muted">El cambio queda registrado en el historial con tu nombre y la hora.</p>
      <div className="stack gap-2">
        {(canOffice ? ALL : MECHANIC).map((status) => (
          <button
            key={status}
            type="button"
            className={`appt min-h-12 ${status === current ? "border-or" : ""}`}
            aria-current={status === current || undefined}
            onClick={() => onPick(status)}
          >
            <StatusTag status={status} />
            <span className="faint">{HINTS[status]}</span>
          </button>
        ))}
      </div>
      <div className="actions justify-end">
        <button type="button" className="btn btn-g" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </Modal>
  );
}
