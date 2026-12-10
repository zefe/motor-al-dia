"use client";
// Registrar / editar taller (Admin.dc.html). Sin `id` es un alta, que termina en la confirmación.
// El taller se busca aquí, y no en el servidor, porque puede ser uno creado en esta visita.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { ConfirmationSent } from "@/components/admin/ConfirmationSent";
import { WORKSHOP_STATUS } from "@/components/admin/WorkshopList";
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";
import type { WorkshopData } from "@/components/simulation/simulationReducer";
import { Alert } from "@/components/ui/Alert";
import { NotAvailable } from "@/components/ui/NotAvailable";
import { useVisit } from "@/components/ui/useVisit";
import { digits, formatPhone, isEmail } from "@/lib/format";
import type { Workshop } from "@/lib/mock/workshops";

type WorkshopFormProps =
  | { id: string; since?: undefined }
  | { id?: undefined; since: string }; // «dic 2026», el mes en que se registra

export function WorkshopForm({ id, since = "" }: WorkshopFormProps) {
  const { state } = useSimulation();
  // Al salir de la ruta se vacía el formulario y se quita la confirmación.
  const visit = useVisit();
  const workshop = state.workshops.find((w) => w.id === id);

  if (id !== undefined && !workshop) {
    return (
      <NotAvailable
        title="No encontramos este taller"
        href="/admin/workshops"
        action="Volver a talleres"
        icon="building"
      >
        Búscalo por nombre, dueño o ciudad en la lista de talleres.
      </NotAvailable>
    );
  }
  return <Screen key={visit} workshop={workshop} since={since} />;
}

function Screen({ workshop, since }: { workshop?: Workshop; since: string }) {
  const router = useRouter();
  const { dispatch } = useSimulation();
  const [registered, setRegistered] = useState<WorkshopData | null>(null);
  const title = registered ? "Correo de confirmación enviado" : workshop ? "Editar taller" : "Registrar taller";

  function save(data: WorkshopData) {
    if (workshop) {
      dispatch({ type: "updateWorkshop", id: workshop.id, data });
      router.push("/admin/workshops");
    } else {
      dispatch({ type: "registerWorkshop", data, since });
      setRegistered(data);
    }
  }

  return (
    <div className="screen">
      <div className="head">
        <div className="head-t">
          <div className="crumb">
            <Link href="/admin/workshops">Talleres</Link>
            <span>›</span>
            <span>{title}</span>
          </div>
          <h1>{title}</h1>
        </div>
      </div>
      {registered ? (
        <ConfirmationSent workshop={registered} onAnother={() => setRegistered(null)} />
      ) : (
        <Fields workshop={workshop} onSave={save} />
      )}
      <SimulationToast />
    </div>
  );
}

