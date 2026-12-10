// Servicios ficticios (Servicios.dc.html, ServicioDetalle.dc.html y sus pestañas).
// Las fechas se calculan respecto a hoy: los servicios recientes siguen a los días abiertos de la
// agenda (lib/mock/schedule.ts) y el historial antiguo queda N días naturales atrás.
// Sin persistencia: todo lo que se registra en el detalle es simulado y no cambia estos datos.
import { addDays, isSunday } from "@/lib/date";
import { formatMoney } from "@/lib/format";
import { vehiclesOf } from "@/lib/mock/clients";
import { nextOpenDay, prevOpenDay } from "@/lib/mock/schedule";
import { totals } from "@/lib/service-totals";

export type ServiceStatus =
  | "Recibido"
  | "En diagnóstico"
  | "Esperando autorización"
  | "Autorizado"
  | "En reparación"
  | "Listo para entrega"
  | "Entregado"
  | "No autorizado"
  | "Cancelado";

export type Stamp = { date: string; time: string }; // ISO + "16:45" → «23 nov · 16:45»

export type Diagnosis = { text: string; summary: string; by: string; at: Stamp };
export type Photo = { id: string; caption: string };
export type Note = { id: string; text: string; by: string; at: Stamp };

export type QuoteLine = {
  id: string;
  kind: "labor" | "part";
  description: string;
  qty: number;
  unitPrice: number;
  addedIn: number; // versión en la que apareció → «Nuevo en v2»
};

export type QuoteAnswer = {
  accepted: boolean;
  channel: "WhatsApp" | "teléfono";
  at: Stamp;
  by: string;
  note: string;
};

export type QuoteVersion = {
  version: number;
  lines: QuoteLine[];
  sentAt: Stamp | null;
  answer: QuoteAnswer | null; // null → pendiente
};

export type Payment = {
  id: string;
  kind: "Anticipo" | "Pago parcial" | "Liquidación";
  date: string;
  method: "Efectivo" | "Transferencia" | "Tarjeta (terminal del taller)";
  by: string;
  amount: number;
  note: string;
};

export type HistoryEvent = {
  id: string;
  title: string;
  at: Stamp;
  by: string;
  tone: "" | "or" | "bl" | "gr" | "rd";
  payment?: true; // el mecánico no ve los pagos, tampoco en el historial
};

export type Service = {
  id: string; // "1".."4" y "s5".."s19"
  folio: string;
  vehicleId: string; // el cliente sale del vehículo
  appointmentId: string | null; // null → «Sin cita»
  received: Stamp;
  deliveredOn: string | null;
  reason: string; // corto: listas y encabezados
  reasonDetail: string; // párrafo del resumen
  km: number | null;
  status: ServiceStatus;
  assignedTo: { name: string; initials: string };
  diagnosis: Diagnosis | null;
  photos: Photo[];
  notes: Note[];
  quotes: QuoteVersion[]; // de la más antigua a la más nueva
  payments: Payment[];
  history: HistoryEvent[]; // del más nuevo al más antiguo
  token: string; // enlace privado: /v/{token}
  spareToken: string; // el que aparece con «Invalidar y generar nuevo»
};

const OWNER = "Ricardo Flores";
const RECEPTION = "Paola Medina";
const MECHANIC = { name: "José Luis Ramos", initials: "JR" };

// ---------- Plantillas ----------

// Día de recepción: k-ésimo día abierto anterior al ancla de la agenda, o N días naturales atrás.
type Placement = { k: number } | { daysAgo: number };

// Momento dentro del servicio: [días abiertos después de recibir, hora].
// En los recientes el día es siempre menor que k, así ningún evento queda en el futuro.
type Moment = [day: number, time: string];
type At = (...moment: Moment) => Stamp;

type Content = Pick<Service, "diagnosis" | "photos" | "notes" | "quotes" | "payments" | "deliveredOn"> & {
  events: Omit<HistoryEvent, "id">[]; // del más antiguo al más nuevo, sin «Servicio creado»
};

type Seed = Pick<
  Service,
  | "id" | "folio" | "vehicleId" | "appointmentId" | "reason" | "reasonDetail" | "km" | "status" | "token" | "spareToken"
> & {
  placed: Placement;
  time: string; // hora de recepción
  content?: (at: At) => Partial<Content>;
};

