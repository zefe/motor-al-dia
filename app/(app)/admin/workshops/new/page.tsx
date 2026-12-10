import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkshopForm } from "@/components/admin/WorkshopForm";
import { RoleGate } from "@/components/shell/RoleGate";
import { formatMonthShort } from "@/lib/date";
import { getToday } from "@/lib/session";

export const metadata: Metadata = { title: "Registrar taller · Motor al Día" };

// Registrar un taller y, en la misma ruta, la confirmación del correo (Admin.dc.html).
export default function NewWorkshopPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="admin">
        <NewWorkshop />
      </RoleGate>
    </Suspense>
  );
}

async function NewWorkshop() {
  return <WorkshopForm since={formatMonthShort(await getToday())} />;
}
