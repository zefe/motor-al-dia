// Página temporal: muestra el sistema visual mientras no existan pantallas reales.
import { LogoFull, LogoMark } from "@/components/brand/Logo";
import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/lib/nav";

const ICONS: IconName[] = [
  "home", "users", "calendar", "wrench", "store", "building", "box", "badge", "clock", "logout",
  "menu", "info", "padlock", "mail", "lock", "eye", "eye-off", "plus", "arrow-right", "car",
];

export default function Home() {
  return (
    <main className="screen">
      <div className="card">
        <h3>Marca e iconos (paso 2, temporal)</h3>
        <div className="row" style={{ gap: 24, alignItems: "center" }}>
          <LogoFull className="text-[21px]" />
          <LogoFull className="text-[36px]" />
          <LogoMark className="h-9 w-auto" label="Motor al Día" />
        </div>
        <div className="row" style={{ gap: 16 }}>
          {ICONS.map((name) => (
            <span key={name} title={name} className="text-tx2"><Icon name={name} size={24} /></span>
          ))}
        </div>
      </div>
      <div className="head">
        <div className="head-t">
          <span className="crumb">Sistema visual</span>
          <h1>Motor al Día</h1>
          <p className="muted">Tema global portado del prototipo.</p>
        </div>
        <div className="actions">
          <button className="btn btn-s">Secundario</button>
          <button className="btn btn-p">Nuevo servicio</button>
        </div>
      </div>

      <div className="kpis">
        <button className="kpi k-or"><span className="v">12</span><span className="l">En taller</span></button>
        <button className="kpi k-bl"><span className="v">5</span><span className="l">Citas hoy</span></button>
        <button className="kpi k-gr"><span className="v">8</span><span className="l">Listos</span></button>
        <button className="kpi k-am"><span className="v">3</span><span className="l">Por aprobar</span></button>
      </div>

      <div className="two">
        <div className="card">
          <div className="card-t">
            <h3>Estados</h3>
            <span className="logo font-logo italic">M</span>
          </div>
          <div className="row">
            <span className="tag t-gray">Recibido</span>
            <span className="tag t-blue">Diagnóstico</span>
            <span className="tag t-amber">Por aprobar</span>
            <span className="tag t-orange">En reparación</span>
            <span className="tag t-green">Listo</span>
            <span className="tag t-red">Cancelado</span>
          </div>
          <div className="alert a-info"><div><b>Información</b>Fuentes locales: Inter, Barlow y Poppins.</div></div>
        </div>
        <div className="card">
          <h3>Formulario</h3>
          <div className="field">
            <label className="lbl" htmlFor="placa">Placa</label>
            <input id="placa" className="inp" placeholder="ABC-123" />
          </div>
          <button className="btn btn-p btn-block">Guardar</button>
        </div>
      </div>
    </main>
  );
}
