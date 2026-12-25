import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  CHRISTMAS_ASSETS,
  MIN_ORNAMENTS_FOR_STAR,
  ORNAMENT_CATALOG,
  SUGGESTED_TREE_SLOTS,
  TREE_LIGHTS,
} from '../data/christmasData';
import { OrnamentType, PlacedOrnament, SparkleParticle } from '../types/game';
import { OrnamentSvg, TreeTopStarSvg } from './OrnamentSvg';
import { christmasAudio } from '../audio/christmasAudio';

interface TreeDecoratorStageProps {
  ornaments: PlacedOrnament[];
  starPlaced: boolean;
  senderName: string;
  isRecipientMode?: boolean;
  onChangeSender: (val: string) => void;
  onUpdateOrnaments: (next: PlacedOrnament[]) => void;
  onPlaceStar: () => void;
  onProceedToScratch: () => void;
  onCelebrate: () => void;
}

interface ActiveDragState {
  mode: 'new' | 'move';
  type: OrnamentType;
  existingId?: string;
  clientX: number;
  clientY: number;
  moved: boolean;
  startX: number;
  startY: number;
}

/** Keep ornament placement gracefully inside the triangular fir canopy */
function clampToTreeCanopy(xPct: number, yPct: number): { x: number; y: number } {
  const y = Math.min(74, Math.max(19, yPct));
  const progress = (y - 19) / (74 - 19);
  const halfWidth = 8 + progress * 29;
  const x = Math.min(50 + halfWidth, Math.max(50 - halfWidth, xPct));
  return { x, y };
}