type LineSeed = [kind: QuoteLine["kind"], description: string, qty: number, unitPrice: number];

type Work = {
  diagnosis: string;
  diagnosedAt: Moment;
  lines: LineSeed[];
  sentAt: Moment;
  answer: { at: Moment; accepted?: false; channel?: QuoteAnswer["channel"]; note?: string };
  repairAt?: Moment;
  pays?: [at: Moment, kind: Payment["kind"], method: Payment["method"], amount: number, note?: string][];
  readyAt?: Moment;
  deliveredAt?: Moment;
};

const METHOD_TEXT: Record<Payment["method"], string> = {
  Efectivo: "en efectivo",
  Transferencia: "por transferencia",
  "Tarjeta (terminal del taller)": "con tarjeta",
};

// Trabajo típico: un diagnóstico breve, una sola versión con respuesta y sus pagos.
function work(id: string, w: Work): (at: At) => Partial<Content> {
  return (at) => {
    const accepted = w.answer.accepted ?? true;
    const channel = w.answer.channel ?? "WhatsApp";
    const pays = w.pays ?? [];
    const events: Content["events"] = [
      { title: "Diagnóstico agregado", at: at(...w.diagnosedAt), by: MECHANIC.name, tone: "bl" },
      { title: "Presupuesto v1 compartido por WhatsApp", at: at(...w.sentAt), by: RECEPTION, tone: "or" },
      {
        title: `Presupuesto v1 ${accepted ? "autorizado" : "no autorizado"} por ${channel}`,
        at: at(...w.answer.at),
        by: RECEPTION,
        tone: accepted ? "gr" : "rd",
      },
      ...pays.map(([when, kind, method, amount]) => ({
        title: `${kind} ${kind === "Liquidación" ? "registrada" : "registrado"} · ${formatMoney(amount)} ${METHOD_TEXT[method]}`,
        at: at(...when),
        by: RECEPTION,
        tone: "gr" as const,
        payment: true as const,
      })),
    ];
    if (w.repairAt) events.push({ title: "Estado: En reparación", at: at(...w.repairAt), by: MECHANIC.name, tone: "bl" });
    if (w.readyAt) events.push({ title: "Estado: Listo para entrega", at: at(...w.readyAt), by: MECHANIC.name, tone: "gr" });
    if (w.deliveredAt) events.push({ title: "Vehículo entregado", at: at(...w.deliveredAt), by: RECEPTION, tone: "gr" });

    return {
      diagnosis: { text: w.diagnosis, summary: w.diagnosis, by: MECHANIC.name, at: at(...w.diagnosedAt) },
      quotes: [
        {
          version: 1,
          lines: lines(id, 1, w.lines),
          sentAt: at(...w.sentAt),
          answer: { accepted, channel, at: at(...w.answer.at), by: RECEPTION, note: w.answer.note ?? "" },
        },
      ],
      payments: pays.map(([when, kind, method, amount, note], i) => ({
        id: `${id}-p${i + 1}`,
        kind,
        date: at(...when).date,
        method,
        by: RECEPTION,
        amount,
        note: note ?? "",
      })),
      deliveredOn: w.deliveredAt ? at(...w.deliveredAt).date : null,
      events,
    };
  };
}

function lines(id: string, addedIn: number, seeds: LineSeed[]): QuoteLine[] {
  return seeds.map(([kind, description, qty, unitPrice], i) => ({
    id: `${id}-v${addedIn}-${i + 1}`,
    kind,
    description,
    qty,
    unitPrice,
    addedIn,
  }));
}

