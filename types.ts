export enum Rarity {
  COMMON = 'COMMON',
  RARE = 'RARE',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY',
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  rarity: Rarity;
}

export interface Habit {
  id: string;
  title: string;
  description?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  streak: number;
  completedToday: boolean;
  totalCompletions: number;
  category: 'health' | 'intellect' | 'social' | 'spirit';
  lastCompletedDate?: string;
}

export interface UserStats {
  level: number;
  xp: number;
  xpToNextLevel: number;
  hp: number;
  maxHp: number;
  gold: number;
  streak: number; // Global streak
}

export interface GameState {
  stats: UserStats;
  habits: Habit[];
  achievements: Achievement[];
  history: { date: string; completedCount: number }[];
  inventory: string[]; // For future features
}

export type View = 'HOME' | 'QUESTS' | 'STATS' | 'PROFILE';

export const INITIAL_STATS: UserStats = {
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  hp: 100,
  maxHp: 100,
  gold: 0,
  streak: 0,
};