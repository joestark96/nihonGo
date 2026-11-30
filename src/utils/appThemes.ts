export type AppThemeId = 'default' | 'sakura' | 'matcha' | 'kitsune' | 'indigo' | 'night-tokyo';

export interface AppThemeDef {
  id: AppThemeId;
  name: string;
  japaneseName: string;
  emoji: string;
  price: number;
  description: string;
  swatches: [string, string, string];
}

export const JAPANESE_THEMES: AppThemeDef[] = [
  {
    id: 'default',
    name: 'Clásico NihonGo!',
    japaneseName: '基本',
    emoji: '🍡',
    price: 0,
    description: 'El estilo original fresco y equilibrado de la app.',
    swatches: ['#58cc02', '#1cb0f6', '#131f24']
  },
  {
    id: 'sakura',
    name: 'Primavera Sakura',
    japaneseName: '桜',
    emoji: '🌸',
    price: 150,
    description: 'Tonos cerezo rosados inspirados en el hanami de primavera.',
    swatches: ['#ec4899', '#f472b6', '#261420']
  },
  {
    id: 'matcha',
    name: 'Jardín Matcha',
    japaneseName: '抹茶',
    emoji: '🍵',
    price: 180,
    description: 'Verde té ceremonial de Uji y calma de jardín zen.',
    swatches: ['#10b981', '#84cc16', '#10211a']
  },
  {
    id: 'kitsune',
    name: 'Santuario Kitsune',
    japaneseName: '稲荷',
    emoji: '🦊',
    price: 220,
    description: 'Rojo bermellón de portales Torii con acentos dorados.',
    swatches: ['#ef4444', '#f59e0b', '#261414']
  },
  {
    id: 'indigo',
    name: 'Ola Ukiyo-e',
    japaneseName: '藍染',
    emoji: '🌊',
    price: 260,
    description: 'Azul índigo tradicional japonés inspirado en Hokusai.',
    swatches: ['#2563eb', '#38bdf8', '#0f1b2d']
  },
  {
    id: 'night-tokyo',
    name: 'Neón de Tokio',
    japaneseName: '東京夜',
    emoji: '🏮',
    price: 320,
    description: 'Cian eléctrico y fucsia nocturno estilo Shinjuku.',
    swatches: ['#06b6d4', '#d946ef', '#141126']
  }
];

const UNLOCKED_THEMES_KEY = 'nihongo_unlocked_themes_v1';
const ACTIVE_THEME_KEY = 'nihongo_active_theme_v1';

export function getUnlockedThemes(): AppThemeId[] {
  try {
    const raw = localStorage.getItem(UNLOCKED_THEMES_KEY);
    if (!raw) return ['default'];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ['default'];
    const set = new Set<AppThemeId>(['default', ...parsed]);
    return Array.from(set);
  } catch {
    return ['default'];
  }
}

export function saveUnlockedTheme(id: AppThemeId): AppThemeId[] {
  const next = Array.from(new Set<AppThemeId>([...getUnlockedThemes(), id]));
  try {
    localStorage.setItem(UNLOCKED_THEMES_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function getActiveTheme(): AppThemeId {
  try {
    const raw = localStorage.getItem(ACTIVE_THEME_KEY) as AppThemeId | null;
    if (raw && JAPANESE_THEMES.some(t => t.id === raw)) {
      return raw;
    }
    return 'default';
  } catch {
    return 'default';
  }
}

export function applyAppTheme(id: AppThemeId): void {
  try {
    localStorage.setItem(ACTIVE_THEME_KEY, id);
  } catch {
    // ignore
  }
  if (typeof document !== 'undefined') {
    if (id === 'default') {
      document.documentElement.removeAttribute('data-app-theme');
    } else {
      document.documentElement.setAttribute('data-app-theme', id);
    }
  }
}
