// src/components/FormeBadge.tsx
import { View, Text, StyleSheet } from 'react-native';
import { getFormeStyle } from '@/src/constants/formes';

interface Props {
  forme: string;
  conditionnement?: string;
  size?: 'sm' | 'md';
}

export default function FormeBadge({ forme, conditionnement, size = 'md' }: Props) {
  const s = getFormeStyle(forme);
  const label = conditionnement ?? s.label;
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }, size === 'sm' && styles.badgeSm]}>
      <Text style={[styles.text, { color: s.text }, size === 'sm' && styles.textSm]}>
        {s.emoji} {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge:   { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  badgeSm: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 14 },
  text:    { fontSize: 13, fontWeight: '800' },
  textSm:  { fontSize: 11, fontWeight: '700' },
});
