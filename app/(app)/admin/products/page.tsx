import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductList } from "@/components/admin/ProductList";
import { RoleGate } from "@/components/shell/RoleGate";

export const metadata: Metadata = { title: "Productos · Motor al Día" };

// Productos de la tienda (Admin.dc.html, «Productos»).
export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="admin">
        <ProductList />
      </RoleGate>
    </Suspense>
  );
}
