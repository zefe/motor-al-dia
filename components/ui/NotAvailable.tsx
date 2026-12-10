// Tarjeta vacía para algo que no existe o no se puede abrir, con un botón para volver a la lista.
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/lib/nav";

type NotAvailableProps = {
  title: string;
  children: ReactNode;
  href: string;
  action: string; // «Volver al equipo»
  icon?: IconName;
};

export function NotAvailable({ title, children, href, action, icon = "search" }: NotAvailableProps) {
  return (
    <div className="screen">
      <div className="card">
        <div className="empty">
          <div className="ico">
            <Icon name={icon} size={26} />
          </div>
          <h3 className="text-tx">{title}</h3>
          <p>{children}</p>
          <Link href={href} className="btn btn-s">
            {action}
          </Link>
        </div>
      </div>
    </div>
  );
}
