import type { Agent } from "../state/agents.ts";

/** Placeholder bust of the mannequin. Swap for an <img> when you have artwork. */
export function Portrait({ agent }: { agent: Agent }) {
  const turn = (Number(agent.id.split("-")[1]) % 3) - 1;
  return (
    <svg className="portrait" viewBox="0 0 100 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="100" height="110" fill="#d9dce0" />
      <path d="M0 110 L100 20 V110 Z" fill={agent.accent} opacity=".55" />
      <g transform={`translate(${50 + turn * 5} 0) rotate(${turn * 7} 0 60)`} stroke="#101216" strokeWidth="2.5">
        <path d="M22 26 Q52 34 40 84 Q34 70 24 52 Z" fill={agent.accent} />
        <path d="M-46 112 Q-42 80 -12 78 H12 Q42 80 46 112 Z" fill="#a9aeb6" />
        <rect x="-9" y="62" width="18" height="20" fill="#4b5058" />
        <ellipse cx="0" cy="42" rx="25" ry="29" fill="#c3c7cd" />
        <path d={`M${-25 + turn * 4} 38 Q0 47 ${25 + turn * 4} 38 L${22 + turn * 4} 50 Q0 58 ${-22 + turn * 4} 50 Z`} fill={agent.accent} />
      </g>
    </svg>
  );
}
