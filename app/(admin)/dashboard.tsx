// ================================================
// FICHIER : app/(admin)/dashboard.tsx
// ================================================
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/src/store';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

export default function AdminDashboard() {
  const { user, logout } = useAuthStore();
  const [stats, setStats]         = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { chargerStats(); }, []);

  const chargerStats = async () => {
    try {
      const res = await apiClient.get('/admin/stats');
      setStats(res.data);
    } catch {}
    finally { setIsLoading(false); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>🛡️ MEBIANG-HUB Admin</Text>
          <Text style={styles.name}>{user?.nomComplet}</Text>
          <Text style={styles.role}>Administrateur</Text>
        </View>
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          <>
            <Text style={styles.sectionTitle}>STATISTIQUES GLOBALES</Text>
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { borderLeftColor: COLORS.primary }]}>
                <Text style={styles.statNumber}>{stats?.totalPatients ?? 0}</Text>
                <Text style={styles.statLabel}>Patients</Text>
              </View>
              <View style={[styles.statCard, { borderLeftColor: '#3b82f6' }]}>
                <Text style={[styles.statNumber, { color: '#3b82f6' }]}>{stats?.totalPharmaciesValidees ?? 0}</Text>
                <Text style={styles.statLabel}>Pharmacies</Text>
              </View>
              <View style={[styles.statCard, { borderLeftColor: COLORS.warning }]}>
                <Text style={[styles.statNumber, { color: COLORS.warning }]}>{stats?.totalPharmaciesEnAttente ?? 0}</Text>
                <Text style={styles.statLabel}>En attente</Text>
              </View>
              <View style={[styles.statCard, { borderLeftColor: COLORS.error }]}>
                <Text style={[styles.statNumber, { color: COLORS.error }]}>{stats?.litgesOuverts ?? 0}</Text>
                <Text style={styles.statLabel}>Litiges</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>GESTION</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(admin)/pharmacies')}>
                <Text style={styles.actionIcon}>🏥</Text>
                <Text style={styles.actionLabel}>Pharmacies</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(admin)/litiges')}>
                <Text style={styles.actionIcon}>⚖️</Text>
                <Text style={styles.actionLabel}>Litiges</Text>
              </TouchableOpacity>
            <TouchableOpacity
  style={styles.actionCard}
  onPress={() => Alert.alert(
    '👥 Utilisateurs',
    `Patients enregistrés dans la base.\n\nPour gérer les utilisateurs, connectez-vous à la base de données Render.`,
    [{ text: 'OK' }]
  )}
>
  <Text style={styles.actionIcon}>👥</Text>
  <Text style={styles.actionLabel}>Utilisateurs</Text>
</TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: '#fee2e2' }]}
                onPress={async () => { await logout(); router.replace('/(auth)/login'); }}
              >
                <Text style={styles.actionIcon}>🚪</Text>
                <Text style={[styles.actionLabel, { color: COLORS.error }]}>Déconnexion</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>ZONE DE COUVERTURE</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoText}>📍 Sangmélima · Cameroun</Text>
              <Text style={styles.infoSub}>Rayon de couverture : 20 km</Text>
              <Text style={styles.infoSub}>Prototype : 2 pharmacies pilotes</Text>
            </View>
          </>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#f8fafc' },
  header:       { backgroundColor: '#1e293b', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  appName:      { fontSize: 14, fontWeight: '800', color: '#fff' },
  name:         { fontSize: 20, fontWeight: '800', color: '#fff', marginTop: 4 },
  role:         { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  content:      { flex: 1, padding: 16 },
  sectionTitle: { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 0.8, marginTop: 20, marginBottom: 10 },
  statsGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard:     { width: '47%', backgroundColor: '#fff', borderRadius: 14, padding: 16, borderLeftWidth: 4, elevation: 2 },
  statNumber:   { fontSize: 28, fontWeight: '900', color: COLORS.primary },
  statLabel:    { fontSize: 11, color: '#64748b', marginTop: 4, fontWeight: '700' },
  actionsGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionCard:   { width: '47%', backgroundColor: '#fff', borderRadius: 14, padding: 16, alignItems: 'center', elevation: 2 },
  actionIcon:   { fontSize: 28, marginBottom: 8 },
  actionLabel:  { fontSize: 12, fontWeight: '700', color: '#1e293b', textAlign: 'center' },
  infoCard:     { backgroundColor: '#fff', borderRadius: 14, padding: 16, borderLeftWidth: 4, borderLeftColor: COLORS.primary, elevation: 2 },
  infoText:     { fontSize: 15, fontWeight: '800', color: '#1e293b', marginBottom: 6 },
  infoSub:      { fontSize: 13, color: '#64748b', marginTop: 4 },
});
