import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GameBoard } from './GameBoard';
import { useGameLoop } from '../hooks/useGameLoop';
import { useGameStore } from '../hooks/useGameStore';
import { POWER_VISUALS } from '../game/powerVisuals';
import { submitScore } from '../services/api';
import { getHighScore, setHighScore } from '../services/storage';
import { colors } from '../theme/colors';

const SNAKE_COLORS = ['#2ac458', '#ff6b6b', '#ffb703', '#00c2ff', '#b28dff', '#ffffff'];
const SHAPES = ['CIRCLE', 'ROUNDED', 'SQUARE'] as const;
type SnakeShape = (typeof SHAPES)[number];

export function GameScreen() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const queryClient = useQueryClient();
  const { state, pause, resume, restart, steer, tick } = useGameStore();

  const [highScore, setHighScoreState] = useState(0);
  const [playerName, setPlayerName] = useState('');
  const [snakeColor, setSnakeColor] = useState(SNAKE_COLORS[0]!);
  const [snakeShape, setSnakeShape] = useState<SnakeShape>('CIRCLE');
  const [bubbleImageUri, setBubbleImageUri] = useState<string | null>(null);

  const topHudHeight = 70;
  const bottomControlsHeight = 112;
  const verticalPadding = insets.top + insets.bottom + 20;
  const boardHeight = Math.max(220, height - verticalPadding - topHudHeight - bottomControlsHeight);
  const boardWidth = width - 8;

  const { mutate: submitScoreMutation, isError: isSubmitError } = useMutation({
    mutationFn: submitScore,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    }
  });

  const activePowers = useMemo(
    () =>
      state.activePowers.map((power) => ({
        ...POWER_VISUALS[power.type],
        key: `${power.type}-${power.ticksLeft}`,
        seconds: Math.ceil(power.ticksLeft / 30)
      })),
    [state.activePowers]
  );

  useEffect(() => {
    getHighScore().then(setHighScoreState).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (state.status !== 'GAME_OVER') {
      return;
    }

    const syncScores = async () => {
      if (state.score > highScore) {
        setHighScoreState(state.score);
        await setHighScore(state.score);
      }

      if (state.score > 0 && playerName.trim().length > 1) {
        submitScoreMutation({
          playerName: playerName.trim(),
          score: state.score
        });
      }
    };

    syncScores().catch(() => undefined);
  }, [highScore, playerName, state.score, state.status, submitScoreMutation]);

  useGameLoop({
    enabled: state.status === 'RUNNING',
    intervalMs: state.speedMs,
    onTick: tick
  });

  const pickBubbleImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow photo library access to use custom bubble pictures.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
      aspect: [1, 1]
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setBubbleImageUri(result.assets[0].uri);
    }
  };

  if (state.status === 'IDLE') {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}
      >
        <Pressable style={styles.startWrap} onPress={Keyboard.dismiss}>
          <Text style={styles.title}>Snake Platform</Text>
          <Text style={styles.startSubtitle}>Customize snake, then start</Text>

          <View style={styles.nameInputWrap}>
            <Text style={styles.label}>Player name</Text>
            <TextInput
              style={styles.input}
              maxLength={24}
              value={playerName}
              onChangeText={setPlayerName}
              placeholder="Type your name"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={styles.label}>Snake color</Text>
            <View style={styles.swatchRow}>
              {SNAKE_COLORS.map((color) => (
                <Pressable
                  key={color}
                  onPress={() => setSnakeColor(color)}
                  style={[
                    styles.swatch,
                    { backgroundColor: color },
                    snakeColor === color && styles.swatchSelected
                  ]}
                />
              ))}
            </View>
          </View>

          <View style={styles.optionRow}>
            <Text style={styles.label}>Bubble shape</Text>
            <View style={styles.shapeRow}>
              {SHAPES.map((shape) => (
                <Pressable
                  key={shape}
                  onPress={() => setSnakeShape(shape)}
                  style={[styles.shapeBtn, snakeShape === shape && styles.shapeBtnSelected]}
                >
                  <Text style={styles.shapeText}>{shape}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.optionRow}>
            <Text style={styles.label}>Bubble image</Text>
            <View style={styles.shapeRow}>
              <Pressable style={styles.actionBtn} onPress={pickBubbleImage}>
                <Text style={styles.actionText}>UPLOAD IMAGE</Text>
              </Pressable>
              {bubbleImageUri && (
                <Pressable style={styles.ghostBtn} onPress={() => setBubbleImageUri(null)}>
                  <Text style={styles.ghostText}>CLEAR</Text>
                </Pressable>
              )}
            </View>
          </View>

          <Pressable
            style={[styles.actionBtn, playerName.trim().length < 2 && styles.disabledBtn]}
            onPress={restart}
            disabled={playerName.trim().length < 2}
          >
            <Text style={styles.actionText}>START GAME</Text>
          </Pressable>

          <Text style={styles.meta}>High Score: {highScore}</Text>
        </Pressable>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}> 
      <View style={styles.hud}>
        <Text style={styles.meta}>Score: {state.score}</Text>
        <Text style={styles.meta}>High: {highScore}</Text>
        <Text style={styles.meta}>Level: {state.level}</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.powersWrap}
        contentContainerStyle={styles.powersRow}
      >
        {activePowers.length === 0 ? (
          <Text style={styles.powerEmpty}>No active powers</Text>
        ) : (
          activePowers.map((power) => (
            <View key={power.key} style={[styles.powerChip, { borderColor: power.color }]}> 
              <MaterialCommunityIcons name={power.icon as never} size={14} color={power.color} />
              <Text style={styles.powerChipText}>{power.label}</Text>
              <Text style={[styles.powerChipText, { color: power.color }]}>{power.seconds}s</Text>
            </View>
          ))
        )}
      </ScrollView>

      <View style={[styles.boardWrap, { height: boardHeight }]}>
        <GameBoard
          boardSize={state.boardSize}
          snake={state.snake}
          eggs={state.eggs}
          heading={state.heading}
          boardWidth={boardWidth}
          boardHeight={boardHeight}
          snakeColor={snakeColor}
          snakeShape={snakeShape}
          bubbleImageUri={bubbleImageUri}
          activePowers={state.activePowers}
          onSteer={steer}
        />
      </View>

      <View style={styles.controlsRow}>
        <Pressable style={styles.actionBtn} onPress={state.status === 'RUNNING' ? pause : resume}>
          <Text style={styles.actionText}>{state.status === 'RUNNING' ? 'PAUSE' : 'RESUME'}</Text>
        </Pressable>
        <Pressable style={styles.actionBtn} onPress={restart}>
          <Text style={styles.actionText}>RESTART</Text>
        </Pressable>
      </View>

      {state.status === 'GAME_OVER' && <Text style={styles.status}>Game Over</Text>}
      {isSubmitError && <Text style={styles.error}>Score sync failed. It will retry on next game over.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    paddingHorizontal: 4
  },
  startWrap: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20
  },
  title: {
    color: colors.textPrimary,
    fontSize: 36,
    fontWeight: '800'
  },
  startSubtitle: {
    color: colors.textMuted,
    fontSize: 14
  },
  hud: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingBottom: 6
  },
  powersWrap: {
    width: '100%',
    maxHeight: 34,
    marginBottom: 4
  },
  powersRow: {
    gap: 8,
    paddingHorizontal: 8,
    alignItems: 'center'
  },
  powerChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center'
  },
  powerChipText: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '600'
  },
  powerEmpty: {
    color: colors.textMuted,
    fontSize: 12
  },
  boardWrap: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center'
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 8
  },
  actionBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10
  },
  ghostBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  ghostText: {
    color: colors.textMuted,
    fontWeight: '700'
  },
  disabledBtn: {
    opacity: 0.45
  },
  actionText: {
    color: colors.background,
    fontWeight: '700'
  },
  nameInputWrap: {
    width: '100%',
    gap: 6
  },
  optionRow: {
    width: '100%',
    gap: 6
  },
  label: {
    color: colors.textMuted,
    fontSize: 12
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    color: colors.textPrimary,
    backgroundColor: colors.card,
    paddingHorizontal: 12,
    paddingVertical: 12
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap'
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#ffffff55'
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: '#ffffff'
  },
  shapeRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap'
  },
  shapeBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8
  },
  shapeBtnSelected: {
    borderColor: colors.accent,
    backgroundColor: '#143445'
  },
  shapeText: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700'
  },
  meta: {
    color: colors.textPrimary,
    fontWeight: '600'
  },
  status: {
    color: colors.textPrimary,
    paddingTop: 8,
    fontWeight: '700'
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    paddingTop: 4
  }
});
