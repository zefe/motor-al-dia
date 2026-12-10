// Rol simulado leído de la cookie. Es una Request-time API: llamar dentro de <Suspense>.
import "server-only";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { todayISO } from "@/lib/date";
import { DEFAULT_ROLE, ROLE_COOKIE, isRole, type Role } from "@/lib/roles";

export async function getRole(): Promise<Role> {
  const value = (await cookies()).get(ROLE_COOKIE)?.value;
  return isRole(value) ? value : DEFAULT_ROLE;
}

// Fecha de hoy en la zona del taller, leída en cada petición.
// Con cacheComponents, `new Date()` durante el prerender es un error: connection() lo difiere a request time.
export async function getToday(): Promise<string> {
  await connection();
  return todayISO();
}

// Dominio donde corre la app, «https://ejemplo.mx», para armar enlaces completos.
export async function getOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
