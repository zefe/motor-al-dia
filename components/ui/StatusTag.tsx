// Etiqueta de estado (.tag) para servicios y citas, con los tonos del prototipo.
import type { ServiceStatus } from "@/lib/mock/dashboard";

export type TagStatus = ServiceStatus | "Programada" | "Recibida" | "Cancelada";

const TONE: Record<TagStatus, string> = {
  Recibido: "t-gray",
  "En diagnóstico": "t-blue",
  "Esperando autorización": "t-amber",
  Autorizado: "t-teal",
  "En reparación": "t-orange",
  "Listo para entrega": "t-green",
  Entregado: "t-gray",
  "No autorizado": "t-red",
  Cancelado: "t-red",
  Programada: "t-blue",
  Recibida: "t-green",
  Cancelada: "t-red",
};

export function StatusTag({ status, className = "" }: { status: TagStatus; className?: string }) {
  return <span className={`tag ${TONE[status]} ${className}`.trim()}>{status}</span>;
}
