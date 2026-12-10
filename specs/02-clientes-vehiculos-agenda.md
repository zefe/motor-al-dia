# SPEC 02 — Clientes, vehículos y agenda (MVP visual)

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-12-08
> **Objective:** Construir dentro del shell las pantallas de clientes, vehículos y agenda de citas, fieles a `Clientes.dc.html`, `Vehiculos.dc.html` y `Agenda.dc.html`, con datos ficticios, guardado simulado y la agenda sobre la fecha real.

## Por qué existe este spec

Es el segundo de los cuatro specs del MVP visual (ver SPEC 01). Estas tres pantallas van juntas porque comparten datos: una cita apunta a un cliente y a uno de sus vehículos, y el detalle del cliente lista sus vehículos.

Este spec rompe una regla de SPEC 01: el panel deja de tener la fecha fija «Martes 24 de noviembre». La agenda usa la fecha real, y el panel y la agenda deben mostrar el mismo «hoy».

## Scope

**In:**

- Lista de clientes en `/clients`: búsqueda por nombre o teléfono, aviso «Cliente encontrado» y estado «Sin resultados para «…»».
- Detalle del cliente en `/clients/[id]`: vehículos, servicios recientes, contacto, saldo pendiente y «Escribir por WhatsApp» con un enlace real a `wa.me`.
- Registrar cliente (`/clients/new`) y editar cliente (`/clients/[id]/edit`) con el mismo formulario. Valida campos y avisa de un posible duplicado cuando el celular ya existe.
- Detalle del vehículo en `/vehicles/[id]`: servicio actual, historial, datos y propietario. Variante del mecánico sin edición, sin montos y sin enlace al cliente.
- Registrar vehículo (`/vehicles/new?client={id}`) y editar vehículo (`/vehicles/[id]/edit`). El mecánico no tiene acceso.
- Agenda en `/schedule`: calendario mensual y panel del día, sobre la fecha real en `America/Mexico_City`. Día y mes en la URL (`?date=YYYY-MM-DD&month=YYYY-MM`).
- Detalle de la cita en `/schedule/[id]`: datos, historial y acciones. Cancelar con un modal de confirmación, solo en el estado local.
- Nueva cita en `/schedule/new`: interactiva con los datos ficticios. Se puede precargar con `?from={id}` (Reprogramar / Agendar de nuevo) y con `?date=…&time=…` (desde «Disponible»).
- Guardado simulado: validar, navegar y mostrar el aviso «… (simulación)». Los datos ficticios no cambian.
- Estados alternos derivados de los datos: duplicado por celular, sin resultados, vehículo sin historial, cita cancelada, día cerrado, día sin citas y horario lleno.
- Panel (`/dashboard`): la fecha, las «Próximas citas» y el KPI «Citas de hoy» salen de los datos de la agenda.
- Menú: en `/vehicles/*` se marca «Clientes» como activo si el rol lo tiene; si no, «Servicios».
- Iconos nuevos en `components/ui/Icon.tsx` con los SVG del prototipo.
- Responsive: escritorio (1440 px) y celular (390 px).

**Out of scope (for future specs):**

- Servicios y detalle del servicio, incluido «Nuevo servicio» y «Registrar recepción» (SPEC 03). Los botones llevan a rutas reales que hoy muestran el stub.
- Horarios y capacidad configurables (SPEC 04). Capacidad, horarios y días de atención quedan fijos en `lib/mock/schedule.ts`.
- Estados del prototipo que no salen de los datos: «Sin clientes» (lista vacía) y «Horario ocupado al guardar».
- Persistencia de cualquier tipo: un cliente, vehículo o cita guardados no aparecen en las listas.
- Agendamiento por parte del cliente final.
- Borrar clientes o vehículos.

## Modelo de datos

No hay datos persistentes. Todo vive en memoria en `lib/mock/`.

