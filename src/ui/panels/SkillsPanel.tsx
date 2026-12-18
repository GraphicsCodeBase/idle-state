import type { Agent } from "../../state/agents.ts";

const capsules = [["A", "B"], ["C", "D"], ["E", "F"], ["+", "+"]];
const unlockedCapsules = 2;
const icons: [path: string, color: string][] = [
  ["M8 8H24V24H8Z", "#c9ccd1"],
  ["M6 18 16 8 26 18M6 26 16 16 26 26", "#c9ccd1"],
  ["M18 4 8 18H16L14 28 24 14H16Z", "#ffd21f"],
  ["M16 3 20 12 29 16 20 20 16 29 12 20 3 16 12 12Z", "#d77bff"],
  ["M16 4A12 12 0 1 0 28 16M16 10A6 6 0 1 0 22 16", "#ff9d2e"],
];

export function SkillsPanel({ agent }: { agent: Agent }) {
  return (
    <div className="skills">
      <div className="capsules">
        {capsules.map((pair, c) => (
          <div className={c < unlockedCapsules ? "capsule on" : "capsule"} key={c}>
            {pair.map((letter, i) => <span key={i}>{letter}</span>)}
          </div>
        ))}
      </div>
      <div className="skill-row">
        {agent.skills.map((level, i) => (
          <div className="skill" key={i}>
            <svg viewBox="0 0 32 32" style={{ stroke: icons[i][1] }} aria-hidden="true"><path d={icons[i][0]} /></svg>
            <span>{String(level).padStart(2, "0")}<em>/12</em></span>
          </div>
        ))}
      </div>
    </div>
  );
}
