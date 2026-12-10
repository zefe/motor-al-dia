import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkshopList } from "@/components/admin/WorkshopList";
import { RoleGate } from "@/components/shell/RoleGate";

export const metadata: Metadata = { title: "Talleres · Motor al Día" };

// Talleres de la plataforma (Admin.dc.html, «Talleres»).
export default function WorkshopsPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="admin">
        <WorkshopList />
      </RoleGate>
    </Suspense>
  );
}
