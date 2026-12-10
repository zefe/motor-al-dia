// Importes de un servicio: siempre se calculan desde conceptos y pagos, nunca se guardan aparte.
// Funciones puras, usadas en servidor y cliente.
import type { QuoteVersion, Service } from "@/lib/mock/services";

export type QuoteTotals = { labor: number; parts: number; total: number };
export type ServiceTotals = { total: number | null; paid: number; balance: number | null };

export function quoteTotals(version: Pick<QuoteVersion, "lines">): QuoteTotals {
  let labor = 0;
  let parts = 0;
  for (const line of version.lines) {
    const amount = line.qty * line.unitPrice;
    if (line.kind === "labor") labor += amount;
    else parts += amount;
  }
  return { labor, parts, total: labor + parts };
}

// La versión vigente: la más nueva, o null si no hay presupuesto.
export function currentQuote(service: Pick<Service, "quotes">): QuoteVersion | null {
  return service.quotes.at(-1) ?? null;
}

// La versión que se cobra: la más nueva que no fue «No autorizado», o null.
export function payableQuote(service: Pick<Service, "quotes">): QuoteVersion | null {
  return service.quotes.findLast((q) => q.answer?.accepted !== false) ?? null;
}

// total y balance son null («—») sin versión cobrable o con el servicio cancelado.
export function totals(service: Pick<Service, "quotes" | "payments" | "status">): ServiceTotals {
  const paid = service.payments.reduce((sum, p) => sum + p.amount, 0);
  const quote = service.status === "Cancelado" ? null : payableQuote(service);
  if (!quote) return { total: null, paid, balance: null };
  const { total } = quoteTotals(quote);
  return { total, paid, balance: Math.max(0, total - paid) };
}
