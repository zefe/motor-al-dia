"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ROLE_COOKIE, homeFor, isRole } from "@/lib/roles";

// Cambia el rol simulado. Con goHome lleva al inicio del rol elegido.
export async function setRole(role: string, goHome: boolean): Promise<void> {
  if (!isRole(role)) return;
  (await cookies()).set(ROLE_COOKIE, role, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
  if (goHome) redirect(homeFor(role));
}
