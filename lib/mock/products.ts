// Productos ficticios de la tienda (Tienda.dc.html y Admin.dc.html).
// Son los datos base: los cambios simulados viven en el contexto de simulación.
export type Availability = "Disponible" | "Pocas piezas" | "Agotado";

export type Product = {
  id: string;
  name: string;
  short: string; // descripción de la tarjeta; es la que edita el formulario
  long: string; // vacía → el detalle usa `short`
  includes: string; // vacío → no se muestra «Incluye»
  price: number; // pesos enteros
  availability: Availability;
  photos: string[]; // nombres de las fotos simuladas; la primera es la principal
  active: boolean;
};

export const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Escáner PX-100 OBD2",
    short: "Lee y borra códigos de motor. Ideal para revisiones rápidas.",
    long: "Escáner de bolsillo compatible con vehículos OBD2 (1996 en adelante). Lee y borra códigos de falla de motor, muestra datos en vivo y estado de monitores de emisiones.\n\nPantalla a color de 2.8\" y menú en español.",
    includes: "Cable OBD2 integrado, manual en español, garantía de 6 meses (ejemplo).",
    price: 1290,
    availability: "Disponible",
    photos: ["Frente", "Conector", "Pantalla"],
    active: true,
  },
  {
    id: "2",
    name: "Escáner PX-500 Bluetooth",
    short: "Se conecta al celular. Motor, transmisión, ABS y bolsas de aire.",
    long: "Adaptador Bluetooth con app para Android y iPhone. Diagnóstico de motor, transmisión, ABS y SRS en las marcas más comunes en México.\n\nReportes en PDF para compartir con tus clientes.",
    includes: "Adaptador, app con 1 año de actualizaciones, estuche (ejemplo).",
    price: 4850,
    availability: "Disponible",
    photos: ["Frente", "Conector", "Pantalla", "Estuche"],
    active: true,
  },
  {
    id: "3",
    name: "Tablet de diagnóstico PX-900",
    short: "Diagnóstico profesional de todos los sistemas y funciones especiales.",
    long: "Tablet de 8\" para diagnóstico de todos los módulos. Funciones especiales: reinicio de servicio, purga de ABS, calibración de dirección, programación de inyectores y más.\n\nPensada para talleres con alto volumen.",
    includes: "Tablet, interfaz VCI, cargador, maletín, 2 años de actualizaciones (ejemplo).",
    price: 18900,
    availability: "Pocas piezas",
    photos: ["Frente", "Conector", "Pantalla", "Estuche", "Accesorios"],
    active: true,
  },
  {
    id: "4",
    name: "Escáner PX-700 ABS/SRS",
    short: "Especializado en frenos ABS y bolsas de aire.",
    long: "Escáner de mano con diagnóstico de ABS y bolsas de aire, purga de frenos y reinicio de luz de servicio.",
    includes: "Escáner, cables, estuche (ejemplo).",
    price: 9400,
    availability: "Disponible",
    photos: ["Frente", "Conector"],
    active: true,
  },
  {
    id: "5",
    name: "Lector de códigos PX-50",
    short: "Lector básico de códigos de motor.",
    long: "Lector básico para leer y borrar códigos de motor en vehículos OBD2.",
    includes: "Lector con cable integrado (ejemplo).",
    price: 590,
    availability: "Agotado",
    photos: ["Frente"],
    active: false,
  },
];