// S-1042: los datos exactos del prototipo (22 nov → día 0, 23 nov → día 1).
function versaContent(at: At): Partial<Content> {
  const v1 = lines("1", 1, [
    ["labor", "Cambio de balatas delanteras", 1, 450],
    ["labor", "Rectificado de discos", 2, 250],
    ["part", "Balatas delanteras cerámicas (juego)", 1, 1250],
  ]);
  const v2 = lines("1", 2, [
    ["labor", "Purga y cambio de líquido de frenos", 1, 350],
    ["labor", "Cambio de soporte de motor delantero", 1, 400],
    ["part", "Líquido de frenos DOT 4 (1 L)", 2, 180],
    ["part", "Soporte de motor delantero", 1, 1340],
  ]);
  return {
    diagnosis: {
      text: "Las balatas delanteras están al 10 % y los discos tienen desgaste irregular (surcos), por eso el ruido al frenar. El líquido de frenos está contaminado. La vibración en el volante viene del soporte de motor delantero, que está roto.\n\nRecomendación: cambiar balatas, rectificar discos, cambiar líquido de frenos y reemplazar el soporte de motor.",
      summary:
        "Balatas delanteras al 10 % y discos con desgaste irregular. Líquido de frenos contaminado. Soporte de motor delantero roto (causa de la vibración).",
      by: MECHANIC.name,
      at: at(1, "16:45"),
    },
    photos: [
      { id: "1-f1", caption: "Balata delantera izq." },
      { id: "1-f2", caption: "Disco con surcos" },
      { id: "1-f3", caption: "Soporte de motor roto" },
    ],
    notes: [
      {
        id: "1-n1",
        text: "Recibimos el vehículo con 86,400 km. El cliente pide revisar también la vibración en el volante.",
        by: RECEPTION,
        at: at(0, "09:15"),
      },
      {
        id: "1-n2",
        text: "Encontramos el soporte de motor roto. Agregamos esta reparación al presupuesto (versión 2).",
        by: MECHANIC.name,
        at: at(1, "16:50"),
      },
    ],
    quotes: [
      {
        version: 1,
        lines: v1,
        sentAt: at(0, "14:10"),
        answer: {
          accepted: true,
          channel: "WhatsApp",
          at: at(0, "18:45"),
          by: RECEPTION,
          note: "Adelante con los frenos",
        },
      },
      { version: 2, lines: [...v1, ...v2], sentAt: at(1, "18:20"), answer: null },
    ],
    payments: [
      {
        id: "1-p1",
        kind: "Anticipo",
        date: at(0, "19:10").date,
        method: "Efectivo",
        by: RECEPTION,
        amount: 1000,
        note: "Al dejar el vehículo",
      },
    ],
    events: [
      { title: "Diagnóstico agregado", at: at(0, "13:30"), by: MECHANIC.name, tone: "bl" },
      { title: "Presupuesto v1 autorizado por WhatsApp", at: at(0, "18:45"), by: `registrado por ${RECEPTION}`, tone: "gr" },
      { title: "Anticipo registrado · $1,000 en efectivo", at: at(0, "19:10"), by: RECEPTION, tone: "gr", payment: true },
      { title: "Estado: En reparación", at: at(1, "10:05"), by: MECHANIC.name, tone: "bl" },
      { title: "Fotografías agregadas (3)", at: at(1, "16:40"), by: MECHANIC.name, tone: "bl" },
      {
        title: "Presupuesto v2 creado (+ líquido de frenos y soporte de motor)",
        at: at(1, "17:55"),
        by: OWNER,
        tone: "or",
      },
      { title: "Presupuesto v2 compartido por WhatsApp", at: at(1, "18:20"), by: RECEPTION, tone: "or" },
    ],
  };
}

// ---------- Los 19 servicios ----------