```ts
// lib/mock/clients.ts
export type Client = {
  id: string;            // "1".."12"
  name: string;          // "Juan Pérez Ramírez"
  initials: string;      // "JP"
  phone: string;         // 10 dígitos sin espacios: "3314582290"
  since: string;         // "marzo 2024" → «Cliente desde marzo 2024»
  balance: number;       // saldo pendiente en pesos; 0 si no debe
};

export type Vehicle = {
  id: string;            // "v1".."v14"
  clientId: string;
  make: string;          // "Nissan"
  model: string;         // "Versa Advance"
  year: number;          // 2018
  plates: string;        // "JKL-482-B"
  km: number | null;     // null → «Sin capturar»
  vin: string | null;
  color: string | null;  // "Gris plata"
};

export type ServiceSummary = {
  id: string;            // coincide con los id de RECENT_SERVICES del panel ("1".."4"); el resto "s5".. 
  vehicleId: string;
  folio: string;         // "S-1042"
  reason: string;        // "Ruido al frenar y vibración"
  receivedOn: string;    // ISO "2026-11-22"
  km: number | null;
  status: ServiceStatus; // tipo existente en lib/mock/dashboard.ts
  total: number | null;  // null → «—»
  balance: number | null;
  quote?: { version: number; amount: number }; // «Presupuesto v2 · $4,650»
};

export const CLIENTS: Client[];
export const VEHICLES: Vehicle[];
export const SERVICES: ServiceSummary[];
// Helpers: getClient(id), getVehicle(id), vehiclesOf(clientId), servicesOf(vehicleId),
// currentService(vehicleId) (el más reciente que no está Entregado/Cancelado/No autorizado),
// findByPhone(phone, exceptId?), searchClients(q).
```

```ts
// lib/mock/schedule.ts
export type AppointmentStatus = "Programada" | "Recibida" | "Cancelada";

export type Appointment = {
  id: string;            // "a1".."aN"
  clientId: string;
  vehicleId: string;
  reason: string;
  date: string;          // ISO "YYYY-MM-DD", calculada respecto a hoy
  time: string;          // "10:00"
  status: AppointmentStatus;
  createdAt: string;     // texto: «21 nov · 17:12»
  createdBy: string;     // «Paola Medina»
  cancelled?: { at: string; by: string; reason: string };
};

export const CAPACITY = 2;           // vehículos por horario
export const WEEKDAY_HOURS: string[]; // "09:00".."17:00"
export const SATURDAY_HOURS: string[]; // "09:00".."13:00"
// Domingo: cerrado.

// Helpers: appointmentsOn(date), getAppointment(id), hoursFor(date) ([] si domingo),
// slotsFor(date) → { time, used, free }[] (las canceladas no ocupan lugar),
// nextOpenDays(from, n), datesWithAppointments(month).
```

```ts
// lib/date.ts — solo Intl, sin dependencias
export const TZ = "America/Mexico_City";
// todayISO(), addDays(iso, n), isSunday(iso), monthOf(iso) → "YYYY-MM",
// monthGrid(month) → semanas que empiezan en lunes,
// formatLong(iso) → «Martes 24 de noviembre», formatShort(iso) → «24 nov»,
// formatMonth(month) → «Noviembre 2026».
```

```ts
// lib/format.ts
// formatPhone("3314582290") → "33 1458 2290"; digits(s) → solo dígitos;
// formatMoney(4650) → "$4,650"; formatKm(86400) → "86,400 km".
```

Convenciones:

- Clientes: los 7 del prototipo (`Clientes.dc.html`) más los 5 que solo aparecen en la agenda (Pedro Gómez Lara, Jorge Núñez, Sofía Vargas, Mario Delgado, Elena Rojas). Son 12 en total. Todos tienen al menos un vehículo.
- Juan Pérez Ramírez (`"1"`) conserva exactamente los datos del prototipo: Versa 2018 con servicio actual S-1042 «Esperando autorización» e historial de 4 servicios, Hilux 2020 «Recibido», saldo $3,650.
- Al menos un vehículo no tiene servicios (estado «Este vehículo aún no tiene servicios»).
- Citas relativas a hoy. Las del día 24 del prototipo caen en el primer día abierto a partir de hoy («día ancla»). Las del 25 caen en el siguiente día abierto. Los 6 días abiertos anteriores al ancla tienen 1 o 2 citas «Recibida», para que el calendario muestre puntos.
- Una cita cuyo horario no existe ese día (por ejemplo las 16:00 en sábado) se mueve al último horario del día.
- La cita de Pedro Gómez (10:00 del día ancla) es la que muestra el ejemplo de detalle. La de Jorge Núñez (13:00) viene cancelada en los datos.
- Celulares guardados como 10 dígitos; se muestran con `formatPhone`. La búsqueda y el duplicado comparan solo dígitos.
- Rutas, ids y archivos en inglés; texto visible en español, copiado del prototipo.

