"use client";
// Catálogo de la tienda (Tienda.dc.html): solo los productos activos, en el orden del estado.
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";
import { ProductCard } from "@/components/store/ProductCard";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";

export function StoreCatalog({ preview }: { preview: boolean }) {
  const { state } = useSimulation();
  const products = state.products.filter((p) => p.active);

  return (
    <div className="screen">
      {preview && <PreviewAlert />}
      <div className="head">
        <div className="head-t">
          <h1>Tienda de escáneres</h1>
          <span className="muted">
            Equipos de diagnóstico seleccionados por Motor al Día. Consulta disponibilidad y precio por WhatsApp.
          </span>
        </div>
      </div>
      <Alert variant="warn" icon="info">
        Productos y precios <b className="inline">ficticios de ejemplo</b>. No hay carrito ni pagos en línea.
      </Alert>
      {products.length === 0 ? (
        <div className="card">
          <div className="empty">
            <div className="ico">
              <Icon name="store" size={26} />
            </div>
            <h3 className="text-tx">No hay productos por ahora</h3>
          </div>
        </div>
      ) : (
        <div className="grid-auto grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} href={`/store/${p.id}`} />
          ))}
        </div>
      )}
      <SimulationToast />
    </div>
  );
}

// Aviso del administrador: ve la tienda como los talleres.
export function PreviewAlert() {
  return (
    <Alert variant="info" icon="eye" title="Vista previa">
      Así ven la tienda los talleres. Solo aparecen los productos activos.
    </Alert>
  );
}
