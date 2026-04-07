// app/(admin)/litiges.tsx
import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, TouchableOpacity, Alert,
} from 'react-native';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

export default function AdminLitiges() {
  const [litiges, setLitiges]     = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtre, setFiltre]       = useState('TOUS');

  useEffect(() => { chargerLitiges(); }, []);

  const chargerLitiges = async () => {
    try {
      const res = await apiClient.get('/litiges');
      setLitiges(Array.isArray(res.data) ? res.data : []);
    } catch {}
    finally { setIsLoading(false); }
  };

  const resoudre = async (id: number) => {
    Alert.alert(
      'Résoudre le litige',
      'Confirmer la résolution de ce litige ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Résoudre',
          onPress: async () => {
            try {
              await apiClient.put(`/litiges/${id}/resoudre`);
              Alert.alert('✅ Succès', 'Litige résolu !');
              chargerLitiges();
            } catch {
              Alert.alert('Erreur', 'Impossible de résoudre');
            }
          },
        },
      ]
    );
  };

  const rejeter = async (id: number) => {
    Alert.alert(
      'Rejeter le litige',
      'Confirmer le rejet de ce litige ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Rejeter',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.put(`/litiges/${id}/rejeter`);
              Alert.alert('Litige rejeté');
              chargerLitiges();
            } catch {
              Alert.alert('Erreur', 'Impossible de rejeter');
            }
          },
        },
      ]
    );
  };

  const getStatutStyle = (statut: string) => {
    if (statut === 'OUVERT')   return { bg: '#fff3cd', text: '#92400e', label: 'Ouvert' };
    if (statut === 'EN_COURS') return { bg: '#e0f2fe', text: '#0369a1', label: 'En cours' };
    if (statut === 'RESOLU')   return { bg: '#dcfce7', text: '#15803d', label: 'Résolu' };
    return { bg: '#fee2e2', text: '#991b1b', label: 'Rejeté' };
  };

  const litigesFiltres = litiges.filter(l => {
    if (filtre === 'TOUS') return true;
    return l.statut === filtre;
  });

  const nbOuverts   = litiges.filter(l => l.statut === 'OUVERT').length;
  const nbEnCours   = litiges.filter(l => l.statut === 'EN_COURS').length;
  const nbResolus   = litiges.filter(l => l.statut === 'RESOLU').length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>⚖️ Litiges</Text>
        <Text style={styles.subtitle}>{litiges.length} litige(s) au total</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statChip, { backgroundColor: '#fff3cd' }]}>
          <Text style={[styles.statNum, { color: '#92400e' }]}>{nbOuverts}</Text>
          <Text style={[styles.statLab, { color: '#92400e' }]}>Ouverts</Text>
        </View>
        <View style={[styles.statChip, { backgroundColor: '#e0f2fe' }]}>
          <Text style={[styles.statNum, { color: '#0369a1' }]}>{nbEnCours}</Text>
          <Text style={[styles.statLab, { color: '#0369a1' }]}>En cours</Text>
        </View>
        <View style={[styles.statChip, { backgroundColor: '#dcfce7' }]}>
          <Text style={[styles.statNum, { color: '#15803d' }]}>{nbResolus}</Text>
          <Text style={[styles.statLab, { color: '#15803d' }]}>Résolus</Text>
        </View>
      </View>

      {/* Filtres */}
      <View style={styles.filtreRow}>
        {[
          { key: 'TOUS',     label: 'Tous' },
          { key: 'OUVERT',   label: '⚠️ Ouverts' },
          { key: 'EN_COURS', label: '🔵 En cours' },
          { key: 'RESOLU',   label: '✅ Résolus' },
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
      ) : litigesFiltres.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>✅</Text>
          <Text style={styles.emptyTitle}>Aucun litige</Text>
          <Text style={styles.emptyText}>
            {filtre === 'TOUS'
              ? 'Aucun litige enregistré.'
              : `Aucun litige avec le statut "${filtre}".`}
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {litigesFiltres.map((l, i) => {
            const s = getStatutStyle(l.statut);
            return (
              <View key={i} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.sujet}>{l.sujet}</Text>
                  <View style={[styles.statutBadge, { backgroundColor: s.bg }]}>
                    <Text style={[styles.statutText, { color: s.text }]}>{s.label}</Text>
                  </View>
                </View>

                <Text style={styles.description}>{l.description}</Text>

                <View style={styles.cardFooter}>
                  <Text style={styles.date}>
                    📅 {new Date(l.dateOuverture).toLocaleDateString('fr-FR', {
                      day: '2-digit', month: 'short', year: 'numeric'
                    })}
                  </Text>
                  {l.dateResolution && (
                    <Text style={styles.dateResolution}>
                      ✅ Résolu le {new Date(l.dateResolution).toLocaleDateString('fr-FR')}
                    </Text>
                  )}
                </View>

                {(l.statut === 'OUVERT' || l.statut === 'EN_COURS') && (
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.resoudreBtn}
                      onPress={() => resoudre(l.id)}
                    >
                      <Text style={styles.resourdreText}>✅ Résoudre</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.rejeterBtn}
                      onPress={() => rejeter(l.id)}
                    >
                      <Text style={styles.rejeterText}>❌ Rejeter</Text>
                    </TouchableOpacity>
                  </View>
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
  container:        { flex: 1, backgroundColor: '#f8fafc' },
  header:           { backgroundColor: '#1e293b', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  title:            { fontSize: 22, fontWeight: '800', color: '#fff' },
  subtitle:         { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  statsRow:         { flexDirection: 'row', gap: 10, padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  statChip:         { flex: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  statNum:          { fontSize: 22, fontWeight: '900' },
  statLab:          { fontSize: 10, fontWeight: '700', marginTop: 2 },
  filtreRow:        { flexDirection: 'row', gap: 6, padding: 10, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0', flexWrap: 'wrap' },
  filtreChip:       { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0' },
  filtreChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filtreText:       { fontSize: 11, fontWeight: '700', color: '#64748b' },
  filtreTextActive: { color: '#fff' },
  content:          { flex: 1, padding: 12 },
  emptyState:       { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon:        { fontSize: 48, marginBottom: 12 },
  emptyTitle:       { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  emptyText:        { fontSize: 13, color: '#64748b', marginTop: 6, textAlign: 'center' },
  card:             { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  cardHeader:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  sujet:            { fontSize: 15, fontWeight: '800', color: '#1e293b', flex: 1, marginRight: 8 },
  statutBadge:      { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statutText:       { fontSize: 11, fontWeight: '800' },
  description:      { fontSize: 13, color: '#64748b', lineHeight: 18, marginBottom: 10 },
  cardFooter:       { borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 10, marginBottom: 10 },
  date:             { fontSize: 12, color: '#94a3b8' },
  dateResolution:   { fontSize: 12, color: '#15803d', marginTop: 4, fontWeight: '600' },
  actionsRow:       { flexDirection: 'row', gap: 8 },
  resoudreBtn:      { flex: 1, backgroundColor: '#f0fdf4', borderRadius: 10, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: '#bbf7d0' },
  resourdreText:    { fontSize: 13, fontWeight: '700', color: '#15803d' },
  rejeterBtn:       { flex: 1, backgroundColor: '#fff1f2', borderRadius: 10, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: '#fecdd3' },
  rejeterText:      { fontSize: 13, fontWeight: '700', color: '#e11d48' },
});
