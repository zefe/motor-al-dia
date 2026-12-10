"use client";
// Pestaña «Pagos» (Pagos.dc.html): totales, historial de pagos y registrar pago. El mecánico no la ve.
import { useState, type Dispatch } from "react";
import { PaymentModal } from "@/components/services/PaymentModal";
import type { Author, DetailAction } from "@/components/services/serviceReducer";
import { Alert } from "@/components/ui/Alert";
import { formatShort } from "@/lib/date";
import { formatMoneyCents } from "@/lib/format";
import type { Service } from "@/lib/mock/services";
import { payableQuote, totals } from "@/lib/service-totals";

type PaymentsTabProps = {
  service: Service;
  dispatch: Dispatch<DetailAction>;
  author: () => Author;
};

const money = (amount: number | null) => (amount === null ? "—" : formatMoneyCents(amount));

export function PaymentsTab({ service, dispatch, author }: PaymentsTabProps) {
  const [paying, setPaying] = useState(false);
  const { payments, status, deliveredOn } = service;
  const { total, paid, balance } = totals(service);
  const quote = payableQuote(service);
  const owes = balance !== null && balance > 0;
  const cancelled = status === "Cancelado";
  const delivered = status === "Entregado";

  return (
    <div className="stack gap-5">
      <div className="kpis">
        <Total
          label="Total del servicio"
          value={money(total)}
          note={cancelled ? "Servicio cancelado" : quote ? `Presupuesto v${quote.version}` : "Sin presupuesto por cobrar"}
        />
        <Total
          label="Total pagado"
          value={money(paid)}
          note={payments.length === 1 ? "1 pago registrado" : `${payments.length} pagos registrados`}
          tone="k-gr"
        />
        <Total
          label="Saldo pendiente"
          value={money(balance)}
          note={balance === null ? "Sin total" : !owes ? "Sin adeudo" : delivered ? "Vehículo ya entregado" : "Por cobrar"}
          tone={balance === null ? "" : owes ? "k-rd" : "k-gr"}
        />
      </div>

      {balance === 0 && (
        <Alert variant="ok" title="Servicio pagado">
          No hay saldo pendiente.
        </Alert>
      )}
      {delivered && owes && (
        <Alert variant="err" icon="alert-triangle" title="Entregado con saldo pendiente">
          El vehículo se entregó{deliveredOn && ` el ${formatShort(deliveredOn)}`} y quedan {money(balance)} por cobrar.
        </Alert>
      )}

      <div className="card flat">
        <div className="card-t px-5 py-[18px]">
          <h3>Historial de pagos</h3>
          <button
            type="button"
            className="btn btn-p"
            disabled={!owes}
            aria-describedby={balance === null ? "payment-blocked" : undefined}
            onClick={() => setPaying(true)}
          >
            Registrar pago
          </button>
          {balance === null && (
            <p id="payment-blocked" className="faint basis-full">
              {cancelled
                ? "El servicio está cancelado: no se pueden registrar pagos."
                : "Se necesita un presupuesto para registrar pagos."}
            </p>
          )}
        </div>
        <div className="list border-t border-line">
          {payments.length === 0 && <p className="faint px-5 py-4">Aún no hay pagos registrados.</p>}
          {payments.toReversed().map((p) => (
            <div key={p.id} className="lrow cursor-default">
              <div className="c-main">
                <span className="t1">{p.kind}</span>
                <span className="t2">
                  {formatShort(p.date)} · {p.method} · registró {p.by}
                </span>
              </div>
              <div className="c muted small">{p.note}</div>
              <div className="c-s num text-right font-semibold text-gr">{formatMoneyCents(p.amount)}</div>
            </div>
          ))}
        </div>
      </div>
      <p className="faint">
        Motor al Día solo registra los pagos que el taller recibe (efectivo, transferencia o terminal propia). No
        procesa cobros.
      </p>

      <PaymentModal
        open={paying}
        onClose={() => setPaying(false)}
        balance={balance ?? 0}
        today={() => author().at.date}
        onSave={(payment) => {
          dispatch({ type: "addPayment", payment, ...author() });
          setPaying(false);
        }}
      />
    </div>
  );
}

type TotalProps = { label: string; value: string; note: string; tone?: string };

function Total({ label, value, note, tone = "" }: TotalProps) {
  return (
    <div className={`kpi cursor-default ${tone}`}>
      <span className="l">{label}</span>
      <span className="v num">{value}</span>
      <span className="faint">{note}</span>
    </div>
  );
}
