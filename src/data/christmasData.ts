import { BlessingItem, CardMeta, OrnamentDefinition, PlacedOrnament } from '../types/game';
import heroMobileImg from '../assets/images/hero_christmas_village_1798180731049.jpg';
import heroWideImg from '../assets/images/hero_christmas_wide_1798180731380.jpg';
import treeImg from '../assets/images/christmas_tree_illustration_1798180733582.jpg';
import reindeerImg from '../assets/images/card_mascot_reindeer_1798180733338.jpg';
import foilImg from '../assets/images/scratch_foil_texture_1798180732216.jpg';

export const CHRISTMAS_ASSETS = {
  heroMobile: heroMobileImg,
  heroWide: heroWideImg,
  tree: treeImg,
  reindeer: reindeerImg,
  foil: foilImg,
} as const;

export const MIN_ORNAMENTS_FOR_STAR = 5;

export const ORNAMENT_CATALOG: OrnamentDefinition[] = [
  { id: 'bauble_red', label: '漿果彩球', accent: '#B83B32' },
  { id: 'bauble_gold', label: '金箔星球', accent: '#E2B45A' },
  { id: 'gingerbread', label: '薑餅小人', accent: '#C48148' },
  { id: 'candy_cane', label: '紅白柺杖糖', accent: '#C9443A' },
  { id: 'bell_holly', label: '冬青金鈴', accent: '#D8A94E' },
  { id: 'wooden_horse', label: '北歐小木馬', accent: '#B84B3E' },
  { id: 'stocking', label: '針織聖誕襪', accent: '#4A7C64' },
];

/** Pre-calibrated aesthetic slots inside the spruce boughs (in % coordinates) */
export const SUGGESTED_TREE_SLOTS: Array<{ x: number; y: number }> = [
  { x: 49, y: 27 },
  { x: 39, y: 39 },
  { x: 59, y: 40 },
  { x: 48, y: 47 },
  { x: 31, y: 53 },
  { x: 66, y: 54 },
  { x: 41, y: 60 },
  { x: 57, y: 62 },
  { x: 28, y: 67 },
  { x: 71, y: 68 },
  { x: 48, y: 71 },
  { x: 38, y: 72 },
  { x: 62, y: 72 },
];

/** Warm string-light bulb positions woven gently across the pine branches */
export const TREE_LIGHTS: Array<{ x: number; y: number; color: string; delay: number }> = [
  { x: 44, y: 24, color: '#FFE8A3', delay: 0.0 },
  { x: 55, y: 28, color: '#FFD479', delay: 0.4 },
  { x: 37, y: 34, color: '#FFF0C2', delay: 0.8 },
  { x: 47, y: 37, color: '#FFCA6B', delay: 1.2 },
  { x: 58, y: 36, color: '#FFE8A3', delay: 0.3 },
  { x: 32, y: 46, color: '#FFD479', delay: 0.9 },
  { x: 43, y: 49, color: '#FFF0C2', delay: 1.4 },
  { x: 55, y: 48, color: '#FFE8A3', delay: 0.6 },
  { x: 65, y: 49, color: '#FFCA6B', delay: 1.1 },
  { x: 27, y: 59, color: '#FFE8A3', delay: 0.2 },
  { x: 39, y: 58, color: '#FFD479', delay: 0.7 },
  { x: 52, y: 59, color: '#FFF0C2', delay: 1.5 },
  { x: 64, y: 60, color: '#FFE8A3', delay: 0.5 },
  { x: 72, y: 63, color: '#FFCA6B', delay: 1.0 },
  { x: 24, y: 68, color: '#FFF0C2', delay: 0.3 },
  { x: 36, y: 69, color: '#FFE8A3', delay: 1.3 },
  { x: 49, y: 68, color: '#FFD479', delay: 0.8 },
  { x: 61, y: 69, color: '#FFF0C2', delay: 0.1 },
  { x: 73, y: 70, color: '#FFE8A3', delay: 0.6 },
];

