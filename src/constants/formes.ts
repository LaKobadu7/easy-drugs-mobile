// src/constants/formes.ts
export const FORMES_STYLES: Record<string, { bg: string; text: string; emoji: string; label: string }> = {
  SOLIDE: {
    bg: '#ede7f6',
    text: '#4527a0',
    emoji: '💊',
    label: 'Solide',
  },
  LIQUIDE: {
    bg: '#e3f2fd',
    text: '#0d47a1',
    emoji: '💧',
    label: 'Liquide',
  },
  SEMI_SOLIDE: {
    bg: '#fce4ec',
    text: '#880e4f',
    emoji: '🧴',
    label: 'Semi-solide',
  },
  GAZ: {
    bg: '#e8f5e9',
    text: '#1b5e20',
    emoji: '💨',
    label: 'Gaz',
  },
};

export function getFormeStyle(forme: string) {
  return FORMES_STYLES[forme] ?? { bg: '#f1f5f9', text: '#475569', emoji: '💊', label: forme };
}
