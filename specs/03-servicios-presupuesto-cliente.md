# SPEC 03 — Servicios, presupuesto, pagos y vista del cliente (MVP visual)

> **Status:** Implementado
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-09
> **Objective:** Construir el recorrido completo de un servicio, desde recibir el vehículo hasta entregarlo, con su diagnóstico, presupuesto, pagos, mensaje de WhatsApp y enlace privado del cliente, fiel al prototipo y con datos ficticios.

## Por qué existe este spec

Es el tercero de los cuatro specs del MVP visual (ver SPEC 01). Cubre siete pantallas del prototipo: `Servicios`, `ServicioDetalle`, `Diagnostico`, `Presupuesto`, `Pagos`, `Comunicacion` y `VistaCliente` (`.dc.html`).

Se evaluó dividirlo en dos y se decidió dejarlo en uno. Las pestañas del detalle comparten los mismos datos: un pago cambia el saldo del resumen, y una respuesta del cliente cambia el estado.

Este spec cambia tres cosas de specs anteriores:

- Los servicios ficticios dejan de tener fechas fijas de noviembre de 2026. Ahora se calculan respecto a hoy, como las citas.
- Los servicios salen de `lib/mock/clients.ts` y pasan a `lib/mock/services.ts`.
- Los KPI, «Servicios recientes» y «Para hoy» del panel se calculan desde los servicios.

## Scope

**In:**

- Lista de servicios en `/services`: búsqueda, filtro por fecha, filtro por estado y estado vacío. El mecánico no ve «Nuevo servicio» ni la columna «Saldo».
- Recibir vehículo en `/services/new`: con cita o sin cita (tres pasos). Se precarga con `?appointment=`, `?client=` o `?vehicle=`.
- Detalle del servicio en `/services/[id]` para los 19 servicios, con encabezado, pasos y seis pestañas en la URL (`?tab=`).
- Pestaña «Resumen»: motivo, diagnóstico, presupuesto, cliente y vehículo, pagos y mecánico asignado.
- Pestaña «Diagnóstico y fotos»: editar diagnóstico, agregar y eliminar fotos simuladas, y agregar notas.
- Pestaña «Presupuesto»: versiones, cambios entre versiones, agregar conceptos, crear versión y registrar la respuesta del cliente. El mecánico la ve en solo lectura.
- Pestaña «Pagos»: totales, historial y registrar pago. El mecánico no la ve.
- Pestaña «WhatsApp»: mensaje editable, vista previa, abrir `wa.me` con el texto, enlace privado y registrar entrega. El mecánico no la ve.
- Pestaña «Historial»: línea de tiempo con los eventos base y los simulados.
- Modal «Cambiar estado» con opciones por rol.
- Estado local compartido entre pestañas: cada cambio simulado se refleja en todo el detalle y suma un evento al historial. Se pierde al recargar.
- Vista del cliente en `/v/[token]`: ruta pública, sin menú ni selector de rol.
- Panel (`/dashboard`): KPI, «Servicios recientes» y «Para hoy» calculados.
- Saldo del cliente (`/clients/[id]`) calculado desde sus servicios.
- Responsive: escritorio (1440 px) y celular (390 px).

**Out of scope (for future specs):**

- Equipo, horarios y capacidad, tienda y administración (SPEC 04).
- Persistencia de cualquier tipo: un servicio creado no aparece en la lista.
- Editar o quitar conceptos del presupuesto. Solo se agregan.
- Cámara, selector de archivos y subida de imágenes reales.
- Que el cliente autorice desde su enlace. Responde por WhatsApp o teléfono.
- Que la vista del cliente refleje cambios simulados del detalle.
- Cambiar el mecánico asignado.
- Registrar un pago antes de que exista un presupuesto.
- Estado «Error al agregar» de las fotos. Sin subida real no hay forma de llegar a él.

## Modelo de datos

No hay datos persistentes. Todo vive en memoria en `lib/mock/`.

