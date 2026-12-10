import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHome } from "@/components/admin/AdminHome";
import { RoleGate } from "@/components/shell/RoleGate";

export const metadata: Metadata = { title: "Administración · Motor al Día" };

// Inicio del administrador de la plataforma (Admin.dc.html, «Inicio»).
export default function AdminPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="admin">
        <AdminHome />
      </RoleGate>
    </Suspense>
  );
}
