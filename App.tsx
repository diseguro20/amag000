import React, { useState, useRef, useEffect } from 'react';
import GameEngine from './components/GameEngine';
import { CANVAS_WIDTH, CANVAS_HEIGHT, AMAGO_THEME_URL } from './constants';
import { Music, Disc, Flame, Play, Pause, RotateCcw, Volume2, Trophy, Home, SkipForward, SkipBack } from 'lucide-react';

const App: React.FC = () => {
  const [level, setLevel] = useState(1);
  const [gameStatus, setGameStatus] = useState<'MENU' | 'PLAYING' | 'GAME_OVER' | 'VICTORY'>('MENU');
  const [bossHp, setBossHp] = useState(3);
  const [maxBossHp, setMaxBossHp] = useState(3);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  
  const musicRef = useRef<HTMLAudioElement>(null);

  // Start Background Music on Victory
  useEffect(() => {
    if (gameStatus === 'VICTORY' && musicRef.current) {
      musicRef.current.volume = 0.8;
      const playPromise = musicRef.current.play();
      
      if (playPromise !== undefined) {
        playPromise.then(() => {
            setIsPlayingMusic(true);
        }).catch(error => {
          console.log("Autoplay prevented:", error);
        });
      }
    } else if (gameStatus === 'PLAYING' && musicRef.current) {
        musicRef.current.pause();
        musicRef.current.currentTime = 0;
        setIsPlayingMusic(false);
    }
  }, [gameStatus]);

  const toggleMusic = () => {
      if (!musicRef.current) return;
      if (isPlayingMusic) {
          musicRef.current.pause();
          setIsPlayingMusic(false);
      } else {
          musicRef.current.play();
          setIsPlayingMusic(true);
      }
  };

  const handleStartGame = () => {
    setLevel(1);
    setGameStatus('PLAYING');
    setBossHp(3);
    setMaxBossHp(3);
  };

  const handleRestartCurrentLevel = () => {
    // Keep the current level, just reset status and hp
    setGameStatus('PLAYING');
    setBossHp(3);
    setMaxBossHp(3);
  };

  const handleGoToMenu = () => {
    setGameStatus('MENU');
    setLevel(1); // Reset level on menu exit
  };

  const handleNextLevel = () => {
    // Strictly cap at level 3
    if (level < 3) {
      setLevel(prev => prev + 1);
    }
  };

  const handleGameOver = () => {
    setGameStatus('GAME_OVER');
  };

  const handleVictory = () => {
    setGameStatus('VICTORY');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-950 relative overflow-hidden">
      {/* Ambient Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-900 via-black to-black z-0 pointer-events-none"></div>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50"></div>
      
      <div className="relative z-10 w-full max-w-[850px] flex flex-col items-center">
        
        {/* Header / HUD */}
        <div className="w-full flex justify-between items-end mb-4 px-6 py-3 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl shadow-lg transition-all duration-500"
             style={{ opacity: gameStatus === 'VICTORY' ? 0 : 1 }}>
          <div className="flex items-center gap-4">
             <div className={`flex flex-col ${level === 3 ? "text-red-500" : "text-blue-400"}`}>
                <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold">Estágio</span>
                <div className="flex items-center gap-2">
                    <span className="font-pixel text-2xl">{level}</span>
                    <span className="h-4 w-[1px] bg-gray-700"></span>
                    <span className="text-sm font-semibold tracking-widest">
                        {level === 1 ? "TUTORIAL" : level === 2 ? "DESAFIO" : "ÂMAGO BOSS"}
                    </span>
                </div>
             </div>
          </div>

          {/* Center Logo Small */}
          {gameStatus !== 'MENU' && (
             <div className="absolute left-1/2 transform -translate-x-1/2 top-4 opacity-50">
                 <span className="font-pixel text-white text-xs tracking-[0.5em]">ÂMAGO</span>
             </div>
          )}
          
          {/* Right Side: Restart & Boss HUD */}
          <div className="flex flex-col items-end gap-2">
             {/* Quick Restart Button (Visible during gameplay) */}
             {gameStatus === 'PLAYING' && (
                <button 
                  onClick={handleRestartCurrentLevel}
                  className="text-gray-500 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition-all"
                  title="Reiniciar Fase"
                >
                  <RotateCcw size={16} />
                </button>
             )}

             {/* Boss HUD (Only Level 3) */}
             {level === 3 && gameStatus === 'PLAYING' && (
               <div className="flex flex-col items-end w-64">
                 <div className="text-red-500 text-[10px] uppercase tracking-widest mb-1 flex items-center gap-2 font-bold animate-pulse">
                    <Flame size={12} /> ÂMAGO SOUL (3 HITS)
                 </div>
                 <div className="w-full h-2 bg-gray-900 border border-gray-700 rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-gradient-to-r from-red-600 via-red-500 to-orange-500 transition-all duration-300 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                     style={{ width: `${(bossHp / maxBossHp) * 100}%` }}
                   />
                 </div>
               </div>
             )}
          </div>
        </div>

        {/* Game Container */}
        <div 
          className="relative rounded-lg overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.8)] border border-white/5 bg-black"
          style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
        >
          {gameStatus === 'PLAYING' && (
            <GameEngine 
              level={level} 
              onGameOver={handleGameOver}
              onVictory={handleVictory}
              onBossUpdate={setBossHp}
              onNextLevel={handleNextLevel}
            />
          )}

          {/* Menu Screen */}
          {gameStatus === 'MENU' && (
            <div 
              className="bg-black flex flex-col items-center justify-center relative overflow-hidden"
              style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
            >
               {/* Animated Grid Background */}
               <div className="absolute inset-0 opacity-20" 
                    style={{backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '40px 40px'}}>
               </div>
               <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>

               {/* 3D Logo Container */}
               <div className="logo-container animate-float mb-12 z-20">
                  <h1 className="logo-3d text-8xl font-bold select-none cursor-default">ÂMAGO</h1>
               </div>

               <div className="z-20 flex flex-col items-center gap-6">
                  <p className="text-gray-400 text-lg tracking-widest uppercase font-light max-w-md text-center border-b border-gray-800 pb-6">
                    A jornada para liberar o EP
                  </p>

                  <button 
                    onClick={handleStartGame}
                    className="group relative px-12 py-4 bg-white text-black font-bold text-xl tracking-wider overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] clip-path-polygon"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-200 to-white z-0"></div>
                    <div className="relative z-10 flex items-center gap-3">
                        <Play fill="currentColor" size={24} /> 
                        INICIAR
                    </div>
                  </button>

                  <div className="mt-8 flex items-center gap-8 text-gray-500 text-xs tracking-widest font-mono">
                      <div className="flex flex-col items-center gap-1">
                          <span className="border border-gray-700 px-2 py-1 rounded">← →</span>
                          <span>MOVER</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                          <span className="border border-gray-700 px-2 py-1 rounded">SPACE</span>
                          <span>PULAR</span>
                      </div>
                  </div>
               </div>
            </div>
          )}

          {/* Game Over Screen */}
          {gameStatus === 'GAME_OVER' && (
            <div 
              className="bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center text-center absolute top-0 left-0 z-50"
              style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
            >
              <h2 className="font-pixel text-6xl text-red-600 mb-4 drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]">FALHA</h2>
              <p className="text-gray-400 mb-10 font-light tracking-wider uppercase">A alma permanece aprisionada.</p>
              
              <div className="flex flex-col gap-4 items-center">
                <button 
                  onClick={handleRestartCurrentLevel}
                  className="px-10 py-4 bg-red-600 hover:bg-red-700 text-white transition-all flex items-center gap-3 uppercase tracking-[0.25em] font-bold text-lg shadow-[0_0_30px_rgba(220,38,38,0.4)] hover:shadow-[0_0_50px_rgba(220,38,38,0.6)] hover:scale-105 clip-path-polygon"
                >
                  <RotateCcw size={24} /> RESTART
                </button>
                
                <button 
                  onClick={handleGoToMenu}
                  className="mt-4 px-6 py-3 border border-gray-800 bg-transparent text-gray-500 hover:text-white hover:border-gray-600 transition-all flex items-center gap-2 uppercase tracking-widest text-xs"
                >
                  <Home size={14} /> Voltar ao Menu
                </button>
              </div>
            </div>
          )}

          {/* Victory Screen - REDESIGNED */}
          {gameStatus === 'VICTORY' && (
            <div 
              className="bg-black flex flex-col items-center justify-center text-center absolute top-0 left-0 z-50 overflow-hidden"
              style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
            >
              {/* Background Atmosphere */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#330000_0%,_#000_80%)] opacity-80"></div>
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
              
              {/* Content Wrapper */}
              <div className="relative z-10 flex flex-col items-center justify-center h-full w-full">
                  
                  {/* Massive Pulsing 3D Logo */}
                  <div className="mb-16 animate-float">
                      <h1 className="victory-logo text-8xl font-bold select-none cursor-default drop-shadow-2xl">
                        ÂMAGO
                      </h1>
                      <div className="h-1 w-full bg-gradient-to-r from-transparent via-red-600 to-transparent mt-4 opacity-70"></div>
                  </div>
                  
                  {/* Elegant Player Card */}
                  <div className="relative w-[500px] backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 shadow-[0_0_50px_rgba(255,0,0,0.1)] hover:shadow-[0_0_50px_rgba(255,0,0,0.2)] transition-all duration-500 shimmer-bg">
                      
                      {/* Player Header */}
                      <div className="flex justify-between items-start mb-6">
                          <div className="text-left">
                              <h3 className="text-white font-bold text-2xl tracking-widest">ÂMAGO</h3>
                              <p className="text-gray-400 text-xs uppercase tracking-[0.2em]">The Release EP</p>
                          </div>
                          <div className="bg-red-500/20 p-2 rounded-full animate-pulse">
                              <Music size={20} className="text-red-500" />
                          </div>
                      </div>

                      {/* Progress Visualization (Fake Bar for aesthetics) */}
                      <div className="flex items-center gap-3 mb-6">
                          <span className="text-[10px] text-gray-500 font-mono">0:00</span>
                          <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden relative">
                               {/* Animated progress line */}
                               <div className={`absolute top-0 left-0 h-full bg-red-500 w-full origin-left animate-[grow_180s_linear] ${isPlayingMusic ? 'opacity-100' : 'opacity-50'}`}></div>
                          </div>
                          <span className="text-[10px] text-gray-500 font-mono">3:42</span>
                      </div>

                      {/* Controls */}
                      <div className="flex items-center justify-center gap-8 text-gray-300">
                          <button className="hover:text-white transition-colors"><SkipBack size={24} /></button>
                          
                          <button 
                              onClick={toggleMusic}
                              className="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-900/50 hover:scale-110 transition-transform"
                          >
                              {isPlayingMusic ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                          </button>
                          
                          <button className="hover:text-white transition-colors"><SkipForward size={24} /></button>
                      </div>

                      {/* Hidden Audio Element */}
                      <audio ref={musicRef} src={AMAGO_THEME_URL} onEnded={() => setIsPlayingMusic(false)} />
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-12 flex gap-6 opacity-60 hover:opacity-100 transition-opacity">
                    <button 
                      onClick={handleStartGame}
                      className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-400 hover:text-white transition-colors"
                    >
                      <RotateCcw size={14} /> Replay
                    </button>
                    <button 
                      onClick={handleGoToMenu}
                      className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-400 hover:text-white transition-colors"
                    >
                      <Home size={14} /> Menu
                    </button>
                  </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 flex justify-between w-full text-[10px] text-gray-600 uppercase tracking-widest">
          <span>ÂMAGO OFFICIAL GAME</span>
          {level === 3 && gameStatus === 'PLAYING' && (
              <span className="text-orange-500 animate-pulse font-bold">MISSÃO: Pule na cabeça 3x para pegar o Troféu</span>
          )}
          <span>VERSION 1.0.0</span>
        </div>
      </div>
    </div>
  );
};

export default App;