// app/(auth)/register.tsx
// Écran d'inscription en 3 étapes — MEBIANG-HUB

import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/src/store';
import { COLORS } from '@/src/constants/api';

export default function RegisterScreen() {
  const { register, isLoading, error, clearError } = useAuthStore();

  // État du formulaire
  const [etape, setEtape]               = useState(1);
  const [nom, setNom]                   = useState('');
  const [prenom, setPrenom]             = useState('');
  const [adresse, setAdresse]           = useState('');
  const [telephone, setTelephone]       = useState('');
  const [email, setEmail]               = useState('');
  const [motDePasse, setMotDePasse]     = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [consent, setConsent]           = useState(false);

  // Force du mot de passe
  const getPasswordStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8)              score++;
    if (/[A-Z]/.test(pwd))           score++;
    if (/[0-9]/.test(pwd))           score++;
    if (/[^A-Za-z0-9]/.test(pwd))   score++;
    return score;
  };
  const strength = getPasswordStrength(motDePasse);
  const strengthLabels = ['', 'Faible', 'Moyen', 'Fort', 'Très fort'];
  const strengthColors = ['', COLORS.error, COLORS.warning, COLORS.primary, COLORS.primary];

  // Valider étape 1
  const validerEtape1 = () => {
    if (!nom.trim() || !prenom.trim()) {
      Alert.alert('Erreur', 'Le nom et le prénom sont obligatoires');
      return;
    }
    if (!consent) {
      Alert.alert('Erreur', 'Vous devez accepter les conditions d\'utilisation');
      return;
    }
    setEtape(2);
  };

  // Valider étape 2
  const validerEtape2 = () => {
    if (!telephone.trim()) {
      Alert.alert('Erreur', 'Le numéro de téléphone est obligatoire');
      return;
    }
    if (!/^\+237[0-9]{9}$/.test(telephone)) {
      Alert.alert('Erreur', 'Format : +237XXXXXXXXX (9 chiffres après +237)');
      return;
    }
    if (motDePasse.length < 8) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    if (motDePasse !== confirmation) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }
    setEtape(3);
  };

  // Soumettre l'inscription
  const handleRegister = async () => {
    try {
      await register({ nom, prenom, telephone, email, motDePasse, adresse });
    } catch {
      setEtape(2);
    }
  };

  // Indicateur d'étapes
  const StepIndicator = () => (
    <View style={styles.steps}>
      {[1, 2, 3].map((s, i) => (
        <View key={s} style={styles.stepRow}>
          <View style={[styles.stepDot, etape >= s && styles.stepDotActive]}>
            {etape > s ? (
              <Ionicons name="checkmark" size={12} color={COLORS.white} />
            ) : (
              <Text style={[styles.stepNum, etape >= s && styles.stepNumActive]}>{s}</Text>
            )}
          </View>
          {i < 2 && (
            <View style={[styles.stepLine, etape > s && styles.stepLineActive]} />
          )}
        </View>
      ))}
    </View>
  );

  const stepLabels = ['Identité', 'Contact', 'Vérification'];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" backgroundColor={COLORS.primary} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="medical" size={32} color={COLORS.white} />
          </View>
          <Text style={styles.appName}>MEBIANG-HUB</Text>
          <Text style={styles.tagline}>Créez votre compte en 3 étapes</Text>
        </View>

        {/* ── Indicateur étapes ── */}
        <View style={styles.stepContainer}>
          <StepIndicator />
          <View style={styles.stepLabels}>
            {stepLabels.map((l, i) => (
              <Text
                key={l}
                style={[styles.stepLabel, etape === i + 1 && styles.stepLabelActive]}
              >
                {l}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.body}>

          {/* ── ÉTAPE 1 : Identité ── */}
          {etape === 1 && (
            <View>
              <Text style={styles.stepTitle}>Informations personnelles</Text>

              <View style={styles.row}>
                <View style={styles.half}>
                  <Text style={styles.label}>Prénom</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Jean-Paul"
                    placeholderTextColor={COLORS.textMuted}
                    value={prenom}
                    onChangeText={setPrenom}
                  />
                </View>
                <View style={styles.half}>
                  <Text style={styles.label}>Nom</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Mbarga"
                    placeholderTextColor={COLORS.textMuted}
                    value={nom}
                    onChangeText={setNom}
                  />
                </View>
              </View>

              <Text style={styles.label}>Adresse (optionnel)</Text>
              <TextInput
                style={styles.input}
                placeholder="Quartier Centre, Sangmélima"
                placeholderTextColor={COLORS.textMuted}
                value={adresse}
                onChangeText={setAdresse}
              />

              {/* Consentement RGPD */}
              <TouchableOpacity
                style={styles.consentBox}
                onPress={() => setConsent(!consent)}
              >
                <View style={[styles.checkbox, consent && styles.checkboxActive]}>
                  {consent && <Ionicons name="checkmark" size={12} color={COLORS.white} />}
                </View>
                <Text style={styles.consentText}>
                  J'accepte les{' '}
                  <Text style={styles.consentLink}>conditions d'utilisation</Text>
                  {' '}et la{' '}
                  <Text style={styles.consentLink}>politique de confidentialité</Text>
                  {' '}(RGPD-like) de MEBIANG-HUB.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.btnPrimary} onPress={validerEtape1}>
                <Text style={styles.btnText}>Continuer →</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── ÉTAPE 2 : Contact & Sécurité ── */}
          {etape === 2 && (
            <View>
              <Text style={styles.stepTitle}>Contact & Sécurité</Text>

              <Text style={styles.label}>Numéro de téléphone *</Text>
              <View style={styles.inputRow}>
                <Ionicons name="phone-portrait-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputFlex}
                  placeholder="+237 691 234 567"
                  placeholderTextColor={COLORS.textMuted}
                  value={telephone}
                  onChangeText={setTelephone}
                  keyboardType="phone-pad"
                />
              </View>

              <Text style={styles.label}>Email (optionnel)</Text>
              <View style={styles.inputRow}>
                <Ionicons name="mail-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputFlex}
                  placeholder="email@exemple.com"
                  placeholderTextColor={COLORS.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <Text style={styles.label}>Mot de passe *</Text>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputFlex}
                  placeholder="Minimum 8 caractères"
                  placeholderTextColor={COLORS.textMuted}
                  value={motDePasse}
                  onChangeText={setMotDePasse}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
              </View>

              {/* Indicateur de force */}
              {motDePasse.length > 0 && (
                <View style={styles.strengthRow}>
                  {[1, 2, 3, 4].map((s) => (
                    <View
                      key={s}
                      style={[
                        styles.strengthBar,
                        { backgroundColor: strength >= s ? strengthColors[strength] : COLORS.border },
                      ]}
                    />
                  ))}
                  <Text style={[styles.strengthText, { color: strengthColors[strength] }]}>
                    {strengthLabels[strength]}
                  </Text>
                </View>
              )}

              <Text style={styles.label}>Confirmer le mot de passe *</Text>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputFlex}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.textMuted}
                  value={confirmation}
                  onChangeText={setConfirmation}
                  secureTextEntry
                />
              </View>

              {confirmation.length > 0 && (
                <Text style={{ fontSize: 11, color: motDePasse === confirmation ? COLORS.primary : COLORS.error, marginTop: 4 }}>
                  {motDePasse === confirmation ? '✓ Les mots de passe correspondent' : '✗ Les mots de passe ne correspondent pas'}
                </Text>
              )}

              {/* Sécurité RGPD */}
              <View style={styles.rgpdBox}>
                <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.primary} />
                <Text style={styles.rgpdText}>
                  Vos données sont chiffrées et protégées conformément à notre politique RGPD-like.
                </Text>
              </View>

              {error && (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle-outline" size={16} color={COLORS.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.btnOutline} onPress={() => setEtape(1)}>
                  <Text style={styles.btnOutlineText}>← Retour</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnPrimary, styles.btnFlex]} onPress={validerEtape2}>
                  <Text style={styles.btnText}>Continuer →</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ── ÉTAPE 3 : Confirmation ── */}
          {etape === 3 && (
            <View style={styles.step3}>
              <View style={styles.confirmIcon}>
                <Ionicons name="phone-portrait-outline" size={36} color={COLORS.primary} />
              </View>
              <Text style={styles.confirmTitle}>Confirmer votre compte</Text>
              <Text style={styles.confirmText}>
                Vérifiez vos informations avant de créer votre compte.
              </Text>

              <View style={styles.summaryBox}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Nom complet</Text>
                  <Text style={styles.summaryValue}>{prenom} {nom}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Téléphone</Text>
                  <Text style={styles.summaryValue}>{telephone}</Text>
                </View>
                {adresse ? (
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Adresse</Text>
                    <Text style={styles.summaryValue}>{adresse}</Text>
                  </View>
                ) : null}
              </View>

              {error && (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle-outline" size={16} color={COLORS.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.btnOutline} onPress={() => setEtape(2)}>
                  <Text style={styles.btnOutlineText}>← Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnPrimary, styles.btnFlex, isLoading && styles.btnDisabled]}
                  onPress={handleRegister}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={COLORS.white} />
                  ) : (
                    <Text style={styles.btnText}>Créer mon compte</Text>
                  )}
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/(auth)/login')}>
                <Text style={styles.loginText}>
                  Déjà un compte ? <Text style={styles.loginBold}>Se connecter</Text>
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: COLORS.white },
  header:           { backgroundColor: COLORS.primary, paddingTop: 60, paddingBottom: 30, alignItems: 'center' },
  logoContainer:    { width: 60, height: 60, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  appName:          { fontSize: 22, fontWeight: '800', color: COLORS.white },
  tagline:          { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  stepContainer:    { paddingHorizontal: 24, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  steps:            { flexDirection: 'row', alignItems: 'center' },
  stepRow:          { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepDot:          { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  stepDotActive:    { backgroundColor: COLORS.primary },
  stepNum:          { fontSize: 12, fontWeight: '800', color: COLORS.textMuted },
  stepNumActive:    { color: COLORS.white },
  stepLine:         { flex: 1, height: 2, backgroundColor: COLORS.border, marginHorizontal: 4 },
  stepLineActive:   { backgroundColor: COLORS.primary },
  stepLabels:       { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  stepLabel:        { fontSize: 10, color: COLORS.textMuted, fontWeight: '600', flex: 1, textAlign: 'center' },
  stepLabelActive:  { color: COLORS.primary },
  body:             { padding: 22 },
  stepTitle:        { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 16 },
  label:            { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginTop: 14 },
  row:              { flexDirection: 'row', gap: 10 },
  half:             { flex: 1 },
  input:            { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 11, padding: 12, fontSize: 13, color: COLORS.text, backgroundColor: '#f8fafc' },
  inputRow:         { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 11, backgroundColor: '#f8fafc', paddingHorizontal: 12 },
  inputIcon:        { marginRight: 8 },
  inputFlex:        { flex: 1, paddingVertical: 12, fontSize: 13, color: COLORS.text },
  strengthRow:      { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  strengthBar:      { flex: 1, height: 4, borderRadius: 2 },
  strengthText:     { fontSize: 10, fontWeight: '700', marginLeft: 4 },
  consentBox:       { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: '#f0fdf4', borderWidth: 1.5, borderColor: '#bbf7d0', borderRadius: 10, padding: 12, marginTop: 16 },
  checkbox:         { width: 18, height: 18, borderRadius: 4, borderWidth: 2, borderColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', flexShrink: 0, marginTop: 1 },
  checkboxActive:   { backgroundColor: COLORS.primary },
  consentText:      { flex: 1, fontSize: 11, color: '#166534', lineHeight: 17 },
  consentLink:      { fontWeight: '700', textDecorationLine: 'underline' },
  rgpdBox:          { flexDirection: 'row', gap: 8, backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#bbf7d0', borderRadius: 10, padding: 12, marginTop: 14, alignItems: 'flex-start' },
  rgpdText:         { flex: 1, fontSize: 11, color: '#166534', lineHeight: 16 },
  errorBox:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fee2e2', borderRadius: 10, padding: 12, marginTop: 12, gap: 8 },
  errorText:        { flex: 1, fontSize: 12, color: COLORS.error },
  btnPrimary:       { backgroundColor: COLORS.primary, borderRadius: 13, paddingVertical: 14, alignItems: 'center', marginTop: 18, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 4 },
  btnDisabled:      { opacity: 0.7 },
  btnText:          { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  btnRow:           { flexDirection: 'row', gap: 10, marginTop: 18 },
  btnOutline:       { flex: 0.4, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 13, paddingVertical: 14, alignItems: 'center' },
  btnOutlineText:   { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  btnFlex:          { flex: 0.6, marginTop: 0 },
  step3:            { alignItems: 'center' },
  confirmIcon:      { width: 72, height: 72, backgroundColor: '#dcfce7', borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  confirmTitle:     { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  confirmText:      { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 20 },
  summaryBox:       { width: '100%', backgroundColor: '#f8fafc', borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, overflow: 'hidden', marginBottom: 16 },
  summaryRow:       { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  summaryLabel:     { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  summaryValue:     { fontSize: 12, color: COLORS.text, fontWeight: '700' },
  loginLink:        { marginTop: 16 },
  loginText:        { fontSize: 13, color: COLORS.textSecondary },
  loginBold:        { color: COLORS.primary, fontWeight: '700' },
});
