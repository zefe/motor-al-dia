import { redirect } from "next/navigation";

// Sin autenticación real: la entrada de la app es siempre la pantalla de acceso.
export default function Home() {
  redirect("/login");
}
