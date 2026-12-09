// Stub para toda ruta del shell que aún no existe (/clients, /services/1, /admin…).
// Las rutas concretas de specs futuros tienen prioridad sobre este catch-all; SPEC 04 lo elimina.
import { Suspense } from "react";
import { ComingSoon } from "@/components/shell/ComingSoon";
import { RoleGate } from "@/components/shell/RoleGate";
import { TITLES, sectionFromPath } from "@/lib/nav";
import { homeFor } from "@/lib/roles";
import { getRole } from "@/lib/session";

export default function PendingPage({ params }: PageProps<"/[...pending]">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <Pending params={params} />
    </Suspense>
  );
}

async function Pending({ params }: { params: PageProps<"/[...pending]">["params"] }) {
  const { pending } = await params;
  const section = sectionFromPath("/" + pending.join("/"));
  const role = await getRole();
  const stub = <ComingSoon title={section ? TITLES[section] : undefined} homeHref={homeFor(role)} />;

  // La sección (primer segmento) decide el acceso; un segmento desconocido muestra el stub sin control.
  return section ? <RoleGate section={section}>{stub}</RoleGate> : stub;
}