const SEEDS: Seed[] = [
  // Recientes. k coincide con el día de la cita recibida en la agenda.
  {
    id: "2", folio: "S-1049", vehicleId: "v9", appointmentId: "a4", placed: { k: 0 }, time: "12:05",
    reason: "Revisar frenos", reasonDetail: "El pedal se siente esponjoso y el vehículo tarda más en frenar.",
    km: 45800, status: "En diagnóstico", token: "5MWA-3HJD", spareToken: "C7TN-8QVE",
  },
  {
    id: "s9", folio: "S-1048", vehicleId: "v2", appointmentId: "a10", placed: { k: 1 }, time: "11:05",
    reason: "Revisión de suspensión", reasonDetail: "Golpeteo en la parte delantera al pasar topes.",
    km: 52100, status: "Recibido", token: "X2RD-6KPB", spareToken: "H9FS-4WMC",
  },
  {
    id: "s11", folio: "S-1047", vehicleId: "v6", appointmentId: "a9", placed: { k: 1 }, time: "09:10",
    reason: "Revisión de luces del tablero",
    reasonDetail: "La luz de presión de aceite enciende de forma intermitente, aunque el nivel está bien.",
    km: 38900, status: "Entregado", token: "J6VE-2NXT", spareToken: "Q3BH-7DRA",
    content: work("s11", {
      diagnosis: "El sensor de presión de aceite manda una lectura falsa. La presión real del motor es correcta.",
      diagnosedAt: [0, "10:05"],
      lines: [
        ["labor", "Diagnóstico eléctrico con escáner", 1, 450],
        ["part", "Sensor de presión de aceite", 1, 330],
      ],
      sentAt: [0, "10:30"],
      answer: { at: [0, "10:50"] },
      repairAt: [0, "11:00"],
      readyAt: [0, "12:15"],
      pays: [[[0, "13:20"], "Liquidación", "Efectivo", 780, "Al recoger"]],
      deliveredAt: [0, "13:25"],
    }),
  },
  {
    id: "s18", folio: "S-1046", vehicleId: "v7", appointmentId: null, placed: { k: 1 }, time: "09:02",
    reason: "Check engine encendido",
    reasonDetail: "La luz de check engine encendió en carretera y el motor se jalonea al acelerar.",
    km: 172400, status: "Autorizado", token: "T8PC-5YGW", spareToken: "M4KX-9JNF",
    content: work("s18", {
      diagnosis: "Falla de encendido en el cilindro 4: la bobina está dañada y las bujías ya cumplieron su vida útil.",
      diagnosedAt: [0, "10:40"],
      lines: [
        ["labor", "Cambio de bobina y bujías", 1, 650],
        ["part", "Bobina de encendido", 1, 1450],
        ["part", "Bujías", 8, 110],
      ],
      sentAt: [0, "11:30"],
      answer: { at: [0, "13:10"], channel: "teléfono", note: "Adelante con la reparación" },
    }),
  },
  {
    id: "3", folio: "S-1045", vehicleId: "v3", appointmentId: "a11", placed: { k: 2 }, time: "10:05",
    reason: "Cambio de clutch", reasonDetail: "El clutch patina en subidas y el pedal quedó muy alto.",
    km: 118300, status: "En reparación", token: "W5GQ-7CRH", spareToken: "B2LY-6VTD",
    content: work("3", {
      diagnosis: "El disco de clutch está desgastado y el volante tiene marcas de calor. Hay que cambiar el kit completo.",
      diagnosedAt: [0, "11:40"],
      lines: [
        ["labor", "Cambio de clutch", 1, 1900],
        ["labor", "Rectificado de volante", 1, 550],
        ["part", "Kit de clutch", 1, 3450],
        ["part", "Aceite de transmisión (1 L)", 2, 150],
      ],
      sentAt: [0, "12:10"],
      answer: { at: [0, "12:45"] },
      pays: [
        [[0, "13:00"], "Anticipo", "Transferencia", 3000, "Para pedir el kit de clutch"],
        [[1, "09:20"], "Liquidación", "Transferencia", 3200],
      ],
      repairAt: [1, "09:40"],
    }),
  },
  {
    id: "1", folio: "S-1042", vehicleId: "v1", appointmentId: null, placed: { k: 2 }, time: "09:12",
    reason: "Ruido al frenar y vibración",
    reasonDetail:
      "Ruido al frenar y vibración en el volante a más de 60 km/h. El cliente comenta que empezó hace dos semanas.",
    km: 86400, status: "Esperando autorización", token: "8KQ2-TX7M", spareToken: "R4ZP-91LD",
    content: versaContent,
  },
  {
    id: "4", folio: "S-1040", vehicleId: "v4", appointmentId: "a13", placed: { k: 3 }, time: "12:10",
    reason: "Servicio de 130,000 km", reasonDetail: "Servicio de mantenimiento por kilometraje. No reporta fallas.",
    km: 134900, status: "Listo para entrega", token: "N7DJ-4BSK", spareToken: "F8WT-3PXG",
    content: work("4", {
      diagnosis: "Aceite degradado, filtros saturados y bujías gastadas. Frenos, suspensión y niveles en buen estado.",
      diagnosedAt: [0, "13:05"],
      lines: [
        ["labor", "Servicio de mantenimiento mayor", 1, 900],
        ["part", "Aceite sintético 5W-40 (1 L)", 5, 190],
        ["part", "Filtro de aceite", 1, 220],
        ["part", "Filtro de aire", 1, 330],
        ["part", "Bujías", 4, 250],
      ],
      sentAt: [0, "13:25"],
      answer: { at: [0, "13:40"] },
      pays: [[[0, "13:50"], "Anticipo", "Efectivo", 2200, "Al dejar el vehículo"]],
      repairAt: [1, "09:30"],
      readyAt: [2, "12:40"],
    }),
  },
  {
    id: "s10", folio: "S-1032", vehicleId: "v5", appointmentId: "a14", placed: { k: 4 }, time: "10:05",
    reason: "Revisión de aire acondicionado", reasonDetail: "El aire acondicionado ya no enfría igual que antes.",
    km: 67250, status: "Entregado", token: "D3HM-8ZRQ", spareToken: "V6CB-2TJY",
    content: work("s10", {
      diagnosis: "El sistema tenía baja carga de gas refrigerante. No se encontraron fugas.",
      diagnosedAt: [0, "11:10"],
      lines: [
        ["labor", "Revisión y recarga de aire acondicionado", 1, 550],
        ["part", "Gas refrigerante R134a", 1, 400],
      ],
      sentAt: [0, "11:25"],
      answer: { at: [0, "11:40"] },
      repairAt: [0, "11:50"],
      readyAt: [0, "12:50"],
      pays: [[[1, "09:30"], "Liquidación", "Tarjeta (terminal del taller)", 950, "Al recoger"]],
      deliveredAt: [1, "09:35"],
    }),
  },
  {
    id: "s13", folio: "S-1028", vehicleId: "v8", appointmentId: "a15", placed: { k: 5 }, time: "11:05",
    reason: "Alineación y balanceo", reasonDetail: "El vehículo se jala a la derecha en carretera.",
    km: 98600, status: "Entregado", token: "G9XL-5FWN", spareToken: "K2SV-7MHP",
    content: work("s13", {
      diagnosis: "Alineación fuera de especificación en el eje delantero. Llantas en buen estado.",
      diagnosedAt: [0, "11:35"],
      lines: [
        ["labor", "Alineación", 1, 450],
        ["labor", "Balanceo por rueda", 4, 100],
        ["part", "Contrapesos (juego)", 1, 50],
      ],
      sentAt: [0, "11:45"],
      answer: { at: [0, "11:55"], channel: "teléfono" },
      repairAt: [0, "12:00"],
      readyAt: [0, "13:00"],
      pays: [[[0, "13:30"], "Liquidación", "Efectivo", 900, "Al recoger"]],
      deliveredAt: [0, "13:35"],
    }),
  },
  {
    id: "s19", folio: "S-1026", vehicleId: "v11", appointmentId: null, placed: { k: 6 }, time: "10:20",
    reason: "Revisión eléctrica", reasonDetail: "Los vidrios eléctricos fallan de vez en cuando.",
    km: 81200, status: "Cancelado", token: "P4TY-6EKC", spareToken: "Z8JG-3NRW",
    content: (at) => ({
      events: [{ title: "Estado: Cancelado · el cliente decidió esperar", at: at(0, "12:30"), by: RECEPTION, tone: "rd" }],
    }),
  },

  // Historial antiguo.
  {
    id: "s5", folio: "S-0987", vehicleId: "v1", appointmentId: null, placed: { daysAgo: 165 }, time: "09:30",
    reason: "Afinación menor", reasonDetail: "Consume más gasolina de lo normal.",
    km: 78900, status: "Entregado", token: "A7NF-9WQD", spareToken: "E5RK-2XBT",
    content: work("s5", {
      diagnosis: "Bujías gastadas, filtro de aire saturado e inyectores sucios.",
      diagnosedAt: [0, "10:30"],
      lines: [
        ["labor", "Afinación menor", 1, 600],
        ["part", "Bujías", 4, 130],
        ["part", "Filtro de aire", 1, 230],
        ["part", "Limpiador de inyectores", 1, 300],
      ],
      sentAt: [0, "10:50"],
      answer: { at: [0, "11:20"] },
      repairAt: [0, "11:30"],
      readyAt: [1, "11:00"],
      pays: [[[1, "12:30"], "Liquidación", "Efectivo", 1650, "Al recoger"]],
      deliveredAt: [1, "12:35"],
    }),
  },
  {
    id: "s14", folio: "S-0960", vehicleId: "v10", appointmentId: null, placed: { daysAgo: 193 }, time: "10:00",
    reason: "Servicio de 10,000 km", reasonDetail: "Servicio de mantenimiento por kilometraje. No reporta fallas.",
    km: 10200, status: "Entregado", token: "L6BW-4HVS", spareToken: "Y3QM-8DGJ",
    content: work("s14", {
      diagnosis: "Vehículo en buen estado. Solo requiere cambio de aceite y filtros.",
      diagnosedAt: [0, "10:40"],
      lines: [
        ["labor", "Servicio de mantenimiento", 1, 650],
        ["part", "Aceite sintético 5W-30 (1 L)", 4, 190],
        ["part", "Filtro de aceite", 1, 180],
        ["part", "Filtro de aire", 1, 210],
      ],
      sentAt: [0, "10:55"],
      answer: { at: [0, "11:05"] },
      repairAt: [0, "11:10"],
      readyAt: [0, "12:45"],
      pays: [[[0, "13:30"], "Liquidación", "Tarjeta (terminal del taller)", 1800, "Al recoger"]],
      deliveredAt: [0, "13:35"],
    }),
  },
  {
    id: "s12", folio: "S-0950", vehicleId: "v7", appointmentId: null, placed: { daysAgo: 228 }, time: "09:15",
    reason: "Cambio de frenos traseros", reasonDetail: "Rechinido en las ruedas traseras al frenar.",
    km: 169800, status: "Entregado", token: "S9ZC-7PLA", spareToken: "U4HE-5KWR",
    content: work("s12", {
      diagnosis: "Balatas traseras al límite y discos con surcos. Líquido de frenos oscuro.",
      diagnosedAt: [0, "10:20"],
      lines: [
        ["labor", "Cambio de balatas traseras", 1, 600],
        ["labor", "Rectificado de discos traseros", 2, 250],
        ["part", "Balatas traseras (juego)", 1, 950],
        ["part", "Líquido de frenos DOT 4 (1 L)", 2, 200],
      ],
      sentAt: [0, "10:45"],
      answer: { at: [0, "12:15"], channel: "teléfono" },
      pays: [
        [[0, "13:15"], "Anticipo", "Efectivo", 1000],
        [[1, "13:20"], "Liquidación", "Efectivo", 1450, "Al recoger"],
      ],
      repairAt: [1, "09:15"],
      readyAt: [1, "12:30"],
      deliveredAt: [1, "13:25"],
    }),
  },
  {
    id: "s16", folio: "S-0935", vehicleId: "v12", appointmentId: null, placed: { daysAgo: 261 }, time: "09:40",
    reason: "Afinación menor", reasonDetail: "El motor tiembla un poco en los altos.",
    km: 49100, status: "Entregado", token: "H2KP-6TXM", spareToken: "W7DN-9CFB",
    content: work("s16", {
      diagnosis: "Bujías gastadas y filtros de aire y gasolina sucios.",
      diagnosedAt: [0, "10:35"],
      lines: [
        ["labor", "Afinación menor", 1, 550],
        ["part", "Bujías", 4, 120],
        ["part", "Filtro de aire", 1, 190],
        ["part", "Filtro de gasolina", 1, 180],
      ],
      sentAt: [0, "10:50"],
      answer: { at: [0, "11:10"] },
      repairAt: [0, "11:15"],
      readyAt: [0, "13:00"],
      pays: [[[0, "13:40"], "Liquidación", "Transferencia", 1400, "Al recoger"]],
      deliveredAt: [0, "13:45"],
    }),
  },
  {
    id: "s6", folio: "S-0921", vehicleId: "v1", appointmentId: null, placed: { daysAgo: 294 }, time: "11:00",
    reason: "Cambio de llantas delanteras", reasonDetail: "Las llantas delanteras ya están lisas y patinan en mojado.",
    km: 71200, status: "Entregado", token: "Q8GV-3JYE", spareToken: "T5XA-7LKH",
    content: work("s6", {
      diagnosis: "Llantas delanteras por debajo del límite de desgaste. Las traseras pueden seguir en uso.",
      diagnosedAt: [0, "11:20"],
      lines: [
        ["labor", "Montaje y balanceo por llanta", 2, 140],
        ["part", "Llanta 185/65 R15", 2, 1850],
      ],
      sentAt: [0, "11:30"],
      answer: { at: [0, "11:45"] },
      pays: [
        [[0, "11:55"], "Anticipo", "Efectivo", 2000],
        [[1, "13:00"], "Liquidación", "Transferencia", 1980, "Al recoger"],
      ],
      repairAt: [1, "10:30"],
      readyAt: [1, "12:00"],
      deliveredAt: [1, "13:05"],
    }),
  },
  {
    id: "s15", folio: "S-0899", vehicleId: "v11", appointmentId: null, placed: { daysAgo: 308 }, time: "12:00",
    reason: "Cambio de batería", reasonDetail: "El vehículo batalla para encender por las mañanas.",
    km: 76500, status: "Entregado", token: "C4WR-8SNZ", spareToken: "J9PT-2GVD",
    content: work("s15", {
      diagnosis: "La batería ya no retiene carga. El alternador funciona bien.",
      diagnosedAt: [0, "12:20"],
      lines: [
        ["labor", "Cambio de batería y revisión de carga", 1, 200],
        ["part", "Batería 35-575", 1, 2100],
      ],
      sentAt: [0, "12:30"],
      answer: { at: [0, "12:40"] },
      repairAt: [0, "12:45"],
      readyAt: [0, "13:10"],
      pays: [[[0, "13:20"], "Liquidación", "Tarjeta (terminal del taller)", 2300, "Al recoger"]],
      deliveredAt: [0, "13:25"],
    }),
  },
  {
    id: "s7", folio: "S-0874", vehicleId: "v1", appointmentId: null, placed: { daysAgo: 405 }, time: "10:15",
    reason: "Cambio de amortiguadores", reasonDetail: "El vehículo rebota de más al pasar topes.",
    km: 64800, status: "No autorizado", token: "M6FL-5QBX", spareToken: "R8YH-4TCK",
    content: work("s7", {
      diagnosis: "Los amortiguadores delanteros tienen fuga de aceite. Los traseros están en buen estado.",
      diagnosedAt: [0, "11:30"],
      lines: [
        ["labor", "Cambio de amortiguadores delanteros", 1, 1200],
        ["part", "Amortiguador delantero", 2, 1350],
      ],
      sentAt: [0, "12:00"],
      answer: { at: [0, "13:30"], accepted: false, channel: "teléfono", note: "Lo veo la próxima quincena" },
    }),
  },
  {
    id: "s17", folio: "S-0790", vehicleId: "v13", appointmentId: null, placed: { daysAgo: 448 }, time: "09:20",
    reason: "Reparación de radiador", reasonDetail: "El motor se calienta en el tráfico y tira anticongelante.",
    km: 198700, status: "Entregado", token: "E7SD-9MGP", spareToken: "X3VW-6HNJ",
    content: work("s17", {
      diagnosis: "El radiador tiene una fisura en el tanque superior y la manguera de entrada está reseca.",
      diagnosedAt: [0, "10:30"],
      lines: [
        ["labor", "Reparación de radiador", 1, 1300],
        ["part", "Anticongelante (1 L)", 4, 150],
        ["part", "Manguera superior de radiador", 1, 200],
      ],
      sentAt: [0, "11:00"],
      answer: { at: [0, "11:30"] },
      repairAt: [0, "11:45"],
      readyAt: [1, "12:00"],
      pays: [[[1, "13:10"], "Liquidación", "Efectivo", 2100, "Al recoger"]],
      deliveredAt: [1, "13:15"],
    }),
  },
  {
    id: "s8", folio: "S-0812", vehicleId: "v1", appointmentId: null, placed: { daysAgo: 545 }, time: "09:05",
    reason: "Servicio de 60,000 km", reasonDetail: "Servicio de mantenimiento por kilometraje. No reporta fallas.",
    km: 60150, status: "Entregado", token: "B5QT-2RLF", spareToken: "G7JC-8YPA",
    content: work("s8", {
      diagnosis: "Aceite y filtros por cambiar, y bujías al final de su vida útil. El resto está en buen estado.",
      diagnosedAt: [0, "10:00"],
      lines: [
        ["labor", "Servicio de mantenimiento", 1, 850],
        ["part", "Aceite sintético 5W-30 (1 L)", 4, 190],
        ["part", "Filtro de aceite", 1, 180],
        ["part", "Filtro de aire", 1, 230],
        ["part", "Filtro de cabina", 1, 350],
        ["part", "Bujías", 4, 130],
      ],
      sentAt: [0, "10:20"],
      answer: { at: [0, "10:45"] },
      repairAt: [0, "11:00"],
      readyAt: [1, "10:30"],
      pays: [[[1, "12:00"], "Liquidación", "Transferencia", 2890, "Al recoger"]],
      deliveredAt: [1, "12:10"],
    }),
  },
];

