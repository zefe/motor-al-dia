import type { Metadata } from "next";
import { Suspense } from "react";
import { getRole } from "@/lib/session";
import { USERS } from "@/lib/roles";

export const metadata: Metadata = { title: "Inicio · Motor al Día" };

// Panel de inicio (Panel.dc.html). Paso 5: solo el encabezado.
export default function DashboardPage() {
  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <span className="faint">Martes 24 de noviembre</span>
          <Suspense fallback={<h1>Buenos días</h1>}>
            <Greeting />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function Greeting() {
  const role = await getRole();
  return <h1>Buenos días, {USERS[role].firstName}</h1>;
}
