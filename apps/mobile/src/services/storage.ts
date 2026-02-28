import AsyncStorage from '@react-native-async-storage/async-storage';

const HIGH_SCORE_KEY = 'snake:high_score';

export async function getHighScore(): Promise<number> {
  const raw = await AsyncStorage.getItem(HIGH_SCORE_KEY);
  const parsed = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function setHighScore(score: number): Promise<void> {
  await AsyncStorage.setItem(HIGH_SCORE_KEY, String(score));
}
