// Stub para las pantallas del shell que llegan en specs posteriores (SPEC 02–04).
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export function ComingSoon({ title, homeHref }: { title?: string; homeHref: string }) {
  return (
    <div className="screen">
      <div className="card">
        <div className="empty">
          <div className="ico">
            <Icon name="wrench" size={26} />
          </div>
          <h3 className="text-tx">Pantalla en construcción</h3>
          <p>
            {title ? `«${title}» todavía` : "Esta pantalla todavía"} no está disponible en esta versión del
            prototipo.
          </p>
          <Link href={homeHref} className="btn btn-s">
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
