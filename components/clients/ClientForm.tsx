"use client";
// Registrar / editar cliente (Clientes.dc.html, vista «Registrar / editar»). Guardar es simulado.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { digits, formatPhone } from "@/lib/format";
import { findByPhone, vehiclesOf, type Client } from "@/lib/mock/clients";

type ClientFormProps = {
  // Sin cliente: alta. Con cliente: edición.
  client?: Pick<Client, "id" | "name" | "phone">;
};

type Errors = { name: boolean; phone: boolean };

export function ClientForm({ client }: ClientFormProps) {
  const router = useRouter();
  const [name, setName] = useState(client?.name ?? "");
  const [phone, setPhone] = useState(client ? formatPhone(client.phone) : "");
  const [errors, setErrors] = useState<Errors>({ name: false, phone: false });
  const [duplicate, setDuplicate] = useState<Client | null>(null);

  const cancelHref = client ? `/clients/${client.id}` : "/clients";
  const hasErrors = errors.name || errors.phone;

  function save() {
    router.push(client ? `/clients/${client.id}?saved=client` : "/clients?saved=1");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = { name: name.trim() === "", phone: digits(phone).length !== 10 };
    setErrors(next);
    if (next.name || next.phone) return;
    // Celular de otro cliente: preguntar antes de guardar.
    const other = findByPhone(phone, client?.id);
    if (other) {
      setDuplicate(other);
      return;
    }
    save();
  }

  const dupCars = duplicate ? vehiclesOf(duplicate.id).length : 0;

  return (
    <div className="card w-full max-w-[640px]">
      {hasErrors && (
        <Alert variant="err" title="Faltan datos">
          Completa los campos marcados para guardar al cliente.
        </Alert>
      )}
      <form className="form" noValidate onSubmit={onSubmit}>
        <div className="field">
          <label className="lbl" htmlFor="cn">
            Nombre completo
          </label>
          <input
            id="cn"
            className={errors.name ? "inp bad" : "inp"}
            placeholder="Ej. Juan Pérez Ramírez"
            autoComplete="name"
            value={name}
            aria-invalid={errors.name}
            aria-describedby={errors.name ? "cn-err" : undefined}
            onChange={(e) => setName(e.target.value)}
          />
          {errors.name && (
            <span id="cn-err" className="err">
              El nombre es obligatorio.
            </span>
          )}
        </div>
        <div className="field">
          <label className="lbl" htmlFor="cc">
            Número de celular
          </label>
          <input
            id="cc"
            className={errors.phone ? "inp bad" : "inp"}
            type="tel"
            inputMode="tel"
            placeholder="10 dígitos"
            value={phone}
            aria-invalid={errors.phone}
            aria-describedby="cc-msg"
            onChange={(e) => {
              setPhone(e.target.value);
              setDuplicate(null);
            }}
          />
          {errors.phone ? (
            <span id="cc-msg" className="err">
              Escribe un celular de 10 dígitos.
            </span>
          ) : (
            <span id="cc-msg" className="help">
              Lo usaremos para preparar los mensajes de WhatsApp.
            </span>
          )}
        </div>
        {duplicate && (
          <Alert variant="warn" title="¿Es el mismo cliente?">
            Ya existe <b className="inline">{duplicate.name}</b> con el número {formatPhone(duplicate.phone)} y{" "}
            {dupCars} {dupCars === 1 ? "vehículo" : "vehículos"}.
            <div className="row mt-2.5">
              <Link href={`/clients/${duplicate.id}`} className="btn btn-s btn-sm">
                Abrir cliente existente
              </Link>
              <button type="button" className="btn btn-g btn-sm" onClick={save}>
                Registrar de todos modos
              </button>
            </div>
          </Alert>
        )}
        <div className="formbar">
          <Link href={cancelHref} className="btn btn-g">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-p">
            Guardar cliente
          </button>
        </div>
      </form>
    </div>
  );
}
