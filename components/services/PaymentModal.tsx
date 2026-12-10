"use client";
// Modal «Registrar pago» (Pagos.dc.html). Solo registra: no procesa cobros.
import { useState, type FormEvent } from "react";
import type { NewPayment } from "@/components/services/serviceReducer";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import { formatMoneyCents, parseAmount } from "@/lib/format";

const METHODS: NewPayment["method"][] = ["Efectivo", "Transferencia", "Tarjeta (terminal del taller)"];

type PaymentFormProps = {
  onClose: () => void;
  balance: number;
  today: () => string;
  onSave: (payment: NewPayment) => void;
};

export function PaymentModal({ open, ...props }: PaymentFormProps & { open: boolean }) {
  return (
    <Modal open={open} onClose={props.onClose} label="Registrar pago">
      <PaymentForm {...props} />
    </Modal>
  );
}

// 3650 → "3,650"; 1250.5 → "1,250.50"
const asInput = (amount: number) => formatMoneyCents(amount).slice(1).replace(/\.00$/, "");

// Se monta al abrir el modal, así que cada vez empieza vacío y con la fecha de hoy.
function PaymentForm({ onClose, balance, today, onSave }: PaymentFormProps) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [method, setMethod] = useState<NewPayment["method"]>("Efectivo");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; date?: string }>({});

  const value = parseAmount(amount);
  const over = value !== null && value > balance;

  function changeAmount(text: string) {
    setAmount(text);
    setErrors((prev) => ({ ...prev, amount: undefined }));
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (over) return; // Enter también envía, aunque el botón esté deshabilitado
    const next: typeof errors = {};
    if (!value) next.amount = "Escribe un importe mayor que 0.";
    if (!date) next.date = "Indica la fecha.";
    else if (date > today()) next.date = "La fecha no puede ser futura.";
    setErrors(next);
    if (value && !next.date) onSave({ amount: value, date, method, note: note.trim() });
  }

  return (
    <form className="contents" noValidate onSubmit={onSubmit}>
      <div className="between">
        <h2>Registrar pago</h2>
        <span className="faint">
          Saldo: <b className="num text-rd">{formatMoneyCents(balance)}</b>
        </span>
      </div>
      <div className="form">
        <div className="field">
          <label className="lbl" htmlFor="payment-amount">
            Importe
          </label>
          <input
            id="payment-amount"
            className={`inp num text-[22px] ${over || errors.amount ? "bad" : ""}`}
            inputMode="decimal"
            autoComplete="off"
            value={amount}
            aria-invalid={over || Boolean(errors.amount)}
            aria-describedby={errors.amount ? "payment-amount-err" : undefined}
            onChange={(e) => changeAmount(e.target.value)}
          />
          {errors.amount && (
            <span id="payment-amount-err" className="err">
              {errors.amount}
            </span>
          )}
          <div className="row gap-1.5">
            <button type="button" className="chip" onClick={() => changeAmount(asInput(balance))}>
              Liquidar saldo
            </button>
            <button type="button" className="chip" onClick={() => changeAmount(asInput(Math.round(balance * 50) / 100))}>
              Mitad
            </button>
          </div>
        </div>
        {over && (
          <Alert variant="warn" title="El importe es mayor que el saldo">
            El saldo pendiente es {formatMoneyCents(balance)}. Revisa la cantidad antes de guardar.
          </Alert>
        )}
        <div className="fgrid">
          <div className="field">
            <label className="lbl" htmlFor="payment-date">
              Fecha
            </label>
            <input
              id="payment-date"
              type="date"
              className={`inp scheme-dark ${errors.date ? "bad" : ""}`}
              max={today()}
              value={date}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? "payment-date-err" : undefined}
              onChange={(e) => {
                setDate(e.target.value);
                setErrors((prev) => ({ ...prev, date: undefined }));
              }}
            />
            {errors.date && (
              <span id="payment-date-err" className="err">
                {errors.date}
              </span>
            )}
          </div>
          <div className="field">
            <label className="lbl" htmlFor="payment-method">
              Método de pago
            </label>
            <select
              id="payment-method"
              className="inp"
              value={method}
              onChange={(e) => setMethod(e.target.value as NewPayment["method"])}
            >
              {METHODS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label className="lbl" htmlFor="payment-note">
            Nota <span className="opt">· opcional</span>
          </label>
          <input
            id="payment-note"
            className="inp"
            placeholder="Ej. Pagó su esposa en mostrador"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>
      <div className="actions justify-end">
        <button type="button" className="btn btn-g" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-p" disabled={over}>
          Guardar pago
        </button>
      </div>
    </form>
  );
}
