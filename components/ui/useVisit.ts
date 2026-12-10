"use client";
// Número de visita a la pantalla. Las rutas quedan montadas pero ocultas (<Activity>): úsalo como `key`
// de un formulario para que al volver empiece limpio, sin lo escrito ni los errores de la vez anterior.
import { useLayoutEffect, useState } from "react";

export function useVisit(): number {
  const [visit, setVisit] = useState(0);
  // La limpieza corre al ocultarse la ruta.
  useLayoutEffect(() => () => setVisit((v) => v + 1), []);
  return visit;
}