```ts
// lib/mock/services.ts
export type ServiceStatus = /* los 9 estados; se mueve desde lib/mock/dashboard.ts */;

export type Stamp = { date: string; time: string }; // ISO + "16:45" → «23 nov · 16:45»

export type Diagnosis = { text: string; summary: string; by: string; at: Stamp };
export type Photo = { id: string; caption: string };
export type Note = { id: string; text: string; by: string; at: Stamp };

export type QuoteLine = {
  id: string;
  kind: "labor" | "part";
  description: string;
  qty: number;
  unitPrice: number;
  addedIn: number; // versión en la que apareció → «Nuevo en v2»
};

export type QuoteAnswer = {
  accepted: boolean;
  channel: "WhatsApp" | "teléfono";
  at: Stamp;
  by: string;
  note: string;
};

export type QuoteVersion = {
  version: number;
  lines: QuoteLine[];
  sentAt: Stamp | null;
  answer: QuoteAnswer | null; // null → pendiente
};

export type Payment = {
  id: string;
  kind: "Anticipo" | "Pago parcial" | "Liquidación";
  date: string;
  method: "Efectivo" | "Transferencia" | "Tarjeta (terminal del taller)";
  by: string;
  amount: number;
  note: string;
};

export type HistoryEvent = { id: string; title: string; at: Stamp; by: string; tone: "" | "or" | "bl" | "gr" | "rd"; payment?: true };

export type Service = {
  id: string;                   // "1".."4" y "s5".."s19"
  folio: string;                // "S-1042"
  vehicleId: string;            // el cliente sale del vehículo
  appointmentId: string | null; // null → «Sin cita»
  received: Stamp;
  deliveredOn: string | null;
  reason: string;               // corto: «Ruido al frenar y vibración»
  reasonDetail: string;         // párrafo del resumen
  km: number | null;
  status: ServiceStatus;
  assignedTo: { name: string; initials: string };
  diagnosis: Diagnosis | null;
  photos: Photo[];
  notes: Note[];
  quotes: QuoteVersion[];       // de la más antigua a la más nueva
  payments: Payment[];
  history: HistoryEvent[];      // del más nuevo al más antiguo
  token: string;                // "8KQ2-TX7M"
  spareToken: string;           // el que aparece con «Invalidar y generar nuevo»
};

// allServices(today), getService(id, today), servicesOf(vehicleId, today),
// currentService(vehicleId, today), historyOf(vehicleId, today),
// clientServices(clientId, today), lastServiceOn(clientId, today),
// clientBalance(clientId, today), serviceByToken(token, today), isClosed(status).
```

```ts
// lib/service-totals.ts — funciones puras, usadas en servidor y cliente
// quoteTotals(version) → { labor, parts, total }
// currentQuote(service) → la versión más nueva, o null
// payableQuote(service) → la versión más nueva con conceptos que no fue «No autorizado», o null
// totals(service) → { total: number | null, paid: number, balance: number | null }
```

```ts
// lib/workshop.ts
export const WORKSHOP = {
  name: "Taller Mecánico El Pistón",
  initials: "EP",
  address: "Av. Patria 1234, Zapopan",
  phone: "3312345678",
  hours: "9:00 a 18:00",
};
```

`lib/format.ts` suma `formatMoneyCents(4650)` → «$4,650.00». Presupuesto, pagos, WhatsApp y vista del cliente usan centavos. Lista, resumen, vehículo, cliente y panel usan `formatMoney`.

**Reglas de dinero**

- `total` es el importe de `payableQuote`. Es `null` si no hay versión cobrable o si el servicio está «Cancelado».
- `balance` es `total − paid`, nunca menor que 0. Es `null` si `total` es `null`. Se muestra como «—».
- `Client.balance` se elimina. El saldo del cliente es la suma de los saldos de sus servicios.
- Los importes no se guardan dos veces: `total`, `balance` y `quote` de `ServiceSummary` desaparecen y se calculan.

**Reglas de fecha**

- Los servicios recientes se ubican en el k-ésimo día abierto anterior al día ancla de la agenda. Así coinciden con las citas recibidas.
- `k = 0` es hoy, o el último día abierto si hoy es domingo.
- El historial antiguo se ubica N días naturales antes de hoy. Si cae en domingo, pasa al sábado anterior.
- Los eventos internos (diagnóstico, notas, pagos) se calculan desde la recepción y nunca quedan en el futuro.
- Toda función que dependa de la fecha recibe `today` de `getToday()`.

**Los 19 servicios**

| id | Folio | Vehículo | Motivo | Fecha | Cita | Estado | Total | Saldo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | S-1049 | v9 Kia Rio | Revisar frenos | k = 0 | a4 | En diagnóstico | — | — |
| s9 | S-1048 | v2 Hilux | Revisión de suspensión | k = 1 | a10 | Recibido | — | — |
| s11 | S-1047 | v6 Beat | Revisión de luces del tablero | k = 1 | a9 | Entregado | 780 | 0 |
| s18 | S-1046 | v7 Lobo | Check engine encendido | k = 1 | — | Autorizado | 2,980 | 2,980 |
| 3 | S-1045 | v3 Aveo | Cambio de clutch | k = 2 | a11 | En reparación | 6,200 | 0 |
| 1 | S-1042 | v1 Versa | Ruido al frenar y vibración | k = 2 | — | Esperando autorización | 4,650 | 3,650 |
| 4 | S-1040 | v4 Jetta | Servicio de 130,000 km | k = 3 | a13 | Listo para entrega | 3,400 | 1,200 |
| s10 | S-1032 | v5 CR-V | Revisión de aire acondicionado | k = 4 | a14 | Entregado | 950 | 0 |
| s13 | S-1028 | v8 Ranger | Alineación y balanceo | k = 5 | a15 | Entregado | 900 | 0 |
| s19 | S-1026 | v11 CX-5 | Revisión eléctrica | k = 6 | — | Cancelado | — | — |
| s5 | S-0987 | v1 Versa | Afinación menor | hoy − 165 | — | Entregado | 1,650 | 0 |
| s14 | S-0960 | v10 Sentra | Servicio de 10,000 km | hoy − 193 | — | Entregado | 1,800 | 0 |
| s12 | S-0950 | v7 Lobo | Cambio de frenos traseros | hoy − 228 | — | Entregado | 2,450 | 0 |
| s16 | S-0935 | v12 Spark | Afinación menor | hoy − 261 | — | Entregado | 1,400 | 0 |
| s6 | S-0921 | v1 Versa | Cambio de llantas delanteras | hoy − 294 | — | Entregado | 3,980 | 0 |
| s15 | S-0899 | v11 CX-5 | Cambio de batería | hoy − 308 | — | Entregado | 2,300 | 0 |
| s7 | S-0874 | v1 Versa | Cambio de amortiguadores | hoy − 405 | — | No autorizado | — | — |
| s17 | S-0790 | v13 Tsuru | Reparación de radiador | hoy − 448 | — | Entregado | 2,100 | 0 |
| s8 | S-0812 | v1 Versa | Servicio de 60,000 km | hoy − 545 | — | Entregado | 2,890 | 0 |

