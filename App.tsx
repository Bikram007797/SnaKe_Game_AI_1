import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useInterval } from './hooks/useInterval';
import { useSwipe } from './hooks/useSwipe';
import GameBoard from './components/GameBoard';
import Controls from './components/Controls';
import ProfileModal from './components/ProfileModal';
import { audio } from './utils/audio';
import { getGameOverMessage } from './services/geminiService';
import { getStats, updateStats } from './utils/storage';
import { 
  Direction, 
  GameStatus, 
  Position, 
  FoodItem,
  FoodType,
  GRID_SIZE, 
  MIN_SPEED, 
  SPEED_DECREMENT, 
  SCORE_PER_FOOD,
  Difficulty,
  DIFFICULTY_CONFIG,
  GameStats,
  NEON_COLORS
} from './types';
import { Trophy, Zap, Volume2, VolumeX, Bot, User, BarChart2, Ghost, Play, RefreshCw, Menu, Hand } from 'lucide-react';

// Initial state helpers
const getCenterPosition = (): Position => ({
  x: Math.floor(GRID_SIZE / 2),
  y: Math.floor(GRID_SIZE / 2)
});

const getRandomColor = () => NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)];

// Generate random position avoiding snake body
const getRandomPosition = (snake: Position[]): Position => {
  let newPos: Position;
  while (true) {
    newPos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    const collision = snake.some(s => s.x === newPos.x && s.y === newPos.y);
    if (!collision) break;
  }
  return newPos;
};

