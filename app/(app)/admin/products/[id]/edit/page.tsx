import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { RoleGate } from "@/components/shell/RoleGate";

export const metadata: Metadata = { title: "Editar producto · Motor al Día" };

// Edición de un producto: mismo formulario que el alta, con los datos precargados.
export default function EditProductPage({ params }: PageProps<"/admin/products/[id]/edit">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="admin">
        <EditProduct params={params} />
      </RoleGate>
    </Suspense>
  );
}

async function EditProduct({ params }: Pick<PageProps<"/admin/products/[id]/edit">, "params">) {
  const { id } = await params;
  return <ProductForm id={id} />;
}
