// app/(patient)/garde.tsx
import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, TouchableOpacity, RefreshControl,
} from 'react-native';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

export default function Garde() {
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [toutes, setToutes]         = useState<any[]>([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filtre, setFiltre]         = useState('GARDE');

  useEffect(() => { chargerPharmacies(); }, []);

  const chargerPharmacies = async () => {
    try {
      const res = await apiClient.get('/pharmacies/nearby?lat=3.0167&lon=11.9833');
      const data = Array.isArray(res.data) ? res.data : [];
      setToutes(data);
      setPharmacies(data);
    } catch {}
    finally { setIsLoading(false); setRefreshing(false); }
  };

  const onRefresh = () => {
    setRefreshing(true);
    chargerPharmacies();
  };

  const pharmaciesFiltrees = toutes.filter(p => {
    if (filtre === 'GARDE')   return p.statut === 'GARDE' || p.estDeGarde;
    if (filtre === 'OUVERTE') return p.statut === 'OUVERTE';
    return true;
  });

  const nbGarde   = toutes.filter(p => p.statut === 'GARDE' || p.estDeGarde).length;
  const nbOuverte = toutes.filter(p => p.statut === 'OUVERTE').length;

  const getStatutStyle = (statut: string, estDeGarde: boolean) => {
    if (estDeGarde || statut === 'GARDE') return { bg: '#fff3cd', text: '#92400e', label: '🌙 De garde', border: '#fcd34d' };
    if (statut === 'OUVERTE')             return { bg: '#dcfce7', text: '#15803d', label: '🟢 Ouverte',  border: '#86efac' };
    return { bg: '#fee2e2', text: '#991b1b', label: '🔴 Fermée', border: '#fca5a5' };
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🌙 Pharmacies de garde</Text>
        <Text style={styles.subtitle}>Sangmélima · Mis à jour en temps réel</Text>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{nbGarde}</Text>
            <Text style={styles.statLab}>De garde</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{nbOuverte}</Text>
            <Text style={styles.statLab}>Ouvertes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{toutes.length}</Text>
            <Text style={styles.statLab}>Total</Text>
          </View>
        </View>
      </View>

      {/* Filtres */}
      <View style={styles.filtreRow}>
        {[
          { key: 'GARDE',   label: '🌙 Garde' },
          { key: 'OUVERTE', label: '🟢 Ouvertes' },
          { key: 'TOUS',    label: 'Toutes' },
        ].map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filtreChip, filtre === f.key && styles.filtreChipActive]}
            onPress={() => setFiltre(f.key)}
          >
            <Text style={[styles.filtreText, filtre === f.key && styles.filtreTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : pharmaciesFiltrees.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🌙</Text>
          <Text style={styles.emptyTitle}>Aucune pharmacie de garde</Text>
          <Text style={styles.emptyText}>
            Aucune pharmacie n'est actuellement de garde à Sangmélima.
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
          }
        >
          {pharmaciesFiltrees.map((p, i) => {
            const s = getStatutStyle(p.statut, p.estDeGarde);
            return (
              <View key={i} style={[styles.card, { borderLeftColor: s.border }]}>
                <View style={styles.cardHeader}>
                  <View style={styles.pharmacieIconBox}>
                    <Text style={styles.pharmacieIcon}>🏥</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.nom}>{p.nom}</Text>
                    <Text style={styles.adresse}>📍 {p.adresse}</Text>
                  </View>
                  <View style={[styles.statutBadge, { backgroundColor: s.bg }]}>
                    <Text style={[styles.statutText, { color: s.text }]}>{s.label}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoIcon}>🚶</Text>
                    <Text style={styles.infoText}>{p.distanceFormatee}</Text>
                  </View>
                  {p.horaires && (
                    <View style={styles.infoItem}>
                      <Text style={styles.infoIcon}>🕐</Text>
                      <Text style={styles.infoText}>{p.horaires}</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
          <View style={{ height: 20 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#f8fafc' },
  header:           { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 },
  title:            { fontSize: 20, fontWeight: '800', color: '#fff' },
  subtitle:         { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2, marginBottom: 12 },
  statsRow:         { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 14, padding: 12 },
  statItem:         { flex: 1, alignItems: 'center' },
  statNum:          { fontSize: 22, fontWeight: '900', color: '#fff' },
  statLab:          { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  statDivider:      { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.3)' },
  filtreRow:        { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  filtreChip:       { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0' },
  filtreChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filtreText:       { fontSize: 12, fontWeight: '700', color: '#64748b' },
  filtreTextActive: { color: '#fff' },
  content:          { flex: 1, padding: 12 },
  emptyState:       { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon:        { fontSize: 60, marginBottom: 16 },
  emptyTitle:       { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 8 },
  emptyText:        { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20 },
  card:             { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10, borderLeftWidth: 4, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  cardHeader:       { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  pharmacieIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  pharmacieIcon:    { fontSize: 22 },
  cardInfo:         { flex: 1 },
  nom:              { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  adresse:          { fontSize: 12, color: '#64748b', marginTop: 2 },
  statutBadge:      { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statutText:       { fontSize: 11, fontWeight: '800' },
  infoRow:          { flexDirection: 'row', gap: 16, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 10 },
  infoItem:         { flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoIcon:         { fontSize: 14 },
  infoText:         { fontSize: 12, color: '#64748b', fontWeight: '600' },
});
