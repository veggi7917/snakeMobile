import {
  BIG_EGG_CHANCE,
  BIG_EGG_RADIUS,
  BIG_EGG_REWARD,
  BOARD_SIZE,
  EGG_COUNT,
  INITIAL_SEGMENTS,
  LEVEL_EVERY_POINTS,
  MAGNET_EAT_BONUS_RADIUS,
  MAGNET_PULL_PER_TICK,
  MIN_SPEED_MS,
  MOVE_PER_TICK,
  POWER_DURATION_TICKS,
  POWER_EGG_CHANCE,
  POWER_EGG_RADIUS,
  POWER_EGG_REWARD,
  SEGMENT_SPACING,
  SMALL_EGG_RADIUS,
  SMALL_EGG_REWARD,
  SPEED_STEP_MS,
  START_SPEED_MS
} from './constants';
import type { ActivePower, Cell, Egg, EggKind, GameState, PowerType, Vector } from './types';

function randomFloat(maxExclusive: number): number {
  return Math.random() * maxExclusive;
}

function normalizeVector(vector: Vector): Vector {
  const length = Math.hypot(vector.x, vector.y);
  if (length < 1e-6) {
    return { x: 1, y: 0 };
  }

  return {
    x: vector.x / length,
    y: vector.y / length
  };
}

function blendHeading(current: Vector, target: Vector): Vector {
  return normalizeVector({
    x: current.x + (target.x - current.x) * 0.45,
    y: current.y + (target.y - current.y) * 0.45
  });
}

function wrapValue(value: number, boardSize: number): number {
  return ((value % boardSize) + boardSize) % boardSize;
}

function wrapCell(cell: Cell, boardSize: number): Cell {
  return {
    x: wrapValue(cell.x, boardSize),
    y: wrapValue(cell.y, boardSize)
  };
}

function torusDelta(from: number, to: number, boardSize: number): number {
  let delta = to - from;
  if (delta > boardSize / 2) {
    delta -= boardSize;
  } else if (delta < -boardSize / 2) {
    delta += boardSize;
  }

  return delta;
}

function torusDistance(a: Cell, b: Cell, boardSize: number): number {
  const dx = torusDelta(a.x, b.x, boardSize);
  const dy = torusDelta(a.y, b.y, boardSize);
  return Math.hypot(dx, dy);
}

function hasPower(state: GameState, type: PowerType): boolean {
  return state.activePowers.some((power) => power.type === type && power.ticksLeft > 0);
}

function upsertPower(activePowers: ActivePower[], type: PowerType): ActivePower[] {
  const idx = activePowers.findIndex((power) => power.type === type);
  if (idx === -1) {
    return [...activePowers, { type, ticksLeft: POWER_DURATION_TICKS }];
  }

  return activePowers.map((power, i) =>
    i === idx ? { ...power, ticksLeft: Math.max(power.ticksLeft, POWER_DURATION_TICKS) } : power
  );
}

function tickPowers(activePowers: ActivePower[]): ActivePower[] {
  return activePowers
    .map((power) => ({ ...power, ticksLeft: power.ticksLeft - 1 }))
    .filter((power) => power.ticksLeft > 0);
}

function randomPowerType(): PowerType {
  const powers: PowerType[] = ['MAGNET', 'SPEED_BOOST', 'SHIELD', 'DOUBLE_SCORE', 'SHRINK'];
  return powers[Math.floor(Math.random() * powers.length)]!;
}

function nextHead(head: Cell, heading: Vector, boardSize: number, speedMultiplier: number): Cell {
  return wrapCell(
    {
      x: head.x + heading.x * MOVE_PER_TICK * speedMultiplier,
      y: head.y + heading.y * MOVE_PER_TICK * speedMultiplier
    },
    boardSize
  );
}

function followSegment(lead: Cell, current: Cell, boardSize: number): Cell {
  const dx = torusDelta(current.x, lead.x, boardSize);
  const dy = torusDelta(current.y, lead.y, boardSize);
  const distance = Math.hypot(dx, dy);

  if (distance <= SEGMENT_SPACING || distance < 1e-6) {
    return current;
  }

  const move = (distance - SEGMENT_SPACING) * 0.75;
  return wrapCell(
    {
      x: current.x + (dx / distance) * move,
      y: current.y + (dy / distance) * move
    },
    boardSize
  );
}

