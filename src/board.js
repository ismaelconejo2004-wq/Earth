// Definición del tablero: un camino en serpentina de casillas numeradas,
// dividido en regiones culturales. Todo es de prueba y fácil de cambiar.

const BOARD_COLS = 10;
const BOARD_ROWS = 6;

const REGIONS = [
  { name: 'Mediterráneo', color: '#e9c46a' },
  { name: 'Asia Oriental', color: '#e76f51' },
  { name: 'América',      color: '#2a9d8f' },
  { name: 'África',       color: '#f4a261' },
  { name: 'Norte',        color: '#8ab6d6' },
  { name: 'Oriente',      color: '#b08ed1' },
];

// Tipos de casilla. "effect" se aplica al caer en ella.
const TILE_TYPES = {
  start:  { icon: '🏛️', label: 'Archivo (salida)' },
  normal: { icon: '',   label: 'Camino' },
  eco:    { icon: '✨', label: 'Eco: encuentras un recuerdo' },
  fight:  { icon: '⚔️', label: 'Olvido: combate' },
  rest:   { icon: '⛲', label: 'Descanso: recuperas vida' },
  jump:   { icon: '🌀', label: 'Portal: avanzas 3' },
  back:   { icon: '🌫️', label: 'Niebla: retrocedes 2' },
  goal:   { icon: '🌍', label: 'Ciudad final' },
};

// Patrón de tipos que se repite por el camino (las 1ª y última se fijan aparte).
const PATTERN = ['normal', 'eco', 'normal', 'fight', 'normal', 'rest', 'normal', 'jump', 'eco', 'back'];

function buildBoard() {
  const total = BOARD_COLS * BOARD_ROWS;
  const tiles = [];
  for (let i = 0; i < total; i++) {
    // Serpentina empezando abajo a la izquierda.
    const rowFromBottom = Math.floor(i / BOARD_COLS);
    const posInRow = i % BOARD_COLS;
    const col = rowFromBottom % 2 === 0 ? posInRow : BOARD_COLS - 1 - posInRow;
    const row = BOARD_ROWS - 1 - rowFromBottom;

    let type = PATTERN[i % PATTERN.length];
    if (i === 0) type = 'start';
    if (i === total - 1) type = 'goal';

    const region = REGIONS[Math.floor(i / (total / REGIONS.length))];
    tiles.push({ index: i, row, col, type, region });
  }
  return tiles;
}