// ---------- Fechas y armado ----------

function receivedOn(placed: Placement, today: string): string {
  if ("daysAgo" in placed) {
    const day = addDays(today, -placed.daysAgo);
    return isSunday(day) ? addDays(day, -1) : day;
  }
  // El ancla de la agenda en domingo es el lunes; un servicio no puede recibirse en el futuro.
  if (placed.k === 0) return isSunday(today) ? prevOpenDay(today) : today;
  let day = nextOpenDay(today);
  for (let i = 0; i < placed.k; i++) day = prevOpenDay(day);
  return day;
}

function build(seed: Seed, today: string): Service {
  const { placed, time, content, ...base } = seed;
  const received: Stamp = { date: receivedOn(placed, today), time };
  const at: At = (openDays, hour) => {
    let date = received.date;
    for (let i = 0; i < openDays; i++) date = nextOpenDay(addDays(date, 1));
    return { date, time: hour };
  };
  const { events = [], ...rest } = content?.(at) ?? {};

  const created: Omit<HistoryEvent, "id"> = {
    title: `Servicio creado · llegó ${seed.appointmentId ? "con cita" : "sin cita"}`,
    at: received,
    by: RECEPTION,
    tone: "",
  };
  const history = [created, ...events]
    .sort((a, b) => compareStamps(a.at, b.at))
    .map((e, i) => ({ id: `${seed.id}-h${i + 1}`, ...e }))
    .reverse();

  return {
    ...base,
    received,
    assignedTo: MECHANIC,
    deliveredOn: null,
    diagnosis: null,
    photos: [],
    notes: [],
    quotes: [],
    payments: [],
    ...rest,
    history,
  };
}

