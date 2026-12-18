import { type CSSProperties, useEffect } from "react";
import { Stage3D } from "./scene/Stage3D.tsx";
import { TABS, useAgent, useMenu } from "./state/menuState.ts";
import { AgentSelect } from "./ui/AgentSelect.tsx";
import { Backdrop } from "./ui/Backdrop.tsx";
import { DebugPanel } from "./ui/DebugPanel.tsx";
import { DetailView } from "./ui/DetailView.tsx";
import { ErrorBoundary } from "./ui/ErrorBoundary.tsx";
import { Wipe } from "./ui/Wipe.tsx";

/** Keys 1-3 open a tab, Escape goes back. */
function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement) return;
      const tab = TABS[Number(e.key) - 1];
      if (tab) useMenu.getState().go(tab);
      if (e.key === "Escape") useMenu.getState().go("select");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

export function App() {
  const agent = useAgent();
  const inDetail = useMenu((s) => s.shot !== "select");
  useKeyboard();

  return (
    <main className="stage" style={{ "--accent": agent.accent } as CSSProperties}>
      <Backdrop showStrips={inDetail} />
      <ErrorBoundary label="The 3D character">
        <Stage3D />
      </ErrorBoundary>
      {inDetail ? <DetailView /> : <AgentSelect />}
      <Wipe />
      <DebugPanel />
    </main>
  );
}
