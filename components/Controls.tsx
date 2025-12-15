import React from 'react';
import { Pause, Play, RefreshCw } from 'lucide-react';
import { GameStatus } from '../types';

interface ControlsProps {
  onPauseToggle: () => void;
  onRestart: () => void;
  status: GameStatus;
}

const Controls: React.FC<ControlsProps> = ({ onPauseToggle, onRestart, status }) => {
  return (
    <div className="flex flex-col items-center w-full max-w-[500px] mt-4 px-6 z-20">
      <div className="flex gap-4 w-full">
        <button 
          onClick={onPauseToggle}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-900/30 border border-neon-blue/30 rounded-xl text-neon-blue hover:bg-blue-900/50 transition-colors font-retro text-xs backdrop-blur-sm active:scale-95"
        >
          {status === GameStatus.PAUSED ? <Play size={16} /> : <Pause size={16} />}
          {status === GameStatus.PAUSED ? "RESUME" : "PAUSE"}
        </button>
        
        <button 
          onClick={onRestart}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-900/30 border border-red-500/30 rounded-xl text-red-400 hover:bg-red-900/50 transition-colors font-retro text-xs backdrop-blur-sm active:scale-95"
        >
          <RefreshCw size={16} />
          RESET
        </button>
      </div>

      {/* Desktop Hint */}
      <div className="hidden md:block text-gray-600 text-[10px] font-mono mt-3">
        USE ARROW KEYS OR WASD TO MOVE
      </div>
    </div>
  );
};

export default Controls;