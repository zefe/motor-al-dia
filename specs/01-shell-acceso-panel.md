# SPEC 01 — Shell de la app, acceso y panel de inicio (MVP visual)

> **Status:** Implementado
> **Depends on:** —
> **Date:** 2026-12-07
> **Objective:** Construir en Next.js la pantalla de acceso, el shell con navegación por rol (escritorio y celular) y el panel de inicio, fieles al prototipo de `references/templates/`, solo en su parte visual.

## Por qué existe este spec

El MVP visual cubre todas las pantallas del prototipo y se divide en cuatro specs:

- **SPEC 01 (este):** shell, acceso, navegación por rol y panel de inicio.
- **SPEC 02:** clientes, vehículos y agenda.
- **SPEC 03:** servicios y detalle del servicio (diagnóstico, presupuesto, pagos, comunicación por WhatsApp) y vista del cliente.
- **SPEC 04:** equipo, horarios y capacidad, tienda de escáneres y administración de la plataforma.

Este spec va primero porque todas las demás pantallas viven dentro del shell y dependen del rol activo.

## Scope

**In:**

- Barra de prototipo («Prototipo · datos ficticios…») con selector «Ver como», visible siempre, en todas las rutas, incluida `/login`.
- Rol simulado guardado en la cookie `mad-role`, cambiado por el selector.
- Pantalla de acceso en `/login` (`Acceso.dc.html`): iniciar sesión, recuperar contraseña y «Revisa tu correo», con validación en cliente.
- `/` redirige a `/login`.
- Shell (`Main.dc.html`): menú lateral en escritorio, barra superior, barra inferior en celular y hoja «Más».
- Menú filtrado por rol según `Main.dc.html` y `Navegacion.dc.html`; elemento activo resaltado por la ruta actual.
- Cerrar sesión lleva a `/login`.
- Tarjeta «Esta sección no está disponible para tu rol» cuando el rol activo abre una ruta no permitida.
- Panel de inicio en `/dashboard` (`Panel.dc.html`) con sus variantes por rol (dueño, recepcionista, mecánico).
- Página stub «Pantalla en construcción» para toda ruta del shell que aún no existe (destinos del menú y de los botones del panel).
- Componente `Icon` con los paths SVG del prototipo y componente `Logo` (marca y logotipo completo).
- Estado de UI local: mostrar/ocultar contraseña, errores de formulario, spinner de «Entrando…», apertura de la hoja «Más».
- Datos ficticios tipados en `lib/mock/`.
- Responsive: escritorio (1440 px) y celular (390 px).

**Out of scope (for future specs):**

- Pantallas de clientes, vehículos y agenda (SPEC 02).
- Servicios, detalle del servicio, diagnóstico, presupuesto, pagos, WhatsApp y vista del cliente (SPEC 03).
- Equipo, horarios, tienda y administración (SPEC 04); en este spec `/admin` es un stub.
- Páginas meta del prototipo: `Componentes`, `Flujo`, `Navegacion` y `Movil` (son documentación del diseño).
- Autenticación real, sesiones, backend, base de datos y envío de correos.
- Persistencia de datos entre recargas (salvo la cookie del rol).
- Tema claro.

## Modelo de datos

No hay datos persistentes. Solo el rol simulado (cookie) y datos ficticios en memoria.

```ts
// lib/roles.ts
export type Role = "owner" | "receptionist" | "mechanic" | "admin";

export type Section =
  | "dashboard" | "clients" | "vehicles" | "schedule" | "services"
  | "store" | "team" | "hours" | "admin";

// Mapa de acceso (copiado de allowed() en Main.dc.html)
export const ACCESS: Record<Role, Section[]> = {
  admin: ["admin", "store"],
  owner: ["dashboard", "clients", "vehicles", "schedule", "services", "hours", "team", "store"],
  receptionist: ["dashboard", "clients", "vehicles", "schedule", "services"],
  mechanic: ["dashboard", "services", "vehicles"],
};

export const USERS: Record<Role, { name: string; roleLabel: string; initials: string }>;
// owner → Ricardo Flores · Dueño · RF
// receptionist → Paola Medina · Recepcionista · PM
// mechanic → José Luis Ramos · Mecánico · JR
// admin → Equipo Motor al Día · Administrador · MD
```

