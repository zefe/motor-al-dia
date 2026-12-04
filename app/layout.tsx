import type { Metadata } from "next";
import { barlow, inter, poppins } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Motor al Día",
  description: "Plataforma para talleres mecánicos",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${barlow.variable} ${poppins.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
