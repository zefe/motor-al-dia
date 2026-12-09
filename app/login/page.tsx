import type { Metadata } from "next";
import Image from "next/image";
import { LoginCard } from "@/components/auth/LoginCard";
import { LogoFull } from "@/components/brand/Logo";

export const metadata: Metadata = { title: "Iniciar sesión · Motor al Día" };

// Pantalla de acceso (Acceso.dc.html): panel de marca a la izquierda y tarjeta de acceso a la derecha.
export default function LoginPage() {
  return (
    <main className="auth">
      <section className="auth-brand">
        <div className="auth-glow hide-sm" aria-hidden="true" />
        <div className="auth-hero">
          <LogoFull className="auth-logo" />
          <h1>
            Tu taller al día,
            <br />
            <span className="accent">de principio a fin</span>
          </h1>
          <div className="auth-rule" aria-hidden="true" />
          <p className="auth-lead">Gestiona clientes, servicios y diagnósticos de tu taller en un solo lugar.</p>
        </div>
        <div className="auth-spacer hide-sm" aria-hidden="true" />
        <Image
          className="auth-decor hide-sm"
          src="/brand/velocimetro-decorativo.svg"
          alt=""
          width={510}
          height={435}
          unoptimized
          priority
        />
      </section>

      <section className="auth-side">
        <LoginCard />
        <p className="auth-foot">Prototipo: no hay autenticación real ni se envían correos.</p>
      </section>
    </main>
  );
}
