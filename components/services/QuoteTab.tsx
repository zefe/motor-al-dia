"use client";
// Pestaña «Presupuesto» (Presupuesto.dc.html): versiones, conceptos, totales y respuestas del cliente.
// Solo se modifica la versión vigente, y solo mientras no tenga respuesta.
import { useState, type Dispatch, type FormEvent } from "react";
import { AnswerModal } from "@/components/services/AnswerModal";
import type { Author, DetailAction, NewLine } from "@/components/services/serviceReducer";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { formatShort, formatStamp } from "@/lib/date";
import { formatMoneyCents, parseAmount } from "@/lib/format";
import type { QuoteLine, QuoteVersion, Service } from "@/lib/mock/services";
import { currentQuote, quoteTotals } from "@/lib/service-totals";

type QuoteTabProps = {
  service: Service;
  canOffice: boolean; // false: el mecánico consulta, pero no modifica
  user: { name: string; initials: string };
  dispatch: Dispatch<DetailAction>;
  author: () => Author;
  onShare: () => void; // abre WhatsApp con el mensaje del presupuesto
};

export function QuoteTab({ service, canOffice, user, dispatch, author, onShare }: QuoteTabProps) {
  const current = currentQuote(service);
  const [picked, setPicked] = useState<number | null>(null); // null: la vigente
  const [compare, setCompare] = useState(true);
  const [adding, setAdding] = useState(false);
  const [answering, setAnswering] = useState(false);

  if (!current) {
    return (
      <div className="card">
        <div className="empty">
          <div className="ico">
            <Icon name="file" size={26} />
          </div>
          <h3 className="text-tx">Este servicio todavía no tiene presupuesto</h3>
          <p>Agrega la mano de obra y las refacciones después del diagnóstico.</p>
          {canOffice ? (
            <button
              type="button"
              className="btn btn-p"
              onClick={() => {
                dispatch({ type: "createQuote", ...author() });
                setAdding(true);
              }}
            >
              Crear presupuesto
            </button>
          ) : (
            <p className="faint">Recepción o el dueño crearán el presupuesto.</p>
          )}
        </div>
      </div>
    );
  }

  const quote = service.quotes.find((q) => q.version === picked) ?? current;
  const canEdit = canOffice && quote === current;
  const editable = canEdit && !quote.answer;
  const multi = service.quotes.length > 1;
  const { labor, parts, total } = quoteTotals(quote);
  const { tag, tone, note, alert } = describe(quote, { current, multi, canOffice });

  // La primera versión no tiene una anterior con qué compararse.
  const isNew = (line: QuoteLine) => multi && compare && quote.version > 1 && line.addedIn === quote.version;
  const section = (title: string, kind: QuoteLine["kind"], subtotal: number) => (
    <LinesSection
      title={title}
      lines={quote.lines.filter((l) => l.kind === kind)}
      subtotal={subtotal}
      newTag={(line) => (isNew(line) ? `Nuevo en v${quote.version}` : null)}
    />
  );

  return (
    <div className="stack gap-5">
      {!canOffice && (
        <Alert variant="info" icon="padlock" title="Solo lectura">
          Como mecánico puedes consultar el presupuesto, pero no modificarlo.
        </Alert>
      )}

      <div className="card">
        <div className="between">
          <div className="row gap-3">
            <h2>Presupuesto v{quote.version}</h2>
            <span className={`tag ${tone}`}>{tag}</span>
          </div>
          <div className="seg" role="group" aria-label="Versión">
            {service.quotes.toReversed().map((q) => (
              <button
                key={q.version}
                type="button"
                className={q === quote ? "on" : ""}
                aria-pressed={q === quote}
                onClick={() => setPicked(q.version)}
              >
                Versión {q.version}
                {multi && (q === current ? " · vigente" : " · anterior")}
              </button>
            ))}
          </div>
        </div>

        <div className={`alert ${alert}`}>
          <div>{note}</div>
        </div>

        {multi && (
          <label className="check">
            <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} />
            <span>Marcar lo que cambió respecto a la versión anterior</span>
          </label>
        )}

        {section("Mano de obra", "labor", labor)}
        {section("Refacciones", "part", parts)}

        {editable && adding && (
          <AddLineForm
            onCancel={() => setAdding(false)}
            onAdd={(line) => {
              dispatch({ type: "addLine", line, ...author() });
              setAdding(false);
            }}
          />
        )}

        <div className="hr" />
        <div className="tot">
          <div className="between">
            <span className="muted">Mano de obra</span>
            <span className="num">{formatMoneyCents(labor)}</span>
          </div>
          <div className="between">
            <span className="muted">Refacciones</span>
            <span className="num">{formatMoneyCents(parts)}</span>
          </div>
          <div className="between">
            <span className="font-semibold">Total</span>
            <span className="big num">{formatMoneyCents(total)}</span>
          </div>
          <span className="faint text-right">Precios de ejemplo en MXN, IVA incluido</span>
        </div>

        {canEdit && (
          <div className="actions">
            {editable ? (
              <>
                <button type="button" className="btn btn-s" onClick={() => setAdding(true)} disabled={adding}>
                  + Agregar concepto
                </button>
                <button
                  type="button"
                  className="btn btn-s"
                  onClick={() => setAnswering(true)}
                  disabled={quote.lines.length === 0}
                >
                  Registrar respuesta del cliente
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-s"
                onClick={() => {
                  dispatch({ type: "newVersion", ...author() });
                  setPicked(null);
                }}
              >
                Crear nueva versión
              </button>
            )}
            <button type="button" className="btn btn-wa" onClick={onShare} disabled={quote.lines.length === 0}>
              <Icon name="whatsapp" size={18} strokeWidth={2} />
              Compartir con el cliente
            </button>
          </div>
        )}
      </div>

      <Answers quotes={service.quotes} />

      <AnswerModal
        open={answering}
        onClose={() => setAnswering(false)}
        quote={current}
        user={user}
        author={author}
        onSave={(answer, answeredAt) => {
          dispatch({ type: "answerQuote", answer, answeredAt, ...author() });
          setAnswering(false);
          setAdding(false);
        }}
      />
    </div>
  );
}

