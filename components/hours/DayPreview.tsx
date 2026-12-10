// «Así se verá un día normal»: los horarios de lunes a viernes con sus lugares (Horarios.dc.html).
import { Alert } from "@/components/ui/Alert";

type DayPreviewProps = {
  slots: string[];
  capacity: number;
  valid: boolean; // con algún dato incorrecto no hay vista previa
};

export function DayPreview({ slots, capacity, valid }: DayPreviewProps) {
  const total = slots.length * capacity;
  return (
    <div className="card">
      <h3>Así se verá un día normal</h3>
      <span className="faint" aria-live="polite">
        {valid
          ? `${slots.length} ${slots.length === 1 ? "horario" : "horarios"} × ${capacity} = ${total} ${total === 1 ? "vehículo" : "vehículos"} al día como máximo`
          : "Vista previa no disponible"}
      </span>
      {valid ? (
        <div className="slots grid-cols-[repeat(auto-fill,minmax(96px,1fr))]">
          {slots.map((time) => (
            <div key={time} className="slot cursor-default">
              {time}
              <small>{capacity === 1 ? "1 lugar" : `${capacity} lugares`}</small>
            </div>
          ))}
        </div>
      ) : (
        <Alert variant="err">Corrige los datos marcados para ver la vista previa.</Alert>
      )}
    </div>
  );
}
