
// Physics
export const GRAVITY = 0.6;
export const FRICTION = 0.8;
export const PLAYER_SPEED = 6;
export const JUMP_FORCE = -16;
export const TERMINAL_VELOCITY = 15;

// Dimensions
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const TILE_SIZE = 40;

// Colors
export const COLOR_PLAYER = '#3b82f6'; // Blue lead
export const COLOR_GROUND = '#334155';
export const COLOR_LAVA = '#ef4444';
export const COLOR_BOSS_CORE = '#f97316'; // Orange soul
export const COLOR_ALBUM = '#fbbf24'; // Golden album

// Assets

// ==================================================================================
// ÁREA DE CONFIGURAÇÃO DE MÚSICA
// ==================================================================================
// Substitua a string abaixo pelo link da sua música.
// Opção 1 (Arquivo Local): Coloque o arquivo .mp3 na pasta pública e use "./nome.mp3"
// Opção 2 (Link Externo): Use um link direto (ex: "https://krsdev.site/segd.mp3")
// ==================================================================================

export const AMAGO_THEME_URL = "https://krsdev.site/segd.mp3"; 

// ==================================================================================

// Fallback SFX (usando assets genéricos para o jogo funcionar caso não tenha os arquivos locais)
export const JUMP_SFX = "https://commondatastorage.googleapis.com/codeskulptor-assets/jump.ogg";
export const HIT_SFX = "https://commondatastorage.googleapis.com/codeskulptor-assets/week7-brrring.m4a";
