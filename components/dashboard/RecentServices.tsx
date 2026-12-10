// «Servicios recientes» del panel (Panel.dc.html).
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { RecentService } from "@/lib/mock/dashboard";
import type { ServiceStatus } from "@/lib/mock/services";

// Color de la etiqueta por estado (TAG del prototipo; el resto sigue la misma paleta).
const STATUS_TONE: Record<ServiceStatus, string> = {
  Recibido: "gray",
  "En diagnóstico": "blue",
  "Esperando autorización": "amber",
  Autorizado: "teal",
  "En reparación": "blue",
  "Listo para entrega": "green",
  Entregado: "gray",
  "No autorizado": "red",
  Cancelado: "red",
};

export function RecentServices({ services }: { services: RecentService[] }) {
  return (
    <section className="dash-panel" aria-labelledby="recent-services">
      <div className="dash-panel-head">
        <div className="flex flex-col gap-1">
          <h3 id="recent-services">Servicios recientes</h3>
          <span className="text-sm text-tx2">Seguimiento de los vehículos en el taller</span>
        </div>
        <Link href="/services" className="dash-more">
          Ver todos <Icon name="arrow-right" size={16} strokeWidth={2.4} />
        </Link>
      </div>
      {services.map((s, i) => (
        <div key={s.id} className="dash-row">
          <div className="dash-row-main">
            {/* El prototipo alterna el color del icono por fila. */}
            <div className={`dash-car ${i % 2 === 0 ? "coral" : "blue"}`}>
              <Icon name="car" size={24} />
            </div>
            <div className="flex min-w-0 flex-col gap-[2px]">
              <span className="dash-car-name">{s.car}</span>
              <span className="text-sm text-tx2">
                {s.client} · {s.plate}
              </span>
            </div>
          </div>
          <div className="dash-row-side">
            <span className={`dash-status ${STATUS_TONE[s.status]}`}>{s.status}</span>
            <Link href={`/services/${s.id}`} className="dash-detail" aria-label={`Ver detalle de ${s.car}`}>
              Ver detalle <Icon name="arrow-right" size={15} strokeWidth={2.4} />
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}
