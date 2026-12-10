// Estado local del detalle, compartido entre pestañas. Cada acción cambia el servicio, agrega su evento
// al historial y deja un aviso. Todo es simulado: se pierde al recargar.
import { formatMoney, formatMoneyCents } from "@/lib/format";
import type {
  HistoryEvent,
  Payment,
  Photo,
  QuoteAnswer,
  QuoteLine,
  QuoteVersion,
  Service,
  ServiceStatus,
  Stamp,
} from "@/lib/mock/services";
import { isClosed } from "@/lib/mock/services";
import { totals } from "@/lib/service-totals";

// Foto simulada en progreso. Vive aquí, y no en la pestaña, para que siga al volver a ella.
export type Upload = Photo & { pct: number };

export type MessageKind = "quote" | "ready";

export type DetailState = {
  service: Service;
  // expired: el servicio ya venía cerrado en los datos. Un cierre simulado no vence el enlace.
  link: { token: string; previous: string | null; expired: boolean };
  // Mensaje de WhatsApp: kind null → el que toca por estado; edits guarda solo lo escrito a mano.
  message: { kind: MessageKind | null; edits: Partial<Record<MessageKind, string>> };
  uploads: Upload[];
  simulated: HistoryEvent[]; // eventos de esta visita, del más nuevo al más antiguo
  toast: { id: number; text: string } | null;
  seq: number; // para ids únicos de lo que se agrega
};

// Quién y cuándo. Lo pone quien despacha: el reductor no lee el reloj.
export type Author = { by: string; at: Stamp };

export type NewLine = Pick<QuoteLine, "kind" | "description" | "qty" | "unitPrice">;

export type NewPayment = Pick<Payment, "amount" | "date" | "method" | "note">;

export type DetailAction =
  | ({ type: "status"; status: ServiceStatus } & Author)
  | ({ type: "saveDiagnosis"; text: string } & Author)
  | { type: "addPhoto" }
  | ({ type: "tickUploads" } & Author)
  | ({ type: "deletePhoto"; id: string } & Author)
  | ({ type: "addNote"; text: string } & Author)
  | ({ type: "createQuote" } & Author)
  | ({ type: "addLine"; line: NewLine } & Author)
  | ({ type: "newVersion" } & Author)
  // answeredAt: cuándo respondió el cliente; `at` es cuándo se registra.
  | ({ type: "answerQuote"; answer: Pick<QuoteAnswer, "accepted" | "channel" | "note">; answeredAt: Stamp } & Author)
  | ({ type: "addPayment"; payment: NewPayment } & Author)
  | { type: "pickMessage"; kind: MessageKind }
  | { type: "editMessage"; kind: MessageKind; text: string }
  | ({ type: "messageSent"; kind: MessageKind } & Author)
  // deliveredAt: cuándo se entregó; `at` es cuándo se registra.
  | ({ type: "deliver"; receivedBy: string; deliveredAt: Stamp } & Author)
  | ({ type: "renewLink" } & Author)
  | { type: "notify"; text: string }
  | { type: "dismissToast" };

const UPLOAD_STEP = 20; // % por tic

const PAID_WITH: Record<Payment["method"], string> = {
  Efectivo: "en efectivo",
  Transferencia: "por transferencia",
  "Tarjeta (terminal del taller)": "con tarjeta",
};

