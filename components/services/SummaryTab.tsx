// Pestaña «Resumen» (ServicioDetalle.dc.html): motivo, diagnóstico, presupuesto, cliente y vehículo, pagos y mecánico.
import Link from "next/link";
import type { TabId } from "@/components/services/ServiceDetail";
import { Icon } from "@/components/ui/Icon";
import { formatShort, formatStamp } from "@/lib/date";
import { formatKm, formatMoney, formatPhone } from "@/lib/format";
import { vehicleName, type Client, type Vehicle } from "@/lib/mock/clients";
import type { QuoteVersion, Service } from "@/lib/mock/services";
import { quoteTotals, totals } from "@/lib/service-totals";

type SummaryTabProps = {
  service: Service;
  vehicle: Vehicle;
  client: Client;
  appointmentLabel: string;
  canOffice: boolean;
  hasTab: (id: TabId) => boolean;
  openTab: (id: TabId) => void;
};

const money = (n: number | null) => (n === null ? "—" : formatMoney(n));

export function SummaryTab({
  service,
  vehicle,
  client,
  appointmentLabel,
  canOffice,
  hasTab,
  openTab,
}: SummaryTabProps) {
  const { total, paid, balance } = totals(service);
  const onlyDeposit = service.payments.length === 1 && service.payments[0].kind === "Anticipo";

  const tabLink = (id: TabId, label: string) =>
    hasTab(id) && (
      <button type="button" className="btn btn-g btn-sm" onClick={() => openTab(id)}>
        {label}
      </button>
    );

  return (
    <div className="two">
      <div className="stack gap-5">
        <div className="card">
          <h3>Motivo de ingreso</h3>
          <p>{service.reasonDetail}</p>
          <div className="hr" />
          <div className="card-t">
            <h3>Diagnóstico</h3>
            {tabLink("diagnosis", "Ver completo")}
          </div>
          {service.diagnosis ? (
            <p className="muted whitespace-pre-line">{service.diagnosis.summary}</p>
          ) : (
            <p className="faint">Aún no hay diagnóstico.</p>
          )}
          {service.photos.length > 0 && (
            <div className="photos grid-cols-[repeat(auto-fill,minmax(120px,1fr))]">
              {service.photos.map((p) => (
                <div key={p.id} className="ph">
                  <Icon name="image" size={22} strokeWidth={1.6} />
                  <div className="cap">{p.caption}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-t">
            <h3>Presupuesto</h3>
            {tabLink("quote", "Ver presupuesto")}
          </div>
          {service.quotes.length === 0 && <p className="faint">Aún no hay presupuesto.</p>}
          {service.quotes.toReversed().map((q) => (
            <QuoteRow key={q.version} quote={q} />
          ))}
        </div>
      </div>

      <div className="stack gap-5">
        <div className="card">
          <h3>Cliente y vehículo</h3>
          <div className="kv grid-cols-2">
            <div>
              <span>Cliente</span>
              <b>{client.name}</b>
            </div>
            <div>
              <span>Celular</span>
              <b className="num">{formatPhone(client.phone)}</b>
            </div>
            <div>
              <span>Vehículo</span>
              <b>{vehicleName(vehicle)}</b>
            </div>
            <div>
              <span>Placas</span>
              <b>{vehicle.plates}</b>
            </div>
            <div>
              <span>Kilometraje</span>
              {service.km !== null ? (
                <b className="num">{formatKm(service.km)}</b>
              ) : (
                <b className="faint font-medium">Sin capturar</b>
              )}
            </div>
            <div>
              <span>Cita</span>
              <b>{appointmentLabel}</b>
            </div>
          </div>
          <Link href={`/vehicles/${vehicle.id}`} className="btn btn-s btn-sm self-start">
            Ver vehículo e historial
          </Link>
        </div>

        {canOffice && (
          <div className="card">
            <div className="card-t">
              <h3>Pagos</h3>
              {tabLink("payments", "Ver pagos")}
            </div>
            <div className="stack gap-2">
              <div className="between">
                <span className="muted">Total vigente</span>
                <b className="num">{money(total)}</b>
              </div>
              <div className="between">
                <span className="muted">{onlyDeposit ? "Pagado (anticipo)" : "Pagado"}</span>
                <b className="num text-gr">{formatMoney(paid)}</b>
              </div>
              <div className="hr" />
              <div className="between">
                <span className="font-semibold">Saldo pendiente</span>
                <b className={`num text-xl ${balance ? "text-rd" : ""}`}>{money(balance)}</b>
              </div>
            </div>
          </div>
        )}

        <div className="card">
          <h3>Asignado a</h3>
          <div className="row gap-3">
            <div className="av">{service.assignedTo.initials}</div>
            <div>
              <div className="font-semibold">{service.assignedTo.name}</div>
              <div className="faint">Mecánico</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuoteRow({ quote }: { quote: QuoteVersion }) {
  const { answer, sentAt } = quote;
  const detail = answer
    ? `${answer.accepted ? "Autorizada" : "No autorizada"} por ${answer.channel} el ${formatShort(answer.at.date)}`
    : sentAt
      ? `Enviada por WhatsApp el ${formatStamp(sentAt)}`
      : "Aún no se ha compartido con el cliente.";
  const [tone, label] = !answer
    ? ["t-amber", "Pendiente de autorización"]
    : answer.accepted
      ? ["t-green", "Autorizada"]
      : ["t-red", "No autorizada"];

  return (
    <div className="between inset">
      <div>
        <div className="font-semibold">
          Versión {quote.version} · {formatMoney(quoteTotals(quote).total)}
        </div>
        <div className="faint">{detail}</div>
      </div>
      <span className={`tag ${tone}`}>{label}</span>
    </div>
  );
}
