// Control de acceso por rol (Main.dc.html, «denied»). Lee la cookie: usar dentro de <Suspense>.
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { canAccess, homeFor, type Section } from "@/lib/roles";
import { getRole } from "@/lib/session";

export async function RoleGate({ section, children }: { section: Section; children: ReactNode }) {
  const role = await getRole();
  if (canAccess(role, section)) return children;

  return (
    <div className="screen">
      <div className="card">
        <div className="empty">
          <div className="ico">
            <Icon name="padlock" size={26} />
          </div>
          <h3 className="text-tx">Esta sección no está disponible para tu rol</h3>
          <p>Pide al dueño del taller que te dé acceso si lo necesitas.</p>
          <Link href={homeFor(role)} className="btn btn-s">
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
