"use client";

// Menú lateral de escritorio (Main.dc.html). Las entradas dependen del rol; la activa sale de la ruta.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoFull } from "@/components/brand/Logo";
import { Icon } from "@/components/ui/Icon";
import { activeHref, navFor } from "@/lib/nav";
import { USERS, orgNameFor, type Role } from "@/lib/roles";

export function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const items = navFor(role);
  const active = activeHref(items, pathname);
  const user = USERS[role];
  const firstGroupIndex = items.findIndex((item) => item.group === "mi-taller");

  return (
    <aside className="side">
      <div className="flex flex-col items-start gap-2 px-2 pt-1 pb-[18px]">
        <LogoFull className="text-[21px]" />
        <span className="pl-[2px] text-[12.5px] text-tx3">{orgNameFor(role)}</span>
      </div>

      <nav aria-label="Secciones" className="contents">
        {items.map((item, i) => (
          <div key={item.href} className="contents">
            {i === firstGroupIndex && <div className="nav-sec">Mi taller</div>}
            <Link
              href={item.href}
              className={`nav${item.href === active ? " on" : ""}`}
              aria-current={item.href === active ? "page" : undefined}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          </div>
        ))}
      </nav>

      <div className="side-foot">
        <div className="av">{user.initials}</div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">{user.name}</div>
          <div className="faint">{user.roleLabel}</div>
        </div>
        <Link href="/login" className="btn btn-g btn-icon" aria-label="Cerrar sesión">
          <Icon name="logout" />
        </Link>
      </div>
    </aside>
  );
}
