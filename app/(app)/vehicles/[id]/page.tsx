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
import { getClient, getVehicle, vehicleModel, vehicleName } from "@/lib/mock/clients";
import { currentService, historyOf } from "@/lib/mock/services";
import { currentQuote, quoteTotals, totals } from "@/lib/service-totals";
import { getRole, getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Vehículo · Motor al Día" };

// Detalle e historial del vehículo (Vehiculos.dc.html, vista «Detalle e historial»).
export default function VehiclePage({ params, searchParams }: PageProps<"/vehicles/[id]">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="vehicles">
        <VehicleDetail params={params} searchParams={searchParams} />
      </RoleGate>
    </Suspense>
  );
}

const money = (n: number | null) => (n === null ? "—" : formatMoney(n));

async function VehicleDetail({
  params,
  searchParams,
}: Pick<PageProps<"/vehicles/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const { saved } = await searchParams;
  const vehicle = getVehicle(id);
  if (!vehicle) notFound();
  const owner = getClient(vehicle.clientId);
  if (!owner) notFound();

  // El mecánico ve el vehículo, pero sin editar, sin montos y sin abrir al cliente.
  const canEdit = (await getRole()) !== "mechanic";
  const name = vehicleName(vehicle);
  const today = await getToday();
  const current = currentService(vehicle.id, today);
  const quote = current ? currentQuote(current) : null;
  const history = historyOf(vehicle.id, today).map((s) => ({ ...s, ...totals(s) }));
  const meta = [vehicle.km !== null ? formatKm(vehicle.km) : null, vehicle.color].filter(Boolean).join(" · ");

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            {canEdit ? <Link href={`/clients/${owner.id}`}>{owner.name}</Link> : <span>{owner.name}</span>}
            <span>›</span>
            <span>{name}</span>
          </div>
          <h1>{name}</h1>
          <div className="row">
            <span className="tag t-gray">{vehicle.plates}</span>
            {meta && <span className="faint">{meta}</span>}
          </div>
        </div>
        {canEdit && (
          <div className="actions">
            <Link href={`/vehicles/${vehicle.id}/edit`} className="btn btn-s">
              Editar vehículo
            </Link>
            <Link href={`/services/new?vehicle=${vehicle.id}`} className="btn btn-p">
              Nuevo servicio
            </Link>
          </div>
        )}
      </div>

      {saved === "1" && (
        <Alert variant="ok" title="Vehículo guardado (simulación)">
          En esta versión no se guarda información real.
        </Alert>
      )}

      <div className="two">
        <div className="stack gap-5">
          {current && (
            <div className="card border-[rgba(255,122,26,.45)]">
              <div className="card-t">
                <h3>Servicio actual</h3>
                <StatusTag status={current.status} />
              </div>
              <div className="kv">
                <div>
                  <span>Folio</span>
                  <b>{current.folio}</b>
                </div>
                <div>
                  <span>Motivo</span>
                  <b>{current.reason}</b>
                </div>
                <div>
                  <span>Recibido</span>
                  <b>{formatShortYear(current.received.date)}</b>
                </div>
                {canEdit && quote && (
                  <div>
                    <span>Presupuesto v{quote.version}</span>
                    <b className="num">{formatMoney(quoteTotals(quote).total)}</b>
                  </div>
                )}
              </div>
              <Link href={`/services/${current.id}`} className="btn btn-s self-start">
                Abrir servicio
              </Link>
            </div>
          )}

          <div className="card flat">
            <div className="card-t px-5 py-[18px]">
              <h3>Historial de servicios</h3>
            </div>
            {history.length === 0 ? (
              <div className="empty border-t border-line">
                <div className="ico">
                  <Icon name="history" size={26} />
                </div>
                <h3 className="text-tx">Este vehículo aún no tiene servicios</h3>
                <p>Cuando se entregue su primer servicio aparecerá aquí con fecha, motivo y total.</p>
              </div>
            ) : (
              <div className="list border-t border-line">
                <div className="lrow lh hide-sm" aria-hidden="true">
                  <div className="c-s">Fecha</div>
                  <div className="c-main">Motivo</div>
                  <div className="c-s">Estado</div>
                  {canEdit && (
                    <>
                      <div className="c-s text-right">Total</div>
                      <div className="c-s text-right">Saldo</div>
                    </>
                  )}
                </div>
                {history.map((s) => (
                  <Link key={s.id} href={`/services/${s.id}`} className="lrow">
                    <div className="c-s faint">{formatShortYear(s.received.date)}</div>
                    <div className="c-main">
                      <span className="t1">{s.reason}</span>
                      {s.km !== null && <span className="t2">{formatKm(s.km)}</span>}
                    </div>
                    <div className="c-s">
                      <StatusTag status={s.status} />
                    </div>
                    {canEdit && (
                      <>
                        <div className="c-s num text-right">{money(s.total)}</div>
                        <div className={`c-s num text-right ${s.balance ? "text-rd" : "text-tx2"}`}>
                          {money(s.balance)}
                        </div>
                      </>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="stack gap-5">
          <div className="card">
            <h3>Datos del vehículo</h3>
            <div className="kv grid-cols-2">
              <div>
                <span>Marca</span>
                <b>{vehicle.make}</b>
              </div>
              <div>
                <span>Modelo</span>
                <b>{vehicleModel(vehicle)}</b>
              </div>
              <div>
                <span>Año</span>
                <b>{vehicle.year}</b>
              </div>
              <div>
                <span>Placas</span>
                <b>{vehicle.plates}</b>
              </div>
              <div>
                <span>Kilometraje</span>
                {vehicle.km !== null ? (
                  <b className="num">{formatKm(vehicle.km)}</b>
                ) : (
                  <b className="faint font-medium">Sin capturar</b>
                )}
              </div>
              <div>
                <span>VIN</span>
                {vehicle.vin ? <b>{vehicle.vin}</b> : <b className="faint font-medium">Sin capturar</b>}
              </div>
            </div>
          </div>
          <div className="card">
            <h3>Propietario</h3>
            <div className="row gap-3">
              <div className="av">{owner.initials}</div>
              <div>
                <div className="font-semibold">{owner.name}</div>
                <div className="faint num">{formatPhone(owner.phone)}</div>
              </div>
            </div>
            {canEdit && (
              <Link href={`/clients/${owner.id}`} className="btn btn-s btn-sm self-start">
                Ver cliente
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