```ts
// lib/nav.ts
export type NavItem = {
  section: Section; href: string; label: string; shortLabel?: string;
  icon: IconName; group?: "mi-taller";
};
// Taller: Inicio /dashboard, Clientes /clients, Agenda /schedule, Servicios /services,
//         Tienda de escáneres /store, [Mi taller] Equipo /team, Horarios y capacidad /hours
// Admin:  Inicio /admin, Talleres /admin/workshops, Productos /admin/products, Vista de la tienda /store
export const TITLES: Record<Section, string>; // «Inicio», «Clientes», «Agenda y citas»…
```

```ts
// lib/mock/dashboard.ts
export type ServiceStatus =
  | "Recibido" | "En diagnóstico" | "Esperando autorización" | "Autorizado"
  | "En reparación" | "Listo para entrega" | "Entregado" | "No autorizado" | "Cancelado";
export type RecentService = { id: string; car: string; client: string; plate: string; status: ServiceStatus };
export type Appointment = { time: string; client: string; car: string; reason: string; day: string };
export type Kpi = { label: string; value: string; hint: string; href: string; ownerOnly: boolean };
```

Convenciones:

- Cookie: nombre `mad-role`, valores `Role`, valor por defecto `owner` si falta o es inválida.
- Rutas, identificadores y nombres de archivo en inglés; todo texto visible en español, copiado del prototipo.
- Inicio por rol: `admin` → `/admin`; los demás → `/dashboard`.

## Rutas y archivos

| Ruta | Archivo | Contenido |
| --- | --- | --- |
| `/` | `app/page.tsx` | `redirect("/login")` (reemplaza la página temporal actual) |
| `/login` | `app/login/page.tsx` | Acceso, fuera del shell |
| `/dashboard` | `app/(app)/dashboard/page.tsx` | Panel de inicio |
| cualquier otra bajo el shell | `app/(app)/[...pending]/page.tsx` | Stub «Pantalla en construcción» con control de rol por el primer segmento |

Otros archivos nuevos:

- `app/(app)/layout.tsx` — shell: menú lateral, barra superior, contenido, barra inferior.
- `app/actions/role.ts` — server action `setRole(role, goHome)`: escribe la cookie y, si `goHome`, redirige al inicio del rol.
- `lib/session.ts` — `getRole()`: lee la cookie con `cookies()`.
- `lib/roles.ts`, `lib/nav.ts`, `lib/mock/dashboard.ts`.
- `components/ui/Icon.tsx` — `<Icon name="home" size={20} />` con los paths de `Main.dc.html`.
- `components/brand/Logo.tsx` — `LogoMark` (velocímetro) y `LogoFull` (marca + «Motor al Día» en Poppins cursiva 700).
- `components/shell/ProtoBar.tsx` (cliente) — barra de prototipo y selector «Ver como».
- `components/shell/Sidebar.tsx` (cliente, `usePathname` para el activo).
- `components/shell/TopBar.tsx` (cliente, título por ruta).
- `components/shell/BottomNav.tsx` (cliente) — 4 accesos + «Más» y la hoja con todas las secciones y «Cerrar sesión».
- `components/shell/RoleGate.tsx` — si el rol no tiene la sección, muestra la tarjeta de acceso denegado.
- `components/shell/ComingSoon.tsx` — tarjeta `.empty` «Pantalla en construcción».
- `components/auth/LoginCard.tsx` (cliente) — vistas login / recuperar / enviado.
- `components/dashboard/*` — piezas del panel si el archivo de la página supera ~150 líneas.

Archivos modificados: `app/layout.tsx` (monta `ProtoBar`), `app/page.tsx`, `app/globals.css` (clases nuevas en `@layer components` para acceso y panel).

## Implementation plan

