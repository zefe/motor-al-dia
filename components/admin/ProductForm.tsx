"use client";
// Crear / editar producto con vista previa (Admin.dc.html). Sin `id` es un alta.
// El producto se busca aquí, y no en el servidor, porque puede ser uno creado en esta visita.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";
import { ProductCard } from "@/components/store/ProductCard";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { NotAvailable } from "@/components/ui/NotAvailable";
import { useVisit } from "@/components/ui/useVisit";
import { formatMoney } from "@/lib/format";
import type { Availability, Product } from "@/lib/mock/products";

const AVAILABILITIES: Availability[] = ["Disponible", "Pocas piezas", "Agotado"];

export function ProductForm({ id }: { id?: string }) {
  const { state } = useSimulation();
  const visit = useVisit();
  const product = state.products.find((p) => p.id === id);

  if (id !== undefined && !product) {
    return (
      <NotAvailable title="No encontramos este producto" href="/admin/products" action="Volver a productos" icon="box">
        Búscalo en la lista de productos de la tienda.
      </NotAvailable>
    );
  }

  const title = product ? "Editar producto" : "Nuevo producto";
  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            <Link href="/admin/products">Productos</Link>
            <span>›</span>
            <span>{title}</span>
          </div>
          <h1>{title}</h1>
        </div>
      </div>
      {/* «Activo» va en la clave: puede cambiar desde la lista mientras esta ruta está oculta. */}
      <Fields key={`${visit}-${product?.active}`} product={product} />
      <SimulationToast />
    </div>
  );
}

function Fields({ product }: { product?: Product }) {
  const router = useRouter();
  const { dispatch } = useSimulation();
  const [name, setName] = useState(product?.name ?? "");
  const [short, setShort] = useState(product?.short ?? "");
  const [priceText, setPriceText] = useState(product ? formatMoney(product.price).slice(1) : "");
  const [availability, setAvailability] = useState<Availability>(product?.availability ?? "Disponible");
  const [photos, setPhotos] = useState(product?.photos ?? []);
  const [active, setActive] = useState(product?.active ?? true);
  const [tried, setTried] = useState(false); // los errores aparecen al intentar guardar

  const price = parsePrice(priceText);
  const errors = {
    name: name.trim() ? "" : "Escribe el nombre del producto.",
    short: short.trim() ? "" : "Escribe una descripción.",
    price: price === null ? "Escribe un precio válido." : "",
  };
  const shown = tried ? errors : { name: "", short: "", price: "" };

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (errors.name || errors.short || price === null) {
      setTried(true);
      return;
    }
    const data = { name: name.trim(), short: short.trim(), price, availability, photos, active };
    dispatch(product ? { type: "updateProduct", id: product.id, data } : { type: "createProduct", data });
    router.push("/admin/products");
  }

  return (
    <div className="two">
      <div className="card">
        <form className="form" noValidate onSubmit={onSubmit}>
          <div className="field">
            <label className="lbl" htmlFor="pn">
              Nombre
            </label>
            <input
              id="pn"
              className={shown.name ? "inp bad" : "inp"}
              autoComplete="off"
              value={name}
              aria-invalid={Boolean(shown.name)}
              aria-describedby={shown.name ? "pn-err" : undefined}
              onChange={(e) => setName(e.target.value)}
            />
            <FieldError id="pn-err" text={shown.name} />
          </div>
          <div className="field">
            <label className="lbl" htmlFor="pd">
              Descripción
            </label>
            <textarea
              id="pd"
              className={shown.short ? "inp bad" : "inp"}
              value={short}
              aria-invalid={Boolean(shown.short)}
              aria-describedby={shown.short ? "pd-err" : undefined}
              onChange={(e) => setShort(e.target.value)}
            />
            <FieldError id="pd-err" text={shown.short} />
          </div>
          <div className="fgrid">
            <div className="field">
              <label className="lbl" htmlFor="pp">
                Precio (MXN)
              </label>
              <input
                id="pp"
                className={shown.price ? "inp num bad" : "inp num"}
                inputMode="numeric"
                autoComplete="off"
                value={priceText}
                aria-invalid={Boolean(shown.price)}
                aria-describedby={shown.price ? "pp-err" : undefined}
                onChange={(e) => setPriceText(e.target.value)}
              />
              <FieldError id="pp-err" text={shown.price} />
            </div>
            <div className="field">
              <label className="lbl" htmlFor="pa">
                Disponibilidad
              </label>
              <select
                id="pa"
                className="inp"
                value={availability}
                onChange={(e) => setAvailability(e.target.value as Availability)}
              >
                {AVAILABILITIES.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <span className="lbl">Fotografías</span>
            <div className="photos grid-cols-[repeat(auto-fill,minmax(100px,1fr))]">
              {photos.map((photo, i) => (
                // Por posición: los nombres pueden repetirse y las fotos no se quitan ni se ordenan.
                <div key={i} className="ph aspect-square">
                  {photo}
                  {i === 0 && <div className="cap">Principal</div>}
                </div>
              ))}
              <button
                type="button"
                className="ph up aspect-square cursor-pointer font-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-or"
                aria-label="Agregar fotografía"
                onClick={() => setPhotos([...photos, "Foto nueva"])}
              >
                <Icon name="plus" size={22} strokeWidth={2} />
                Agregar
              </button>
            </div>
          </div>
          <label className="check">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            <span>Producto activo (visible en la tienda)</span>
          </label>
          {/* En celular no se pega abajo: la barra inferior la taparía. */}
          <div className="formbar @max-[900px]:static">
            <Link href="/admin/products" className="btn btn-g">
              Cancelar
            </Link>
            <button type="submit" className="btn btn-p">
              Guardar producto
            </button>
          </div>
        </form>
      </div>

      <div className="stack">
        <span className="lbl">Vista previa en la tienda</span>
        <ProductCard product={{ name: name.trim() || "Nombre del producto", short, price: price ?? 0, availability }} />
        {!active && (
          <Alert variant="warn" title="Producto inactivo">
            Los talleres no lo verán hasta que lo actives.
          </Alert>
        )}
      </div>
    </div>
  );
}

function FieldError({ id, text }: { id: string; text: string }) {
  if (!text) return null;
  return (
    <span id={id} className="err">
      {text}
    </span>
  );
}

// "$4,850" → 4850. Solo pesos enteros mayores que 0; null si no lo es.
function parsePrice(text: string): number | null {
  const clean = text.replace(/[$,\s]/g, "");
  if (!/^\d+$/.test(clean)) return null;
  const price = Number(clean);
  return price > 0 && Number.isSafeInteger(price) ? price : null;
}
