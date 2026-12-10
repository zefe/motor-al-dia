"use client";
// Después de registrar un taller: qué sigue y vista previa del correo (Admin.dc.html).
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Alert } from "@/components/ui/Alert";
import type { WorkshopData } from "@/components/simulation/simulationReducer";

const STEPS = [
  { dot: "gr", title: "Taller y cuenta del dueño creados", detail: "Ahora · Equipo Motor al Día" },
  { dot: "or", title: "Correo de confirmación enviado", detail: "El enlace vence en 48 horas" },
  { dot: "", title: "El dueño confirma y crea su contraseña", detail: "Entonces el taller cambia a «Activo»" },
];

export function ConfirmationSent({ workshop, onAnother }: { workshop: WorkshopData; onAnother: () => void }) {
  // Reemplaza al formulario en la misma ruta: sube al inicio y lleva ahí el foco.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    root.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={root} className="two outline-none" tabIndex={-1}>
      <div className="card">
        <Alert variant="ok" title="Taller registrado (simulación)">
          {workshop.name} quedó como «Pendiente de confirmación». Se envió el correo de confirmación a{" "}
          <b className="inline wrap-anywhere">{workshop.email}</b>.
        </Alert>
        <div className="tl">
          {STEPS.map((s) => (
            <div key={s.title} className="tl-i">
              <div className={`tl-d ${s.dot}`} />
              <div>
                <div className={`font-semibold ${s.dot ? "" : "text-tx2"}`}>{s.title}</div>
                <div className="faint">{s.detail}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="actions">
          <Link href="/admin/workshops" className="btn btn-p">
            Ver talleres
          </Link>
          <button type="button" className="btn btn-s" onClick={onAnother}>
            Registrar otro
          </button>
        </div>
      </div>
      <div className="stack">
        <span className="lbl">Vista previa del correo</span>
        <MailPreview workshop={workshop} />
        <span className="faint">Simulación: en el prototipo no se envía ningún correo.</span>
      </div>
    </div>
  );
}

// El correo va en claro, como lo vería el dueño en su bandeja.
function MailPreview({ workshop }: { workshop: WorkshopData }) {
  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] bg-[#F4F5F7] p-6 text-[15px] leading-[1.55] text-[#1C1F23] wrap-anywhere">
      <div className="text-[13px] text-[#5B6270]">
        De: Motor al Día &lt;no-responder@motoraldia.mx&gt;
        <br />
        Para: {workshop.email}
        <br />
        Asunto: <b className="text-[#1C1F23]">Confirma tu cuenta de Motor al Día</b>
      </div>
      <div className="h-px bg-[#DADDE2]" />
      <div className="font-logo text-[22px] font-bold italic">
        Motor <span className="text-[#E8640A]">al Día</span>
      </div>
      <p>Hola {workshop.owner.split(/\s+/)[0]}:</p>
      <p>
        Registramos <b>{workshop.name}</b> en Motor al Día y te dimos de alta como dueño. Confirma tu correo y crea tu
        contraseña para empezar.
      </p>
      <span className="self-start rounded-[10px] bg-or px-5 py-3 font-semibold text-[#1A0E03]">
        Confirmar mi cuenta
      </span>
      <p className="text-[13px] leading-normal text-[#5B6270]">
        El enlace vence en 48 horas. Si no esperabas este correo, ignóralo.
      </p>
    </div>
  );
}
