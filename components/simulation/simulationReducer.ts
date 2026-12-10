// Estado simulado que comparten las rutas de la app: equipo, talleres, productos y horarios.
// Cada acción deja su aviso, salvo registrar un taller, que tiene su propia confirmación.
// Vive en memoria: se conserva al navegar y al cambiar «Ver como», y se pierde al recargar.
import { BASE_HOURS, type WorkshopHours } from "@/lib/mock/hours";
import { PRODUCTS, type Product } from "@/lib/mock/products";
import { TEAM, type TeamMember } from "@/lib/mock/team";
import { WORKSHOPS, type Workshop } from "@/lib/mock/workshops";

export type SimulationState = {
  team: TeamMember[];
  workshops: Workshop[];
  products: Product[];
  hours: WorkshopHours; // lo último guardado
  toast: { id: number; text: string } | null;
  nextId: number; // ids de lo creado: "n1", "n2"…
};

// Lo que captura cada formulario. Llega ya validado y sin espacios en los extremos.
export type MemberData = Pick<TeamMember, "name" | "email" | "role">;
export type WorkshopData = Pick<Workshop, "name" | "owner" | "email" | "phone" | "city">;
export type ProductData = Pick<Product, "name" | "short" | "price" | "availability" | "photos" | "active">;

export type SimulationAction =
  | { type: "inviteMember"; data: MemberData }
  // active: lo elegido en «Estado». Un invitado que sigue en «Activo» conserva su invitación.
  | { type: "updateMember"; id: string; data: MemberData; active: boolean }
  | { type: "deactivateMember"; id: string }
  | { type: "reactivateMember"; id: string }
  | { type: "resendInvitation"; id: string }
  | { type: "saveHours"; hours: WorkshopHours }
  // since: «dic 2026». Lo pone quien despacha: el reductor no lee el reloj.
  | { type: "registerWorkshop"; data: WorkshopData; since: string }
  | { type: "updateWorkshop"; id: string; data: WorkshopData }
  | { type: "setWorkshopAccess"; id: string; active: boolean; notify: boolean }
  | { type: "resendConfirmation"; id: string }
  | { type: "createProduct"; data: ProductData }
  | { type: "updateProduct"; id: string; data: ProductData }
  | { type: "toggleProduct"; id: string }
  | { type: "dismissToast" };

export const INITIAL_SIMULATION: SimulationState = {
  team: TEAM,
  workshops: WORKSHOPS,
  products: PRODUCTS,
  hours: BASE_HOURS,
  toast: null,
  nextId: 1,
};

export function simulationReducer(state: SimulationState, action: SimulationAction): SimulationState {
  switch (action.type) {
    case "inviteMember":
      return notify(
        {
          ...state,
          team: [...state.team, { id: `n${state.nextId}`, ...action.data, status: "invited" }],
          nextId: state.nextId + 1,
        },
        "Simulación: invitación preparada. No se envió ningún correo.",
      );

    case "updateMember": {
      const member = find(state.team, action.id);
      if (!member) return state;
      const kept = member.status === "invited" ? "invited" : "active";
      return notify(
        {
          ...state,
          team: patch(state.team, action.id, { ...action.data, status: action.active ? kept : "inactive" }),
        },
        "Simulación: cambios guardados.",
      );
    }

    case "deactivateMember":
      return notify(
        { ...state, team: patch(state.team, action.id, { status: "inactive" }) },
        "Simulación: usuario desactivado.",
      );

    case "reactivateMember": {
      const member = find(state.team, action.id);
      if (!member) return state;
      return notify(
        { ...state, team: patch(state.team, action.id, { status: "active" }) },
        `Simulación: ${member.name} reactivado.`,
      );
    }

    case "resendInvitation": {
      const member = find(state.team, action.id);
      if (!member) return state;
      return notify(
        state,
        `Simulación: se reenvió la invitación a ${member.email}. No se envió ningún correo.`,
      );
    }

    case "saveHours":
      return notify(
        { ...state, hours: action.hours },
        "Simulación: horarios guardados. No se modificó la agenda real.",
      );

    case "registerWorkshop":
      return {
        ...state,
        workshops: [
          {
            id: `n${state.nextId}`,
            ...action.data,
            since: action.since,
            status: "pending",
            sentNote: "Correo enviado ahora",
          },
          ...state.workshops,
        ],
        nextId: state.nextId + 1,
      };

    case "updateWorkshop":
      return notify(
        { ...state, workshops: patch(state.workshops, action.id, action.data) },
        "Simulación: cambios guardados.",
      );

    case "setWorkshopAccess": {
      const workshop = find(state.workshops, action.id);
      if (!workshop) return state;
      const done = action.active ? "activado" : "desactivado";
      const mail = action.notify ? " Se avisaría al dueño por correo." : "";
      return notify(
        {
          ...state,
          workshops: patch(state.workshops, action.id, { status: action.active ? "active" : "inactive" }),
        },
        `Simulación: ${workshop.name} ${done}.${mail}`,
      );
    }

    case "resendConfirmation": {
      const workshop = find(state.workshops, action.id);
      if (!workshop) return state;
      return notify(
        { ...state, workshops: patch(state.workshops, action.id, { sentNote: "Correo reenviado ahora" }) },
        `Simulación: se reenvió el correo de confirmación a ${workshop.email}.`,
      );
    }

    case "createProduct":
      return notify(
        {
          ...state,
          products: [...state.products, { id: `n${state.nextId}`, ...action.data, long: "", includes: "" }],
          nextId: state.nextId + 1,
        },
        "Simulación: producto guardado. No se publicó nada.",
      );

    case "updateProduct":
      return notify(
        { ...state, products: patch(state.products, action.id, action.data) },
        "Simulación: producto guardado. No se publicó nada.",
      );

    case "toggleProduct": {
      const product = find(state.products, action.id);
      if (!product) return state;
      return notify(
        { ...state, products: patch(state.products, action.id, { active: !product.active }) },
        `Simulación: ${product.name} ${product.active ? "desactivado" : "activado"}.`,
      );
    }

    case "dismissToast":
      return { ...state, toast: null };
  }
}

function find<T extends { id: string }>(list: T[], id: string): T | undefined {
  return list.find((item) => item.id === id);
}

function patch<T extends { id: string }>(list: T[], id: string, changes: Partial<T>): T[] {
  return list.map((item) => (item.id === id ? { ...item, ...changes } : item));
}

function notify(state: SimulationState, text: string): SimulationState {
  return { ...state, toast: { id: (state.toast?.id ?? 0) + 1, text } };
}
