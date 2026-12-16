// Lógica mínima: turnos, dado d6, movimiento casilla a casilla y efectos simples.

const CHARACTERS = [
  { id: 'wukong', name: 'Sun Wukong',     origin: 'China',   emoji: '🐒', color: '#d62828', human: true },
  { id: 'lisa',   name: 'La Gioconda',    origin: 'Italia',  emoji: '🖼️', color: '#3a86ff' },
  { id: 'quetz',  name: 'Quetzalcóatl',   origin: 'México',  emoji: '🐍', color: '#2a9d8f' },
  { id: 'anubis', name: 'Anubis',         origin: 'Egipto',  emoji: '🐺', color: '#6a4c93' },
];

const MAX_HP = 10;
const STEP_MS = 220;

const tiles = buildBoard();
const lastIndex = tiles.length - 1;

let players = [];
let current = 0;
let busy = false;
let finished = false;

const $board = document.getElementById('board');
const $die = document.getElementById('die');
const $roll = document.getElementById('roll-btn');
const $turn = document.getElementById('turn-label');
const $players = document.getElementById('players');
const $log = document.getElementById('log');
const $auto = document.getElementById('auto-bots');

// ---------- Render ----------

function renderBoard() {
  $board.style.gridTemplateColumns = `repeat(${BOARD_COLS}, 1fr)`;
  $board.style.gridTemplateRows = `repeat(${BOARD_ROWS}, 1fr)`;
  $board.innerHTML = '';
  for (const t of tiles) {
    const el = document.createElement('div');
    el.className = `tile tile-${t.type}`;
    el.style.gridRow = t.row + 1;
    el.style.gridColumn = t.col + 1;
    el.style.setProperty('--region', t.region.color);
    el.title = `${t.index}: ${TILE_TYPES[t.type].label} · ${t.region.name}`;
    el.dataset.index = t.index;
    el.innerHTML = `
      <span class="num">${t.index}</span>
      <span class="icon">${TILE_TYPES[t.type].icon}</span>
      <div class="tokens"></div>`;
    $board.appendChild(el);
  }
}

function renderTokens() {
  document.querySelectorAll('.tokens').forEach(t => (t.innerHTML = ''));
  for (const p of players) {
    const slot = $board.querySelector(`.tile[data-index="${p.pos}"] .tokens`);
    const tok = document.createElement('div');
    tok.className = 'token' + (players[current] === p ? ' active' : '');
    tok.style.background = p.color;
    tok.textContent = p.emoji;
    tok.title = p.name;
    slot.appendChild(tok);
  }
}

function renderPlayers() {
  $players.innerHTML = '';
  players.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = i === current ? 'active' : '';
    const hpPct = (p.hp / MAX_HP) * 100;
    li.innerHTML = `
      <span class="chip" style="background:${p.color}">${p.emoji}</span>
      <div class="info">
        <strong>${p.name}</strong> <small>${p.origin}${p.human ? ' · tú' : ' · bot'}</small>
        <div class="hp"><div style="width:${hpPct}%"></div></div>
        <small>Casilla ${p.pos} · Vida ${p.hp}/${MAX_HP} · Ecos ${p.ecos}</small>
      </div>`;
    $players.appendChild(li);
  });
  const p = players[current];
  $turn.textContent = finished ? 'Partida terminada' : `Turno de ${p.name}`;
  $roll.disabled = busy || finished || (!p.human && $auto.checked);
}

function log(msg) {
  const li = document.createElement('li');
  li.textContent = msg;
  $log.prepend(li);
}

function renderAll() {
  renderTokens();
  renderPlayers();
}

// ---------- Movimiento ----------

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Mueve paso a paso. steps puede ser negativo. Rebota al pasarse de la meta.
async function moveBy(p, steps) {
  const dir = Math.sign(steps);
  let remaining = Math.abs(steps);
  let d = dir;
  while (remaining > 0) {
    if (p.pos + d > lastIndex) d = -1; // rebote: hay que caer exacto
    if (p.pos + d < 0) break;
    p.pos += d;
    remaining--;
    renderTokens();
    pulse(p.pos);
    await sleep(STEP_MS);
  }
}

function pulse(index) {
  const el = $board.querySelector(`.tile[data-index="${index}"]`);
  el.classList.remove('step');
  void el.offsetWidth;
  el.classList.add('step');
}

async function applyTile(p) {
  const t = tiles[p.pos];
  switch (t.type) {
    case 'eco':
      p.ecos++;
      log(`${p.name} encuentra un Eco en ${t.region.name} (total ${p.ecos}).`);
      break;
    case 'fight': {
      const roll = rollDie();
      const dmg = roll <= 2 ? 3 : roll <= 4 ? 1 : 0;
      p.hp = Math.max(0, p.hp - dmg);
      log(`${p.name} lucha contra el Olvido (dado ${roll}): ${dmg ? `pierde ${dmg} de vida` : '¡lo vence sin daño!'}.`);
      if (p.hp === 0) {
        log(`${p.name} cae y vuelve al Archivo con la vida llena.`);
        await sleep(STEP_MS);
        p.hp = MAX_HP;
        await moveTo(p, 0);
      }
      break;
    }
    case 'rest':
      p.hp = Math.min(MAX_HP, p.hp + 2);
      log(`${p.name} descansa y recupera vida (${p.hp}/${MAX_HP}).`);
      break;
    case 'jump':
      log(`${p.name} entra en un portal y avanza 3.`);
      await sleep(STEP_MS);
      await moveBy(p, 3);
      break;
    case 'back':
      log(`${p.name} se pierde en la niebla y retrocede 2.`);
      await sleep(STEP_MS);
      await moveBy(p, -2);
      break;
  }
}

async function moveTo(p, index) {
  await moveBy(p, index - p.pos);
}

// ---------- Turnos ----------

function rollDie() {
  return 1 + Math.floor(Math.random() * 6);
}

async function playTurn() {
  if (busy || finished) return;
  busy = true;
  renderPlayers();

  const p = players[current];
  const roll = rollDie();
  $die.textContent = roll;
  $die.classList.remove('roll');
  void $die.offsetWidth;
  $die.classList.add('roll');
  log(`${p.name} tira el dado: ${roll}.`);
  await sleep(350);

  await moveBy(p, roll);
  await applyTile(p);

  if (p.pos === lastIndex) {
    finished = true;
    log(`🌍 ¡${p.name} llega a la Ciudad final y gana con ${p.ecos} Ecos!`);
  } else {
    current = (current + 1) % players.length;
  }

  busy = false;
  renderAll();
  maybeBotTurn();
}

function maybeBotTurn() {
  const p = players[current];
  if (!finished && !p.human && $auto.checked) {
    setTimeout(playTurn, 600);
  }
}

function reset() {
  players = CHARACTERS.map(c => ({ ...c, human: !!c.human, pos: 0, hp: MAX_HP, ecos: 0 }));
  current = 0;
  finished = false;
  busy = false;
  $log.innerHTML = '';
  $die.textContent = '–';
  log('Los Custodios salen del Archivo. ¡Llega primero a la Ciudad final!');
  renderBoard();
  renderAll();
}

$roll.addEventListener('click', playTurn);
document.getElementById('reset-btn').addEventListener('click', reset);
$auto.addEventListener('change', () => { renderPlayers(); maybeBotTurn(); });
document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !$roll.disabled) { e.preventDefault(); playTurn(); }
});

reset();
