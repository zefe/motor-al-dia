# Código del prototipo de diseño

Cada `.dc.html` es una pantalla del prototipo hecho en el lienzo de diseño. Son **referencia**, no se ejecutan en Next.js.

Cómo leerlos:
- El HTML dentro de `<x-dc>` es la plantilla. `{{ nombre }}` toma un valor de `renderVals()`.
- `<sc-if value="{{ x }}">` muestra su contenido si `x` es verdadero; `<sc-for list="{{ lista }}" as="item">` repite.
- `<dc-import name="Panel">` inserta otra pantalla (`Panel.dc.html`) con sus atributos como props.
- Al final, `class Component extends DCLogic` tiene el estado (`state`), los datos de ejemplo y la lógica en `renderVals()`.
- Los estilos de clases como `.btn-p`, `.card`, `.tag`, `.lrow` están en `motor-al-dia.css`.
- Los bloques con borde punteado (`class="demo"`, «Ver estado», «Pantalla», «Rol simulado») son controles del prototipo para mostrar estados: en la app no van.

Mapa: Main (shell + navegación por rol), Navegacion (menús por rol), Acceso, Panel, Clientes, Vehiculos, Agenda, Servicios, ServicioDetalle, Diagnostico, Presupuesto, Pagos, Comunicacion (WhatsApp), VistaCliente, Equipo, Horarios, Tienda, Admin, Componentes (sistema visual), Flujo (diagrama del proceso), Movil (Main a 390 px).
