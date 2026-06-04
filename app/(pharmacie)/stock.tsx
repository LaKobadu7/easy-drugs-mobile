// app/(pharmacie)/stock.tsx
import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, TouchableOpacity, TextInput, Alert, Modal,
} from 'react-native';
import { useAuthStore } from '@/src/store';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

export default function Stock() {
  const [stocks, setStocks]           = useState<any[]>([]);
  const [isLoading, setIsLoading]     = useState(true);
  const [pharmacieId, setPharmacieId] = useState<number | null>(null);
  const [filtre, setFiltre]           = useState('TOUS');
  const [search, setSearch]           = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [stockSelectionne, setStockSelectionne] = useState<any>(null);
  const [nouvelleQuantite, setNouvelleQuantite] = useState('');
  const [nouveauPrix, setNouveauPrix]           = useState('');

  useEffect(() => { chargerStocks(); }, []);

  const chargerStocks = async () => {
    try {
      const res = await apiClient.get('/pharmacies');
      if (res.data.length > 0) {
        const id = res.data[0].id;
        setPharmacieId(id);
        const stockRes = await apiClient.get(`/stocks/pharmacie/${id}`);
        setStocks(Array.isArray(stockRes.data) ? stockRes.data : []);
      }
    } catch {}
    finally { setIsLoading(false); }
  };

  const ouvrirModification = (stock: any) => {
    setStockSelectionne(stock);
    setNouvelleQuantite(String(stock.quantite));
    setNouveauPrix(String(stock.prix));
    setModalVisible(true);
  };

  const sauvegarderStock = async () => {
  if (!pharmacieId || !stockSelectionne) return;
  try {
    await apiClient.put(`/stocks/pharmacie/${pharmacieId}/medicament/${stockSelectionne.medicamentId}`, {
      quantite: parseInt(nouvelleQuantite),
      prix: parseFloat(nouveauPrix),
      seuilAlerte: stockSelectionne.seuilAlerte,
    });
    setModalVisible(false);
    chargerStocks();
    Alert.alert('✅ Succès', 'Stock mis à jour !');
  } catch (e) {
    console.log('Erreur stock', e);
    Alert.alert('Erreur', 'Impossible de mettre à jour le stock');
  }
};

  const getEtatStyle = (etat: string) => {
    if (etat === 'OK')      return { bg: '#dcfce7', text: '#15803d', label: 'OK' };
    if (etat === 'FAIBLE')  return { bg: '#fff3cd', text: '#92400e', label: 'Faible' };
    return { bg: '#fee2e2', text: '#991b1b', label: 'Rupture' };
  };

  const stocksFiltres = stocks
    .filter(s => {
      if (filtre === 'FAIBLE')  return s.etatStock === 'FAIBLE';
      if (filtre === 'RUPTURE') return s.etatStock === 'RUPTURE';
      return true;
    })
    .filter(s => s.medicamentNom?.toLowerCase().includes(search.toLowerCase()));

  const nbFaibles  = stocks.filter(s => s.etatStock === 'FAIBLE').length;
  const nbRuptures = stocks.filter(s => s.etatStock === 'RUPTURE').length;

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>📦 Gestion du Stock</Text>
        <Text style={styles.subtitle}>{stocks.length} médicament(s) enregistré(s)</Text>

        {/* Barre de recherche */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un médicament..."
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {/* Stats rapides */}
      <View style={styles.statsRow}>
        <View style={[styles.statChip, { backgroundColor: '#dcfce7' }]}>
          <Text style={[styles.statNum, { color: '#15803d' }]}>{stocks.length - nbFaibles - nbRuptures}</Text>
          <Text style={[styles.statLab, { color: '#15803d' }]}>OK</Text>
        </View>
        <View style={[styles.statChip, { backgroundColor: '#fff3cd' }]}>
          <Text style={[styles.statNum, { color: '#92400e' }]}>{nbFaibles}</Text>
          <Text style={[styles.statLab, { color: '#92400e' }]}>Faibles</Text>
        </View>
        <View style={[styles.statChip, { backgroundColor: '#fee2e2' }]}>
          <Text style={[styles.statNum, { color: '#991b1b' }]}>{nbRuptures}</Text>
          <Text style={[styles.statLab, { color: '#991b1b' }]}>Ruptures</Text>
        </View>
      </View>

      {/* Filtres */}
      <View style={styles.filtreRow}>
        {[
          { key: 'TOUS',    label: 'Tous' },
          { key: 'FAIBLE',  label: '⚠️ Faibles' },
          { key: 'RUPTURE', label: '🔴 Ruptures' },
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
      ) : stocksFiltres.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>Aucun médicament</Text>
          <Text style={styles.emptyText}>Aucun médicament dans cette catégorie.</Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {stocksFiltres.map((stock, i) => {
            const s = getEtatStyle(stock.etatStock);
            return (
              <View key={i} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardLeft}>
                    <Text style={styles.medicamentNom}>{stock.medicamentNom}</Text>
                    <Text style={styles.forme}>
                      {stock.formeGalenique}
                      {stock.conditionnement ? ` · ${stock.conditionnement}` : ''}
                    </Text>
                  </View>
                  <View style={[styles.etatBadge, { backgroundColor: s.bg }]}>
                    <Text style={[styles.etatText, { color: s.text }]}>{s.label}</Text>
                  </View>
                </View>

                <View style={styles.cardStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statItemLabel}>Quantité</Text>
                    <Text style={[styles.statItemValue, { color: s.text }]}>
                      {stock.quantite}
                    </Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statItemLabel}>Seuil alerte</Text>
                    <Text style={styles.statItemValue}>{stock.seuilAlerte}</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statItemLabel}>Prix</Text>
                    <Text style={[styles.statItemValue, { color: COLORS.primary }]}>
                      {stock.prix} F
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.modifierBtn}
                  onPress={() => ouvrirModification(stock)}
                >
                  <Text style={styles.modifierBtnText}>✏️ Modifier le stock</Text>
                </TouchableOpacity>
              </View>
            );
          })}
          <View style={{ height: 20 }} />
        </ScrollView>
      )}

      {/* Modal modification */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Modifier le stock</Text>
            {stockSelectionne && (
              <Text style={styles.modalSubtitle}>{stockSelectionne.medicamentNom}</Text>
            )}

            <Text style={styles.modalLabel}>Nouvelle quantité</Text>
            <TextInput
              style={styles.modalInput}
              value={nouvelleQuantite}
              onChangeText={setNouvelleQuantite}
              keyboardType="numeric"
              placeholder="Ex: 50"
            />

            <Text style={styles.modalLabel}>Nouveau prix (FCFA)</Text>
            <TextInput
              style={styles.modalInput}
              value={nouveauPrix}
              onChangeText={setNouveauPrix}
              keyboardType="numeric"
              placeholder="Ex: 1200"
            />

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.modalBtnCancel}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalBtnCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBtnSave}
                onPress={sauvegarderStock}
              >
                <Text style={styles.modalBtnSaveText}>Sauvegarder</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}