Cambios frente a SPEC 02:

- `s18` y `s19` son nuevos. Cubren «Autorizado» y «Cancelado», que no existían en los datos.
- Los folios de Kia y Beat se intercambian para que sigan el orden de las fechas.
- `s10` cambia de motivo para coincidir con la cita `a14`.
- El saldo de `s6` pasa de $500 a $0. Así Juan Pérez conserva el saldo de $3,650 de SPEC 02.
- La cita `a12` (Versa de Juan) se elimina de la agenda. El prototipo dice que S-1042 llegó sin cita.

Contenido:

- `1` (S-1042) usa exactamente los datos del prototipo: diagnóstico, 3 fotos, 2 notas, versiones 1 y 2, anticipo de $1,000 y 8 eventos de historial.
- Los demás con total tienen un diagnóstico breve, una versión autorizada con al menos un concepto de mano de obra, y pagos que cuadran con la tabla.
- `s7` tiene diagnóstico y una versión «No autorizado».
- `2`, `s9` y `s19` no tienen diagnóstico, fotos ni presupuesto. Muestran los estados vacíos.
- Todos tienen al menos el evento «Servicio creado».
- El mecánico asignado es José Luis Ramos en los 19.

## Rutas y archivos

| Ruta | Archivo | Acceso | Contenido |
| --- | --- | --- | --- |
| `/services` | `app/(app)/services/page.tsx` | services | Lista; `?saved=1` muestra el aviso |
| `/services/new` | `app/(app)/services/new/page.tsx` | services y no mecánico | Recibir vehículo; `?appointment=`, `?client=`, `?vehicle=` |
| `/services/[id]` | `app/(app)/services/[id]/page.tsx` | services | Detalle; `?tab=summary\|diagnosis\|quote\|payments\|whatsapp\|history` |
| `/v/[token]` | `app/v/[token]/page.tsx` | pública | Vista del cliente |

Un `id` de servicio que no existe llama a `notFound()`. Un `token` que no existe o que es de un servicio cerrado muestra «Este enlace ya no está disponible».

Archivos nuevos:

- `lib/mock/services.ts`, `lib/service-totals.ts`, `lib/workshop.ts`.
- `components/ui/Modal.tsx` (cliente): `.overlay` + `.modal`, cierra con Escape, con clic afuera y al salir de la ruta.
- `components/services/ServiceList.tsx` (cliente): búsqueda, filtros y filas.
- `components/services/ReceiveForm.tsx` (cliente): con cita y sin cita.
- `components/services/ServiceDetail.tsx` (cliente): encabezado, pasos, pestañas, aviso `.toast` y el estado compartido.
- `components/services/serviceReducer.ts`: acciones del estado local y los eventos de historial que generan.
- `components/services/StatusModal.tsx`, `SummaryTab.tsx`, `DiagnosisTab.tsx`, `QuoteTab.tsx`, `AnswerModal.tsx`, `PaymentsTab.tsx`, `PaymentModal.tsx`, `WhatsAppTab.tsx`, `DeliveryModal.tsx` y `HistoryTab.tsx`, todos en `components/services/`.
- `components/services/messages.ts`: textos de los mensajes de WhatsApp.
- `components/customer/CustomerView.tsx`: vista del cliente.

Archivos modificados:

- `lib/mock/clients.ts`: salen `SERVICES`, `ServiceSummary`, sus helpers y `Client.balance`.
- `lib/mock/schedule.ts`: se elimina la cita `a12`.
- `lib/mock/dashboard.ts`: salen `ServiceStatus`, `RECENT_SERVICES`, `TODAY_ITEMS` y los KPI fijos. `buildKpis` recibe los valores calculados.
- `lib/format.ts`: `formatMoneyCents`.
- `lib/nav.ts` y `components/shell/TopBar.tsx`: título «Detalle del servicio» en `/services/[id]`.
- `components/shell/ProtoBar.tsx`: no se muestra en `/v/*`.
- `components/ui/Icon.tsx` e `IconName`: iconos `camera`, `image`, `trash`, `file` y `phone`, con los SVG del prototipo.
- `components/ui/Alert.tsx`: variante `or` (`.a-or`) y título opcional.
- `components/ui/StatusTag.tsx` y `components/dashboard/RecentServices.tsx`: importan `ServiceStatus` de `lib/mock/services.ts`.
- `app/(app)/dashboard/page.tsx`, `clients/page.tsx`, `clients/[id]/page.tsx` y `vehicles/[id]/page.tsx`: usan `lib/mock/services.ts` con `getToday()`.
- `app/globals.css`: solo si falta alguna clase. Las de pasos, pestañas, fotos, presupuesto, línea de tiempo y WhatsApp ya existen.

