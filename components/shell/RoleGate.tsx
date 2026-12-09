// Control de acceso por rol (Main.dc.html, «denied»). Lee la cookie: usar dentro de <Suspense>.
import type { ReactNode } from "react";
import { AccessDenied } from "@/components/shell/AccessDenied";
import { canAccess, homeFor, type Section } from "@/lib/roles";
import { getRole } from "@/lib/session";

export async function RoleGate({ section, children }: { section: Section; children: ReactNode }) {
  const role = await getRole();
  if (canAccess(role, section)) return children;
  return <AccessDenied homeHref={homeFor(role)} />;
}
