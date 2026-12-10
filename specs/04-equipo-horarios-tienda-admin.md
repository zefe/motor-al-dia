# SPEC 04 — Equipo, horarios, tienda y administración (MVP visual)

> **Status:** Aprobado
> **Depends on:** SPEC 01, SPEC 02, SPEC 03
> **Date:** 2026-12-09
> **Objective:** Construir las últimas secciones del prototipo (equipo, horarios y capacidad, tienda de escáneres y administración de la plataforma) con cambios simulados que se conservan al navegar hasta recargar.

## Por qué existe este spec

Es el último de los cuatro specs del MVP visual (ver SPEC 01). Cubre cuatro pantallas del prototipo: `Equipo`, `Horarios`, `Tienda` y `Admin` (`.dc.html`).

Este spec cambia dos cosas de specs anteriores:

- Aparece un estado en memoria compartido entre rutas. En SPEC 02 y 03, lo creado no aparecía en las listas. Aquí sí, porque la tienda depende de lo que el administrador publica.
- Se elimina el stub «Pantalla en construcción» de SPEC 01. Todas las secciones del menú existen, y una URL desconocida muestra un 404 propio.

## Scope

**In:**

- Equipo en `/team`: lista, agregar, editar, desactivar, reactivar y reenviar invitación.
- Horarios en `/hours`: días, apertura y cierre, sábado, duración, capacidad, zona horaria, vista previa del día y aviso de citas fuera del horario.
- Tienda en `/store` y `/store/[id]`: catálogo de productos activos, detalle y consulta por WhatsApp. El administrador la ve como «Vista previa».
- Inicio del administrador en `/admin`: KPI calculados y accesos.
- Talleres en `/admin/workshops`: búsqueda, filtros, activar, desactivar y reenviar correo.
- Registrar y editar taller, con la confirmación y la vista previa del correo.
- Productos en `/admin/products`: lista, activar o desactivar, crear y editar con vista previa.
- Estado en memoria para talleres, productos, equipo y horarios. Se pierde al recargar.
- Página 404 en español dentro del menú, que reemplaza al stub.
- Responsive: escritorio (1440 px) y celular (390 px).

**Out of scope (for future specs):**

- Persistencia de cualquier tipo.
- Que los horarios guardados cambien la agenda, el calendario o «Nueva cita».
- Que desactivar un taller o un usuario afecte el acceso, o que el equipo cambie al mecánico asignado de un servicio.
- Correos reales, contraseñas y confirmación de cuentas.
- Carrito, pagos en línea e inventario.
- Subida de imágenes reales, y eliminar u ordenar fotos de un producto.
- Editar la descripción larga y el «Incluye» de un producto.
- Eliminar talleres, productos o usuarios.
- Que el dueño edite su propia cuenta.
- Que el administrador entre a un taller.

## Modelo de datos

No hay datos persistentes. Los datos base viven en `lib/mock/` y los cambios simulados en un contexto de React.

```ts
// lib/mock/team.ts
export type TeamRole = "Dueño" | "Recepcionista" | "Mecánico";
export type TeamStatus = "owner" | "active" | "invited" | "inactive";
export type TeamMember = { id: string; name: string; email: string; role: TeamRole; status: TeamStatus };
export const TEAM: TeamMember[]; // las 5 personas del prototipo, ids "1".."5"
```

```ts
// lib/mock/workshops.ts
export type WorkshopStatus = "active" | "inactive" | "pending";
export type Workshop = {
  id: string;
  name: string;
  city: string;      // "Zapopan, Jal.", puede ir vacía
  since: string;     // «mar 2026»
  owner: string;
  email: string;
  phone: string;     // 10 dígitos, o vacío
  status: WorkshopStatus;
  sentNote: string;  // «Correo enviado hace 2 h», solo si está pendiente
};
export const WORKSHOPS: Workshop[]; // los 6 talleres del prototipo, ids "1".."6"
```

