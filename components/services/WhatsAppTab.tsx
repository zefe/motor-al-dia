"use client";
// Pestaña «WhatsApp» (Comunicacion.dc.html): mensaje editable, vista previa y enlace privado del cliente.
// La app prepara el texto y abre WhatsApp; el envío lo hace una persona. El mecánico no la ve.
import { useState, type Dispatch } from "react";
import { DeliveryModal } from "@/components/services/DeliveryModal";
import { buildMessage } from "@/components/services/messages";
import type { Author, DetailAction, DetailState, MessageKind } from "@/components/services/serviceReducer";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { formatShortYear } from "@/lib/date";
import { formatMoneyCents, formatPhone } from "@/lib/format";
import { shortName, type Client, type Vehicle } from "@/lib/mock/clients";
import { isClosed, type Service } from "@/lib/mock/services";
import { totals } from "@/lib/service-totals";

const KINDS: { id: MessageKind; label: string }[] = [
  { id: "quote", label: "Diagnóstico y presupuesto" },
  { id: "ready", label: "Vehículo listo" },
];

type WhatsAppTabProps = {
  service: Service;
  vehicle: Vehicle;
  client: Client;
  link: DetailState["link"];
  message: DetailState["message"];
  origin: string;
  dispatch: Dispatch<DetailAction>;
  author: () => Author;
};

