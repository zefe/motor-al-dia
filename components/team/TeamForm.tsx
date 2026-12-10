"use client";
// Agregar / editar usuario (Equipo.dc.html, vista «Formulario»). Sin `id` es un alta.
// El usuario se busca aquí, y no en el servidor, porque puede ser uno creado en esta visita.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";
import { Alert } from "@/components/ui/Alert";
import { NotAvailable } from "@/components/ui/NotAvailable";
import { useVisit } from "@/components/ui/useVisit";
import { isEmail } from "@/lib/format";
import type { TeamMember, TeamRole } from "@/lib/mock/team";

const ROLES: TeamRole[] = ["Recepcionista", "Mecánico"];

export function TeamForm({ id }: { id?: string }) {
  const { state } = useSimulation();
  const visit = useVisit();
  const member = state.team.find((m) => m.id === id);

  if (id !== undefined && (!member || member.status === "owner")) {
    return (
      <NotAvailable title="No puedes editar este usuario" href="/team" action="Volver al equipo" icon="users">
        La cuenta del dueño la administra Motor al Día. Si buscas a otra persona, ábrela desde el equipo.
      </NotAvailable>
    );
  }

  const title = member ? "Editar usuario" : "Agregar usuario";
  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            <Link href="/team">Equipo</Link>
            <span>›</span>
            <span>{title}</span>
          </div>
          <h1>{title}</h1>
        </div>
      </div>
      {/* El estado va en la clave: puede cambiar desde la lista mientras esta ruta está oculta. */}
      <Fields key={`${visit}-${member?.status}`} member={member} />
      <SimulationToast />
    </div>
  );
}

function Fields({ member }: { member?: TeamMember }) {
  const router = useRouter();
  const { state, dispatch } = useSimulation();
  const [name, setName] = useState(member?.name ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [role, setRole] = useState<TeamRole>(member?.role ?? "Mecánico");
  const [active, setActive] = useState(member?.status !== "inactive");
  const [tried, setTried] = useState(false); // los errores aparecen al intentar guardar

  const errors = {
    name: name.trim() === "" ? "Escribe el nombre." : "",
    email: emailError(email, state.team, member?.id),
  };
  const nameErr = tried && errors.name;
  const emailErr = tried && errors.email;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const invalid = Boolean(errors.name || errors.email);
    setTried(invalid);
    if (invalid) return;
    const data = { name: name.trim(), email: email.trim(), role };
    dispatch(member ? { type: "updateMember", id: member.id, data, active } : { type: "inviteMember", data });
    router.push("/team");
  }

  return (
    <div className="card w-full max-w-[640px]">
      <form className="form" noValidate onSubmit={onSubmit}>
        <div className="field">
          <label className="lbl" htmlFor="un">
            Nombre
          </label>
          <input
            id="un"
            className={nameErr ? "inp bad" : "inp"}
            placeholder="Nombre y apellido"
            autoComplete="off"
            value={name}
            aria-invalid={Boolean(nameErr)}
            aria-describedby={nameErr ? "un-err" : undefined}
            onChange={(e) => setName(e.target.value)}
          />
          {nameErr && (
            <span id="un-err" className="err">
              {nameErr}
            </span>
          )}
        </div>
        <div className="field">
          <label className="lbl" htmlFor="ue">
            Correo electrónico
          </label>
          <input
            id="ue"
            className={emailErr ? "inp bad" : "inp"}
            type="email"
            inputMode="email"
            placeholder="correo@taller.mx"
            autoComplete="off"
            value={email}
            aria-invalid={Boolean(emailErr)}
            aria-describedby={emailErr ? "ue-err" : undefined}
            onChange={(e) => setEmail(e.target.value)}
          />
          {emailErr && (
            <span id="ue-err" className="err">
              {emailErr}
            </span>
          )}
        </div>
        <div className="field">
          <span className="lbl">Rol</span>
          <div className="seg" role="group" aria-label="Rol">
            {ROLES.map((r) => (
              <Option key={r} on={r === role} onPick={() => setRole(r)}>
                {r}
              </Option>
            ))}
          </div>
        </div>
        {member ? (
          <div className="field">
            <span className="lbl">Estado</span>
            <div className="seg" role="group" aria-label="Estado">
              <Option on={active} onPick={() => setActive(true)}>
                Activo
              </Option>
              <Option on={!active} onPick={() => setActive(false)}>
                Inactivo
              </Option>
            </div>
          </div>
        ) : (
          <Alert variant="info" icon="mail">
            Le enviaremos un correo para que cree su contraseña (en el prototipo no se envía nada).
          </Alert>
        )}
        <div className="formbar">
          <Link href="/team" className="btn btn-g">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-p">
            {member ? "Guardar cambios" : "Enviar invitación"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Option({ on, onPick, children }: { on: boolean; onPick: () => void; children: string }) {
  return (
    <button type="button" className={on ? "on" : ""} aria-pressed={on} onClick={onPick}>
      {children}
    </button>
  );
}

function emailError(email: string, team: TeamMember[], ownId?: string): string {
  const clean = email.trim().toLowerCase();
  if (!clean) return "Escribe el correo.";
  if (!isEmail(clean)) return "Escribe un correo válido.";
  const taken = team.find((m) => m.id !== ownId && m.email.trim().toLowerCase() === clean);
  return taken ? `Este correo ya es de ${taken.name}.` : "";
}
