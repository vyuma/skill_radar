// Tiny typed localStorage helpers. All app state lives here — no backend.

import type { Encounter, Profile } from "./types";

const KEYS = {
  profile: "ps.profile",
  quests: "ps.quests.completed",
  encounters: "ps.encounters",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable — MVP degrades silently */
  }
}

// --- Profile ---
export const loadProfile = (): Profile | null => read<Profile | null>(KEYS.profile, null);
export const saveProfile = (p: Profile): void => write(KEYS.profile, p);

// --- Completed quests (set of ids) ---
export const loadCompletedQuests = (): string[] => read<string[]>(KEYS.quests, []);
export const saveCompletedQuests = (ids: string[]): void => write(KEYS.quests, ids);

// --- Encounters ---
export const loadEncounters = (): Encounter[] => read<Encounter[]>(KEYS.encounters, []);
export const saveEncounters = (list: Encounter[]): void => write(KEYS.encounters, list);
