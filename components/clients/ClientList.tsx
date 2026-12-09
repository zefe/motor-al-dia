"use client";
// Lista de clientes con búsqueda en estado local (Clientes.dc.html, vista «Lista»).
import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { searchClients } from "@/lib/mock/clients";

export type ClientRow = {
  id: string;
  name: string;
  initials: string;
  phone: string; // 10 dígitos, para buscar
  phoneLabel: string; // «33 1458 2290»
  carsLabel: string; // «2 vehículos»
  lastLabel: string; // «22 nov 2026»
};

export function ClientList({ rows }: { rows: ClientRow[] }) {
  const [q, setQ] = useState("");
  const query = q.trim();
  const visible = searchClients(query, rows);
  // Igual que el prototipo: la búsqueda trae dígitos y deja una sola coincidencia.
  const found = query.length > 0 && visible.length === 1 && /\d/.test(query);

  return (
    <>
      <div className="row gap-3">
        <label className="search">
          <Icon name="search" size={18} strokeWidth={2} />
          <input
            className="inp"
            type="search"
            placeholder="Buscar por nombre o teléfono"
            aria-label="Buscar cliente"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="card">
          <div className="empty">
            <div className="ico">
              <Icon name="search" size={26} />
            </div>
            <h3 className="text-tx">Sin resultados para «{query}»</h3>
            <p>Revisa el nombre o el número. Si es un cliente nuevo, regístralo.</p>
            <Link href="/clients/new" className="btn btn-s">
              Registrar cliente nuevo
            </Link>
          </div>
        </div>
      ) : (
        <>
          {found && (
            <Alert variant="ok" title="Cliente encontrado">
              Coincide con el teléfono que escribiste. Ábrelo para ver sus vehículos.
            </Alert>
          )}
          <div className="card flat">
            <div className="list">
              <div className="lrow lh hide-sm" aria-hidden="true">
                <div className="c-main">Cliente</div>
                <div className="c">Teléfono</div>
                <div className="c-s">Vehículos</div>
                <div className="c-end w-6" />
              </div>
              {visible.map((r) => (
                <Link key={r.id} href={`/clients/${r.id}`} className="lrow">
                  <div className="c-main flex-row items-center gap-3">
                    <div className="av">{r.initials}</div>
                    <div className="min-w-0">
                      <div className="t1">{r.name}</div>
                      <div className="t2">Último servicio: {r.lastLabel}</div>
                    </div>
                  </div>
                  <div className="c num">{r.phoneLabel}</div>
                  <div className="c-s">
                    <span className="tag t-gray">{r.carsLabel}</span>
                  </div>
                  <div className="c-end text-tx3">
                    <Icon name="chevron-right" size={20} strokeWidth={2} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