```ts
// lib/mock/products.ts
export type Availability = "Disponible" | "Pocas piezas" | "Agotado";
export type Product = {
  id: string;
  name: string;
  short: string;      // descripción de la tarjeta; es la que edita el formulario
  long: string;       // vacía → el detalle usa `short`
  includes: string;   // vacío → no se muestra «Incluye»
  price: number;      // pesos enteros
  availability: Availability;
  photos: string[];   // nombres: "Frente", "Conector", "Pantalla", "Estuche", "Accesorios"
  active: boolean;
};
export const PRODUCTS: Product[]; // los 5 productos del prototipo, ids "1".."5"
```

```ts
// lib/mock/hours.ts
export type Range = { open: string; close: string }; // "09:00"
export type WorkshopHours = {
  days: boolean[];   // lunes a domingo
  weekday: Range;    // lunes a viernes, y domingo si se activa
  saturday: Range;
  duration: 30 | 60 | 90 | 120;
  capacity: number;  // 1 a 10
  timezone: string;
};
export const BASE_HOURS: WorkshopHours; // L–S, 09:00–18:00, sábado 09:00–14:00, 60 min, CAPACITY, Centro
// slotsOf(range, duration) → string[]
// isOutside(appointment, hours) → boolean
```

```ts
// components/simulation/simulationReducer.ts
export type SimulationState = {
  team: TeamMember[];
  workshops: Workshop[];
  products: Product[];
  hours: WorkshopHours;                      // lo último guardado
  toast: { id: number; text: string } | null;
  nextId: number;                            // ids de lo creado: "n1", "n2"…
};
```

| Producto | Precio | Disponibilidad | Fotos | Activo |
| --- | --- | --- | --- | --- |
| 1 Escáner PX-100 OBD2 | 1,290 | Disponible | 3 | sí |
| 2 Escáner PX-500 Bluetooth | 4,850 | Disponible | 4 | sí |
| 3 Tablet de diagnóstico PX-900 | 18,900 | Pocas piezas | 5 | sí |
| 4 Escáner PX-700 ABS/SRS | 9,400 | Disponible | 2 | sí |
| 5 Lector de códigos PX-50 | 590 | Agotado | 1 | no |

**Reglas**

- El contexto vive en `app/(app)/layout.tsx`. Se conserva al navegar y al cambiar «Ver como». Se pierde al recargar.
- Los KPI y los textos con conteos se calculan desde el estado. Nunca se guardan.
- Las iniciales se calculan del nombre: primera letra de las dos primeras palabras.
- Los correos se comparan sin mayúsculas ni espacios en los extremos.
- `since` de un taller nuevo es el mes actual, calculado con `getToday()`.
- Una cita queda fuera del horario si su día está apagado, si su hora es anterior a la apertura o si es igual o posterior al cierre. La duración no influye.

## Rutas y archivos

| Ruta | Archivo | Acceso | Contenido |
| --- | --- | --- | --- |
| `/team` | `app/(app)/team/page.tsx` | team | Lista y roles |
| `/team/new` | `app/(app)/team/new/page.tsx` | team | Agregar usuario |
| `/team/[id]/edit` | `app/(app)/team/[id]/edit/page.tsx` | team | Editar usuario |
| `/hours` | `app/(app)/hours/page.tsx` | hours | Horarios y capacidad |
| `/store` | `app/(app)/store/page.tsx` | store | Catálogo |
| `/store/[id]` | `app/(app)/store/[id]/page.tsx` | store | Detalle del producto |
| `/admin` | `app/(app)/admin/page.tsx` | admin | Inicio del administrador |
| `/admin/workshops` | `app/(app)/admin/workshops/page.tsx` | admin | Lista de talleres |
| `/admin/workshops/new` | `app/(app)/admin/workshops/new/page.tsx` | admin | Registrar taller y confirmación |
| `/admin/workshops/[id]/edit` | `app/(app)/admin/workshops/[id]/edit/page.tsx` | admin | Editar taller |
| `/admin/products` | `app/(app)/admin/products/page.tsx` | admin | Lista de productos |
| `/admin/products/new` | `app/(app)/admin/products/new/page.tsx` | admin | Nuevo producto |
| `/admin/products/[id]/edit` | `app/(app)/admin/products/[id]/edit/page.tsx` | admin | Editar producto |
| cualquier otra | `app/(app)/[...missing]/page.tsx` | todos | Llama a `notFound()` |

