import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Link2, Play, QrCode, Settings2 } from 'lucide-react';
import {
  CHRISTMAS_ASSETS,
  buildInviteUrl,
  getDeployedBaseUrl,
  getSavedSiteUrlOverride,
  saveSiteUrlOverride,
} from '../data/christmasData';
import { christmasAudio } from '../audio/christmasAudio';

interface CreateLinkStageProps {
  senderName: string;
  customNote: string;
  onChangeSender: (value: string) => void;
  onChangeNote: (value: string) => void;
  onPreviewGame: () => void;
  onNotify: (message: string) => void;
}

const WARM_NOTE_PRESETS = [
  '這一年辛苦你了，願這個冬天被溫柔、平安與好消息輕輕包圍。',
  '謝謝你一直這麼閃亮又善良，祝你聖誕快樂，每天都有甜甜的微笑！',
  '願暖暖的燈火陪你度過寒冬，新的一年健康順心、所盼皆如願。',
];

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

export const CreateLinkStage: React.FC<CreateLinkStageProps> = ({
  senderName,
  customNote,
  onChangeSender,
  onChangeNote,
  onPreviewGame,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [downloadingQr, setDownloadingQr] = useState(false);
  const [siteUrlOverride, setSiteUrlOverride] = useState<string>(() => getSavedSiteUrlOverride());
  const [showUrlSetting, setShowUrlSetting] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const trimmedSender = senderName.trim();
  const canGenerate = trimmedSender.length > 0;

  const baseInfo = useMemo(() => {
    if (typeof window === 'undefined') {
      return { url: '', source: 'current' as const };
    }
    return getDeployedBaseUrl(siteUrlOverride);
  }, [siteUrlOverride]);

  const inviteUrl = useMemo(() => {
    if (!canGenerate || typeof window === 'undefined') return '';
    return buildInviteUrl(trimmedSender, customNote, siteUrlOverride);
  }, [canGenerate, trimmedSender, customNote, siteUrlOverride]);

  const handleOverrideChange = (val: string) => {
    setSiteUrlOverride(val);
    saveSiteUrlOverride(val);
  };

  // Generate crisp local QR Code whenever the invite URL updates
  useEffect(() => {
    let active = true;
    if (!inviteUrl) {
      setQrDataUrl('');
      return;
    }

    QRCode.toDataURL(inviteUrl, {
      width: 480,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#173129',
        light: '#FAF3E6',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    if (qrCanvasRef.current) {
      QRCode.toCanvas(qrCanvasRef.current, inviteUrl, {
        width: 220,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#173129',
          light: '#FAF3E6',
        },
      }).catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [inviteUrl]);

  const handleCopy = async () => {
    if (!canGenerate) {
      christmasAudio.playSoftClick();
      onNotify('請先輸入祝福者姓名再複製連結喔');
      return;
    }
    christmasAudio.unlock();
    christmasAudio.playStarChime();
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = inviteUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify('已複製專屬祝福連結！');
    window.setTimeout(() => setCopied(false), 2600);
  };

  const handleDownloadQrPoster = async () => {
    if (!canGenerate || !qrDataUrl || downloadingQr) {
      onNotify('請先輸入祝福者姓名產生 QR Code');
      return;
    }
    setDownloadingQr(true);
    christmasAudio.unlock();
    christmasAudio.playSoftClick();

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Deep spruce background
      ctx.fillStyle = '#173129';
      ctx.fillRect(0, 0, 900, 1200);

      // Gentle snow dots
      ctx.fillStyle = 'rgba(250, 243, 230, 0.32)';
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 173) % 860) + 20;
        const sy = ((i * 257) % 1160) + 20;
        ctx.beginPath();
        ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }

      // Cream parchment card
      drawRoundedRect(ctx, 56, 56, 788, 1088, 42);
      ctx.fillStyle = '#FAF3E6';
      ctx.fill();

      drawRoundedRect(ctx, 82, 82, 736, 1036, 28);
      ctx.strokeStyle = 'rgba(200, 152, 70, 0.6)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Heading
      ctx.fillStyle = '#B83B32';
      ctx.textAlign = 'center';
      ctx.font = '600 50px "Fraunces", Georgia, serif';
      ctx.fillText('Merry Christmas', 450, 180);

      ctx.fillStyle = '#3D2C24';
      ctx.font = '700 32px "Noto Sans TC", sans-serif';
      ctx.fillText(`來自 ${trimmedSender} 的暖心聖誕祝福`, 450, 245);

      ctx.fillStyle = '#7A6150';
      ctx.font = '400 22px "Noto Sans TC", sans-serif';
      ctx.fillText('掃描下方 QR Code，親手佈置聖誕樹並刮開祝福', 450, 294);

      // Load QR image
      const qrImg = await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = qrDataUrl;
      });

      if (qrImg) {
        const size = 470;
        const qx = (900 - size) / 2;
        const qy = 345;
        drawRoundedRect(ctx, qx - 24, qy - 24, size + 48, size + 48, 32);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = 'rgba(200, 152, 70, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.drawImage(qrImg, qx, qy, size, size);
      }

      // Small reindeer mascot stamp
      const mascot = await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = CHRISTMAS_ASSETS.reindeer;
      });

      if (mascot) {
        ctx.save();
        drawRoundedRect(ctx, 385, 880, 130, 130, 22);
        ctx.clip();
        ctx.drawImage(mascot, 385, 880, 130, 130);
        ctx.restore();
      }

      ctx.fillStyle = '#6E584A';
      ctx.font = '500 22px "Noto Sans TC", sans-serif';
      ctx.fillText('願這個冬天被溫暖、星光與好消息圍繞', 450, 1068);

      ctx.fillStyle = '#8C7260';
      ctx.font = '400 18px "Fraunces", serif';
      ctx.fillText('NOËL · 2026', 450, 1104);

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `聖誕祝福QR-${trimmedSender}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onNotify('已下載 QR Code 祝福小卡圖片！');
    } finally {
      setDownloadingQr(false);
    }
  };

  return (
    <div className="relative z-20 flex flex-col lg:flex-row lg:items-start lg:justify-center gap-6 lg:gap-9 w-full max-w-5xl mx-auto min-h-[100dvh] px-4 pt-16 pb-10">
      {/* Left: Sender Input Form */}
      <section className="w-full lg:w-[440px] shrink-0 bg-[#214237]/92 border border-[#E2B45A]/30 rounded-3xl p-5 sm:p-6 shadow-[0_24px_54px_-22px_rgba(0,0,0,0.72)] space-y-5 animate-fade-rise">
        <div>
          <p className="text-xs tracking-[0.16em] text-[#E2B45A] mb-1.5">
            第一部分 · 祝福者入口
          </p>
          <h2 className="text-2xl font-bold text-[#FAF3E6]">
            輸入姓名與祝福話語
          </h2>
          <p className="text-xs sm:text-sm text-[#DCE5DD]/80 mt-1.5 leading-relaxed">
            填寫完成後立即產生專屬 QR Code 與網址，傳給被祝福者即可點開互動聖誕遊戲！
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="create-sender-name" className="block text-xs font-medium text-[#E2B45A] mb-1.5">
              祝福者姓名（必填）
            </label>
            <input
              id="create-sender-name"
              type="text"
              maxLength={24}
              value={senderName}
              onChange={(e) => onChangeSender(e.target.value)}
              placeholder="請輸入您的名字，例如：Anita、小晴"
              className="w-full h-12 px-4 rounded-xl bg-[#173129] border border-[#FAF3E6]/22 text-sm sm:text-base text-[#FAF3E6] placeholder:text-[#DCE5DD]/42 focus:outline-none focus:border-[#E2B45A]"
            />
          </div>

          <div>
            <label htmlFor="create-sender-note" className="block text-xs font-medium text-[#E2B45A] mb-1.5">
              寫下想送出的祝福話語
            </label>
            <textarea
              id="create-sender-note"
              rows={3}
              maxLength={80}
              value={customNote}
              onChange={(e) => onChangeNote(e.target.value)}
              placeholder="例如：這一年辛苦你了，祝你聖誕節平安快樂、每天都暖暖的！"
              className="w-full px-4 py-3 rounded-xl bg-[#173129] border border-[#FAF3E6]/22 text-sm text-[#FAF3E6] placeholder:text-[#DCE5DD]/42 focus:outline-none focus:border-[#E2B45A] resize-none leading-relaxed"
            />
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[11px] text-[#DCE5DD]/60">點選快速填入溫馨祝福：</span>
              <span className="text-[11px] text-[#DCE5DD]/55 tabular-nums">
                {customNote.length}/80
              </span>
            </div>
            <div className="flex flex-col gap-1.5 mt-1.5">
              {WARM_NOTE_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    christmasAudio.unlock();
                    christmasAudio.playSoftClick();
                    onChangeNote(preset);
                  }}
                  className="text-left text-[11px] leading-snug px-3 py-2 rounded-xl bg-[#173129]/80 hover:bg-[#2B5446] text-[#DCE5DD]/90 border border-[#FAF3E6]/10 hover:border-[#E2B45A]/40 transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onPreviewGame}
          className="w-full h-11 rounded-2xl bg-[#173129] hover:bg-[#2A5345] text-[#E2B45A] border border-[#E2B45A]/38 font-medium text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Play className="w-4 h-4" />
          前往第二部分：預覽遊戲畫面
        </button>
      </section>

      {/* Right: Generated QR Code & Shareable Link Card */}
      <aside className="w-full max-w-[400px] mx-auto lg:mx-0">
        <div className="parchment-surface rounded-3xl p-5 sm:p-6 text-center text-[#3D2C24] border-2 border-[#E2B45A]/60 shadow-[0_24px_54px_-20px_rgba(0,0,0,0.7)] space-y-4">
          <div className="flex items-center justify-between text-[11px] text-[#7A6150]">
            <span>掃描或點擊開啟遊戲</span>
            <span className="font-display italic text-[#B83B32]">Noël 2026</span>
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[#3D2C24]">
              {canGenerate ? `來自 ${trimmedSender} 的聖誕祝福` : '專屬祝福 QR Code'}
            </h3>
            <p className="text-xs text-[#6E584A]">
              {canGenerate
                ? '對方掃碼或開啟網址後，即可佈置聖誕樹並拆開祝福'
                : '請在左側輸入祝福者姓名，立即生成 QR Code 與連結'}
            </p>
          </div>

          {/* QR Code Display Box */}
          <div className="w-[216px] h-[216px] mx-auto rounded-2xl bg-[#FAF3E6] border-2 border-[#C89D54]/45 flex items-center justify-center p-2.5 shadow-inner overflow-hidden">
            {canGenerate && qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="聖誕祝福互動遊戲 QR Code"
                className="w-full h-full object-contain rounded-lg"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#9B8574]">
                <QrCode className="w-14 h-14 opacity-45" />
                <span className="text-xs">輸入姓名後產生 QR Code</span>
              </div>
            )}
            {/* Offscreen canvas fallback ref kept hidden */}
            <canvas ref={qrCanvasRef} className="hidden" aria-hidden="true" />
          </div>

          {/* Shareable Link Display */}
          <div className="rounded-2xl bg-[#F2E6D0] border border-[#C89D54]/35 p-3 text-left space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7A5440]">
                <Link2 className="w-3.5 h-3.5 shrink-0" />
                <span>專屬分享網址</span>
              </div>
              <button
                type="button"
                onClick={() => setShowUrlSetting((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] text-[#7A5440] hover:text-[#B83B32] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Settings2 className="w-3 h-3" />
                {showUrlSetting ? '收起網址設定' : '指定部署網址'}
              </button>
            </div>

            {canGenerate ? (
              <p className="text-[11px] text-[#3D2C24] break-all leading-relaxed select-all font-mono">
                {inviteUrl}
              </p>
            ) : (
              <p className="text-[11px] text-[#8C7260]">
                輸入姓名後將依部署網址自動產生
              </p>
            )}

            <p className="text-[10px] text-[#8C7260] pt-0.5">
              {baseInfo.source === 'github-actions'
                ? '已自動套用 GitHub Actions 部署網址'
                : baseInfo.source === 'override'
                  ? '目前套用您指定的部署網址'
                  : '部署至 GitHub Pages 後會自動帶入正式網址'}
            </p>

            {showUrlSetting && (
              <div className="pt-2 border-t border-[#C89D54]/25 space-y-1.5">
                <label htmlFor="custom-site-url" className="block text-[11px] text-[#6E584A]">
                  GitHub Pages 正式網址（預覽時可手動測試）
                </label>
                <input
                  id="custom-site-url"
                  type="url"
                  value={siteUrlOverride}
                  onChange={(e) => handleOverrideChange(e.target.value)}
                  placeholder="https://帳號.github.io/倉庫名/"
                  className="w-full h-9 px-2.5 rounded-lg bg-[#FAF3E6] border border-[#C89D54]/45 text-[11px] text-[#3D2C24] placeholder:text-[#9B8574] focus:outline-none focus:border-[#B83B32]"
                />
              </div>
            )}
          </div>

          {/* Primary Actions: Copy URL + Download QR Card */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className={`w-full h-12 rounded-2xl font-medium text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer ${
                canGenerate
                  ? 'bg-[#B83B32] hover:bg-[#A33129] text-[#FAF3E6] shadow-[0_10px_22px_-6px_rgba(184,59,50,0.55)]'
                  : 'bg-[#D7C7B2] text-[#7A6150]'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? '已複製專屬祝福連結' : '複製專屬祝福網址'}
            </button>

            <button
              type="button"
              onClick={handleDownloadQrPoster}
              disabled={!canGenerate || downloadingQr}
              className="w-full h-11 rounded-2xl bg-[#173129] hover:bg-[#214237] text-[#FAF3E6] font-medium text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              {downloadingQr ? '正在產生 QR 圖片...' : '下載 QR Code 祝福小卡'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
