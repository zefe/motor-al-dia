import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { RoleGate } from "@/components/shell/RoleGate";

export const metadata: Metadata = { title: "Nuevo producto · Motor al Día" };

// Alta de un producto de la tienda (Admin.dc.html, «Crear / editar producto»).
export default function NewProductPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="admin">
        <ProductForm />
      </RoleGate>
    </Suspense>
  );
}
