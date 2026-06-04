import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
} from 'react-native';
import { useAuthStore } from '@/src/store';
import { COLORS } from '@/src/constants/api';
import MedicamentService from '@/src/services/medicamentService';
import { RechercheResult } from '@/src/types';
import FormeBadge from '@/src/components/FormeBadge';

const FORMES = ['Toutes', 'SOLIDE', 'LIQUIDE', 'SEMI_SOLIDE', 'GAZ'];

export default function Resultats() {
  const { user } = useAuthStore();
  const [terme, setTerme]         = useState('');
  const [forme, setForme]         = useState('Toutes');
  const [resultats, setResultats] = useState<RechercheResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [rechercheFaite, setRechercheFaite] = useState(false);
  const [error, setError]         = useState('');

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
        formeGalenique: forme === 'Toutes' ? undefined : forme,
      });
      setResultats(data);
      setRechercheFaite(true);
    } catch {
      setError('Erreur lors de la recherche.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatutColor = (statut: string) => {
    if (statut === 'OUVERTE') return COLORS.primary;
    if (statut === 'GARDE')   return COLORS.warning;
    return COLORS.error;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔍 Recherche avancée</Text>

        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="Nom du médicament..."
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
        </View>

        <TouchableOpacity
          style={[styles.searchBtn, isLoading && { opacity: 0.7 }]}
          onPress={handleRecherche}
          disabled={isLoading}
        >
          {isLoading
            ? <ActivityIndicator color={COLORS.primary} size="small" />
            : <Text style={styles.searchBtnText}>Rechercher</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Filtres formes galéniques */}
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

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : null}

        {rechercheFaite && (
          <Text style={styles.resultCount}>
            {resultats.length > 0
              ? `${resultats.length} résultat(s) pour "${terme}"`
              : `Aucun résultat pour "${terme}"`
            }
          </Text>
        )}

        {resultats.map((item, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.medicamentNom}>💊 {item.medicamentNom}</Text>
              <Text style={styles.prix}>{item.prix} FCFA</Text>
            </View>
            <Text style={styles.forme}>{item.formeGalenique}{item.conditionnement ? ` · ${item.conditionnement}` : ''}</Text>
            <View style={styles.pharmacieRow}>
              <Text style={styles.pharmacieNom}>🏥 {item.pharmacieNom}</Text>
              <View style={[styles.statutBadge, { backgroundColor: getStatutColor(item.pharmacieStatut) + '20' }]}>
                <Text style={[styles.statutText, { color: getStatutColor(item.pharmacieStatut) }]}>
                  {item.pharmacieStatut}
                </Text>
              </View>
            </View>
            <Text style={styles.adresse}>📍 {item.pharmacieAdresse}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.distance}>🚶 {item.distanceFormatee}</Text>
              <Text style={styles.stock}>Stock : {item.quantiteDisponible} unités</Text>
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
    </View>
  );
}


const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  header:       { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 },
  title:        { fontSize: 18, fontWeight: '800', color: COLORS.white, marginBottom: 12 },
  searchBox:    { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4, marginBottom: 10 },
  searchInput:  { flex: 1, paddingVertical: 10, fontSize: 14, color: COLORS.white },
  clearBtn:     { color: 'rgba(255,255,255,0.7)', fontSize: 16, padding: 4 },
  searchBtn:    { backgroundColor: COLORS.white, borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  searchBtnText:{ color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  formesRow:    { backgroundColor: COLORS.white, paddingVertical: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  formeChip:    { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, marginRight: 8 },
  formeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  formeText:    { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  formeTextActive: { color: COLORS.white },
  content:      { flex: 1, padding: 16 },
  errorBox:     { backgroundColor: '#fee2e2', borderRadius: 10, padding: 12, marginBottom: 12 },
  errorText:    { fontSize: 13, color: COLORS.error },
  resultCount:  { fontSize: 13, color: COLORS.textSecondary, marginBottom: 12, fontWeight: '600' },
  card:         { backgroundColor: COLORS.white, borderRadius: 14, padding: 16, marginBottom: 12, elevation: 2 },
  cardHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  medicamentNom:{ fontSize: 15, fontWeight: '800', color: COLORS.text, flex: 1 },
  prix:         { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  forme:        { fontSize: 12, color: COLORS.textSecondary, marginBottom: 10 },
  pharmacieRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  pharmacieNom: { fontSize: 13, fontWeight: '700', color: COLORS.text, flex: 1 },
  statutBadge:  { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statutText:   { fontSize: 10, fontWeight: '700' },
  adresse:      { fontSize: 12, color: COLORS.textSecondary, marginBottom: 10 },
  cardFooter:   { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 8 },
  distance:     { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  stock:        { fontSize: 12, color: COLORS.textSecondary },
  emptyState:   { alignItems: 'center', paddingTop: 60 },
  emptyIcon:    { fontSize: 50, marginBottom: 16 },
  emptyTitle:   { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  emptyText:    { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
});