export const BLESSINGS: BlessingItem[] = [
  {
    id: 'warm_hearth',
    title: '暖爐擁抱籤',
    englishSubtitle: 'Warmth & Cozy Nights',
    poem: '這一年你真的辛苦了，謝謝你一直這麼溫柔又努力。\n願冬夜的燭光替你擋去所有疲憊與寒風，\n每一晚都能睡得安穩香甜，被滿滿的愛輕輕擁抱。',
    luckyItem: '肉桂熱蘋果茶',
    motif: 'candle',
    accent: '#B83B32',
    stampLabel: 'NOËL · 01',
  },
  {
    id: 'jingle_joy',
    title: '鈴鐺好消息籤',
    englishSubtitle: 'Joy & Little Wonders',
    poem: '你值得世界上所有不期而遇的小幸運！\n願清脆的馴鹿鈴聲為你捎來期待已久的好消息，\n接下來遇到的每一件小事，都能讓你露出甜甜的微笑。',
    luckyItem: '手寫暖心卡片',
    motif: 'bell',
    accent: '#C89232',
    stampLabel: 'NOËL · 02',
  },
  {
    id: 'alpine_peace',
    title: '松針平安籤',
    englishSubtitle: 'Peace & Bright Days',
    poem: '不必事事完美，現在的你就已經非常美好。\n願你像覆雪的冷杉般從容安心、身心都平安健康，\n身邊總是圍繞著讓你感到自在與溫暖的人。',
    luckyItem: '松木香氛蠟燭',
    motif: 'wreath',
    accent: '#3F6F58',
    stampLabel: 'NOËL · 03',
  },
  {
    id: 'ginger_luck',
    title: '薑餅甜心籤',
    englishSubtitle: 'Sweet Fortune Ahead',
    poem: '你總是在不經意間把光帶給身邊的人，真的好棒。\n願你的日常像剛出爐的薑餅一樣香甜又暖胃，\n想吃的都能吃到，想見的人都能在身邊。',
    luckyItem: '糖霜蝴蝶餅乾',
    motif: 'gingerbread',
    accent: '#B36E38',
    stampLabel: 'NOËL · 04',
  },
  {
    id: 'star_wish',
    title: '星光許願籤',
    englishSubtitle: 'Make a Wish',
    poem: '你剛才親手點亮的那顆樹頂金星，\n已經悄悄替你把心底最柔軟的願望都記下來囉。\n願你奔赴的每個方向都有微光引路，所盼皆如願。',
    luckyItem: '許願玻璃球',
    motif: 'star',
    accent: '#C5932E',
    stampLabel: 'NOËL · 05',
  },
  {
    id: 'reindeer_mail',
    title: '馴鹿誇誇籤',
    englishSubtitle: 'You Are So Loved',
    poem: '紅圍巾小馴鹿踩著厚厚的雪奔來，只為告訴你：\n你真的比自己想像中還要閃亮、可愛又值得被珍惜。\n謝謝你來到這個世界，一直有人默默為你加油。',
    luckyItem: '格紋羊毛圍巾',
    motif: 'reindeer',
    accent: '#9E332B',
    stampLabel: 'NOËL · 06',
  },
  {
    id: 'snowglobe_magic',
    title: '雪球療癒籤',
    englishSubtitle: 'Winter Magic',
    poem: '如果今年偶爾有覺得累的時候，沒關係，放慢一點也很好。\n輕輕晃動這顆冬日水晶球，讓煩惱隨著細雪慢慢落下，\n願你重新擁有滿滿的勇氣、好心情與好眠。',
    luckyItem: '復古八音盒',
    motif: 'snowglobe',
    accent: '#3F6670',
    stampLabel: 'NOËL · 07',
  },
  {
    id: 'holly_bloom',
    title: '冬青常伴籤',
    englishSubtitle: 'Always Cherished',
    poem: '就算季節再冷，你心裡的溫柔與善良依然生氣盎然。\n願你把 2026 的笑聲與美好都好好收藏，\n新的一年天天有陽光、有熱湯、有說不完的溫馨時光。',
    luckyItem: '新鮮冬青花環',
    motif: 'holly',
    accent: '#B03A32',
    stampLabel: 'NOËL · 08',
  },
];