## Comportamiento por pantalla

**Lista de servicios.** Encabezado «Servicios» con «Nuevo servicio» → `/services/new`.

- La búsqueda compara cliente, placas y vehículo, sin distinguir mayúsculas ni acentos.
- Filtro por fecha: «Últimos 30 días» (inicial), «Hoy», «Esta semana» (desde el lunes), «Este mes» y «Todo».
- El texto bajo el título cuenta los servicios de ese periodo: «10 servicios en los últimos 30 días», «… hoy», «… esta semana», «… este mes» o «19 servicios en total». No cambia con la búsqueda ni con el estado.
- Filtro por estado: «Todos» más los 9 estados, como chips con scroll horizontal.
- Las filas van de la más reciente a la más antigua y abren `/services/{id}`. La fecha dice «Hoy» o «23 nov»; si es de otro año, incluye el año.
- El saldo va en rojo si es mayor que 0.
- Sin filas: «No hay servicios con estos filtros» y «Quitar filtros». Ese botón deja «Todos», borra la búsqueda y pone la fecha en «Todo».

**Recibir vehículo.** Selector «Viene con cita» / «Llegó sin cita». Empieza sin cita, salvo con `?appointment=`.

- Con cita: el select lista las citas «Programada» de hoy. Si `?appointment=` es de otro día, esa cita también aparece, con su fecha. Sin citas se muestra «No hay citas por recibir hoy.». Al elegir una se llenan cliente, teléfono, vehículo, cita y motivo.
- Sin cita, paso 1: buscar entre los 12 clientes y elegir uno. «+ Registrar cliente nuevo» → `/clients/new`.
- Sin cita, paso 2: chips con los vehículos del cliente. «+ Registrar otro vehículo» → `/vehicles/new?client={id}`.
- Sin cita, paso 3: resumen, motivo, fecha y hora, y kilometraje.
- `?client={id}` empieza en el paso 2. `?vehicle={id}` empieza en el paso 3 con su propietario. Un id que no existe se ignora.
- Fecha y hora usa `datetime-local` con el momento actual en `America/Mexico_City`. El kilometraje es opcional y solo acepta dígitos y comas.
- Errores: «Elige una cita.», «Elige un cliente.», «Elige un vehículo.», «Escribe el motivo de ingreso.», «Indica la fecha y hora.» y «Escribe solo números.».
- «Crear servicio» → `/services?saved=1` con el aviso «Servicio creado (simulación)». «Cancelar» → `/services`.

**Detalle: encabezado y pasos.** Miga «Servicios › {folio}», nombre del vehículo, etiqueta de estado y «{Cliente} · {placas} · Recibido el {fecha}».

- Acciones: «Cambiar estado», «Compartir» (pestaña WhatsApp) y «Registrar pago» (pestaña Pagos). El mecánico solo ve «Cambiar estado».
- Los 7 pasos marcan los anteriores con `done` y el actual con `now`. Con «No autorizado» o «Cancelado» no se marca ninguno.
- Las pestañas cambian `?tab=` sin recargar, y el botón atrás regresa a la anterior. Un valor desconocido, o uno que el rol no puede ver, muestra «Resumen».

**Cambiar estado.** El modal lista los 9 estados con su texto de apoyo del prototipo. El mecánico solo ve «En diagnóstico», «En reparación» y «Listo para entrega». Al elegir uno se cierra, cambia la etiqueta y los pasos, se agrega «Estado cambiado a «…»» al historial y sale «Simulación: estado cambiado a «…». No se guardó.».

**Resumen.** Como el prototipo. Sin diagnóstico dice «Aún no hay diagnóstico.» y sin presupuesto «Aún no hay presupuesto.». Las versiones se listan de la más nueva a la más antigua. El mecánico no ve la tarjeta «Pagos», pero sí la de presupuesto con importes. «Ver vehículo e historial» → `/vehicles/{id}`. «Cita» muestra su fecha y hora, o «Sin cita».

**Diagnóstico y fotos.** Los tres roles pueden editar.

- «Guardar diagnóstico» vacío muestra «Escribe lo que encontramos.». Con texto, actualiza el resumen, la autoría y el historial. El resumen muestra el texto guardado.
- «Tomar foto» y «Galería o archivos» agregan «Foto nueva (ejemplo)» con progreso de 0 a 100 %. No abren la cámara ni el selector. Solo las fotos terminadas cuentan en «N fotografías».
- Eliminar una foto pide confirmación: «¿Eliminar esta fotografía?».
- «Agregar nota» ignora texto vacío. Las notas se listan de la más antigua a la más nueva.

