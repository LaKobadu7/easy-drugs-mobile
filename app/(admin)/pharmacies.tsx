// app/(admin)/pharmacies.tsx
import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, TouchableOpacity, Alert,
} from 'react-native';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

export default function AdminPharmacies() {
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [isLoading, setIsLoading]   = useState(true);

  useEffect(() => { chargerPharmacies(); }, []);

  const chargerPharmacies = async () => {
    try {
      const res = await apiClient.get('/pharmacies');
      setPharmacies(Array.isArray(res.data) ? res.data : []);
    } catch {}
    finally { setIsLoading(false); }
  };

  const valider = async (id: number) => {
    try {
      await apiClient.put(`/pharmacies/${id}/valider`);
      Alert.alert('✅ Succès', 'Pharmacie validée !');
      chargerPharmacies();
    } catch {
      Alert.alert('Erreur', 'Impossible de valider');
    }
  };

  const getStatutStyle = (statut: string) => {
    if (statut === 'OUVERTE') return { bg: '#dcfce7', text: '#15803d', label: 'Ouverte' };
    if (statut === 'GARDE')   return { bg: '#fff3cd', text: '#92400e', label: 'Garde' };
    return { bg: '#fee2e2', text: '#991b1b', label: 'Fermée' };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🏥 Pharmacies</Text>
        <Text style={styles.subtitle}>{pharmacies.length} pharmacie(s) enregistrée(s)</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statChip, { backgroundColor: '#dcfce7' }]}>
          <Text style={[styles.statNum, { color: '#15803d' }]}>
            {pharmacies.filter(p => p.validee).length}
          </Text>
          <Text style={[styles.statLab, { color: '#15803d' }]}>Validées</Text>
        </View>
        <View style={[styles.statChip, { backgroundColor: '#fff3cd' }]}>
          <Text style={[styles.statNum, { color: '#92400e' }]}>
            {pharmacies.filter(p => !p.validee).length}
          </Text>
          <Text style={[styles.statLab, { color: '#92400e' }]}>En attente</Text>
        </View>
        <View style={[styles.statChip, { backgroundColor: '#e0f2fe' }]}>
          <Text style={[styles.statNum, { color: '#0369a1' }]}>
            {pharmacies.filter(p => p.estDeGarde).length}
          </Text>
          <Text style={[styles.statLab, { color: '#0369a1' }]}>De garde</Text>
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : pharmacies.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🏥</Text>
          <Text style={styles.emptyTitle}>Aucune pharmacie</Text>
          <Text style={styles.emptyText}>Aucune pharmacie enregistrée.</Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {pharmacies.map((p, i) => {
            const s = getStatutStyle(p.statut);
            return (
              <View key={i} style={styles.card}>
                {/* En-tête carte */}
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

                {/* Horaires */}
                {p.horaires && (
                  <View style={styles.horairesRow}>
                    <Text style={styles.horairesIcon}>🕐</Text>
                    <Text style={styles.horairesText}>{p.horaires}</Text>
                  </View>
                )}

                {/* Badges */}
                <View style={styles.badgesRow}>
                  <View style={[styles.badge, p.validee ? styles.badgeValidee : styles.badgeAttente]}>
                    <Text style={[styles.badgeText, p.validee ? styles.badgeTextValidee : styles.badgeTextAttente]}>
                      {p.validee ? '✓ Validée' : '⏳ En attente'}
                    </Text>
                  </View>
                  {p.estDeGarde && (
                    <View style={styles.badgeGarde}>
                      <Text style={styles.badgeGardeText}>🌙 De garde</Text>
                    </View>
                  )}
                </View>

                {/* Coordonnées GPS */}
                <View style={styles.coordRow}>
                  <Text style={styles.coordText}>
                    📡 {p.latitude?.toFixed(4)}, {p.longitude?.toFixed(4)}
                  </Text>
                </View>

                {/* Bouton valider */}
                {!p.validee && (
                  <TouchableOpacity
                    style={styles.validerBtn}
                    onPress={() => valider(p.id)}
                  >
                    <Text style={styles.validerText}>✅ Valider cette pharmacie</Text>
                  </TouchableOpacity>
                )}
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
  container:          { flex: 1, backgroundColor: '#f8fafc' },
  header:             { backgroundColor: '#1e293b', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  title:              { fontSize: 22, fontWeight: '800', color: '#fff' },
  subtitle:           { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  statsRow:           { flexDirection: 'row', gap: 10, padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  statChip:           { flex: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  statNum:            { fontSize: 22, fontWeight: '900' },
  statLab:            { fontSize: 10, fontWeight: '700', marginTop: 2 },
  content:            { flex: 1, padding: 12 },
  emptyState:         { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon:          { fontSize: 48, marginBottom: 12 },
  emptyTitle:         { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  emptyText:          { fontSize: 13, color: '#64748b', marginTop: 6 },
  card:               { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  cardHeader:         { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  pharmacieIconBox:   { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  pharmacieIcon:      { fontSize: 22 },
  cardInfo:           { flex: 1 },
  nom:                { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  adresse:            { fontSize: 12, color: '#64748b', marginTop: 2 },
  statutBadge:        { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statutText:         { fontSize: 11, fontWeight: '800' },
  horairesRow:        { flexDirection: 'row', alignItems: 'center', marginBottom: 10, backgroundColor: '#f8fafc', borderRadius: 8, padding: 8 },
  horairesIcon:       { fontSize: 14, marginRight: 6 },
  horairesText:       { fontSize: 12, color: '#64748b', flex: 1 },
  badgesRow:          { flexDirection: 'row', gap: 8, marginBottom: 8 },
  badge:              { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeValidee:       { backgroundColor: '#dcfce7' },
  badgeAttente:       { backgroundColor: '#fff3cd' },
  badgeText:          { fontSize: 11, fontWeight: '700' },
  badgeTextValidee:   { color: '#15803d' },
  badgeTextAttente:   { color: '#92400e' },
  badgeGarde:         { backgroundColor: '#e0f2fe', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeGardeText:     { fontSize: 11, fontWeight: '700', color: '#0369a1' },
  coordRow:           { marginBottom: 8 },
  coordText:          { fontSize: 11, color: '#94a3b8' },
  validerBtn:         { backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 4, elevation: 2 },
  validerText:        { color: '#fff', fontSize: 14, fontWeight: '800' },
});