export function initDetail(service: Service): DetailState {
  return {
    service,
    link: { token: service.token, previous: null, expired: isClosed(service.status) },
    message: { kind: null, edits: {} },
    uploads: [],
    simulated: [],
    toast: null,
    seq: 0,
  };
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
    case "createQuote": {
      if (state.service.quotes.length > 0) return state;
      return record(patch(state, { quotes: [{ version: 1, lines: [], sentAt: null, answer: null }] }), action, {
        title: "Presupuesto v1 creado",
        tone: "or",
        toast: "Simulación: presupuesto creado. No se guardó.",
      });
    }
    case "addLine": {
      const current = openQuote(state);
      if (!current) return state;
      const line: QuoteLine = { id: `sim-line-${state.seq + 1}`, ...action.line, addedIn: current.version };
      return record(withCurrent(state, { ...current, lines: [...current.lines, line] }), action, {
        title: `Concepto agregado al presupuesto v${current.version} · ${line.description}`,
        tone: "or",
        toast: "Simulación: concepto agregado. No se guardó.",
      });
    }
    case "newVersion": {
      const current = state.service.quotes.at(-1);
      // Solo con respuesta: mientras la vigente esté pendiente se le agregan conceptos.
      if (!current?.answer) return state;
      const next: QuoteVersion = { version: current.version + 1, lines: current.lines, sentAt: null, answer: null };
      return record(patch(state, { quotes: [...state.service.quotes, next] }), action, {
        title: `Presupuesto v${next.version} creado`,
        tone: "or",
        toast: `Simulación: versión ${next.version} creada. No se guardó.`,
      });
    }
    case "answerQuote": {
      const current = openQuote(state);
      if (!current) return state;
      const { accepted, channel } = action.answer;
      const answer: QuoteAnswer = { ...action.answer, at: action.answeredAt, by: action.by };
      const answered = withCurrent(state, { ...current, answer });
      // La respuesta cambia el estado del servicio, pero deja un solo evento.
      return record(withStatus(answered, accepted ? "Autorizado" : "No autorizado", action.at), action, {
        title: `Presupuesto v${current.version} ${accepted ? "autorizado" : "no autorizado"} por ${channel}`,
        tone: accepted ? "gr" : "rd",
        toast: "Simulación: respuesta registrada.",
      });
    }
    case "addPayment": {
      const { amount, method } = action.payment;
      const { balance } = totals(state.service);
      if (balance === null || amount <= 0 || amount > balance) return state;
      const { payments } = state.service;
      const kind = amount === balance ? "Liquidación" : payments.length === 0 ? "Anticipo" : "Pago parcial";
      const payment: Payment = { id: `sim-payment-${state.seq + 1}`, kind, by: action.by, ...action.payment };
      const money = Number.isInteger(amount) ? formatMoney(amount) : formatMoneyCents(amount);
      return record(patch(state, { payments: [...payments, payment] }), action, {
        title: `${kind} ${kind === "Liquidación" ? "registrada" : "registrado"} · ${money} ${PAID_WITH[method]}`,
        tone: "gr",
        payment: true,
        toast: "Simulación: pago registrado. No se procesó ningún cobro.",
      });
    }
    case "pickMessage":
      return { ...state, message: { ...state.message, kind: action.kind } };
    case "editMessage": {
      const { kind, text } = action;
      return { ...state, message: { kind, edits: { ...state.message.edits, [kind]: text } } };
    }
    case "messageSent": {
      const current = openQuote(state);
      const shared = action.kind === "quote" && current !== null && current.lines.length > 0;
      return record(shared ? withCurrent(state, { ...current, sentAt: action.at }) : state, action, {
        title: `Compartido por WhatsApp · ${
          action.kind === "ready" ? "vehículo listo" : shared ? `presupuesto v${current.version}` : "diagnóstico"
        }`,
        tone: "or",
        toast: "Simulación: envío registrado en el historial.",
      });
    }
    case "deliver": {
      if (isClosed(state.service.status)) return state;
      // Se queda en «Vehículo listo»: sin fijarlo, el mensaje volvería al inicial por el cambio de estado.
      const delivered = { ...state, message: { ...state.message, kind: "ready" as const } };
      return record(withStatus(delivered, "Entregado", action.deliveredAt), action, {
        title: `Vehículo entregado · recibió ${action.receivedBy}`,
        tone: "gr",
        toast: "Simulación: entrega registrada. No se guardó.",
      });
    }
    case "renewLink": {
      const { token, previous, expired } = state.link;
      if (previous || expired) return state; // solo hay un token de repuesto
      const next = state.service.spareToken;
      // Lo escrito a mano se conserva; solo cambia el enlace.
      const edits = { ...state.message.edits };
      for (const kind of ["quote", "ready"] as const) edits[kind] = edits[kind]?.replaceAll(token, next);
      const renewed = {
        ...state,
        link: { token: next, previous: token, expired },
        message: { ...state.message, edits },
      };
      return record(renewed, action, {
        title: "Enlace del cliente invalidado · se generó uno nuevo",
        tone: "rd",
        toast: "Simulación: se generó un enlace nuevo. El anterior quedó invalidado.",
      });
    }
    case "notify":
      return { ...state, seq: state.seq + 1, toast: { id: state.seq + 1, text: action.text } };
    case "dismissToast":
      return { ...state, toast: null };
  }
}

function patch(state: DetailState, changes: Partial<Service>): DetailState {
  return { ...state, service: { ...state.service, ...changes } };
}

// La versión vigente, si aún no tiene respuesta: es la única que se puede modificar.
function openQuote(state: DetailState): QuoteVersion | null {
  const current = state.service.quotes.at(-1);
  return current && !current.answer ? current : null;
}

function withCurrent(state: DetailState, quote: QuoteVersion): DetailState {
  return patch(state, { quotes: [...state.service.quotes.slice(0, -1), quote] });
}

function withStatus(state: DetailState, status: ServiceStatus, at: Stamp): DetailState {
  return patch(state, { status, deliveredOn: status === "Entregado" ? at.date : null });
}

function record(
  state: DetailState,
  { by, at }: Author,
  { toast, ...event }: Pick<HistoryEvent, "title" | "tone" | "payment"> & { toast: string },
): DetailState {
  const seq = state.seq + 1;
  return {
    ...state,
    seq,
    simulated: [{ id: `sim-${seq}`, ...event, at, by }, ...state.simulated],
    toast: { id: seq, text: toast },
  };
}
