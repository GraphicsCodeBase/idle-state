import { useMenu } from "../state/menuState.ts";

export function TopNav() {
  const go = useMenu((s) => s.go);
  const atRoot = useMenu((s) => s.shot === "select");
  return (
    <nav className="topnav" aria-label="Menu">
      <button type="button" className="back" aria-label="Back to agent select" disabled={atRoot} onClick={() => go("select")}>
        <svg viewBox="0 0 24 16" aria-hidden="true"><path d="M7 1 2 5.500 7 10M2.500 5.500H16a4.500 4.500 0 0 1 0 9H9" /></svg>
      </button>
      <span className="pill">Agents</span>
    </nav>
  );
}
