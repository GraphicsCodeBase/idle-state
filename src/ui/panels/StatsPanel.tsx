import type { Agent } from "../../state/agents.ts";

export function StatsPanel({ agent }: { agent: Agent }) {
  return (
    <div className="stats">
      <header>
        <small>{agent.team}</small>
        <h1>{agent.name}</h1>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50 2 61 35 96 14 72 50 96 86 61 65 50 98 39 65 4 86 28 50 4 14 39 35Z" />
          <circle cx="50" cy="50" r="23" /><path className="in" d="M50 36 62 62H38Z" />
        </svg>
      </header>
      <div className="stat-row">
        <span className="level">Lv. {agent.level}<em>/60</em></span>
        <span className="level">{agent.type}<em>/{agent.role}</em></span>
      </div>
      <dl>
        {agent.stats.map(([label, value, hot]) => (
          <div key={label} className={hot ? "hot" : undefined}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </div>
  );
}
