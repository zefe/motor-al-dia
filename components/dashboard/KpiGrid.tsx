// Indicadores del panel (Panel.dc.html). Cada tarjeta lleva a su sección.
import Link from "next/link";
import type { Kpi } from "@/lib/mock/dashboard";

export function KpiGrid({ kpis }: { kpis: Kpi[] }) {
  return (
    <div className="dash-kpis">
      {kpis.map((kpi) => (
        <Link key={kpi.label} href={kpi.href} className={`dash-kpi ${kpi.tone}`}>
          <span className="l">{kpi.label}</span>
          <span className="v num">{kpi.value}</span>
          <span className="h">{kpi.hint}</span>
        </Link>
      ))}
    </div>
  );
}