## Rutas y archivos

| Ruta | Archivo | Acceso | Contenido |
| --- | --- | --- | --- |
| `/clients` | `app/(app)/clients/page.tsx` | clients | Lista y búsqueda |
| `/clients/new` | `app/(app)/clients/new/page.tsx` | clients | Formulario «Registrar cliente» |
| `/clients/[id]` | `app/(app)/clients/[id]/page.tsx` | clients | Detalle; `?saved=client` o `?saved=vehicle` muestran el aviso |
| `/clients/[id]/edit` | `app/(app)/clients/[id]/edit/page.tsx` | clients | Formulario «Editar cliente» |
| `/vehicles/new` | `app/(app)/vehicles/new/page.tsx` | vehicles y no mecánico | Formulario; `?client={id}` preselecciona al propietario |
| `/vehicles/[id]` | `app/(app)/vehicles/[id]/page.tsx` | vehicles | Detalle e historial; `?saved=1` muestra el aviso |
| `/vehicles/[id]/edit` | `app/(app)/vehicles/[id]/edit/page.tsx` | vehicles y no mecánico | Formulario «Editar vehículo» |
| `/schedule` | `app/(app)/schedule/page.tsx` | schedule | Calendario y día; `?date=`, `?month=`, `?saved=1` |
| `/schedule/new` | `app/(app)/schedule/new/page.tsx` | schedule | Nueva cita; `?from=`, `?date=`, `?time=` |
| `/schedule/[id]` | `app/(app)/schedule/[id]/page.tsx` | schedule | Detalle de la cita |

Un `id` que no existe en los datos llama a `notFound()`.

Otros archivos nuevos:

- `lib/date.ts`, `lib/format.ts`, `lib/mock/clients.ts`, `lib/mock/schedule.ts`.
- `components/ui/StatusTag.tsx`: `<StatusTag status={…} />` con la clase `.tag` según el estado (servicio o cita), copiada de los tonos del prototipo.
- `components/ui/Alert.tsx`: `.alert` con variante `ok | err | warn | info`, título en `<b>` e icono.
- `components/shell/AccessDenied.tsx`: la tarjeta «Esta sección no está disponible para tu rol», extraída de `RoleGate`.
- `components/clients/ClientList.tsx` (cliente): búsqueda en estado local y filas.
- `components/clients/ClientForm.tsx` (cliente): alta y edición, validación y duplicado.
- `components/vehicles/VehicleForm.tsx` (cliente).
- `components/schedule/MonthCalendar.tsx`: calendario con `<Link>` por día y flechas de mes.
- `components/schedule/DayPanel.tsx`: filas por horario, citas, «Disponible» y «Horario sin espacios».
- `components/schedule/AppointmentActions.tsx` (cliente): acciones, modal de cancelación y estado cancelado local.
- `components/schedule/AppointmentForm.tsx` (cliente): los 5 pasos de «Nueva cita».

Archivos modificados:

- `components/ui/Icon.tsx`: iconos `search`, `chevron-left`, `chevron-right`, `check`, `alert-circle`, `alert-triangle`, `x-circle`, `whatsapp`, `user-plus`, `history`, `calendar-x`.
- `components/shell/RoleGate.tsx`: usa `AccessDenied`.
- `lib/nav.ts`: activo para `/vehicles/*`.
- `lib/mock/dashboard.ts`: quita `TODAY_LABEL` y `APPOINTMENTS` fijos; el panel los obtiene de `lib/date.ts` y `lib/mock/schedule.ts`.
- `app/(app)/dashboard/page.tsx` y `components/dashboard/*`: usan la fecha y las citas reales.
- `app/globals.css`: solo si falta alguna clase; las de agenda, modal, formulario y lista ya existen.

## Comportamiento por pantalla

**Lista de clientes.** Encabezado «Clientes» con «12 clientes registrados» y «Nuevo cliente». La búsqueda filtra por nombre (sin distinguir mayúsculas) o por dígitos del teléfono. El aviso «Cliente encontrado» sale cuando la búsqueda tiene dígitos y queda una sola fila. Cada fila muestra iniciales, nombre, «Último servicio: {fecha}», teléfono, «N vehículos» y abre `/clients/{id}`.

**Formulario de cliente.** Campos «Nombre completo» y «Número de celular». Al guardar:

