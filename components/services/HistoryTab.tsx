// Pestaña «Historial» (ServicioDetalle.dc.html): del evento más nuevo al más antiguo.
import { formatStamp } from "@/lib/date";
import type { HistoryEvent } from "@/lib/mock/services";

type HistoryTabProps = {
  events: HistoryEvent[];
  simulated: HistoryEvent[]; // los de esta visita: van arriba
};

export function HistoryTab({ events, simulated }: HistoryTabProps) {
  return (
    <div className="card max-w-[760px]">
      <h3>Historial de cambios</h3>
      <div className="tl">
        {[...simulated, ...events].map((e, i) => (
          <div key={e.id} className="tl-i">
            <div className={`tl-d ${e.tone}`} />
            <div>
              <div className="font-semibold">{e.title}</div>
              <div className="faint">
                {formatStamp(e.at)} · {e.by}
                {i < simulated.length && " · simulación"}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
