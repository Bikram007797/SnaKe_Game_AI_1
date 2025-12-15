export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

export enum GameStatus {
  IDLE = 'IDLE',
  COUNTDOWN = 'COUNTDOWN',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export enum FoodType {
  NORMAL = 'NORMAL',
  GOLD = 'GOLD',     // High points
  GHOST = 'GHOST',   // Pass through self
  SPEED = 'SPEED',   // Slow motion (easier)
  SHRINK = 'SHRINK', // Shorten snake
}

export interface Position {
  x: number;
  y: number;
}

export interface FoodItem extends Position {
  type: FoodType;
  color: string;
}

export interface GameStats {
  gamesPlayed: number;
  highScore: number;
  totalScore: number;
  totalFoodEaten: number;
}

// Game Configuration
export const GRID_SIZE = 20;
export const MIN_SPEED = 50; // Cap max speed
export const SPEED_DECREMENT = 2; // ms per food eaten
export const SCORE_PER_FOOD = 10;

// Food Colors
export const NEON_COLORS = [
  '#39ff14', // Neon Green
  '#ff00ff', // Neon Pink
  '#00ffff', // Neon Blue
  '#ff9900', // Neon Orange
  '#ffff00', // Neon Yellow
  '#cc00ff', // Neon Purple
];

export const DIFFICULTY_CONFIG = {
  [Difficulty.EASY]: { speed: 200, label: 'EASY', color: 'text-green-400', borderColor: 'border-green-400' },
  [Difficulty.MEDIUM]: { speed: 150, label: 'MEDIUM', color: 'text-yellow-400', borderColor: 'border-yellow-400' },
  [Difficulty.HARD]: { speed: 100, label: 'HARD', color: 'text-red-500', borderColor: 'border-red-500' },
};

export const SOUND_FREQUENCIES = {
  MOVE: 100,
  EAT: 600,
  DIE: 150,
  START: 400,
  UI: 800,
  POWERUP: 1000,
};