import { create } from 'zustand';
import { createInitialState, setStatus, steerSnake, stepGame } from '../game/engine';
import type { GameState, Vector } from '../game/types';

type GameStore = {
  state: GameState;
  start: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  steer: (vector: Vector) => void;
  tick: () => void;
};

export const useGameStore = create<GameStore>((set) => ({
  state: createInitialState(),
  start: () => {
    set((store) => ({ state: setStatus(store.state, 'RUNNING') }));
  },
  pause: () => {
    set((store) => ({ state: setStatus(store.state, 'PAUSED') }));
  },
  resume: () => {
    set((store) => ({ state: setStatus(store.state, 'RUNNING') }));
  },
  restart: () => {
    set({ state: setStatus(createInitialState(), 'RUNNING') });
  },
  steer: (vector) => {
    set((store) => ({ state: steerSnake(store.state, vector) }));
  },
  tick: () => {
    set((store) => ({ state: stepGame(store.state) }));
  }
}));
