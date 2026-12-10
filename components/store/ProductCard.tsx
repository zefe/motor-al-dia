// Tarjeta de producto del catálogo (Tienda.dc.html). También es la vista previa del formulario.
import Link from "next/link";
import { ProductArt } from "@/components/store/ProductArt";
import { formatMoney } from "@/lib/format";
import type { Availability, Product } from "@/lib/mock/products";

export const AVAILABILITY_TONE: Record<Availability, string> = {
  Disponible: "t-green",
  "Pocas piezas": "t-amber",
  Agotado: "t-red",
};

type ProductCardProps = {
  product: Pick<Product, "name" | "short" | "price" | "availability">;
  href?: string; // sin él, el botón es solo un dibujo
};

export function ProductCard({ product, href }: ProductCardProps) {
  const { name, short, price, availability } = product;
  return (
    <div className="card gap-3 p-3.5">
      <div className="prod-img">
        <span className="badge-ej">Ejemplo</span>
        <ProductArt size={88} />
      </div>
      <div className="stack gap-1">
        <h3 className="wrap-anywhere">{name}</h3>
        <p className="muted small wrap-anywhere">{short}</p>
      </div>
      {/* Al fondo, para que precio y botón queden alineados entre tarjetas. */}
      <div className="between mt-auto">
        <span className="price num">{formatMoney(price)}</span>
        <span className={`tag ${AVAILABILITY_TONE[availability]}`}>{availability}</span>
      </div>
      {href ? (
        <Link href={href} className="btn btn-s btn-block" aria-label={`Ver producto: ${name}`}>
          Ver producto
        </Link>
      ) : (
        <span className="btn btn-s btn-block cursor-default" aria-hidden="true">
          Ver producto
        </span>
      )}
    </div>
  );
}
