import { GameStats } from '../types';

const STATS_KEY = 'neon-snake-stats';

const DEFAULT_STATS: GameStats = {
  gamesPlayed: 0,
  highScore: 0,
  totalScore: 0,
  totalFoodEaten: 0,
};

export const getStats = (): GameStats => {
  if (typeof window === 'undefined') return DEFAULT_STATS;
  const stored = localStorage.getItem(STATS_KEY);
  return stored ? JSON.parse(stored) : DEFAULT_STATS;
};

export const saveStats = (stats: GameStats) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
};

export const updateStats = (currentScore: number, foodEaten: number): GameStats => {
  const currentStats = getStats();
  const newStats = {
    gamesPlayed: currentStats.gamesPlayed + 1,
    highScore: Math.max(currentStats.highScore, currentScore),
    totalScore: currentStats.totalScore + currentScore,
    totalFoodEaten: currentStats.totalFoodEaten + foodEaten,
  };
  saveStats(newStats);
  return newStats;
};