1. Crear `lib/roles.ts`, `lib/nav.ts`, `lib/session.ts` y `app/actions/role.ts`. Verificar: `npm run build` pasa.
2. Crear `components/ui/Icon.tsx` y `components/brand/Logo.tsx` con los SVG del prototipo. Verificar: renderizarlos en `app/page.tsx` temporal.
3. Montar `ProtoBar` en `app/layout.tsx`; reemplazar `app/page.tsx` por el redirect a `/login`; crear `/login` con solo el logo. Verificar: `/` lleva a `/login`; cambiar el selector cambia la cookie sin salir de `/login`.
4. Implementar `LoginCard` (login, recuperar, enviado, errores, mostrar contraseña, spinner 700 ms) y el panel izquierdo de marca; clases nuevas en `globals.css`. Verificar contra `capturas/01-acceso.png`.
5. Crear `app/(app)/layout.tsx` con `Sidebar` y `TopBar`, y `/dashboard` con solo el encabezado. Login válido navega a `/dashboard` (o `/admin`). Verificar: menú cambia por rol; activo correcto; cerrar sesión va a `/login`.
6. Añadir `BottomNav` con la hoja «Más» (primeros 3 o 4 accesos según cantidad, igual que el prototipo). Verificar a 390 px contra `capturas/17-celular.png`.
7. Crear `ComingSoon`, `RoleGate` y `app/(app)/[...pending]/page.tsx`. Envolver `/dashboard` en `RoleGate`. Verificar: mecánico en `/schedule` ve la tarjeta denegada; dueño en `/clients` ve el stub; admin en `/dashboard` ve la tarjeta denegada.
8. Crear `lib/mock/dashboard.ts`; implementar en el panel saludo, fecha, acciones (Nuevo servicio → `/services/new`, Nueva cita → `/schedule/new`, Nuevo cliente → `/clients/new`) y los KPI (Citas de hoy, En proceso, Listos para entrega, Saldo pendiente).
9. Implementar «Servicios recientes» (Ver detalle → `/services/{id}`, Ver todos → `/services`), «Próximas citas» y «Para hoy», con las variantes por rol: el mecánico ve el aviso «Vista de mecánico», sin acciones, sin «Citas de hoy», sin «Saldo pendiente» y sin «Próximas citas». Verificar contra `capturas/02-inicio.png`.

Al implementar cada pantalla se usa el skill `/frontend-design` (indicado en `CLAUDE.md`), con el prototipo como referencia que manda.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] No hay errores en la consola del navegador al recorrer `/login` y `/dashboard`.
- [ ] Abrir `/` redirige a `/login`.
- [ ] La barra de prototipo con «Ver como» aparece en `/login`, `/dashboard` y en las páginas stub.
- [ ] Cambiar «Ver como» en `/login` actualiza la cookie `mad-role` y se queda en `/login`.
- [ ] Cambiar «Ver como» dentro del shell lleva al inicio del rol elegido (`/admin` para administrador, `/dashboard` para los demás).
- [ ] Recargar la página conserva el rol elegido.
- [ ] En `/login`, enviar con el correo vacío muestra «Escribe tu correo electrónico.».
- [ ] En `/login`, enviar `abc` como correo muestra «Escribe un correo válido, por ejemplo tu@correo.com.».
- [ ] En `/login`, enviar con contraseña vacía muestra «Escribe tu contraseña.».
- [ ] El botón del ojo alterna la contraseña entre visible y oculta, y su `aria-label` cambia entre «Mostrar contraseña» y «Ocultar contraseña».
- [ ] Con datos válidos, el botón muestra «Entrando…» con spinner y luego navega al inicio del rol.
- [ ] «Olvidé mi contraseña» muestra «Recuperar contraseña»; enviar un correo válido muestra «Revisa tu correo» con ese correo en el texto.
- [ ] «Volver a iniciar sesión» regresa al formulario de login.
- [ ] Dueño ve en el menú: Inicio, Clientes, Agenda, Servicios, Tienda de escáneres, Mi taller › Equipo, Horarios y capacidad.
- [ ] Recepcionista ve: Inicio, Clientes, Agenda, Servicios.
- [ ] Mecánico ve: Inicio, Servicios.
- [ ] Administrador ve: Inicio, Talleres, Productos, Vista de la tienda.
- [ ] El elemento del menú de la ruta actual tiene la clase `on`.
- [ ] El pie del menú muestra iniciales, nombre y rol del usuario simulado; su botón «Cerrar sesión» lleva a `/login`.
- [ ] A 390 px de ancho el menú lateral no se ve y aparece la barra inferior con «Más».
- [ ] «Más» abre la hoja con todas las secciones del rol y «Cerrar sesión»; tocar fuera de la hoja la cierra.
- [ ] Mecánico en `/schedule` ve «Esta sección no está disponible para tu rol» con el botón «Ir al inicio».
- [ ] Dueño en `/clients`, `/team` y `/services/1` ve el stub «Pantalla en construcción» dentro del shell.
- [ ] `/dashboard` del dueño muestra «Buenos días, Ricardo», las tres acciones, los cuatro KPI, cuatro servicios recientes, dos próximas citas y «Para hoy».
- [ ] `/dashboard` del mecánico muestra «Buenos días, José Luis», el aviso «Vista de mecánico», dos KPI y no muestra acciones ni «Próximas citas».
- [ ] «Ver detalle» de un servicio reciente navega a `/services/{id}`.
- [ ] A 1440 px, `/login` y `/dashboard` coinciden visualmente con `capturas/01-acceso.png` y `capturas/02-inicio.png` (revisión manual lado a lado).
- [ ] No se agregó ninguna dependencia nueva a `package.json`.

