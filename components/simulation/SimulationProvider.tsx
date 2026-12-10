"use client";
// Estado simulado compartido entre rutas. Vive en el layout de (app), que no se desmonta al navegar.
import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from "react";
import {
  INITIAL_SIMULATION,
  simulationReducer,
  type SimulationAction,
  type SimulationState,
} from "@/components/simulation/simulationReducer";
import { Toast } from "@/components/ui/Toast";

type Simulation = { state: SimulationState; dispatch: Dispatch<SimulationAction> };

const SimulationContext = createContext<Simulation | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(simulationReducer, INITIAL_SIMULATION);
  const { toast } = state;

  // El aviso también vence aquí: si se sale a una pantalla sin <SimulationToast>, su propio
  // temporizador se detiene y reaparecería al volver.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dispatch({ type: "dismissToast" }), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  return <SimulationContext value={{ state, dispatch }}>{children}</SimulationContext>;
}

export function useSimulation(): Simulation {
  const simulation = useContext(SimulationContext);
  if (!simulation) throw new Error("useSimulation se usa dentro de <SimulationProvider>.");
  return simulation;
}

// Aviso del último cambio simulado. Cada pantalla lo pone al final de su .screen; así el aviso de
// un formulario se ve en la lista a la que se navega.
export function SimulationToast() {
  const { state, dispatch } = useSimulation();
  const { toast } = state;
  if (!toast) return null;
  return <Toast key={toast.id} text={toast.text} onDone={() => dispatch({ type: "dismissToast" })} />;
}