Todas las rutas con sección van dentro de `<Suspense>` y `RoleGate`, como en los specs anteriores.

Un `id` de este spec se busca en el estado del navegador, no en el servidor, porque puede ser de algo creado ahí. Si no existe, se muestra una tarjeta `NotAvailable` con un botón para volver a la lista.

Archivos nuevos:

- `lib/mock/team.ts`, `lib/mock/workshops.ts`, `lib/mock/products.ts` y `lib/mock/hours.ts`.
- `components/simulation/SimulationProvider.tsx` (cliente): contexto, `useSimulation()` y `SimulationToast`.
- `components/simulation/simulationReducer.ts`: acciones y textos de los avisos.
- `components/ui/Toast.tsx`: el aviso que hoy está dentro de `ServiceDetail.tsx`.
- `components/ui/NotAvailable.tsx`: tarjeta vacía con título, texto y botón.
- `components/team/TeamList.tsx` y `TeamForm.tsx`.
- `components/hours/HoursForm.tsx` y `DayPreview.tsx`.
- `components/store/ProductArt.tsx` (dibujo del escáner), `ProductCard.tsx`, `StoreCatalog.tsx` y `ProductDetail.tsx`.
- `components/admin/AdminHome.tsx`, `WorkshopList.tsx`, `WorkshopForm.tsx`, `WorkshopAccessModal.tsx`, `ConfirmationSent.tsx`, `ProductList.tsx` y `ProductForm.tsx`.
- `app/(app)/[...missing]/page.tsx` y `app/(app)/not-found.tsx`.

Archivos modificados:

- `app/(app)/layout.tsx`: envuelve el contenido con `SimulationProvider`.
- `components/services/ServiceDetail.tsx`: usa `components/ui/Toast.tsx`.
- `lib/date.ts`: `formatMonthShort("2026-12-09")` → «dic 2026».
- `lib/format.ts`: `isEmail(text)` e `initialsOf(name)`.
- `CLAUDE.md`: estado de los specs, estado compartido y fin del stub.
- `app/globals.css`: solo si falta alguna clase. Las de tienda, horarios, KPI y línea de tiempo ya existen.

Archivos eliminados: `app/(app)/[...pending]/page.tsx` y `components/shell/ComingSoon.tsx`.

## Comportamiento por pantalla

Los bloques punteados del prototipo («Ver mensaje», «Pantalla») no van en la app. Los avisos usan `.toast` y se quitan solos, como en SPEC 03.

**Equipo: lista.** Encabezado, filas y la tarjeta «Qué puede hacer cada rol», con los textos del prototipo. «Agregar usuario» → `/team/new`.

- Etiquetas: «Activo» (verde), «Invitación enviada» (ámbar) e «Inactivo» (gris).
- El dueño no tiene acciones. Dice «La administra Motor al Día».
- Activo: «Editar» y «Desactivar».
- Invitado: «Editar», «Reenviar» y «Desactivar».
- Inactivo: «Editar» y «Reactivar».
- «Desactivar» abre el modal «¿Desactivar a {nombre}?». Confirmar cambia la etiqueta y avisa «Simulación: usuario desactivado.».
- «Reactivar» no pide confirmación. Deja al usuario «Activo» y avisa «Simulación: {nombre} reactivado.».
- «Reenviar» avisa «Simulación: se reenvió la invitación a {correo}. No se envió ningún correo.».

**Equipo: formulario.** Nombre, correo y rol («Recepcionista» / «Mecánico»). El rol inicial es «Mecánico».

