import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { fetchLeaderboard } from '../services/api';
import { colors } from '../theme/colors';

export function Leaderboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => fetchLeaderboard(10),
    staleTime: 10_000
  });

  if (isLoading) {
    return <ActivityIndicator color={colors.accent} />;
  }

  if (isError || !data) {
    return <Text style={styles.error}>Leaderboard unavailable</Text>;
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>Top Players</Text>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        renderItem={({ item, index }) => (
          <View style={styles.row}>
            <Text style={styles.rank}>{index + 1}.</Text>
            <Text style={styles.name}>{item.playerName}</Text>
            <Text style={styles.score}>{item.score}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    backgroundColor: colors.card,
    gap: 8
  },
  title: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 6
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4
  },
  rank: {
    width: 30,
    color: colors.textMuted
  },
  name: {
    flex: 1,
    color: colors.textPrimary
  },
  score: {
    width: 48,
    textAlign: 'right',
    color: colors.accent,
    fontWeight: '700'
  },
  error: {
    color: colors.danger
  }
});
