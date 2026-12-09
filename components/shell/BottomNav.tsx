"use client";

// Barra inferior en celular y hoja «Más» (Main.dc.html). Solo se ve con el contenedor ≤ 900 px.
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { activeHref, navFor } from "@/lib/nav";
import { USERS, type Role } from "@/lib/roles";

export function BottomNav({ role }: { role: Role }) {
  const pathname = usePathname();
  // La hoja se abre «en» una ruta: al navegar a otra queda cerrada sin efectos extra.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const close = () => setOpenAt(null);

  const items = navFor(role);
  const active = activeHref(items, pathname);
  // Igual que el prototipo: con más de 4 secciones caben 3 accesos + «Más».
  const quick = items.slice(0, items.length > 4 ? 3 : 4);

  return (
    <>
      <nav className="bnav" aria-label="Navegación principal">
        {quick.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={item.href === active ? "on" : undefined}
            aria-current={item.href === active ? "page" : undefined}
          >
            <Icon name={item.icon} size={22} />
            <span>{item.shortLabel ?? item.label}</span>
          </Link>
        ))}
        <button
          type="button"
          className={open ? "on" : undefined}
          onClick={() => setOpenAt(pathname)}
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <Icon name="menu" size={22} />
          <span>Más</span>
        </button>
      </nav>

      {open && (
        <div className="sheet-back" onClick={close} onKeyDown={(e) => e.key === "Escape" && close()}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grab" aria-hidden="true" />
            <div className="between px-2 pb-2">
              <h3>Menú</h3>
              <span className="tag t-orange">{USERS[role].roleLabel}</span>
            </div>
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav min-h-[52px]${item.href === active ? " on" : ""}`}
                aria-current={item.href === active ? "page" : undefined}
                autoFocus={item.href === active}
              >
                {item.label}
              </Link>
            ))}
            <div className="hr my-2" />
            <Link href="/login" className="nav min-h-[52px]">
              Cerrar sesión
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
