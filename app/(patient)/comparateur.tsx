// app/(patient)/comparateur.tsx
import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { COLORS } from '@/src/constants/api';
import MedicamentService from '@/src/services/medicamentService';
import FormeBadge from '@/src/components/FormeBadge';
import { useAuthStore } from '@/src/store';

export default function Comparateur() {
  const { user }                    = useAuthStore();
  const [terme, setTerme]           = useState('');
  const [resultats, setResultats]   = useState<any[]>([]);
  const [isLoading, setIsLoading]   = useState(false);
  const [rechercheFaite, setRechercheFaite] = useState(false);
  const [tri, setTri]               = useState('PRIX_ASC');

  const handleRecherche = async () => {
    if (!terme.trim()) return;
    setIsLoading(true);
    try {
      const data = await MedicamentService.rechercher({
        terme,
        latitude: 3.0167,
        longitude: 11.9833,
        patientId: user?.utilisateurId,
      });
      setResultats(Array.isArray(data) ? data : []);
      setRechercheFaite(true);
    } catch {}
    finally { setIsLoading(false); }
  };

  const resultatsTriés = [...resultats].sort((a, b) => {
    if (tri === 'PRIX_ASC')  return a.prix - b.prix;
    if (tri === 'PRIX_DESC') return b.prix - a.prix;
    if (tri === 'DISTANCE')  return a.distanceKm - b.distanceKm;
    if (tri === 'STOCK')     return b.quantiteDisponible - a.quantiteDisponible;
    return 0;
  });

  const prixMin = resultats.length > 0 ? Math.min(...resultats.map(r => r.prix)) : 0;
  const prixMax = resultats.length > 0 ? Math.max(...resultats.map(r => r.prix)) : 0;
  const economies = prixMax - prixMin;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>💰 Comparateur de prix</Text>
        <Text style={styles.subtitle}>Trouvez le meilleur prix à Sangmélima</Text>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Nom du médicament..."
            placeholderTextColor="rgba(255,255,255,0.6)"
            value={terme}
            onChangeText={setTerme}
            onSubmitEditing={handleRecherche}
            returnKeyType="search"
          />
          <TouchableOpacity
            style={styles.searchBtn}
            onPress={handleRecherche}
            disabled={isLoading}
          >
            {isLoading
              ? <ActivityIndicator color={COLORS.primary} size="small" />
              : <Text style={styles.searchBtnText}>Comparer</Text>
            }
          </TouchableOpacity>
        </View>
      </View>

      {/* Résumé économies */}
      {rechercheFaite && resultats.length > 1 && (
        <View style={styles.economiesBox}>
          <View style={styles.economieItem}>
            <Text style={styles.economieLabel}>Prix le plus bas</Text>
            <Text style={[styles.economieValue, { color: '#15803d' }]}>{prixMin} FCFA</Text>
          </View>
          <View style={styles.economieDivider} />
          <View style={styles.economieItem}>
            <Text style={styles.economieLabel}>Prix le plus haut</Text>
            <Text style={[styles.economieValue, { color: '#dc2626' }]}>{prixMax} FCFA</Text>
          </View>
          <View style={styles.economieDivider} />
          <View style={styles.economieItem}>
            <Text style={styles.economieLabel}>Économie possible</Text>
            <Text style={[styles.economieValue, { color: COLORS.primary }]}>{economies} FCFA</Text>
          </View>
        </View>
      )}

      {/* Filtres tri */}
      {rechercheFaite && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.triRow}>
          {[
            { key: 'PRIX_ASC',  label: '💰 Prix ↑' },
            { key: 'PRIX_DESC', label: '💰 Prix ↓' },
            { key: 'DISTANCE',  label: '📍 Distance' },
            { key: 'STOCK',     label: '📦 Stock' },
          ].map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.triChip, tri === t.key && styles.triChipActive]}
              onPress={() => setTri(t.key)}
            >
              <Text style={[styles.triText, tri === t.key && styles.triTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        {/* Résultats */}
        {rechercheFaite && resultats.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>Aucun résultat</Text>
            <Text style={styles.emptyText}>Aucune pharmacie ne propose "{terme}"</Text>
          </View>
        )}

        {resultatsTriés.map((item, i) => {
          const estMeilleurPrix = item.prix === prixMin && resultats.length > 1;
          return (
            <View key={i} style={[styles.card, estMeilleurPrix && styles.cardBestPrice]}>
              {estMeilleurPrix && (
                <View style={styles.bestPriceBadge}>
                  <Text style={styles.bestPriceText}>🏆 Meilleur prix</Text>
                </View>
              )}

              {/* Rang */}
              <View style={styles.rangBadge}>
                <Text style={styles.rangText}>#{i + 1}</Text>
              </View>

              {/* Pharmacie */}
              <View style={styles.pharmacieRow}>
                <Text style={styles.pharmacieNom}>🏥 {item.pharmacieNom}</Text>
                <Text style={styles.distance}>{item.distanceFormatee}</Text>
              </View>

              {/* Médicament */}
              <Text style={styles.medicamentNom}>{item.medicamentNom}</Text>
              <FormeBadge forme={item.formeGalenique} conditionnement={item.conditionnement} size="sm" />

              {/* Prix et stock */}
              <View style={styles.prixRow}>
                <View>
                  <Text style={styles.stockLabel}>Stock disponible</Text>
                  <Text style={styles.stockValue}>{item.quantiteDisponible} unités</Text>
                </View>
                <Text style={[styles.prix, estMeilleurPrix && { color: '#15803d' }]}>
                  {item.prix} <Text style={styles.prixUnit}>FCFA</Text>
                </Text>
              </View>

              {/* Barre de prix relative */}
              {resultats.length > 1 && (
                <View style={styles.barreContainer}>
                  <View style={[
                    styles.barre,
                    {
                      width: `${(item.prix / prixMax) * 100}%`,
                      backgroundColor: estMeilleurPrix ? '#16a34a' : COLORS.primary,
                    }
                  ]} />
                </View>
              )}
            </View>
          );
        })}

        {!rechercheFaite && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💰</Text>
            <Text style={styles.emptyTitle}>Comparez les prix</Text>
            <Text style={styles.emptyText}>
              Tapez le nom d'un médicament pour comparer les prix entre toutes les pharmacies de Sangmélima.
            </Text>
            <View style={styles.suggestionsRow}>
              {['Paracétamol', 'Amoxicilline', 'Quinine', 'Ibuprofène'].map((s) => (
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
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#f8fafc' },
  header:           { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 },
  title:            { fontSize: 20, fontWeight: '800', color: '#fff' },
  subtitle:         { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2, marginBottom: 12 },
  searchBox:        { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, paddingHorizontal: 12, gap: 8 },
  searchIcon:       { fontSize: 16 },
  searchInput:      { flex: 1, paddingVertical: 12, fontSize: 14, color: '#fff' },
  searchBtn:        { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  searchBtnText:    { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  economiesBox:     { flexDirection: 'row', backgroundColor: '#fff', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  economieItem:     { flex: 1, alignItems: 'center' },
  economieLabel:    { fontSize: 10, color: '#64748b', fontWeight: '700', marginBottom: 2 },
  economieValue:    { fontSize: 16, fontWeight: '900' },
  economieDivider:  { width: 1, backgroundColor: '#e2e8f0' },
  triRow:           { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  triChip:          { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0', marginRight: 8 },
  triChipActive:    { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  triText:          { fontSize: 12, fontWeight: '700', color: '#64748b' },
  triTextActive:    { color: '#fff' },
  content:          { flex: 1, padding: 12 },
  emptyState:       { alignItems: 'center', paddingTop: 40, paddingHorizontal: 20 },
  emptyIcon:        { fontSize: 60, marginBottom: 16 },
  emptyTitle:       { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 8 },
  emptyText:        { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  suggestionsRow:   { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  suggestionChip:   { backgroundColor: '#fff', borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  suggestionText:   { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  card:             { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  cardBestPrice:    { borderWidth: 2, borderColor: '#16a34a' },
  bestPriceBadge:   { backgroundColor: '#dcfce7', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 8 },
  bestPriceText:    { fontSize: 11, fontWeight: '800', color: '#15803d' },
  rangBadge:        { position: 'absolute', top: 14, right: 14, width: 28, height: 28, borderRadius: 14, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  rangText:         { fontSize: 11, fontWeight: '900', color: '#64748b' },
  pharmacieRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  pharmacieNom:     { fontSize: 13, fontWeight: '700', color: '#64748b', flex: 1 },
  distance:         { fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  medicamentNom:    { fontSize: 16, fontWeight: '800', color: '#1e293b', marginBottom: 6 },
  prixRow:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 10 },
  stockLabel:       { fontSize: 10, color: '#94a3b8', fontWeight: '600' },
  stockValue:       { fontSize: 13, fontWeight: '700', color: '#1e293b' },
  prix:             { fontSize: 22, fontWeight: '900', color: COLORS.primary },
  prixUnit:         { fontSize: 13, fontWeight: '600' },
  barreContainer:   { height: 4, backgroundColor: '#f1f5f9', borderRadius: 2, marginTop: 10, overflow: 'hidden' },
  barre:            { height: 4, borderRadius: 2 },
});
