import { create } from "zustand";
import { agents } from "./agents.ts";

export type Tab = "stats" | "skills" | "equipment";
export const TABS: Tab[] = ["stats", "skills", "equipment"];
/** Each shot has its own camera position and its own character pose. */
export type Shot = "select" | Tab;

/** Values the debug panel can change while the menu is running. */
export interface Tuning {
  cameraSpeed: number;
  poseSpeed: number;
  tilt: number;
  timeScale: number;
  hairStiffness: number;
  hairDrag: number;
  physics: boolean;
}

export const defaultTuning: Tuning = {
  cameraSpeed: 7,
  poseSpeed: 9,
  tilt: 0,
  timeScale: 1,
  hairStiffness: 0.1,
  hairDrag: 0.06,
  physics: true,
};

interface MenuState {
  agentId: string;
  shot: Shot;
  /** Where the wipe is heading, or null when no wipe is playing. */
  wipeTo: Shot | null;
  tuning: Tuning;
  selectAgent: (id: string) => void;
  go: (shot: Shot) => void;
  /** Called by the wipe while the screen is fully covered. */
  swapUnderWipe: () => void;
  endWipe: () => void;
  tune: (change: Partial<Tuning>) => void;
}

export const useMenu = create<MenuState>()((set, get) => ({
  agentId: agents[0].id,
  shot: "select",
  wipeTo: null,
  tuning: defaultTuning,
  selectAgent: (agentId) => set({ agentId }),
  go: (next) => {
    const { shot, wipeTo } = get();
    if (wipeTo || next === shot) return;
    // Tab to tab is instant. Entering or leaving the detail view plays the wipe.
    const changesView = (next === "select") !== (shot === "select");
    set(changesView ? { wipeTo: next } : { shot: next });
  },
  swapUnderWipe: () => {
    const { wipeTo } = get();
    if (wipeTo) set({ shot: wipeTo });
  },
  endWipe: () => set({ wipeTo: null }),
  tune: (change) => set({ tuning: { ...get().tuning, ...change } }),
}));

export const useAgent = () => {
  const id = useMenu((s) => s.agentId);
  return agents.find((a) => a.id === id) ?? agents[0];
};
