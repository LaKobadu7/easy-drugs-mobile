// ================================================
// FICHIER : app/(pharmacie)/dashboard.tsx
// ================================================
// app/(pharmacie)/dashboard.tsx
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/src/store';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

export default function PharmacieDashboard() {
  const { user, logout } = useAuthStore();
  const [stats, setStats]             = useState<any>(null);
  const [garde, setGarde]             = useState(false);
  const [pharmacieId, setPharmacieId] = useState<number | null>(null);
  const [isLoading, setIsLoading]     = useState(true);

  useEffect(() => { chargerDonnees(); }, []);

  const chargerDonnees = async () => {
    try {
      const res = await apiClient.get('/pharmacies');
      const toutes = Array.isArray(res.data) ? res.data : [];
      if (toutes.length > 0) {
        const p = toutes[0];
        setPharmacieId(p.id);
        setGarde(p.estDeGarde);
        const [faibles, ruptures, stocks] = await Promise.all([
          apiClient.get(`/stocks/pharmacie/${p.id}/faibles`),
          apiClient.get(`/stocks/pharmacie/${p.id}/ruptures`),
          apiClient.get(`/stocks/pharmacie/${p.id}`),
        ]);
        setStats({
          stocksFaibles:    Array.isArray(faibles.data)  ? faibles.data.length  : 0,
          ruptures:         Array.isArray(ruptures.data) ? ruptures.data.length : 0,
          totalMedicaments: Array.isArray(stocks.data)   ? stocks.data.length   : 0,
        });
      }
    } catch {}
    finally { setIsLoading(false); }
  };

 const toggleGarde = async () => {
  if (!pharmacieId) return;
  try {
    await apiClient.put(`/pharmacies/${pharmacieId}/statut?statut=${garde ? 'OUVERTE' : 'GARDE'}`);
    setGarde(!garde);
    Alert.alert('✅ Succès', garde ? 'Mode garde désactivé' : 'Mode garde activé');
  } catch (e) {
    console.log('Erreur garde', e);
    Alert.alert('Erreur', 'Impossible de changer le mode garde');
  }
};

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>💊 MEBIANG-HUB</Text>
          <Text style={styles.name}>{user?.nomComplet}</Text>
          <Text style={styles.role}>Pharmacie</Text>
        </View>
        <TouchableOpacity
          style={[styles.gardeBtn, garde && styles.gardeBtnActive]}
          onPress={toggleGarde}
        >
          <Text style={styles.gardeBtnText}>{garde ? '🟢 De garde' : '⚪ Hors garde'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          <>
            <Text style={styles.sectionTitle}>VUE D'ENSEMBLE</Text>
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { borderLeftColor: COLORS.primary }]}>
                <Text style={styles.statNumber}>{stats?.totalMedicaments ?? 0}</Text>
                <Text style={styles.statLabel}>Médicaments</Text>
              </View>
              <View style={[styles.statCard, { borderLeftColor: COLORS.warning }]}>
                <Text style={[styles.statNumber, { color: COLORS.warning }]}>{stats?.stocksFaibles ?? 0}</Text>
                <Text style={styles.statLabel}>Stocks faibles</Text>
              </View>
              <View style={[styles.statCard, { borderLeftColor: COLORS.error }]}>
                <Text style={[styles.statNumber, { color: COLORS.error }]}>{stats?.ruptures ?? 0}</Text>
                <Text style={styles.statLabel}>Ruptures</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>ACTIONS RAPIDES</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(pharmacie)/stock')}>
                <Text style={styles.actionIcon}>📦</Text>
                <Text style={styles.actionLabel}>Gérer le stock</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(pharmacie)/parametres')}>
                <Text style={styles.actionIcon}>⚙️</Text>
                <Text style={styles.actionLabel}>Paramètres</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionCard, garde && styles.actionCardActive]} onPress={toggleGarde}>
                <Text style={styles.actionIcon}>{garde ? '🟢' : '⚪'}</Text>
                <Text style={styles.actionLabel}>{garde ? 'Désactiver garde' : 'Activer garde'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: '#fee2e2' }]}
                onPress={async () => { await logout(); router.replace('/(auth)/login'); }}
              >
                <Text style={styles.actionIcon}>🚪</Text>
                <Text style={[styles.actionLabel, { color: COLORS.error }]}>Déconnexion</Text>
              </TouchableOpacity>
            </View>

            {(stats?.stocksFaibles ?? 0) > 0 && (
              <View style={styles.alertBox}>
                <Text style={styles.alertTitle}>⚠️ Alertes stock</Text>
                <Text style={styles.alertText}>{stats.stocksFaibles} médicament(s) sous le seuil.</Text>
                <TouchableOpacity onPress={() => router.push('/(pharmacie)/stock')}>
                  <Text style={styles.alertLink}>Voir les stocks →</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#f8fafc' },
  header:          { backgroundColor: '#1e293b', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  appName:         { fontSize: 14, fontWeight: '800', color: '#fff' },
  name:            { fontSize: 18, fontWeight: '800', color: '#fff', marginTop: 4 },
  role:            { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  gardeBtn:        { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  gardeBtnActive:  { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  gardeBtnText:    { color: '#fff', fontSize: 12, fontWeight: '700' },
  content:         { flex: 1, padding: 16 },
  sectionTitle:    { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 0.8, marginTop: 20, marginBottom: 10 },
  statsRow:        { flexDirection: 'row', gap: 10 },
  statCard:        { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 14, borderLeftWidth: 4, elevation: 2 },
  statNumber:      { fontSize: 24, fontWeight: '900', color: COLORS.primary },
  statLabel:       { fontSize: 11, color: '#64748b', marginTop: 4, fontWeight: '700' },
  actionsGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionCard:      { width: '47%', backgroundColor: '#fff', borderRadius: 14, padding: 16, alignItems: 'center', elevation: 2 },
  actionCardActive:{ backgroundColor: '#f0fdf4', borderWidth: 1.5, borderColor: COLORS.primary },
  actionIcon:      { fontSize: 28, marginBottom: 8 },
  actionLabel:     { fontSize: 12, fontWeight: '700', color: '#1e293b', textAlign: 'center' },
  alertBox:        { backgroundColor: '#fff3cd', borderRadius: 14, padding: 16, marginTop: 16, borderWidth: 1, borderColor: '#fcd34d' },
  alertTitle:      { fontSize: 14, fontWeight: '800', color: '#92400e', marginBottom: 6 },
  alertText:       { fontSize: 13, color: '#92400e' },
  alertLink:       { fontSize: 13, color: COLORS.primary, fontWeight: '700', marginTop: 8 },
});