export const DEFAULT_CARD_META: CardMeta = {
  recipientName: '',
  senderName: '',
  customNote: '',
  blessingId: BLESSINGS[0].id,
};

export const STORAGE_KEY = 'nordic_xmas_card_state_v2';

export interface PersistedState {
  meta: CardMeta;
  ornaments: PlacedOrnament[];
  starPlaced: boolean;
  scratched: boolean;
}

const VALID_ORNAMENT_IDS = new Set(ORNAMENT_CATALOG.map((o) => o.id));

const ORNAMENT_CODE_MAP: Record<string, string> = {
  bauble_red: 'r',
  bauble_gold: 'g',
  gingerbread: 'b',
  candy_cane: 'c',
  bell_holly: 'l',
  wooden_horse: 'h',
  stocking: 's',
};

const CODE_ORNAMENT_MAP: Record<string, OrnamentDefinition['id']> = Object.entries(
  ORNAMENT_CODE_MAP
).reduce((acc, [key, val]) => {
  acc[val] = key as OrnamentDefinition['id'];
  return acc;
}, {} as Record<string, OrnamentDefinition['id']>);

export function encodeOrnamentsForUrl(ornaments: PlacedOrnament[]): string {
  return ornaments
    .slice(0, 18)
    .map((o) => {
      const code = ORNAMENT_CODE_MAP[o.type] ?? 'r';
      return `${code}.${Math.round(o.x)}.${Math.round(o.y)}.${Math.round(o.rotation)}`;
    })
    .join('_');
}

export function decodeOrnamentsFromUrl(raw: string | null): PlacedOrnament[] {
  if (!raw) return [];
  const items = raw.split('_').slice(0, 18);
  const result: PlacedOrnament[] = [];
  items.forEach((token, idx) => {
    const parts = token.split('.');
    if (parts.length < 3) return;
    const type = CODE_ORNAMENT_MAP[parts[0]];
    const x = Number(parts[1]);
    const y = Number(parts[2]);
    const rotation = parts[3] ? Number(parts[3]) : 0;
    if (!type || Number.isNaN(x) || Number.isNaN(y)) return;
    result.push({
      id: `shared-${idx}-${Date.now()}`,
      type,
      x: Math.min(82, Math.max(18, x)),
      y: Math.min(76, Math.max(18, y)),
      rotation: Number.isNaN(rotation) ? 0 : Math.min(20, Math.max(-20, rotation)),
      placedAt: Date.now() + idx,
    });
  });
  return result;
}

export const SITE_URL_OVERRIDE_KEY = 'nordic_xmas_site_url_override_v1';

