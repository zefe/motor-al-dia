"use client";
// Inicio del administrador: indicadores y accesos (Admin.dc.html, «Inicio»).
// Los indicadores se calculan del estado simulado, nunca se guardan.
import Link from "next/link";
import { SimulationToast, useSimulation } from "@/components/simulation/SimulationProvider";

export function AdminHome() {
  const { state } = useSimulation();
  const { workshops, products } = state;

  const kpis = [
    { tone: "k-or", value: workshops.length, label: "Talleres registrados", href: "/admin/workshops" },
    {
      tone: "k-gr",
      value: workshops.filter((w) => w.status === "active").length,
      label: "Talleres activos",
      href: "/admin/workshops",
    },
    {
      tone: "k-am",
      value: workshops.filter((w) => w.status === "pending").length,
      label: "Esperando confirmación del dueño",
      href: "/admin/workshops",
    },
    {
      tone: "k-bl",
      value: products.filter((p) => p.active).length,
      label: "Productos activos en la tienda",
      href: "/admin/products",
    },
  ];

  return (
    <div className="screen">
      <div className="head-t">
        <span className="faint">Motor al Día · administración</span>
        <h1>Hola, equipo Motor al Día</h1>
      </div>

      <div className="kpis">
        {kpis.map((k) => (
          <Link
            key={k.label}
            href={k.href}
            className={`kpi ${k.tone} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-or`}
          >
            <span className="v num">{k.value}</span>
            <span className="l">{k.label}</span>
          </Link>
        ))}
      </div>

      <div className="grid-auto">
        <div className="card">
          <h3>Talleres</h3>
          <p className="muted">
            Registra talleres y a sus dueños. Al registrar, el dueño recibe un correo de confirmación. Desde aquí
            también activas o desactivas su acceso.
          </p>
          <div className="row mt-auto">
            <Link href="/admin/workshops/new" className="btn btn-p">
              Registrar taller
            </Link>
            <Link href="/admin/workshops" className="btn btn-s">
              Ver talleres
            </Link>
          </div>
        </div>
        <div className="card">
          <h3>Tienda de escáneres</h3>
          <p className="muted">Publica, edita o pausa los escáneres que ven los talleres en la tienda.</p>
          <div className="row mt-auto">
            <Link href="/admin/products/new" className="btn btn-p">
              Nuevo producto
            </Link>
            <Link href="/admin/products" className="btn btn-s">
              Ver productos
            </Link>
          </div>
        </div>
      </div>
      <SimulationToast />
    </div>
  );
}
