"use client";
// Modal «Registrar entrega» (Comunicacion.dc.html). Avisa el saldo, pero no impide entregar.
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import { formatMoneyCents } from "@/lib/format";
import type { Stamp } from "@/lib/mock/services";

type DeliveryFormProps = {
  onClose: () => void;
  balance: number;
  clientName: string;
  now: () => Stamp;
  onSave: (receivedBy: string, deliveredAt: Stamp) => void;
};

export function DeliveryModal({ open, ...props }: DeliveryFormProps & { open: boolean }) {
  return (
    <Modal open={open} onClose={props.onClose} label="Registrar entrega">
      <DeliveryForm {...props} />
    </Modal>
  );
}

const asInput = ({ date, time }: Stamp) => `${date}T${time}`;

// Se monta al abrir el modal, así que cada vez empieza con la hora actual y el nombre del cliente.
function DeliveryForm({ onClose, balance, clientName, now, onSave }: DeliveryFormProps) {
  const [at, setAt] = useState(() => asInput(now()));
  const [receivedBy, setReceivedBy] = useState(clientName);
  const [errors, setErrors] = useState<{ at?: string; receivedBy?: string }>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = receivedBy.trim();
    const next: typeof errors = {};
    if (!at) next.at = "Indica la fecha y hora.";
    else if (at > asInput(now())) next.at = "La fecha y hora no pueden ser futuras.";
    if (!name) next.receivedBy = "Escribe quién recibió el vehículo.";
    setErrors(next);
    if (next.at || next.receivedBy) return;
    const [date, time] = at.split("T");
    onSave(name, { date, time: time.slice(0, 5) });
  }

  return (
    <form className="contents" noValidate onSubmit={onSubmit}>
      <h2>Registrar entrega</h2>
      {balance > 0 && (
        <Alert variant="warn" title={`Queda saldo pendiente: ${formatMoneyCents(balance)}`}>
          Puedes registrar la entrega de todos modos o registrar el pago primero.
        </Alert>
      )}
      <div className="fgrid">
        <div className="field full">
          <label className="lbl" htmlFor="delivery-at">
            Fecha y hora
          </label>
          <input
            id="delivery-at"
            type="datetime-local"
            className={`inp scheme-dark ${errors.at ? "bad" : ""}`}
            value={at}
            aria-invalid={Boolean(errors.at)}
            aria-describedby={errors.at ? "delivery-at-err" : undefined}
            onChange={(e) => {
              setAt(e.target.value);
              setErrors((prev) => ({ ...prev, at: undefined }));
            }}
          />
          {errors.at && (
            <span id="delivery-at-err" className="err">
              {errors.at}
            </span>
          )}
        </div>
        <div className="field full">
          <label className="lbl" htmlFor="delivery-by">
            Recibió
          </label>
          <input
            id="delivery-by"
            className={`inp ${errors.receivedBy ? "bad" : ""}`}
            value={receivedBy}
            aria-invalid={Boolean(errors.receivedBy)}
            aria-describedby={errors.receivedBy ? "delivery-by-err" : undefined}
            onChange={(e) => {
              setReceivedBy(e.target.value);
              setErrors((prev) => ({ ...prev, receivedBy: undefined }));
            }}
          />
          {errors.receivedBy && (
            <span id="delivery-by-err" className="err">
              {errors.receivedBy}
            </span>
          )}
        </div>
      </div>
      <div className="actions justify-end">
        <button type="button" className="btn btn-g" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-p">
          Registrar entrega
        </button>
      </div>
    </form>
  );
}
