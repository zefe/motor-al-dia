import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RoleGate } from "@/components/shell/RoleGate";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { StatusTag } from "@/components/ui/StatusTag";
import { formatShortYear } from "@/lib/date";
import { formatKm, formatMoney, formatPhone } from "@/lib/format";
import { getClient, getVehicle, vehicleName, vehiclesOf } from "@/lib/mock/clients";
import { clientBalance, clientServices, currentService } from "@/lib/mock/services";
import { getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Cliente · Motor al Día" };

const SAVED: Record<string, string> = {
  client: "Cliente guardado (simulación)",
  vehicle: "Vehículo guardado (simulación)",
};

// Detalle del cliente (Clientes.dc.html, vista «Detalle»).
export default function ClientPage({ params, searchParams }: PageProps<"/clients/[id]">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="clients">
        <ClientDetail params={params} searchParams={searchParams} />
      </RoleGate>
    </Suspense>
  );
}

async function ClientDetail({
  params,
  searchParams,
}: Pick<PageProps<"/clients/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const { saved } = await searchParams;
  const client = getClient(id);
  if (!client) notFound();

  const today = await getToday();
  const vehicles = vehiclesOf(client.id);
  const balance = clientBalance(client.id, today);
  const recent = clientServices(client.id, today).slice(0, 3);
  const savedTitle = typeof saved === "string" ? SAVED[saved] : undefined;

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            <Link href="/clients">Clientes</Link>
            <span>›</span>
            <span>{client.name}</span>
          </div>
          <div className="row gap-[14px]">
            <div className="av h-[52px] w-[52px] text-[18px]">{client.initials}</div>
            <div>
              <h1>{client.name}</h1>
              <span className="muted">Cliente desde {client.since}</span>
            </div>
          </div>
        </div>
        <div className="actions">
          <Link href={`/clients/${client.id}/edit`} className="btn btn-s">
            Editar
          </Link>
          <Link href={`/services/new?client=${client.id}`} className="btn btn-p">
            Nuevo servicio
          </Link>
        </div>
      </div>

      {savedTitle && (
        <Alert variant="ok" title={savedTitle}>
          En esta versión no se guarda información real.
        </Alert>
      )}

      <div className="two">
        <div className="stack gap-5">
          <div className="card">
            <div className="card-t">
              <h3>Vehículos</h3>
              <Link href={`/vehicles/new?client=${client.id}`} className="btn btn-s btn-sm">
                + Agregar vehículo
              </Link>
            </div>
            <div className="grid-auto">
              {vehicles.map((v) => {
                const current = currentService(v.id, today);
                return (
                  <div key={v.id} className="inset stack gap-2.5">
                    <div>
                      <div className="text-base font-semibold">{vehicleName(v)}</div>
                      <div className="faint">
                        Placas {v.plates}
                        {v.km !== null && ` · ${formatKm(v.km)}`}
                      </div>
                    </div>
                    {current && (
                      <div className="row">
                        <span className="faint">Servicio actual:</span>
                        <StatusTag status={current.status} />
                      </div>
                    )}
                    <div className="row">
                      <Link href={`/vehicles/${v.id}`} className="btn btn-s btn-sm">
                        Ver vehículo e historial
                      </Link>
                      {current && (
                        <Link href={`/services/${current.id}`} className="btn btn-g btn-sm">
                          Servicio actual
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card flat">
            <div className="card-t px-5 py-[18px]">
              <h3>Servicios recientes</h3>
            </div>
            <div className="list border-t border-line">
              {recent.length === 0 ? (
                <p className="faint m-0 px-5 py-4">Este cliente aún no tiene servicios.</p>
              ) : (
                recent.map((s) => {
                  const v = getVehicle(s.vehicleId);
                  return (
                    <Link key={s.id} href={`/services/${s.id}`} className="lrow">
                      <div className="c-main">
                        <span className="t1">{s.reason}</span>
                        <span className="t2">
                          {v ? vehicleName(v) : ""} · {formatShortYear(s.received.date)}
                        </span>
                      </div>
                      <StatusTag status={s.status} />
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <h3>Contacto</h3>
          <div className="kv grid-cols-1">
            <div>
              <span>Celular</span>
              <b className="num">{formatPhone(client.phone)}</b>
            </div>
            <div>
              <span>Vehículos</span>
              <b>{vehicles.length}</b>
            </div>
            <div>
              <span>Saldo pendiente</span>
              <b className={balance > 0 ? "num text-rd" : "num"}>{formatMoney(balance)}</b>
            </div>
          </div>
          <a
            className="btn btn-wa btn-block"
            href={`https://wa.me/52${client.phone}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="whatsapp" size={18} strokeWidth={2} />
            Escribir por WhatsApp
          </a>
          <span className="faint">Abre WhatsApp con el número del cliente.</span>
        </div>
      </div>
    </div>
  );
}
