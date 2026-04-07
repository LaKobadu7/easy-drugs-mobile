// app/(patient)/notifications.tsx
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '@/src/constants/api';
export default function Notifications() {
  return (
    <View style={styles.c}>
      <Text style={styles.t}>🔔 Notifications</Text>
      <Text style={styles.s}>Aucune notification pour l'instant</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  c: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  t: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  s: { fontSize: 14, color: COLORS.textSecondary, marginTop: 8 },
});