- Al agregar no hay campo «Estado». Se muestra «Le enviaremos un correo para que cree su contraseña (en el prototipo no se envía nada).».
- «Enviar invitación» agrega al usuario al final como «Invitación enviada», vuelve a `/team` y avisa «Simulación: invitación preparada. No se envió ningún correo.».
- Al editar aparece «Estado» («Activo» / «Inactivo»). Un invitado aparece en «Activo» y, si no se cambia, sigue invitado.
- «Guardar cambios» vuelve a `/team` y avisa «Simulación: cambios guardados.».
- Errores: «Escribe el nombre.», «Escribe el correo.», «Escribe un correo válido.» y «Este correo ya es de {nombre}.».
- `/team/1/edit` (el dueño) y un id desconocido muestran «No puedes editar este usuario» con «Volver al equipo».

**Horarios.** Dos columnas: formulario y «Así se verá un día normal».

- Apertura y cierre van de 06:00 a 22:00, cada hora.
- Sábado dice «Horario especial: 09:00 a 14:00» y «Cambiar». Ese botón muestra dos selects y pasa a decir «Listo». Con el sábado apagado dice «Cerrado» y no hay botón.
- La vista previa usa el horario de lunes a viernes. Su texto es «{n} horarios × {capacidad} = {total} vehículos al día como máximo».
- Cada horario muestra «1 lugar» o «{n} lugares».
- Con un error, la vista previa dice «Vista previa no disponible» y «Corrige los datos marcados para ver la vista previa.», y el botón de guardar se deshabilita.
- Errores: «Elige al menos un día de atención.», «La hora de cierre debe ser después de la apertura.», «En este horario no cabe ninguna cita.» y «Escribe un número entre 1 y 10.». La capacidad solo acepta enteros.
- El horario del sábado se valida solo si el sábado está activo. Si tiene un error, sus selects se muestran abiertos.
- El aviso «Hay citas que quedan fuera del nuevo horario» lista las citas «Programada» de hoy en adelante que cumplen la regla del modelo de datos. Cada una muestra «{Mié 9 dic} · {hora} · {cliente}» y el vehículo, y abre `/schedule/{id}`.
- Con citas en conflicto, el botón dice «Guardar y revisar citas». Sin ellas dice «Guardar horarios».
- Guardar se queda en la página y avisa «Simulación: horarios guardados. No se modificó la agenda real.». El aviso de citas sigue visible.
- «Descartar cambios» regresa a lo último guardado.

**Tienda: catálogo.** Muestra solo los productos activos, en el orden del estado. «Ver producto» → `/store/{id}`.

- El administrador ve arriba el aviso «Vista previa: Así ven la tienda los talleres. Solo aparecen los productos activos.».
- Sin productos activos: «No hay productos por ahora».

**Tienda: detalle.** Como el prototipo, con miga «Tienda › {producto}».

- Las miniaturas muestran las primeras 4 fotos del producto. Elegir una la marca con borde naranja y pone su nombre en la imagen grande. Sin fotos, no hay miniaturas.
- «Consultar por WhatsApp» muestra la burbuja con el mensaje. Como dueño también abre `https://wa.me/?text={mensaje}` en otra pestaña. Como administrador no abre nada.
- Mensaje: «Hola, soy Ricardo de Taller Mecánico El Pistón. Me interesa este producto: {nombre} ({precio}). ¿Lo tienen disponible?».
- Texto de apoyo: «Abre WhatsApp con un mensaje para el equipo de Motor al Día; tú eliges el contacto. La compra se acuerda directamente con ellos.». El administrador ve «Es una vista previa: no se abre WhatsApp.».
- Un producto inactivo o desconocido muestra «Este producto ya no está disponible» con «Volver a la tienda».

**Administrador: inicio.** Cuatro KPI y dos tarjetas, con los textos del prototipo.

- Los KPI de talleres llevan a `/admin/workshops` y el de productos a `/admin/products`.
- «Registrar taller», «Ver talleres», «Nuevo producto» y «Ver productos» abren sus rutas.