- Nombre vacío → «El nombre es obligatorio.». Celular sin 10 dígitos → «Escribe un celular de 10 dígitos.». Arriba, el aviso «Faltan datos».
- Celular de otro cliente → aviso «¿Es el mismo cliente?» con su nombre, número y vehículos. «Abrir cliente existente» va a su detalle. «Registrar de todos modos» guarda.
- Guardar un alta → `/clients?saved=1` con el aviso «Cliente guardado (simulación)». Guardar una edición → `/clients/{id}?saved=client`.
- «Cancelar» vuelve a la lista (alta) o al detalle (edición).

**Detalle del cliente.** Como el prototipo. «Editar» → `/clients/{id}/edit`. «Nuevo servicio» → `/services/new?client={id}`. «+ Agregar vehículo» → `/vehicles/new?client={id}`. Por vehículo: «Ver vehículo e historial» → `/vehicles/{id}`, y «Servicio actual» → `/services/{id}` si lo hay. «Servicios recientes» son los 3 más recientes de todos sus vehículos. El saldo se muestra en rojo si es mayor que 0. «Escribir por WhatsApp» abre `https://wa.me/52{phone}` en otra pestaña.

**Detalle del vehículo.** Como el prototipo. El mecánico no ve «Editar vehículo», «Nuevo servicio», «Presupuesto», «Total», «Saldo» ni «Ver cliente», y la miga del propietario es texto, no enlace. Sin servicio actual no se muestra la tarjeta «Servicio actual». Las filas del historial llevan a `/services/{id}`.

**Formulario de vehículo.** Campos del prototipo con el aviso «Captura lo básico ahora». El select de propietario lista los 12 clientes y la opción «+ Registrar cliente nuevo», que lleva a `/clients/new`. Marca, modelo, año y placas son obligatorios («Este dato es obligatorio.»). El año debe tener 4 dígitos. Si se escribe VIN, debe tener 17 caracteres («El VIN tiene 17 caracteres.»). Guardar un alta → `/clients/{propietario}?saved=vehicle` con el aviso «Vehículo guardado (simulación)». Guardar una edición → `/vehicles/{id}?saved=1`.

**Agenda.** Encabezado «Agenda» con «Capacidad: 2 vehículos por horario · citas de 1 hora». El calendario empieza en lunes. Domingos con clase `off`, días con citas con `has`, hoy con `today` y el elegido con `on`. Las flechas cambian `?month=`. Al tocar un día se fija `?date=` (y `?month=` de ese día). Sin parámetros se muestran hoy y su mes; una fecha inválida se trata como hoy. Panel del día: título «{Día} {n} de {mes}» más « · Hoy» si aplica, y el resumen «N citas · M lugares libres». Domingo → «El taller no abre este día». Día abierto sin citas → aviso «Día sin citas». Cada horario lista sus citas (las canceladas con clase `cx`), «Disponible · N lugar(es)» → `/schedule/new?date=…&time=…`, o «Horario sin espacios». Al pie: «Los clientes no agendan directamente en esta versión…».

**Detalle de la cita.** Título «Cita de {nombre}» y etiqueta de estado. Programada: «Registrar recepción» → `/services/new?appointment={id}`, «Reprogramar» → `/schedule/new?from={id}` y «Cancelar cita». Cancelar abre el modal «¿Cancelar la cita?» con motivo opcional. «Sí, cancelar cita» cambia la vista a cancelada solo en el estado local, con el usuario simulado del rol y la hora actual. Cancelada: aviso «Cita cancelada» con quién, cuándo y motivo, más «Agendar de nuevo» → `/schedule/new?from={id}`. Recibida: solo datos e historial. `?saved=1` muestra «Cita guardada (simulación)».

**Nueva cita.** Cinco pasos como el prototipo.

1. Cliente: la búsqueda filtra a los 12 clientes. Al elegir uno se ve la tarjeta «Seleccionado». «+ Registrar cliente nuevo» → `/clients/new`.
2. Vehículo: chips con los vehículos del cliente elegido. «+ Registrar vehículo» → `/vehicles/new?client={id}`.
3. Motivo.
4. Fecha: los próximos 6 días abiertos desde hoy.
5. Horario: slots con lugares libres; los llenos van deshabilitados con «Sin espacios».