export function WhatsAppTab({ service, vehicle, client, link, message, origin, dispatch, author }: WhatsAppTabProps) {
  const [opened, setOpened] = useState(false); // ya se abrió WhatsApp: falta saber si se envió
  const [delivering, setDelivering] = useState(false);
  const { balance } = totals(service);
  const kind = message.kind ?? (service.status === "Listo para entrega" ? "ready" : "quote");
  const url = `${origin}/v/${link.token}`;
  const text = message.edits[kind] ?? buildMessage(kind, { service, vehicle, client, link: link.expired ? null : url });

  return (
    <div className="stack gap-5">
      <Alert variant="info" title="Tú revisas y envías el mensaje">
        Motor al Día prepara el texto y abre WhatsApp con el número del cliente. El envío lo hace el personal desde
        WhatsApp; la plataforma no manda mensajes por su cuenta.
      </Alert>

      <div className="seg" role="group" aria-label="Tipo de mensaje">
        {KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            className={k.id === kind ? "on" : ""}
            aria-pressed={k.id === kind}
            onClick={() => {
              dispatch({ type: "pickMessage", kind: k.id });
              setOpened(false);
            }}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="two">
        <div className="stack gap-5">
          <div className="card">
            <h3>
              Mensaje para {shortName(client)} · <span className="num">{formatPhone(client.phone)}</span>
            </h3>
            <div className="field">
              <label className="lbl" htmlFor="message-text">
                Texto (puedes ajustarlo)
              </label>
              <textarea
                id="message-text"
                className="inp min-h-[190px]"
                value={text}
                onChange={(e) => dispatch({ type: "editMessage", kind, text: e.target.value })}
              />
            </div>
            <div className="actions">
              <a
                className="btn btn-wa"
                href={`https://wa.me/52${client.phone}?text=${encodeURIComponent(text)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpened(true)}
              >
                <Icon name="whatsapp" size={18} strokeWidth={2} />
                Abrir WhatsApp con el mensaje
              </a>
              {kind === "ready" && !isClosed(service.status) && (
                <button type="button" className="btn btn-s" onClick={() => setDelivering(true)}>
                  Registrar entrega
                </button>
              )}
            </div>
            {opened && (
              <div className="alert a-ok items-center" role="status">
                <div className="between flex-1">
                  <div>
                    <b>¿Enviaste el mensaje?</b>
                    Confírmalo para registrarlo en el historial.
                  </div>
                  <button
                    type="button"
                    className="btn btn-s btn-sm"
                    onClick={() => {
                      dispatch({ type: "messageSent", kind, ...author() });
                      setOpened(false);
                    }}
                  >
                    Sí, ya lo envié
                  </button>
                </div>
              </div>
            )}
            {/* Solo si se entregó en esta visita: los que ya venían cerrados no necesitan el aviso. */}
            {kind === "ready" && service.status === "Entregado" && !link.expired && (
              <Alert variant="ok" title="Entrega registrada (simulación)">
                El servicio pasó a «Entregado».
                {balance !== null && balance > 0 && ` Saldo pendiente: ${formatMoneyCents(balance)}.`}
              </Alert>
            )}
          </div>

          <LinkCard service={service} link={link} url={url} origin={origin} dispatch={dispatch} author={author} />
        </div>

        <div className="card">
          <h3>Vista previa en WhatsApp</h3>
          <div className="wa">
            <div className="faint text-center text-[#8696A0]">Hoy</div>
            <div className="wa-b wrap-anywhere">{text}</div>
            <div className="self-end text-[11px] text-[#8696A0]">Mensaje de ejemplo · no enviado</div>
          </div>
        </div>
      </div>

      <DeliveryModal
        open={delivering}
        onClose={() => setDelivering(false)}
        balance={balance ?? 0}
        clientName={client.name}
        now={() => author().at}
        onSave={(receivedBy, deliveredAt) => {
          dispatch({ type: "deliver", receivedBy, deliveredAt, ...author() });
          setDelivering(false);
        }}
      />
    </div>
  );
}

type LinkCardProps = Pick<WhatsAppTabProps, "service" | "link" | "origin" | "dispatch" | "author"> & { url: string };

function LinkCard({ service, link, url, origin, dispatch, author }: LinkCardProps) {
  const [confirming, setConfirming] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      dispatch({ type: "notify", text: "Enlace copiado." });
    } catch {
      // Sin permiso, o sin https: el navegador no da acceso al portapapeles.
      dispatch({ type: "notify", text: "No se pudo copiar. Selecciona el enlace y cópialo." });
    }
  }

  return (
    <div className="card">
      <div className="card-t">
        <h3>Enlace privado del cliente</h3>
        <span className={`tag ${link.expired ? "t-gray" : "t-green"}`}>{link.expired ? "Vencido" : "Vigente"}</span>
      </div>
      <div className="linkbox">
        <code className={link.expired ? "py-2" : ""}>{url}</code>
        {!link.expired && (
          <button type="button" className="btn btn-s btn-sm" onClick={copy}>
            Copiar
          </button>
        )}
      </div>
      {link.expired ? (
        <span className="faint">El servicio está cerrado: el enlace ya no muestra su información.</span>
      ) : (
        <span className="faint">
          Muestra estado, diagnóstico, notas, fotos y el presupuesto vigente. Vence en 30 días · creado{" "}
          {link.previous ? "hoy" : formatShortYear(service.received.date)}.
        </span>
      )}
      {link.previous && (
        <div className="inset small">
          <span className="tag t-red mr-1.5 h-[22px]">Invalidado</span>{" "}
          <span className="faint wrap-anywhere">
            {origin}/v/{link.previous} ya no abre la información del servicio.
          </span>
        </div>
      )}
      {!link.expired && (
        <div className="actions">
          <a className="btn btn-s" href={`/v/${link.token}`} target="_blank" rel="noopener noreferrer">
            Ver lo que verá el cliente
          </a>
          {!link.previous && (
            <button type="button" className="btn btn-d" onClick={() => setConfirming(true)}>
              Invalidar y generar nuevo
            </button>
          )}
        </div>
      )}

      <Modal open={confirming} onClose={() => setConfirming(false)} label="Invalidar enlace">
        <h2>¿Invalidar el enlace actual?</h2>
        <p className="muted">
          Quien tenga el enlace anterior ya no podrá ver la información del servicio. Se generará uno nuevo que tendrás
          que compartir otra vez.
        </p>
        <p className="small">Úsalo si el enlace se envió a otro número o si el cliente lo reenvió por error.</p>
        <div className="actions justify-end">
          <button type="button" className="btn btn-g" onClick={() => setConfirming(false)}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-d"
            onClick={() => {
              dispatch({ type: "renewLink", ...author() });
              setConfirming(false);
            }}
          >
            Invalidar y generar nuevo
          </button>
        </div>
      </Modal>
    </div>
  );
}