**Presupuesto.** Estados según los datos, sin los controles «Ver estado» del prototipo.

- Sin versiones: «Este servicio todavía no tiene presupuesto». «Crear presupuesto» crea la versión 1 vacía y abre «Agregar concepto». El mecánico ve «Recepción o el dueño crearán el presupuesto.».
- La versión más nueva es la vigente. Las anteriores son de solo lectura y muestran «Estás viendo una versión anterior. La versión vigente es la {n}.».
- Vigente sin respuesta: se pueden agregar conceptos y registrar la respuesta. Dice «Pendiente de autorización», o «Nueva versión pendiente» si hay versiones anteriores.
- Vigente con respuesta: queda bloqueada y solo permite «Crear nueva versión». La versión nueva copia los conceptos de la vigente.
- El aviso indica cuándo se envió o cómo respondió el cliente. Sin envío dice «Aún no se ha compartido con el cliente.».
- Con más de una versión aparece la casilla «Marcar lo que cambió…», que muestra «Nuevo en v{n}» en los conceptos con `addedIn` igual a la versión vista.
- «Agregar concepto» valida: «Escribe la descripción.», «La cantidad debe ser mayor que 0.» y «Escribe un precio válido.».
- «Registrar respuesta del cliente» está deshabilitado sin conceptos. Su modal muestra la versión vigente como texto, respuesta, medio, fecha y hora, nota opcional y quién registra.
- Guardar «Autorizó» cambia el servicio a «Autorizado». Guardar «No autorizó» lo cambia a «No autorizado». Ambos suman un solo evento al historial.
- «Compartir con el cliente» abre la pestaña WhatsApp.

**Pagos.** Tres tarjetas: total, pagado y saldo.

- Sin versión cobrable, total y saldo muestran «—», y «Registrar pago» está deshabilitado con el texto «Se necesita un presupuesto para registrar pagos.».
- Con saldo 0: aviso «Servicio pagado» y «Registrar pago» deshabilitado.
- Con estado «Entregado» y saldo mayor que 0: aviso «Entregado con saldo pendiente» con la fecha y el importe.
- El modal tiene importe, «Liquidar saldo», «Mitad», fecha (no futura), método y nota. Un importe vacío o 0 muestra «Escribe un importe mayor que 0.». Uno mayor que el saldo muestra «El importe es mayor que el saldo» y deshabilita «Guardar pago».
- Tipo del pago: «Liquidación» si deja el saldo en 0; si no, «Anticipo» cuando es el primero y «Pago parcial» en los demás.

**WhatsApp.** Dos mensajes: «Diagnóstico y presupuesto» y «Vehículo listo». Este último es el inicial si el estado es «Listo para entrega».

- El texto se arma con los datos actuales del detalle: nombre, vehículo, versión, total, saldo y enlace. Un texto editado a mano se conserva al cambiar de mensaje o de pestaña.
- S-1042 usa los textos del prototipo. En los demás, las frases sin dato se omiten (por ejemplo, la del total si no hay presupuesto).
- «Abrir WhatsApp con el mensaje» abre `https://wa.me/52{phone}?text={texto}` en otra pestaña. Después aparece «¿Enviaste el mensaje?» con «Sí, ya lo envié». Ese botón agrega «Compartido por WhatsApp» al historial y, si era el mensaje del presupuesto, marca la versión como enviada.
- El enlace usa el dominio donde corre la app: `{origen}/v/{token}`. «Copiar» lo copia al portapapeles y avisa «Enlace copiado.».
- «Ver lo que verá el cliente» abre `/v/{token}` en otra pestaña.
- «Invalidar y generar nuevo» pide confirmación, cambia al `spareToken`, actualiza el mensaje y muestra el anterior como «Invalidado». Solo se puede una vez; después el botón desaparece.
- En un servicio que ya venía cerrado en los datos, el enlace dice «Vencido», no tiene acciones y no se incluye en el mensaje.
- «Registrar entrega» aparece en «Vehículo listo» si el servicio no está cerrado. El modal avisa el saldo si es mayor que 0 y pide fecha y hora, y «Recibió» («Escribe quién recibió el vehículo.»). Guardar cambia el estado a «Entregado».

**Historial.** Línea de tiempo del evento más nuevo al más antiguo. Los eventos simulados van arriba y terminan en « · simulación». El mecánico no ve los eventos de pago.

**Vista del cliente.** Columna de 480 px como máximo, centrada en escritorio. Encabezado con el taller, saludo con el primer nombre, vehículo, placas y folio.

- Cinco pasos: «Recibido», «En diagnóstico», «Esperando tu autorización», «En reparación» y «Listo para entregar». «Autorizado» marca «En reparación» como actual.
- Muestra diagnóstico, fotos, todas las notas y el presupuesto vigente con lo pagado. Las tarjetas de diagnóstico y notas no aparecen si no hay datos.
- Sin presupuesto: «Estamos preparando tu presupuesto».
- El pie dice «Enlace privado · solo para ti · vence el {recepción + 30 días}».
- «WhatsApp» abre `https://wa.me/523312345678` y «Llamar» usa `tel:+523312345678`.
- Siempre muestra los datos base, no los cambios simulados del detalle.

