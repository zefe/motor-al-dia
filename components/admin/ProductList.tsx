"use client";
// Productos de la tienda, activos e inactivos (Admin.dc.html, «Productos»).
import Link from "next/link";
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";
import { ProductArt } from "@/components/store/ProductArt";
import { AVAILABILITY_TONE } from "@/components/store/ProductCard";
import { formatMoney } from "@/lib/format";

export function ProductList() {
  const { state, dispatch } = useSimulation();
  const active = state.products.filter((p) => p.active).length;

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <h1>Productos de la tienda</h1>
          <span className="muted">
            {active} {active === 1 ? "activo" : "activos"} · los inactivos no se muestran a los talleres
          </span>
        </div>
        <div className="actions">
          <Link href="/store" className="btn btn-s">
            Vista previa de la tienda
          </Link>
          <Link href="/admin/products/new" className="btn btn-p">
            Nuevo producto
          </Link>
        </div>
      </div>

      <div className="card flat">
        <div className="list">
          <div className="lrow lh hide-sm" aria-hidden="true">
            <div className="c-main">Producto</div>
            <div className="c-s">Precio</div>
            <div className="c">Disponibilidad</div>
            <div className="c-s">Publicado</div>
            <div className="c-end w-[70px]" />
          </div>
          {state.products.map((p) => (
            <div key={p.id} className="lrow cursor-default">
              <div className="c-main flex-row items-center gap-3">
                <div className="prod-img aspect-square w-14 flex-[0_0_56px] rounded-inset">
                  <ProductArt size={28} strokeWidth={3} simple />
                </div>
                <div className="min-w-0">
                  <div className="t1 wrap-anywhere">{p.name}</div>
                  <div className="t2">
                    {p.photos.length} {p.photos.length === 1 ? "foto" : "fotos"} · ejemplo
                  </div>
                </div>
              </div>
              <div className="c-s num">{formatMoney(p.price)}</div>
              <div className="c">
                <span className={`tag ${AVAILABILITY_TONE[p.availability]}`}>{p.availability}</span>
              </div>
              <div className="c-s">
                <label className="check min-h-9">
                  <input
                    type="checkbox"
                    checked={p.active}
                    aria-label={`${p.name} activo en la tienda`}
                    onChange={() => dispatch({ type: "toggleProduct", id: p.id })}
                  />
                  <span className="small">{p.active ? "Activo" : "Inactivo"}</span>
                </label>
              </div>
              <div className="c-end min-w-[70px] justify-end">
                <Link href={`/admin/products/${p.id}/edit`} className="btn btn-s btn-sm" aria-label={`Editar ${p.name}`}>
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
      <SimulationToast />
    </div>
  );
}
