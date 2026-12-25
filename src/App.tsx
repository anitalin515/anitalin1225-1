/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Gift, QrCode, Volume2, VolumeX } from 'lucide-react';
import {
  CHRISTMAS_ASSETS,
  DEFAULT_CARD_META,
  getBlessingById,
  getRandomBlessing,
  loadLocalState,
  readSharedParams,
  saveLocalState,
} from './data/christmasData';
import { CardMeta, GameStage, PlacedOrnament } from './types/game';
import { SnowCanvas } from './components/SnowCanvas';
import { TitleCrestSvg } from './components/OrnamentSvg';
import { CreateLinkStage } from './components/CreateLinkStage';
import { TreeDecoratorStage } from './components/TreeDecoratorStage';
import { ScratchCardStage } from './components/ScratchCardStage';
import { GreetingCardView } from './components/GreetingCardView';
import { christmasAudio } from './audio/christmasAudio';

export default function App() {
  const initialBootstrap = useMemo(() => {
    const shared = readSharedParams();
    const local = loadLocalState();
    const isRecipientLink = shared.hasSharedCard;
    const meta: CardMeta = isRecipientLink
      ? {
          ...DEFAULT_CARD_META,
          ...shared.meta,
        }
      : {
          ...DEFAULT_CARD_META,
          ...(local?.meta ?? {}),
        };
    // When a recipient opens an invite link (?from=...), start them with a fresh tree & fresh scratch card!
    const ornaments: PlacedOrnament[] =
      shared.isCompletedCardLink && shared.ornaments.length > 0
        ? shared.ornaments
        : isRecipientLink
          ? []
          : local?.ornaments ?? [];
    const starPlaced = shared.isCompletedCardLink ? true : isRecipientLink ? false : Boolean(local?.starPlaced);
    const scratched = shared.isCompletedCardLink ? true : isRecipientLink ? false : Boolean(local?.scratched);
    return {
      isRecipientLink,
      isCompletedCardLink: shared.isCompletedCardLink,
      meta,
      ornaments,
      starPlaced,
      scratched,
    };
  }, []);

  const [stage, setStage] = useState<GameStage>('TITLE_MENU');
  const [meta, setMeta] = useState<CardMeta>(initialBootstrap.meta);
  const [ornaments, setOrnaments] = useState<PlacedOrnament[]>(initialBootstrap.ornaments);
  const [starPlaced, setStarPlaced] = useState<boolean>(initialBootstrap.starPlaced);
  const [scratched, setScratched] = useState<boolean>(initialBootstrap.scratched);
  const [isRecipientMode, setIsRecipientMode] = useState<boolean>(initialBootstrap.isRecipientLink);
  const [muted, setMuted] = useState<boolean>(false);
  const [celebrateKey, setCelebrateKey] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);

  const activeBlessing = useMemo(() => getBlessingById(meta.blessingId), [meta.blessingId]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Persist sender's own progress locally (don't overwrite with an incoming invite link)
  useEffect(() => {
    if (isRecipientMode) return;
    saveLocalState({ meta, ornaments, starPlaced, scratched });
  }, [isRecipientMode, meta, ornaments, starPlaced, scratched]);

  useEffect(() => {
    return () => {
      christmasAudio.stopMusic();
    };
  }, []);

  const triggerCelebrate = useCallback(() => {
    setCelebrateKey((k) => k + 1);
  }, []);

  const handleToggleAudio = () => {
    const nextMuted = christmasAudio.toggleMute();
    setMuted(nextMuted);
    showToast(nextMuted ? '已靜音聖誕音樂' : '已開啟八音盒配樂');
  };

  const startMusicIfEnabled = () => {
    christmasAudio.unlock();
    if (!muted) {
      christmasAudio.startMusic();
    }
    christmasAudio.playSoftClick();
  };

  const handleOpenCreateLink = () => {
    startMusicIfEnabled();
    if (isRecipientMode) {
      setMeta({ ...DEFAULT_CARD_META });
      setOrnaments([]);
      setStarPlaced(false);
      setScratched(false);
    }
    setIsRecipientMode(false);
    setStage('CREATE_LINK');
  };

  const handleStartDecorating = (resetFresh = false) => {
    startMusicIfEnabled();
    if (resetFresh) {
      setOrnaments([]);
      setStarPlaced(false);
      setScratched(false);
    }
    setStage('DECORATING');
  };

  const handleUpdateMeta = useCallback((patch: Partial<CardMeta>) => {
    setMeta((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleProceedToScratch = () => {
    if (!scratched) {
      const picked = getRandomBlessing();
      setMeta((prev) => ({ ...prev, blessingId: picked.id }));
    }
    christmasAudio.playCardFlip();
    setStage('SCRATCHING');
  };

  const handleDrawAnotherBlessing = () => {
    const nextBlessing = getRandomBlessing(meta.blessingId);
    setMeta((prev) => ({ ...prev, blessingId: nextBlessing.id }));
    setScratched(false);
    christmasAudio.playCardFlip();
  };

  const handleBack = () => {
    christmasAudio.playSoftClick();
    if (stage === 'CARD_VIEW') setStage('SCRATCHING');
    else if (stage === 'SCRATCHING') setStage('DECORATING');
    else if (stage === 'DECORATING') setStage(isRecipientMode ? 'TITLE_MENU' : 'CREATE_LINK');
    else if (stage === 'CREATE_LINK') setStage('TITLE_MENU');
  };

  // Allow Enter/Space start shortcut on Title Screen
  useEffect(() => {
    if (stage !== 'TITLE_MENU') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isRecipientMode) {
          handleStartDecorating(true);
        } else {
          handleOpenCreateLink();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const stageLabel =
    stage === 'CREATE_LINK'
      ? '建立祝福連結'
      : stage === 'DECORATING'
        ? `1/2 · 佈置 ${ornaments.length}`
        : stage === 'SCRATCHING'
          ? '2/2 · 刮刮樂'
          : stage === 'CARD_VIEW'
            ? '專屬賀卡'
            : '';

  return (
    <main className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#173129] text-[#FAF3E6]">
      <SnowCanvas
        celebrateKey={celebrateKey}
        intensity={starPlaced || stage === 'CARD_VIEW' ? 'festive' : 'calm'}
      />

      {/* Minimal Floating Game HUD */}
      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none pt-safe px-4">
        <div className="max-w-6xl mx-auto h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 pointer-events-auto">
            {stage !== 'TITLE_MENU' && (
              <button
                type="button"
                onClick={handleBack}
                aria-label="返回上一步"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#173129]/75 border border-[#FAF3E6]/20 text-[#FAF3E6] hover:border-[#E2B45A]/60 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {stageLabel && (
              <span className="text-xs font-medium tracking-wide text-[#FAF3E6]/90 tabular-nums drop-shadow-sm whitespace-nowrap">
                {stageLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={muted ? '開啟聖誕音樂' : '靜音聖誕音樂'}
            className="pointer-events-auto inline-flex items-center gap-1.5 h-11 px-3.5 rounded-full bg-[#173129]/75 border border-[#FAF3E6]/20 text-[#FAF3E6] hover:border-[#E2B45A]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#DCE5DD]/70" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#E2B45A]" />
            )}
            <span className="text-xs font-medium">{muted ? '已靜音' : '八音盒'}</span>
          </button>
        </div>
      </header>

      {/* SCREEN 1: TITLE MENU */}
      {stage === 'TITLE_MENU' && (
        <section className="relative min-h-[100dvh] w-full flex flex-col justify-between">
          <div aria-hidden="true" className="fixed inset-0 z-0">
            <img
              src={CHRISTMAS_ASSETS.heroMobile}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-bottom md:hidden"
            />
            <img
              src={CHRISTMAS_ASSETS.heroWide}
              alt=""
              referrerPolicy="no-referrer"
              className="hidden md:block w-full h-full object-cover object-bottom"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#173129]/65 via-[#173129]/25 to-[#10241E]/88" />
          </div>

          <div className="relative z-20 flex flex-col items-center text-center px-6 pt-20 sm:pt-24">
            <div className="animate-float-slow mb-3">
              <TitleCrestSvg className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]" />
            </div>

            {isRecipientMode && (
              <p className="text-sm sm:text-base font-medium text-[#FFE79A] mb-2 tracking-wide">
                收到來自 {meta.senderName.trim() || '摯友'} 的暖心聖誕祝福
              </p>
            )}

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#FAF3E6] drop-shadow-[0_4px_20px_rgba(16,36,30,0.75)] text-balance">
              Noël Greeting Card
            </h1>
            <p className="text-base sm:text-lg font-medium text-[#FAF3E6]/95 mt-2 tracking-wider drop-shadow-sm">
              暖冬聖誕魔法賀卡
            </p>
            <p className="text-xs sm:text-sm text-[#DCE5DD]/85 mt-2 max-w-[34ch] leading-relaxed">
              {isRecipientMode
                ? meta.customNote.trim()
                  ? '已收到專屬祝福話語，快來佈置聖誕樹、刮開你的驚喜賀卡'
                  : '親手佈置聖誕樹、點亮星星，刮開專屬於你的暖心祝福'
                : '第一部分建立 QR Code 與網址，第二部分讓對方點開玩遊戲領祝福'}
            </p>
          </div>

          {/* Bottom Natural Thumb Zone CTAs */}
          <div className="relative z-20 w-full max-w-md mx-auto px-5 pb-safe pt-8 flex flex-col gap-3">
            {isRecipientMode ? (
              <>
                <button
                  type="button"
                  onClick={() => handleStartDecorating(true)}
                  className="w-full h-13 rounded-2xl bg-[#B83B32] hover:bg-[#A33129] text-[#FAF3E6] font-medium text-base flex items-center justify-center gap-2 shadow-[0_14px_30px_-8px_rgba(184,59,50,0.75)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Gift className="w-5 h-5" />
                  開始佈置聖誕樹 · 拆開祝福
                </button>
                <button
                  type="button"
                  onClick={handleOpenCreateLink}
                  className="w-full h-10 text-xs text-[#E2B45A] hover:text-[#FFE79A] transition-colors cursor-pointer"
                >
                  我也要進入祝福者入口製作 QR Code
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleOpenCreateLink}
                  className="w-full h-13 rounded-2xl bg-[#B83B32] hover:bg-[#A33129] text-[#FAF3E6] font-medium text-base flex items-center justify-center gap-2 shadow-[0_14px_30px_-8px_rgba(184,59,50,0.75)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <QrCode className="w-5 h-5" />
                  祝福者入口：產生 QR Code 與網址
                </button>
                <button
                  type="button"
                  onClick={() => handleStartDecorating(false)}
                  className="w-full h-11 rounded-2xl bg-[#173129]/80 hover:bg-[#214237] text-[#FAF3E6] border border-[#E2B45A]/35 text-sm font-medium active:scale-[0.98] transition-all cursor-pointer"
                >
                  直接玩聖誕小遊戲（體驗區）
                </button>
              </>
            )}

            <p className="text-center text-[11px] text-[#DCE5DD]/70 tracking-wide pb-1">
              點擊或拖曳飾品 · 掛滿 5 件點亮星星 · 開啟八音盒體驗更佳
            </p>
          </div>
        </section>
      )}

      {/* SCREEN 1.5: SENDER CREATE LINK PAGE */}
      {stage === 'CREATE_LINK' && (
        <CreateLinkStage
          senderName={meta.senderName}
          customNote={meta.customNote}
          onChangeSender={(val) => handleUpdateMeta({ senderName: val })}
          onChangeNote={(val) => handleUpdateMeta({ customNote: val })}
          onPreviewGame={() => {
            setOrnaments([]);
            setStarPlaced(false);
            setScratched(false);
            setStage('DECORATING');
          }}
          onNotify={showToast}
        />
      )}

      {/* SCREEN 2: STAGE 1 — TREE DECORATING */}
      {stage === 'DECORATING' && (
        <TreeDecoratorStage
          ornaments={ornaments}
          starPlaced={starPlaced}
          senderName={meta.senderName}
          isRecipientMode={isRecipientMode}
          onChangeSender={(val) => handleUpdateMeta({ senderName: val })}
          onUpdateOrnaments={setOrnaments}
          onPlaceStar={() => setStarPlaced(true)}
          onProceedToScratch={handleProceedToScratch}
          onCelebrate={triggerCelebrate}
        />
      )}

      {/* SCREEN 3: STAGE 2 — FINGER SCRATCH-OFF BLESSING */}
      {stage === 'SCRATCHING' && (
        <ScratchCardStage
          blessing={activeBlessing}
          scratched={scratched}
          onScratchedComplete={() => setScratched(true)}
          onDrawAnother={handleDrawAnotherBlessing}
          onOpenCard={() => {
            christmasAudio.playRevealFanfare();
            triggerCelebrate();
            setStage('CARD_VIEW');
          }}
          onCelebrate={triggerCelebrate}
        />
      )}

      {/* SCREEN 4: UNLOCKED TWO-SIDED GREETING CARD */}
      {stage === 'CARD_VIEW' && (
        <GreetingCardView
          meta={meta}
          blessing={activeBlessing}
          ornaments={ornaments}
          isRecipientMode={isRecipientMode}
          onChangeMeta={handleUpdateMeta}
          onRescratch={() => {
            handleDrawAnotherBlessing();
            setStage('SCRATCHING');
          }}
          onRedecorate={() => {
            christmasAudio.playSoftClick();
            setStarPlaced(false);
            setStage('DECORATING');
          }}
          onCreateOwnLink={() => {
            christmasAudio.playSoftClick();
            setMeta({ ...DEFAULT_CARD_META });
            setOrnaments([]);
            setStarPlaced(false);
            setScratched(false);
            setIsRecipientMode(false);
            setStage('CREATE_LINK');
          }}
          onNotify={showToast}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#10241E]/95 border border-[#E2B45A]/45 text-[#FAF3E6] text-xs font-medium shadow-xl whitespace-nowrap animate-fade-rise pointer-events-none"
        >
          {toast}
        </div>
      )}
    </main>
  );
}
