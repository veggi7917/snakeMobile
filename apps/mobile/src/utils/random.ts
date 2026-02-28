import type { Cell } from '../game/types';

export function randomInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive);
}

export function randomFreeCell(boardSize: number, blocked: Cell[]): Cell {
  const blockedSet = new Set(blocked.map((c) => `${c.x},${c.y}`));
  const freeCells: Cell[] = [];

  for (let y = 0; y < boardSize; y += 1) {
    for (let x = 0; x < boardSize; x += 1) {
      if (!blockedSet.has(`${x},${y}`)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return { x: 0, y: 0 };
  }

  return freeCells[randomInt(freeCells.length)]!;
}