// Etiqueta y aviso de la versión que se está viendo.
function describe(
  quote: QuoteVersion,
  { current, multi, canOffice }: { current: QuoteVersion; multi: boolean; canOffice: boolean },
): { tag: string; tone: string; note: string; alert: string } {
  const { answer, sentAt } = quote;

  if (quote !== current) {
    const outcome = answer ? ` · ${answer.accepted ? "autorizada" : "no autorizada"}` : "";
    return {
      tag: `Versión anterior${outcome}`,
      tone: "t-gray",
      note: `Estás viendo una versión anterior. La versión vigente es la ${current.version}.`,
      alert: "a-info",
    };
  }
  if (!answer) {
    return {
      tag: multi ? "Nueva versión pendiente" : "Pendiente de autorización",
      tone: "t-amber",
      note: sentAt
        ? `Enviado al cliente el ${formatShort(sentAt.date)} a las ${sentAt.time}. Aún no hay respuesta registrada.`
        : "Aún no se ha compartido con el cliente.",
      alert: "a-warn",
    };
  }
  const when = `por ${answer.channel} el ${formatShort(answer.at.date)} a las ${answer.at.time}`;
  if (answer.accepted) {
    return {
      tag: "Autorizado",
      tone: "t-green",
      note: `Autorizado ${when}.${canOffice ? " Para cambiarlo crea una nueva versión." : ""}`,
      alert: "a-ok",
    };
  }
  return {
    tag: "No autorizado",
    tone: "t-red",
    note: `El cliente no autorizó ${when}${answer.note ? `: «${answer.note}»` : ""}.`,
    alert: "a-err",
  };
}

type LineErrors = { description?: string; qty?: string; price?: string };

