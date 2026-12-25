export type GameStage = 'TITLE_MENU' | 'CREATE_LINK' | 'DECORATING' | 'SCRATCHING' | 'CARD_VIEW';

export type OrnamentType =
  | 'bauble_red'
  | 'bauble_gold'
  | 'gingerbread'
  | 'candy_cane'
  | 'bell_holly'
  | 'wooden_horse'
  | 'stocking';

export interface OrnamentDefinition {
  id: OrnamentType;
  label: string;
  accent: string;
}

export interface PlacedOrnament {
  id: string;
  type: OrnamentType;
  /** Relative percentage X on the tree illustration box (0 - 100) */
  x: number;
  /** Relative percentage Y on the tree illustration box (0 - 100) */
  y: number;
  rotation: number;
  placedAt: number;
}

export type BlessingMotif =
  | 'reindeer'
  | 'holly'
  | 'candle'
  | 'wreath'
  | 'bell'
  | 'snowglobe'
  | 'gingerbread'
  | 'star';

export interface BlessingItem {
  id: string;
  title: string;
  englishSubtitle: string;
  poem: string;
  luckyItem: string;
  motif: BlessingMotif;
  accent: string;
  stampLabel: string;
}

export interface CardMeta {
  recipientName: string;
  senderName: string;
  customNote: string;
  blessingId: string;
}

export interface SparkleParticle {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
}
