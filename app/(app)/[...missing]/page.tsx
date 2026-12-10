import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Página no encontrada · Motor al Día" };

// Cualquier ruta que no existe. Sin este catch-all usaría el 404 de la raíz, fuera del menú.
export default function MissingPage() {
  return (
    <Suspense fallback={<div className="screen" />}>
      <Missing />
    </Suspense>
  );
}

// connection() lo difiere a la petición: lanzar notFound() en el prerender deja errores en `next dev`.
async function Missing(): Promise<null> {
  await connection();
  notFound();
}
