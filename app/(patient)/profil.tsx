import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/src/store';
import { COLORS } from '@/src/constants/api';
import apiClient from '@/src/services/client';

export default function Profil() {
  const { user, logout } = useAuthStore();

  const supprimerCompte = () => {
    Alert.alert(
      'Supprimer mon compte',
      'Cette action est irréversible. Toutes vos données seront supprimées.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.delete('/patients/me');
              await logout();
              router.replace('/(auth)/login');
            } catch (e) {
              Alert.alert('Erreur', 'Impossible de supprimer le compte');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.nomComplet?.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{user?.nomComplet}</Text>
        <Text style={styles.telephone}>{user?.telephone}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>Patient</Text>
        </View>
      </View>

      <ScrollView style={styles.content}>

        <Text style={styles.sectionTitle}>MON COMPTE</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nom complet</Text>
            <Text style={styles.infoValue}>{user?.nomComplet}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Téléphone</Text>
            <Text style={styles.infoValue}>{user?.telephone}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Rôle</Text>
            <Text style={styles.infoValue}>Patient</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>CONFIDENTIALITÉ</Text>
        <View style={styles.rgpdCard}>
          <Text style={styles.rgpdTitle}>🔒 Vos données sont protégées</Text>
          <Text style={styles.rgpdText}>
            MEBIANG-HUB respecte votre vie privée. Vos données de recherche et de localisation sont utilisées uniquement pour vous trouver des médicaments proches.
          </Text>
        </View>
        
        <TouchableOpacity
  style={styles.historiqueBtn}
  onPress={() => router.push('/(patient)/historique')}
>
  <Text style={styles.historiqueBtnText}>📋 Voir mon historique de recherches</Text>
</TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={async () => { await logout(); router.replace('/(auth)/login'); }}
        >
          <Text style={styles.logoutText}>🚪 Se déconnecter</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={supprimerCompte}>
          <Text style={styles.deleteText}>🗑️ Supprimer mon compte</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background },
  header:      { backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 30, alignItems: 'center' },
  avatar:      { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText:  { fontSize: 32, fontWeight: '800', color: COLORS.white },
  name:        { fontSize: 20, fontWeight: '800', color: COLORS.white },
  telephone:   { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  roleBadge:   { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4, marginTop: 8 },
  roleText:    { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  content:     { flex: 1, padding: 16 },
  sectionTitle:{ fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.5, marginTop: 20, marginBottom: 10 },
  infoCard:    { backgroundColor: COLORS.white, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  infoRow:     { flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  infoLabel:   { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  infoValue:   { fontSize: 13, color: COLORS.text, fontWeight: '700' },
  rgpdCard:    { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#bbf7d0' },
  rgpdTitle:   { fontSize: 14, fontWeight: '800', color: '#166534', marginBottom: 8 },
  rgpdText:    { fontSize: 12, color: '#166534', lineHeight: 18 },
  logoutBtn:   { backgroundColor: '#fee2e2', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16, borderWidth: 1, borderColor: '#fca5a5' },
  logoutText:  { fontSize: 15, fontWeight: '700', color: COLORS.error },
  deleteBtn:   { borderWidth: 1.5, borderColor: COLORS.error, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 10 },
  deleteText:  { fontSize: 14, fontWeight: '700', color: COLORS.error },
});