export function getSavedSiteUrlOverride(): string {
  try {
    return window.localStorage.getItem(SITE_URL_OVERRIDE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveSiteUrlOverride(url: string): void {
  try {
    const trimmed = url.trim();
    if (trimmed) {
      window.localStorage.setItem(SITE_URL_OVERRIDE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(SITE_URL_OVERRIDE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getDeployedBaseUrl(overrideUrl?: string): {
  url: string;
  source: 'override' | 'github-actions' | 'current';
} {
  const manual = (overrideUrl ?? '').trim();
  if (manual) {
    try {
      const normalized = manual.startsWith('http://') || manual.startsWith('https://')
        ? manual
        : `https://${manual}`;
      const parsed = new URL(normalized);
      parsed.hash = '';
      parsed.search = '';
      return { url: parsed.toString(), source: 'override' };
    } catch {
      // Fall through if user is still typing an incomplete URL
    }
  }

  const envUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
  if (envUrl) {
    try {
      const parsed = new URL(envUrl);
      parsed.hash = '';
      parsed.search = '';
      return { url: parsed.toString(), source: 'github-actions' };
    } catch {
      // Fall through to current page URL
    }
  }

  const fallback = new URL(window.location.href);
  fallback.hash = '';
  fallback.search = '';
  return { url: fallback.toString(), source: 'current' };
}

export function buildInviteUrl(
  senderName: string,
  customNote = '',
  overrideBaseUrl?: string
): string {
  const base = getDeployedBaseUrl(overrideBaseUrl).url;
  const url = new URL(base);
  url.hash = '';
  url.search = '';
  // Ensure clean trailing slash on directory-style GitHub Pages URLs without file extension
  if (!/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.endsWith('/')) {
    url.pathname = `${url.pathname}/`;
  }
  const params = url.searchParams;
  if (senderName.trim()) params.set('from', senderName.trim().slice(0, 24));
  if (customNote.trim()) params.set('note', customNote.trim().slice(0, 80));
  return url.toString();
}

export function buildShareUrl(
  meta: CardMeta,
  ornaments: PlacedOrnament[],
  overrideBaseUrl?: string
): string {
  const base = getDeployedBaseUrl(overrideBaseUrl).url;
  const url = new URL(base);
  url.hash = '';
  url.search = '';
  if (!/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.endsWith('/')) {
    url.pathname = `${url.pathname}/`;
  }
  const params = url.searchParams;
  if (meta.senderName.trim()) params.set('from', meta.senderName.trim().slice(0, 24));
  if (meta.customNote.trim()) params.set('note', meta.customNote.trim().slice(0, 80));
  if (meta.blessingId) params.set('b', meta.blessingId);
  if (ornaments.length > 0) params.set('t', encodeOrnamentsForUrl(ornaments));
  return url.toString();
}

export function readSharedParams(): {
  hasSharedCard: boolean;
  isCompletedCardLink: boolean;
  meta: Partial<CardMeta>;
  ornaments: PlacedOrnament[];
} {
  if (typeof window === 'undefined') {
    return { hasSharedCard: false, isCompletedCardLink: false, meta: {}, ornaments: [] };
  }
  const params = new URLSearchParams(window.location.search);
  const from = params.get('from') ?? '';
  const note = params.get('note') ?? '';
  const b = params.get('b') ?? '';
  const t = params.get('t');
  const ornaments = decodeOrnamentsFromUrl(t);
  const validBlessing = BLESSINGS.some((item) => item.id === b) ? b : undefined;
  const hasSharedCard = Boolean(from || note || validBlessing || ornaments.length > 0);
  const isCompletedCardLink = Boolean(validBlessing && ornaments.length > 0);
  return {
    hasSharedCard,
    isCompletedCardLink,
    meta: {
      recipientName: '',
      senderName: from.slice(0, 24),
      customNote: note.slice(0, 80),
      ...(validBlessing ? { blessingId: validBlessing } : {}),
    },
    ornaments,
  };
}

export function loadLocalState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const ornaments = Array.isArray(parsed.ornaments)
      ? parsed.ornaments.filter(
          (item) =>
            item &&
            typeof item.x === 'number' &&
            typeof item.y === 'number' &&
            VALID_ORNAMENT_IDS.has(item.type)
        )
      : [];
    return {
      meta: {
        recipientName: typeof parsed.meta?.recipientName === 'string' ? parsed.meta.recipientName : '',
        senderName: typeof parsed.meta?.senderName === 'string' ? parsed.meta.senderName : '',
        customNote: typeof parsed.meta?.customNote === 'string' ? parsed.meta.customNote : '',
        blessingId: BLESSINGS.some((b) => b.id === parsed.meta?.blessingId)
          ? (parsed.meta?.blessingId as string)
          : BLESSINGS[0].id,
      },
      ornaments,
      starPlaced: Boolean(parsed.starPlaced),
      scratched: Boolean(parsed.scratched),
    };
  } catch {
    return null;
  }
}

export function saveLocalState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function getBlessingById(id: string): BlessingItem {
  return BLESSINGS.find((item) => item.id === id) ?? BLESSINGS[0];
}

export function getRandomBlessing(excludeId?: string): BlessingItem {
  const pool = excludeId ? BLESSINGS.filter((item) => item.id !== excludeId) : BLESSINGS;
  return pool[Math.floor(Math.random() * pool.length)] ?? BLESSINGS[0];
}
