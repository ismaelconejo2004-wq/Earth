# Earth

RPG de tablero por casillas con cartas inspiradas en culturas de todo el mundo.

## Prototipo 0.1: tablero y fichas

Versión muy temprana para ver cómo funciona el tablero y el movimiento de las fichas.

- Tablero de 60 casillas en serpentina, dividido en 6 regiones culturales (una por fila).
- 4 Custodios: Sun Wukong (tú), La Gioconda, Quetzalcóatl y Anubis (bots).
- Dado d6; la ficha avanza casilla a casilla. Para ganar hay que caer exacto en la Ciudad final (si te pasas, rebotas).
- Casillas especiales: ✨ Eco (+1 Eco), ⚔️ Olvido (dado de combate, puedes perder vida), ⛲ Descanso (+2 vida), 🌀 Portal (+3), 🌫️ Niebla (−2).

### Cómo jugar

Abre `index.html` en el navegador (no necesita instalar nada). Pulsa **Tirar dado** o la barra espaciadora.
Desmarca "Bots juegan solos" para tirar también por los bots.

### Estructura

- `src/board.js`: tamaño, regiones y tipos de casilla.
- `src/game.js`: personajes, turnos, dado, movimiento y efectos.
- `src/style.css`: estilos.
