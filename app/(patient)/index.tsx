import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
} from 'react-native';
import { useAuthStore } from '@/src/store';
import { COLORS } from '@/src/constants/api';
import MedicamentService from '@/src/services/medicamentService';
import apiClient from '@/src/services/client';
import { RechercheResult } from '@/src/types';

const FORMES = [
  { key: 'Tous',       label: 'Tous',      emoji: '' },
  { key: 'SOLIDE',     label: 'Solides',   emoji: '💊' },
  { key: 'LIQUIDE',    label: 'Liquides',  emoji: '💧' },
  { key: 'SEMI_SOLIDE',label: 'Semi-sol.', emoji: '🧴' },
  { key: 'GAZ',        label: 'Gaz',       emoji: '💨' },
];

export default function PatientHome() {
  const { user } = useAuthStore();
  const [terme, setTerme]               = useState('');
  const [forme, setForme]               = useState('Tous');
  const [resultats, setResultats]       = useState<RechercheResult[]>([]);
  const [pharmacies, setPharmacies]     = useState<any[]>([]);
  const [historique, setHistorique]     = useState<any[]>([]);
  const [isLoading, setIsLoading]       = useState(false);
  const [rechercheFaite, setRechercheFaite] = useState(false);
  const [error, setError]               = useState('');
  const prenom = user?.nomComplet?.split(' ')[0] ?? '';

  useEffect(() => {
    chargerDonnees();
  }, []);

 
  const chargerDonnees = async () => {
  try {
    const [pharmRes, histRes] = await Promise.all([
      apiClient.get('/pharmacies/nearby?lat=3.0167&lon=11.9833'),
      apiClient.get('/patients/me/historique?taille=5'),
    ]);
    // Vérifier que c'est bien un tableau
    setPharmacies(Array.isArray(pharmRes.data) ? pharmRes.data : []);
    setHistorique(Array.isArray(histRes.data) ? histRes.data : []);
  } catch {
    setPharmacies([]);
    setHistorique([]);
  }
};

  const handleRecherche = async () => {
    if (!terme.trim()) return;
    setIsLoading(true);
    setError('');
    try {
      const data = await MedicamentService.rechercher({
        terme,
        latitude: 3.0167,
        longitude: 11.9833,
        patientId: user?.utilisateurId,
        formeGalenique: forme === 'Tous' ? undefined : forme,
      });
      setResultats(Array.isArray(data) ? data : []);
      setRechercheFaite(true);
      chargerDonnees();
    } catch {
      setError('Erreur lors de la recherche.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatutStyle = (statut: string) => {
    if (statut === 'OUVERTE') return { bg: '#e8f5e9', text: '#2e7d32' };
    if (statut === 'GARDE')   return { bg: '#fff8e1', text: '#f57f17' };
    return { bg: '#ffebee', text: '#c62828' };
  };

  const getFormeStyle = (forme: string) => {
    if (forme === 'SOLIDE')      return { bg: '#ede7f6', text: '#4527a0' };
    if (forme === 'LIQUIDE')     return { bg: '#e3f2fd', text: '#0d47a1' };
    if (forme === 'SEMI_SOLIDE') return { bg: '#fce4ec', text: '#880e4f' };
    return { bg: '#e8f5e9', text: '#1b5e20' };
  };

  return (
    <View style={styles.container}>

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.bonjour}>Bonjour 👋</Text>
            <Text style={styles.prenom}>{prenom}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{prenom.charAt(0)}</Text>
          </View>
        </View>

        {/* Barre de recherche */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un médicament..."
            placeholderTextColor="rgba(255,255,255,0.6)"
            value={terme}
            onChangeText={setTerme}
            onSubmitEditing={handleRecherche}
            returnKeyType="search"
          />
          {terme.length > 0 && (
            <TouchableOpacity onPress={() => { setTerme(''); setResultats([]); setRechercheFaite(false); }}>
              <Text style={styles.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handleRecherche} style={styles.searchSubmit}>
            {isLoading
              ? <ActivityIndicator color={COLORS.primary} size="small" />
              : <Text style={styles.searchSubmitText}>→</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Filtres formes galéniques */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.formesRow}>
          {FORMES.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.formeChip, forme === f.key && styles.formeChipActive]}
              onPress={() => setForme(f.key)}
            >
              <Text style={[styles.formeText, forme === f.key && styles.formeTextActive]}>
                {f.emoji} {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : null}

        {/* ── RÉSULTATS DE RECHERCHE ── */}
        {rechercheFaite ? (
          <>
            <Text style={styles.sectionTitle}>
              {resultats.length} résultat(s) pour "{terme}"
            </Text>
            {resultats.length === 0 ? (
              <View style={styles.emptyResults}>
                <Text style={styles.emptyIcon}>🔍</Text>
                <Text style={styles.emptyText}>Aucun médicament trouvé à Sangmélima</Text>
              </View>
            ) : (
              resultats.map((item, i) => {
                const statutStyle = getStatutStyle(item.pharmacieStatut);
                const formeStyle  = getFormeStyle(item.formeGalenique);
                return (
                  <View key={i} style={styles.resultCard}>
                    {/* Pharmacie */}
                    <View style={styles.resultPharmacieRow}>
                      <View style={styles.pharmacieIconBox}>
                        <Text style={styles.pharmacieIcon}>🏥</Text>
                      </View>
                      <View style={styles.resultPharmacieInfo}>
                        <Text style={styles.resultPharmacieName}>{item.pharmacieNom}</Text>
                        <Text style={styles.resultPharmacieAdresse}>
                          📍 {item.distanceFormatee} · {item.pharmacieAdresse}
                        </Text>
                      </View>
                      <View style={[styles.statutBadge, { backgroundColor: statutStyle.bg }]}>
                        <Text style={[styles.statutText, { color: statutStyle.text }]}>
                          {item.pharmacieStatut === 'OUVERTE' ? 'Ouverte' :
                           item.pharmacieStatut === 'GARDE'   ? 'Garde'   : 'Fermée'}
                        </Text>
                      </View>
                      <Text style={styles.distanceBadge}>{item.distanceFormatee}</Text>
                    </View>

                    {/* Médicament */}
                    <Text style={styles.resultMedicamentNom}>{item.medicamentNom}</Text>
                    <View style={[styles.formeBadge, { backgroundColor: formeStyle.bg }]}>
                      <Text style={[styles.formeBadgeText, { color: formeStyle.text }]}>
                        {item.formeGalenique === 'SOLIDE'      ? '💊 Solide' :
                         item.formeGalenique === 'LIQUIDE'     ? '💧 Liquide' :
                         item.formeGalenique === 'SEMI_SOLIDE' ? '🧴 Semi-solide' : '💨 Gaz'}
                        {item.conditionnement ? ` — ${item.conditionnement}` : ''}
                      </Text>
                    </View>
                    {item.fabricant && (
                      <Text style={styles.fabricant}>Fabricant : {item.fabricant}</Text>
                    )}
                    <View style={styles.resultFooter}>
                      <Text style={styles.stockText}>
                        Stock : <Text style={styles.stockValue}>{item.quantiteDisponible} boîtes</Text>
                      </Text>
                      <Text style={styles.prixText}>{item.prix} <Text style={styles.prixUnit}>FCFA</Text></Text>
                    </View>
                    <View style={styles.resultActions}>
                      <TouchableOpacity style={styles.actionBtn}>
                        <Text style={styles.actionBtnText}>📍 Localiser</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.actionBtn}>
                        <Text style={styles.actionBtnText}>📞 Appeler</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </>
        ) : (
          <>
            {/* ── PHARMACIES PROCHES ── */}
            {pharmacies.length > 0 && (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Pharmacies proches</Text>
                  <TouchableOpacity>
                    <Text style={styles.voirTout}>Voir tout</Text>
                  </TouchableOpacity>
                </View>
                {pharmacies.map((p, i) => {
                  const s = getStatutStyle(p.statut);
                  return (
                    <View key={i} style={styles.pharmacieCard}>
                      <View style={styles.pharmacieIconBox}>
                        <Text style={styles.pharmacieIcon}>🏥</Text>
                      </View>
                      <View style={styles.pharmacieCardInfo}>
                        <Text style={styles.pharmacieCardNom}>{p.nom}</Text>
                        <Text style={styles.pharmacieCardAdresse}>
                          📍 {p.distanceFormatee} · {p.adresse}
                        </Text>
                      </View>
                      <View style={[styles.statutBadge, { backgroundColor: s.bg }]}>
                        <Text style={[styles.statutText, { color: s.text }]}>
                          {p.statut === 'OUVERTE' ? 'Ouverte' :
                           p.statut === 'GARDE'   ? 'Garde'   : 'Fermée'}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </>
            )}

            {/* ── RECHERCHES RÉCENTES ── */}
            {historique.length > 0 && (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Récemment recherchés</Text>
                  <TouchableOpacity>
                    <Text style={styles.voirTout}>Tout voir</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {historique.map((h, i) => (
                    <TouchableOpacity
                      key={i}
                      style={styles.historiqueChip}
                      onPress={() => { setTerme(h.terme); }}
                    >
                      <Text style={styles.historiqueIcon}>🔍</Text>
                      <Text style={styles.historiqueTerme}>{h.terme}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}

            {/* ── ÉTAT VIDE ── */}
            {pharmacies.length === 0 && historique.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateIcon}>💊</Text>
                <Text style={styles.emptyStateTitle}>Trouvez vos médicaments</Text>
                <Text style={styles.emptyStateText}>
                  Tapez le nom d'un médicament pour trouver les pharmacies disponibles à Sangmélima.
                </Text>
                <View style={styles.suggestionsRow}>
                  {['Paracétamol', 'Quinine', 'Artémether', 'Amoxicilline'].map((s) => (
                    <TouchableOpacity
                      key={s}
                      style={styles.suggestionChip}
                      onPress={() => setTerme(s)}
                    >
                      <Text style={styles.suggestionText}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: '#f8fafc' },
  header:             { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 },
  headerTop:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  bonjour:            { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  prenom:             { fontSize: 24, fontWeight: '800', color: '#fff' },
  avatar:             { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center' },
  avatarText:         { fontSize: 18, fontWeight: '800', color: '#fff' },
  searchBox:          { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, paddingHorizontal: 14, marginBottom: 12 },
  searchIcon:         { fontSize: 16, marginRight: 8 },
  searchInput:        { flex: 1, paddingVertical: 13, fontSize: 14, color: '#fff' },
  clearBtn:           { color: 'rgba(255,255,255,0.7)', fontSize: 16, padding: 4 },
  searchSubmit:       { backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 8, padding: 8, marginLeft: 6 },
  searchSubmitText:   { color: '#fff', fontSize: 16, fontWeight: '800' },
  formesRow:          { marginBottom: 4 },
  formeChip:          { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', marginRight: 8 },
  formeChipActive:    { backgroundColor: '#fff' },
  formeText:          { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.9)' },
  formeTextActive:    { color: COLORS.primary },
  content:            { flex: 1, padding: 16 },
  errorBox:           { backgroundColor: '#fee2e2', borderRadius: 10, padding: 12, marginBottom: 12 },
  errorText:          { fontSize: 13, color: '#c62828' },
  sectionHeader:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 8 },
  sectionTitle:       { fontSize: 15, fontWeight: '800', color: '#1e293b', marginBottom: 10, marginTop: 8 },
  voirTout:           { fontSize: 13, color: COLORS.primary, fontWeight: '700' },
  pharmacieCard:      { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  pharmacieIconBox:   { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  pharmacieIcon:      { fontSize: 22 },
  pharmacieCardInfo:  { flex: 1 },
  pharmacieCardNom:   { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  pharmacieCardAdresse:{ fontSize: 12, color: '#64748b', marginTop: 2 },
  statutBadge:        { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statutText:         { fontSize: 11, fontWeight: '700' },
  historiqueChip:     { backgroundColor: '#fff', borderRadius: 14, padding: 12, marginRight: 10, alignItems: 'center', minWidth: 90, elevation: 1 },
  historiqueIcon:     { fontSize: 20, marginBottom: 4 },
  historiqueTerme:    { fontSize: 11, fontWeight: '700', color: '#1e293b', textAlign: 'center' },
  emptyState:         { alignItems: 'center', paddingTop: 40, paddingHorizontal: 20 },
  emptyStateIcon:     { fontSize: 56, marginBottom: 16 },
  emptyStateTitle:    { fontSize: 20, fontWeight: '800', color: '#1e293b', marginBottom: 8 },
  emptyStateText:     { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  suggestionsRow:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  suggestionChip:     { backgroundColor: '#fff', borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  suggestionText:     { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  resultCard:         { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6 },
  resultPharmacieRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  resultPharmacieInfo:{ flex: 1, marginLeft: 10 },
  resultPharmacieName:{ fontSize: 13, fontWeight: '800', color: '#1e293b' },
  resultPharmacieAdresse: { fontSize: 11, color: '#64748b', marginTop: 1 },
  distanceBadge:      { fontSize: 13, fontWeight: '800', color: COLORS.primary, marginLeft: 8 },
  resultMedicamentNom:{ fontSize: 17, fontWeight: '800', color: '#1e293b', marginBottom: 6 },
  formeBadge:         { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginBottom: 6 },
  formeBadgeText:     { fontSize: 12, fontWeight: '700' },
  fabricant:          { fontSize: 12, color: '#64748b', marginBottom: 2 },
  resultFooter:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  stockText:          { fontSize: 13, color: '#64748b' },
  stockValue:         { color: COLORS.primary, fontWeight: '800' },
  prixText:           { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  prixUnit:           { fontSize: 13, fontWeight: '600' },
  resultActions:      { flexDirection: 'row', gap: 10, marginTop: 12 },
  actionBtn:          { flex: 1, backgroundColor: '#f8fafc', borderRadius: 10, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  actionBtnText:      { fontSize: 13, fontWeight: '700', color: '#1e293b' },
  emptyResults:       { alignItems: 'center', paddingTop: 40 },
  emptyIcon:          { fontSize: 40, marginBottom: 12 },
  emptyText:          { fontSize: 14, color: '#64748b', textAlign: 'center' },
});
