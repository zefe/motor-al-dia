import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkshopForm } from "@/components/admin/WorkshopForm";
import { RoleGate } from "@/components/shell/RoleGate";

export const metadata: Metadata = { title: "Editar taller · Motor al Día" };

// Edición de un taller: mismo formulario que el alta, con los datos precargados.
export default function EditWorkshopPage({ params }: PageProps<"/admin/workshops/[id]/edit">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="admin">
        <EditWorkshop params={params} />
      </RoleGate>
    </Suspense>
  );
}

async function EditWorkshop({ params }: Pick<PageProps<"/admin/workshops/[id]/edit">, "params">) {
  const { id } = await params;
  return <WorkshopForm id={id} />;
}
