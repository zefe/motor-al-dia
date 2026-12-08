// Rol simulado leído de la cookie. Es una Request-time API: llamar dentro de <Suspense>.
import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_ROLE, ROLE_COOKIE, isRole, type Role } from "@/lib/roles";

export async function getRole(): Promise<Role> {
  const value = (await cookies()).get(ROLE_COOKIE)?.value;
  return isRole(value) ? value : DEFAULT_ROLE;
}
