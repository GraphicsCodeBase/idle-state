export interface Agent {
  id: string;
  name: string;
  team: string;
  rank: "S" | "A";
  level: number;
  type: string;
  role: string;
  accent: string;
  stats: [label: string, value: string, highlight?: boolean][];
  skills: number[];
  discs: number[];
}

type Row = [string, string, "S" | "A", number, string, string, string];

// Placeholder cast. Replace with your own characters.
const rows: Row[] = [
  ["Unit 01", "Test Department", "S", 55, "Physical", "Anomaly", "#7fd0e6"],
  ["Unit 02", "Night Couriers", "S", 53, "Electric", "Attack", "#b9a2ff"],
  ["Unit 03", "Rooftop Club", "S", 50, "Fire", "Attack", "#ff7a59"],
  ["Unit 04", "Night Couriers", "A", 50, "Ice", "Support", "#9fe3c4"],
  ["Unit 05", "Test Department", "A", 47, "Ether", "Stun", "#ff8fc0"],
  ["Unit 06", "Signal Repair", "S", 44, "Physical", "Defence", "#f2c14e"],
  ["Unit 07", "Signal Repair", "A", 40, "Electric", "Stun", "#6fa8ff"],
  ["Unit 08", "Rooftop Club", "A", 40, "Fire", "Support", "#e5533d"],
  ["Unit 09", "Test Department", "A", 20, "Ether", "Attack", "#a4d65e"],
];

export const agents: Agent[] = rows.map(([name, team, rank, level, type, role, accent], i) => ({
  id: `unit-${i + 1}`,
  name,
  team,
  rank,
  level,
  type,
  role,
  accent,
  stats: [
    ["HP", String(4200 + level * 110 - i * 37)],
    ["ATK", String(700 + level * 21 + i * 13), true],
    ["DEF", String(280 + level * 10 + i * 9)],
    ["Impact", String(86 + i)],
    ["CRIT Rate", `${(9.8 + i * 1.4).toFixed(1)}%`],
    ["CRIT DMG", `${(88.4 - i * 3.2).toFixed(1)}%`],
    ["Mastery", String(148 - i * 5)],
    ["Proficiency", String(338 - i * 19), true],
    ["PEN Ratio", `${6 + i}%`],
    ["Energy Regen", (1.2 + i * 0.05).toFixed(2)],
  ],
  skills: [11, 9, 9, 10, 9].map((n) => Math.max(1, n - i)),
  discs: [15, 0, 15, 0, 9, 15].map((n) => Math.max(0, n - i)),
}));
