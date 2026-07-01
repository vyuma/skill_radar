// Domain types for Persona Sonar / Skill Radar

/** 8-point compass directions used across the radar. */
export type Direction = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

/** How far away (conceptually) a person is. Never an exact location. */
export type Range = "now" | "floor" | "ivs";

/** How open someone is to being approached. */
export type Openness = "high" | "medium" | "low";

export interface Profile {
  name: string;
  affiliation: string;
  personas: string[];
  skills: string[];
  topics: string[];
  goal: string;
  wantToMeet: string;
  openness: Openness;
}

/** A dummy person shown on the radar. Position is a fuzzy direction + range, not GPS. */
export interface RadarPerson {
  id: string;
  name: string;
  affiliation: string;
  direction: Direction;
  /** 0..1 offset within the wedge so dots don't stack. */
  spread: number;
  range: Range;
  personas: string[];
  skills: string[];
  topics: string[];
  openness: Openness;
  headline: string;
  /** Suggested opener line, tailored per person. */
  opener: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  points: number;
}

export interface Encounter {
  id: string;
  name: string;
  affiliation: string;
  topic: string;
  note: string;
  nextAction: string;
  wantAgain: boolean;
  createdAt: number;
}
