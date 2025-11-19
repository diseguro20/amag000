export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Entity extends Rect {
  vx: number;
  vy: number;
  color: string;
  isGrounded: boolean;
  id?: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export interface Boss extends Entity {
  hp: number;
  maxHp: number;
  state: 'IDLE' | 'ATTACK' | 'HURT' | 'DEAD';
  timer: number;
  direction: number;
}

export interface GameState {
  level: number;
  isPlaying: boolean;
  isGameOver: boolean;
  isVictory: boolean;
  bossHp: number;
  maxBossHp: number;
}

export type KeyMap = { [key: string]: boolean };