import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGate } from "@/components/shell/RoleGate";
import { ProductDetail } from "@/components/store/ProductDetail";
import { getRole } from "@/lib/session";

export const metadata: Metadata = { title: "Producto · Motor al Día" };

// Detalle de un producto de la tienda (Tienda.dc.html).
export default function ProductPage({ params }: PageProps<"/store/[id]">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="store">
        <Detail params={params} />
      </RoleGate>
    </Suspense>
  );
}

async function Detail({ params }: Pick<PageProps<"/store/[id]">, "params">) {
  const [{ id }, role] = await Promise.all([params, getRole()]);
  return <ProductDetail id={id} preview={role === "admin"} />;
}
