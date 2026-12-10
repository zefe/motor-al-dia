// Vista del cliente (VistaCliente.dc.html): lo que abre desde su enlace privado. Pensada para celular.
import type { ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { StatusTag } from "@/components/ui/StatusTag";
import { addDays, formatShortYear, formatStamp } from "@/lib/date";
import { formatMoneyCents, formatPhone } from "@/lib/format";
import { vehicleName, type Client, type Vehicle } from "@/lib/mock/clients";
import type { Payment, QuoteLine, QuoteVersion, Service, ServiceStatus } from "@/lib/mock/services";
import { currentQuote, quoteTotals } from "@/lib/service-totals";
import { WORKSHOP } from "@/lib/workshop";

const LINK_DAYS = 30; // vigencia del enlace desde la recepción
const WHATSAPP_URL = `https://wa.me/52${WORKSHOP.phone}`;

const STEPS = ["Recibido", "En diagnóstico", "Esperando tu autorización", "En reparación", "Listo para entregar"];

// Paso actual por estado. Los cerrados no llegan aquí: su enlace ya no está disponible.
const STEP_OF: Partial<Record<ServiceStatus, number>> = {
  Recibido: 0,
  "En diagnóstico": 1,
  "Esperando autorización": 2,
  Autorizado: 3,
  "En reparación": 3,
  "Listo para entrega": 4,
};

// Columna con el encabezado del taller. No depende del servicio.
export function CustomerShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-line px-[18px] py-4">
        <div className="logo shrink-0 bg-card2 text-or">{WORKSHOP.initials}</div>
        <div className="min-w-0">
          <div className="font-display text-[17px] font-bold">{WORKSHOP.name}</div>
          <div className="faint">
            {WORKSHOP.address} · {formatPhone(WORKSHOP.phone)}
          </div>
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}

export function LinkUnavailable() {
  return (
    <div className="empty flex-1 justify-center px-6 py-10">
      <div className="ico">
        <Icon name="padlock" size={26} />
      </div>
      <h1 className="text-[21px]! font-semibold! text-tx">Este enlace ya no está disponible</h1>
      <p>Venció o el taller generó uno nuevo. Pide al taller que te comparta el enlace actualizado.</p>
      <a className="btn btn-wa btn-block mt-2 max-w-[320px]" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
        <Icon name="whatsapp" size={18} strokeWidth={2} />
        Escribir al taller
      </a>
    </div>
  );
}

type CustomerViewProps = { service: Service; vehicle: Vehicle; client: Client };

