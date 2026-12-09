"use client";
// Registrar / editar vehículo (Vehiculos.dc.html, vista «Registrar / editar»). Guardar es simulado.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { digits } from "@/lib/format";

export type OwnerOption = { id: string; label: string }; // «Juan Pérez Ramírez · 33 1458 2290»

export type VehicleValues = {
  clientId: string;
  make: string;
  model: string;
  year: string;
  plates: string;
  km: string;
  vin: string;
};

type VehicleFormProps = {
  owners: OwnerOption[];
  initial: VehicleValues;
  vehicleId?: string; // con id: edición
};

type Field = "clientId" | "make" | "model" | "year" | "plates" | "vin";
type Errors = Partial<Record<Field, string>>;

const NEW_CLIENT = "__new";
const REQUIRED = "Este dato es obligatorio.";

function validate(v: VehicleValues): Errors {
  const e: Errors = {};
  if (!v.clientId) e.clientId = REQUIRED;
  if (!v.make.trim()) e.make = REQUIRED;
  if (!v.model.trim()) e.model = REQUIRED;
  if (!v.year.trim()) e.year = REQUIRED;
  else if (!/^\d{4}$/.test(v.year.trim())) e.year = "Escribe el año con 4 dígitos.";
  if (!v.plates.trim()) e.plates = REQUIRED;
  const vin = v.vin.trim();
  if (vin && vin.length !== 17) e.vin = "El VIN tiene 17 caracteres.";
  return e;
}

export function VehicleForm({ owners, initial, vehicleId }: VehicleFormProps) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});

  const set = (key: keyof VehicleValues) => (e: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [key]: e.target.value }));

  const cancelHref = vehicleId ? `/vehicles/${vehicleId}` : initial.clientId ? `/clients/${initial.clientId}` : "/clients";

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = validate(values);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    router.push(vehicleId ? `/vehicles/${vehicleId}?saved=1` : `/clients/${values.clientId}?saved=vehicle`);
  }

  const inp = (field: Field) => (errors[field] ? "inp bad" : "inp");
  const err = (field: Field) =>
    errors[field] && (
      <span id={`${field}-err`} className="err">
        {errors[field]}
      </span>
    );
  const aria = (field: Field) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${field}-err` : undefined,
  });

  return (
    <div className="card w-full max-w-[760px]">
      <Alert variant="info" title="Captura lo básico ahora">
        Los campos marcados como «puede esperar» se pueden completar después, por ejemplo cuando el vehículo ya está en
        el taller.
      </Alert>
      <form className="form" noValidate onSubmit={onSubmit}>
        <div className="fgrid">
          <div className="field full">
            <label className="lbl" htmlFor="clientId">
              Cliente propietario
            </label>
            <select
              id="clientId"
              className={inp("clientId")}
              value={values.clientId}
              {...aria("clientId")}
              onChange={(e) => {
                if (e.target.value === NEW_CLIENT) router.push("/clients/new");
                else set("clientId")(e);
              }}
            >
              <option value="" disabled>
                Elige un cliente
              </option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
              <option value={NEW_CLIENT}>+ Registrar cliente nuevo</option>
            </select>
            {err("clientId")}
          </div>
          <div className="field">
            <label className="lbl" htmlFor="make">
              Marca
            </label>
            <input id="make" className={inp("make")} value={values.make} {...aria("make")} onChange={set("make")} />
            {err("make")}
          </div>
          <div className="field">
            <label className="lbl" htmlFor="model">
              Modelo
            </label>
            <input id="model" className={inp("model")} value={values.model} {...aria("model")} onChange={set("model")} />
            {err("model")}
          </div>
          <div className="field">
            <label className="lbl" htmlFor="year">
              Año
            </label>
            <input
              id="year"
              className={inp("year")}
              inputMode="numeric"
              maxLength={4}
              value={values.year}
              {...aria("year")}
              onChange={set("year")}
            />
            {err("year")}
          </div>
          <div className="field">
            <label className="lbl" htmlFor="plates">
              Placas
            </label>
            <input
              id="plates"
              className={`${inp("plates")} uppercase`}
              value={values.plates}
              {...aria("plates")}
              onChange={set("plates")}
            />
            {err("plates")}
          </div>
          <div className="field">
            <label className="lbl" htmlFor="km">
              Kilometraje <span className="opt">· puede esperar</span>
            </label>
            <input
              id="km"
              className="inp"
              inputMode="numeric"
              placeholder="Ej. 52,100"
              value={values.km}
              onChange={(e) => setValues((prev) => ({ ...prev, km: digits(e.target.value) }))}
            />
          </div>
          <div className="field">
            <label className="lbl" htmlFor="vin">
              VIN <span className="opt">· opcional</span>
            </label>
            <input
              id="vin"
              className={`${inp("vin")} uppercase`}
              placeholder="17 caracteres"
              maxLength={17}
              value={values.vin}
              {...aria("vin")}
              onChange={set("vin")}
            />
            {errors.vin ? err("vin") : <span className="help">Está en la tarjeta de circulación o en el parabrisas.</span>}
          </div>
        </div>
        <div className="formbar">
          <Link href={cancelHref} className="btn btn-g">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-p">
            Guardar vehículo
          </button>
        </div>
      </form>
    </div>
  );
}
