"use client";
// Diálogo (.overlay + .modal). Cierra con Escape, con clic afuera y al salir de la ruta.
// Déjalo siempre montado y controla `open`: el cierre al salir depende de que el efecto viva en la página.
import { useEffect, useEffectEvent, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  label: string; // nombre accesible del diálogo
  wide?: boolean;
  children: ReactNode;
};

export function Modal({ open, onClose, label, wide = false, children }: ModalProps) {
  const dialog = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);

  // Las rutas quedan montadas pero ocultas (<Activity>): sin esto, al volver seguiría abierto.
  useLayoutEffect(() => () => close(), []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    dialog.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") keepFocus(e, dialog.current);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [open]);

  if (!open) return null;

  // En <body>: los contenedores de la app (container-type) pueden atrapar a un hijo `fixed`.
  // El velo es su propio contenedor, para que .fgrid se acomode en celular dentro del diálogo.
  return createPortal(
    <div className="overlay @container" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialog}
        className={wide ? "modal wide outline-none" : "modal outline-none"}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

// Tab da la vuelta dentro del diálogo.
function keepFocus(e: KeyboardEvent, dialog: HTMLElement | null) {
  const items = dialog?.querySelectorAll<HTMLElement>(
    "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])",
  );
  if (!dialog || !items?.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || active === dialog)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}
