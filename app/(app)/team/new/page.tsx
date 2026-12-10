import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGate } from "@/components/shell/RoleGate";
import { TeamForm } from "@/components/team/TeamForm";

export const metadata: Metadata = { title: "Agregar usuario · Motor al Día" };

// Invitar a una persona del taller (Equipo.dc.html, vista «Formulario»).
export default function NewMemberPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="team">
        <TeamForm />
      </RoleGate>
    </Suspense>
  );
}
