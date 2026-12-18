import { agents } from "../state/agents.ts";
import { type Tab, TABS, useAgent, useMenu } from "../state/menuState.ts";
import { EquipmentPanel } from "./panels/EquipmentPanel.tsx";
import { SkillsPanel } from "./panels/SkillsPanel.tsx";
import { StatsPanel } from "./panels/StatsPanel.tsx";
import { Portrait } from "./Portrait.tsx";
import { TopNav } from "./TopNav.tsx";

export const tabNames: Record<Tab, string> = {
  stats: "Base Stats",
  skills: "Skills",
  equipment: "Equipment",
};

const panels = { stats: StatsPanel, skills: SkillsPanel, equipment: EquipmentPanel };

export function DetailView() {
  const tab = useMenu((s) => s.shot) as Tab;
  const go = useMenu((s) => s.go);
  const selectAgent = useMenu((s) => s.selectAgent);
  const agent = useAgent();
  const Panel = panels[tab];

  return (
    <div className="screen">
      <TopNav />
      <div className="switcher" role="group" aria-label="Switch agent">
        {agents.slice(0, 7).map((a) => (
          <button type="button" key={a.id} aria-label={a.name} aria-pressed={a.id === agent.id} onClick={() => selectAgent(a.id)}>
            <span className="unslant"><Portrait agent={a} /></span>
          </button>
        ))}
      </div>

      {/* The key remounts the panel, which replays its entrance animation. */}
      <section className="panel" key={tab} aria-label={tabNames[tab]}><Panel agent={agent} /></section>

      <div className="tabs" role="group" aria-label="Sections" data-tab={TABS.indexOf(tab)}>
        <span className="tab-highlight" />
        {TABS.map((t) => (
          <button type="button" key={t} aria-pressed={t === tab} onClick={() => go(t)}>{tabNames[t]}</button>
        ))}
      </div>
      <div className="badge" aria-hidden="true">GREYBOX<b>1/6</b></div>
    </div>
  );
}
