import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export function ControlPad() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>Touch and drag on the board to steer.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: 4
  },
  text: {
    color: colors.textMuted,
    fontSize: 12
  }
});
