"use client";

// Barra superior del shell (Main.dc.html): marca en celular, título de la sección y usuario.
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/brand/Logo";
import { TITLES, sectionFromPath } from "@/lib/nav";
import { USERS, orgNameFor, type Role } from "@/lib/roles";

export function TopBar({ role }: { role: Role }) {
  const section = sectionFromPath(usePathname());
  const user = USERS[role];

  return (
    <header className="top">
      <div className="top-l">
        <div className="mob-brand items-center">
          <LogoMark className="h-9 w-auto" label="Motor al Día" />
        </div>
        <div>
          <div className="font-display text-base font-semibold">{section ? TITLES[section] : ""}</div>
          <div className="faint">{orgNameFor(role)}</div>
        </div>
      </div>
      <div className="row">
        <span className="tag t-orange hide-m">{user.roleLabel}</span>
        <div className="av h-9 w-9">{user.initials}</div>
      </div>
    </header>
  );
}