export function CustomerView({ service, vehicle, client }: CustomerViewProps) {
  const { status, diagnosis, photos, notes, quotes, payments } = service;
  const quote = currentQuote(service);
  const pending = quote !== null && quote.answer === null;

  return (
    <>
      <div className="flex flex-1 flex-col gap-4 p-[18px]">
        <div className="stack gap-1">
          <span className="faint">Hola, {client.name.split(" ")[0]}</span>
          <h1 className="text-[26px]!">{vehicleName(vehicle)}</h1>
          <span className="muted">
            Placas {vehicle.plates} · Folio {service.folio}
          </span>
        </div>

        <StatusCard status={status} />

        <Alert variant="or" icon="whatsapp">
          {pending
            ? "Para autorizar el trabajo o resolver tus dudas, responde al taller por WhatsApp o teléfono."
            : "Para resolver tus dudas, comunícate con el taller por WhatsApp o teléfono."}
        </Alert>

        {(diagnosis || photos.length > 0) && (
          <div className="card p-4">
            <h2 className="text-[17px]!">Diagnóstico</h2>
            {diagnosis && <p className="muted whitespace-pre-line">{diagnosis.text}</p>}
            {photos.length > 0 && (
              <div className="photos grid-cols-3 gap-2">
                {photos.map((p) => (
                  <div key={p.id} className="ph aspect-square justify-start pt-4 text-[11px]">
                    Foto
                    <div className="cap text-[11px]">{p.caption}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {notes.length > 0 && (
          <div className="card p-4">
            <h2 className="text-[17px]!">Notas del taller</h2>
            {notes.map((n) => (
              <div key={n.id} className="inset small">
                <p className="whitespace-pre-line">{n.text}</p>
                <div className="faint mt-1">{formatStamp(n.at)}</div>
              </div>
            ))}
          </div>
        )}

        {quote ? (
          <QuoteCard quote={quote} quotes={quotes} payments={payments} />
        ) : (
          <div className="card p-4">
            <div className="empty px-2 py-4">
              <div className="ico">
                <Icon name="file" size={24} />
              </div>
              <h2 className="text-[17px]! text-tx">Estamos preparando tu presupuesto</h2>
              <p>Te avisaremos por WhatsApp en cuanto esté listo.</p>
            </div>
          </div>
        )}

        <p className="faint text-center">
          Enlace privado · solo para ti · vence el {formatShortYear(addDays(service.received.date, LINK_DAYS))}
        </p>
      </div>

      <div className="sticky bottom-0 flex gap-2.5 border-t border-line bg-[#15171A] px-[18px] pb-4 pt-3">
        <a className="btn btn-wa flex-1" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          <Icon name="whatsapp" size={18} strokeWidth={2} />
          WhatsApp
        </a>
        <a className="btn btn-s" href={`tel:+52${WORKSHOP.phone}`}>
          <Icon name="phone" size={18} strokeWidth={2} />
          Llamar
        </a>
      </div>
    </>
  );
}

function StatusCard({ status }: { status: ServiceStatus }) {
  const current = STEP_OF[status] ?? 0;
  return (
    <div className="card gap-3 p-4">
      <div className="between">
        <h2 className="lbl font-sans! text-[13px]!">Estado del servicio</h2>
        <StatusTag status={status} />
      </div>
      <ol className="stack m-0 list-none gap-2 p-0">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={`flex items-center gap-2.5 ${i > current ? "text-tx3" : ""} ${i === current ? "font-semibold" : ""}`}
            aria-current={i === current ? "step" : undefined}
          >
            <span
              className={`size-3 shrink-0 rounded-full ${
                i < current ? "bg-gr" : i === current ? "bg-or ring-4 ring-or/20" : "bg-line"
              }`}
            />
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}

type QuoteCardProps = { quote: QuoteVersion; quotes: QuoteVersion[]; payments: Payment[] };

function QuoteCard({ quote, quotes, payments }: QuoteCardProps) {
  const { labor, parts, total } = quoteTotals(quote);
  const paid = payments.reduce((sum, p) => sum + p.amount, 0);
  const onlyDeposit = payments.every((p) => p.kind === "Anticipo");
  // Con la versión vigente pendiente, recuerda la que el cliente ya había autorizado.
  const authorized = quote.answer ? undefined : quotes.findLast((q) => q.answer?.accepted);
  const [tag, tone] = !quote.answer
    ? ["Pendiente", "t-amber"]
    : quote.answer.accepted
      ? ["Autorizado", "t-green"]
      : ["No autorizado", "t-red"];

  return (
    <div className="card gap-3 p-4">
      <div className="between">
        <h2 className="text-[17px]!">Presupuesto · versión {quote.version}</h2>
        <span className={`tag ${tone}`}>{tag}</span>
      </div>
      <Lines title="Mano de obra" lines={quote.lines.filter((l) => l.kind === "labor")} />
      <Lines title="Refacciones" lines={quote.lines.filter((l) => l.kind === "part")} />
      <div className="hr" />
      <div className="between small">
        <span className="muted">Mano de obra</span>
        <span className="num">{formatMoneyCents(labor)}</span>
      </div>
      <div className="between small">
        <span className="muted">Refacciones</span>
        <span className="num">{formatMoneyCents(parts)}</span>
      </div>
      <div className="between">
        <b>Total</b>
        <span className="num text-2xl font-bold">{formatMoneyCents(total)}</span>
      </div>
      {paid > 0 && (
        <div className="between small">
          <span className="muted">{onlyDeposit ? "Anticipo recibido" : "Pagos recibidos"}</span>
          <span className="num text-gr">−{formatMoneyCents(paid)}</span>
        </div>
      )}
      <span className="faint">
        Precios en MXN con IVA.
        {authorized &&
          ` La versión ${authorized.version} (${formatMoneyCents(quoteTotals(authorized).total)}) ya estaba autorizada.`}
      </span>
    </div>
  );
}

function Lines({ title, lines }: { title: string; lines: QuoteLine[] }) {
  if (lines.length === 0) return null;
  return (
    <>
      <h3 className="lbl font-sans! text-[13px]!">{title}</h3>
      <div className="stack small gap-1.5">
        {lines.map((l) => (
          <div key={l.id} className="between flex-nowrap">
            <span>
              {l.description}
              {l.qty !== 1 && ` × ${l.qty}`}
            </span>
            <span className="num">{formatMoneyCents(l.qty * l.unitPrice)}</span>
          </div>
        ))}
      </div>
    </>
  );
}
