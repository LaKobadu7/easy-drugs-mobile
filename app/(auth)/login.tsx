import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/src/store';
import { COLORS } from '@/src/constants/api';

type Role = 'PATIENT' | 'PHARMACIE' | 'ADMIN';

const ROLES = [
  { key: 'PATIENT'   as Role, label: 'Patient',   icon: '🧑‍⚕️' },
  { key: 'PHARMACIE' as Role, label: 'Pharmacie', icon: '🏥' },
  { key: 'ADMIN'     as Role, label: 'Admin',     icon: '🛡️' },
];

export default function LoginScreen() {
  const { login, isLoading, error, clearError } = useAuthStore();
  const [telephone, setTelephone]     = useState('');
  const [motDePasse, setMotDePasse]   = useState('');
  const [showPass, setShowPass]       = useState(false);
  const [role, setRole]               = useState<Role>('PATIENT');

  const handleLogin = async () => {
    if (!telephone.trim() || !motDePasse.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }
    try {
      await login({ telephone, motDePasse });
      const u = useAuthStore.getState().user;
      if (u?.role === 'PATIENT')        router.replace('/(patient)');
      else if (u?.role === 'PHARMACIE') router.replace('/(pharmacie)/dashboard');
      else if (u?.role === 'ADMIN')     router.replace('/(admin)/dashboard');
    } catch {}
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header vert */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoEmoji}>💊</Text>
          </View>
          <Text style={styles.appName}>MEBIANG-HUB</Text>
          <Text style={styles.tagline}>Vos médicaments, à portée de main</Text>
          <Text style={styles.location}>📍 Sangmélima · Cameroun</Text>
        </View>

        <View style={styles.card}>
          {/* Tabs */}
          <View style={styles.tabRow}>
            <View style={[styles.tab, styles.tabActive]}>
              <Text style={styles.tabTextActive}>Connexion</Text>
            </View>
            <TouchableOpacity style={styles.tab} onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.tabText}>Inscription</Text>
            </TouchableOpacity>
          </View>

          {/* Rôle */}
          <Text style={styles.label}>VOUS ÊTES</Text>
          <View style={styles.roleRow}>
            {ROLES.map((r) => (
              <TouchableOpacity
                key={r.key}
                style={[styles.roleChip, role === r.key && styles.roleChipActive]}
                onPress={() => { setRole(r.key); clearError(); }}
              >
                <Text style={styles.roleEmoji}>{r.icon}</Text>
                <Text style={[styles.roleLabel, role === r.key && styles.roleLabelActive]}>
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Téléphone */}
          <Text style={styles.label}>TÉLÉPHONE</Text>
          <View style={styles.inputBox}>
            <Text style={styles.inputEmoji}>📱</Text>
            <TextInput
              style={styles.input}
              placeholder="+237 6XX XXX XXX"
              placeholderTextColor={COLORS.textMuted}
              value={telephone}
              onChangeText={(t) => { setTelephone(t); clearError(); }}
              keyboardType="phone-pad"
            />
          </View>

          {/* Mot de passe */}
          <Text style={styles.label}>MOT DE PASSE</Text>
          <View style={styles.inputBox}>
            <Text style={styles.inputEmoji}>🔒</Text>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textMuted}
              value={motDePasse}
              onChangeText={(t) => { setMotDePasse(t); clearError(); }}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
              <Text style={styles.eye}>{showPass ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.forgot}>
            <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.btnLogin, isLoading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnLoginText}>Se connecter</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.registerLink} onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.registerText}>
              Pas encore de compte ? <Text style={styles.registerBold}>S'inscrire</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#f8fafc' },
  header:          { backgroundColor: COLORS.primary, paddingTop: 70, paddingBottom: 40, paddingHorizontal: 24, alignItems: 'center' },
  logoBox:         { width: 72, height: 72, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  logoEmoji:       { fontSize: 32 },
  appName:         { fontSize: 28, fontWeight: '900', color: '#fff', letterSpacing: 1.5 },
  tagline:         { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 6, fontWeight: '500' },
  location:        { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  card:            { backgroundColor: '#fff', margin: 16, borderRadius: 24, padding: 20, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  tabRow:          { flexDirection: 'row', backgroundColor: '#f1f5f9', borderRadius: 14, padding: 4, marginBottom: 20 },
  tab:             { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  tabActive:       { backgroundColor: '#fff', elevation: 2 },
  tabText:         { fontSize: 13, fontWeight: '600', color: COLORS.textMuted },
  tabTextActive:   { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  label:           { fontSize: 10, fontWeight: '800', color: COLORS.textSecondary, letterSpacing: 0.8, marginBottom: 8, marginTop: 14 },
  roleRow:         { flexDirection: 'row', gap: 8 },
  roleChip:        { flex: 1, alignItems: 'center', paddingVertical: 12, borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 14, backgroundColor: '#f8fafc' },
  roleChipActive:  { borderColor: COLORS.primary, backgroundColor: '#f0fdf4' },
  roleEmoji:       { fontSize: 22, marginBottom: 4 },
  roleLabel:       { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  roleLabelActive: { color: COLORS.primary },
  inputBox:        { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 14, backgroundColor: '#f8fafc', paddingHorizontal: 14, paddingVertical: 2 },
  inputEmoji:      { fontSize: 16, marginRight: 10 },
  input:           { flex: 1, paddingVertical: 13, fontSize: 14, color: '#1e293b' },
  eye:             { fontSize: 18, padding: 4 },
  forgot:          { alignSelf: 'flex-end', marginTop: 8 },
  forgotText:      { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  errorBox:        { backgroundColor: '#fee2e2', borderRadius: 12, padding: 12, marginTop: 12, flexDirection: 'row', alignItems: 'center' },
  errorText:       { fontSize: 13, color: '#c62828', flex: 1 },
  btnLogin:        { backgroundColor: COLORS.primary, borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 20, elevation: 4, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  btnDisabled:     { opacity: 0.7 },
  btnLoginText:    { color: '#fff', fontSize: 16, fontWeight: '800' },
  registerLink:    { alignItems: 'center', marginTop: 18 },
  registerText:    { fontSize: 13, color: COLORS.textSecondary },
  registerBold:    { color: COLORS.primary, fontWeight: '800' },
});
