import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import './OrbitalSpaceBackground.css';

export default function OrbitalSpaceBackground({ isPaused = false }) {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Generate twinkling stars & orbital particles
    const starCount = Math.min(130, Math.floor((width * height) / 11000));
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.9,
      alpha: 0.25 + Math.random() * 0.7,
      twinkleSpeed: 0.01 + Math.random() * 0.025,
      phase: Math.random() * Math.PI * 2,
      color: ['#FFFFFF', '#A78BFA', '#22D3EE', '#F472B6'][Math.floor(Math.random() * 4)]
    }));

    // Glowing orbital dust particles circling center
    const orbitParticles = Array.from({ length: 28 }, (_, idx) => ({
      radius: 130 + (idx % 5) * 75 + Math.random() * 35,
      angle: Math.random() * Math.PI * 2,
      speed: (0.0018 + Math.random() * 0.0032) * (idx % 2 === 0 ? 1 : -1),
      size: 1.5 + Math.random() * 2.4,
      color: ['#22D3EE', '#A78BFA', '#F472B6', '#34D399'][idx % 4]
    }));

    let shootingStar = null;
    let frameCount = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      frameCount++;

      // Draw stars
      for (const s of stars) {
        if (!isPaused && !prefersReduced) {
          s.phase += s.twinkleSpeed;
        }
        const alpha = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
        ctx.save();
        ctx.globalAlpha = isDark ? alpha : alpha * 0.45;
        ctx.fillStyle = isDark ? s.color : '#6366F1';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw orbiting glowing particles around center
      const cx = width / 2;
      const cy = height / 2;
      for (const p of orbitParticles) {
        if (!isPaused && !prefersReduced) {
          p.angle += p.speed;
        }
        const px = cx + Math.cos(p.angle) * p.radius;
        const py = cy + Math.sin(p.angle) * (p.radius * 0.82);

        ctx.save();
        ctx.globalAlpha = isDark ? 0.72 : 0.45;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Occasional shooting star
      if (!isPaused && !prefersReduced) {
        if (!shootingStar && frameCount % 220 === 0) {
          shootingStar = {
            x: Math.random() * width * 0.7,
            y: Math.random() * height * 0.35,
            vx: 8 + Math.random() * 4,
            vy: 4 + Math.random() * 2.5,
            life: 0,
            maxLife: 38
          };
        }
        if (shootingStar) {
          const progress = shootingStar.life / shootingStar.maxLife;
          ctx.save();
          ctx.globalAlpha = (1 - progress) * (isDark ? 0.85 : 0.5);
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x - shootingStar.vx * 4, shootingStar.y - shootingStar.vy * 4);
          ctx.stroke();
          ctx.restore();

          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.life++;
          if (shootingStar.life >= shootingStar.maxLife) shootingStar = null;
        }
      }

      if (!prefersReduced && !isPaused) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isPaused, isDark]);

  return (
    <div className={`orbital-bg-root ${isPaused ? 'calm' : ''}`} aria-hidden="true">
      <div className="orbital-nebula-1" />
      <div className="orbital-nebula-2" />
      <div className="orbital-nebula-3" />

      <canvas ref={canvasRef} className="orbital-canvas" />

      {/* Layered CSS Orbital Rings & Planets */}
      <div className="orbital-system">
        <div className="orbital-core-glow" />

        <div className="orbital-ring orbital-ring-1">
          <div className="orbital-planet planet-cyan" />
        </div>

        <div className="orbital-ring orbital-ring-2">
          <div className="orbital-planet planet-violet" />
          <div className="orbital-planet planet-amber-sat" />
        </div>

        <div className="orbital-ring orbital-ring-3">
          <div className="orbital-planet planet-pink" />
        </div>

        <div className="orbital-ring orbital-ring-4">
          <div className="orbital-planet planet-emerald" />
        </div>
      </div>
    </div>
  );
}
