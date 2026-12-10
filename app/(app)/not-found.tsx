// 404 dentro del menú: rutas desconocidas y registros que no existen (/services/999).
import { Suspense } from "react";
import { NotAvailable } from "@/components/ui/NotAvailable";
import { homeFor } from "@/lib/roles";
import { getRole } from "@/lib/session";

export default function NotFound() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <Missing />
    </Suspense>
  );
}

async function Missing() {
  const role = await getRole();
  return (
    <NotAvailable title="No encontramos esta página" href={homeFor(role)} action="Ir al inicio">
      Revisa la dirección o vuelve al inicio.
    </NotAvailable>
  );
}
