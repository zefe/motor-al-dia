// Textos de los mensajes de WhatsApp. Se arman con los datos actuales del detalle;
// la frase que no tiene dato se omite.
import type { MessageKind } from "@/components/services/serviceReducer";
import { formatMoneyCents, formatPhone } from "@/lib/format";
import { vehicleName, type Client, type Vehicle } from "@/lib/mock/clients";
import type { Service } from "@/lib/mock/services";
import { currentQuote, quoteTotals, totals } from "@/lib/service-totals";
import { WORKSHOP } from "@/lib/workshop";

// Hallazgo contado en lenguaje del cliente; solo S-1042 lo trae en el prototipo.
const FINDINGS: Record<string, string> = {
  "1": "Encontramos que también está roto el soporte de motor (por eso vibraba el volante).",
};

type MessageData = {
  service: Service;
  vehicle: Vehicle;
  client: Client;
  link: string | null; // null: el enlace ya venció
};

export function buildMessage(kind: MessageKind, data: MessageData): string {
  return kind === "quote" ? quoteMessage(data) : readyMessage(data);
}

const firstName = (client: Client) => client.name.split(" ")[0];
const sentences = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");
const paragraphs = (...parts: (string | false)[]) => parts.filter(Boolean).join("\n\n");

function quoteMessage({ service, vehicle, client, link }: MessageData): string {
  const quote = currentQuote(service);
  const priced = quote !== null && quote.lines.length > 0;
  const contents = [service.diagnosis && "el diagnóstico", service.photos.length > 0 && "las fotos"].filter(Boolean);
  const visible = contents.length > 0 ? `${contents.join(", ")} y el detalle` : "el detalle";

  return paragraphs(
    `Hola ${firstName(client)}, te escribimos de ${WORKSHOP.name}.`,
    sentences(
      `${service.diagnosis ? "Ya revisamos" : "Recibimos"} tu ${vehicleName(vehicle)}.`,
      service.diagnosis ? FINDINGS[service.id] : undefined,
      priced && `Te mandamos la versión ${quote.version} del presupuesto: ${formatMoneyCents(quoteTotals(quote).total)}.`,
    ),
    link !== null && `Aquí puedes ver ${visible}:\n${link}`,
    `${priced && !quote.answer ? "Para autorizar o si" : "Si"} tienes dudas, contéstanos por aquí o llámanos al ${formatPhone(WORKSHOP.phone)}.`,
  );
}

function readyMessage({ service, vehicle, client, link }: MessageData): string {
  const { balance } = totals(service);
  return paragraphs(
    `Hola ${firstName(client)}, ¡tu ${vehicleName(vehicle)} ya está listo!`,
    sentences(
      `Puedes pasar por él hoy de ${WORKSHOP.hours}.`,
      balance !== null && balance > 0 && `Saldo pendiente: ${formatMoneyCents(balance)}.`,
    ),
    link !== null && `Detalle del servicio:\n${link}`,
    `${WORKSHOP.name} · ${WORKSHOP.address}.`,
  );
}
