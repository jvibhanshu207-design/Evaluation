import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import './CosmicBackground.css';

export default function CosmicBackground() {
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

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const count = Math.min(55, Math.floor((width * height) / 28000));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      r: 0.8 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      color: ['#A78BFA', '#22D3EE', '#F472B6'][Math.floor(Math.random() * 3)]
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.x = (p.x + p.vx + width) % width;
          p.y = (p.y + p.vy + height) % height;
          p.phase += 0.015;
        }
        const alpha = (0.25 + 0.25 * Math.sin(p.phase)) * (isDark ? 1 : 0.45);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', onResize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isDark]);

  return (
    <div className="cosmic-workspace-bg" aria-hidden="true">
      <div className="cosmic-grid-overlay" />
      <div className="cosmic-aurora-top" />
      <div className="cosmic-aurora-bottom" />
      <div className="cosmic-orbit-arc" />
      <canvas ref={canvasRef} className="cosmic-canvas" />
    </div>
  );
}