**Talleres: lista.** Resumen «6 registrados · 4 activos · 1 inactivo · 1 pendiente de confirmar», con singular y plural correctos.

- La búsqueda compara nombre, ciudad y dueño, sin distinguir mayúsculas ni acentos.
- Filtros: «Todos», «Activos», «Inactivos» y «Pendientes». Se combinan con la búsqueda.
- Sin filas: «Sin resultados» y «Prueba con otro nombre o quita el filtro.».
- Activo: «Editar» y «Desactivar». Inactivo: «Editar» y «Activar». Pendiente: «Editar» y «Reenviar correo», con su nota de envío.
- «Reenviar correo» cambia la nota a «Correo reenviado ahora» y avisa «Simulación: se reenvió el correo de confirmación a {correo}.».
- «Desactivar» y «Activar» abren un modal con el dueño, la explicación y «Avisar al dueño por correo» (marcado). «Desactivar» suma «Motivo», opcional, que no se guarda.
- Confirmar cambia la etiqueta y avisa «Simulación: {taller} desactivado.» o «… activado.». Con la casilla marcada agrega «Se avisaría al dueño por correo.».

**Talleres: formulario.** Nombre del taller, dueño, correo, teléfono, ubicación y estado de solo lectura.

- Errores: aviso «Revisa los datos», y por campo «Escribe el nombre del taller.», «Escribe el nombre del dueño.», «Escribe el correo del dueño.», «Escribe un correo válido.» y «Este correo ya es del dueño de {taller}.».
- Teléfono y ubicación son opcionales. Un teléfono incompleto muestra «Escribe un teléfono de 10 dígitos.». Sin ubicación, la lista solo muestra «desde dic 2026».
- «Registrar y enviar correo» agrega el taller al principio como «Pendiente de confirmación», con la nota «Correo enviado ahora».
- Después, en la misma ruta, se muestra «Correo de confirmación enviado»: aviso, línea de tiempo y vista previa del correo. «Ver talleres» → lista. «Registrar otro» vacía el formulario.
- Salir de `/admin/workshops/new` y volver muestra el formulario vacío.
- Al editar, cambiar el correo por otro válido muestra el aviso «Cambiaste el correo del dueño» del prototipo. No impide guardar.
- «Guardar cambios» vuelve a la lista y avisa «Simulación: cambios guardados.».
- Un id desconocido muestra «No encontramos este taller» con «Volver a talleres».

**Productos: lista.** «{n} activos · los inactivos no se muestran a los talleres». «Vista previa de la tienda» → `/store`. «Nuevo producto» → `/admin/products/new`.

- La casilla cambia entre «Activo» e «Inactivo», y avisa «Simulación: {producto} activado.» o «… desactivado.».
- «Editar» abre los datos de ese producto.

**Productos: formulario.** Nombre, descripción, precio, disponibilidad, fotografías y «Producto activo (visible en la tienda)». Un producto nuevo empieza vacío, «Disponible», activo y sin fotos.

- La tarjeta «Vista previa en la tienda» cambia mientras se escribe. Sin datos muestra «Nombre del producto» y «$0».
- Desactivado, muestra «Producto inactivo: Los talleres no lo verán hasta que lo actives.».
- «Agregar» suma una foto simulada, «Foto nueva». No abre el selector de archivos. La primera foto dice «Principal».
- Errores: «Escribe el nombre del producto.», «Escribe una descripción.» y «Escribe un precio válido.». El precio acepta pesos enteros mayores que 0, con o sin comas y «$».
- «Guardar producto» vuelve a la lista y avisa «Simulación: producto guardado. No se publicó nada.». Uno nuevo queda al final.
- Un id desconocido muestra «No encontramos este producto» con «Volver a productos».

**404.** Dentro del menú: «No encontramos esta página», «Revisa la dirección o vuelve al inicio.» e «Ir al inicio», que lleva al inicio del rol. También la usan los ids desconocidos de SPEC 02 y 03.

## Implementation plan

