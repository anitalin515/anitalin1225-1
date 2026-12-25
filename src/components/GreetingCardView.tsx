import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trees,
} from 'lucide-react';
import {
  BLESSINGS,
  CHRISTMAS_ASSETS,
  TREE_LIGHTS,
  buildInviteUrl,
  getSavedSiteUrlOverride,
} from '../data/christmasData';
import { BlessingItem, CardMeta, PlacedOrnament } from '../types/game';
import { BlessingMotifSvg, OrnamentSvg, TreeTopStarSvg } from './OrnamentSvg';
import { christmasAudio } from '../audio/christmasAudio';

interface GreetingCardViewProps {
  meta: CardMeta;
  blessing: BlessingItem;
  ornaments: PlacedOrnament[];
  isRecipientMode?: boolean;
  onChangeMeta: (patch: Partial<CardMeta>) => void;
  onRescratch: () => void;
  onRedecorate: () => void;
  onCreateOwnLink: () => void;
  onNotify: (message: string) => void;
}

/** Loads an image safely for offscreen PNG card export */
function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapChineseLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    let current = '';
    for (const ch of para) {
      const candidate = current + ch;
      if (ctx.measureText(candidate).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export const GreetingCardView: React.FC<GreetingCardViewProps> = ({
  meta,
  blessing,
  ornaments,
  isRecipientMode = false,
  onChangeMeta,
  onRescratch,
  onRedecorate,
  onCreateOwnLink,
  onNotify,
}) => {
  const [isFrontCover, setIsFrontCover] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const displaySender = meta.senderName.trim() || '暖冬小精靈';

  const handleFlip = () => {
    setIsFrontCover((prev) => !prev);
    christmasAudio.playCardFlip();
  };

  const handleCopyShareLink = async () => {
    christmasAudio.playSoftClick();
    if (!meta.senderName.trim()) {
      onNotify('請先輸入祝福者姓名再複製連結喔');
      return;
    }
    const shareUrl = buildInviteUrl(meta.senderName, meta.customNote, getSavedSiteUrlOverride());
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify('已複製互動祝福連結，對方點入就能玩並拆開祝福！');
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleDownloadPng = async () => {
    if (downloading) return;
    setDownloading(true);
    christmasAudio.playSoftClick();

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1440;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Deep spruce outer frame
      ctx.fillStyle = '#173129';
      ctx.fillRect(0, 0, 1080, 1440);

      // Subtle snowflakes in outer frame
      ctx.fillStyle = 'rgba(250, 243, 230, 0.35)';
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 197) % 1040) + 20;
        const sy = ((i * 311) % 1400) + 20;
        ctx.beginPath();
        ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm cream parchment card body
      drawRoundedRect(ctx, 56, 56, 968, 1328, 44);
      ctx.fillStyle = '#FAF3E6';
      ctx.fill();

      // Ornate gold double inner frame
      drawRoundedRect(ctx, 84, 84, 912, 1272, 30);
      ctx.strokeStyle = 'rgba(200, 152, 70, 0.65)';
      ctx.lineWidth = 3;
      ctx.stroke();

      drawRoundedRect(ctx, 98, 98, 884, 1244, 22);
      ctx.strokeStyle = 'rgba(200, 152, 70, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Top greeting header & postmark
      ctx.fillStyle = '#7A6150';
      ctx.font = '500 24px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('MERRY CHRISTMAS · 2026', 142, 166);

      // Vintage circular postmark on top right
      ctx.save();
      ctx.translate(888, 162);
      ctx.rotate(0.14);
      ctx.strokeStyle = 'rgba(184, 59, 50, 0.58)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(184, 59, 50, 0.72)';
      ctx.font = '700 18px "Fraunces", serif';
      ctx.textAlign = 'center';
      ctx.fillText('NOËL', 0, -4);
      ctx.font = '600 16px "Noto Sans TC", sans-serif';
      ctx.fillText('2026', 0, 18);
      ctx.restore();

      // Title
      ctx.fillStyle = '#B83B32';
      ctx.textAlign = 'center';
      ctx.font = '600 58px "Fraunces", Georgia, serif';
      ctx.fillText('Merry Christmas', 540, 265);

      // Load cute reindeer mascot illustration
      const reindeerImg = await loadImage(CHRISTMAS_ASSETS.reindeer);
      if (reindeerImg) {
        const size = 340;
        const rx = 540 - size / 2;
        const ry = 305;
        ctx.save();
        drawRoundedRect(ctx, rx, ry, size, size, 32);
        ctx.clip();
        ctx.drawImage(reindeerImg, rx, ry, size, size);
        ctx.restore();
        // Delicate gold outline around illustration
        drawRoundedRect(ctx, rx, ry, size, size, 32);
        ctx.strokeStyle = 'rgba(200, 152, 70, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Warm universal greeting line (no recipient name required)
      ctx.fillStyle = '#3D2C24';
      ctx.font = '700 40px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('給溫柔又閃亮的你：', 540, 725);

      // Drawn Blessing Pill-Free Editorial Header
      ctx.fillStyle = blessing.accent;
      ctx.font = '700 32px "Noto Sans TC", sans-serif';
      ctx.fillText(`${blessing.title}`, 540, 795);

      // Hairline divider
      ctx.strokeStyle = 'rgba(200, 152, 70, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(420, 822);
      ctx.lineTo(660, 822);
      ctx.stroke();

      // Blessing Poem
      ctx.fillStyle = '#4A382E';
      ctx.font = '400 30px "Noto Sans TC", sans-serif';
      const poemLines = wrapChineseLines(ctx, blessing.poem, 720);
      let cursorY = 876;
      for (const line of poemLines) {
        ctx.fillText(line, 540, cursorY);
        cursorY += 50;
      }

      // Optional Custom Note
      if (meta.customNote.trim()) {
        cursorY += 16;
        ctx.fillStyle = '#7A5440';
        ctx.font = '500 26px "Noto Sans TC", sans-serif';
        const noteLines = wrapChineseLines(ctx, `「${meta.customNote.trim()}」`, 680).slice(0, 3);
        for (const line of noteLines) {
          ctx.fillText(line, 540, cursorY);
          cursorY += 42;
        }
      }

      // Sender Sign-off
      ctx.fillStyle = '#3D2C24';
      ctx.textAlign = 'right';
      ctx.font = '700 34px "Noto Sans TC", sans-serif';
      ctx.fillText(`${displaySender} 敬賀`, 905, 1185);

      ctx.fillStyle = '#7A6150';
      ctx.font = '400 22px "Noto Sans TC", sans-serif';
      ctx.fillText(`幸運小物：${blessing.luckyItem} · 掛上 ${ornaments.length} 件聖誕飾品`, 905, 1228);

      // Tiny miniature tree seal on bottom-left
      const treeImg = await loadImage(CHRISTMAS_ASSETS.tree);
      if (treeImg) {
        ctx.save();
        drawRoundedRect(ctx, 145, 1100, 140, 180, 18);
        ctx.fillStyle = '#173129';
        ctx.fill();
        ctx.clip();
        ctx.drawImage(treeImg, 145, 1100, 140, 180);
        // tiny glowing dots symbolizing placed ornaments
        ornaments.slice(0, 10).forEach((o) => {
          const ox = 145 + (o.x / 100) * 140;
          const oy = 1100 + (o.y / 100) * 180;
          ctx.fillStyle = '#FFE082';
          ctx.beginPath();
          ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      // Footer wish
      ctx.fillStyle = '#8C7260';
      ctx.textAlign = 'center';
      ctx.font = '400 20px "Noto Sans TC", sans-serif';
      ctx.fillText('願這個冬天被溫暖、星光與好消息圍繞', 540, 1312);

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `聖誕賀卡-${displaySender}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onNotify('賀卡圖片已下載完成！');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="relative z-20 flex flex-col lg:flex-row lg:items-start lg:justify-center gap-6 lg:gap-10 w-full max-w-6xl mx-auto min-h-[100dvh] px-4 pt-16 pb-10">
      {/* Left: Two-Sided Flippable Greeting Card Showcase */}
      <div className="flex-1 flex flex-col items-center">
        <div className="w-full max-w-[400px] sm:max-w-[440px] flex items-center justify-between mb-3">
          <p className="text-xs text-[#E2B45A] tracking-wider">
            {isFrontCover ? '賀卡封面 · 你親手裝飾的聖誕樹' : '賀卡內頁 · 歐風祝福信箋'}
          </p>
          <button
            type="button"
            onClick={handleFlip}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#214237] hover:bg-[#2A5345] text-[#FAF3E6] border border-[#E2B45A]/35 text-xs font-medium cursor-pointer active:scale-95 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isFrontCover ? '翻開內頁祝福' : '翻看聖誕樹封面'}
          </button>
        </div>

        <div className="card-scene w-full max-w-[400px] sm:max-w-[440px]">
          <div className={`card-inner w-full aspect-[3/4.08] ${isFrontCover ? '' : 'is-flipped'}`}>
            {/* FRONT COVER: Decorated Christmas Tree Keepsake */}
            <div
              onClick={handleFlip}
              className="card-face absolute inset-0 rounded-3xl overflow-hidden bg-[#173129] border-2 border-[#E2B45A]/60 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.75)] flex flex-col items-center justify-between p-5 cursor-pointer"
            >
              <div className="absolute inset-2.5 rounded-2xl border border-[#E2B45A]/30 pointer-events-none" />

              <div className="relative z-10 text-center pt-1">
                <p className="font-display italic text-2xl sm:text-[26px] text-[#E2B45A] leading-tight">
                  Merry Christmas
                </p>
                <p className="text-xs text-[#DCE5DD]/85 mt-1">
                  From {displaySender} · 2026
                </p>
              </div>

              {/* Player's Decorated Tree Miniature */}
              <div className="relative w-[78%] aspect-[3/4] flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-[10%] rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255, 224, 130, 0.25) 0%, transparent 72%)',
                  }}
                />
                <img
                  src={CHRISTMAS_ASSETS.tree}
                  alt="已裝飾完成的聖誕樹"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain tree-blend-mask"
                />
                {/* Lit fairy lights */}
                {TREE_LIGHTS.map((light, i) => (
                  <span
                    key={i}
                    style={{
                      position: 'absolute',
                      left: `${light.x}%`,
                      top: `${light.y}%`,
                      width: '6px',
                      height: '6px',
                      borderRadius: '9999px',
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: light.color,
                      boxShadow: `0 0 8px ${light.color}`,
                    }}
                  />
                ))}
                {/* Star */}
                <div className="absolute left-1/2 top-[9.5%] -translate-x-1/2 -translate-y-1/2">
                  <TreeTopStarSvg lit className="w-10 h-10 drop-shadow-[0_0_12px_rgba(255,224,130,0.9)]" />
                </div>
                {/* Placed Ornaments */}
                {ornaments.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      left: `${item.x}%`,
                      top: `${item.y}%`,
                      transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
                    }}
                    className="absolute pointer-events-none"
                  >
                    <OrnamentSvg type={item.type} className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-md" />
                  </div>
                ))}
              </div>

              <p className="relative z-10 text-xs text-[#DCE5DD]/75 pb-1">
                輕點賀卡翻閱內頁祝福 · 共掛 {ornaments.length} 件飾品
              </p>
            </div>

            {/* INSIDE PAGE: Warm European Cream Parchment Card */}
            <div className="card-face card-face-back parchment-surface absolute inset-0 rounded-3xl overflow-hidden border-2 border-[#E2B45A]/65 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.75)] flex flex-col justify-between p-5 sm:p-6 text-[#3D2C24]">
              <div className="absolute inset-2.5 rounded-2xl border border-[#C89D54]/45 pointer-events-none" />

              {/* Top Header & Vintage Red Postmark */}
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <p className="font-display italic text-xl sm:text-2xl text-[#B83B32] leading-tight">
                    Merry Christmas
                  </p>
                  <p className="text-[11px] text-[#7A6150] tracking-wider mt-0.5 tabular-nums">
                    {blessing.stampLabel} · {blessing.englishSubtitle}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full border-2 border-[#B83B32]/55 flex flex-col items-center justify-center rotate-12 shrink-0 text-[#B83B32]/80">
                  <span className="font-display text-[10px] font-bold leading-none">NOËL</span>
                  <span className="text-[9px] font-bold tabular-nums leading-tight">2026</span>
                </div>
              </div>

              {/* Cute Watercolor Reindeer Illustration */}
              <div className="relative z-10 flex flex-col items-center my-2">
                <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border border-[#C89D54]/40 shadow-sm bg-[#FAF3E6]">
                  <img
                    src={CHRISTMAS_ASSETS.reindeer}
                    alt="戴紅圍巾的歐風可愛小馴鹿"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Warm Universal Greeting, Blessing & Optional Custom Note */}
              <div className="relative z-10 text-center space-y-2 my-auto">
                <p className="text-base sm:text-lg font-bold text-[#3D2C24]">
                  給溫柔又閃亮的你：
                </p>

                <div className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: blessing.accent }}>
                  <BlessingMotifSvg motif={blessing.motif} accent={blessing.accent} className="w-5 h-5" />
                  <span>{blessing.title}</span>
                </div>

                <p className="text-[13px] sm:text-sm leading-relaxed text-[#4A382E] whitespace-pre-line max-w-[30ch] mx-auto">
                  {blessing.poem}
                </p>

                {meta.customNote.trim() && (
                  <p className="text-xs sm:text-[13px] text-[#7A5440] pt-1 break-words max-w-[28ch] mx-auto">
                    「{meta.customNote.trim()}」
                  </p>
                )}
              </div>

              {/* Sender Sign-off */}
              <div className="relative z-10 flex items-end justify-between pt-3 border-t border-[#C89D54]/25">
                <span className="text-[11px] text-[#7A6150]">
                  幸運物：{blessing.luckyItem}
                </span>
                <p className="text-sm sm:text-base font-bold text-[#3D2C24] text-right">
                  {displaySender} 敬賀
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Recipient Actions OR Sender Editor & Export Actions */}
      <aside className="w-full lg:w-[370px] shrink-0">
        <div className="bg-[#214237]/92 border border-[#E2B45A]/28 rounded-3xl p-5 sm:p-6 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.68)] space-y-4">
          {isRecipientMode ? (
            <>
              <div>
                <p className="text-xs tracking-[0.16em] text-[#E2B45A] mb-1">
                  收到一份專屬聖誕祝福
                </p>
                <h2 className="text-lg font-bold text-[#FAF3E6]">
                  來自 {displaySender} 的暖心賀卡
                </h2>
                <p className="text-xs text-[#DCE5DD]/78 mt-1.5 leading-relaxed">
                  您可以保存這張親手佈置的聖誕賀卡，或輸入自己的名字產生連結，把溫暖繼續傳遞出去。
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={downloading}
                  className="w-full h-12 rounded-2xl bg-[#B83B32] hover:bg-[#A33129] text-[#FAF3E6] font-medium text-sm flex items-center justify-center gap-2 shadow-[0_10px_24px_-6px_rgba(184,59,50,0.65)] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  {downloading ? '正在繪製賀卡圖檔...' : '下載這張聖誕賀卡'}
                </button>

                <button
                  type="button"
                  onClick={onCreateOwnLink}
                  className="w-full h-11 rounded-2xl bg-[#E2B45A] hover:bg-[#ECC370] text-[#2A1E13] font-medium text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  換我送祝福：建立我的連結
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <h2 className="text-lg font-bold text-[#FAF3E6]">祝福者署名與分享</h2>
                <p className="text-xs text-[#DCE5DD]/75 mt-1">
                  輸入您的姓名，複製連結讓被祝福者點入親手體驗
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="card-sender" className="block text-xs text-[#E2B45A] mb-1.5">
                    祝福者姓名（署名）
                  </label>
                  <input
                    id="card-sender"
                    type="text"
                    maxLength={24}
                    value={meta.senderName}
                    onChange={(e) => onChangeMeta({ senderName: e.target.value })}
                    placeholder="例如：Anita、小晴、暖冬好友"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#173129] border border-[#FAF3E6]/20 text-sm text-[#FAF3E6] placeholder:text-[#DCE5DD]/40 focus:outline-none focus:border-[#E2B45A]"
                  />
                </div>

                <div>
                  <label htmlFor="card-note" className="block text-xs text-[#E2B45A] mb-1.5">
                    想補充的一句悄悄話（選填）
                  </label>
                  <textarea
                    id="card-note"
                    rows={2}
                    maxLength={80}
                    value={meta.customNote}
                    onChange={(e) => onChangeMeta({ customNote: e.target.value })}
                    placeholder="例如：聖誕快樂！願你每天都平安舒心～"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#173129] border border-[#FAF3E6]/20 text-sm text-[#FAF3E6] placeholder:text-[#DCE5DD]/40 focus:outline-none focus:border-[#E2B45A] resize-none"
                  />
                </div>

                <div>
                  <label htmlFor="card-blessing-select" className="block text-xs text-[#E2B45A] mb-1.5">
                    預覽其他祝福籤詩
                  </label>
                  <select
                    id="card-blessing-select"
                    value={meta.blessingId}
                    onChange={(e) => {
                      onChangeMeta({ blessingId: e.target.value });
                      christmasAudio.playSoftClick();
                    }}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#173129] border border-[#FAF3E6]/20 text-sm text-[#FAF3E6] focus:outline-none focus:border-[#E2B45A]"
                  >
                    {BLESSINGS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} · {b.luckyItem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="w-full h-12 rounded-2xl bg-[#B83B32] hover:bg-[#A33129] text-[#FAF3E6] font-medium text-sm flex items-center justify-center gap-2 shadow-[0_10px_24px_-6px_rgba(184,59,50,0.65)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? '已複製專屬祝福連結' : '複製連結傳給被祝福者'}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={downloading}
                  className="w-full h-11 rounded-2xl bg-[#E2B45A] hover:bg-[#ECC370] text-[#2A1E13] font-medium text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  {downloading ? '正在繪製賀卡圖檔...' : '下載高清賀卡圖片'}
                </button>
              </div>
            </>
          )}

          {/* Quick Replay Controls */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#FAF3E6]/12">
            <button
              type="button"
              onClick={onRedecorate}
              className="h-11 rounded-xl bg-[#173129] hover:bg-[#1E3F35] text-[#DCE5DD] text-xs font-medium flex items-center justify-center gap-1.5 border border-[#FAF3E6]/12 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
            >
              <Trees className="w-3.5 h-3.5" />
              重佈置聖誕樹
            </button>
            <button
              type="button"
              onClick={onRescratch}
              className="h-11 rounded-xl bg-[#173129] hover:bg-[#1E3F35] text-[#DCE5DD] text-xs font-medium flex items-center justify-center gap-1.5 border border-[#FAF3E6]/12 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
            >
              {blessing ? <Sparkles className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5" />}
              再抽一張祝福
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
