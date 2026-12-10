// Dibujo del escáner que hace de fotografía (Tienda.dc.html y Admin.dc.html).
type ProductArtProps = {
  size: number;
  strokeWidth?: number;
  simple?: boolean; // solo cuerpo y pantalla, para la miniatura de la lista
};

export function ProductArt({ size, strokeWidth = 2, simple = false }: ProductArtProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden="true"
    >
      <rect x="16" y="6" width="32" height="44" rx="6" />
      <rect x="21" y="12" width="22" height="16" rx="2" />
      {!simple && (
        <>
          <circle cx="26" cy="37" r="2.5" />
          <circle cx="38" cy="37" r="2.5" />
          <path d="M28 44h8M32 50v8M26 58h12" />
        </>
      )}
    </svg>
  );
}