function collidesWithBody(head: Cell, snake: Cell[], boardSize: number): boolean {
  for (let i = 5; i < snake.length; i += 1) {
    if (torusDistance(head, snake[i]!, boardSize) < 0.42) {
      return true;
    }
  }

  return false;
}

function computeLevel(score: number): number {
  return Math.floor(score / LEVEL_EVERY_POINTS) + 1;
}

function computeSpeed(level: number, speedBoost: boolean): number {
  const base = Math.max(START_SPEED_MS - (level - 1) * SPEED_STEP_MS, MIN_SPEED_MS);
  return speedBoost ? Math.max(MIN_SPEED_MS, Math.floor(base * 0.68)) : base;
}

function eggProps(kind: EggKind, powerType?: PowerType): Pick<Egg, 'kind' | 'radius' | 'reward' | 'powerType'> {
  if (kind === 'BIG') {
    return {
      kind,
      radius: BIG_EGG_RADIUS,
      reward: BIG_EGG_REWARD
    };
  }

  if (kind === 'POWER') {
    return {
      kind,
      radius: POWER_EGG_RADIUS,
      reward: POWER_EGG_REWARD,
      powerType: powerType ?? randomPowerType()
    };
  }

  return {
    kind,
    radius: SMALL_EGG_RADIUS,
    reward: SMALL_EGG_REWARD
  };
}

function randomEggKind(): EggKind {
  const r = Math.random();
  if (r < POWER_EGG_CHANCE) {
    return 'POWER';
  }

  if (r < POWER_EGG_CHANCE + BIG_EGG_CHANCE) {
    return 'BIG';
  }

  return 'SMALL';
}

function spawnEgg(
  boardSize: number,
  snake: Cell[],
  eggs: Egg[],
  forceKind?: EggKind,
  forcedPowerType?: PowerType
): Egg {
  const kind = forceKind ?? randomEggKind();
  const props = eggProps(kind, forcedPowerType);

  for (let attempt = 0; attempt < 80; attempt += 1) {
    const candidate: Cell = {
      x: randomFloat(boardSize),
      y: randomFloat(boardSize)
    };

    const nearSnake = snake.some((segment) => torusDistance(segment, candidate, boardSize) < 1.1);
    const nearEgg = eggs.some(
      (egg) => torusDistance(egg.position, candidate, boardSize) < egg.radius + props.radius + 0.55
    );

    if (!nearSnake && !nearEgg) {
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        position: candidate,
        ...props
      };
    }
  }

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    position: { x: randomFloat(boardSize), y: randomFloat(boardSize) },
    ...props
  };
}

function ensureEggs(state: GameState, eggs: Egg[]): Egg[] {
  const next = [...eggs];

  while (next.length < EGG_COUNT) {
    const needsPower = !next.some((egg) => egg.kind === 'POWER');
    const egg = spawnEgg(state.boardSize, state.snake, next, needsPower ? 'POWER' : undefined);
    next.push(egg);
  }

  return next;
}

function computeInitialSegments(boardSize: number): number {
  const maxSafeSegments = Math.floor(boardSize / SEGMENT_SPACING) - 2;
  return Math.max(8, Math.min(INITIAL_SEGMENTS, maxSafeSegments));
}

function buildInitialSnake(boardSize: number, initialSegments: number): Cell[] {
  const center = boardSize / 2;
  return Array.from({ length: initialSegments }, (_, index) => ({
    x: center - index * SEGMENT_SPACING,
    y: center
  }));
}

function applyMagnet(eggs: Egg[], head: Cell, boardSize: number): Egg[] {
  return eggs.map((egg) => {
    if (egg.kind === 'POWER') {
      return egg;
    }

    const dx = torusDelta(egg.position.x, head.x, boardSize);
    const dy = torusDelta(egg.position.y, head.y, boardSize);
    const distance = Math.hypot(dx, dy);

    if (distance < 1e-6 || distance > 6.5) {
      return egg;
    }

    const pull = Math.min(MAGNET_PULL_PER_TICK, distance * 0.4);
    return {
      ...egg,
      position: wrapCell(
        {
          x: egg.position.x + (dx / distance) * pull,
          y: egg.position.y + (dy / distance) * pull
        },
        boardSize
      )
    };
  });
}

function applyShrink(targetSegments: number): number {
  return Math.max(8, Math.floor(targetSegments * 0.75));
}

