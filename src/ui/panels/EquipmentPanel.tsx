import type { CSSProperties } from "react";
import type { Agent } from "../../state/agents.ts";

export function EquipmentPanel({ agent }: { agent: Agent }) {
  return (
    <div className="wheel">
      <div className="core" aria-hidden="true">
        <span className="core-in" /><span className="jaw top" /><span className="jaw bottom" />
      </div>
      <span className="core-level">Lv. 40/40</span>
      {agent.discs.map((level, i) => (
        <div className="slot" key={i} style={{ "--i": i } as CSSProperties}>
          <i className={i % 3 === 2 ? "alt" : undefined} aria-hidden="true" />
          <span>Lv. {level}/15</span>
        </div>
      ))}
    </div>
  );
}
