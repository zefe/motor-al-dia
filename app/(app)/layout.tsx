// Shell de la app (Main.dc.html): menú lateral, barra superior, contenido y barra inferior (celular).
// El rol sale de la cookie (request-time), así que las piezas que lo usan van detrás de <Suspense>.
import { Suspense } from "react";
import { BottomNav } from "@/components/shell/BottomNav";
import { RoleProtoBar } from "@/components/shell/RoleProtoBar";
import { Sidebar } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import { SimulationProvider } from "@/components/simulation/SimulationProvider";
import { getRole } from "@/lib/session";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <RoleProtoBar />
      <div className="app">
        <Suspense fallback={<aside className="side" />}>
          <RoleSidebar />
        </Suspense>
        <div className="main">
          <Suspense fallback={<header className="top min-h-[61px]" />}>
            <RoleTopBar />
          </Suspense>
          <main className="content">
            <SimulationProvider>{children}</SimulationProvider>
          </main>
          <Suspense fallback={null}>
            <RoleBottomNav />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function RoleBottomNav() {
  const role = await getRole();
  return <BottomNav role={role} />;
}

async function RoleSidebar() {
  const role = await getRole();
  return <Sidebar role={role} />;
}

async function RoleTopBar() {
  const role = await getRole();
  return <TopBar role={role} />;
}
