import { agents } from "../state/agents.ts";
import { TABS, useAgent, useMenu } from "../state/menuState.ts";
import { tabNames } from "./DetailView.tsx";
import { Portrait } from "./Portrait.tsx";
import { TopNav } from "./TopNav.tsx";

const columns = [0, 1, 2].map((c) => agents.filter((_, i) => i % 3 === c));

export function AgentSelect() {
  const current = useAgent();
  const selectAgent = useMenu((s) => s.selectAgent);
  const go = useMenu((s) => s.go);

  return (
    <div className="screen">
      <TopNav />
      <div className="nametag">
        <i>{current.rank}</i>
        <div><strong>{current.name}</strong><small>{current.type} / {current.role}</small></div>
      </div>

      <div className="grid-slant">
        {columns.map((column, c) => (
          <div className="column" key={c}>
            {column.map((agent) => (
              <button
                type="button" key={agent.id}
                className="card" aria-pressed={agent.id === current.id}
                onClick={() => selectAgent(agent.id)} onDoubleClick={() => go("stats")}
              >
                <span className="unslant"><Portrait agent={agent} /></span>
                <span className="card-label"><i className={agent.rank}>{agent.rank}</i>Lv. {agent.level}</span>
                <span className="sr">{agent.name}</span>
              </button>
            ))}
            <div className="card locked" aria-hidden="true" />
          </div>
        ))}
      </div>

      <div className="shortcuts">
        {TABS.map((t) => <button type="button" key={t} onClick={() => go(t)}>{tabNames[t]}</button>)}
      </div>
      <div className="edge" aria-hidden="true"><span>SELECT</span></div>
    </div>
  );
}
