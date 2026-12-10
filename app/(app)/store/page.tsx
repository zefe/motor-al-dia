import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGate } from "@/components/shell/RoleGate";
import { StoreCatalog } from "@/components/store/StoreCatalog";
import { getRole } from "@/lib/session";

export const metadata: Metadata = { title: "Tienda de escáneres · Motor al Día" };

// Catálogo de la tienda (Tienda.dc.html). El administrador la ve como vista previa.
export default function StorePage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="store">
        <Store />
      </RoleGate>
    </Suspense>
  );
}

async function Store() {
  const role = await getRole();
  return <StoreCatalog preview={role === "admin"} />;
}
