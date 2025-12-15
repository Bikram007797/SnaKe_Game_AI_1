import React from 'react';
import { Position, GRID_SIZE, FoodItem, FoodType } from '../types';
import { Star, Ghost, Zap, Scissors } from 'lucide-react';

interface GameBoardProps {
  snake: Position[];
  food: FoodItem;
  direction: string;
  isGameOver: boolean;
  isGhostMode: boolean;
}

const GameBoard: React.FC<GameBoardProps> = ({ snake, food, direction, isGameOver, isGhostMode }) => {
  // Create grid cells
  const cells = Array.from({ length: GRID_SIZE * GRID_SIZE });

  // Helper to check if a cell contains a snake segment
  const getSegmentIndex = (x: number, y: number) => {
    return snake.findIndex(segment => segment.x === x && segment.y === y);
  };

  const renderFoodContent = (type: FoodType) => {
    switch (type) {
      case FoodType.GOLD:
        return <Star size={16} className="text-yellow-400 animate-spin" fill="currentColor" />;
      case FoodType.GHOST:
        return <Ghost size={16} className="text-white animate-bounce" />;
      case FoodType.SPEED:
        return <Zap size={16} className="text-blue-400 animate-pulse" fill="currentColor" />;
      case FoodType.SHRINK:
        return <Scissors size={16} className="text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div 
      className={`
        relative 
        grid 
        border-4 border-grid-line bg-black/80 backdrop-blur-sm
        shadow-[0_0_20px_rgba(57,255,20,0.2)]
        ${isGameOver ? 'animate-shake opacity-50' : ''}
        ${isGhostMode ? 'border-white/50 shadow-[0_0_30px_rgba(255,255,255,0.3)]' : ''}
      `}
      style={{
        gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
        gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
        // Responsive sizing:
        // Increased max height to 65dvh since D-Pad is removed
        width: 'min(90vw, 500px, 65dvh)',
        height: 'min(90vw, 500px, 65dvh)',
      }}
    >
      {cells.map((_, i) => {
        const x = i % GRID_SIZE;
        const y = Math.floor(i / GRID_SIZE);
        const snakeIndex = getSegmentIndex(x, y);
        const isHead = snakeIndex === 0;
        const isBody = snakeIndex > 0;
        const isFood = food.x === x && food.y === y;

        return (
          <div
            key={i}
            className={`
              w-full h-full border-[0.5px] border-white/5
              transition-all duration-100 flex items-center justify-center
              ${isHead ? 'bg-neon-green shadow-[0_0_15px_#39ff14] z-10 rounded-sm' : ''}
              ${isBody ? (isGhostMode ? 'bg-white/30' : 'bg-neon-green/60') : ''}
              ${isFood && food.type === FoodType.NORMAL ? 'rounded-full animate-pulse-fast' : ''}
            `}
            style={{
                backgroundColor: isFood && food.type === FoodType.NORMAL ? food.color : undefined,
                boxShadow: isFood && food.type === FoodType.NORMAL ? `0 0 15px ${food.color}` : undefined
            }}
          >
            {isFood && food.type !== FoodType.NORMAL && renderFoodContent(food.type)}
          </div>
        );
      })}
      
      {/* Decorative Grid Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] opacity-20"></div>
    </div>
  );
};

export default GameBoard;