Validación al guardar: «Elige un cliente.», «Elige un vehículo.», «Escribe el motivo de la visita.» y «Elige un horario.». Guardar → `/schedule?date={fecha}&saved=1` con el aviso «Cita guardada (simulación)». `?from={id}` precarga cliente, vehículo y motivo. `?date=` y `?time=` preseleccionan fecha y horario si están en las opciones.

**Panel.** La fecha sale de `formatLong(todayISO())`. «Próximas citas» son las 2 siguientes citas «Programada» desde ahora. «Citas de hoy» cuenta las citas no canceladas del día; su texto de apoyo dice «N vehículos por recibir», contando las «Programada».

## Implementation plan

1. Crear `lib/date.ts` y `lib/format.ts`. Añadir los iconos nuevos a `Icon.tsx`. Crear `StatusTag`, `Alert` y `AccessDenied`, y usar `AccessDenied` en `RoleGate`. Verificar: `npm run build` pasa y el mecánico en `/schedule` sigue viendo la tarjeta denegada.
2. Crear `lib/mock/clients.ts` con los 12 clientes, sus vehículos, los servicios y los helpers. Verificar: `npm run build` pasa.
3. `/clients` con `ClientList`: encabezado, búsqueda, «Cliente encontrado», «Sin resultados» y `?saved=1`. Verificar contra `capturas/03-clientes.png`.
4. `/clients/[id]`: detalle, `notFound()`, WhatsApp, enlaces y avisos `?saved=`. Verificar con Juan Pérez contra el prototipo.
5. `ClientForm` en `/clients/new` y `/clients/[id]/edit`: validación, duplicado y navegación al guardar.
6. `/vehicles/[id]`: detalle, variante del mecánico, historial vacío y activo del menú en `lib/nav.ts`. Verificar contra `capturas/04-vehiculo.png`.
7. `VehicleForm` en `/vehicles/new` y `/vehicles/[id]/edit`, con `AccessDenied` para el mecánico.
8. Crear `lib/mock/schedule.ts` (citas relativas a hoy, horarios y slots). Conectar el panel: fecha, «Próximas citas» y «Citas de hoy». Verificar: el panel muestra la fecha de hoy.
9. `/schedule` con `MonthCalendar` y `DayPanel`, leyendo `?date=` y `?month=`. Verificar contra `capturas/05-agenda.png`.
10. `/schedule/[id]` con `AppointmentActions` y el modal de cancelación.
11. `AppointmentForm` en `/schedule/new`: pasos, validación, `?from=`, `?date=`/`?time=` y navegación al guardar.