function AddLineForm({ onAdd, onCancel }: { onAdd: (line: NewLine) => void; onCancel: () => void }) {
  const [kind, setKind] = useState<NewLine["kind"]>("labor");
  const [values, setValues] = useState({ description: "", qty: "1", price: "" });
  const [errors, setErrors] = useState<LineErrors>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const description = values.description.trim();
    const qty = parseAmount(values.qty);
    const unitPrice = parseAmount(values.price);
    const next: LineErrors = {};
    if (!description) next.description = "Escribe la descripción.";
    if (!qty) next.qty = "La cantidad debe ser mayor que 0.";
    if (!unitPrice) next.price = "Escribe un precio válido.";
    setErrors(next);
    if (description && qty && unitPrice) onAdd({ kind, description, qty, unitPrice });
  }

  const input = (field: keyof LineErrors) => ({
    id: `line-${field}`,
    className: errors[field] ? "inp bad" : "inp",
    value: values[field],
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `line-${field}-err` : undefined,
    onChange: (e: { target: { value: string } }) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
  });
  const err = (field: keyof LineErrors) =>
    errors[field] && (
      <span id={`line-${field}-err`} className="err">
        {errors[field]}
      </span>
    );

  return (
    <form className="inset form" noValidate onSubmit={onSubmit}>
      <h3>Agregar concepto</h3>
      <div className="seg self-start" role="group" aria-label="Tipo de concepto">
        <button
          type="button"
          className={kind === "labor" ? "on" : ""}
          aria-pressed={kind === "labor"}
          onClick={() => setKind("labor")}
        >
          Mano de obra
        </button>
        <button
          type="button"
          className={kind === "part" ? "on" : ""}
          aria-pressed={kind === "part"}
          onClick={() => setKind("part")}
        >
          Refacción
        </button>
      </div>
      <div className="fgrid">
        <div className="field full">
          <label className="lbl" htmlFor="line-description">
            Descripción
          </label>
          <input {...input("description")} autoFocus />
          {err("description")}
        </div>
        <div className="field">
          <label className="lbl" htmlFor="line-qty">
            Cantidad
          </label>
          <input {...input("qty")} inputMode="decimal" />
          {err("qty")}
        </div>
        <div className="field">
          <label className="lbl" htmlFor="line-price">
            Precio unitario
          </label>
          <input {...input("price")} inputMode="decimal" />
          {err("price")}
        </div>
      </div>
      <div className="row justify-end">
        <button type="button" className="btn btn-g" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-p">
          Agregar al presupuesto
        </button>
      </div>
    </form>
  );
}

type LinesSectionProps = {
  title: string;
  lines: QuoteLine[];
  subtotal: number;
  newTag: (line: QuoteLine) => string | null;
};

function LinesSection({ title, lines, subtotal, newTag }: LinesSectionProps) {
  return (
    <>
      <h3 className="mt-1">{title}</h3>
      {lines.length === 0 ? (
        <p className="faint">Sin conceptos.</p>
      ) : (
        <table className="qt">
          <thead>
            <tr>
              <th>Descripción</th>
              <th className="r">Cant.</th>
              <th className="r">Precio unitario</th>
              <th className="r">Importe</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => {
              const tag = newTag(line);
              return (
                <tr key={line.id}>
                  <td className="desc">
                    {line.description} {tag && <span className="tag t-orange ml-1.5 h-[22px]">{tag}</span>}
                  </td>
                  <td className="r qty num">{line.qty}</td>
                  <td className="r pu num">{formatMoneyCents(line.unitPrice)}</td>
                  <td className="r num font-semibold">{formatMoneyCents(line.qty * line.unitPrice)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <div className="between flex-nowrap">
        <span className="muted">Subtotal {title.toLowerCase()}</span>
        <b className="num">{formatMoneyCents(subtotal)}</b>
      </div>
    </>
  );
}

function Answers({ quotes }: { quotes: QuoteVersion[] }) {
  const answered = quotes.toReversed().flatMap(({ version, answer }) => (answer ? [{ version, answer }] : []));
  return (
    <div className="card">
      <h3>Historial de respuestas del cliente</h3>
      <div className="tl">
        {answered.length === 0 && (
          <div className="tl-i">
            <div className="tl-d" />
            <div className="stack gap-0.5">
              <div className="font-semibold">Sin respuestas registradas</div>
              <div className="faint">
                Cuando el cliente conteste, regístralo con «Registrar respuesta del cliente».
              </div>
            </div>
          </div>
        )}
        {answered.map(({ version, answer }) => (
          <div key={version} className="tl-i">
            <div className={`tl-d ${answer.accepted ? "gr" : "rd"}`} />
            <div className="stack gap-0.5">
              <div className="font-semibold">
                Versión {version} · {answer.accepted ? "Autorizó" : "No autorizó"} por {answer.channel}
              </div>
              <div className="faint">
                {formatStamp(answer.at)} · registrado por {answer.by}
              </div>
              {answer.note && <div className="muted small">«{answer.note}»</div>}
            </div>
          </div>
        ))}
      </div>
      <p className="faint">
        El cliente responde por WhatsApp o teléfono. El personal registra la respuesta aquí manualmente.
      </p>
    </div>
  );
}
