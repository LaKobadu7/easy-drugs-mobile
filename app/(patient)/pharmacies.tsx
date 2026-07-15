// app/(patient)/pharmacies.tsx
import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, TextInput, Linking, RefreshControl,
} from 'react-native';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

type Onglet = 'CARTE' | 'GARDE' | 'COMPARATEUR';

export default function Pharmacies() {
  const [onglet, setOnglet]           = useState<Onglet>('CARTE');
  const [pharmacies, setPharmacies]   = useState<any[]>([]);
  const [isLoading, setIsLoading]     = useState(true);
  const [refreshing, setRefreshing]   = useState(false);

  // Comparateur
  const [terme, setTerme]             = useState('');
  const [resultats, setResultats]     = useState<any[]>([]);
  const [searching, setSearching]     = useState(false);
  const [tri, setTri]                 = useState('PRIX_ASC');
  const [filtre, setFiltre]           = useState('TOUS');

  useEffect(() => { chargerPharmacies(); }, []);

  const chargerPharmacies = async () => {
    try {
      const res = await apiClient.get('/pharmacies/nearby?lat=3.0167&lon=11.9833');
      setPharmacies(Array.isArray(res.data) ? res.data : []);
    } catch {}
    finally { setIsLoading(false); setRefreshing(false); }
  };

  const onRefresh = () => { setRefreshing(true); chargerPharmacies(); };

  const handleComparaison = async () => {
    if (!terme.trim()) return;
    setSearching(true);
    try {
      const res = await apiClient.get(`/medicaments/rechercher?terme=${terme}&latitude=3.0167&longitude=11.9833`);
      setResultats(Array.isArray(res.data) ? res.data : []);
    } catch {}
    finally { setSearching(false); }
  };

  const getStatutStyle = (statut: string) => {
    if (statut === 'OUVERTE') return { bg: '#dcfce7', text: '#15803d', label: '🟢 Ouverte' };
    if (statut === 'GARDE')   return { bg: '#fff3cd', text: '#92400e', label: '🌙 De garde' };
    return { bg: '#fee2e2', text: '#991b1b', label: '🔴 Fermée' };
  };

  const pharmaciesFiltrees = pharmacies.filter(p => {
    if (filtre === 'GARDE')   return p.statut === 'GARDE' || p.estDeGarde;
    if (filtre === 'OUVERTE') return p.statut === 'OUVERTE';
    return true;
  });

  const prixMin = resultats.length > 0 ? Math.min(...resultats.map(r => r.prix)) : 0;
  const prixMax = resultats.length > 0 ? Math.max(...resultats.map(r => r.prix)) : 0;

  const resultatsTriés = [...resultats].sort((a, b) => {
    if (tri === 'PRIX_ASC')  return a.prix - b.prix;
    if (tri === 'PRIX_DESC') return b.prix - a.prix;
    if (tri === 'DISTANCE')  return a.distanceKm - b.distanceKm;
    return b.quantiteDisponible - a.quantiteDisponible;
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🏥 Pharmacies</Text>
        <Text style={styles.subtitle}>Sangmélima · {pharmacies.length} pharmacie(s)</Text>

        {/* Onglets */}
        <View style={styles.onglets}>
          {([
            { key: 'CARTE',       label: '🗺️ Carte' },
            { key: 'GARDE',       label: '🌙 Garde' },
            { key: 'COMPARATEUR', label: '💰 Prix' },
          ] as { key: Onglet; label: string }[]).map((o) => (
            <TouchableOpacity
              key={o.key}
              style={[styles.onglet, onglet === o.key && styles.ongletActive]}
              onPress={() => setOnglet(o.key)}
            >
              <Text style={[styles.ongletText, onglet === o.key && styles.ongletTextActive]}>
                {o.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* ===== CARTE ===== */}
          {onglet === 'CARTE' && (
            <ScrollView
              style={styles.content}
              showsVerticalScrollIndicator={false}
              removeClippedSubviews={true}
              scrollEventThrottle={16}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
            >
              <View style={styles.mapContainer}>
                <View style={styles.mapVisual}>
                  <Text style={styles.mapEmoji}>🗺️</Text>
                  <Text style={styles.mapText}>Sangmélima · Cameroun</Text>
                  <Text style={styles.mapCoords}>3.0167° N, 11.9833° E</Text>
                </View>
                <TouchableOpacity
                  style={styles.ouvrirBtn}
                  onPress={() => Linking.openURL('https://maps.google.com/?q=Sangmelima,Cameroun')}
                >
                  <Text style={styles.ouvrirBtnText}>🗺️ Ouvrir dans Google Maps</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.sectionTitle}>PHARMACIES À PROXIMITÉ</Text>
              {pharmacies.map((p, i) => {
                const s = getStatutStyle(p.statut);
                return (
                  <TouchableOpacity
                    key={i}
                    style={styles.card}
                    onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}`)}
                  >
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

          {/* ===== GARDE ===== */}
          {onglet === 'GARDE' && (
            <>
              {/* Stats */}
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{pharmacies.filter(p => p.statut === 'GARDE' || p.estDeGarde).length}</Text>
                  <Text style={styles.statLab}>De garde</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{pharmacies.filter(p => p.statut === 'OUVERTE').length}</Text>
                  <Text style={styles.statLab}>Ouvertes</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{pharmacies.length}</Text>
                  <Text style={styles.statLab}>Total</Text>
                </View>
              </View>

              {/* Filtres */}
              <View style={styles.filtreRow}>
                {[
                  { key: 'TOUS',    label: 'Toutes' },
                  { key: 'GARDE',   label: '🌙 Garde' },
                  { key: 'OUVERTE', label: '🟢 Ouvertes' },
                ].map((f) => (
                  <TouchableOpacity
                    key={f.key}
                    style={[styles.filtreChip, filtre === f.key && styles.filtreChipActive]}
                    onPress={() => setFiltre(f.key)}
                  >
                    <Text style={[styles.filtreText, filtre === f.key && styles.filtreTextActive]}>{f.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                removeClippedSubviews={true}
                scrollEventThrottle={16}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
              >
                {pharmaciesFiltrees.length === 0 ? (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyIcon}>🌙</Text>
                    <Text style={styles.emptyTitle}>Aucune pharmacie</Text>
                    <Text style={styles.emptyText}>Aucune pharmacie ne correspond au filtre sélectionné.</Text>
                  </View>
                ) : pharmaciesFiltrees.map((p, i) => {
                  const s = getStatutStyle(p.statut);
                  return (
                    <View key={i} style={[styles.card, { borderLeftWidth: 4, borderLeftColor: p.estDeGarde ? '#f59e0b' : '#16a34a' }]}>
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
                      <Text style={styles.distance}>🚶 {p.distanceFormatee}</Text>
                    </View>
                  );
                })}
                <View style={{ height: 20 }} />
              </ScrollView>
            </>
          )}

          {/* ===== COMPARATEUR ===== */}
          {onglet === 'COMPARATEUR' && (
            <ScrollView
              style={styles.content}
              showsVerticalScrollIndicator={false}
              removeClippedSubviews={true}
              scrollEventThrottle={16}
            >
              {/* Barre recherche */}
              <View style={styles.searchBox}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Nom du médicament..."
                  placeholderTextColor="#94a3b8"
                  value={terme}
                  onChangeText={setTerme}
                  onSubmitEditing={handleComparaison}
                  returnKeyType="search"
                />
                <TouchableOpacity style={styles.searchBtn} onPress={handleComparaison} disabled={searching}>
                  {searching
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={styles.searchBtnText}>Comparer</Text>
                  }
                </TouchableOpacity>
              </View>

              {/* Suggestions */}
              {resultats.length === 0 && (
                <View style={styles.suggestions}>
                  {['Paracétamol', 'Amoxicilline', 'Quinine', 'Ibuprofène'].map((s) => (
                    <TouchableOpacity key={s} style={styles.suggestionChip} onPress={() => setTerme(s)}>
                      <Text style={styles.suggestionText}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Résumé économies */}
              {resultats.length > 1 && (
                <View style={styles.economiesBox}>
                  <View style={styles.economieItem}>
                    <Text style={styles.economieLabel}>Prix min</Text>
                    <Text style={[styles.economieValue, { color: '#15803d' }]}>{prixMin} F</Text>
                  </View>
                  <View style={styles.economieDivider} />
                  <View style={styles.economieItem}>
                    <Text style={styles.economieLabel}>Prix max</Text>
                    <Text style={[styles.economieValue, { color: '#dc2626' }]}>{prixMax} F</Text>
                  </View>
                  <View style={styles.economieDivider} />
                  <View style={styles.economieItem}>
                    <Text style={styles.economieLabel}>Économie</Text>
                    <Text style={[styles.economieValue, { color: COLORS.primary }]}>{prixMax - prixMin} F</Text>
                  </View>
                </View>
              )}

              {/* Tri */}
              {resultats.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.triRow}>
                  {[
                    { key: 'PRIX_ASC',  label: '💰 Prix ↑' },
                    { key: 'PRIX_DESC', label: '💰 Prix ↓' },
                    { key: 'DISTANCE',  label: '📍 Distance' },
                    { key: 'STOCK',     label: '📦 Stock' },
                  ].map((t) => (
                    <TouchableOpacity
                      key={t.key}
                      style={[styles.filtreChip, tri === t.key && styles.filtreChipActive, { marginRight: 8 }]}
                      onPress={() => setTri(t.key)}
                    >
                      <Text style={[styles.filtreText, tri === t.key && styles.filtreTextActive]}>{t.label}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

              {/* Résultats comparateur */}
              {resultatsTriés.map((item, i) => {
                const estMeilleurPrix = item.prix === prixMin && resultats.length > 1;
                return (
                  <View key={i} style={[styles.card, estMeilleurPrix && { borderWidth: 2, borderColor: '#16a34a' }]}>
                    {estMeilleurPrix && (
                      <View style={styles.bestBadge}>
                        <Text style={styles.bestBadgeText}>🏆 Meilleur prix</Text>
                      </View>
                    )}
                    <Text style={styles.nom}>{item.medicamentNom}</Text>
                    <Text style={styles.adresse}>🏥 {item.pharmacieNom}</Text>
                    <View style={styles.cardFooter}>
                      <Text style={styles.distance}>🚶 {item.distanceFormatee}</Text>
                      <Text style={[styles.prix, estMeilleurPrix && { color: '#15803d' }]}>
                        {item.prix} FCFA
                      </Text>
                    </View>
                  </View>
                );
              })}
              <View style={{ height: 20 }} />
            </ScrollView>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#f8fafc' },
  header:         { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 12, paddingHorizontal: 16 },
  title:          { fontSize: 20, fontWeight: '800', color: '#fff' },
  subtitle:       { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2, marginBottom: 10 },
  onglets:        { flexDirection: 'row', gap: 8 },
  onglet:         { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)' },
  ongletActive:   { backgroundColor: '#fff' },
  ongletText:     { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  ongletTextActive: { color: COLORS.primary },
  content:        { flex: 1, paddingHorizontal: 12 },
  statsRow:       { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  statItem:       { flex: 1, alignItems: 'center' },
  statNum:        { fontSize: 22, fontWeight: '900', color: COLORS.primary },
  statLab:        { fontSize: 10, fontWeight: '700', color: '#64748b', marginTop: 2 },
  statDivider:    { width: 1, height: 30, backgroundColor: '#e2e8f0' },
  filtreRow:      { flexDirection: 'row', gap: 8, padding: 10, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  filtreChip:     { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0' },
  filtreChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filtreText:     { fontSize: 12, fontWeight: '700', color: '#64748b' },
  filtreTextActive: { color: '#fff' },
  mapContainer:   { backgroundColor: '#fff', marginVertical: 12, borderRadius: 16, overflow: 'hidden', elevation: 3 },
  mapVisual:      { backgroundColor: '#e8f5e9', height: 140, justifyContent: 'center', alignItems: 'center' },
  mapEmoji:       { fontSize: 40, marginBottom: 6 },
  mapText:        { fontSize: 16, fontWeight: '800', color: '#1e293b' },
  mapCoords:      { fontSize: 11, color: '#64748b', marginTop: 2 },
  ouvrirBtn:      { backgroundColor: COLORS.primary, margin: 10, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  ouvrirBtnText:  { color: '#fff', fontSize: 13, fontWeight: '700' },
  sectionTitle:   { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 0.8, marginTop: 4, marginBottom: 10 },
  card:           { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, elevation: 2 },
  cardHeader:     { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  iconBox:        { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  iconEmoji:      { fontSize: 22 },
  cardInfo:       { flex: 1 },
  nom:            { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  adresse:        { fontSize: 12, color: '#64748b', marginTop: 2 },
  horaires:       { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  statutBadge:    { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  statutText:     { fontSize: 10, fontWeight: '800' },
  cardFooter:     { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8, marginTop: 8 },
  distance:       { fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  mapsLink:       { fontSize: 12, color: '#64748b', fontWeight: '600' },
  emptyState:     { alignItems: 'center', paddingTop: 60 },
  emptyIcon:      { fontSize: 50, marginBottom: 12 },
  emptyTitle:     { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  emptyText:      { fontSize: 13, color: '#64748b', textAlign: 'center', marginTop: 6 },
  searchBox:      { flexDirection: 'row', gap: 8, marginVertical: 12 },
  searchInput:    { flex: 1, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#1e293b', borderWidth: 1, borderColor: '#e2e8f0', elevation: 1 },
  searchBtn:      { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center', elevation: 2 },
  searchBtnText:  { color: '#fff', fontSize: 13, fontWeight: '800' },
  suggestions:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  suggestionChip: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  suggestionText: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  economiesBox:   { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 12, marginBottom: 12, elevation: 2 },
  economieItem:   { flex: 1, alignItems: 'center' },
  economieLabel:  { fontSize: 10, color: '#64748b', fontWeight: '700', marginBottom: 2 },
  economieValue:  { fontSize: 16, fontWeight: '900' },
  economieDivider: { width: 1, backgroundColor: '#e2e8f0' },
  triRow:         { marginBottom: 12 },
  bestBadge:      { backgroundColor: '#dcfce7', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 8 },
  bestBadgeText:  { fontSize: 11, fontWeight: '800', color: '#15803d' },
  prix:           { fontSize: 18, fontWeight: '900', color: COLORS.primary },
});
