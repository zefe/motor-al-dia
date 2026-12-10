import type { Metadata } from "next";
import { Suspense } from "react";
import { HoursForm } from "@/components/hours/HoursForm";
import { RoleGate } from "@/components/shell/RoleGate";

export const metadata: Metadata = { title: "Horarios y capacidad · Motor al Día" };

// Horarios y capacidad del taller (Horarios.dc.html).
export default function HoursPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <RoleGate section="hours">
        <HoursForm />
      </RoleGate>
    </Suspense>
  );
}
