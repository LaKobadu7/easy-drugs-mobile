import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

export default function Carte() {
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { chargerPharmacies(); }, []);

  const chargerPharmacies = async () => {
    try {
      const res = await apiClient.get('/pharmacies/nearby?lat=3.0167&lon=11.9833');
      setPharmacies(Array.isArray(res.data) ? res.data : []);
    } catch {}
    finally { setIsLoading(false); }
  };

  const getStatutStyle = (statut: string) => {
    if (statut === 'OUVERTE') return { bg: '#dcfce7', text: '#15803d', label: '🟢 Ouverte' };
    if (statut === 'GARDE') return { bg: '#fff3cd', text: '#92400e', label: '🌙 De garde' };
    return { bg: '#fee2e2', text: '#991b1b', label: '🔴 Fermée' };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🗺️ Carte des pharmacies</Text>
        <Text style={styles.subtitle}>Sangmélima · {pharmacies.length} pharmacie(s)</Text>
      </View>
      <View style={styles.mapContainer}>
        <View style={styles.mapVisual}>
          <Text style={styles.mapEmoji}>🗺️</Text>
          <Text style={styles.mapText}>Sangmélima · Cameroun</Text>
          <Text style={styles.mapCoords}>3.0167° N, 11.9833° E</Text>
        </View>
        <TouchableOpacity style={styles.ouvrirBtn} onPress={() => Linking.openURL('https://maps.google.com/?q=Sangmelima,Cameroun')}>
          <Text style={styles.ouvrirBtnText}>🗺️ Ouvrir dans Google Maps</Text>
        </TouchableOpacity>
      </View>
      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>PHARMACIES À PROXIMITÉ</Text>
          {pharmacies.map((p, i) => {
            const s = getStatutStyle(p.statut);
            return (
              <TouchableOpacity key={i} style={styles.card} onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}`)}>
                <View style={styles.cardHeader}>
                  <View style={styles.iconBox}><Text style={styles.iconEmoji}>🏥</Text></View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.nom}>{p.nom}</Text>
                    <Text style={styles.adresse}>📍 {p.adresse}</Text>
                    {p.horaires && <Text style={styles.horaires}>🕐 {p.horaires}</Text>}
                  </View>
                  <View style={[styles.statutBadge, { backgroundColor: s.bg }]}>
                    <Text style={[styles.statutText, { color: s.text }]}>{s.label}</Text>
                  </View>
                </View>
                <View style={styles.cardFooter}>
                  <Text style={styles.distance}>🚶 {p.distanceFormatee}</Text>
                  <Text style={styles.mapsLink}>Voir sur Maps →</Text>
                </View>
              </TouchableOpacity>
            );
          })}
          <View style={{ height: 20 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 },
  title: { fontSize: 20, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  mapContainer: { backgroundColor: '#fff', margin: 12, borderRadius: 16, overflow: 'hidden', elevation: 3 },
  mapVisual: { backgroundColor: '#e8f5e9', height: 160, justifyContent: 'center', alignItems: 'center' },
  mapEmoji: { fontSize: 48, marginBottom: 8 },
  mapText: { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  mapCoords: { fontSize: 12, color: '#64748b', marginTop: 4 },
  ouvrirBtn: { backgroundColor: COLORS.primary, margin: 12, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  ouvrirBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  content: { flex: 1, paddingHorizontal: 12 },
  sectionTitle: { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 0.8, marginTop: 8, marginBottom: 10 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  iconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  iconEmoji: { fontSize: 22 },
  cardInfo: { flex: 1 },
  nom: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  adresse: { fontSize: 12, color: '#64748b', marginTop: 2 },
  horaires: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  statutBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  statutText: { fontSize: 10, fontWeight: '800' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8 },
  distance: { fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  mapsLink: { fontSize: 12, color: '#64748b', fontWeight: '600' },
});
ENDOFFILE

cp /tmp/carte_clean.tsx ~/easy-drugs-mobile/app/\(patient\)/carte.tsx
echo "✓"
