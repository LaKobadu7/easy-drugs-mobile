// app/(patient)/commandes.tsx
import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { COLORS } from '@/src/constants/api';
import { useAuthStore } from '@/src/store';
import apiClient from '@/src/services/client';
import FormeBadge from '@/src/components/FormeBadge';

export default function Commandes() {
  const { user }                      = useAuthStore();
  const [commandes, setCommandes]     = useState<any[]>([]);
  const [isLoading, setIsLoading]     = useState(true);
  const [filtre, setFiltre]           = useState('TOUS');

  useEffect(() => { chargerCommandes(); }, []);

  const chargerCommandes = async () => {
    try {
      const res = await apiClient.get('/commandes/me');
      setCommandes(Array.isArray(res.data) ? res.data : []);
    } catch {
      setCommandes([]);
    } finally {
      setIsLoading(false);
    }
  };

  const annulerCommande = async (id: number) => {
    Alert.alert(
      'Annuler la commande',
      'Confirmer l\'annulation ?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.put(`/commandes/${id}/annuler`);
              chargerCommandes();
              Alert.alert('✅', 'Commande annulée');
            } catch {
              Alert.alert('Erreur', 'Impossible d\'annuler');
            }
          },
        },
      ]
    );
  };

  const getStatutStyle = (statut: string) => {
    if (statut === 'EN_ATTENTE')  return { bg: '#fff3cd', text: '#92400e', label: '⏳ En attente',   icon: '⏳' };
    if (statut === 'CONFIRMEE')   return { bg: '#e0f2fe', text: '#0369a1', label: '✅ Confirmée',    icon: '✅' };
    if (statut === 'EN_LIVRAISON')return { bg: '#f0fdf4', text: '#15803d', label: '🚚 En livraison', icon: '🚚' };
    if (statut === 'LIVREE')      return { bg: '#dcfce7', text: '#15803d', label: '📦 Livrée',       icon: '📦' };
    return { bg: '#fee2e2', text: '#991b1b', label: '❌ Annulée', icon: '❌' };
  };

  const commandesFiltrees = commandes.filter(c => {
    if (filtre === 'TOUS') return true;
    return c.statut === filtre;
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📦 Mes Commandes</Text>
        <Text style={styles.subtitle}>{commandes.length} commande(s)</Text>
      </View>

      {/* Filtres */}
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
            <Text style={[styles.filtreText, filtre === f.key && styles.filtreTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : commandesFiltrees.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>Aucune commande</Text>
          <Text style={styles.emptyText}>
            Vos commandes de médicaments apparaîtront ici. Recherchez un médicament et commandez directement depuis les résultats.
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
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
                <FormeBadge forme={c.formeGalenique} size="sm" />

                <View style={styles.detailsRow}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Quantité</Text>
                    <Text style={styles.detailValue}>{c.quantite}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Prix unitaire</Text>
                    <Text style={styles.detailValue}>{c.prix} F</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Total</Text>
                    <Text style={[styles.detailValue, { color: COLORS.primary }]}>
                      {c.quantite * c.prix} F
                    </Text>
                  </View>
                </View>

                <Text style={styles.date}>
                  📅 {new Date(c.dateCommande).toLocaleDateString('fr-FR', {
                    day: '2-digit', month: 'long', year: 'numeric'
                  })}
                </Text>

                {c.statut === 'EN_ATTENTE' && (
                  <TouchableOpacity
                    style={styles.annulerBtn}
                    onPress={() => annulerCommande(c.id)}
                  >
                    <Text style={styles.annulerText}>❌ Annuler la commande</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
          <View style={{ height: 20 }} />
        </ScrollView>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#f8fafc' },
  header:           { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 },
  title:            { fontSize: 20, fontWeight: '800', color: '#fff' },
  subtitle:         { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  filtreRow:        { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  filtreChip:       { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0', marginRight: 8 },
  filtreChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filtreText:       { fontSize: 12, fontWeight: '700', color: '#64748b' },
  filtreTextActive: { color: '#fff' },
  content:          { flex: 1, padding: 12 },
  emptyState:       { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon:        { fontSize: 60, marginBottom: 16 },
  emptyTitle:       { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 8 },
  emptyText:        { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20 },
  card:             { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10, elevation: 2 },
  cardHeader:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  commandeId:       { fontSize: 13, fontWeight: '800', color: '#64748b' },
  statutBadge:      { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statutText:       { fontSize: 11, fontWeight: '800' },
  pharmacieNom:     { fontSize: 13, color: '#64748b', marginBottom: 4 },
  medicamentNom:    { fontSize: 16, fontWeight: '800', color: '#1e293b', marginBottom: 6 },
  detailsRow:       { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#f8fafc', borderRadius: 10, padding: 10, marginTop: 10, marginBottom: 8 },
  detailItem:       { alignItems: 'center' },
  detailLabel:      { fontSize: 10, color: '#94a3b8', fontWeight: '600', marginBottom: 2 },
  detailValue:      { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  date:             { fontSize: 12, color: '#94a3b8', marginBottom: 8 },
  annulerBtn:       { backgroundColor: '#fff1f2', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#fecdd3' },
  annulerText:      { fontSize: 13, fontWeight: '700', color: '#e11d48' },
});
