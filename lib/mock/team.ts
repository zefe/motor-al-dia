// Equipo ficticio del taller (Equipo.dc.html).
// Son los datos base: los cambios simulados viven en el contexto de simulación.
export type TeamRole = "Dueño" | "Recepcionista" | "Mecánico";
export type TeamStatus = "owner" | "active" | "invited" | "inactive";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  status: TeamStatus;
};

export const TEAM: TeamMember[] = [
  { id: "1", name: "Ricardo Flores", email: "ricardo@elpiston.mx", role: "Dueño", status: "owner" },
  { id: "2", name: "Paola Medina", email: "paola.medina@elpiston.mx", role: "Recepcionista", status: "active" },
  { id: "3", name: "José Luis Ramos", email: "joseluis@elpiston.mx", role: "Mecánico", status: "active" },
  { id: "4", name: "Andrea Solís", email: "andrea.solis@elpiston.mx", role: "Recepcionista", status: "invited" },
  { id: "5", name: "Daniel Castro", email: "daniel.castro@elpiston.mx", role: "Mecánico", status: "inactive" },
];