1. Crear los datos base en `lib/mock/` (equipo, talleres, productos y horarios) y los helpers de `lib/date.ts` y `lib/format.ts`. Todavía nadie los usa. Verificar: `npm run build` pasa.
2. Extraer `components/ui/Toast.tsx` de `ServiceDetail`. Verificar: cambiar el estado de un servicio sigue mostrando el aviso.
3. Crear `simulationReducer` y `SimulationProvider`, y ponerlo en el layout de `(app)`. Verificar: las rutas de SPEC 01 a 03 cargan sin errores en `next dev`.
4. `/team` con `TeamList`: lista, desactivar, reactivar y reenviar. Verificar contra `capturas/13-equipo.png`.
5. `/team/new` y `/team/[id]/edit` con `TeamForm` y `NotAvailable`.
6. `/hours` con `HoursForm` y `DayPreview`: campos, validación, sábado, guardar y descartar. Verificar contra `capturas/14-horarios.png`.
7. Aviso de citas fuera del horario en `/hours`, con las citas de `lib/mock/schedule.ts`.
8. `/store` con `StoreCatalog`, `ProductCard` y la vista previa del administrador. Verificar contra `capturas/15-tienda.png`.
9. `/store/[id]` con `ProductDetail` y la consulta por WhatsApp.
10. `/admin` con `AdminHome` y sus KPI.
11. `/admin/workshops` con `WorkshopList` y `WorkshopAccessModal`. Verificar contra `capturas/16-admin.png`.
12. `/admin/workshops/new` y `/admin/workshops/[id]/edit` con `WorkshopForm` y `ConfirmationSent`.
13. `/admin/products` con `ProductList`. Verificar: desactivar un producto lo quita de `/store`.
14. `/admin/products/new` y `/admin/products/[id]/edit` con `ProductForm`.
15. Reemplazar el stub por `[...missing]` y `not-found.tsx`, borrar `ComingSoon` y actualizar `CLAUDE.md`.

Al implementar cada pantalla se usa el skill `/frontend-design` (indicado en `CLAUDE.md`), con el prototipo como referencia que manda.

## Acceptance criteria

**Generales**

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] En `next dev`, recorrer todas las rutas de este spec no deja errores en la consola ni en `.next/dev/logs/next-development.log`.
- [ ] No se agregó ninguna dependencia nueva a `package.json`.
- [ ] A 390 px de ancho, ninguna ruta de este spec tiene scroll horizontal de página.
- [ ] A 1440 px, las pantallas coinciden con `capturas/13` a `16` (revisión manual lado a lado; la tienda muestra 4 productos en vez de 5).
- [ ] Recargar la página descarta todos los cambios simulados.

**Acceso**

- [ ] Recepcionista y mecánico ven «Esta sección no está disponible para tu rol» en `/team`, `/hours`, `/store` y `/admin`.
- [ ] El dueño ve ese mismo mensaje en `/admin`, `/admin/workshops` y `/admin/products`.
- [ ] El administrador lo ve en `/team` y `/hours`.

**Equipo**

- [ ] `/team` muestra 5 personas, y Ricardo Flores no tiene botones.
- [ ] Desactivar a Paola Medina pide confirmación, y después muestra «Inactivo» y «Reactivar».
- [ ] Andrea Solís tiene «Reenviar», y al usarlo aparece un aviso con su correo.
- [ ] Enviar una invitación válida vuelve a `/team` con 6 personas, la última en «Invitación enviada».
- [ ] Usar `PAOLA.MEDINA@elpiston.mx` para un usuario nuevo muestra «Este correo ya es de Paola Medina.».
- [ ] `/team/new` no muestra el campo «Estado». `/team/2/edit` sí.
- [ ] `/team/1/edit` muestra «No puedes editar este usuario».

**Horarios**

