"use client";
// Pestaña «Diagnóstico y fotos» (Diagnostico.dc.html): diagnóstico, fotografías simuladas y notas para el cliente.
import { useEffect, useEffectEvent, useState, type Dispatch, type FormEvent } from "react";
import type { Author, DetailAction, Upload } from "@/components/services/serviceReducer";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { formatShort } from "@/lib/date";
import type { Photo, Service, Stamp } from "@/lib/mock/services";

type DiagnosisTabProps = {
  service: Service;
  uploads: Upload[];
  dispatch: Dispatch<DetailAction>;
  author: () => Author;
};

const signed = (by: string, at: Stamp) => `${by} · ${formatShort(at.date)} ${at.time}`;
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function DiagnosisTab(props: DiagnosisTabProps) {
  return (
    <div className="stack gap-5">
      <Alert variant="or" title="El cliente verá esta sección">
        El diagnóstico, las notas y las fotografías se muestran en el enlace privado que recibe por WhatsApp. Escribe
        con lenguaje claro.
      </Alert>
      <div className="two">
        <div className="stack gap-5">
          <DiagnosisCard {...props} />
          <PhotosCard {...props} />
        </div>
        <NotesCard {...props} />
      </div>
    </div>
  );
}

function DiagnosisCard({ service: { diagnosis }, dispatch, author }: DiagnosisTabProps) {
  const [text, setText] = useState(diagnosis?.text ?? "");
  const [error, setError] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = text.trim();
    setError(!value);
    if (value) dispatch({ type: "saveDiagnosis", text: value, ...author() });
  }

  return (
    <form className="card" noValidate onSubmit={onSubmit}>
      <div className="card-t">
        <h3>Diagnóstico</h3>
        {diagnosis && <span className="faint">Editado por {signed(diagnosis.by, diagnosis.at)}</span>}
      </div>
      <div className="field">
        <label className="lbl" htmlFor="diagnosis-text">
          Lo que encontramos
        </label>
        <textarea
          id="diagnosis-text"
          className={`${error ? "inp bad" : "inp"} min-h-[150px]`}
          value={text}
          aria-invalid={error}
          aria-describedby={error ? "diagnosis-text-err" : undefined}
          onChange={(e) => {
            setText(e.target.value);
            setError(false);
          }}
        />
        {error && (
          <span id="diagnosis-text-err" className="err">
            Escribe lo que encontramos.
          </span>
        )}
      </div>
      <div className="row justify-end">
        <button type="submit" className="btn btn-p">
          Guardar diagnóstico
        </button>
      </div>
    </form>
  );
}

function PhotosCard({ service: { photos }, uploads, dispatch, author }: DiagnosisTabProps) {
  const [deleting, setDeleting] = useState<Photo | null>(null);
  const tick = useEffectEvent(() => dispatch({ type: "tickUploads", ...author() }));

  // El progreso vive en el estado del detalle: al salir de la pestaña se detiene y al volver continúa.
  const uploading = uploads.length > 0;
  useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(() => tick(), 450);
    return () => clearInterval(timer);
  }, [uploading]);

  const addPhoto = () => dispatch({ type: "addPhoto" });

  return (
    <div className="card">
      <div className="card-t">
        <h3>Fotografías</h3>
        <span className="faint">{count(photos.length, "fotografía", "fotografías")}</span>
      </div>
      <div className="row">
        <button type="button" className="btn btn-p" onClick={addPhoto}>
          <Icon name="camera" size={18} strokeWidth={2} />
          Tomar foto
        </button>
        <button type="button" className="btn btn-s" onClick={addPhoto}>
          <Icon name="image" size={18} strokeWidth={2} />
          Galería o archivos
        </button>
      </div>

      {photos.length + uploads.length === 0 ? (
        <div className="empty rounded-xl border border-dashed border-[#3C424A] px-4 py-8">
          <div className="ico">
            <Icon name="camera" size={26} />
          </div>
          <h3 className="text-tx">Sin fotografías</h3>
          <p>Las fotos ayudan al cliente a entender el diagnóstico y a autorizar más rápido.</p>
        </div>
      ) : (
        <div className="photos">
          {photos.map((p) => (
            <div key={p.id} className="ph">
              <Icon name="image" size={24} strokeWidth={1.6} />
              <span>Foto de ejemplo</span>
              <button
                type="button"
                className="del"
                aria-label={`Eliminar fotografía: ${p.caption}`}
                onClick={() => setDeleting(p)}
              >
                <Icon name="trash" size={16} strokeWidth={2} />
              </button>
              <div className="cap">{p.caption}</div>
            </div>
          ))}
          {uploads.map((u) => (
            <div key={u.id} className="ph up">
              <span className="spin" />
              <span>Subiendo… {u.pct} %</span>
              <div
                className="bar"
                role="progressbar"
                aria-label="Progreso de la fotografía"
                aria-valuenow={u.pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <i style={{ width: `${u.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      <span className="faint">Simulación: no se usa la cámara ni se suben archivos reales.</span>

      <Modal open={deleting !== null} onClose={() => setDeleting(null)} label="Eliminar fotografía">
        <h2>¿Eliminar esta fotografía?</h2>
        <div className="ph aspect-video shrink-0">
          <Icon name="image" size={26} strokeWidth={1.6} />
          <div className="cap">{deleting?.caption}</div>
        </div>
        <p className="muted">También dejará de verse en el enlace del cliente. Esta acción no se puede deshacer.</p>
        <div className="actions justify-end">
          <button type="button" className="btn btn-g" onClick={() => setDeleting(null)}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-d"
            onClick={() => {
              if (deleting) dispatch({ type: "deletePhoto", id: deleting.id, ...author() });
              setDeleting(null);
            }}
          >
            Sí, eliminar
          </button>
        </div>
      </Modal>
    </div>
  );
}

function NotesCard({ service: { notes }, dispatch, author }: DiagnosisTabProps) {
  const [draft, setDraft] = useState("");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    dispatch({ type: "addNote", text, ...author() });
    setDraft("");
  }

  return (
    <form className="card" onSubmit={onSubmit}>
      <div className="card-t">
        <h3>Notas para el cliente</h3>
        <span className="faint">{count(notes.length, "nota", "notas")}</span>
      </div>
      {notes.length > 0 && (
        <div className="stack gap-2.5">
          {notes.map((n) => (
            <div key={n.id} className="inset stack gap-1.5">
              <p className="whitespace-pre-line">{n.text}</p>
              <span className="faint">{signed(n.by, n.at)}</span>
            </div>
          ))}
        </div>
      )}
      <div className="field">
        <label className="lbl" htmlFor="note-text">
          Nueva nota
        </label>
        <textarea
          id="note-text"
          className="inp min-h-20"
          placeholder="Ej. Ya llegaron las refacciones, mañana quedan los frenos."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-s">
        Agregar nota
      </button>
    </form>
  );
}