Al implementar cada pantalla se usa el skill `/frontend-design` (indicado en `CLAUDE.md`), con el prototipo como referencia que manda.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] No hay errores de consola ni de hidratación al recorrer todas las rutas de este spec.
- [ ] No se agregó ninguna dependencia nueva a `package.json`.
- [ ] `/clients` muestra «12 clientes registrados» y 12 filas.
- [ ] Buscar «maría» deja solo a María López Gutiérrez.
- [ ] Buscar «33 1458» deja solo a Juan Pérez Ramírez y muestra «Cliente encontrado».
- [ ] Buscar «zzz» muestra «Sin resultados para «zzz»» y el botón «Registrar cliente nuevo».
- [ ] Una fila de la lista abre `/clients/{id}` con los datos de ese cliente.
- [ ] `/clients/1` muestra «Juan Pérez Ramírez», «Cliente desde marzo 2024», 2 vehículos, 3 servicios recientes y el saldo «$3,650» en rojo.
- [ ] `/clients/999` muestra la página 404.
- [ ] «Escribir por WhatsApp» en `/clients/1` es un enlace a `https://wa.me/523314582290` con `target="_blank"`.
- [ ] En `/clients/new`, guardar vacío muestra «Faltan datos», «El nombre es obligatorio.» y «Escribe un celular de 10 dígitos.».
- [ ] En `/clients/new`, el celular `33 1458 2290` muestra «¿Es el mismo cliente?» con Juan Pérez Ramírez y 2 vehículos.
- [ ] «Registrar de todos modos» navega a `/clients?saved=1` y muestra «Cliente guardado (simulación)».
- [ ] `/clients/1/edit` abre el formulario con el nombre y el celular de Juan. Guardar no muestra el aviso de duplicado y navega a `/clients/1?saved=client`.
- [ ] `/vehicles/v1` (Versa de Juan) como dueño muestra «Servicio actual» S-1042, «Presupuesto v2 · $4,650», 4 filas de historial con «Total» y «Saldo», y los botones «Editar vehículo» y «Nuevo servicio».
- [ ] `/vehicles/v1` como mecánico no muestra «Editar vehículo», «Nuevo servicio», «Presupuesto», «Total», «Saldo» ni «Ver cliente».
- [ ] Un vehículo sin servicios muestra «Este vehículo aún no tiene servicios».
- [ ] En `/vehicles/*`, el menú marca «Clientes» para dueño y recepcionista, y «Servicios» para el mecánico.
- [ ] El mecánico en `/vehicles/new` y en `/vehicles/v1/edit` ve «Esta sección no está disponible para tu rol».
- [ ] `/vehicles/new?client=1` preselecciona a Juan Pérez Ramírez. Guardar sin placas muestra «Este dato es obligatorio.».
- [ ] Guardar un vehículo válido desde `/vehicles/new?client=1` navega a `/clients/1?saved=vehicle` con «Vehículo guardado (simulación)».
- [ ] Recepcionista en `/clients` y `/schedule` ve las pantallas; el mecánico ve la tarjeta denegada.
- [ ] `/schedule` sin parámetros muestra el mes actual y el panel de hoy con « · Hoy», según la zona `America/Mexico_City`.
- [ ] El calendario empieza en lunes, marca hoy con `today` y los domingos con `off`.
- [ ] Las flechas cambian el mes en `?month=` y el botón atrás del navegador regresa al mes anterior.
- [ ] Tocar un domingo muestra «El taller no abre este día».
- [ ] Tocar un día abierto sin citas muestra «Día sin citas».
- [ ] En el día ancla, el horario de las 10:00 muestra dos citas (Carmen Ruiz y Pedro Gómez) y «Horario sin espacios».
- [ ] La cita cancelada de Jorge Núñez se ve con la clase `cx` y no ocupa lugar.
- [ ] «Disponible» de un horario lleva a `/schedule/new` con esa fecha y ese horario seleccionados.
- [ ] La cita de Pedro Gómez muestra «Registrar recepción», «Reprogramar» y «Cancelar cita».
- [ ] «Cancelar cita» abre el modal. «No, mantener» lo cierra sin cambios. «Sí, cancelar cita» muestra la etiqueta «Cancelada», el aviso «Cita cancelada» y «Agendar de nuevo».
- [ ] Recargar el detalle después de cancelar vuelve a mostrar la cita «Programada».
- [ ] «Reprogramar» abre `/schedule/new?from={id}` con cliente, vehículo y motivo precargados.
- [ ] En `/schedule/new`, guardar vacío muestra «Elige un cliente.», «Elige un vehículo.», «Escribe el motivo de la visita.» y «Elige un horario.».
- [ ] En `/schedule/new`, elegir un cliente muestra solo sus vehículos como chips.
- [ ] Las fechas de «Nueva cita» son los 6 próximos días abiertos y ninguna es domingo.
- [ ] Los horarios llenos están deshabilitados y dicen «Sin espacios».
- [ ] Guardar una cita válida navega a `/schedule?date={fecha}&saved=1` y muestra «Cita guardada (simulación)».
- [ ] `/dashboard` muestra la fecha de hoy, y sus «Próximas citas» coinciden con las citas «Programada» de la agenda.
- [ ] A 390 px de ancho, lista, detalle de cliente, detalle de vehículo, agenda y nueva cita no tienen scroll horizontal.
- [ ] A 1440 px, `/clients`, `/vehicles/v1` y `/schedule` coinciden visualmente con `capturas/03-clientes.png`, `04-vehiculo.png` y `05-agenda.png` (revisión manual lado a lado; las fechas pueden diferir).

## Decisions