const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#f8fafc' },
  header:           { backgroundColor: '#1e293b', paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 },
  title:            { fontSize: 20, fontWeight: '800', color: '#fff' },
  subtitle:         { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2, marginBottom: 12 },
  searchBox:        { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingHorizontal: 12 },
  searchIcon:       { fontSize: 14, marginRight: 8 },
  searchInput:      { flex: 1, paddingVertical: 10, fontSize: 13, color: '#fff' },
  statsRow:         { flexDirection: 'row', gap: 10, padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  statChip:         { flex: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  statNum:          { fontSize: 20, fontWeight: '900' },
  statLab:          { fontSize: 10, fontWeight: '700', marginTop: 2 },
  filtreRow:        { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  filtreChip:       { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0' },
  filtreChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filtreText:       { fontSize: 12, fontWeight: '700', color: '#64748b' },
  filtreTextActive: { color: '#fff' },
  content:          { flex: 1, padding: 12 },
  emptyState:       { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon:        { fontSize: 48, marginBottom: 12 },
  emptyTitle:       { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  emptyText:        { fontSize: 13, color: '#64748b', marginTop: 6, textAlign: 'center' },
  card:             { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  cardHeader:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  cardLeft:         { flex: 1 },
  medicamentNom:    { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  forme:            { fontSize: 11, color: '#64748b', marginTop: 2 },
  etatBadge:        { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  etatText:         { fontSize: 11, fontWeight: '800' },
  cardStats:        { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, padding: 10, marginBottom: 10 },
  statItem:         { flex: 1, alignItems: 'center' },
  statItemLabel:    { fontSize: 10, color: '#94a3b8', fontWeight: '700', marginBottom: 3 },
  statItemValue:    { fontSize: 18, fontWeight: '900', color: '#1e293b' },
  statDivider:      { width: 1, height: 30, backgroundColor: '#e2e8f0' },
  modifierBtn:      { backgroundColor: '#f0fdf4', borderRadius: 10, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: '#bbf7d0' },
  modifierBtnText:  { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  modalOverlay:     { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard:        { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle:       { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 4 },
  modalSubtitle:    { fontSize: 13, color: '#64748b', marginBottom: 16 },
  modalLabel:       { fontSize: 11, fontWeight: '700', color: '#64748b', letterSpacing: 0.5, marginBottom: 6, marginTop: 12 },
  modalInput:       { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12, padding: 12, fontSize: 15, color: '#1e293b', backgroundColor: '#f8fafc' },
  modalBtns:        { flexDirection: 'row', gap: 10, marginTop: 20 },
  modalBtnCancel:   { flex: 1, borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  modalBtnCancelText: { fontSize: 14, fontWeight: '700', color: '#64748b' },
  modalBtnSave:     { flex: 1, backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center', elevation: 3 },
  modalBtnSaveText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
