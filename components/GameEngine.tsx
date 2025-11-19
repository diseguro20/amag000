import React, { useEffect, useRef, useCallback } from 'react';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  GRAVITY, 
  JUMP_FORCE, 
  FRICTION,
  COLOR_GROUND,
  COLOR_LAVA,
  COLOR_BOSS_CORE,
  COLOR_ALBUM
} from '../constants';
import { Entity, Rect, Particle, Boss, KeyMap } from '../types';

interface GameEngineProps {
  level: number;
  onGameOver: () => void;
  onVictory: () => void;
  onBossUpdate: (hp: number, max: number) => void;
  onNextLevel: () => void;
}

const GameEngine: React.FC<GameEngineProps> = ({ level, onGameOver, onVictory, onBossUpdate, onNextLevel }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const frameCountRef = useRef<number>(0);
  const levelCompleteRef = useRef<boolean>(false);
  
  // Game State Refs
  const playerRef = useRef<Entity>({ x: 50, y: 300, w: 30, h: 40, vx: 0, vy: 0, color: '#000', isGrounded: false });
  const platformsRef = useRef<Rect[]>([]);
  const lavaRef = useRef<Rect[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const keysRef = useRef<KeyMap>({});
  const bossRef = useRef<Boss | null>(null);
  const albumRef = useRef<Entity | null>(null);
  const goalRef = useRef<Rect | null>(null);

  // Audio refs
  const jumpAudio = useRef(new Audio("https://commondatastorage.googleapis.com/codeskulptor-assets/jump.ogg"));
  
  const initLevel = useCallback(() => {
    // Reset player position but keep physics safe
    playerRef.current = { x: 50, y: 300, w: 30, h: 40, vx: 0, vy: 0, color: '#000', isGrounded: false };
    particlesRef.current = [];
    bossRef.current = null;
    albumRef.current = null;
    goalRef.current = null;
    lavaRef.current = [];
    levelCompleteRef.current = false;

    if (level === 1) {
      // Tutorial Level
      platformsRef.current = [
        { x: 0, y: 550, w: 800, h: 50 }, // Floor
        { x: 300, y: 450, w: 100, h: 20 },
        { x: 500, y: 350, w: 100, h: 20 },
        { x: 700, y: 250, w: 100, h: 20 },
      ];
      // Goal acts as Green Portal
      goalRef.current = { x: 750, y: 180, w: 40, h: 60 };
    } else if (level === 2) {
      // Platforming Challenge
      platformsRef.current = [
        { x: 0, y: 550, w: 200, h: 50 }, // Start
        { x: 250, y: 450, w: 80, h: 20 },
        { x: 400, y: 350, w: 80, h: 20 },
        { x: 550, y: 250, w: 80, h: 20 },
        { x: 700, y: 150, w: 100, h: 20 }, // Goal platform
      ];
      lavaRef.current = [
        { x: 0, y: 590, w: 800, h: 10 } // Floor is lava
      ];
      // Goal acts as Purple Portal
      goalRef.current = { x: 730, y: 80, w: 40, h: 60 };
    } else if (level === 3) {
      // BOSS FIGHT
      platformsRef.current = [
        { x: 0, y: 550, w: 800, h: 50 }, // Floor
        { x: 100, y: 400, w: 100, h: 20 },
        { x: 600, y: 400, w: 100, h: 20 },
        { x: 350, y: 250, w: 100, h: 20 }, // Top platform
      ];
      
      bossRef.current = {
        x: 600,
        y: 100,
        w: 80,
        h: 80,
        vx: 2,
        vy: 0,
        color: COLOR_BOSS_CORE,
        isGrounded: false,
        hp: 3, // Set to 3 hits to kill
        maxHp: 3,
        state: 'IDLE',
        timer: 0,
        direction: -1
      };
      onBossUpdate(3, 3);
    }
  }, [level, onBossUpdate]);

  useEffect(() => {
    initLevel();
  }, [initLevel]);

  // Input handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keysRef.current[e.code] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const spawnParticles = (x: number, y: number, count: number, color: string) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x, y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color: color,
        size: Math.random() * 5 + 2
      });
    }
  };

  const update = useCallback(() => {
    if (levelCompleteRef.current) return; // Stop updates if level is done

    const player = playerRef.current;
    const keys = keysRef.current;

    // --- Player Physics ---
    if (keys['ArrowLeft'] || keys['KeyA']) player.vx -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) player.vx += 1;
    
    // Friction and Gravity
    player.vx *= FRICTION;
    player.vy += GRAVITY;

    // Jump
    if ((keys['ArrowUp'] || keys['Space'] || keys['KeyW']) && player.isGrounded) {
      player.vy = JUMP_FORCE;
      player.isGrounded = false;
      jumpAudio.current.currentTime = 0;
      jumpAudio.current.play().catch(() => {});
      spawnParticles(player.x + player.w/2, player.y + player.h, 5, '#555');
    }

    // Apply Velocity
    player.x += player.vx;
    player.y += player.vy;

    // Screen Boundaries
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > CANVAS_WIDTH) player.x = CANVAS_WIDTH - player.w;
    if (player.y > CANVAS_HEIGHT + 100) {
      onGameOver();
      return; // Die if fall off
    }

    // --- Collision Detection ---
    player.isGrounded = false;
    
    // Platforms
    for (const plat of platformsRef.current) {
      if (player.x < plat.x + plat.w &&
          player.x + player.w > plat.x &&
          player.y < plat.y + plat.h &&
          player.y + player.h > plat.y) {
            
        const overlapX = (player.w + plat.w) / 2 - Math.abs((player.x + player.w / 2) - (plat.x + plat.w / 2));
        const overlapY = (player.h + plat.h) / 2 - Math.abs((player.y + player.h / 2) - (plat.y + plat.h / 2));

        if (overlapX < overlapY) {
          if (player.x < plat.x) player.x = plat.x - player.w;
          else player.x = plat.x + plat.w;
          player.vx = 0;
        } else {
          if (player.y < plat.y) {
            player.y = plat.y - player.h;
            player.vy = 0;
            player.isGrounded = true;
          } else {
            player.y = plat.y + plat.h;
            player.vy = 0;
          }
        }
      }
    }

    // Lava
    for (const lava of lavaRef.current) {
      if (player.x < lava.x + lava.w &&
        player.x + player.w > lava.x &&
        player.y < lava.y + lava.h &&
        player.y + player.h > lava.y) {
          spawnParticles(player.x, player.y, 20, '#ef4444');
          onGameOver();
          return;
        }
    }

    // --- Boss Logic ---
    const boss = bossRef.current;
    if (boss && boss.state !== 'DEAD') {
      boss.timer += 0.05;
      boss.y += Math.sin(boss.timer) * 2;
      boss.x += boss.vx * boss.direction;

      if (boss.x <= 50 || boss.x + boss.w >= CANVAS_WIDTH - 50) {
        boss.direction *= -1;
      }

      // Boss Aura Particles
      if (Math.random() > 0.3) {
        particlesRef.current.push({
          x: boss.x + Math.random() * boss.w,
          y: boss.y + Math.random() * boss.h,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 1) * 4,
          life: 0.8,
          color: Math.random() > 0.5 ? '#ef4444' : '#f59e0b',
          size: 3 + Math.random() * 5
        });
      }

      // Collision
      if (player.x < boss.x + boss.w &&
          player.x + player.w > boss.x &&
          player.y < boss.y + boss.h &&
          player.y + player.h > boss.y) {
            
            // More forgiving head bounce hitbox
            // If player is generally above the center of the boss and falling
            const isAbove = (player.y + player.h) < (boss.y + boss.h * 0.6);
            const isFalling = player.vy > 0;
            
            if (isAbove && isFalling) {
              boss.hp--;
              onBossUpdate(boss.hp, boss.maxHp);
              player.vy = JUMP_FORCE; // Bounce off
              spawnParticles(boss.x + boss.w/2, boss.y, 15, '#fff');
              
              if (boss.hp <= 0) {
                boss.state = 'DEAD';
                spawnParticles(boss.x + boss.w/2, boss.y + boss.h/2, 80, COLOR_BOSS_CORE);
                // Spawn Trophy
                albumRef.current = {
                  x: boss.x + boss.w/2 - 25,
                  y: boss.y,
                  w: 50,
                  h: 50,
                  vx: 0,
                  vy: -5, // Pop up slightly
                  color: COLOR_ALBUM,
                  isGrounded: false
                };
              }
            } else {
              // If touched from side/bottom -> Die
              onGameOver();
            }
      }
    }

    // --- Album/Trophy Collection ---
    const album = albumRef.current;
    if (album) {
      album.vy += GRAVITY;
      album.y += album.vy;
      // Simple floor collision for the trophy
      if (album.y > 400) { // Land on the platform the boss was near
        album.y = 400;
        album.vy = 0;
      }

      if (player.x < album.x + album.w &&
          player.x + player.w > album.x &&
          player.y < album.y + album.h &&
          player.y + player.h > album.y) {
            levelCompleteRef.current = true;
            onVictory();
            albumRef.current = null;
      }
    }

    // --- Goal Check ---
    const goal = goalRef.current;
    if (goal) {
      // Slightly lenient hitbox for portal
      if (player.x < goal.x + goal.w - 10 &&
          player.x + player.w > goal.x + 10 &&
          player.y < goal.y + goal.h &&
          player.y + player.h > goal.y) {
            levelCompleteRef.current = true;
            onNextLevel();
      }
    }

    // --- Particles ---
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.03;
      if (p.life <= 0) particlesRef.current.splice(i, 1);
    }

    frameCountRef.current++;
  }, [onGameOver, onVictory, onNextLevel, onBossUpdate]);

  // --- DRAWING HELPERS ---

  const drawCloakedFigure = (ctx: CanvasRenderingContext2D, p: Entity) => {
    const isMoving = Math.abs(p.vx) > 0.1;
    const facingRight = p.vx >= 0;
    const bounce = isMoving ? Math.sin(frameCountRef.current * 0.2) * 2 : 0;

    ctx.fillStyle = '#171717'; // Dark mantle
    
    // Body/Cloak
    ctx.beginPath();
    if (facingRight) {
       // Facing Right
       ctx.moveTo(p.x + 10, p.y + 5 + bounce); // Head top
       ctx.quadraticCurveTo(p.x + 25, p.y + 10 + bounce, p.x + 28, p.y + 25 + bounce); // Back
       ctx.lineTo(p.x + 30 - (isMoving ? 5 : 0), p.y + p.h); // Bottom back
       ctx.lineTo(p.x + 5 + (isMoving ? 5 : 0), p.y + p.h); // Bottom front
       ctx.quadraticCurveTo(p.x - 2, p.y + 20 + bounce, p.x + 10, p.y + 5 + bounce); // Front/Hood
    } else {
       // Facing Left
       ctx.moveTo(p.x + p.w - 10, p.y + 5 + bounce); 
       ctx.quadraticCurveTo(p.x + p.w - 25, p.y + 10 + bounce, p.x + p.w - 28, p.y + 25 + bounce);
       ctx.lineTo(p.x + p.w - 30 + (isMoving ? 5 : 0), p.y + p.h);
       ctx.lineTo(p.x + p.w - 5 - (isMoving ? 5 : 0), p.y + p.h);
       ctx.quadraticCurveTo(p.x + p.w + 2, p.y + 20 + bounce, p.x + p.w - 10, p.y + 5 + bounce);
    }
    ctx.fill();

    // Hood Shadow (Face area)
    ctx.fillStyle = '#000';
    ctx.beginPath();
    const hoodX = facingRight ? p.x + 18 : p.x + 2;
    const hoodY = p.y + 10 + bounce;
    ctx.arc(hoodX, hoodY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Eye
    ctx.shadowBlur = 5;
    ctx.shadowColor = '#3b82f6';
    ctx.fillStyle = '#60a5fa';
    const eyeX = facingRight ? p.x + 20 : p.x + 6;
    ctx.beginPath();
    ctx.arc(eyeX, hoodY, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Reset shadow
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
  };

  const drawPortal = (ctx: CanvasRenderingContext2D, g: Rect, color: string) => {
    const cx = g.x + g.w / 2;
    const cy = g.y + g.h / 2;
    const time = frameCountRef.current * 0.05;

    // Outer glow
    ctx.shadowBlur = 20;
    ctx.shadowColor = color;
    
    // Swirling rings
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const radiusX = (g.w / 2) - (i * 5);
      const radiusY = (g.h / 2) - (i * 5);
      const rotation = time * (i % 2 === 0 ? 1 : -1) + (i * Math.PI / 3);
      
      ctx.ellipse(cx, cy, Math.max(5, radiusX), Math.max(10, radiusY), rotation, 0, Math.PI * 2);
      ctx.stroke();
    }
    
    // Inner Core
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx, cy, 5 + Math.sin(time * 2) * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
  };

  const drawTrophy = (ctx: CanvasRenderingContext2D, t: Entity) => {
    const cx = t.x + t.w / 2;
    const cy = t.y + t.h / 2;
    const bounce = Math.sin(frameCountRef.current * 0.1) * 5;

    // Golden Glow
    ctx.shadowBlur = 30;
    ctx.shadowColor = '#fbbf24';
    
    // Trophy Cup Shape
    ctx.fillStyle = '#f59e0b'; // Amber 500
    
    // Base
    ctx.fillRect(cx - 10, cy + 15 + bounce, 20, 5);
    // Stem
    ctx.fillRect(cx - 3, cy + 5 + bounce, 6, 10);
    // Cup
    ctx.beginPath();
    ctx.arc(cx, cy + bounce, 15, 0, Math.PI, false);
    ctx.fill();
    
    // Handles
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 15, cy + bounce, 8, -Math.PI/2, Math.PI/2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 15, cy + bounce, 8, Math.PI/2, -Math.PI/2);
    ctx.stroke();

    // Music Note Icon on Cup
    ctx.fillStyle = '#fff';
    ctx.font = '16px serif';
    ctx.fillText("♫", cx - 6, cy + bounce + 5);

    ctx.shadowBlur = 0;

    // Text "TROFEU"
    ctx.fillStyle = '#fff';
    ctx.font = '8px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText("TROFÉU", cx, cy - 25 + bounce);
    ctx.textAlign = 'left'; // Reset
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Platforms
    ctx.fillStyle = COLOR_GROUND;
    platformsRef.current.forEach(p => {
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#334155';
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      // Texture dots
      ctx.fillStyle = '#1e293b';
      for(let i=0; i<p.w; i+=20) {
         if(i % 40 === 0) ctx.fillRect(p.x + i + 5, p.y + 5, 4, 4);
      }
      ctx.fillStyle = COLOR_GROUND;
    });

    // Draw Lava
    ctx.fillStyle = COLOR_LAVA;
    lavaRef.current.forEach(l => {
      ctx.fillRect(l.x, l.y, l.w, l.h);
      // Lava glow
      ctx.fillStyle = '#fca5a5';
      const bubbleX = l.x + (frameCountRef.current * 2) % l.w;
      ctx.fillRect(bubbleX, l.y + 2, 10, 4);
    });

    // Draw Portal/Goal
    if (goalRef.current) {
      // Level 1: Green, Level 2: Purple
      const portalColor = level === 1 ? '#10b981' : '#a855f7';
      drawPortal(ctx, goalRef.current, portalColor);
    }

    // Draw Boss
    const boss = bossRef.current;
    if (boss && boss.state !== 'DEAD') {
      // Aura
      const gradient = ctx.createRadialGradient(
        boss.x + boss.w/2, boss.y + boss.h/2, 10,
        boss.x + boss.w/2, boss.y + boss.h/2, 70
      );
      gradient.addColorStop(0, COLOR_BOSS_CORE);
      gradient.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(boss.x + boss.w/2, boss.y + boss.h/2, 70, 0, Math.PI * 2);
      ctx.fill();

      // Burning Core
      ctx.fillStyle = '#fff';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#f97316';
      ctx.fillRect(boss.x + 15, boss.y + 15, boss.w - 30, boss.h - 30);
      ctx.shadowBlur = 0;
      
      // Angry Face
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 4;
      ctx.beginPath();
      // Eyes
      ctx.moveTo(boss.x + 20, boss.y + 35);
      ctx.lineTo(boss.x + 35, boss.y + 45);
      ctx.moveTo(boss.x + 60, boss.y + 35);
      ctx.lineTo(boss.x + 45, boss.y + 45);
      ctx.stroke();
      
      // Mouth
      ctx.beginPath();
      ctx.arc(boss.x + 40, boss.y + 55, 10, Math.PI, 0);
      ctx.stroke();
    }

    // Draw Album Drop (Trophy)
    const album = albumRef.current;
    if (album) {
       drawTrophy(ctx, album);
    }

    // Draw Particles
    particlesRef.current.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.globalAlpha = 1.0;
    });

    // Draw Player (Cloaked)
    drawCloakedFigure(ctx, playerRef.current);

  }, [level]);

  const loop = useCallback(() => {
    update();
    draw();
    requestRef.current = requestAnimationFrame(loop);
  }, [update, draw]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  return (
    <canvas 
      ref={canvasRef} 
      width={CANVAS_WIDTH} 
      height={CANVAS_HEIGHT}
      className="border-4 border-gray-800 rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-gray-900 mx-auto block"
    />
  );
};

export default GameEngine;