"use client";
// Detalle del servicio (ServicioDetalle.dc.html): encabezado, pasos y pestañas en la URL (?tab=).
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";
import { DiagnosisTab } from "@/components/services/DiagnosisTab";
import { HistoryTab } from "@/components/services/HistoryTab";
import { PaymentsTab } from "@/components/services/PaymentsTab";
import { QuoteTab } from "@/components/services/QuoteTab";
import { initDetail, serviceReducer, type Author } from "@/components/services/serviceReducer";
import { StatusModal } from "@/components/services/StatusModal";
import { SummaryTab } from "@/components/services/SummaryTab";
import { WhatsAppTab } from "@/components/services/WhatsAppTab";
import { Icon } from "@/components/ui/Icon";
import { StatusTag } from "@/components/ui/StatusTag";
import { formatShortYear, nowTime, todayISO } from "@/lib/date";
import { vehicleName, type Client, type Vehicle } from "@/lib/mock/clients";
import type { HistoryEvent, Service, ServiceStatus } from "@/lib/mock/services";
import { USERS, type Role } from "@/lib/roles";

export type TabId = "summary" | "diagnosis" | "quote" | "payments" | "whatsapp" | "history";

// office: solo dueño y recepción; el mecánico no cobra ni comparte.
const TABS: { id: TabId; label: string; office?: true }[] = [
  { id: "summary", label: "Resumen" },
  { id: "diagnosis", label: "Diagnóstico y fotos" },
  { id: "quote", label: "Presupuesto" },
  { id: "payments", label: "Pagos", office: true },
  { id: "whatsapp", label: "WhatsApp", office: true },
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
  service: Service; // datos base; los cambios viven en el reductor
  vehicle: Vehicle;
  client: Client;
  appointmentLabel: string; // «8 dic · 11:00» o «Sin cita»
  role: Role;
  origin: string; // dominio donde corre la app, para el enlace del cliente
};

export function ServiceDetail({ service: base, vehicle, client, appointmentLabel, role, origin }: ServiceDetailProps) {
  const [state, dispatch] = useReducer(serviceReducer, base, initDetail);
  const { service, uploads, simulated, toast } = state;
  const [statusOpen, setStatusOpen] = useState(false);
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

  // En celular la barra de pestañas se desliza: centra la activa. Se mueve solo la barra, no la página.
  const tabBar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = tabBar.current;
    const active = bar?.querySelector<HTMLElement>("[aria-selected=true]");
    if (!bar || !active) return;
    const offset = active.getBoundingClientRect().left - bar.getBoundingClientRect().left;
    bar.scrollLeft += offset - (bar.clientWidth - active.offsetWidth) / 2;
  }, [tab]);

  // Firma de cada cambio: el usuario del rol activo y la hora del taller.
  const author = (): Author => ({ by: USERS[role].name, at: { date: todayISO(), time: nowTime() } });

  // El mecánico no ve pagos, tampoco en el historial.
  const visible = (events: HistoryEvent[]) => (canOffice ? events : events.filter((e) => !e.payment));

  function pickStatus(status: ServiceStatus) {
    setStatusOpen(false);
    if (status !== service.status) dispatch({ type: "status", status, ...author() });
  }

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
        <div className="actions">
          <button type="button" className="btn btn-s" onClick={() => setStatusOpen(true)}>
            Cambiar estado
          </button>
          {hasTab("whatsapp") && (
            <button type="button" className="btn btn-wa" onClick={() => openTab("whatsapp")}>
              <Icon name="whatsapp" size={18} strokeWidth={2} />
              Compartir
            </button>
          )}
          {hasTab("payments") && (
            <button type="button" className="btn btn-p" onClick={() => openTab("payments")}>
              Registrar pago
            </button>
          )}
        </div>
      </div>

      <Steps status={service.status} />

      <div ref={tabBar} className="tabs" role="tablist" aria-label="Secciones del servicio">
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
        {tab === "diagnosis" && (
          <DiagnosisTab service={service} uploads={uploads} dispatch={dispatch} author={author} />
        )}
        {tab === "quote" && (
          <QuoteTab
            service={service}
            canOffice={canOffice}
            user={USERS[role]}
            dispatch={dispatch}
            author={author}
            onShare={() => {
              dispatch({ type: "pickMessage", kind: "quote" });
              openTab("whatsapp");
            }}
          />
        )}
        {tab === "payments" && <PaymentsTab service={service} dispatch={dispatch} author={author} />}
        {tab === "whatsapp" && (
          <WhatsAppTab
            service={service}
            vehicle={vehicle}
            client={client}
            link={state.link}
            message={state.message}
            origin={origin}
            dispatch={dispatch}
            author={author}
          />
        )}
        {tab === "history" && <HistoryTab events={visible(service.history)} simulated={visible(simulated)} />}
      </div>

      <StatusModal
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        current={service.status}
        canOffice={canOffice}
        onPick={pickStatus}
      />
      {toast && <Toast key={toast.id} text={toast.text} onDone={() => dispatch({ type: "dismissToast" })} />}
    </div>
  );
}

// Aviso al pie de la pantalla; se quita solo. En celular queda por encima de la barra inferior.
function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  const done = useEffectEvent(onDone);
  useEffect(() => {
    const timer = setTimeout(() => done(), 6000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div role="status" className="toast sticky bottom-5 z-10 self-start @max-[900px]:bottom-[88px]">
      {text}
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
