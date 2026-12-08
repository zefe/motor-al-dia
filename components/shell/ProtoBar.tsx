"use client";

// Barra de prototipo con el selector «Ver como» (Main.dc.html). Visible en todas las rutas.
import { useOptimistic, useTransition } from "react";
import { usePathname } from "next/navigation";
import { setRole } from "@/app/actions/role";
import { DEFAULT_ROLE, ROLES, ROLE_OPTIONS, type Role } from "@/lib/roles";

// Sin role (mientras se lee la cookie) el selector se muestra deshabilitado.
export function ProtoBar({ role }: { role?: Role }) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(role ?? DEFAULT_ROLE);

  function onChange(next: Role) {
    startTransition(async () => {
      setShown(next);
      // En /login el rol cambia sin salir; dentro del shell lleva al inicio del rol.
      await setRole(next, pathname !== "/login");
    });
  }

  return (
    <div className="proto">
      <span>
        <b>Prototipo</b> · datos ficticios · las acciones son simulaciones y no guardan información
      </span>
      <label className="rolebox">
        <span>Ver como:</span>
        <select
          className="inp"
          value={shown}
          disabled={!role || isPending}
          onChange={(e) => onChange(e.target.value as Role)}
          aria-label="Cambiar rol simulado"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_OPTIONS[r]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
