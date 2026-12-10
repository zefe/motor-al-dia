"use client";
// Aviso al pie de la pantalla; se quita solo. En celular queda por encima de la barra inferior.
// Va dentro de .screen. Dale un `key` distinto a cada aviso para reiniciar el tiempo.
import { useEffect, useEffectEvent } from "react";

export function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  const done = useEffectEvent(onDone);
  useEffect(() => {
    const timer = setTimeout(() => done(), 6000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div role="status" className="toast sticky bottom-5 z-10 self-start @max-[900px]:bottom-[88px]">
      {text}
    </div>
  );
}