function compareStamps(a: Stamp, b: Stamp): number {
  return a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
}

const cache = new Map<string, Service[]>();

// ---------- Consultas ----------
// `today` sale siempre de getToday() (lib/session.ts).

// Todos los servicios, del más reciente al más antiguo. Se recalculan cuando cambia el día.
export function allServices(today: string): Service[] {
  const hit = cache.get(today);
  if (hit) return hit;
  const list = SEEDS.map((seed) => build(seed, today)).sort((a, b) => compareStamps(b.received, a.received));
  cache.clear();
  cache.set(today, list);
  return list;
}

const CLOSED: ServiceStatus[] = ["Entregado", "Cancelado", "No autorizado"];

export function isClosed(status: ServiceStatus): boolean {
  return CLOSED.includes(status);
}

export function getService(id: string, today: string): Service | undefined {
  return allServices(today).find((s) => s.id === id);
}

// Acepta el enlace original y el que aparece con «Invalidar y generar nuevo».
export function serviceByToken(token: string, today: string): Service | undefined {
  return allServices(today).find((s) => s.token === token || s.spareToken === token);
}

// Servicios del vehículo, del más reciente al más antiguo.
export function servicesOf(vehicleId: string, today: string): Service[] {
  return allServices(today).filter((s) => s.vehicleId === vehicleId);
}

// El servicio abierto más reciente (no entregado, cancelado ni no autorizado).
export function currentService(vehicleId: string, today: string): Service | undefined {
  return servicesOf(vehicleId, today).find((s) => !isClosed(s.status));
}

// Historial: todos los servicios menos el actual.
export function historyOf(vehicleId: string, today: string): Service[] {
  const current = currentService(vehicleId, today);
  return servicesOf(vehicleId, today).filter((s) => s !== current);
}

// Servicios de todos los vehículos del cliente, del más reciente al más antiguo.
export function clientServices(clientId: string, today: string): Service[] {
  const ids = new Set(vehiclesOf(clientId).map((v) => v.id));
  return allServices(today).filter((s) => ids.has(s.vehicleId));
}

// Fecha ISO del último servicio del cliente, o null si no tiene.
export function lastServiceOn(clientId: string, today: string): string | null {
  return clientServices(clientId, today)[0]?.received.date ?? null;
}

// Suma de los saldos de los servicios del cliente.
export function clientBalance(clientId: string, today: string): number {
  return clientServices(clientId, today).reduce((sum, s) => sum + (totals(s).balance ?? 0), 0);
}
