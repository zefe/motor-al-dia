// Entradas del menú por tipo de rol y títulos de la barra superior.
import { canAccess, type Role, type Section } from "@/lib/roles";

export type IconName =
  | "home"
  | "users"
  | "calendar"
  | "wrench"
  | "store"
  | "building"
  | "box"
  | "badge"
  | "clock"
  | "logout"
  | "menu"
  | "info"
  | "padlock"
  | "mail"
  | "lock"
  | "eye"
  | "eye-off"
  | "plus"
  | "arrow-right"
  | "car"
  | "search"
  | "chevron-left"
  | "chevron-right"
  | "check"
  | "alert-circle"
  | "alert-triangle"
  | "x-circle"
  | "whatsapp"
  | "user-plus"
  | "history"
  | "calendar-x"
  | "camera"
  | "image"
  | "trash"
  | "file"
  | "phone";

export type NavItem = {
  section: Section;
  href: string;
  label: string;
  shortLabel?: string;
  icon: IconName;
  group?: "mi-taller";
};

const WORKSHOP_NAV: NavItem[] = [
  { section: "dashboard", href: "/dashboard", label: "Inicio", icon: "home" },
  { section: "clients", href: "/clients", label: "Clientes", icon: "users" },
  { section: "schedule", href: "/schedule", label: "Agenda", icon: "calendar" },
  { section: "services", href: "/services", label: "Servicios", icon: "wrench" },
  { section: "store", href: "/store", label: "Tienda de escáneres", shortLabel: "Tienda", icon: "store" },
  { section: "team", href: "/team", label: "Equipo", icon: "badge", group: "mi-taller" },
  { section: "hours", href: "/hours", label: "Horarios y capacidad", shortLabel: "Horarios", icon: "clock", group: "mi-taller" },
];

const ADMIN_NAV: NavItem[] = [
  { section: "admin", href: "/admin", label: "Inicio", icon: "home" },
  { section: "admin", href: "/admin/workshops", label: "Talleres", icon: "building" },
  { section: "admin", href: "/admin/products", label: "Productos", icon: "box" },
  { section: "store", href: "/store", label: "Vista de la tienda", shortLabel: "Tienda", icon: "store" },
];

export function navFor(role: Role): NavItem[] {
  if (role === "admin") return ADMIN_NAV;
  return WORKSHOP_NAV.filter((item) => canAccess(role, item.section));
}

// Rutas sin entrada propia en el menú: se marca la primera entrada disponible para el rol
// (Main.dc.html: vehículo → Clientes si el rol lo tiene; si no, Servicios).
const ACTIVE_ALIASES: Record<string, string[]> = {
  "/vehicles": ["/clients", "/services"],
};

// Elemento activo: la entrada cuyo href es el prefijo más largo de la ruta.
export function activeHref(items: NavItem[], pathname: string): string | null {
  for (const [prefix, targets] of Object.entries(ACTIVE_ALIASES)) {
    if (pathname === prefix || pathname.startsWith(prefix + "/")) {
      return targets.find((t) => items.some((item) => item.href === t)) ?? null;
    }
  }
  let best: string | null = null;
  for (const { href } of items) {
    const matches = pathname === href || pathname.startsWith(href + "/");
    if (matches && (best === null || href.length > best.length)) best = href;
  }
  return best;
}

export const TITLES: Record<Section, string> = {
  dashboard: "Inicio",
  clients: "Clientes",
  vehicles: "Vehículos",
  schedule: "Agenda y citas",
  services: "Servicios",
  store: "Tienda de escáneres",
  team: "Equipo del taller",
  hours: "Horarios y capacidad",
  admin: "Administración de la plataforma",
};

// Título de la barra superior. El detalle del servicio tiene el suyo.
export function titleFor(pathname: string): string {
  if (/^\/services\/(?!new$)[^/]+$/.test(pathname)) return "Detalle del servicio";
  const section = sectionFromPath(pathname);
  return section ? TITLES[section] : "";
}

// Sección a partir del primer segmento de la ruta (ej. /services/1 → services).
export function sectionFromPath(pathname: string): Section | null {
  const first = pathname.split("/").filter(Boolean)[0];
  return first && first in TITLES ? (first as Section) : null;
}
