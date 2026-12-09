import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClientForm } from "@/components/clients/ClientForm";
import { RoleGate } from "@/components/shell/RoleGate";

export const metadata: Metadata = { title: "Registrar cliente · Motor al Día" };

// Alta de cliente (Clientes.dc.html, vista «Registrar / editar»).
export default function NewClientPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="clients">
        <div className="screen">
          <div className="head">
            <div className="head-t">
              <div className="crumb">
                <Link href="/clients">Clientes</Link>
                <span>›</span>
                <span>Nuevo cliente</span>
              </div>
              <h1>Registrar cliente</h1>
            </div>
          </div>
          <ClientForm />
        </div>
      </RoleGate>
    </Suspense>
  );
}
