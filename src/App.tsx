/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music, Trophy, Gamepad2, Volume2, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 150;

const PLAYLIST = [
  {
    id: 1,
    title: "Neon Nights",
    artist: "SynthWave AI",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/neon1/200/200"
  },
  {
    id: 2,
    title: "Cyber Pulse",
    artist: "Digital Dreamer",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/neon2/200/200"
  },
  {
    id: 3,
    title: "Grid Runner",
    artist: "Vector Void",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/neon3/200/200"
  }
];

export default function App() {
  // --- Music State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Game State ---
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const currentTrack = PLAYLIST[currentTrackIndex];

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  // Automatically sync music with game state
  useEffect(() => {
    if (gameStarted && !gameOver) {
      setIsPlaying(true);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
    } else if (gameOver || !gameStarted) {
      setIsPlaying(false);
    }
  }, [gameStarted, gameOver]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % PLAYLIST.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + PLAYLIST.length) % PLAYLIST.length);
    setIsPlaying(true);
  };

  const handleStop = () => {
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  // --- Snake Logic ---
  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Ensure food doesn't spawn on snake
      const onSnake = snake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y);
      if (!onSnake) break;
    }
    setFood(newFood);
  }, [snake]);

  const moveSnake = useCallback(() => {
    if (gameOver || !gameStarted) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Check collision with self
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => s + 10);
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, gameStarted, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      gameLoopRef.current = setInterval(moveSnake, GAME_SPEED);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [gameStarted, gameOver, moveSnake]);

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
    setIsPlaying(true);
  };

  const stopGame = () => {
    setGameStarted(false);
    setGameOver(false);
    setSnake(INITIAL_SNAKE);
    setScore(0);
    setIsPlaying(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-4 font-sans" style={{ borderColor: '#f026f0', borderStyle: 'solid', borderWidth: '0px' }}>
      {/* Background Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-pink/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-cyan/10 blur-[120px] rounded-full" />
      </div>

      <main className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Panel: Music Player */}
        <div className="lg:col-span-4 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="neon-border p-6"
            style={{ 
              borderStyle: 'double', 
              borderWidth: '10px', 
              borderRadius: '20px', 
              borderColor: '#ff0088', 
              fontWeight: 'bold', 
              fontFamily: 'Times New Roman, serif', 
              textAlign: 'justify', 
              fontSize: '24px', 
              lineHeight: '30px', 
              color: '#ffffff', 
              backgroundColor: '#100000',
              backdropBlur: '12px'
            }}
          >
            <div className="flex items-center gap-2 mb-6">
              <Music className="text-neon-pink w-5 h-5" />
              <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-neon-pink neon-text-pink">Now Playing</h2>
            </div>

            <div className="aspect-square w-full mb-6 rounded-xl overflow-hidden border border-white/10 relative group">
              <img 
                src={currentTrack.cover} 
                alt={currentTrack.title}
                className={`w-full h-full object-cover transition-transform duration-700 ${isPlaying ? 'scale-110' : 'scale-100'}`}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-4">
                <h3 className="text-xl font-bold truncate">{currentTrack.title}</h3>
                <p className="text-sm text-white/60 truncate">{currentTrack.artist}</p>
              </div>
            </div>

            <div className="space-y-6" style={{ borderColor: '#ffffff' }}>
              <div className="flex justify-center items-center gap-6">
                <button onClick={handlePrev} className="text-white/60 hover:text-neon-cyan transition-colors">
                  <SkipBack size={20} />
                </button>
                <button 
                  onClick={togglePlay}
                  className="w-14 h-14 rounded-full bg-neon-pink flex items-center justify-center text-black hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,0,255,0.4)]"
                  style={{ borderColor: '#812e63', borderStyle: 'solid', borderWidth: '1px' }}
                >
                  {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
                </button>
                <button onClick={handleStop} className="text-white/60 hover:text-neon-pink transition-colors">
                  <Square size={20} fill="currentColor" />
                </button>
                <button onClick={handleNext} className="text-white/60 hover:text-neon-cyan transition-colors">
                  <SkipForward size={20} />
                </button>
              </div>

              <div className="flex items-center gap-3 text-white/40">
                <Volume2 size={16} />
                <div className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-neon-cyan" 
                    animate={{ width: isPlaying ? '100%' : '30%' }}
                    transition={{ duration: 2 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          <div className="hidden lg:block space-y-4">
            <h3 className="text-[10px] uppercase tracking-widest text-white/40 px-2">Playlist</h3>
            {PLAYLIST.map((track, idx) => (
              <button
                key={track.id}
                onClick={() => { setCurrentTrackIndex(idx); setIsPlaying(true); }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${idx === currentTrackIndex ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5'}`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={track.cover} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="text-left overflow-hidden">
                  <div className={`text-sm font-medium truncate ${idx === currentTrackIndex ? 'text-neon-cyan' : ''}`}>{track.title}</div>
                  <div className="text-xs text-white/40 truncate">{track.artist}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center Panel: Snake Game */}
        <div 
          className="lg:col-span-8 flex flex-col items-center"
          style={{ 
            borderColor: '#ffffff', 
            fontWeight: 'bold', 
            fontFamily: 'Times New Roman, serif', 
            backgroundColor: '#000000',
            padding: '2rem',
            borderRadius: '10px',
            borderWidth: '10px',
            borderStyle: 'double'
          }}
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full aspect-square max-w-[500px] neon-border bg-black/60 rounded-2xl relative overflow-hidden"
          >
            {/* Game Grid */}
            <div 
              className="w-full h-full grid"
              style={{ 
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
              }}
            >
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const isSnake = snake.some(s => s.x === x && s.y === y);
                const isHead = snake[0].x === x && snake[0].y === y;
                const isFood = food.x === x && food.y === y;

                return (
                  <div 
                    key={i} 
                    className={`border-[0.5px] border-white/5 flex items-center justify-center transition-all duration-200`}
                  >
                    {isSnake && (
                      <motion.div 
                        layoutId={`snake-${i}`}
                        className={`w-[85%] h-[85%] ${isHead ? 'bg-neon-green shadow-[0_0_10px_#39ff14]' : 'bg-neon-green/40'}`}
                        style={{
                          borderColor: '#ffffff',
                          borderStyle: 'double',
                          borderWidth: '10px',
                          borderRadius: '2.287px'
                        }}
                      />
                    )}
                    {isFood && (
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="w-[60%] h-[60%] rounded-full bg-neon-pink shadow-[0_0_15px_#ff00ff]"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Overlays */}
            <AnimatePresence>
              {!gameStarted && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center"
                >
                  <Gamepad2 className="text-neon-cyan mb-6 animate-pulse" style={{ borderColor: '#ff00f4', width: '70px', height: '80px', borderStyle: 'solid', borderWidth: '0px' }} />
                  <h1 className="text-4xl font-black mb-2 tracking-tighter neon-text-cyan" style={{ fontStyle: 'normal', textDecorationLine: 'none', fontWeight: 'bold' }}>NEON SNAKE</h1>
                  <p className="text-white/60 mb-8 max-w-xs" style={{ fontFamily: 'Times New Roman, serif' }}>Use arrow keys to navigate the grid. Eat the pink dots to grow and score.</p>
                  <button 
                    onClick={startGame}
                    className="px-8 py-3 bg-neon-cyan text-black font-bold rounded-full hover:scale-105 transition-transform shadow-[0_0_30px_rgba(0,255,255,0.5)]"
                    style={{ borderColor: '#000000', height: '50px', borderStyle: 'solid', borderWidth: '1px' }}
                  >
                    START GAME
                  </button>
                </motion.div>
              )}

              {gameOver && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center"
                >
                  <Trophy className="w-16 h-16 text-neon-pink mb-6" />
                  <h2 className="text-5xl font-black mb-2 tracking-tighter text-neon-pink neon-text-pink">GAME OVER</h2>
                  <div className="text-2xl font-mono mb-8">SCORE: {score}</div>
                  <button 
                    onClick={startGame}
                    className="px-8 py-3 border-2 border-neon-cyan text-neon-cyan font-bold rounded-full hover:bg-neon-cyan hover:text-black transition-all shadow-[0_0_20px_rgba(0,255,255,0.2)]"
                  >
                    TRY AGAIN
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Stats Bar */}
          <div className="w-full max-w-[500px] mt-6 flex justify-between items-center px-4">
            <div className="flex items-center gap-6">
              <div className="flex flex-col" style={{ borderColor: '#ffffff', borderLeftWidth: '2px', paddingLeft: '1rem', borderStyle: 'solid' }}>
                <div className="text-[10px] uppercase tracking-widest text-white/40">Score</div>
                <div className="text-2xl font-mono text-neon-green neon-text-green">{score.toString().padStart(4, '0')}</div>
              </div>
              {gameStarted && !gameOver && (
                <button 
                  onClick={stopGame}
                  className="px-4 py-1.5 border border-neon-pink/40 text-[10px] uppercase tracking-widest text-neon-pink hover:bg-neon-pink hover:text-black transition-all rounded-md font-bold"
                >
                  STOP GAME
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="text-[10px] uppercase tracking-widest text-white/40">Speed</div>
              <div className="text-sm font-mono text-neon-cyan">150ms</div>
            </div>
          </div>
        </div>

      </main>

      {/* Audio Element */}
      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleNext}
      />

      {/* Footer / Controls Hint */}
      <footer className="mt-12 text-[10px] uppercase tracking-[0.3em] text-white/20 flex gap-8">
        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-neon-cyan" /> Arrows to Move</span>
        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-neon-pink" /> Space to Pause</span>
      </footer>
    </div>
  );
}
