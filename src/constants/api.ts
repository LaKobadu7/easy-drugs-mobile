export const API_URL = 'https://easy-drugs-backend.onrender.com/api';

export const ENDPOINTS = {
  LOGIN:    '/auth/login',
  REGISTER: '/auth/register',
  REFRESH:  '/auth/refresh',
  SEARCH_MEDICAMENT:   '/medicaments/search',
  AUTOCOMPLETE:        '/medicaments/autocomplete',
  MEDICAMENTS:         '/medicaments',
  PHARMACIES_NEARBY:   '/pharmacies/nearby',
  PHARMACIES_GARDE:    '/pharmacies/garde',
  PHARMACIE_BY_ID:     (id: number) => `/pharmacies/${id}`,
  STOCK_PHARMACIE:     (id: number) => `/stocks/pharmacie/${id}`,
  STOCK_ALERTES:       (id: number) => `/stocks/pharmacie/${id}/alertes/count`,
  MON_PROFIL:          '/patients/me',
  MA_POSITION:         '/patients/me/position',
  MON_HISTORIQUE:      '/patients/me/historique',
  MES_NOTIFICATIONS:   '/notifications/me',
  NOTIFS_COUNT:        '/notifications/me/count',
  NOTIFS_TOUT_LU:      '/notifications/me/lues-toutes',
  SOUMETTRE_LITIGE:    '/litiges',
  MES_LITIGES:         '/litiges/me',
  STATS:               '/admin/stats',
};

export const COLORS = {
  primary:       '#0a8f5c',
  primaryLight:  '#1fd68a',
  primaryDark:   '#086b45',
  white:         '#ffffff',
  background:    '#f8fafc',
  card:          '#ffffff',
  border:        '#e2e8f0',
  text:          '#1e293b',
  textSecondary: '#64748b',
  textMuted:     '#94a3b8',
  error:         '#ef4444',
  warning:       '#f59e0b',
  success:       '#0a8f5c',
};

export const ANIMATION_CONFIG = {
  duration: 200,
  useNativeDriver: true,
};
