// app/(patient)/index.tsx
import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { COLORS } from '@/src/constants/api';
import { useAuthStore } from '@/src/store';
import apiClient from '@/src/services/client';
import MedicamentService from '@/src/services/medicamentService';
import FormeBadge from '@/src/components/FormeBadge';

type Onglet = 'ACCUEIL' | 'RECHERCHE' | 'HISTORIQUE';

const FORMES = ['Toutes', 'SOLIDE', 'LIQUIDE', 'SEMI_SOLIDE', 'GAZ'];

export default function Index() {
  const { user }                          = useAuthStore();
  const [onglet, setOnglet]               = useState<Onglet>('ACCUEIL');
  const [pharmacies, setPharmacies]       = useState<any[]>([]);
  const [isLoading, setIsLoading]         = useState(true);
  const [refreshing, setRefreshing]       = useState(false);

  // Recherche
  const [terme, setTerme]                 = useState('');
  const [forme, setForme]                 = useState('Toutes');
  const [resultats, setResultats]         = useState<any[]>([]);
  const [searching, setSearching]         = useState(false);
  const [rechercheFaite, setRechercheFaite] = useState(false);

  // Historique
  const [historique, setHistorique]       = useState<any[]>([]);

  useEffect(() => { chargerDonnees(); }, []);

  const chargerDonnees = async () => {
    try {
      const [pharmRes, histRes] = await Promise.all([
        apiClient.get('/pharmacies/nearby?lat=3.0167&lon=11.9833'),
        apiClient.get('/historique/me').catch(() => ({ data: [] })),
      ]);
      setPharmacies(Array.isArray(pharmRes.data) ? pharmRes.data : []);
      setHistorique(Array.isArray(histRes.data) ? histRes.data : []);
    } catch {}
    finally { setIsLoading(false); setRefreshing(false); }
  };

  const onRefresh = () => { setRefreshing(true); chargerDonnees(); };

  const handleRecherche = async () => {
    if (!terme.trim()) return;
    setSearching(true);
    try {
      const data = await MedicamentService.rechercher({
        terme,
        latitude: 3.0167,
        longitude: 11.9833,
        patientId: user?.utilisateurId,
        formeGalenique: forme === 'Toutes' ? undefined : forme,
      });
      setResultats(Array.isArray(data) ? data : []);
      setRechercheFaite(true);
    } catch {}
    finally { setSearching(false); }
  };

  const getStatutColor = (statut: string) => {
    if (statut === 'OUVERTE') return COLORS.primary;
    if (statut === 'GARDE')   return '#f59e0b';
    return '#ef4444';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Bonjour 👋</Text>
            <Text style={styles.userName}>{user?.nom ?? 'Patient'}</Text>
          </View>
          <View style={styles.appBadge}>
            <Text style={styles.appBadgeText}>MEBIANG-HUB</Text>
          </View>
        </View>

        {/* Onglets */}
        <View style={styles.onglets}>
          {([
            { key: 'ACCUEIL',    label: '🏠 Accueil' },
            { key: 'RECHERCHE',  label: '🔍 Recherche' },
            { key: 'HISTORIQUE', label: '📋 Historique' },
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
          {/* ===== ACCUEIL ===== */}
          {onglet === 'ACCUEIL' && (
            <ScrollView
              style={styles.content}
              showsVerticalScrollIndicator={false}
              removeClippedSubviews={true}
              scrollEventThrottle={16}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
            >
              {/* Stats rapides */}
              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statNum}>{pharmacies.length}</Text>
                  <Text style={styles.statLab}>Pharmacies</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNum}>{pharmacies.filter(p => p.statut === 'OUVERTE').length}</Text>
                  <Text style={styles.statLab}>Ouvertes</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNum}>{pharmacies.filter(p => p.statut === 'GARDE' || p.estDeGarde).length}</Text>
                  <Text style={styles.statLab}>De garde</Text>
                </View>
              </View>

              {/* Barre recherche rapide */}
              <TouchableOpacity style={styles.quickSearch} onPress={() => setOnglet('RECHERCHE')}>
                <Text style={styles.quickSearchIcon}>🔍</Text>
                <Text style={styles.quickSearchText}>Rechercher un médicament...</Text>
              </TouchableOpacity>

              {/* Pharmacies proches */}
              <Text style={styles.sectionTitle}>PHARMACIES À PROXIMITÉ</Text>
              {pharmacies.slice(0, 3).map((p, i) => (
                <View key={i} style={styles.pharmacieCard}>
                  <View style={styles.pharmacieIconBox}>
                    <Text style={styles.pharmacieIcon}>🏥</Text>
                  </View>
                  <View style={styles.pharmacieInfo}>
                    <Text style={styles.pharmacieNom}>{p.nom}</Text>
                    <Text style={styles.pharmacieAdresse}>📍 {p.adresse}</Text>
                    <Text style={styles.pharmacieDistance}>🚶 {p.distanceFormatee}</Text>
                  </View>
                  <View style={[styles.statutDot, { backgroundColor: getStatutColor(p.statut) }]} />
                </View>
              ))}

              {/* Accès rapides */}
              <Text style={styles.sectionTitle}>ACCÈS RAPIDES</Text>
              <View style={styles.raccourcisGrid}>
                <TouchableOpacity style={styles.raccourciCard} onPress={() => setOnglet('RECHERCHE')}>
                  <Text style={styles.raccourciEmoji}>💊</Text>
                  <Text style={styles.raccourciLabel}>Chercher</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.raccourciCard, { backgroundColor: '#fff3e0' }]}>
                  <Text style={styles.raccourciEmoji}>🗺️</Text>
                  <Text style={styles.raccourciLabel}>Carte</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.raccourciCard, { backgroundColor: '#fce4ec' }]}>
                  <Text style={styles.raccourciEmoji}>📦</Text>
                  <Text style={styles.raccourciLabel}>Commandes</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.raccourciCard, { backgroundColor: '#e8f5e9' }]}>
                  <Text style={styles.raccourciEmoji}>💰</Text>
                  <Text style={styles.raccourciLabel}>Comparer</Text>
                </TouchableOpacity>
              </View>

              <View style={{ height: 20 }} />
            </ScrollView>
          )}

          {/* ===== RECHERCHE ===== */}
          {onglet === 'RECHERCHE' && (
            <>
              {/* Barre de recherche */}
              <View style={styles.searchContainer}>
                <View style={styles.searchBox}>
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Nom du médicament..."
                    placeholderTextColor="#94a3b8"
                    value={terme}
                    onChangeText={setTerme}
                    onSubmitEditing={handleRecherche}
                    returnKeyType="search"
                    autoFocus
                  />
                  {terme.length > 0 && (
                    <TouchableOpacity onPress={() => { setTerme(''); setResultats([]); setRechercheFaite(false); }}>
                      <Text style={styles.clearBtn}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <TouchableOpacity style={styles.searchBtn} onPress={handleRecherche} disabled={searching}>
                  {searching
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={styles.searchBtnText}>Chercher</Text>
                  }
                </TouchableOpacity>
              </View>

              {/* Filtres formes */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.formesRow}>
                {FORMES.map((f) => (
                  <TouchableOpacity
                    key={f}
                    style={[styles.formeChip, forme === f && styles.formeChipActive]}
                    onPress={() => setForme(f)}
                  >
                    <Text style={[styles.formeText, forme === f && styles.formeTextActive]}>
                      {f === 'Toutes' ? 'Toutes' :
                       f === 'SOLIDE' ? '💊 Solide' :
                       f === 'LIQUIDE' ? '💧 Liquide' :
                       f === 'SEMI_SOLIDE' ? '🧴 Semi-solide' : '💨 Gaz'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <ScrollView style={styles.content} showsVerticalScrollIndicator={false} removeClippedSubviews={true} scrollEventThrottle={16}>
                {rechercheFaite && (
                  <Text style={styles.resultCount}>
                    {resultats.length > 0 ? `${resultats.length} résultat(s) pour "${terme}"` : `Aucun résultat pour "${terme}"`}
                  </Text>
                )}

                {resultats.map((item, i) => (
                  <View key={i} style={styles.resultCard}>
                    <View style={styles.resultHeader}>
                      <Text style={styles.medicamentNom}>💊 {item.medicamentNom}</Text>
                      <Text style={styles.prix}>{item.prix} F</Text>
                    </View>
                    <FormeBadge forme={item.formeGalenique} conditionnement={item.conditionnement} size="sm" />
                    <Text style={styles.pharmacieNom}>🏥 {item.pharmacieNom}</Text>
                    <Text style={styles.pharmacieAdresse}>📍 {item.pharmacieAdresse}</Text>
                    <View style={styles.resultFooter}>
                      <Text style={styles.distance}>🚶 {item.distanceFormatee}</Text>
                      <Text style={styles.stock}>Stock: {item.quantiteDisponible}</Text>
                    </View>
                  </View>
                ))}

                {!rechercheFaite && (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyIcon}>🔍</Text>
                    <Text style={styles.emptyTitle}>Recherche avancée</Text>
                    <Text style={styles.emptyText}>Filtrez par forme galénique pour affiner vos résultats.</Text>
                  </View>
                )}
                <View style={{ height: 20 }} />
              </ScrollView>
            </>
          )}

          {/* ===== HISTORIQUE ===== */}
          {onglet === 'HISTORIQUE' && (
            <ScrollView
              style={styles.content}
              showsVerticalScrollIndicator={false}
              removeClippedSubviews={true}
              scrollEventThrottle={16}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
            >
              {historique.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>📋</Text>
                  <Text style={styles.emptyTitle}>Aucun historique</Text>
                  <Text style={styles.emptyText}>Vos recherches précédentes apparaîtront ici.</Text>
                </View>
              ) : historique.map((h, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.histCard}
                  onPress={() => { setTerme(h.terme); setOnglet('RECHERCHE'); handleRecherche(); }}
                >
                  <Text style={styles.histEmoji}>🕐</Text>
                  <View style={styles.histInfo}>
                    <Text style={styles.histTerme}>{h.terme}</Text>
                    <Text style={styles.histDate}>{new Date(h.dateRecherche).toLocaleDateString('fr-FR')}</Text>
                  </View>
                  <Text style={styles.histArrow}>→</Text>
                </TouchableOpacity>
              ))}
              <View style={{ height: 20 }} />
            </ScrollView>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#f8fafc' },
  header:           { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 12, paddingHorizontal: 16 },
  headerTop:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  greeting:         { fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  userName:         { fontSize: 20, fontWeight: '900', color: '#fff' },
  appBadge:         { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  appBadgeText:     { color: '#fff', fontSize: 12, fontWeight: '800' },
  onglets:          { flexDirection: 'row', gap: 8 },
  onglet:           { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)' },
  ongletActive:     { backgroundColor: '#fff' },
  ongletText:       { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  ongletTextActive: { color: COLORS.primary },
  content:          { flex: 1, paddingHorizontal: 12 },
  statsRow:         { flexDirection: 'row', gap: 10, marginTop: 14, marginBottom: 12 },
  statCard:         { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 14, alignItems: 'center', elevation: 2 },
  statNum:          { fontSize: 24, fontWeight: '900', color: COLORS.primary },
  statLab:          { fontSize: 10, fontWeight: '700', color: '#64748b', marginTop: 2 },
  quickSearch:      { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 16, elevation: 2, gap: 10 },
  quickSearchIcon:  { fontSize: 18 },
  quickSearchText:  { fontSize: 14, color: '#94a3b8', fontWeight: '600' },
  sectionTitle:     { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 0.8, marginBottom: 10, marginTop: 4 },
  pharmacieCard:    { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 12, marginBottom: 8, elevation: 2 },
  pharmacieIconBox: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  pharmacieIcon:    { fontSize: 20 },
  pharmacieInfo:    { flex: 1 },
  pharmacieNom:     { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  pharmacieAdresse: { fontSize: 11, color: '#64748b', marginTop: 1 },
  pharmacieDistance:{ fontSize: 11, color: COLORS.primary, fontWeight: '700', marginTop: 1 },
  statutDot:        { width: 10, height: 10, borderRadius: 5 },
  raccourcisGrid:   { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  raccourciCard:    { width: '47%', backgroundColor: '#e8f4ff', borderRadius: 14, padding: 16, alignItems: 'center', elevation: 1 },
  raccourciEmoji:   { fontSize: 28, marginBottom: 6 },
  raccourciLabel:   { fontSize: 12, fontWeight: '800', color: '#1e293b' },
  searchContainer:  { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  searchBox:        { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  searchInput:      { flex: 1, paddingVertical: 11, fontSize: 14, color: '#1e293b' },
  clearBtn:         { color: '#94a3b8', fontSize: 16, padding: 4 },
  searchBtn:        { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center', elevation: 2 },
  searchBtnText:    { color: '#fff', fontSize: 13, fontWeight: '800' },
  formesRow:        { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  formeChip:        { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0', marginRight: 8 },
  formeChipActive:  { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  formeText:        { fontSize: 12, fontWeight: '600', color: '#64748b' },
  formeTextActive:  { color: '#fff' },
  resultCount:      { fontSize: 13, color: '#64748b', marginVertical: 10, fontWeight: '600' },
  resultCard:       { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, elevation: 2 },
  resultHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  medicamentNom:    { fontSize: 15, fontWeight: '800', color: '#1e293b', flex: 1 },
  prix:             { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  resultFooter:     { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8, marginTop: 8 },
  distance:         { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  stock:            { fontSize: 12, color: '#64748b' },
  emptyState:       { alignItems: 'center', paddingTop: 60 },
  emptyIcon:        { fontSize: 50, marginBottom: 16 },
  emptyTitle:       { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 8 },
  emptyText:        { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20 },
  histCard:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 8, elevation: 2 },
  histEmoji:        { fontSize: 20, marginRight: 12 },
  histInfo:         { flex: 1 },
  histTerme:        { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  histDate:         { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  histArrow:        { fontSize: 16, color: '#94a3b8', fontWeight: '700' },
});