- [ ] `/hours` muestra «9 horarios × 2 = 18 vehículos al día como máximo».
- [ ] Con duración de 2 horas muestra 4 horarios.
- [ ] Apertura 18:00 y cierre 09:00 muestra el error y deshabilita el botón de guardar.
- [ ] Capacidad 0, 11 y 2.5 muestran «Escribe un número entre 1 y 10.».
- [ ] Sin ningún día activo muestra «Elige al menos un día de atención.».
- [ ] Un miércoles, el cierre a las 16:00 lista solo la cita de Sofía Vargas (Chevrolet Spark), que abre `/schedule/a6`.
- [ ] Apagar el día de las citas de hoy lista todas las «Programada» de ese día.
- [ ] «Cambiar» en sábado permite poner 10:00 a 13:00, y el texto lo refleja.
- [ ] Guardar, ir a `/clients` y volver conserva los horarios. `/schedule` no cambia.
- [ ] «Descartar cambios» regresa a lo último guardado.

**Tienda**

- [ ] `/store` como dueño muestra 4 productos, sin el PX-50 ni el aviso «Vista previa».
- [ ] `/store` como administrador muestra el aviso «Vista previa».
- [ ] `/store/2` muestra 4 miniaturas, y elegir «Pantalla» la marca y cambia el nombre en la imagen grande.
- [ ] Como dueño, «Consultar por WhatsApp» abre `https://wa.me/?text=…` en otra pestaña con el nombre y el precio.
- [ ] Como administrador, muestra el mensaje y no abre ninguna pestaña.
- [ ] `/store/5` y `/store/999` muestran «Este producto ya no está disponible».

**Administración: talleres**

- [ ] `/admin` muestra 6 talleres registrados, 4 activos, 1 pendiente y 4 productos activos.
- [ ] Buscar «oscar» deja «Taller Hermanos Vega». El filtro «Pendientes» deja «Refacciones y Servicio Gómez».
- [ ] Desactivar «Taller Hermanos Vega» baja a 3 los talleres activos en `/admin`.
- [ ] «Reenviar correo» cambia la nota a «Correo reenviado ahora».
- [ ] Registrar sin datos muestra «Revisa los datos» y los 3 errores obligatorios.
- [ ] Registrar con `ricardo@elpiston.mx` muestra «Este correo ya es del dueño de Taller Mecánico El Pistón.».
- [ ] Registrar un taller válido muestra la vista previa del correo con su nombre, dueño y correo.
- [ ] Después, la lista muestra 7 talleres con el nuevo al principio, «desde» el mes actual.
- [ ] Cambiar el correo en `/admin/workshops/1/edit` muestra «Cambiaste el correo del dueño».
- [ ] Salir de la confirmación y volver a `/admin/workshops/new` muestra el formulario vacío.

**Administración: productos**

- [ ] Activar el PX-50, cambiar «Ver como» a dueño y abrir `/store` desde el menú muestra 5 productos.
- [ ] `/admin/products/3/edit` carga la Tablet PX-900 con 18,900 y 5 fotos.
- [ ] Cambiar nombre y precio actualiza la vista previa mientras se escribe.
- [ ] Precio vacío, 0 o «abc» muestra «Escribe un precio válido.».
- [ ] Un producto nuevo activo aparece en `/admin/products` y en `/store`, y su detalle abre.
- [ ] «Agregar» suma una foto sin abrir el selector de archivos.

**404**

- [ ] `/no-existe` y `/services/999` muestran «No encontramos esta página» con el menú visible.
- [ ] «Ir al inicio» lleva a `/admin` como administrador y a `/dashboard` con los demás roles.
- [ ] «Pantalla en construcción» ya no existe en el código.

## Decisions

