import { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  gold: boolean;
  swayOffset: number;
}

/**
 * 冬夜落雪与微光金尘画布：轻盈柔和地飘落在深松绿夜色之上。
 */
export function SnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const flakeCount = width < 768 ? 34 : 58;
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: idx % 5 === 0 ? Math.random() * 2.8 + 1.8 : Math.random() * 1.8 + 0.9,
      vx: (Math.random() - 0.5) * 0.24,
      vy: Math.random() * 0.48 + 0.24,
      alpha: Math.random() * 0.45 + 0.42,
      gold: idx % 5 === 0,
      swayOffset: Math.random() * Math.PI * 2,
    }));

    let lastTime = 0;
    const frameInterval = 42;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden || now - lastTime < frameInterval) return;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.x += f.vx + Math.sin(f.y * 0.008 + f.swayOffset) * 0.16;
        f.y += f.vy * 1.3;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.gold
          ? `rgba(249, 232, 180, ${Math.min(0.95, f.alpha * 0.95)})`
          : `rgba(255, 255, 255, ${Math.min(0.95, f.alpha * 0.9)})`;
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="snow-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    />
  );
}
