"use server";

import { cookies } from "next/headers";
import { ROLE_COOKIE, isRole } from "@/lib/roles";

// Cambia el rol simulado. No usa redirect(): en un server action vuelve a montar el layout de (app)
// y se perdería el estado simulado. Quien la llama navega desde el navegador.
export async function setRole(role: string): Promise<void> {
  if (!isRole(role)) return;
  (await cookies()).set(ROLE_COOKIE, role, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
}