export function createInitialState(boardSize = BOARD_SIZE): GameState {
  const initialSegments = computeInitialSegments(boardSize);
  const snake = buildInitialSnake(boardSize, initialSegments);

  const initialState: GameState = {
    boardSize,
    snake,
    heading: { x: 1, y: 0 },
    targetHeading: { x: 1, y: 0 },
    eggs: [],
    activePowers: [],
    score: 0,
    level: 1,
    speedMs: START_SPEED_MS,
    status: 'IDLE',
    tick: 0,
    targetSegments: initialSegments
  };

  return {
    ...initialState,
    eggs: ensureEggs(initialState, [])
  };
}

export function steerSnake(state: GameState, vector: Vector): GameState {
  if (state.status === 'GAME_OVER') {
    return state;
  }

  return {
    ...state,
    targetHeading: normalizeVector(vector)
  };
}

export function setStatus(state: GameState, status: GameState['status']): GameState {
  return {
    ...state,
    status
  };
}

export function stepGame(state: GameState): GameState {
  if (state.status !== 'RUNNING') {
    return state;
  }

  const speedBoost = hasPower(state, 'SPEED_BOOST');
  const shield = hasPower(state, 'SHIELD');
  const magnet = hasPower(state, 'MAGNET');
  const doubleScore = hasPower(state, 'DOUBLE_SCORE');

  const heading = blendHeading(state.heading, state.targetHeading);
  const head = state.snake[0]!;
  const nextHeadCell = nextHead(head, heading, state.boardSize, speedBoost ? 1.25 : 1);
  const collidedWithBody = collidesWithBody(nextHeadCell, state.snake, state.boardSize);

  if (collidedWithBody) {
    if (!shield) {
      return {
        ...state,
        heading,
        status: 'GAME_OVER'
      };
    }
  }

  const nextSnake: Cell[] = [nextHeadCell];
  for (let i = 1; i < state.snake.length; i += 1) {
    nextSnake.push(followSegment(nextSnake[i - 1]!, state.snake[i]!, state.boardSize));
  }

  const eggsAfterMagnet = magnet ? applyMagnet(state.eggs, nextHeadCell, state.boardSize) : state.eggs;
  const eatRadiusBonus = magnet ? MAGNET_EAT_BONUS_RADIUS : 0;

  const eatenEggs = eggsAfterMagnet.filter(
    (egg) => torusDistance(nextHeadCell, egg.position, state.boardSize) <= egg.radius + 0.32 + eatRadiusBonus
  );

  let nextTargetSegments = state.targetSegments;
  let nextPowers = tickPowers(state.activePowers);
  if (collidedWithBody && shield) {
    nextPowers = nextPowers.filter((power) => power.type !== 'SHIELD');
  }

  for (const egg of eatenEggs) {
    if (egg.kind === 'POWER' && egg.powerType) {
      if (egg.powerType === 'SHRINK') {
        nextTargetSegments = applyShrink(nextTargetSegments);
      } else if (egg.powerType === 'SHIELD') {
        nextPowers = upsertPower(nextPowers, 'SHIELD');
      } else {
        nextPowers = upsertPower(nextPowers, egg.powerType);
      }
    }
  }

  const baseReward = eatenEggs.reduce((sum, egg) => sum + egg.reward, 0);
  const reward = doubleScore ? baseReward * 2 : baseReward;

  nextTargetSegments += reward * 2;

  if (nextSnake.length > nextTargetSegments) {
    nextSnake.length = nextTargetSegments;
  }
  while (nextSnake.length < nextTargetSegments) {
    nextSnake.push(nextSnake[nextSnake.length - 1]!);
  }

  const remainingEggs = eggsAfterMagnet.filter((egg) => !eatenEggs.some((eaten) => eaten.id === egg.id));
  const nextScore = state.score + reward;
  const nextLevel = computeLevel(nextScore);

  const provisionalState: GameState = {
    ...state,
    snake: nextSnake,
    heading,
    score: nextScore,
    level: nextLevel,
    speedMs: computeSpeed(nextLevel, nextPowers.some((power) => power.type === 'SPEED_BOOST')),
    tick: state.tick + 1,
    targetSegments: nextTargetSegments,
    eggs: remainingEggs,
    activePowers: nextPowers
  };

  return {
    ...provisionalState,
    eggs: ensureEggs(provisionalState, remainingEggs)
  };
}
