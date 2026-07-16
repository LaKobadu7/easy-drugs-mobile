// src/types/index.ts
// Tous les types TypeScript de l'application MEBIANG-HUB

// ── Auth ─────────────────────────────────────────────────────────
export interface LoginRequest {
  telephone: string;
  motDePasse: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  motDePasse: string;
  adresse?: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  utilisateurId: number;
  nomComplet: string;
  telephone: string;
  role: 'PATIENT' | 'PHARMACIE' | 'ADMIN';
}

// ── Utilisateur connecté ─────────────────────────────────────────
export interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  email?: string;
  telephone: string;
  role: 'PATIENT' | 'PHARMACIE' | 'ADMIN';
  actif: boolean;
  token: string;
  refreshToken: string;
}

// ── Pharmacie ─────────────────────────────────────────────────────
export interface Pharmacie {
  id: number;
  nom: string;
  adresse: string;
  latitude: number;
  longitude: number;
  statut: 'OUVERTE' | 'FERMEE' | 'GARDE';
  horaires?: string;
  estDeGarde: boolean;
  validee: boolean;
  distanceFormatee?: string;
}

// ── Médicament ────────────────────────────────────────────────────
export interface Medicament {
  id: number;
  nom: string;
  formeGalenique: 'SOLIDE' | 'LIQUIDE' | 'SEMI_SOLIDE' | 'GAZ';
  description?: string;
  conditionnement?: string;
  fabricant?: string;
  imageUrl?: string;
}

// ── Résultat de recherche ─────────────────────────────────────────
export interface RechercheResult {
  pharmacieId: number;
  pharmacieNom: string;
  pharmacieAdresse: string;
  pharmacieStatut: 'OUVERTE' | 'FERMEE' | 'GARDE';
  pharmacieEstDeGarde: boolean;
  pharmacieHoraires?: string;
  distanceKm: number;
  distanceFormatee: string;
  medicamentId: number;
  medicamentNom: string;
  formeGalenique: 'SOLIDE' | 'LIQUIDE' | 'SEMI_SOLIDE' | 'GAZ';
  conditionnement?: string;
  fabricant?: string;
  imageUrl?: string;
  quantiteDisponible: number;
  prix: number;
}

export interface RechercheRequest {
  terme: string;
  latitude: number;
  longitude: number;
  patientId?: number;
  formeGalenique?: string;
}

// ── Stock ─────────────────────────────────────────────────────────
export interface Stock {
  id: number;
  pharmacieId: number;
  pharmacieNom: string;
  medicamentId: number;
  medicamentNom: string;
  formeGalenique: 'SOLIDE' | 'LIQUIDE' | 'SEMI_SOLIDE' | 'GAZ';
  conditionnement?: string;
  quantite: number;
  disponible: boolean;
  prix: number;
  seuilAlerte: number;
  etatStock: 'OK' | 'FAIBLE' | 'RUPTURE';
  updatedAt: string;
}

export interface StockUpdateRequest {
  medicamentId: number;
  quantite: number;
  prix: number;
  seuilAlerte?: number;
}

// ── Notification ─────────────────────────────────────────────────
export interface Notification {
  id: number;
  titre: string;
  message: string;
  type: 'STOCK_DISPONIBLE' | 'PHARMACIE_GARDE' | 'SYSTEME' | 'LITIGE';
  lue: boolean;
  createdAt: string;
}

// ── Litige ────────────────────────────────────────────────────────
export interface Litige {
  id: number;
  sujet: string;
  description: string;
  statut: 'OUVERT' | 'EN_COURS' | 'RESOLU' | 'REJETE';
  dateOuverture: string;
  dateResolution?: string;
}

export interface LitigeRequest {
  sujet: string;
  description: string;
}

// ── Historique ────────────────────────────────────────────────────
export interface HistoriqueRecherche {
  id: number;
  terme: string;
  dateRecherche: string;
}

// ── Statistiques Admin ────────────────────────────────────────────
export interface StatsAdmin {
  totalPatients: number;
  totalPharmaciesValidees: number;
  totalPharmaciesEnAttente: number;
  litgesOuverts: number;
  zonePrototype: string;
}

// ── Réponse API générique ─────────────────────────────────────────
export interface ApiError {
  status: number;
  message: string;
  timestamp: string;
}
