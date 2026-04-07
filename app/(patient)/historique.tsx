// app/(patient)/historique.tsx
import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

export default function Historique() {
  const [historique, setHistorique] = useState<any[]>([]);
  const [isLoading, setIsLoading]   = useState(true);

  useEffect(() => {
    chargerHistorique();
  }, []);

  const chargerHistorique = async () => {
    try {
      const res = await apiClient.get('/patients/me/historique?taille=20');
      setHistorique(Array.isArray(res.data) ? res.data : []);
    } catch {
      setHistorique([]);
    } finally {
      setIsLoading(false);
    }
  };

  const effacer = async () => {
    try {
      await apiClient.delete('/patients/me/historique');
      setHistorique([]);
    } catch {}
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>📋 Historique</Text>
            <Text style={styles.count}>{historique.length} recherche(s)</Text>
          </View>
          {historique.length > 0 && (
            <TouchableOpacity style={styles.effacerBtn} onPress={effacer}>
              <Text style={styles.effacerText}>Tout effacer</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : historique.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>Aucun historique</Text>
          <Text style={styles.emptyText}>
            Vos recherches de médicaments apparaîtront ici automatiquement.
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {historique.map((h, i) => (
            <View key={i} style={styles.card}>
              <Text style={styles.searchIcon}>🔍</Text>
              <View style={styles.cardBody}>
                <Text style={styles.terme}>{h.terme}</Text>
                <Text style={styles.date}>
                  {new Date(h.dateRecherche).toLocaleDateString('fr-FR', {
                    day: '2-digit', month: 'long', year: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </Text>
              </View>
            </View>
          ))}
          <View style={{ height: 20 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background },
  header:      { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  headerRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title:       { fontSize: 22, fontWeight: '800', color: '#fff' },
  count:       { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  effacerBtn:  { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  effacerText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  content:     { flex: 1, padding: 16 },
  emptyState:  { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon:   { fontSize: 60, marginBottom: 16 },
  emptyTitle:  { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  emptyText:   { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  card:        { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  searchIcon:  { fontSize: 20, marginRight: 12 },
  cardBody:    { flex: 1 },
  terme:       { fontSize: 15, fontWeight: '700', color: COLORS.text },
  date:        { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