## Decisions

- **Sí:** dividir el MVP visual en cuatro specs. Diecisiete pantallas en un solo spec no son verificables.
- **Sí:** rutas reales del App Router. URLs compartibles y el botón atrás del navegador funciona.
- **No:** una sola página con estado como el prototipo. Sin URLs y difícil de extender.
- **Sí:** slugs de ruta en inglés (`/login`, `/dashboard`, `/clients`…). Decisión del usuario; el texto visible sigue en español.
- **Sí:** route group `app/(app)/` para el shell y `/login` fuera de él. El grupo no cambia la URL.
- **Sí:** rol simulado en la cookie `mad-role` con selector «Ver como» siempre visible. El MVP debe poder mostrarse con cualquier rol.
- **No:** elegir rol en el login ni fijar solo el rol dueño. Esconde la navegación por rol.
- **Sí:** tarjeta de acceso denegado dentro del shell, como el prototipo. No redirigir en silencio.
- **Sí:** interactividad de UI local sin persistencia. «Solo la parte visual» excluye guardar datos.
- **Sí:** login simulado con validación en cliente y spinner de 700 ms, igual que el prototipo.
- **Sí:** un catch-all `app/(app)/[...pending]/page.tsx` como stub. Un solo archivo cubre todos los destinos aún no construidos; las rutas concretas de specs futuros tienen prioridad sobre él.
- **No:** una página stub por ruta. Más archivos que borrar después.
- **No:** dejar 404 o quitar entradas del menú. No permitiría verificar la navegación por rol.
- **Sí:** clases de `app/globals.css` más utilidades de Tailwind; clases nuevas en `@layer components` cuando un estilo se repite. No usar `style={{}}` copiado del prototipo.
- **Sí:** componente `Icon` propio con los paths del prototipo. Fidelidad exacta y cero dependencias.
- **No:** `lucide-react`. Trazos distintos y una dependencia más.
- **No:** páginas meta `Componentes`, `Flujo`, `Navegacion` y `Movil`. Son documentación; `Navegacion` y `Movil` se cumplen con el shell responsive.
- **No:** los controles demo del prototipo («Ver estado», «Rol simulado» del panel, bloques `.demo`). `LEEME.md` indica que no van en la app.

## Risks

| Risk | Mitigation |
| --- | --- |
| Con `cacheComponents`, leer `cookies()` en el layout sin `<Suspense>` falla el build o bloquea el shell. | Leer el rol dentro de un componente envuelto en `<Suspense>`; revisar `node_modules/next/dist/docs/01-app/` antes de escribir el layout. |
| Las rutas se mantienen montadas con `<Activity>` tras navegar; la hoja «Más» o el formulario de login pueden reaparecer en su último estado. | Cerrar la hoja al cambiar de ruta; aceptar que el login conserve lo escrito. |
| El catch-all captura URLs mal escritas y muestra el stub en vez de un 404. | Aceptado en el MVP. SPEC 04 elimina el catch-all cuando existan todas las rutas. |
| Diferencias visuales entre los estilos inline del prototipo y su traducción a clases. | Comparación manual lado a lado con `references/templates/capturas/` a 1440 px y 390 px. |

## What is **not** in this spec

- Clientes, vehículos y agenda (SPEC 02).
- Servicios, detalle del servicio, diagnóstico, presupuesto, pagos, WhatsApp y vista del cliente (SPEC 03).
- Equipo, horarios, tienda y administración (SPEC 04).
- Páginas meta `Componentes`, `Flujo`, `Navegacion` y `Movil`.
- Autenticación real, backend, base de datos, envío de correos y persistencia de datos.

Cada uno, si llega, va en su propio spec.
