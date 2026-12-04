import localFont from "next/font/local";

// Archivos copiados del prototipo (subset "latin" de Google Fonts: cubre español completo).
// Licencia: ./OFL.txt

/** Texto general (variable 400–700). */
export const inter = localFont({
  src: "./Inter-Variable-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
});

/** Títulos, cifras y KPIs. */
export const barlow = localFont({
  src: [
    { path: "./Barlow-500-latin.woff2", weight: "500", style: "normal" },
    { path: "./Barlow-600-latin.woff2", weight: "600", style: "normal" },
    { path: "./Barlow-700-latin.woff2", weight: "700", style: "normal" },
    { path: "./Barlow-800-latin.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-barlow",
  display: "swap",
});

/** Solo para el logotipo "Motor al Día". */
export const poppins = localFont({
  src: "./Poppins-700-italic-latin.woff2",
  weight: "700",
  style: "italic",
  variable: "--font-poppins",
  display: "swap",
  preload: false,
});
