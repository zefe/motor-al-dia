import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGate } from "@/components/shell/RoleGate";
import { getRole } from "@/lib/session";
import { USERS } from "@/lib/roles";

export const metadata: Metadata = { title: "Inicio · Motor al Día" };

// Panel de inicio (Panel.dc.html). Por ahora solo el encabezado.
export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="dashboard">
        <div className="screen">
          <div className="head">
            <div className="head-t">
              <span className="faint">Martes 24 de noviembre</span>
              <Greeting />
            </div>
          </div>
        </div>
      </RoleGate>
    </Suspense>
  );
}

async function Greeting() {
  const role = await getRole();
  return <h1>Buenos días, {USERS[role].firstName}</h1>;
}