const App: React.FC = () => {
  // Game State
  const [snake, setSnake] = useState<Position[]>([getCenterPosition()]);
  const [food, setFood] = useState<FoodItem>({ x: 5, y: 5, type: FoodType.NORMAL, color: NEON_COLORS[0] });
  const [direction, setDirection] = useState<Direction>(Direction.RIGHT);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(DIFFICULTY_CONFIG[Difficulty.MEDIUM].speed);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [countdown, setCountdown] = useState(3);
  
  // Powerup Effects
  const [activeEffect, setActiveEffect] = useState<FoodType | null>(null);
  const [effectTimer, setEffectTimer] = useState<number>(0);

  // Stats & Profile
  const [stats, setStats] = useState<GameStats>({ gamesPlayed: 0, highScore: 0, totalScore: 0, totalFoodEaten: 0 });
  const [showProfile, setShowProfile] = useState(false);
  
  // AI
  const [aiMessage, setAiMessage] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Refs
  const directionRef = useRef(Direction.RIGHT);
  const scoreRef = useRef(0);
  const foodCountRef = useRef(0); // Track food eaten in current session
  const activeEffectRef = useRef<FoodType | null>(null);

  // Initialize
  useEffect(() => {
    const loadedStats = getStats();
    setStats(loadedStats);
    resetGame(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync ref with state for effect logic inside interval
  useEffect(() => {
    activeEffectRef.current = activeEffect;
  }, [activeEffect]);

  // Countdown Logic
  useEffect(() => {
    if (status === GameStatus.COUNTDOWN) {
      if (countdown > 0) {
        audio.play('countdown');
        const timer = setTimeout(() => {
          setCountdown(prev => prev - 1);
        }, 1000);
        return () => clearTimeout(timer);
      } else {
        // Countdown finished, Start Game
        audio.play('start');
        // Small delay to show "GO!" before moving
        const timer = setTimeout(() => {
          setStatus(GameStatus.PLAYING);
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [status, countdown]);

  const changeDirection = (newDir: Direction) => {
    const currentDir = directionRef.current;
    const isOpposite = 
      (newDir === Direction.UP && currentDir === Direction.DOWN) ||
      (newDir === Direction.DOWN && currentDir === Direction.UP) ||
      (newDir === Direction.LEFT && currentDir === Direction.RIGHT) ||
      (newDir === Direction.RIGHT && currentDir === Direction.LEFT);

    if (!isOpposite) {
      setDirection(newDir);
      directionRef.current = newDir;
    }
  };

  const { onTouchStart, onTouchEnd } = useSwipe({
    onSwipe: (dir) => {
      if (status === GameStatus.PLAYING) {
        changeDirection(dir);
      }
    }
  });

  const spawnFood = (currentSnake: Position[]) => {
    const pos = getRandomPosition(currentSnake);
    const count = foodCountRef.current;
    let type = FoodType.NORMAL;
    let color = getRandomColor();

    // Every 10th food is special (starting from 10)
    if (count > 0 && count % 10 === 0) {
       const specialTypes = [FoodType.GOLD, FoodType.GHOST, FoodType.SPEED, FoodType.SHRINK];
       type = specialTypes[Math.floor(Math.random() * specialTypes.length)];
    }

    setFood({ ...pos, type, color });
  };

  const resetGame = (start: boolean = true) => {
    const center = getCenterPosition();
    const initialSnake = [center, { x: center.x - 1, y: center.y }, { x: center.x - 2, y: center.y }];
    setSnake(initialSnake);
    foodCountRef.current = 0;
    spawnFood(initialSnake);

    setDirection(Direction.RIGHT);
    directionRef.current = Direction.RIGHT;
    setScore(0);
    scoreRef.current = 0;
    setSpeed(DIFFICULTY_CONFIG[difficulty].speed);
    
    // Clear effects
    setActiveEffect(null);
    setEffectTimer(0);
    
    setAiMessage("");
    if (start) {
        setCountdown(3);
        setStatus(GameStatus.COUNTDOWN);
    } else {
        setStatus(GameStatus.IDLE);
    }
  };

  const handleGameOver = async () => {
    setStatus(GameStatus.GAME_OVER);
    audio.play('die');
    const foodEaten = scoreRef.current / SCORE_PER_FOOD; // Approx stats
    const newStats = updateStats(scoreRef.current, Math.floor(foodEaten));
    setStats(newStats);

    if (process.env.API_KEY) {
      setIsAiLoading(true);
      const msg = await getGameOverMessage(scoreRef.current, newStats.highScore);
      setAiMessage(msg);
      setIsAiLoading(false);
    }
  };

  const activateEffect = (type: FoodType) => {
      setActiveEffect(type);
      setEffectTimer(5000); // 5 seconds
      
      // Clear effect after 5s
      setTimeout(() => {
          if (activeEffectRef.current === type) {
              setActiveEffect(null);
          }
      }, 5000);
  };

  const moveSnake = useCallback(() => {
    if (status !== GameStatus.PLAYING) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (directionRef.current) {
        case Direction.UP: newHead.y -= 1; break;
        case Direction.DOWN: newHead.y += 1; break;
        case Direction.LEFT: newHead.x -= 1; break;
        case Direction.RIGHT: newHead.x += 1; break;
      }

      // 1. Check Wall Collision
      if (
        newHead.x < 0 || 
        newHead.x >= GRID_SIZE || 
        newHead.y < 0 || 
        newHead.y >= GRID_SIZE
      ) {
        handleGameOver();
        return prevSnake;
      }

      // 2. Check Self Collision (Skipped if Ghost Mode is active)
      if (activeEffectRef.current !== FoodType.GHOST) {
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
            handleGameOver();
            return prevSnake;
        }
      }

      // 3. Prepare new snake body
      let newSnake = [newHead, ...prevSnake];

      // 4. Check Food Collision
      if (newHead.x === food.x && newHead.y === food.y) {
        
        // Handle Food Logic
        if (food.type === FoodType.NORMAL) {
            audio.play('eat');
            const newScore = score + SCORE_PER_FOOD;
            setScore(newScore);
            scoreRef.current = newScore;
            // Increase speed only for normal food
            setSpeed(prev => Math.max(MIN_SPEED, prev - SPEED_DECREMENT));
        } else {
            // Special Food
            audio.play('powerup');
            
            if (food.type === FoodType.GOLD) {
                const bonus = 50;
                setScore(s => { scoreRef.current = s + bonus; return s + bonus; });
            } else if (food.type === FoodType.SHRINK) {
                 // Shrink Logic: Remove last 3 segments, but keep at least 3
                 if (newSnake.length > 6) {
                     newSnake = newSnake.slice(0, newSnake.length - 3);
                 }
            } else {
                // Time-based effects (Ghost, Speed)
                activateEffect(food.type);
            }
        }

        // Increment counter to trigger special food logic
        foodCountRef.current += 1;
        spawnFood(newSnake);

      } else {
        // Didn't eat, remove tail
        newSnake.pop();
      }

      return newSnake;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [food, status, score, difficulty]); 

  // Calculate effective speed based on active powerups
  const getEffectiveSpeed = () => {
      if (activeEffect === FoodType.SPEED) {
          // Slow down the game loop (matrix mode) = Higher delay
          return 300; 
      }
      return speed;
  };

  // Game Loop
  useInterval(moveSnake, status === GameStatus.PLAYING ? getEffectiveSpeed() : null);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (e.key === ' ') { togglePause(); return; }

      if (status !== GameStatus.PLAYING) {
          if (status === GameStatus.IDLE && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
              resetGame(true);
          }
          return;
      }
      
      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': if (currentDir !== Direction.DOWN) changeDirection(Direction.UP); break;
        case 'ArrowDown': case 's': case 'S': if (currentDir !== Direction.UP) changeDirection(Direction.DOWN); break;
        case 'ArrowLeft': case 'a': case 'A': if (currentDir !== Direction.RIGHT) changeDirection(Direction.LEFT); break;
        case 'ArrowRight': case 'd': case 'D': if (currentDir !== Direction.LEFT) changeDirection(Direction.RIGHT); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const togglePause = () => {
    audio.play('ui');
    if (status === GameStatus.PLAYING) setStatus(GameStatus.PAUSED);
    else if (status === GameStatus.PAUSED) setStatus(GameStatus.PLAYING);
    else if (status === GameStatus.IDLE) resetGame(true);
  };

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    audio.toggle(newState);
    if (newState) audio.play('ui');
  };

  return (
    <div 
      className="h-[100dvh] w-full bg-dark-bg flex flex-col items-center justify-center py-4 relative overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_#1a1a1a_0%,_#000000_100%)]"></div>

      {/* Header / Stats */}
      <div className="z-10 w-[90vw] max-w-[500px] flex-shrink-0 flex justify-between items-center mb-4 bg-gray-900/50 p-3 rounded-xl border border-white/10 backdrop-blur-md shadow-2xl relative">
        <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-retro mb-0.5">SCORE</span>
            <div className="flex items-center gap-1.5">
                <Zap className="text-neon-green" size={16} />
                <span className="text-xl font-bold font-mono text-white">{score}</span>
            </div>
        </div>

        {/* Active Effect Indicator */}
        {activeEffect && (
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center animate-pulse">
                {activeEffect === FoodType.GHOST && <Ghost className="text-white" size={20} />}
                {activeEffect === FoodType.SPEED && <Zap className="text-blue-400" size={20} />}
                <span className="text-[10px] font-retro text-white mt-0.5">{activeEffect}</span>
            </div>
        )}
        
        <div className="flex flex-col items-end">
            <span className="text-[10px] text-gray-400 font-retro mb-0.5">BEST</span>
            <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold font-mono text-neon-pink">{stats.highScore}</span>
                <Trophy className="text-neon-pink" size={16} />
            </div>
        </div>
      </div>

      {/* Game Area */}
      <div className="relative z-10 group flex-shrink-0">
        <GameBoard 
          snake={snake} 
          food={food} 
          direction={direction} 
          isGameOver={status === GameStatus.GAME_OVER} 
          isGhostMode={activeEffect === FoodType.GHOST}
        />
        
        {/* Countdown Overlay */}
        {status === GameStatus.COUNTDOWN && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 rounded-lg">
                <div key={countdown} className="text-8xl md:text-9xl font-retro font-bold text-transparent bg-clip-text bg-gradient-to-br from-neon-green to-neon-blue animate-pulse drop-shadow-[0_0_30px_rgba(57,255,20,0.6)]">
                    {countdown > 0 ? countdown : 'GO!'}
                </div>
            </div>
        )}

        {/* Pause Overlay */}
        {status === GameStatus.PAUSED && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-50 animate-fade-in rounded-lg">
            <h2 className="text-3xl md:text-4xl font-retro text-white mb-6 tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">PAUSED</h2>
            
            <div className="flex flex-col gap-3 w-40 md:w-48">
              <button 
                onClick={togglePause}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-neon-blue/20 border border-neon-blue text-neon-blue font-bold font-retro rounded hover:bg-neon-blue hover:text-black transition-all text-sm"
              >
                <Play size={16} /> RESUME
              </button>
              
              <button 
                onClick={() => resetGame(true)}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-red-500/20 border border-red-500 text-red-400 font-bold font-retro rounded hover:bg-red-500 hover:text-black transition-all text-sm"
              >
                <RefreshCw size={16} /> RESTART
              </button>

              <button 
                 onClick={() => { audio.play('ui'); setStatus(GameStatus.IDLE); }}
                 className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 text-gray-400 font-bold font-retro rounded hover:bg-gray-700 transition-colors text-[10px]"
              >
                 <Menu size={14} /> MENU
              </button>
            </div>
          </div>
        )}

        {/* Start Overlay */}
        {status === GameStatus.IDLE && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md z-20 animate-fade-in p-4 text-center rounded-lg">
             <h1 className="text-4xl md:text-6xl font-retro text-transparent bg-clip-text bg-gradient-to-r from-neon-green to-neon-blue mb-4 drop-shadow-[0_0_10px_rgba(57,255,20,0.5)] leading-tight">
              NEON<br/>SNAKE
            </h1>
            
            <div className="flex items-center gap-2 text-neon-green mb-6 animate-pulse">
                <Hand size={16} />
                <span className="text-xs font-mono tracking-widest">SWIPE TO PLAY</span>
            </div>
            
            {/* Difficulty Selector */}
            <div className="flex gap-2 mb-6 flex-wrap justify-center">
              {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((level) => (
                <button
                  key={level}
                  onClick={() => { audio.play('ui'); setDifficulty(level); }}
                  className={`
                    px-3 py-2 rounded text-[10px] md:text-xs font-bold border-2 transition-all
                    ${difficulty === level 
                      ? `${DIFFICULTY_CONFIG[level].borderColor} ${DIFFICULTY_CONFIG[level].color} bg-white/10 shadow-[0_0_10px_currentColor]` 
                      : 'border-gray-700 text-gray-500 hover:border-gray-500'}
                  `}
                >
                  {DIFFICULTY_CONFIG[level].label}
                </button>
              ))}
            </div>

            <button 
              onClick={() => resetGame(true)}
              className="px-8 py-3 bg-neon-green text-black font-bold font-retro rounded hover:bg-white hover:scale-105 transition-all shadow-[0_0_20px_#39ff14] mb-4 text-sm"
            >
              START
            </button>

            <button
               onClick={() => { audio.play('ui'); setShowProfile(true); }}
               className="flex items-center gap-2 text-gray-400 hover:text-white text-xs"
            >
               <BarChart2 size={14} /> VIEW STATS
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {status === GameStatus.GAME_OVER && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md z-20 p-6 text-center rounded-lg">
            <h2 className="text-3xl md:text-4xl font-retro text-red-500 mb-2 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]">GAME OVER</h2>
            <p className="text-gray-300 font-mono mb-4 text-sm md:text-base">FINAL SCORE: {score}</p>
            
            {/* AI Comment Section */}
            <div className="mb-6 p-3 bg-gray-900/80 border border-neon-blue/30 rounded-lg max-w-xs relative w-full mx-auto">
               <div className="absolute -top-3 -left-3 bg-black border border-neon-blue rounded-full p-1">
                 <Bot size={16} className="text-neon-blue" />
               </div>
               {isAiLoading ? (
                 <div className="flex items-center justify-center gap-2 text-neon-blue text-xs">
                   <span className="animate-pulse">AI is thinking...</span>
                 </div>
               ) : (
                 <p className="text-xs italic text-neon-blue">"{aiMessage || "You died."}"</p>
               )}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => resetGame(true)}
                className="px-5 py-2.5 bg-transparent border-2 border-neon-green text-neon-green font-bold font-retro rounded hover:bg-neon-green hover:text-black transition-all shadow-[0_0_15px_rgba(57,255,20,0.3)] text-xs"
              >
                RETRY
              </button>
              <button
                 onClick={() => { audio.play('ui'); setStatus(GameStatus.IDLE); }}
                 className="px-4 py-2.5 bg-gray-800 text-gray-300 font-bold rounded hover:bg-gray-700 transition-colors text-xs"
              >
                 MENU
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <Controls 
        onPauseToggle={togglePause}
        onRestart={() => resetGame(true)}
        status={status}
      />

      {/* Footer / Settings */}
      <div className="mt-4 flex gap-4 z-10 flex-shrink-0">
        <button 
            onClick={toggleSound}
            className="p-2 rounded-full bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
        >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button 
            onClick={() => setShowProfile(true)}
            className="p-2 rounded-full bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
        >
             <User size={18} />
        </button>
      </div>

      {/* Profile Modal */}
      <ProfileModal 
        isOpen={showProfile} 
        onClose={() => setShowProfile(false)} 
        stats={stats} 
      />

    </div>
  );
};

export default App;