**Panel.**

- «En proceso»: servicios abiertos que no están en «Listo para entrega».
- «Listos para entrega»: servicios en ese estado.
- «Saldo pendiente»: suma de saldos, con «En {n} servicios».
- «Servicios recientes»: los 4 servicios abiertos recibidos más recientemente.
- «Para hoy»: los listos para entrega («avisar por WhatsApp») y los que esperan autorización. Estos dicen «Nueva versión del presupuesto sin respuesta», o «Presupuesto sin respuesta» si solo hay una versión.

## Implementation plan

1. Crear `lib/mock/services.ts` con tipos, datos, fechas relativas y helpers, y `lib/service-totals.ts`. Todavía nadie los usa. Verificar: `npm run build` pasa.
2. Cambiar clientes y vehículos a `lib/mock/services.ts` con `getToday()`, calcular el saldo del cliente, quitar los servicios de `lib/mock/clients.ts` y eliminar la cita `a12`. Verificar: `/clients/1` muestra $3,650 y `/vehicles/v1` muestra 4 filas de historial.
3. Conectar el panel: KPI, recientes y «Para hoy». Verificar contra la tabla de este spec.
4. `/services` con `ServiceList`: búsqueda, filtros, estado vacío, variante del mecánico y `?saved=1`. Verificar contra `capturas/06-servicios.png`.
5. `/services/new` con `ReceiveForm`, modo con cita y `?appointment=`.
6. `ReceiveForm`, modo sin cita: tres pasos, `?client=` y `?vehicle=`.
7. `/services/[id]` con `ServiceDetail`: encabezado, pasos, pestañas en la URL, `SummaryTab`, `HistoryTab` y título de `TopBar`. Las pestañas aún no construidas no aparecen. Verificar contra `capturas/07-detalle-servicio.png`.
8. `serviceReducer`, `Modal` y `StatusModal`: cambiar estado se refleja en encabezado, pasos e historial.
9. `DiagnosisTab`: diagnóstico, fotos simuladas y notas. Verificar contra `capturas/08-diagnostico.png`.
10. `QuoteTab` de lectura: versiones, conceptos, totales, respuestas y solo lectura del mecánico. Verificar contra `capturas/09-presupuesto.png`.
11. `QuoteTab` de edición: crear, agregar concepto, nueva versión y `AnswerModal`.
12. `PaymentsTab` y `PaymentModal`. Verificar contra `capturas/10-pagos.png`.
13. `/v/[token]` con `CustomerView`, enlace no disponible y `ProtoBar` oculta. Verificar contra `capturas/12-vista-cliente.png`.
14. `WhatsAppTab`: mensajes, vista previa, `wa.me`, enlace, copiar e invalidar. Verificar contra `capturas/11-whatsapp.png`.
15. `DeliveryModal` y el aviso «Entregado con saldo pendiente».

Al implementar cada pantalla se usa el skill `/frontend-design` (indicado en `CLAUDE.md`), con el prototipo como referencia que manda.

## Acceptance criteria

**Generales**

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] En `next dev`, recorrer todas las rutas de este spec no deja errores en la consola ni en `.next/dev/logs/next-development.log`.
- [ ] No se agregó ninguna dependencia nueva a `package.json`.
- [ ] A 390 px de ancho, la lista, «Recibir vehículo», las 6 pestañas y `/v/8KQ2-TX7M` no tienen scroll horizontal de página.
- [ ] A 1440 px, las pantallas coinciden con `capturas/06` a `12` (revisión manual lado a lado; fechas, folios y filas pueden diferir).

**Datos, clientes y panel**

- [ ] `/clients/1` muestra el saldo «$3,650» y `/clients/5` muestra «$2,980».
- [ ] `/vehicles/v1` muestra el servicio actual S-1042, «Presupuesto v2 · $4,650» y 4 filas de historial.
- [ ] Ningún servicio tiene fecha de recepción futura ni en domingo.
- [ ] `/dashboard` como dueño muestra «En proceso» 05, «Listos para entrega» 01 y «Saldo pendiente» $7,830 «En 3 servicios».
- [ ] «Servicios recientes» del panel muestra 4 servicios abiertos y cada uno abre su propio detalle.

**Lista**

- [ ] `/services` muestra «10 servicios en los últimos 30 días» y 10 filas.
- [ ] Con «Todo» muestra «19 servicios en total» y 19 filas.
- [ ] Con «Hoy», cualquier día que no sea domingo, muestra solo el Kia Rio.
- [ ] Buscar «perez» deja S-1048 y S-1042. Buscar «jmn-337» deja S-1040.
- [ ] El chip «No autorizado» con «Últimos 30 días» muestra «No hay servicios con estos filtros». «Quitar filtros» muestra las 19 filas.
- [ ] El mecánico no ve «Nuevo servicio» ni la columna «Saldo».

**Recibir vehículo**

