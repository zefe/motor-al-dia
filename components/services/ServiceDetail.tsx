"use client";
// Detalle del servicio (ServicioDetalle.dc.html): encabezado, pasos y pestañas en la URL (?tab=).
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HistoryTab } from "@/components/services/HistoryTab";
import { SummaryTab } from "@/components/services/SummaryTab";
import { Icon } from "@/components/ui/Icon";
import { StatusTag } from "@/components/ui/StatusTag";
import { formatShortYear } from "@/lib/date";
import { vehicleName, type Client, type Vehicle } from "@/lib/mock/clients";
import type { Service, ServiceStatus } from "@/lib/mock/services";
import type { Role } from "@/lib/roles";

export type TabId = "summary" | "diagnosis" | "quote" | "payments" | "whatsapp" | "history";

// office: solo dueño y recepción; el mecánico no cobra ni comparte.
const TABS: { id: TabId; label: string; office?: true }[] = [
  { id: "summary", label: "Resumen" },
  { id: "history", label: "Historial" },
];

const FLOW: { status: ServiceStatus; label: string }[] = [
  { status: "Recibido", label: "Recibido" },
  { status: "En diagnóstico", label: "En diagnóstico" },
  { status: "Esperando autorización", label: "Autorización" },
  { status: "Autorizado", label: "Autorizado" },
  { status: "En reparación", label: "En reparación" },
  { status: "Listo para entrega", label: "Listo" },
  { status: "Entregado", label: "Entregado" },
];

type ServiceDetailProps = {
  service: Service;
  vehicle: Vehicle;
  client: Client;
  appointmentLabel: string; // «8 dic · 11:00» o «Sin cita»
  role: Role;
};

export function ServiceDetail({ service, vehicle, client, appointmentLabel, role }: ServiceDetailProps) {
  const canOffice = role !== "mechanic";
  const tabs = TABS.filter((t) => canOffice || !t.office);
  // Una pestaña desconocida, o que el rol no ve, muestra «Resumen».
  const requested = useSearchParams().get("tab");
  const tab = tabs.find((t) => t.id === requested)?.id ?? "summary";

  // pushState cambia la URL sin pedir la página: el detalle no se vuelve a montar y conserva su estado.
  function openTab(id: TabId) {
    if (id !== tab) window.history.pushState(null, "", `?tab=${id}`);
  }
  const hasTab = (id: TabId) => tabs.some((t) => t.id === id);

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            <Link href="/services">Servicios</Link>
            <span>›</span>
            <span>{service.folio}</span>
          </div>
          <div className="row gap-3">
            <h1>{vehicleName(vehicle)}</h1>
            <StatusTag status={service.status} className="h-[30px] text-sm" />
          </div>
          <span className="muted">
            {client.name} · {vehicle.plates} · Recibido el {formatShortYear(service.received.date)}
          </span>
        </div>
      </div>

      <Steps status={service.status} />

      <div className="tabs" role="tablist" aria-label="Secciones del servicio">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={t.id === tab}
            aria-controls="service-panel"
            className={t.id === tab ? "on" : ""}
            onClick={() => openTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id="service-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "summary" && (
          <SummaryTab
            service={service}
            vehicle={vehicle}
            client={client}
            appointmentLabel={appointmentLabel}
            canOffice={canOffice}
            hasTab={hasTab}
            openTab={openTab}
          />
        )}
        {tab === "history" && <HistoryTab events={service.history} />}
      </div>
    </div>
  );
}

// Los pasos anteriores van hechos y el actual resaltado. «No autorizado» y «Cancelado» no marcan ninguno.
function Steps({ status }: { status: ServiceStatus }) {
  const current = FLOW.findIndex((s) => s.status === status);
  return (
    <div className="card px-5 pb-3.5 pt-[18px]">
      <ol className="steps m-0 list-none p-0" aria-label="Avance del servicio">
        {FLOW.map(({ label }, i) => (
          <li
            key={label}
            className={`step ${i < current ? "done" : i === current ? "now" : ""}`}
            aria-current={i === current ? "step" : undefined}
          >
            <div className="dot">{i < current && <Icon name="check" size={12} strokeWidth={3.5} color="#04170D" />}</div>
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}
