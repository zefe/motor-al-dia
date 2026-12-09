import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClientForm } from "@/components/clients/ClientForm";
import { RoleGate } from "@/components/shell/RoleGate";
import { getClient } from "@/lib/mock/clients";

export const metadata: Metadata = { title: "Editar cliente · Motor al Día" };

// Edición de cliente: mismo formulario que el alta, con los datos precargados.
export default function EditClientPage({ params }: PageProps<"/clients/[id]/edit">) {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="clients">
        <EditClient params={params} />
      </RoleGate>
    </Suspense>
  );
}

async function EditClient({ params }: Pick<PageProps<"/clients/[id]/edit">, "params">) {
  const { id } = await params;
  const client = getClient(id);
  if (!client) notFound();

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            <Link href="/clients">Clientes</Link>
            <span>›</span>
            <Link href={`/clients/${client.id}`}>{client.name}</Link>
            <span>›</span>
            <span>Editar</span>
          </div>
          <h1>Editar cliente</h1>
        </div>
      </div>
      <ClientForm key={client.id} client={{ id: client.id, name: client.name, phone: client.phone }} />
    </div>
  );
}
