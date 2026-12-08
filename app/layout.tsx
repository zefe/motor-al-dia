import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { ProtoBar, ProtoBarPlaceholder } from "@/components/shell/ProtoBar";
import { getRole } from "@/lib/session";
import "./globals.css";

// Cuerpo de texto.
const inter = localFont({
  src: "./fonts/Inter-Variable.woff2",
  weight: "400 700",
  variable: "--font-inter",
  fallback: ["system-ui", "sans-serif"],
});

// Títulos y números.
const barlow = localFont({
  src: [
    { path: "./fonts/Barlow-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Barlow-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Barlow-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/Barlow-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-barlow",
});

// Logotipo (cursiva 700) y pantalla de acceso.
const poppins = localFont({
  src: [
    { path: "./fonts/Poppins-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Poppins-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Poppins-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Poppins-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/Poppins-700-Italic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-poppins",
  preload: false,
});

export const metadata: Metadata = {
  title: "Motor al Día",
  description: "Plataforma para talleres mecánicos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${barlow.variable} ${poppins.variable}`}
    >
      <body className="pc">
        <div className="app-wrap">
          {/* El rol viene de la cookie (request-time): va detrás de <Suspense>. */}
          <Suspense fallback={<ProtoBarPlaceholder />}>
            <RoleProtoBar />
          </Suspense>
          {children}
        </div>
      </body>
    </html>
  );
}

async function RoleProtoBar() {
  const role = await getRole();
  return <ProtoBar role={role} />;
}
