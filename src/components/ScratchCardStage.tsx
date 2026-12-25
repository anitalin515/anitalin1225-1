import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, RefreshCw, Sparkles } from 'lucide-react';
import { CHRISTMAS_ASSETS } from '../data/christmasData';
import { BlessingItem } from '../types/game';
import { BlessingMotifSvg } from './OrnamentSvg';
import { christmasAudio } from '../audio/christmasAudio';

interface ScratchCardStageProps {
  blessing: BlessingItem;
  scratched: boolean;
  onScratchedComplete: () => void;
  onDrawAnother: () => void;
  onOpenCard: () => void;
  onCelebrate: () => void;
}

const REVEAL_THRESHOLD = 0.62;

export const ScratchCardStage: React.FC<ScratchCardStageProps> = ({
  blessing,
  scratched,
  onScratchedComplete,
  onDrawAnother,
  onOpenCard,
  onCelebrate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokeCountRef = useRef(0);
  const [percent, setPercent] = useState(scratched ? 100 : 0);
  const [isRevealed, setIsRevealed] = useState(scratched);
  const [foilReady, setFoilReady] = useState(false);

  const paintFoilLayer = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const drawOverlayLabel = () => {
      // Soft matte embossed frame tint + prompt text
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 246, 222, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(18, 18, rect.width - 36, rect.height - 36);
      ctx.setLineDash([]);

      // Subtle central badge for readability
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 110);
      grad.addColorStop(0, 'rgba(130, 94, 34, 0.36)');
      grad.addColorStop(1, 'rgba(130, 94, 34, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 110, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF9E8';
      ctx.shadowColor = 'rgba(72, 46, 12, 0.55)';
      ctx.shadowBlur = 8;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 22px "Fraunces", "Noto Sans TC", serif';
      ctx.fillText('NOËL BLESSING', cx, cy - 22);

      ctx.font = '700 18px "Noto Sans TC", sans-serif';
      ctx.fillText('用手指輕刮金箔層', cx, cy + 12);

      ctx.font = '500 13px "Noto Sans TC", sans-serif';
      ctx.fillStyle = 'rgba(255, 249, 232, 0.9)';
      ctx.fillText('抽出你的 2026 聖誕祝福籤', cx, cy + 40);
      ctx.restore();
    };

    // Base champagne gold gradient fallback painted immediately
    const baseGrad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    baseGrad.addColorStop(0, '#D9B15E');
    baseGrad.addColorStop(0.5, '#EAD08A');
    baseGrad.addColorStop(1, '#BE9041');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, rect.width, rect.height);
    drawOverlayLabel();
    setFoilReady(true);

    // Layer the cropped high-res embossed champagne-gold foil texture on top
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (isRevealed || strokeCountRef.current > 0) return;
      ctx.globalCompositeOperation = 'source-over';
      // Crop out the wooden table margins from the generated texture (inner square gold foil)
      const sx = img.width * 0.17;
      const sy = img.height * 0.05;
      const sw = img.width * 0.66;
      const sh = img.height * 0.9;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, rect.width, rect.height);
      drawOverlayLabel();
    };
    img.src = CHRISTMAS_ASSETS.foil;
  }, [isRevealed]);

  // Repaint fresh gold foil layer whenever a new blessing is drawn (unless already revealed)
  useEffect(() => {
    setIsRevealed(scratched);
    setPercent(scratched ? 100 : 0);
    strokeCountRef.current = 0;
  }, [blessing.id, scratched]);

  useEffect(() => {
    if (isRevealed) return;
    const raf = window.requestAnimationFrame(() => paintFoilLayer());
    return () => window.cancelAnimationFrame(raf);
  }, [isRevealed, blessing.id, paintFoilLayer]);

  const measureScratchedRatio = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;
    const w = canvas.width;
    const h = canvas.height;
    if (w === 0 || h === 0) return 0;

    // Sample every 12th pixel for instant performance
    const imageData = ctx.getImageData(0, 0, w, h).data;
    const stride = 12 * 4;
    let total = 0;
    let clear = 0;
    for (let i = 3; i < imageData.length; i += stride) {
      total++;
      if (imageData[i] < 128) clear++;
    }
    return total > 0 ? clear / total : 0;
  }, []);

  const revealCompletely = useCallback(() => {
    if (isRevealed) return;
    setIsRevealed(true);
    setPercent(100);
    onScratchedComplete();
    onCelebrate();
    christmasAudio.playRevealFanfare();
  }, [isRevealed, onCelebrate, onScratchedComplete]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 44;

    if (lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPointRef.current = { x, y };
    strokeCountRef.current += 1;
    christmasAudio.playScratchGrain();

    if (strokeCountRef.current % 6 === 0) {
      const ratio = measureScratchedRatio();
      setPercent(Math.min(99, Math.round(ratio * 100)));
      if (ratio >= REVEAL_THRESHOLD) {
        revealCompletely();
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isRevealed) return;
    christmasAudio.unlock();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = null;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || isRevealed) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerEnd = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const ratio = measureScratchedRatio();
    setPercent(isRevealed ? 100 : Math.min(99, Math.round(ratio * 100)));
    if (ratio >= REVEAL_THRESHOLD) {
      revealCompletely();
    }
  };

  return (
    <div className="relative z-20 flex flex-col items-center justify-center min-h-[100dvh] w-full max-w-2xl mx-auto px-4 pt-16 pb-safe">
      {/* Stage Heading */}
      <div className="text-center mb-5 animate-fade-rise">
        <p className="text-xs tracking-[0.18em] text-[#E2B45A] mb-1.5">
          第二關 · 歐風聖誕刮刮樂
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#FAF3E6]">
          {isRevealed ? `恭喜抽中「${blessing.title}」` : '刮開燙金卡片，抽取你的聖誕祝福'}
        </h2>
        <p className="text-xs sm:text-sm text-[#DCE5DD]/80 mt-1.5 tabular-nums">
          {isRevealed
            ? `幸運小物：${blessing.luckyItem} · 已解鎖最終雙面賀卡`
            : `目前刮開進度 ${percent}% · 達 62% 自動揭曉`}
        </p>
      </div>

      {/* Scratch-Off Vintage Greeting Card */}
      <div
        ref={containerRef}
        className="relative w-full max-w-[380px] sm:max-w-[420px] aspect-[4/3.35] rounded-3xl overflow-hidden shadow-[0_26px_60px_-20px_rgba(0,0,0,0.72)] border-2 border-[#E2B45A]/55 select-none"
      >
        {/* Underlying Blessing Content */}
        <div className="parchment-surface absolute inset-0 flex flex-col items-center justify-between p-6 text-center text-[#3D2C24]">
          {/* Subtle inner ornate border */}
          <div className="absolute inset-3 rounded-2xl border border-[#C89D54]/45 pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between w-full text-[11px] text-[#7A6150] tracking-wider tabular-nums">
            <span>{blessing.stampLabel}</span>
            <span className="font-display italic">{blessing.englishSubtitle}</span>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-2.5 my-auto px-2">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF3E6] border border-[#E2B45A]/50 flex items-center justify-center shadow-sm">
              <BlessingMotifSvg motif={blessing.motif} accent={blessing.accent} className="w-9 h-9" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold" style={{ color: blessing.accent }}>
              {blessing.title}
            </h3>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#4A382E] whitespace-pre-line max-w-[26ch]">
              {blessing.poem}
            </p>
          </div>

          <div className="relative z-10 text-xs text-[#7A6150] flex items-center gap-2">
            <span>今日聖誕幸運物</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#3D2C24]">{blessing.luckyItem}</span>
          </div>
        </div>

        {/* Foil Canvas Layer */}
        {!isRevealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className={`absolute inset-0 z-20 touch-none cursor-crosshair transition-opacity duration-500 ${
              foilReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>

      {/* Bottom Ergonomic Actions */}
      <div className="w-full max-w-[380px] sm:max-w-[420px] mt-6 flex flex-col gap-3">
        {isRevealed ? (
          <>
            <button
              type="button"
              onClick={onOpenCard}
              className="w-full h-12 rounded-2xl bg-[#B83B32] hover:bg-[#A33129] text-[#FAF3E6] font-medium text-sm flex items-center justify-center gap-2 shadow-[0_10px_24px_-6px_rgba(184,59,50,0.65)] active:scale-[0.98] transition-all cursor-pointer"
            >
              解鎖並署名專屬賀卡
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onDrawAnother}
              className="w-full h-11 rounded-2xl bg-[#214237] hover:bg-[#2A5345] text-[#FAF3E6] border border-[#FAF3E6]/15 text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              再抽一張暖心祝福
            </button>
          </>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 h-2 rounded-full bg-[#214237] overflow-hidden border border-[#FAF3E6]/10">
              <div
                className="h-full bg-[#E2B45A] transition-all duration-150"
                style={{ width: `${Math.min(100, (percent / (REVEAL_THRESHOLD * 100)) * 100)}%` }}
              />
            </div>
            <button
              type="button"
              onClick={revealCompletely}
              className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl bg-[#214237] hover:bg-[#2A5345] text-[#E2B45A] border border-[#E2B45A]/35 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              直接揭曉
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