function Fields({ workshop, onSave }: { workshop?: Workshop; onSave: (data: WorkshopData) => void }) {
  const { state } = useSimulation();
  const [name, setName] = useState(workshop?.name ?? "");
  const [owner, setOwner] = useState(workshop?.owner ?? "");
  const [email, setEmail] = useState(workshop?.email ?? "");
  const [phone, setPhone] = useState(workshop ? formatPhone(workshop.phone) : "");
  const [city, setCity] = useState(workshop?.city ?? "");
  const [tried, setTried] = useState(false); // los errores aparecen al intentar guardar

  const errors = {
    name: name.trim() ? "" : "Escribe el nombre del taller.",
    owner: owner.trim() ? "" : "Escribe el nombre del dueño.",
    email: emailError(email, state.workshops, workshop?.id),
    phone: phone.trim() && digits(phone).length !== 10 ? "Escribe un teléfono de 10 dígitos." : "",
  };
  const invalid = Object.values(errors).some(Boolean);
  const shown = tried ? errors : { name: "", owner: "", email: "", phone: "" };
  const emailChanged = workshop !== undefined && !errors.email && clean(email) !== clean(workshop.email);
  const status = WORKSHOP_STATUS[workshop?.status ?? "pending"];

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTried(invalid);
    if (invalid) return;
    onSave({
      name: name.trim(),
      owner: owner.trim(),
      email: email.trim(),
      phone: digits(phone),
      city: city.trim(),
    });
  }

  return (
    <div className="card w-full max-w-[760px]">
      <form className="form" noValidate onSubmit={onSubmit}>
        {tried && invalid && (
          <Alert variant="err" icon="alert-triangle" title="Revisa los datos">
            Completa los campos marcados para continuar.
          </Alert>
        )}
        <div className="fgrid">
          <Field
            id="tn"
            label="Nombre del taller"
            className="full"
            error={shown.name}
            placeholder="Ej. Taller Mecánico El Pistón"
            value={name}
            onValue={setName}
          />
          <Field
            id="to"
            label="Nombre del dueño"
            error={shown.owner}
            placeholder="Nombre y apellidos"
            value={owner}
            onValue={setOwner}
          />
          <Field
            id="te"
            label="Correo del dueño"
            error={shown.email}
            help="Aquí llegará el correo de confirmación."
            type="email"
            inputMode="email"
            placeholder="correo@taller.mx"
            value={email}
            onValue={setEmail}
          />
          <Field
            id="tp"
            label={
              <>
                Teléfono <span className="opt">· opcional</span>
              </>
            }
            error={shown.phone}
            type="tel"
            inputMode="tel"
            placeholder="10 dígitos"
            value={phone}
            onValue={setPhone}
          />
          <Field
            id="tl"
            label={
              <>
                Ubicación <span className="opt">· opcional</span>
              </>
            }
            placeholder="Municipio, estado"
            value={city}
            onValue={setCity}
          />
          <div className="field full">
            <span className="lbl">Estado</span>
            <div className="inp flex items-center">
              <span className={`tag ${status.tone}`}>{status.label}</span>
            </div>
            <span className="help">
              {workshop
                ? "Actívalo o desactívalo desde la lista de talleres."
                : "Cambia a «Activo» cuando el dueño confirme su correo."}
            </span>
          </div>
        </div>
        {!workshop && (
          <Alert variant="or" icon="mail" title="Se enviará un correo de confirmación">
            El dueño recibirá un enlace para confirmar su correo y crear su contraseña. Vence en 48 horas; puedes
            reenviarlo desde la lista de talleres.
          </Alert>
        )}
        {emailChanged && (
          <Alert variant="warn" title="Cambiaste el correo del dueño">
            Enviaremos una nueva confirmación al correo nuevo. Hasta que la confirme, seguirá entrando con el correo
            anterior.
          </Alert>
        )}
        {/* En celular no se pega abajo: la barra inferior la taparía. */}
        <div className="formbar @max-[900px]:static">
          <Link href="/admin/workshops" className="btn btn-g">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-p">
            {workshop ? "Guardar cambios" : "Registrar y enviar correo"}
          </button>
        </div>
      </form>
    </div>
  );
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  id: string;
  label: ReactNode;
  error?: string;
  help?: string; // se cambia por el error cuando lo hay
  onValue: (value: string) => void;
};

function Field({ id, label, error, help, className = "", onValue, ...input }: FieldProps) {
  const message = error || help;
  return (
    <div className={`field ${className}`.trim()}>
      <label className="lbl" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={error ? "inp bad" : "inp"}
        autoComplete="off"
        aria-invalid={Boolean(error)}
        aria-describedby={message ? `${id}-msg` : undefined}
        onChange={(e) => onValue(e.target.value)}
        {...input}
      />
      {message && (
        <span id={`${id}-msg`} className={error ? "err" : "help"}>
          {message}
        </span>
      )}
    </div>
  );
}

const clean = (email: string) => email.trim().toLowerCase();

function emailError(email: string, workshops: Workshop[], ownId?: string): string {
  if (!clean(email)) return "Escribe el correo del dueño.";
  if (!isEmail(email)) return "Escribe un correo válido.";
  const taken = workshops.find((w) => w.id !== ownId && clean(w.email) === clean(email));
  return taken ? `Este correo ya es del dueño de ${taken.name}.` : "";
}
