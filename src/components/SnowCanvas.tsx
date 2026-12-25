import React, { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  /** Boost snow & trigger golden sparkle confetti shower when celebrating */
  celebrateKey?: number;
  intensity?: 'calm' | 'festive';
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftX: number;
  phase: number;
  opacity: number;
  gold: boolean;
}

interface Confetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  color: string;
  life: number;
  maxLife: number;
}

const CONFETTI_COLORS = ['#E2B45A', '#FAF3E6', '#B83B32', '#6CA084', '#F4D388'];

export const SnowCanvas: React.FC<SnowCanvasProps> = ({
  celebrateKey = 0,
  intensity = 'calm',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiRef = useRef<Confetti[]>([]);
  const celebratePrevRef = useRef<number>(celebrateKey);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const flakeCount = intensity === 'festive' ? 68 : 42;
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.4,
      speedY: (intensity === 'festive' ? 28 : 16) + Math.random() * 26,
      driftX: -8 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.25 + Math.random() * 0.52,
      gold: Math.random() > 0.84,
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Draw gentle drifting snow
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!prefersReduced) {
          f.y += f.speedY * dt;
          f.x += (f.driftX + Math.sin(now * 0.001 + f.phase) * 10) * dt;
          if (f.y > height + 10) {
            f.y = -8;
            f.x = Math.random() * width;
          }
          if (f.x < -10) f.x = width + 8;
          if (f.x > width + 10) f.x = -8;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.gold
          ? `rgba(242, 206, 125, ${f.opacity})`
          : `rgba(250, 243, 230, ${f.opacity})`;
        ctx.fill();
      }

      // Draw celebratory gold/berry confetti bursts
      const confetti = confettiRef.current;
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.life += dt;
        if (c.life >= c.maxLife) {
          confetti.splice(i, 1);
          continue;
        }
        c.vy += 260 * dt;
        c.vx *= 0.99;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rotation += c.vr * dt;

        const alpha = Math.max(0, 1 - c.life / c.maxLife);
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size / 2, -c.size * 0.35, c.size, c.size * 0.7);
        ctx.restore();
      }

      if (!prefersReduced || confetti.length > 0) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [intensity]);

  // Trigger celebratory confetti burst when celebrateKey increments
  useEffect(() => {
    if (celebrateKey <= celebratePrevRef.current) return;
    celebratePrevRef.current = celebrateKey;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const burst: Confetti[] = [];
    for (let i = 0; i < 64; i++) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? width * 0.25 : width * 0.75;
      const originY = height * 0.35;
      const angle = (fromLeft ? -Math.PI * 0.35 : -Math.PI * 0.65) + (Math.random() - 0.5) * 1.1;
      const speed = 180 + Math.random() * 280;
      burst.push({
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 6 + Math.random() * 6,
        rotation: Math.random() * Math.PI,
        vr: -6 + Math.random() * 12,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        life: 0,
        maxLife: 1.4 + Math.random() * 1.1,
      });
    }
    confettiRef.current = [...confettiRef.current.slice(-80), ...burst];
  }, [celebrateKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none"
    />
  );
};
