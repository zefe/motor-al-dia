import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGate } from "@/components/shell/RoleGate";
import { TeamList } from "@/components/team/TeamList";

export const metadata: Metadata = { title: "Equipo · Motor al Día" };

// Equipo del taller (Equipo.dc.html, vista «Lista»).
export default function TeamPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="team">
        <TeamList />
      </RoleGate>
    </Suspense>
  );
}
