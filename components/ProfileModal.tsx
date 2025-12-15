import React from 'react';
import { GameStats } from '../types';
import { X, Trophy, Hash, Apple, Crosshair } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, stats }) => {
  if (!isOpen) return null;

  const StatItem = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: string | number, color: string }) => (
    <div className="flex flex-col items-center p-4 bg-gray-900/50 border border-white/5 rounded-xl">
      <Icon className={`w-6 h-6 ${color} mb-2`} />
      <span className="text-gray-400 text-xs font-retro mb-1">{label}</span>
      <span className="text-xl font-bold font-mono text-white">{value}</span>
    </div>
  );

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-sm bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-retro text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">
          PLAYER STATS
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <StatItem 
            icon={Hash} 
            label="GAMES" 
            value={stats.gamesPlayed} 
            color="text-blue-400" 
          />
          <StatItem 
            icon={Trophy} 
            label="HIGH SCORE" 
            value={stats.highScore} 
            color="text-yellow-400" 
          />
          <StatItem 
            icon={Apple} 
            label="FOOD EATEN" 
            value={stats.totalFoodEaten} 
            color="text-red-400" 
          />
          <StatItem 
            icon={Crosshair} 
            label="AVG SCORE" 
            value={stats.gamesPlayed > 0 ? Math.round(stats.totalScore / stats.gamesPlayed) : 0} 
            color="text-green-400" 
          />
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;