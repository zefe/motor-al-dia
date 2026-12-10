"use client";
// Modal «Registrar respuesta del cliente» (Presupuesto.dc.html). Siempre sobre la versión vigente.
import { useState, type FormEvent } from "react";
import type { Author } from "@/components/services/serviceReducer";
import { Modal } from "@/components/ui/Modal";
import { formatShort } from "@/lib/date";
import { formatMoneyCents } from "@/lib/format";
import type { QuoteAnswer, QuoteVersion, Stamp } from "@/lib/mock/services";
import { quoteTotals } from "@/lib/service-totals";

type AnswerFormProps = {
  onClose: () => void;
  quote: QuoteVersion;
  user: { name: string; initials: string };
  author: () => Author;
  onSave: (answer: Pick<QuoteAnswer, "accepted" | "channel" | "note">, answeredAt: Stamp) => void;
};

export function AnswerModal({ open, ...props }: AnswerFormProps & { open: boolean }) {
  return (
    <Modal open={open} onClose={props.onClose} label="Registrar respuesta del cliente" wide>
      <AnswerForm {...props} />
    </Modal>
  );
}

// Se monta al abrir el modal, así que cada vez empieza con la hora actual y sin nota.
function AnswerForm({ onClose, quote, user, author, onSave }: AnswerFormProps) {
  const [accepted, setAccepted] = useState(true);
  const [channel, setChannel] = useState<QuoteAnswer["channel"]>("WhatsApp");
  const [at, setAt] = useState<Stamp>(() => author().at);
  const [note, setNote] = useState("");
  const [error, setError] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!at.date || !at.time) return setError(true);
    onSave({ accepted, channel, note: note.trim() }, at);
  }

  function changeAt(changes: Partial<Stamp>) {
    setAt((prev) => ({ ...prev, ...changes }));
    setError(false);
  }

  const option = (label: string, on: boolean, pick: () => void) => (
    <button type="button" className={on ? "on" : ""} aria-pressed={on} onClick={pick}>
      {label}
    </button>
  );

  return (
    <form className="contents" noValidate onSubmit={onSubmit}>
      <h2>Registrar respuesta del cliente</h2>
      <div className="form">
        <div className="field">
          <span className="lbl">Presupuesto y versión</span>
          <div className="font-semibold">
            Versión {quote.version} · {formatMoneyCents(quoteTotals(quote).total)} ·{" "}
            {quote.sentAt ? `enviada ${formatShort(quote.sentAt.date)}` : "sin compartir"}
          </div>
        </div>
        <div className="field">
          <span className="lbl">Respuesta</span>
          <div className="seg self-start" role="group" aria-label="Respuesta">
            {option("Autorizó", accepted, () => setAccepted(true))}
            {option("No autorizó", !accepted, () => setAccepted(false))}
          </div>
        </div>
        <div className="field">
          <span className="lbl">Medio de respuesta</span>
          <div className="seg self-start" role="group" aria-label="Medio de respuesta">
            {option("WhatsApp", channel === "WhatsApp", () => setChannel("WhatsApp"))}
            {option("Teléfono", channel === "teléfono", () => setChannel("teléfono"))}
          </div>
        </div>
        <div className="fgrid">
          <div className="field">
            <label className="lbl" htmlFor="answer-date">
              Fecha
            </label>
            <input
              id="answer-date"
              type="date"
              className={`inp scheme-dark ${error && !at.date ? "bad" : ""}`}
              value={at.date}
              onChange={(e) => changeAt({ date: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="lbl" htmlFor="answer-time">
              Hora
            </label>
            <input
              id="answer-time"
              type="time"
              className={`inp scheme-dark ${error && !at.time ? "bad" : ""}`}
              value={at.time}
              onChange={(e) => changeAt({ time: e.target.value })}
            />
          </div>
          {error && (
            <span className="err full" role="alert">
              Indica la fecha y hora.
            </span>
          )}
        </div>
        <div className="field">
          <label className="lbl" htmlFor="answer-note">
            Nota <span className="opt">· opcional</span>
          </label>
          <input id="answer-note" className="inp" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <div className="inset row">
          <div className="av h-8 w-8 text-xs">{user.initials}</div>
          <span className="small">
            Registrado por <b>{user.name}</b>
          </span>
        </div>
      </div>
      <div className="actions justify-end">
        <button type="button" className="btn btn-g" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-p">
          Guardar respuesta
        </button>
      </div>
    </form>
  );
}
