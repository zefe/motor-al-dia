// Estado local del detalle, compartido entre pestañas. Cada acción cambia el servicio, agrega su evento
// al historial y deja un aviso. Todo es simulado: se pierde al recargar.
import type { HistoryEvent, Photo, Service, ServiceStatus, Stamp } from "@/lib/mock/services";

// Foto simulada en progreso. Vive aquí, y no en la pestaña, para que siga al volver a ella.
export type Upload = Photo & { pct: number };

export type DetailState = {
  service: Service;
  uploads: Upload[];
  simulated: HistoryEvent[]; // eventos de esta visita, del más nuevo al más antiguo
  toast: { id: number; text: string } | null;
  seq: number; // para ids únicos de lo que se agrega
};

// Quién y cuándo. Lo pone quien despacha: el reductor no lee el reloj.
export type Author = { by: string; at: Stamp };

export type DetailAction =
  | ({ type: "status"; status: ServiceStatus } & Author)
  | ({ type: "saveDiagnosis"; text: string } & Author)
  | { type: "addPhoto" }
  | ({ type: "tickUploads" } & Author)
  | ({ type: "deletePhoto"; id: string } & Author)
  | ({ type: "addNote"; text: string } & Author)
  | { type: "dismissToast" };

const UPLOAD_STEP = 20; // % por tic

export function initDetail(service: Service): DetailState {
  return { service, uploads: [], simulated: [], toast: null, seq: 0 };
}

export function serviceReducer(state: DetailState, action: DetailAction): DetailState {
  switch (action.type) {
    case "status":
      return record(withStatus(state, action.status, action.at), action, {
        title: `Estado cambiado a «${action.status}»`,
        tone: "or",
        toast: `Simulación: estado cambiado a «${action.status}». No se guardó.`,
      });
    case "saveDiagnosis": {
      const { text, by, at } = action;
      return record(patch(state, { diagnosis: { text, summary: text, by, at } }), action, {
        title: state.service.diagnosis ? "Diagnóstico actualizado" : "Diagnóstico agregado",
        tone: "bl",
        toast: "Simulación: diagnóstico guardado.",
      });
    }
    case "addPhoto": {
      const seq = state.seq + 1;
      const upload: Upload = { id: `sim-photo-${seq}`, caption: "Foto nueva (ejemplo)", pct: 0 };
      return { ...state, seq, uploads: [...state.uploads, upload] };
    }
    case "tickUploads": {
      const uploads = state.uploads.map((u) => ({ ...u, pct: Math.min(100, u.pct + UPLOAD_STEP) }));
      const done: Photo[] = uploads.filter((u) => u.pct === 100).map(({ id, caption }) => ({ id, caption }));
      const next = { ...state, uploads: uploads.filter((u) => u.pct < 100) };
      if (done.length === 0) return next;
      return record(patch(next, { photos: [...state.service.photos, ...done] }), action, {
        title: done.length === 1 ? "Fotografía agregada" : `Fotografías agregadas (${done.length})`,
        tone: "bl",
        toast: "Simulación: fotografía agregada.",
      });
    }
    case "deletePhoto":
      return record(
        patch(state, { photos: state.service.photos.filter((p) => p.id !== action.id) }),
        action,
        { title: "Fotografía eliminada", tone: "rd", toast: "Simulación: fotografía eliminada." },
      );
    case "addNote": {
      const { text, by, at } = action;
      const note = { id: `sim-note-${state.seq + 1}`, text, by, at };
      return record(patch(state, { notes: [...state.service.notes, note] }), action, {
        title: "Nota agregada",
        tone: "bl",
        toast: "Simulación: nota agregada.",
      });
    }
    case "dismissToast":
      return { ...state, toast: null };
  }
}

function patch(state: DetailState, changes: Partial<Service>): DetailState {
  return { ...state, service: { ...state.service, ...changes } };
}

function withStatus(state: DetailState, status: ServiceStatus, at: Stamp): DetailState {
  return patch(state, { status, deliveredOn: status === "Entregado" ? at.date : null });
}

function record(
  state: DetailState,
  { by, at }: Author,
  { title, tone, toast }: Pick<HistoryEvent, "title" | "tone"> & { toast: string },
): DetailState {
  const seq = state.seq + 1;
  return {
    ...state,
    seq,
    simulated: [{ id: `sim-${seq}`, title, tone, at, by }, ...state.simulated],
    toast: { id: seq, text: toast },
  };
}
