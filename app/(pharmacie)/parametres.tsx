// app/(pharmacie)/parametres.tsx
import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Switch,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/src/store';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

const STATUTS = [
  { key: 'OUVERTE', label: 'Ouverte',   emoji: '🟢', bg: '#dcfce7', text: '#15803d' },
  { key: 'FERMEE',  label: 'Fermée',    emoji: '🔴', bg: '#fee2e2', text: '#991b1b' },
  { key: 'GARDE',   label: 'De garde',  emoji: '🌙', bg: '#fff3cd', text: '#92400e' },
];

const HORAIRES_PRESETS = [
  'Lun-Sam : 7h30-20h00 | Dim : 9h-13h',
  'Lun-Ven : 8h00-19h00 | Sam : 8h-17h',
  'Lun-Dim : 8h00-22h00',
  '24h/24 - 7j/7',
];

export default function Parametres() {
  const { user, logout } = useAuthStore();
  const [pharmacie, setPharmacie]   = useState<any>(null);
  const [statut, setStatut]         = useState('OUVERTE');
  const [garde, setGarde]           = useState(false);
  const [pharmacieId, setPharmacieId] = useState<number | null>(null);
  const [isLoading, setIsLoading]   = useState(false);

  useEffect(() => { chargerPharmacie(); }, []);

  const chargerPharmacie = async () => {
  try {
    // Récupérer toutes les pharmacies
    const res = await apiClient.get('/pharmacies');
    const toutes = Array.isArray(res.data) ? res.data : [];
    
    // Trouver celle qui correspond au compte connecté
    // via le nom de l'utilisateur
    const nomUser = user?.nomComplet ?? '';
    const maPharmatie = toutes.find((p: any) => 
      nomUser.toLowerCase().includes(p.nom.toLowerCase().split(' ').pop()) ||
      p.nom.toLowerCase().includes(nomUser.toLowerCase().split(' ')[0])
    ) ?? toutes[0];
    
    if (maPharmatie) {
      setPharmacie(maPharmatie);
      setPharmacieId(maPharmatie.id);
      setStatut(maPharmatie.statut);
      setGarde(maPharmatie.estDeGarde);
    }
  } catch (e) {
    console.log('Erreur', e);
  }
};

  const changerStatut = async (nouveauStatut: string) => {
    if (!pharmacieId) return;
    setIsLoading(true);
    try {
      await apiClient.put(`/pharmacies/${pharmacieId}/statut?statut=${nouveauStatut}`);
      setStatut(nouveauStatut);
      Alert.alert('✅ Succès', `Statut mis à jour : ${nouveauStatut}`);
    } catch {
      Alert.alert('Erreur', 'Impossible de mettre à jour le statut');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleGarde = async () => {
  if (!pharmacieId) return;
  try {
    await apiClient.put(`/pharmacies/${pharmacieId}/statut?statut=${garde ? 'OUVERTE' : 'GARDE'}`);
    setGarde(!garde);
    Alert.alert('✅ Succès', garde ? 'Mode garde désactivé' : 'Mode garde activé');
  } catch (e) {
    console.log('Erreur garde', e);
    Alert.alert('Erreur', 'Impossible de changer le mode garde');
  }
};

  const changerHoraires = async (horaires: string) => {
    if (!pharmacieId) return;
    try {
      await apiClient.put(`/pharmacies/${pharmacieId}/statut?statut=${statut}&horaires=${encodeURIComponent(horaires)}`);
      setPharmacie({ ...pharmacie, horaires });
      Alert.alert('✅ Succès', 'Horaires mis à jour !');
    } catch {
      Alert.alert('Erreur', 'Impossible de mettre à jour les horaires');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>⚙️ Paramètres</Text>
        <Text style={styles.subtitle}>{pharmacie?.nom ?? user?.nomComplet}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── Statut ── */}
        <Text style={styles.sectionTitle}>STATUT DE LA PHARMACIE</Text>
        <View style={styles.card}>
          {STATUTS.map((s, i) => (
            <TouchableOpacity
              key={s.key}
              style={[
                styles.statutRow,
                i < STATUTS.length - 1 && styles.statutRowBorder,
                statut === s.key && styles.statutRowActive,
              ]}
              onPress={() => changerStatut(s.key)}
              disabled={isLoading}
            >
              <View style={[styles.statutIconBox, { backgroundColor: s.bg }]}>
                <Text style={styles.statutEmoji}>{s.emoji}</Text>
              </View>
              <Text style={[styles.statutLabel, statut === s.key && { color: COLORS.primary }]}>
                {s.label}
              </Text>
              {statut === s.key && (
                <View style={styles.checkBadge}>
                  <Text style={styles.checkText}>✓ Actif</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Mode Garde ── */}
        <Text style={styles.sectionTitle}>MODE DE GARDE</Text>
        <View style={styles.card}>
          <View style={styles.gardeRow}>
            <View style={styles.gardeLeft}>
              <Text style={styles.gardeTitle}>🌙 Activer le mode garde</Text>
              <Text style={styles.gardeDesc}>
                Les patients proches seront notifiés que votre pharmacie est de garde ce soir.
              </Text>
            </View>
            <Switch
              value={garde}
              onValueChange={toggleGarde}
              trackColor={{ false: '#e2e8f0', true: COLORS.primary + '80' }}
              thumbColor={garde ? COLORS.primary : '#94a3b8'}
            />
          </View>
        </View>

        {/* ── Horaires ── */}
        <Text style={styles.sectionTitle}>HORAIRES D'OUVERTURE</Text>
        <View style={styles.card}>
          <Text style={styles.horairesActuel}>
            Actuel : {pharmacie?.horaires ?? 'Non défini'}
          </Text>
          {HORAIRES_PRESETS.map((h, i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.horaireRow,
                i < HORAIRES_PRESETS.length - 1 && styles.horaireRowBorder,
                pharmacie?.horaires === h && styles.horaireRowActive,
              ]}
              onPress={() => changerHoraires(h)}
            >
              <Text style={[
                styles.horaireText,
                pharmacie?.horaires === h && { color: COLORS.primary, fontWeight: '700' }
              ]}>
                {h}
              </Text>
              {pharmacie?.horaires === h && <Text style={styles.horaireCheck}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Informations compte ── */}
        <Text style={styles.sectionTitle}>INFORMATIONS DU COMPTE</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nom</Text>
            <Text style={styles.infoValue}>{user?.nomComplet}</Text>
          </View>
          <View style={[styles.infoRow, styles.infoRowBorder]}>
            <Text style={styles.infoLabel}>Téléphone</Text>
            <Text style={styles.infoValue}>{user?.telephone}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Rôle</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>Pharmacie</Text>
            </View>
          </View>
        </View>

        {/* ── Déconnexion ── */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={async () => { await logout(); router.replace('/(auth)/login'); }}
        >
          <Text style={styles.logoutText}>🚪 Se déconnecter</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#f8fafc' },
  header:          { backgroundColor: '#1e293b', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  title:           { fontSize: 22, fontWeight: '800', color: '#fff' },
  subtitle:        { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  content:         { flex: 1, padding: 16 },
  sectionTitle:    { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 0.8, marginTop: 20, marginBottom: 10 },
  card:            { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  statutRow:       { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  statutRowBorder: { borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  statutRowActive: { backgroundColor: '#f0fdf4' },
  statutIconBox:   { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  statutEmoji:     { fontSize: 18 },
  statutLabel:     { flex: 1, fontSize: 15, fontWeight: '700', color: '#1e293b' },
  checkBadge:      { backgroundColor: COLORS.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  checkText:       { fontSize: 11, fontWeight: '800', color: '#fff' },
  gardeRow:        { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  gardeLeft:       { flex: 1 },
  gardeTitle:      { fontSize: 14, fontWeight: '800', color: '#1e293b', marginBottom: 4 },
  gardeDesc:       { fontSize: 12, color: '#64748b', lineHeight: 17 },
  horairesActuel:  { fontSize: 12, color: COLORS.primary, fontWeight: '700', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', backgroundColor: '#f0fdf4' },
  horaireRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  horaireRowBorder:{ borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  horaireRowActive:{ backgroundColor: '#f0fdf4' },
  horaireText:     { flex: 1, fontSize: 13, color: '#1e293b' },
  horaireCheck:    { fontSize: 16, color: COLORS.primary, fontWeight: '800' },
  infoRow:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  infoRowBorder:   { borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#f1f5f9' },
  infoLabel:       { fontSize: 13, color: '#64748b', fontWeight: '600' },
  infoValue:       { fontSize: 13, color: '#1e293b', fontWeight: '700' },
  roleBadge:       { backgroundColor: '#f0fdf4', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  roleText:        { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  logoutBtn:       { backgroundColor: '#fee2e2', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 16, borderWidth: 1, borderColor: '#fca5a5' },
  logoutText:      { fontSize: 15, fontWeight: '700', color: '#dc2626' },
});
