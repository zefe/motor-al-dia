import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGate } from "@/components/shell/RoleGate";
import { TeamForm } from "@/components/team/TeamForm";

export const metadata: Metadata = { title: "Editar usuario · Motor al Día" };

// Edición de una persona del taller: mismo formulario que el alta, con los datos precargados.
export default function EditMemberPage({ params }: PageProps<"/team/[id]/edit">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="team">
        <EditMember params={params} />
      </RoleGate>
    </Suspense>
  );
}

async function EditMember({ params }: Pick<PageProps<"/team/[id]/edit">, "params">) {
  const { id } = await params;
  return <TeamForm id={id} />;
}
