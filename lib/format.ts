// Formatos de texto visibles: teléfonos, dinero y kilometraje.

export function digits(value: string): string {
  return value.replace(/\D/g, "");
}

// "3314582290" → "33 1458 2290"
export function formatPhone(phone: string): string {
  const d = digits(phone);
  if (d.length !== 10) return phone;
  return `${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}`;
}

const thousands = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

// 4650 → "$4,650"
export function formatMoney(amount: number): string {
  return `$${thousands.format(amount)}`;
}

// 86400 → "86,400 km"
export function formatKm(km: number): string {
  return `${thousands.format(km)} km`;
}

const cents = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// 4650 → "$4,650.00"
export function formatMoneyCents(amount: number): string {
  return `$${cents.format(amount)}`;
}

// "$1,250.50" → 1250.5. null si no es un número. Redondea a centavos.
export function parseAmount(text: string): number | null {
  const clean = text.replace(/[$,\s]/g, "");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(clean)) return null;
  return Math.round(Number(clean) * 100) / 100;
}

export function isEmail(text: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text.trim());
}

// "José Luis Ramos" → "JL": primera letra de las dos primeras palabras.
export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}