- [ ] `/services/new` empieza en «Llegó sin cita», paso «Cliente».
- [ ] `/services/new?appointment=a3` empieza en «Viene con cita» con Pedro Gómez Lara, Nissan Sentra 2019 y el motivo «Servicio de 20,000 km».
- [ ] `/services/new?client=1` empieza en «Vehículo» con los 2 vehículos de Juan Pérez.
- [ ] `/services/new?vehicle=v2` empieza en «Motivo» con Juan Pérez Ramírez y Toyota Hilux 2020.
- [ ] Crear sin motivo muestra «Escribe el motivo de ingreso.». El kilometraje vacío no impide crear.
- [ ] Crear un servicio válido navega a `/services?saved=1` con «Servicio creado (simulación)».
- [ ] El mecánico en `/services/new` ve «Esta sección no está disponible para tu rol».

**Detalle**

- [ ] Cada fila de la lista abre el detalle de ese servicio. `/services/999` muestra la página 404.
- [ ] `/services/1` marca 2 pasos hechos y «Autorización» como actual. La barra superior dice «Detalle del servicio».
- [ ] Cambiar de pestaña cambia `?tab=`, y el botón atrás regresa a la pestaña anterior.
- [ ] El mecánico ve 4 pestañas. `/services/1?tab=payments` como mecánico muestra «Resumen».
- [ ] «Cambiar estado» ofrece 9 opciones al dueño y 3 al mecánico.
- [ ] Elegir «En reparación» cambia la etiqueta y los pasos, y agrega un evento en «Historial» con el nombre del usuario.
- [ ] Recargar el detalle vuelve a mostrar «Esperando autorización».
- [ ] `/services/s9` muestra «Aún no hay diagnóstico.» y «Aún no hay presupuesto.».

**Diagnóstico y fotos**

- [ ] `/services/1?tab=diagnosis` muestra 3 fotografías y 2 notas.
- [ ] Guardar un diagnóstico nuevo lo muestra en «Resumen».
- [ ] «Tomar foto» muestra el progreso y termina en «4 fotografías», sin abrir la cámara ni el selector.
- [ ] Eliminar una foto pide confirmación, y la foto deja de verse también en «Resumen».

**Presupuesto**

- [ ] `/services/1?tab=quote` muestra la versión 2 con total $4,650.00, «Nueva versión pendiente» y 4 conceptos con «Nuevo en v2».
- [ ] La versión 1 muestra $2,200.00 y no permite agregar conceptos.
- [ ] Agregar mano de obra de 1 × $300 deja el total en $4,950.00, y «Resumen» muestra el saldo $3,950.
- [ ] Registrar «Autorizó» cambia el servicio a «Autorizado» y la pestaña muestra «Crear nueva versión».
- [ ] Registrar «No autorizó» cambia el servicio a «No autorizado», y «Pagos» muestra total $2,200.00 y saldo $1,200.00.
- [ ] En `/services/s9?tab=quote`, «Crear presupuesto» crea la versión 1 con «Registrar respuesta del cliente» deshabilitado hasta agregar un concepto.
- [ ] El mecánico ve «Solo lectura» y ningún botón de edición.

**Pagos**

- [ ] `/services/1?tab=payments` muestra $4,650.00, $1,000.00 y $3,650.00.
- [ ] Un importe de 4,000 muestra «El importe es mayor que el saldo» y deshabilita «Guardar pago».
- [ ] «Liquidar saldo» y guardar deja el saldo en $0.00, con «Servicio pagado» y una fila «Liquidación».
- [ ] `/services/3?tab=payments` muestra «Servicio pagado» y «Registrar pago» deshabilitado.
- [ ] `/services/2?tab=payments` muestra «—» en total y saldo.

**WhatsApp y entrega**

- [ ] El mensaje de S-1042 incluye $4,650.00 y un enlace con el dominio actual que termina en `/v/8KQ2-TX7M`.
- [ ] «Abrir WhatsApp con el mensaje» abre `https://wa.me/523314582290?text=…` en otra pestaña con el texto editado.
- [ ] «Sí, ya lo envié» agrega «Compartido por WhatsApp» al historial.
- [ ] «Invalidar y generar nuevo» cambia el enlace y el mensaje, muestra el anterior como «Invalidado», y el enlace nuevo abre la vista del cliente.
- [ ] `/services/4?tab=whatsapp` empieza en «Vehículo listo». «Registrar entrega» avisa el saldo $1,200.00.
- [ ] Guardar la entrega cambia el estado a «Entregado», y «Pagos» muestra «Entregado con saldo pendiente».

**Vista del cliente**

- [ ] `/v/8KQ2-TX7M` muestra «Hola, Juan», Nissan Versa 2018, 3 fotos, la versión 2 con $4,650.00 y el anticipo de $1,000.00.
- [ ] `/v/*` no muestra el menú ni la barra «Ver como», con cualquier rol.
- [ ] El enlace del Kia Rio (servicio `2`) muestra «Estamos preparando tu presupuesto».
- [ ] `/v/XXXX-XXXX` y el enlace de un servicio «Entregado» en los datos muestran «Este enlace ya no está disponible».

## Decisions

