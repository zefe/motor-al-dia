import type { Metadata } from "next";
import { LogoFull } from "@/components/brand/Logo";

export const metadata: Metadata = { title: "Iniciar sesión · Motor al Día" };

// Pantalla de acceso (Acceso.dc.html). Paso 3: solo el logo; el formulario llega en el paso 4.
export default function LoginPage() {
  return (
    <main className="flex min-h-[calc(100vh-34px)] items-center justify-center bg-[#0D0E15]">
      <LogoFull className="text-[36px]" />
    </main>
  );
}