- **Sí:** un solo spec, como se planeó en SPEC 01. Las pantallas son simples, y la tienda y la administración comparten los productos.
- **Sí:** estado en memoria compartido entre rutas, en un contexto del layout de `(app)`. El recorrido administrador → tienda es coherente, como en el prototipo.
- **No:** el aviso `?saved=1` sin reflejar el cambio, como en SPEC 02 y 03. Un producto desactivado seguiría en la tienda.
- **No:** `sessionStorage`. Rompe «sin persistencia».
- **Sí:** buscar los ids en el navegador. El servidor no conoce lo creado en memoria.
- **No:** aplicar los horarios guardados a la agenda. Se calcula en el servidor, y cambiarlo reabre SPEC 02.
- **Sí:** el aviso de citas usa las citas reales de la agenda. Las dos citas fijas del prototipo no coinciden con los datos de SPEC 02.
- **Sí:** la duración no cuenta para detectar conflictos. Una cita ya aceptada se conserva si empieza dentro del horario.
- **Sí:** el sábado se edita en la misma tarjeta. En el prototipo «Cambiar» no hace nada.
- **Sí:** el PX-50 no aparece en la tienda. El prototipo lo muestra ahí y a la vez lo marca «Inactivo» en la administración.
- **Sí:** `wa.me` sin número. El prototipo no da uno de Motor al Día, y uno inventado podría ser de una persona real.
- **Sí:** el administrador ve el mensaje pero no abre WhatsApp. El texto va firmado por un taller.
- **Sí:** el mensaje dice «Me interesa este producto: …». El original («Me interesa el …») falla con «Tablet».
- **Sí:** crear y editar productos por separado. El prototipo siempre abre el PX-500.
- **Sí:** el formulario edita solo la descripción corta, como el prototipo. La larga y el «Incluye» quedan como están.
- **Sí:** sin «Estado» al agregar un usuario. Una persona nueva siempre queda invitada.
- **Sí:** «Reenviar» para usuarios invitados. El prototipo solo lo tiene para talleres.
- **Sí:** reactivar deja al usuario «Activo» aunque nunca aceptara la invitación, como el prototipo.
- **Sí:** 404 propio dentro del menú. El de Next está en inglés y sin menú.
- **Sí:** mantener un catch-all que llama a `notFound()`. Sin él, una URL desconocida usa el 404 de la raíz, fuera del menú.
- **Sí:** textos nuevos de validación y estados vacíos, listados en «Comportamiento por pantalla». El prototipo no los tiene.

## Risks

| Risk | Mitigation |
| --- | --- |
| Las rutas quedan montadas con `<Activity>`. Al volver a un formulario reaparecen los datos anteriores o la confirmación de registro. | Reiniciar el formulario al salir de la ruta. Revisar `node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md` antes del paso 5. |
| El proveedor se vuelve a montar al cambiar de rol y se pierde el estado. | El cambio de rol usa `redirect` dentro del mismo layout. Comprobarlo en el paso 3, antes de construir pantallas. |
| Ir a `/login` sale del layout de `(app)` y puede reiniciar el estado. | Se acepta. Solo se garantiza dentro de la app. |
| El aviso de un formulario debe verse en la lista a la que se navega. | El aviso vive en el contexto y cada pantalla del spec muestra `SimulationToast`. |
| Con `cacheComponents`, leer la fecha, `params` o la cookie fuera de `<Suspense>` falla, a veces solo en `next dev`. | Leer todo dentro de `<Suspense>`, con `getToday()` para la fecha. Verificar en `next dev`. |
| El catch-all también captura rutas públicas mal escritas, como `/v/a/b`, y muestra el menú. | Aceptado en el MVP. `/v/[token]` con un token desconocido conserva su propia pantalla. |
| La regla de citas en conflicto cambia según el día de la prueba. | Los criterios indican el día. En sábado, la cita de las 16:00 pasa a las 13:00. |

## What is **not** in this spec

- Persistencia de equipo, talleres, productos u horarios.
- Horarios guardados que cambien la agenda.
- Efectos reales de desactivar un taller o un usuario.
- Correos, contraseñas y confirmación de cuentas reales.
- Carrito, pagos en línea e inventario.
- Subida de imágenes, y eliminar u ordenar fotos.
- Editar la descripción larga o el «Incluye» de un producto.
- Eliminar talleres, productos o usuarios.

Cada uno, si llega, va en su propio spec.