- **Sí:** un solo spec para todo el recorrido. Decisión del usuario; se propuso dividirlo en dos.
- **Sí:** estado compartido entre pestañas con un `useReducer` en `ServiceDetail`. El recorrido es coherente y no requiere persistencia.
- **No:** estado aislado por pestaña, como el prototipo. El resumen contradiría a los pagos.
- **Sí:** cada servicio abre su propio detalle, con estados vacíos donde no hay datos.
- **No:** abrir siempre S-1042, como el prototipo. Contradice los datos de SPEC 02.
- **Sí:** fechas relativas a hoy, alineadas con las citas recibidas. «Últimos 30 días» siempre tiene contenido.
- **Sí:** la respuesta del cliente y la entrega cambian el estado solas. Crear un presupuesto, compartirlo o guardar un diagnóstico no lo cambian.
- **Sí:** crear un servicio navega a la lista con aviso. No hay un id real que mostrar, igual que en SPEC 02.
- **Sí:** KPI y saldos calculados. Las cifras del panel difieren de la captura.
- **Sí:** importes calculados desde conceptos y pagos. Guardarlos aparte permite que se contradigan.
- **Sí:** si el cliente rechaza la versión nueva, el total vuelve a la última versión autorizada. Ese trabajo se sigue debiendo.
- **Sí:** solo se registra respuesta de la versión vigente y sin respuesta. Si el cliente cambia de opinión se crea otra versión. El prototipo permite elegir versiones anteriores.
- **Sí:** el presupuesto solo permite agregar conceptos. El prototipo no tiene UI para editar o quitar.
- **Sí:** el mecánico ve los importes del presupuesto en solo lectura, como el prototipo. Los pagos y el saldo siguen ocultos.
- **Sí:** ocultar los eventos de pago al mecánico en «Historial». El prototipo los muestra, pero contradice que los pagos le queden ocultos. Decidido durante la implementación.
- **Sí:** fotos simuladas, sin cámara ni archivos.
- **Sí:** `wa.me` real con el texto cargado, igual que SPEC 02. Nada se envía hasta que la persona pulse enviar.
- **Sí:** confirmación «¿Enviaste el mensaje?». La app no puede saber si se envió, y el prototipo describe ese registro.
- **Sí:** enlace con el dominio donde corre la app. El dominio `motoraldia.mx` del prototipo no abriría nada.
- **Sí:** la vista del cliente muestra solo datos base.
- **No:** `sessionStorage` para llevar los cambios a la vista del cliente. Rompe «sin persistencia».
- **Sí:** el `spareToken` es válido desde el inicio, y el token anterior sigue abriendo después de invalidarlo. Evitarlo exige persistencia.
- **Sí:** la vista del cliente muestra todas las notas. El prototipo muestra una, pero la sección se llama «Notas para el cliente».
- **Sí:** pestaña en la URL. Permite enlazar a «Pagos» y usar el botón atrás.
- **Sí:** textos nuevos de validación y estados vacíos, listados en «Comportamiento por pantalla». El prototipo no los tiene.

## Risks

| Risk | Mitigation |
| --- | --- |
| Cambiar `?tab=` vuelve a montar `ServiceDetail` y se pierden los cambios simulados. | Cambiar la pestaña con `window.history.pushState` y leerla con `useSearchParams`. Revisar `node_modules/next/dist/docs/01-app/` antes del paso 7. |
| Las rutas quedan montadas con `<Activity>`. Al volver al detalle reaparecen los cambios o un modal abierto. | `Modal` se cierra al salir de la ruta. Se acepta que los cambios simulados sigan hasta recargar. `ServiceDetail` usa `key={service.id}`. |
| Con `cacheComponents`, leer la fecha, `params`, `searchParams` o el dominio fuera de `<Suspense>` falla, a veces solo en `next dev`. | Leer todo dentro de `<Suspense>`, con `getToday()` para la fecha y `headers()` para el dominio. Verificar en `next dev`. |
| `ProtoBarPlaceholder` no conoce la ruta y puede verse un instante en `/v/*`. | Comprobarlo en el paso 13. Si se nota, sacar la barra del layout raíz y ponerla en los layouts de `(app)` y `login`. |
| El temporizador de la foto sigue al salir de la pestaña. | El progreso vive en el estado compartido y el temporizador se limpia en el efecto. Al volver, continúa. |
| Los números ficticios podrían ser de personas reales. | `wa.me` solo abre la conversación. Se mantiene la barra «Prototipo · datos ficticios» en la app. |
| El spec es grande (15 pasos). | Cada paso deja la app funcionando y se puede revisar y confirmar por separado. |

## What is **not** in this spec

- Equipo, horarios y capacidad, tienda y administración (SPEC 04).
- Persistencia de servicios, presupuestos, pagos o fotos.
- Editar o quitar conceptos del presupuesto.
- Cámara, archivos y subida de imágenes reales.
- Autorización en línea por parte del cliente.
- Cambios simulados reflejados en la vista del cliente.
- Cambiar el mecánico asignado.
- Pagos sin presupuesto y cobros en línea.

Cada uno, si llega, va en su propio spec.
