"use client";

// Tarjeta de acceso (Acceso.dc.html): iniciar sesión, recuperar contraseña y «Revisa tu correo».
// Todo es simulado: valida en cliente y navega al inicio del rol activo.
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { DEFAULT_ROLE, ROLE_COOKIE, homeFor, isRole } from "@/lib/roles";

type View = "login" | "recover" | "sent";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function emailError(value: string): string {
  const email = value.trim();
  if (!email) return "Escribe tu correo electrónico.";
  return EMAIL_RE.test(email) ? "" : "Escribe un correo válido, por ejemplo tu@correo.com.";
}

// El rol solo se necesita al enviar, así que se lee de la cookie en ese momento.
function currentRole() {
  const value = document.cookie
    .split("; ")
    .find((c) => c.startsWith(ROLE_COOKIE + "="))
    ?.split("=")[1];
  return isRole(value) ? value : DEFAULT_ROLE;
}

export function LoginCard() {
  const router = useRouter();
  const [view, setView] = useState<View>("login");
  const [email, setEmail] = useState("");
  // Igual que el prototipo: la contraseña viene precargada para mostrar el campo enmascarado.
  const [password, setPassword] = useState("contraseña");
  const [showPassword, setShowPassword] = useState(false);
  const [tried, setTried] = useState(false);
  const [triedRecover, setTriedRecover] = useState(false);
  const [loading, setLoading] = useState(false);

  const emErr = emailError(email);
  const loginEmailErr = tried ? emErr : "";
  const passwordErr = tried && !password;
  const recoverEmailErr = triedRecover ? emErr : "";

  function login(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (emErr || !password) return;
    setLoading(true);
    setTimeout(() => {
      router.push(homeFor(currentRole()));
      setLoading(false);
    }, 700);
  }

  function send(e: FormEvent) {
    e.preventDefault();
    setTriedRecover(true);
    if (!emErr) setView("sent");
  }

  function toLogin() {
    setView("login");
    setTried(false);
  }

  function toRecover() {
    setView("recover");
    setTriedRecover(false);
  }

  if (view === "sent") {
    return (
      <div className="auth-card">
        <div className="auth-sent">
          <div className="auth-sent-ico">
            <Icon name="mail" size={28} strokeWidth={2} />
          </div>
          <h2 className="sm">Revisa tu correo</h2>
          <p className="auth-text">
            Si <b>{email.trim()}</b> está registrado, te enviamos un enlace para crear una nueva contraseña. El
            enlace vence en 1 hora.
          </p>
          <p className="auth-note">
            ¿No te llegó? Revisa la carpeta de spam o{" "}
            <button type="button" className="auth-link inline" onClick={toRecover}>
              vuelve a enviarlo
            </button>
            .
          </p>
        </div>
        <button type="button" className="auth-btn" onClick={toLogin}>
          Volver a iniciar sesión
        </button>
      </div>
    );
  }

  if (view === "recover") {
    return (
      <form className="auth-card" onSubmit={send} noValidate>
        <div className="auth-field">
          <h2 className="sm">Recuperar contraseña</h2>
          <p className="auth-text">
            Escribe el correo con el que entras y te enviaremos instrucciones para crear una nueva contraseña.
          </p>
        </div>
        <div className="auth-field">
          <label className="auth-label" htmlFor="recover-email">
            Correo electrónico
          </label>
          <div className={`auth-inp${recoverEmailErr ? " bad" : ""}`}>
            <Icon name="mail" size={22} strokeWidth={1.6} />
            <input
              id="recover-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!recoverEmailErr}
              aria-describedby={recoverEmailErr ? "recover-email-err" : undefined}
            />
          </div>
          {recoverEmailErr && (
            <span id="recover-email-err" className="err auth-err">
              {recoverEmailErr}
            </span>
          )}
        </div>
        <button type="submit" className="auth-btn mt">
          Enviar instrucciones
        </button>
        <button type="button" className="auth-link back" onClick={toLogin}>
          Volver a iniciar sesión
        </button>
      </form>
    );
  }

  return (
    <form className="auth-card" onSubmit={login} noValidate>
      <h2>Iniciar sesión</h2>
      <div className="auth-field">
        <label className="auth-label" htmlFor="login-email">
          Correo electrónico
        </label>
        <div className={`auth-inp${loginEmailErr ? " bad" : ""}`}>
          <Icon name="mail" size={22} strokeWidth={1.6} />
          <input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!loginEmailErr}
            aria-describedby={loginEmailErr ? "login-email-err" : undefined}
          />
        </div>
        {loginEmailErr && (
          <span id="login-email-err" className="err auth-err">
            {loginEmailErr}
          </span>
        )}
      </div>
      <div className="auth-field">
        <div className="auth-field-head">
          <label className="auth-label" htmlFor="login-password">
            Contraseña
          </label>
          <button type="button" className="auth-link" onClick={toRecover}>
            Olvidé mi contraseña
          </button>
        </div>
        <div className={`auth-inp${passwordErr ? " bad" : ""}`}>
          <Icon name="lock" size={22} strokeWidth={1.6} />
          <input
            id="login-password"
            className={showPassword ? undefined : "masked"}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Tu contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={passwordErr}
            aria-describedby={passwordErr ? "login-password-err" : undefined}
          />
          <button
            type="button"
            className="auth-eye"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            <Icon name={showPassword ? "eye-off" : "eye"} size={22} strokeWidth={1.6} />
          </button>
        </div>
        {passwordErr && (
          <span id="login-password-err" className="err auth-err">
            Escribe tu contraseña.
          </span>
        )}
      </div>
      <button type="submit" className="auth-btn mt" disabled={loading}>
        {loading && <span className="spin" aria-hidden="true" />}
        {loading ? "Entrando…" : "Iniciar sesión"}
      </button>
    </form>
  );
}
