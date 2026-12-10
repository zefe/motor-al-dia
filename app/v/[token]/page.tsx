import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerShell, CustomerView, LinkUnavailable } from "@/components/customer/CustomerView";
import { getClient, getVehicle } from "@/lib/mock/clients";
import { isClosed, serviceByToken } from "@/lib/mock/services";
import { getToday } from "@/lib/session";
import { WORKSHOP } from "@/lib/workshop";

// Enlace privado: fuera de los buscadores.
export const metadata: Metadata = {
  title: `Tu servicio · ${WORKSHOP.name}`,
  robots: { index: false, follow: false },
};

// Vista del cliente (VistaCliente.dc.html). Ruta pública: sin menú, sin rol y siempre con los datos base.
export default function CustomerPage({ params }: PageProps<"/v/[token]">) {
  return (
    <CustomerShell>
      <Suspense fallback={null}>
        <CustomerService params={params} />
      </Suspense>
    </CustomerShell>
  );
}

async function CustomerService({ params }: Pick<PageProps<"/v/[token]">, "params">) {
  const { token } = await params;
  const service = serviceByToken(token, await getToday());
  const vehicle = service && getVehicle(service.vehicleId);
  const client = vehicle && getClient(vehicle.clientId);
  if (!service || !vehicle || !client || isClosed(service.status)) return <LinkUnavailable />;
  return <CustomerView service={service} vehicle={vehicle} client={client} />;
}
