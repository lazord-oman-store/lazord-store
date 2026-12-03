import { useEffect, useRef } from 'react';
import {
  normalizeSeasonalConfig,
  normalizeSeasonalTheme,
  type SeasonalDecorationConfig,
  type SeasonalThemeId,
} from '../lib/seasonalTheme';

interface SeasonalParticleCanvasProps {
  theme?: SeasonalThemeId;
  config?: SeasonalDecorationConfig;
  className?: string;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  color: string;
  glow: string;
}

interface ConfettiRibbon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  tilt: number;
  phase: number;
  phaseSpeed: number;
  color: string;
  alpha: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  hueColor: string;
  trail: { x: number; y: number }[];
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  radius: number;
}

const INTENSITY_MULTIPLIER = {
  calm: 0.45,
  balanced: 0.78,
  cinematic: 1.15,
} as const;

export function SeasonalParticleCanvas({
  theme,
  config,
  className = '',
}: SeasonalParticleCanvasProps) {
  const activeTheme = normalizeSeasonalTheme(theme);
  const resolvedConfig = normalizeSeasonalConfig(config);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || activeTheme === 'default' || !resolvedConfig.showParticles) {
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const shouldAnimate = resolvedConfig.motionEnabled && !prefersReducedMotion;
    const scale = INTENSITY_MULTIPLIER[resolvedConfig.intensity];

    let width = Math.max(canvas.clientWidth, 320);
    let height = Math.max(canvas.clientHeight, 240);
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let isVisible = true;
    let rafId = 0;

    const resize = () => {
      width = Math.max(canvas.clientWidth, 320);
      height = Math.max(canvas.clientHeight, 240);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const dustParticles: DustParticle[] = [];
    const confettiList: ConfettiRibbon[] = [];
    const rockets: FireworkRocket[] = [];
    const sparks: FireworkSpark[] = [];

    const seedParticles = () => {
      dustParticles.length = 0;
      confettiList.length = 0;
      rockets.length = 0;
      sparks.length = 0;

      if (activeTheme === 'ramadan') {
        const count = Math.max(22, Math.round(56 * scale));
        const palette = [
          { color: '#FFF6D1', glow: 'rgba(255, 240, 175, 0.55)' },
          { color: '#F4D57F', glow: 'rgba(212, 183, 116, 0.45)' },
          { color: '#BFD4FF', glow: 'rgba(155, 185, 255, 0.35)' },
        ];
        for (let i = 0; i < count; i++) {
          const swatch = palette[i % palette.length];
          dustParticles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.18,
            vy: -(0.12 + Math.random() * 0.25),
            radius: 0.9 + Math.random() * 2.2,
            alpha: 0.28 + Math.random() * 0.65,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.015 + Math.random() * 0.03,
            color: swatch.color,
            glow: swatch.glow,
          });
        }
      } else if (activeTheme === 'eid_fitr') {
        const confettiCount = Math.max(18, Math.round(42 * scale));
        const colors = ['#F5DC93', '#E8B4BC', '#FAF3E8', '#D4B774', '#EAB8C1'];
        for (let i = 0; i < confettiCount; i++) {
          confettiList.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: 0.42 + Math.random() * 0.72,
            w: 4.5 + Math.random() * 4.5,
            h: 8 + Math.random() * 7,
            tilt: Math.random() * Math.PI,
            phase: Math.random() * Math.PI * 2,
            phaseSpeed: 0.03 + Math.random() * 0.04,
            color: colors[i % colors.length],
            alpha: 0.48 + Math.random() * 0.42,
          });
        }
        const bokehCount = Math.max(10, Math.round(20 * scale));
        for (let i = 0; i < bokehCount; i++) {
          dustParticles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.14,
            vy: -(0.08 + Math.random() * 0.18),
            radius: 2.2 + Math.random() * 4.2,
            alpha: 0.16 + Math.random() * 0.24,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.018 + Math.random() * 0.02,
            color: i % 2 === 0 ? '#F9DFE4' : '#F6DF9C',
            glow: i % 2 === 0 ? 'rgba(234, 184, 193, 0.32)' : 'rgba(223, 194, 125, 0.3)',
          });
        }
      } else if (activeTheme === 'eid_adha') {
        const count = Math.max(18, Math.round(44 * scale));
        const palette = [
          { color: '#F9E9B9', glow: 'rgba(230, 196, 110, 0.48)' },
          { color: '#D4AF5A', glow: 'rgba(181, 148, 73, 0.4)' },
          { color: '#8AE2BE', glow: 'rgba(46, 168, 120, 0.3)' },
        ];
        for (let i = 0; i < count; i++) {
          const swatch = palette[i % palette.length];
          dustParticles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.14,
            vy: -(0.14 + Math.random() * 0.22),
            radius: 1.1 + Math.random() * 2.1,
            alpha: 0.24 + Math.random() * 0.58,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.015 + Math.random() * 0.022,
            color: swatch.color,
            glow: swatch.glow,
          });
        }
      } else if (activeTheme === 'oman_national_day') {
        const ambientCount = Math.max(14, Math.round(30 * scale));
        const omanGlows = [
          { color: '#FAF8F4', glow: 'rgba(250, 248, 244, 0.45)' },
          { color: '#E83B55', glow: 'rgba(200, 16, 46, 0.42)' },
          { color: '#2AC46E', glow: 'rgba(0, 132, 61, 0.42)' },
          { color: '#EED07F', glow: 'rgba(212, 183, 116, 0.48)' },
        ];
        for (let i = 0; i < ambientCount; i++) {
          const swatch = omanGlows[i % omanGlows.length];
          dustParticles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.16,
            vy: -(0.12 + Math.random() * 0.24),
            radius: 1.1 + Math.random() * 1.9,
            alpha: 0.25 + Math.random() * 0.5,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.02 + Math.random() * 0.025,
            color: swatch.color,
            glow: swatch.glow,
          });
        }
      }
    };

    const spawnFireworkBurst = (bx: number, by: number) => {
      const omanBurstColors = ['#FAF8F4', '#E42342', '#0E9E52', '#F4D57F'];
      const primary = omanBurstColors[Math.floor(Math.random() * omanBurstColors.length)];
      const secondary = omanBurstColors[Math.floor(Math.random() * omanBurstColors.length)];
      const sparkCount = Math.round(28 * scale);

      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.16;
        const speed = 1.2 + Math.random() * 2.4;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.95,
          decay: 0.012 + Math.random() * 0.011,
          color: i % 3 === 0 ? '#F4D57F' : i % 2 === 0 ? primary : secondary,
          radius: 1.2 + Math.random() * 1.4,
        });
      }
    };

    const launchFireworkRocket = () => {
      if (rockets.length >= (resolvedConfig.intensity === 'calm' ? 1 : 3)) return;
      const laneX =
        Math.random() < 0.5
          ? width * (0.14 + Math.random() * 0.22)
          : width * (0.64 + Math.random() * 0.22);
      const hues = ['#FAF8F4', '#E42342', '#0E9E52', '#F4D57F'];
      rockets.push({
        x: laneX,
        y: height * 0.78,
        vx: (Math.random() - 0.5) * 0.55,
        vy: -(3.8 + Math.random() * 1.5),
        targetY: height * (0.14 + Math.random() * 0.24),
        hueColor: hues[Math.floor(Math.random() * hues.length)],
        trail: [],
      });
    };

    seedParticles();

    // Seed one subtle Oman National Day burst immediately for crisp initial static/first-frame presence
    if (activeTheme === 'oman_national_day') {
      spawnFireworkBurst(width * 0.22, height * 0.24);
      if (!shouldAnimate) {
        spawnFireworkBurst(width * 0.78, height * 0.22);
      }
    }

    let frameCounter = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      frameCounter += 1;

      // Soft ambient volumetric orbs for Ramadan & Eid al-Adha
      if (activeTheme === 'ramadan' || activeTheme === 'eid_adha') {
        const orbX = width * (0.24 + 0.04 * Math.sin(frameCounter * 0.008));
        const orbY = height * 0.25;
        const grad = ctx.createRadialGradient(orbX, orbY, 10, orbX, orbY, Math.min(width, height) * 0.42);
        if (activeTheme === 'ramadan') {
          grad.addColorStop(0, 'rgba(244, 213, 127, 0.11)');
          grad.addColorStop(0.55, 'rgba(42, 74, 152, 0.08)');
        } else {
          grad.addColorStop(0, 'rgba(212, 175, 90, 0.10)');
          grad.addColorStop(0.55, 'rgba(18, 92, 63, 0.09)');
        }
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Dust & Luminous Stars
      for (const p of dustParticles) {
        if (shouldAnimate) {
          p.x += p.vx;
          p.y += p.vy;
          p.twinklePhase += p.twinkleSpeed;

          if (p.y < -12) p.y = height + 12;
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const pulse = 0.55 + 0.45 * Math.sin(p.twinklePhase);
        const finalAlpha = Math.max(0.06, Math.min(1, p.alpha * pulse));

        ctx.save();
        ctx.globalAlpha = finalAlpha;
        ctx.fillStyle = p.glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3D Tumbling Luxury Confetti (Eid al-Fitr)
      for (const c of confettiList) {
        if (shouldAnimate) {
          c.x += c.vx + Math.sin(c.phase) * 0.28;
          c.y += c.vy;
          c.phase += c.phaseSpeed;
          c.tilt += 0.025;
          if (c.y > height + 16) {
            c.y = -14;
            c.x = Math.random() * width;
          }
        }

        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.translate(c.x, c.y);
        ctx.rotate(c.tilt);
        const tumbleScaleY = Math.cos(c.phase);
        ctx.scale(1, Math.abs(tumbleScaleY) < 0.18 ? 0.18 : tumbleScaleY);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
        ctx.restore();
      }

      // Oman National Day Multi-Stage Fireworks
      if (activeTheme === 'oman_national_day') {
        if (shouldAnimate) {
          const spawnModulo =
            resolvedConfig.intensity === 'calm'
              ? 135
              : resolvedConfig.intensity === 'balanced'
                ? 88
                : 58;
          if (frameCounter % spawnModulo === 12) {
            launchFireworkRocket();
          }

          for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i];
            r.trail.push({ x: r.x, y: r.y });
            if (r.trail.length > 8) r.trail.shift();
            r.x += r.vx;
            r.y += r.vy;
            r.vy += 0.032;

            ctx.save();
            for (let t = 0; t < r.trail.length; t++) {
              ctx.globalAlpha = (t + 1) / (r.trail.length * 2.2);
              ctx.fillStyle = r.hueColor;
              ctx.beginPath();
              ctx.arc(r.trail[t].x, r.trail[t].y, 1.5, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 0.95;
            ctx.fillStyle = '#FFF6D1';
            ctx.beginPath();
            ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            if (r.y <= r.targetY || r.vy >= -0.3) {
              spawnFireworkBurst(r.x, r.y);
              rockets.splice(i, 1);
            }
          }

          for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.vx *= 0.985;
            s.vy = s.vy * 0.985 + 0.032;
            s.x += s.vx;
            s.y += s.vy;
            s.alpha -= s.decay;

            if (s.alpha <= 0.03) {
              sparks.splice(i, 1);
              continue;
            }

            ctx.save();
            ctx.globalAlpha = s.alpha;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else {
          // Static firework starbursts when motion is disabled
          for (const s of sparks) {
            ctx.save();
            ctx.globalAlpha = s.alpha * 0.72;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x + s.vx * 14, s.y + s.vy * 14, s.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
    };

    const tick = () => {
      if (!isVisible || document.visibilityState === 'hidden') {
        rafId = 0;
        return;
      }
      renderFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    renderFrame();
    if (shouldAnimate) {
      rafId = window.requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      seedParticles();
      if (!shouldAnimate) {
        if (activeTheme === 'oman_national_day') {
          spawnFireworkBurst(width * 0.22, height * 0.24);
          spawnFireworkBurst(width * 0.78, height * 0.22);
        }
        renderFrame();
      }
    });
    resizeObserver.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible && shouldAnimate && !rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isVisible && shouldAnimate && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [activeTheme, resolvedConfig.intensity, resolvedConfig.motionEnabled, resolvedConfig.showParticles]);

  if (activeTheme === 'default' || !resolvedConfig.showParticles) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="seasonal-particle-canvas"
      className={`pointer-events-none select-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
