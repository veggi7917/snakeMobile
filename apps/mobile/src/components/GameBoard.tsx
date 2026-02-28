import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo, useMemo, useRef } from 'react';
import { Image, PanResponder, StyleSheet, View } from 'react-native';
import { POWER_VISUALS } from '../game/powerVisuals';
import type { ActivePower, Cell, Egg, Vector } from '../game/types';
import { colors } from '../theme/colors';

type SnakeShape = 'CIRCLE' | 'ROUNDED' | 'SQUARE';

type GameBoardProps = {
  boardSize: number;
  snake: Cell[];
  eggs: Egg[];
  heading: Vector;
  boardWidth: number;
  boardHeight: number;
  snakeColor: string;
  snakeShape: SnakeShape;
  bubbleImageUri: string | null;
  activePowers: ActivePower[];
  onSteer: (vector: Vector) => void;
};

function borderRadiusForShape(shape: SnakeShape, radius: number): number {
  if (shape === 'SQUARE') {
    return 4;
  }

  if (shape === 'ROUNDED') {
    return radius * 0.4;
  }

  return 999;
}

export const GameBoard = memo(function GameBoard({
  boardSize,
  snake,
  eggs,
  heading,
  boardWidth,
  boardHeight,
  snakeColor,
  snakeShape,
  bubbleImageUri,
  activePowers,
  onSteer
}: GameBoardProps) {
  const pxPerUnitX = boardWidth / boardSize;
  const pxPerUnitY = boardHeight / boardSize;
  const unitPx = Math.min(pxPerUnitX, pxPerUnitY);
  const segmentRadiusPx = unitPx * 0.42;
  const segmentSize = segmentRadiusPx * 2;
  const segmentRadius = borderRadiusForShape(snakeShape, segmentRadiusPx);
  const poweredMagnet = activePowers.some((power) => power.type === 'MAGNET');
  const poweredShield = activePowers.some((power) => power.type === 'SHIELD');
  const gestureStartRef = useRef<{ x: number; y: number } | null>(null);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          gestureStartRef.current = {
            x: event.nativeEvent.locationX,
            y: event.nativeEvent.locationY
          };
        },
        onPanResponderMove: (event) => {
          const start = gestureStartRef.current;
          if (!start) {
            return;
          }

          const dx = event.nativeEvent.locationX - start.x;
          const dy = event.nativeEvent.locationY - start.y;
          const length = Math.hypot(dx, dy);

          if (length > 5) {
            onSteer({ x: dx / length, y: dy / length });
          }
        },
        onPanResponderRelease: () => {
          gestureStartRef.current = null;
        },
        onPanResponderTerminate: () => {
          gestureStartRef.current = null;
        }
      }),
    [onSteer]
  );

  return (
    <View style={[styles.board, { width: boardWidth, height: boardHeight }]} {...responder.panHandlers}>
      {eggs.map((egg) => {
        const eggRadiusPx = egg.radius * unitPx;
        const eggSizePx = eggRadiusPx * 2;
        const powerVisual = egg.powerType ? POWER_VISUALS[egg.powerType] : null;

        return (
          <View
            key={egg.id}
            style={[
              styles.egg,
              {
                left: egg.position.x * pxPerUnitX - eggRadiusPx,
                top: egg.position.y * pxPerUnitY - eggRadiusPx,
                width: eggSizePx,
                height: eggSizePx,
                backgroundColor:
                  egg.kind === 'POWER' ? powerVisual?.color ?? colors.bigEgg : egg.kind === 'BIG' ? colors.bigEgg : colors.food,
                borderColor:
                  egg.kind === 'POWER'
                    ? '#ffffff'
                    : egg.kind === 'BIG'
                      ? colors.bigEggBorder
                      : colors.foodCore,
                shadowColor: egg.kind === 'POWER' ? powerVisual?.color ?? '#fff' : egg.kind === 'BIG' ? colors.bigEgg : colors.food
              }
            ]}
          >
            {egg.kind === 'POWER' && powerVisual ? (
              <MaterialCommunityIcons
                name={powerVisual.icon as never}
                size={Math.max(eggSizePx * 0.55, 11)}
                color="#ffffff"
              />
            ) : (
              <View
                style={[
                  styles.eggCore,
                  {
                    width: eggSizePx * 0.45,
                    height: eggSizePx * 0.45,
                    backgroundColor: colors.foodCore
                  }
                ]}
              />
            )}
          </View>
        );
      })}

      {snake.map((segment, index) => {
        const isHead = index === 0;

        return (
          <View
            key={`snake-${index}`}
            style={[
              styles.segment,
              {
                left: segment.x * pxPerUnitX - segmentRadiusPx,
                top: segment.y * pxPerUnitY - segmentRadiusPx,
                width: segmentSize,
                height: segmentSize,
                borderRadius: segmentRadius,
                backgroundColor: snakeColor,
                borderColor: isHead ? '#e3ffe4' : '#0e6f34',
                shadowOpacity: isHead ? 0.5 : 0.28,
                shadowColor: snakeColor
              }
            ]}
          >
            {bubbleImageUri && (
              <Image
                source={{ uri: bubbleImageUri }}
                style={{
                  ...StyleSheet.absoluteFillObject,
                  borderRadius: segmentRadius,
                  opacity: isHead ? 0.85 : 0.72
                }}
                resizeMode="cover"
              />
            )}
            <View
              style={[
                styles.segmentShine,
                {
                  width: segmentRadiusPx * 0.9,
                  height: segmentRadiusPx * 0.32,
                  borderRadius: segmentRadius
                }
              ]}
            />
            {isHead && (
              <>
                {poweredMagnet && <View style={[styles.effectRing, { borderColor: POWER_VISUALS.MAGNET.color }]} />}
                {poweredShield && <View style={[styles.effectRing, { borderColor: POWER_VISUALS.SHIELD.color, borderWidth: 2.5 }]} />}
                <View
                  style={[
                    styles.eye,
                    {
                      left: segmentRadiusPx + heading.x * segmentRadiusPx * 0.33 - segmentRadiusPx * 0.42,
                      top: segmentRadiusPx + heading.y * segmentRadiusPx * 0.33 - segmentRadiusPx * 0.48,
                      width: segmentRadiusPx * 0.25,
                      height: segmentRadiusPx * 0.25
                    }
                  ]}
                >
                  <View style={styles.pupil} />
                </View>
                <View
                  style={[
                    styles.eye,
                    {
                      left: segmentRadiusPx + heading.x * segmentRadiusPx * 0.33 + segmentRadiusPx * 0.17,
                      top: segmentRadiusPx + heading.y * segmentRadiusPx * 0.33 - segmentRadiusPx * 0.48,
                      width: segmentRadiusPx * 0.25,
                      height: segmentRadiusPx * 0.25
                    }
                  ]}
                >
                  <View style={styles.pupil} />
                </View>
              </>
            )}
          </View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  board: {
    position: 'relative',
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: '#0d1a22',
    borderRadius: 16,
    overflow: 'hidden'
  },
  egg: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 3,
    justifyContent: 'center',
    alignItems: 'center'
  },
  eggCore: {
    borderRadius: 999,
    opacity: 0.95
  },
  segment: {
    position: 'absolute',
    borderWidth: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 6,
    elevation: 2
  },
  segmentShine: {
    marginTop: 1.5,
    backgroundColor: '#f4fff5',
    opacity: 0.45
  },
  eye: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#f3fff6',
    justifyContent: 'center',
    alignItems: 'center'
  },
  pupil: {
    width: '45%',
    height: '45%',
    borderRadius: 999,
    backgroundColor: '#0b1210'
  },
  effectRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 2,
    opacity: 0.65
  }
});