export const TreeDecoratorStage: React.FC<TreeDecoratorStageProps> = ({
  ornaments,
  starPlaced,
  senderName,
  isRecipientMode = false,
  onChangeSender,
  onUpdateOrnaments,
  onPlaceStar,
  onProceedToScratch,
  onCelebrate,
}) => {
  const treeBoxRef = useRef<HTMLDivElement | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const [selectedTool, setSelectedTool] = useState<OrnamentType | null>(null);
  const [selectedPlacedId, setSelectedPlacedId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<ActiveDragState | null>(null);
  const [sparkles, setSparkles] = useState<SparkleParticle[]>([]);
  const [imageError, setImageError] = useState(false);
  const [enteringScratch, setEnteringScratch] = useState(false);

  const canPlaceStar = ornaments.length >= MIN_ORNAMENTS_FOR_STAR;

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const emitSparkles = useCallback((xPct: number, yPct: number, count = 8) => {
    const colors = ['#FFE79A', '#FAF3E6', '#E2B45A', '#F4A261'];
    const now = Date.now();
    const burst: SparkleParticle[] = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 24 + Math.random() * 34;
      return {
        id: `${now}-${i}-${Math.random()}`,
        x: xPct,
        y: yPct,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        color: colors[i % colors.length],
        size: 5 + Math.random() * 4,
      };
    });
    setSparkles((prev) => [...prev.slice(-18), ...burst]);
    window.setTimeout(() => {
      setSparkles((prev) => prev.filter((p) => !burst.some((b) => b.id === p.id)));
    }, 750);
  }, []);

  const addOrnamentAt = useCallback(
    (type: OrnamentType, rawX: number, rawY: number) => {
      const { x, y } = clampToTreeCanopy(rawX, rawY);
      const nextItem: PlacedOrnament = {
        id: `orn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        x,
        y,
        rotation: Math.round(-11 + Math.random() * 22),
        placedAt: Date.now(),
      };
      onUpdateOrnaments([...ornaments, nextItem]);
      setSelectedPlacedId(null);
      emitSparkles(x, y);
      christmasAudio.playOrnamentPop(ornaments.length);

      // Gentle celebration ping right as the 5th ornament unlocks the treetop star
      if (ornaments.length + 1 === MIN_ORNAMENTS_FOR_STAR) {
        window.setTimeout(() => {
          emitSparkles(50, 10, 12);
          christmasAudio.playStarChime();
        }, 220);
      }
    },
    [emitSparkles, onUpdateOrnaments, ornaments]
  );

  const quickAddOrnament = useCallback(
    (type: OrnamentType) => {
      const occupied = ornaments;
      let bestSlot = SUGGESTED_TREE_SLOTS[occupied.length % SUGGESTED_TREE_SLOTS.length];
      let bestScore = -1;
      for (const slot of SUGGESTED_TREE_SLOTS) {
        const minDist = occupied.reduce((min, o) => {
          const d = Math.hypot(o.x - slot.x, o.y - slot.y);
          return Math.min(min, d);
        }, 999);
        if (minDist > bestScore) {
          bestScore = minDist;
          bestSlot = slot;
        }
      }
      const jitterX = bestScore < 10 ? (Math.random() - 0.5) * 14 : (Math.random() - 0.5) * 4;
      const jitterY = bestScore < 10 ? (Math.random() - 0.5) * 10 : (Math.random() - 0.5) * 4;
      addOrnamentAt(type, bestSlot.x + jitterX, bestSlot.y + jitterY);
    },
    [addOrnamentAt, ornaments]
  );

  const clientToTreePercent = (clientX: number, clientY: number) => {
    const rect = treeBoxRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    return {
      x,
      y,
      inside:
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom,
    };
  };

  const handlePalettePointerDown = (type: OrnamentType, e: React.PointerEvent) => {
    christmasAudio.unlock();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setSelectedTool(type);
    setDragState({
      mode: 'new',
      type,
      clientX: e.clientX,
      clientY: e.clientY,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
    });
  };

  const handlePlacedPointerDown = (item: PlacedOrnament, e: React.PointerEvent) => {
    e.stopPropagation();
    christmasAudio.unlock();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setSelectedPlacedId(item.id);
    setDragState({
      mode: 'move',
      type: item.type,
      existingId: item.id,
      clientX: e.clientX,
      clientY: e.clientY,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
    });
  };

  const handleGlobalPointerMove = (e: React.PointerEvent) => {
    if (!dragState) return;
    const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            clientX: e.clientX,
            clientY: e.clientY,
            moved: prev.moved || dist > 10,
          }
        : null
    );
  };

  const handleGlobalPointerUp = (e: React.PointerEvent) => {
    if (!dragState) return;
    const coords = clientToTreePercent(e.clientX, e.clientY);

    if (dragState.mode === 'new') {
      if (dragState.moved && coords?.inside) {
        addOrnamentAt(dragState.type, coords.x, coords.y);
      } else if (!dragState.moved) {
        quickAddOrnament(dragState.type);
      }
    } else if (dragState.mode === 'move' && dragState.existingId) {
      if (dragState.moved && coords?.inside) {
        const clamped = clampToTreeCanopy(coords.x, coords.y);
        onUpdateOrnaments(
          ornaments.map((o) =>
            o.id === dragState.existingId ? { ...o, x: clamped.x, y: clamped.y } : o
          )
        );
        emitSparkles(clamped.x, clamped.y);
        christmasAudio.playSoftClick();
      }
    }

    setDragState(null);
  };

  const handleTreeTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragState) return;
    setSelectedPlacedId(null);
    if (!selectedTool) return;
    const coords = clientToTreePercent(e.clientX, e.clientY);
    if (!coords) return;
    if (coords.y > 18 && coords.y < 78) {
      addOrnamentAt(selectedTool, coords.x, coords.y);
    }
  };

  const handleRemoveSelected = () => {
    if (!selectedPlacedId) return;
    onUpdateOrnaments(ornaments.filter((o) => o.id !== selectedPlacedId));
    setSelectedPlacedId(null);
    christmasAudio.playRemovePop();
  };

  const handleResetTree = () => {
    onUpdateOrnaments([]);
    setSelectedPlacedId(null);
    setEnteringScratch(false);
    christmasAudio.playRemovePop();
  };

  const handleCrownStar = () => {
    if (!canPlaceStar || enteringScratch) return;
    if (!starPlaced) {
      onPlaceStar();
      setEnteringScratch(true);
      emitSparkles(50, 10, 16);
      onCelebrate();
      christmasAudio.playStarChime();
      transitionTimerRef.current = window.setTimeout(() => {
        setEnteringScratch(false);
        onProceedToScratch();
      }, 1050);
    } else {
      onProceedToScratch();
    }
  };

  const lightProgress = Math.min(1, ornaments.length / MIN_ORNAMENTS_FOR_STAR);

  return (
    <div
      className="relative z-20 flex flex-col lg:flex-row lg:items-center lg:justify-center lg:gap-10 w-full max-w-6xl mx-auto min-h-[100dvh] px-4 pt-16 pb-safe select-none"
      onPointerMove={handleGlobalPointerMove}
      onPointerUp={handleGlobalPointerUp}
      onPointerCancel={() => setDragState(null)}
    >
      {/* Left / Main Interactive Christmas Tree Canvas */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="text-center mb-1 lg:mb-3">
          <h2 className="text-xl lg:text-2xl font-bold tracking-wide text-[#FAF3E6]">
            {enteringScratch
              ? '星光點亮了！準備抽取祝福...'
              : starPlaced
                ? '聖誕樹點亮完成'
                : canPlaceStar
                  ? '星星出現了！點一下進入刮刮樂祝福'
                  : '把喜歡的吊飾掛上聖誕樹'}
          </h2>
          <p className="text-xs lg:text-sm text-[#DCE5DD]/80 mt-1 tabular-nums">
            {starPlaced
              ? '點選樹頂星星或下方按鈕進入刮刮卡'
              : canPlaceStar
                ? `已掛上 ${ornaments.length} 件飾品 · 也可以繼續自由佈置`
                : `再掛 ${MIN_ORNAMENTS_FOR_STAR - ornaments.length} 件飾品，樹頂星星就會亮起`}
          </p>
        </div>

        {/* Interactive Tree Box */}
        <div
          ref={treeBoxRef}
          onClick={handleTreeTap}
          className="relative w-full max-w-[330px] sm:max-w-[360px] lg:max-w-[430px] aspect-[3/4] touch-none"
        >
          {/* Ambient warm glow behind the tree */}
          <div
            aria-hidden="true"
            className="absolute inset-x-[12%] top-[10%] bottom-[18%] rounded-full pointer-events-none transition-opacity duration-700"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 224, 130, 0.28) 0%, rgba(226, 180, 90, 0.09) 45%, transparent 72%)',
              opacity: starPlaced ? 1 : 0.2 + lightProgress * 0.45,
            }}
          />

          {/* Tree Illustration */}
          {!imageError ? (
            <img
              src={CHRISTMAS_ASSETS.tree}
              alt="歐風可愛冷杉聖誕樹"
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImageError(true)}
              className="w-full h-full object-contain pointer-events-none tree-blend-mask"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg viewBox="0 0 240 320" className="w-full h-full">
                <path d="M120 36 L65 130 L92 130 L52 200 L82 200 L38 258 L202 258 L158 200 L188 200 L148 130 L175 130 Z" fill="#2D6A4F" stroke="#1E4031" strokeWidth="4" strokeLinejoin="round" />
                <rect x="92" y="255" width="56" height="44" rx="6" fill="#7D4F32" />
              </svg>
            </div>
          )}

          {/* Warm Fairy String Lights */}
          <div className="absolute inset-0 pointer-events-none">
            {TREE_LIGHTS.map((light, i) => {
              const active = starPlaced || i < Math.floor(lightProgress * TREE_LIGHTS.length);
              return (
                <span
                  key={i}
                  className={active ? 'animate-twinkle' : ''}
                  style={{
                    position: 'absolute',
                    left: `${light.x}%`,
                    top: `${light.y}%`,
                    width: starPlaced ? '9px' : '7px',
                    height: starPlaced ? '9px' : '7px',
                    borderRadius: '9999px',
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: active ? light.color : 'rgba(250,243,230,0.2)',
                    boxShadow: active
                      ? `0 0 ${starPlaced ? 14 : 9}px ${light.color}, 0 0 4px #FFF9E6`
                      : 'none',
                    animationDelay: `${light.delay}s`,
                    transition: 'background-color 0.4s ease, box-shadow 0.4s ease',
                  }}
                />
              );
            })}
          </div>

          {/* Treetop Star — ONLY revealed once >= 5 ornaments are hung */}
          {canPlaceStar && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCrownStar();
              }}
              aria-label="點選星星進入刮刮卡祝福"
              className="absolute left-1/2 top-[9.5%] -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B45A] cursor-pointer transition-transform active:scale-95 animate-fade-rise"
            >
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 w-20 h-20 rounded-full bg-[#FFE082]/40 animate-star-halo pointer-events-none"
              />
              <TreeTopStarSvg
                lit
                className={`relative z-10 w-14 h-14 sm:w-16 sm:h-16 transition-transform duration-300 ${
                  starPlaced
                    ? 'scale-115 drop-shadow-[0_0_22px_rgba(255,224,130,1)]'
                    : 'scale-105 drop-shadow-[0_0_16px_rgba(255,224,130,0.85)]'
                }`}
              />
              <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#E2B45A] text-[#2A1E13] text-[11px] font-bold shadow-md whitespace-nowrap pointer-events-none">
                {enteringScratch ? '點亮中…' : '點我進入刮刮樂'}
              </span>
            </button>
          )}

          {/* Placed Ornaments */}
          {ornaments.map((item) => {
            const isSelected = selectedPlacedId === item.id;
            const isBeingDragged =
              dragState?.mode === 'move' && dragState.existingId === item.id && dragState.moved;
            return (
              <div
                key={item.id}
                onPointerDown={(e) => handlePlacedPointerDown(item, e)}
                style={
                  {
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    '--ornament-rot': `${item.rotation}deg`,
                  } as React.CSSProperties
                }
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing touch-none ${
                  isBeingDragged ? 'opacity-25' : 'animate-ornament-pop'
                }`}
              >
                <div
                  className={`relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full transition-transform duration-150 ${
                    isSelected ? 'ring-2 ring-[#E2B45A] scale-110 bg-[#FAF3E6]/10' : 'hover:scale-105'
                  }`}
                >
                  <OrnamentSvg
                    type={item.type}
                    className="w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]"
                  />
                </div>
              </div>
            );
          })}

          {/* Placement Sparkle Particles */}
          {sparkles.map((p) => (
            <span
              key={p.id}
              aria-hidden="true"
              className="animate-sparkle pointer-events-none absolute rounded-full"
              style={
                {
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                  boxShadow: `0 0 8px ${p.color}`,
                  '--dx': `${p.dx}px`,
                  '--dy': `${p.dy}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {/* Right (desktop) / Bottom (mobile) Ornament Shelf & Action Dock */}
      <aside className="w-full lg:w-[340px] shrink-0 pb-2 lg:pb-0">
        <div className="bg-[#214237]/90 border border-[#E2B45A]/25 rounded-3xl p-4 sm:p-5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.65)]">
          {/* Desktop: show warm sender badge for recipients, or optional name input for senders */}
          {isRecipientMode ? (
            <div className="hidden lg:block mb-4 pb-4 border-b border-[#FAF3E6]/12">
              <p className="text-xs text-[#E2B45A] mb-1">暖心聖誕邀請</p>
              <p className="text-sm font-medium text-[#FAF3E6]">
                來自 {senderName.trim() || '摯友'} 的聖誕祝福
              </p>
            </div>
          ) : (
            <div className="hidden lg:block mb-4 pb-4 border-b border-[#FAF3E6]/12">
              <label htmlFor="sender-side-input" className="block text-xs text-[#E2B45A] mb-1.5">
                祝福者姓名（可稍後再填）
              </label>
              <input
                id="sender-side-input"
                type="text"
                maxLength={24}
                value={senderName}
                onChange={(e) => onChangeSender(e.target.value)}
                placeholder="例如：Anita、小晴"
                className="w-full h-11 px-3.5 rounded-xl bg-[#173129] border border-[#FAF3E6]/20 text-sm text-[#FAF3E6] placeholder:text-[#DCE5DD]/45 focus:outline-none focus:border-[#E2B45A]"
              />
            </div>
          )}

          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs text-[#DCE5DD]/85">點選或拖曳飾品上樹</span>
            <div className="flex items-center gap-1">
              {selectedPlacedId && (
                <button
                  type="button"
                  onClick={handleRemoveSelected}
                  className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs text-[#FAF3E6] bg-[#B83B32]/85 hover:bg-[#B83B32] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  移除
                </button>
              )}
              {ornaments.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetTree}
                  className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs text-[#DCE5DD] hover:text-[#FAF3E6] hover:bg-[#FAF3E6]/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  重來
                </button>
              )}
            </div>
          </div>

          {/* Ornament Palette Grid */}
          <div className="grid grid-cols-4 lg:grid-cols-2 gap-2">
            {ORNAMENT_CATALOG.map((orn) => {
              const isActive = selectedTool === orn.id;
              return (
                <button
                  key={orn.id}
                  type="button"
                  onPointerDown={(e) => handlePalettePointerDown(orn.id, e)}
                  className={`flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-1 lg:gap-2.5 min-h-[58px] lg:min-h-[52px] px-1.5 lg:px-3 py-1.5 rounded-2xl border transition-all cursor-grab active:cursor-grabbing active:scale-95 touch-none ${
                    isActive
                      ? 'bg-[#2C5748] border-[#E2B45A]/80 text-[#FAF3E6]'
                      : 'bg-[#173129]/80 border-[#FAF3E6]/12 text-[#DCE5DD] hover:border-[#E2B45A]/45'
                  }`}
                >
                  <OrnamentSvg type={orn.id} className="w-9 h-9 shrink-0 pointer-events-none" />
                  <span className="text-[11px] lg:text-xs font-medium whitespace-nowrap truncate max-w-full pointer-events-none">
                    {orn.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Primary Progression CTA */}
          <div className="mt-4">
            {canPlaceStar ? (
              <button
                type="button"
                onClick={handleCrownStar}
                disabled={enteringScratch}
                className="w-full h-12 rounded-2xl bg-[#E2B45A] hover:bg-[#ECC370] text-[#2A1E13] font-medium text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(226,180,90,0.65)] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap disabled:opacity-75"
              >
                {enteringScratch ? (
                  <>
                    <Sparkles className="w-4 h-4" />
                    正在點亮聖誕樹...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {starPlaced ? '前往刮刮卡祝福' : '點亮星星 · 進入刮刮卡'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <div className="w-full h-12 rounded-2xl bg-[#173129] text-[#DCE5DD]/65 border border-[#FAF3E6]/12 font-medium text-sm flex items-center justify-center gap-2 whitespace-nowrap tabular-nums">
                還差 {MIN_ORNAMENTS_FOR_STAR - ornaments.length} 件飾品解鎖樹頂星
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Floating Ghost Preview while dragging */}
      {dragState && dragState.moved && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{
            left: dragState.clientX,
            top: dragState.clientY,
          }}
        >
          <OrnamentSvg
            type={dragState.type}
            className="w-14 h-14 drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)] scale-110"
          />
        </div>
      )}
    </div>
  );
};
