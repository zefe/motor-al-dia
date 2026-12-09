// Tarjeta «Esta sección no está disponible para tu rol» (Main.dc.html, «denied»).
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export function AccessDenied({ homeHref }: { homeHref: string }) {
  return (
    <div className="screen">
      <div className="card">
        <div className="empty">
          <div className="ico">
            <Icon name="padlock" size={26} />
          </div>
          <h3 className="text-tx">Esta sección no está disponible para tu rol</h3>
          <p>Pide al dueño del taller que te dé acceso si lo necesitas.</p>
          <Link href={homeHref} className="btn btn-s">
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
