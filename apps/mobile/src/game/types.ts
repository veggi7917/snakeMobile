export type Cell = {
  x: number;
  y: number;
};

export type Vector = {
  x: number;
  y: number;
};

export type PowerType = 'MAGNET' | 'SPEED_BOOST' | 'SHIELD' | 'DOUBLE_SCORE' | 'SHRINK';

export type EggKind = 'SMALL' | 'BIG' | 'POWER';

export type Egg = {
  id: string;
  kind: EggKind;
  position: Cell;
  radius: number;
  reward: number;
  powerType?: PowerType;
};

export type ActivePower = {
  type: PowerType;
  ticksLeft: number;
};

export type GameStatus = 'IDLE' | 'RUNNING' | 'PAUSED' | 'GAME_OVER';

export type GameState = {
  boardSize: number;
  snake: Cell[];
  heading: Vector;
  targetHeading: Vector;
  eggs: Egg[];
  activePowers: ActivePower[];
  score: number;
  level: number;
  speedMs: number;
  status: GameStatus;
  tick: number;
  targetSegments: number;
};
