// Roles simulados y mapa de acceso por sección (copiado de allowed() en Main.dc.html).

export type Role = "owner" | "receptionist" | "mechanic" | "admin";

export type Section =
  | "dashboard"
  | "clients"
  | "vehicles"
  | "schedule"
  | "services"
  | "store"
  | "team"
  | "hours"
  | "admin";

export const ROLES: readonly Role[] = ["owner", "receptionist", "mechanic", "admin"];

export const DEFAULT_ROLE: Role = "owner";

export const ROLE_COOKIE = "mad-role";

export const ACCESS: Record<Role, Section[]> = {
  admin: ["admin", "store"],
  owner: ["dashboard", "clients", "vehicles", "schedule", "services", "hours", "team", "store"],
  receptionist: ["dashboard", "clients", "vehicles", "schedule", "services"],
  mechanic: ["dashboard", "services", "vehicles"],
};

export const USERS: Record<Role, { name: string; firstName: string; roleLabel: string; initials: string }> = {
  owner: { name: "Ricardo Flores", firstName: "Ricardo", roleLabel: "Dueño", initials: "RF" },
  receptionist: { name: "Paola Medina", firstName: "Paola", roleLabel: "Recepcionista", initials: "PM" },
  mechanic: { name: "José Luis Ramos", firstName: "José Luis", roleLabel: "Mecánico", initials: "JR" },
  admin: { name: "Equipo Motor al Día", firstName: "Equipo", roleLabel: "Administrador", initials: "MD" },
};

// Nombre bajo el logo y en la barra superior.
export function orgNameFor(role: Role): string {
  return role === "admin" ? "Panel de la plataforma" : "Taller Mecánico El Pistón";
}

// Etiquetas del selector «Ver como».
export const ROLE_OPTIONS: Record<Role, string> = {
  owner: "Dueño del taller",
  receptionist: "Recepcionista",
  mechanic: "Mecánico",
  admin: "Administrador de la plataforma",
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function canAccess(role: Role, section: Section): boolean {
  return ACCESS[role].includes(section);
}

export function homeFor(role: Role): string {
  return role === "admin" ? "/admin" : "/dashboard";
}
