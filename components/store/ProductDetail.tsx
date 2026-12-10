"use client";
// Detalle del producto y consulta por WhatsApp (Tienda.dc.html).
// El producto se busca aquí, y no en el servidor, porque puede ser uno creado en esta visita.
import Link from "next/link";
import { useState } from "react";
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";
import { ProductArt } from "@/components/store/ProductArt";
import { AVAILABILITY_TONE } from "@/components/store/ProductCard";
import { PreviewAlert } from "@/components/store/StoreCatalog";
import { Icon } from "@/components/ui/Icon";
import { NotAvailable } from "@/components/ui/NotAvailable";
import { useVisit } from "@/components/ui/useVisit";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/mock/products";
import { USERS } from "@/lib/roles";
import { WORKSHOP } from "@/lib/workshop";

const MAX_THUMBS = 4;

export function ProductDetail({ id, preview }: { id: string; preview: boolean }) {
  const { state } = useSimulation();
  // Al volver a la ruta, la foto elegida y el mensaje empiezan de nuevo.
  const visit = useVisit();
  const product = state.products.find((p) => p.id === id);

  if (!product?.active) {
    return (
      <NotAvailable
        title="Este producto ya no está disponible"
        href="/store"
        action="Volver a la tienda"
        icon="store"
      >
        Revisa los demás escáneres de la tienda.
      </NotAvailable>
    );
  }

  return (
    <div className="screen">
      {preview && <PreviewAlert />}
      <div className="crumb">
        <Link href="/store">Tienda</Link>
        <span>›</span>
        <span>{product.name}</span>
      </div>
      <div className="flex flex-wrap items-start gap-5">
        <Gallery key={`photos-${visit}`} photos={product.photos} />
        <div className="card flex-[1_1_320px] gap-4">
          <span className={`tag self-start ${AVAILABILITY_TONE[product.availability]}`}>{product.availability}</span>
          <h1 className="wrap-anywhere">{product.name}</h1>
          <span className="price num text-[34px]">{formatMoney(product.price)}</span>
          <p className="muted whitespace-pre-line wrap-anywhere">{product.long || product.short}</p>
          {product.includes && (
            <div className="inset stack gap-1.5">
              <b>Incluye</b>
              <span className="muted small">{product.includes}</span>
            </div>
          )}
          <Ask key={`ask-${visit}`} product={product} preview={preview} />
        </div>
      </div>
      <SimulationToast />
    </div>
  );
}

function Gallery({ photos }: { photos: string[] }) {
  // Por posición: los nombres pueden repetirse («Foto nueva»).
  const [picked, setPicked] = useState(0);
  return (
    <div className="stack flex-[1_1_300px]">
      <div className="prod-img aspect-square overflow-hidden">
        <span className="badge-ej">Ejemplo</span>
        <ProductArt size={180} strokeWidth={1.6} />
        {photos.length > 0 && (
          <div className="absolute inset-x-0 bottom-0 bg-black/60 px-3.5 py-2.5 text-sm text-tx" aria-live="polite">
            {photos[picked]}
          </div>
        )}
      </div>
      {photos.length > 0 && (
        <div className="grid grid-cols-4 gap-2.5" role="group" aria-label="Fotografías">
          {photos.slice(0, MAX_THUMBS).map((name, i) => (
            <button
              key={i}
              type="button"
              className={`ph aspect-square cursor-pointer font-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-or ${
                i === picked ? "border-or" : ""
              }`}
              aria-pressed={i === picked}
              onClick={() => setPicked(i)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// El dueño abre WhatsApp sin número: él elige el contacto. El administrador solo ve el mensaje.
function Ask({ product, preview }: { product: Product; preview: boolean }) {
  const [asked, setAsked] = useState(false);
  const message = `Hola, soy ${USERS.owner.firstName} de ${WORKSHOP.name}. Me interesa este producto: ${product.name} (${formatMoney(product.price)}). ¿Lo tienen disponible?`;
  const className = "btn btn-wa btn-block min-h-[52px]";
  const label = (
    <>
      <Icon name="whatsapp" size={18} strokeWidth={2} />
      Consultar por WhatsApp
    </>
  );

  return (
    <>
      {preview ? (
        <button type="button" className={className} onClick={() => setAsked(true)}>
          {label}
        </button>
      ) : (
        <a
          className={className}
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setAsked(true)}
        >
          {label}
        </a>
      )}
      <span className="faint">
        {preview
          ? "Es una vista previa: no se abre WhatsApp."
          : "Abre WhatsApp con un mensaje para el equipo de Motor al Día; tú eliges el contacto. La compra se acuerda directamente con ellos."}
      </span>
      {asked && (
        <div className="wa" role="status">
          <div className="wa-b">{message}</div>
        </div>
      )}
    </>
  );
}
