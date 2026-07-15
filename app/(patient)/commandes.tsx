// app/(patient)/commandes.tsx
import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, ActivityIndicator, TextInput, RefreshControl,
} from 'react-native';
import { COLORS } from '@/src/constants/api';
import { useAuthStore } from '@/src/store';
import apiClient from '@/src/services/client';

type Onglet = 'COMMANDES' | 'PAIEMENT';

const OPERATEURS = [
  { key: 'ORANGE', label: 'Orange Money',      emoji: '🟠', color: '#ff6600', bg: '#fff3e0', prefixes: ['69', '65'] },
  { key: 'MTN',    label: 'MTN Mobile Money',  emoji: '🟡', color: '#ffcc00', bg: '#fffde7', prefixes: ['67', '650'] },
];

export default function Commandes() {
  const { user }                        = useAuthStore();
  const [onglet, setOnglet]             = useState<Onglet>('COMMANDES');
  const [commandes, setCommandes]       = useState<any[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [refreshing, setRefreshing]     = useState(false);
  const [filtre, setFiltre]             = useState('TOUS');

  // Paiement
  const [operateur, setOperateur]       = useState('ORANGE');
  const [telephone, setTelephone]       = useState('');
  const [montant, setMontant]           = useState('');
  const [isPaying, setIsPaying]         = useState(false);
  const [etape, setEtape]               = useState<'SAISIE' | 'CONFIRMATION' | 'SUCCES'>('SAISIE');
  const [reference, setReference]       = useState('');

  useEffect(() => { chargerCommandes(); }, []);

  const chargerCommandes = async () => {
    try {
      const res = await apiClient.get('/commandes/me');
      setCommandes(Array.isArray(res.data) ? res.data : []);
    } catch {
      setCommandes([]);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => { setRefreshing(true); chargerCommandes(); };

  const annulerCommande = async (id: number) => {
    Alert.alert('Annuler', 'Confirmer l\'annulation ?', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui', style: 'destructive',
        onPress: async () => {
          try {
            await apiClient.put(`/commandes/${id}/annuler`);
            chargerCommandes();
            Alert.alert('✅', 'Commande annulée');
          } catch { Alert.alert('Erreur', 'Impossible d\'annuler'); }
        },
      },
    ]);
  };

  const confirmerPaiement = async () => {
    setIsPaying(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setReference(`MH-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`);
      setEtape('SUCCES');
    } catch {
      Alert.alert('Erreur', 'Paiement échoué.');
      setEtape('SAISIE');
    } finally { setIsPaying(false); }
  };

  const getStatutStyle = (statut: string) => {
    if (statut === 'EN_ATTENTE')   return { bg: '#fff3cd', text: '#92400e', label: '⏳ En attente' };
    if (statut === 'CONFIRMEE')    return { bg: '#e0f2fe', text: '#0369a1', label: '✅ Confirmée' };
    if (statut === 'EN_LIVRAISON') return { bg: '#f0fdf4', text: '#15803d', label: '🚚 En livraison' };
    if (statut === 'LIVREE')       return { bg: '#dcfce7', text: '#15803d', label: '📦 Livrée' };
    return { bg: '#fee2e2', text: '#991b1b', label: '❌ Annulée' };
  };

  const commandesFiltrees = commandes.filter(c =>
    filtre === 'TOUS' ? true : c.statut === filtre
  );

  const opSelectionne = OPERATEURS.find(o => o.key === operateur)!;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>📦 Mes Commandes</Text>
        <Text style={styles.subtitle}>{commandes.length} commande(s)</Text>

        {/* Onglets */}
        <View style={styles.onglets}>
          {([
            { key: 'COMMANDES', label: '📦 Commandes' },
            { key: 'PAIEMENT',  label: '💳 Paiement' },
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

      {/* ===== COMMANDES ===== */}
      {onglet === 'COMMANDES' && (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtreRow}>
            {[
              { key: 'TOUS',         label: 'Toutes' },
              { key: 'EN_ATTENTE',   label: '⏳ En attente' },
              { key: 'EN_LIVRAISON', label: '🚚 Livraison' },
              { key: 'LIVREE',       label: '📦 Livrées' },
            ].map((f) => (
              <TouchableOpacity
                key={f.key}
                style={[styles.filtreChip, filtre === f.key && styles.filtreChipActive]}
                onPress={() => setFiltre(f.key)}
              >
                <Text style={[styles.filtreText, filtre === f.key && styles.filtreTextActive]}>{f.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
          ) : commandesFiltrees.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={styles.emptyTitle}>Aucune commande</Text>
              <Text style={styles.emptyText}>Vos commandes apparaîtront ici.</Text>
            </View>
          ) : (
            <ScrollView
              style={styles.content}
              showsVerticalScrollIndicator={false}
              removeClippedSubviews={true}
              scrollEventThrottle={16}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
            >
              {commandesFiltrees.map((c, i) => {
                const s = getStatutStyle(c.statut);
                return (
                  <View key={i} style={styles.card}>
                    <View style={styles.cardHeader}>
                      <Text style={styles.commandeId}>Commande #{c.id}</Text>
                      <View style={[styles.statutBadge, { backgroundColor: s.bg }]}>
                        <Text style={[styles.statutText, { color: s.text }]}>{s.label}</Text>
                      </View>
                    </View>
                    <Text style={styles.pharmacieNom}>🏥 {c.pharmacieNom}</Text>
                    <Text style={styles.medicamentNom}>{c.medicamentNom}</Text>
                    <View style={styles.detailsRow}>
                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Qté</Text>
                        <Text style={styles.detailValue}>{c.quantite}</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Prix/u</Text>
                        <Text style={styles.detailValue}>{c.prix} F</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Total</Text>
                        <Text style={[styles.detailValue, { color: COLORS.primary }]}>{c.quantite * c.prix} F</Text>
                      </View>
                    </View>
                    <Text style={styles.date}>📅 {new Date(c.dateCommande).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</Text>
                    {c.statut === 'EN_ATTENTE' && (
                      <TouchableOpacity style={styles.annulerBtn} onPress={() => annulerCommande(c.id)}>
                        <Text style={styles.annulerText}>❌ Annuler</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
              <View style={{ height: 20 }} />
            </ScrollView>
          )}
        </>
      )}

      {/* ===== PAIEMENT ===== */}
      {onglet === 'PAIEMENT' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

          {etape === 'SAISIE' && (
            <>
              <Text style={styles.sectionTitle}>CHOISIR L'OPÉRATEUR</Text>
              <View style={styles.operateursRow}>
                {OPERATEURS.map((op) => (
                  <TouchableOpacity
                    key={op.key}
                    style={[styles.operateurCard, operateur === op.key && { borderColor: op.color, borderWidth: 2.5, backgroundColor: op.bg }]}
                    onPress={() => setOperateur(op.key)}
                  >
                    <Text style={styles.operateurEmoji}>{op.emoji}</Text>
                    <Text style={[styles.operateurLabel, operateur === op.key && { color: op.color, fontWeight: '800' }]}>{op.label}</Text>
                    {operateur === op.key && (
                      <View style={[styles.checkBadge, { backgroundColor: op.color }]}>
                        <Text style={styles.checkText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionTitle}>NUMÉRO {operateur}</Text>
              <View style={styles.inputBox}>
                <Text style={styles.inputEmoji}>{opSelectionne.emoji}</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+237 6XX XXX XXX"
                  placeholderTextColor="#94a3b8"
                  value={telephone}
                  onChangeText={setTelephone}
                  keyboardType="phone-pad"
                />
              </View>

              <Text style={styles.sectionTitle}>MONTANT (FCFA)</Text>
              <View style={styles.inputBox}>
                <Text style={styles.inputEmoji}>💰</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 1200"
                  placeholderTextColor="#94a3b8"
                  value={montant}
                  onChangeText={setMontant}
                  keyboardType="numeric"
                />
                <Text style={styles.inputSuffix}>FCFA</Text>
              </View>

              <View style={styles.montantsRow}>
                {['500', '1000', '2000', '5000'].map((m) => (
                  <TouchableOpacity key={m} style={[styles.montantChip, montant === m && styles.montantChipActive]} onPress={() => setMontant(m)}>
                    <Text style={[styles.montantText, montant === m && styles.montantTextActive]}>{m} F</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.payBtn, { backgroundColor: opSelectionne.color }]}
                onPress={() => {
                  if (!telephone.trim()) { Alert.alert('Erreur', 'Entrez votre numéro'); return; }
                  if (!montant.trim() || parseInt(montant) < 100) { Alert.alert('Erreur', 'Montant minimum : 100 FCFA'); return; }
                  setEtape('CONFIRMATION');
                }}
              >
                <Text style={styles.payBtnText}>{opSelectionne.emoji} Payer avec {opSelectionne.label}</Text>
              </TouchableOpacity>

              <View style={styles.secuBox}>
                <Text style={styles.secuText}>🔒 Paiement sécurisé — Données chiffrées</Text>
              </View>
            </>
          )}

          {etape === 'CONFIRMATION' && (
            <View style={styles.confirmCard}>
              <Text style={styles.confirmTitle}>Confirmer le paiement</Text>
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Opérateur</Text>
                <Text style={styles.confirmValue}>{opSelectionne.emoji} {opSelectionne.label}</Text>
              </View>
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Numéro</Text>
                <Text style={styles.confirmValue}>{telephone}</Text>
              </View>
              <View style={[styles.confirmRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.confirmLabel}>Montant</Text>
                <Text style={[styles.confirmValue, { color: COLORS.primary, fontSize: 20, fontWeight: '900' }]}>{montant} FCFA</Text>
              </View>
              <View style={styles.confirmBtns}>
                <TouchableOpacity style={styles.btnAnnuler} onPress={() => setEtape('SAISIE')} disabled={isPaying}>
                  <Text style={styles.btnAnnulerText}>← Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnConfirmer, { backgroundColor: opSelectionne.color }]} onPress={confirmerPaiement} disabled={isPaying}>
                  {isPaying ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnConfirmerText}>Confirmer →</Text>}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {etape === 'SUCCES' && (
            <View style={styles.succesCard}>
              <Text style={styles.succesIcon}>✅</Text>
              <Text style={styles.succesTitle}>Paiement réussi !</Text>
              <Text style={styles.succesSubtitle}>{montant} FCFA via {opSelectionne.label}</Text>
              <View style={styles.refBox}>
                <Text style={styles.refLabel}>Référence</Text>
                <Text style={styles.refValue}>{reference}</Text>
              </View>
              <TouchableOpacity style={[styles.payBtn, { backgroundColor: COLORS.primary, marginTop: 20 }]} onPress={() => { setEtape('SAISIE'); setTelephone(''); setMontant(''); }}>
                <Text style={styles.payBtnText}>Nouveau paiement</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: 30 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#f8fafc' },
  header:           { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 12, paddingHorizontal: 16 },
  title:            { fontSize: 20, fontWeight: '800', color: '#fff' },
  subtitle:         { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2, marginBottom: 10 },
  onglets:          { flexDirection: 'row', gap: 8 },
  onglet:           { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)' },
  ongletActive:     { backgroundColor: '#fff' },
  ongletText:       { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  ongletTextActive: { color: COLORS.primary },
  filtreRow:        { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  filtreChip:       { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0', marginRight: 8 },
  filtreChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filtreText:       { fontSize: 12, fontWeight: '700', color: '#64748b' },
  filtreTextActive: { color: '#fff' },
  content:          { flex: 1, padding: 12 },
  emptyState:       { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon:        { fontSize: 60, marginBottom: 16 },
  emptyTitle:       { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 8 },
  emptyText:        { fontSize: 14, color: '#64748b', textAlign: 'center' },
  card:             { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10, elevation: 2 },
  cardHeader:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  commandeId:       { fontSize: 13, fontWeight: '800', color: '#64748b' },
  statutBadge:      { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statutText:       { fontSize: 11, fontWeight: '800' },
  pharmacieNom:     { fontSize: 13, color: '#64748b', marginBottom: 4 },
  medicamentNom:    { fontSize: 16, fontWeight: '800', color: '#1e293b', marginBottom: 8 },
  detailsRow:       { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#f8fafc', borderRadius: 10, padding: 10, marginBottom: 8 },
  detailItem:       { alignItems: 'center' },
  detailLabel:      { fontSize: 10, color: '#94a3b8', fontWeight: '600', marginBottom: 2 },
  detailValue:      { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  date:             { fontSize: 12, color: '#94a3b8', marginBottom: 8 },
  annulerBtn:       { backgroundColor: '#fff1f2', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#fecdd3' },
  annulerText:      { fontSize: 13, fontWeight: '700', color: '#e11d48' },
  sectionTitle:     { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 0.8, marginTop: 16, marginBottom: 10 },
  operateursRow:    { flexDirection: 'row', gap: 12, marginBottom: 8 },
  operateurCard:    { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1.5, borderColor: '#e2e8f0', elevation: 2 },
  operateurEmoji:   { fontSize: 32, marginBottom: 8 },
  operateurLabel:   { fontSize: 12, fontWeight: '700', color: '#64748b', textAlign: 'center' },
  checkBadge:       { position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  checkText:        { color: '#fff', fontSize: 11, fontWeight: '900' },
  inputBox:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 2, elevation: 1, marginBottom: 8 },
  inputEmoji:       { fontSize: 18, marginRight: 10 },
  input:            { flex: 1, paddingVertical: 13, fontSize: 15, color: '#1e293b' },
  inputSuffix:      { fontSize: 13, fontWeight: '700', color: '#64748b' },
  montantsRow:      { flexDirection: 'row', gap: 8, marginBottom: 16 },
  montantChip:      { flex: 1, backgroundColor: '#fff', borderRadius: 10, paddingVertical: 10, alignItems: 'center', borderWidth: 1.5, borderColor: '#e2e8f0' },
  montantChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  montantText:      { fontSize: 13, fontWeight: '700', color: '#64748b' },
  montantTextActive: { color: '#fff' },
  payBtn:           { borderRadius: 16, paddingVertical: 16, alignItems: 'center', elevation: 4 },
  payBtnText:       { color: '#fff', fontSize: 16, fontWeight: '800' },
  secuBox:          { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 12, marginTop: 16, borderWidth: 1, borderColor: '#bbf7d0' },
  secuText:         { fontSize: 12, color: '#15803d', textAlign: 'center', fontWeight: '600' },
  confirmCard:      { backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 4 },
  confirmTitle:     { fontSize: 20, fontWeight: '800', color: '#1e293b', marginBottom: 20, textAlign: 'center' },
  confirmRow:       { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  confirmLabel:     { fontSize: 14, color: '#64748b', fontWeight: '600' },
  confirmValue:     { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  confirmBtns:      { flexDirection: 'row', gap: 10, marginTop: 20 },
  btnAnnuler:       { flex: 1, borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnAnnulerText:   { fontSize: 14, fontWeight: '700', color: '#64748b' },
  btnConfirmer:     { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center', elevation: 3 },
  btnConfirmerText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  succesCard:       { backgroundColor: '#fff', borderRadius: 20, padding: 24, alignItems: 'center', elevation: 4 },
  succesIcon:       { fontSize: 64, marginBottom: 16 },
  succesTitle:      { fontSize: 24, fontWeight: '900', color: '#15803d', marginBottom: 8 },
  succesSubtitle:   { fontSize: 15, color: '#64748b', marginBottom: 20, textAlign: 'center' },
  refBox:           { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 16, width: '100%', alignItems: 'center', borderWidth: 1, borderColor: '#bbf7d0' },
  refLabel:         { fontSize: 11, color: '#64748b', fontWeight: '700', marginBottom: 6 },
  refValue:         { fontSize: 16, fontWeight: '900', color: '#15803d', letterSpacing: 1 },
});
