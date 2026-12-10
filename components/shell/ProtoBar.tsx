"use client";

// Barra de prototipo con el selector «Ver como» (Main.dc.html). Visible en la app y en /login, no en /v/*.
import { useOptimistic, useTransition, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { setRole } from "@/app/actions/role";
import { DEFAULT_ROLE, ROLES, ROLE_OPTIONS, homeFor, type Role } from "@/lib/roles";

function Bar({ children }: { children: ReactNode }) {
  return (
    <div className="proto">
      <span>
        <b>Prototipo</b> · datos ficticios · las acciones son simulaciones y no guardan información
      </span>
      <label className="rolebox">
        <span>Ver como:</span>
        {children}
      </label>
    </div>
  );
}

const OPTIONS = ROLES.map((r) => (
  <option key={r} value={r}>
    {ROLE_OPTIONS[r]}
  </option>
));

// Mientras se lee la cookie: sin hooks de ruta (va fuera de <Suspense>) y con el selector deshabilitado.
export function ProtoBarPlaceholder() {
  return (
    <Bar>
      <select className="inp" defaultValue={DEFAULT_ROLE} disabled aria-label="Cambiar rol simulado">
        {OPTIONS}
      </select>
    </Bar>
  );
}

export function ProtoBar({ role }: { role: Role }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(role);

  function onChange(next: Role) {
    startTransition(async () => {
      setShown(next);
      // En /login el rol cambia sin salir; dentro del shell lleva al inicio del rol.
      await setRole(next);
      if (pathname !== "/login") startTransition(() => router.push(homeFor(next)));
    });
  }

  return (
    <Bar>
      <select
        className="inp"
        value={shown}
        disabled={isPending}
        onChange={(e) => onChange(e.target.value as Role)}
        aria-label="Cambiar rol simulado"
      >
        {OPTIONS}
      </select>
    </Bar>
  );
}