- **Sí:** vehículos en `/vehicles/[id]`, no anidados en `/clients`. El mecánico tiene la sección `vehicles` pero no `clients`.
- **Sí:** guardado simulado como el prototipo. Mantiene la regla de SPEC 01: sin persistencia.
- **No:** store en memoria del navegador ni `localStorage`. Más código, y `localStorage` rompe «solo visual».
- **Sí:** un alta navega a la lista (`/clients?saved=1`) o a la agenda del día (`/schedule?date=…&saved=1`), no a un detalle. No existe un id real que mostrar.
- **Sí:** estados alternos derivados de los datos. Los controles «Ver estado» del prototipo no van en la app (`LEEME.md`).
- **No:** parámetro `?demo=`. Es código de demo dentro de la app.
- **No:** estados «Sin clientes» y «Horario ocupado al guardar». No hay forma de llegar a ellos sin persistencia ni concurrencia.
- **Sí:** fecha real en `America/Mexico_City`, calculada en el servidor y pasada como prop a los componentes cliente. Evita desfases de día y errores de hidratación.
- **No:** fecha fija del prototipo (24 nov). Decisión del usuario.
- **No:** fecha del navegador. Obligaría a renderizar la agenda en cliente.
- **Sí:** citas ficticias generadas respecto a hoy, con un «día ancla» que es el primer día abierto. La agenda siempre tiene contenido.
- **Sí:** día y mes en la URL (`?date=`, `?month=`). Se puede compartir y el botón atrás funciona.
- **Sí:** el panel usa la misma fecha y citas que la agenda. Cambio deliberado sobre SPEC 01 para que no se contradigan.
- **Sí:** los 12 clientes tienen detalle real. Los 5 que solo aparecían en la agenda se agregan como clientes para que toda cita apunte a un cliente y un vehículo; la lista dice «12 clientes registrados», no 7.
- **Sí:** búsqueda de clientes en estado local, no en la URL. Igual que el prototipo y sin viajes al servidor.
- **Sí:** «Nueva cita» interactiva sobre los datos ficticios, con slots calculados por capacidad.
- **Sí:** «Reprogramar» y «Agendar de nuevo» precargan la cita con `?from=`.
- **Sí:** «Escribir por WhatsApp» abre `wa.me` real con lada 52. Funciona sin backend; los números son ficticios.
- **Sí:** enlaces a SPEC 03 como rutas reales (`/services/new?…`, `/services/{id}`) que hoy caen en el stub.
- **Sí:** cancelar una cita cambia solo el estado local del detalle. Al recargar vuelve a «Programada».
- **Sí:** validación de vehículo con textos nuevos («Este dato es obligatorio.», «El VIN tiene 17 caracteres.») y de cita («Elige un cliente.», etc.). El prototipo no tiene estado de error para esos formularios.
- **Sí:** extraer `AccessDenied` de `RoleGate`. Las páginas de edición de vehículo la necesitan para el mecánico, que sí tiene la sección `vehicles`.
- **No:** flechas de mes sin efecto, como el prototipo. Con fecha real se pueden recorrer los meses.

## Risks

| Risk | Mitigation |
| --- | --- |
| Con `cacheComponents`, leer la hora actual o `searchParams` fuera de `<Suspense>` falla el build. | Leer fecha, `searchParams` y rol dentro de componentes envueltos en `<Suspense>`, como en SPEC 01. Revisar `node_modules/next/dist/docs/01-app/` (`connection`, `migrating-to-cache-components.md`) antes de escribir `/schedule`. |
| El servidor corre en UTC y el día cambia antes o después que en México. | Todo cálculo de «hoy» pasa por `lib/date.ts` con `TZ`. Ningún `new Date().getDate()` suelto. |
| Hoy es domingo o sábado y las citas del ejemplo no caben. | Día ancla = primer día abierto. Las citas fuera de horario se mueven al último horario del día. |
| Las rutas quedan montadas con `<Activity>`. El formulario o el modal reaparecen con su último estado, o el detalle sigue cancelado al volver. | Cerrar el modal al cambiar de ruta. Aceptar que los formularios conserven lo escrito. Una recarga reinicia el estado cancelado. |
| `/clients/new` y `/schedule/new` chocan con `[id]`. | Los segmentos estáticos tienen prioridad en el App Router. Se verifica en los criterios. |
| Los textos de validación nuevos no vienen del prototipo. | Quedan listados en Decisions para revisarlos antes de aprobar. |

## What is **not** in this spec

- Servicios, recepción del vehículo, detalle del servicio, presupuesto y pagos (SPEC 03).
- Horarios, capacidad y días de atención configurables (SPEC 04).
- Persistencia de clientes, vehículos o citas.
- Estados «Sin clientes» y «Horario ocupado al guardar».
- Borrar clientes o vehículos.
- Agendamiento por parte del cliente final.

Cada uno, si llega, va en su propio spec.
