import { describe, expect, it } from 'vitest';
import { createInitialState, setStatus, steerSnake, stepGame } from '../game/engine';

describe('snake engine', () => {
  it('moves snake with analog heading', () => {
    const initial = setStatus(createInitialState(12), 'RUNNING');
    const steered = steerSnake(initial, { x: 0.5, y: 0.5 });
    const next = stepGame(steered);

    expect(next.snake[0]!.x).toBeGreaterThan(initial.snake[0]!.x);
    expect(next.snake[0]!.y).toBeGreaterThan(initial.snake[0]!.y);
  });

  it('wraps through board walls', () => {
    const initial = createInitialState(8);
    const custom = {
      ...initial,
      status: 'RUNNING' as const,
      snake: [
        { x: 7.9, y: 2 },
        { x: 7.2, y: 2 },
        { x: 6.5, y: 2 }
      ],
      eggs: []
    };

    const next = stepGame(custom);

    expect(next.status).toBe('RUNNING');
    expect(next.snake[0]!.x).toBeLessThan(1);
  });

  it('spawns multiple eggs including power eggs', () => {
    const state = createInitialState(20);

    expect(state.eggs.length).toBe(5);
    expect(state.eggs.some((egg) => egg.kind === 'POWER')).toBe(true);
  });
});
