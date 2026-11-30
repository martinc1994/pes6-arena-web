'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const COLORS = ['#FFD700', '#E8003D', '#ffffff'];
    for (let i = 0; i < 35; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 2.5 + 0.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: Math.random() * 0.5 + 0.15,
      });
    }

    let animationId;
    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      animationId = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <main className="portada">
      <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 10 }}>
        <ThemeToggle />
      </div>
      <canvas className="pitch-canvas" ref={canvasRef}></canvas>
      <div className="hero-overlay"></div>

      <div className="portada-content">
        <div className="hero-eyebrow">
          <span className="dot red"></span>
          <span>EDICIÓN 2026 · EL TORNEO QUE HIZO HISTORIA EN GARÍN</span>
          <span className="dot red"></span>
        </div>

        <h1 className="hero-title">
          <span className="line-top">VALEN</span>
          <span className="line-fulvo">FULVO</span>
          <span className="line-cup">PES ARENA</span>
        </h1>

        {/* Acceso Directo al Canal de Kick del Streamer */}
        <div className="kick-stream-bar">
          <a
            href="https://kick.com/valenfulvo"
            target="_blank"
            rel="noopener noreferrer"
            className="kick-stream-pill"
          >
            <span className="kick-live-pulse" style={{ background: '#53fc18', boxShadow: '0 0 10px #53fc18' }}></span>
            <span className="kick-pill-logo">KICK</span>
            <span className="kick-pill-sep">·</span>
            <span className="kick-pill-name">VALENFULVO</span>
            <span className="kick-pill-badge">REVIVÍ LA TRANSMISIÓN</span>
            <span className="kick-pill-arrow">→</span>
          </a>
        </div>

        {/* Banner Oficial de Campeón Consagrado - CUBILLA (INTER) */}
        <div className="hero-event-container" style={{ margin: '0 auto 1.5rem' }}>
          <div className="champion-portada-card">
            <div className="champion-portada-badge">
              <span>👑 ¡TORNEO FINALIZADO · CAMPEÓN DEL PES6 ARENA 2026!</span>
            </div>

            <div className="champion-portada-inner">
              <div className="champion-portada-avatar-col">
                <div className="champion-portada-avatar-glow"></div>
                <img
                  src="/campeones/cubilla-campeon.jpg"
                  alt="CUBILLA - Gran Campeón PES6 Arena 2026"
                  className="champion-portada-avatar"
                />
                <span className="champion-portada-trophy">🏆</span>
              </div>

              <div className="champion-portada-info-col">
                <span className="champion-portada-tag">GLORIA ETERNA · 22 DE NOVIEMBRE 2026</span>
                <h2 className="champion-portada-name">CUBILLA</h2>
                <div className="champion-portada-team">
                  <span className="champion-portada-team-badge">⚽ INTER DE MILÁN</span>
                  <span className="champion-portada-city">📍 San Francisco Solano</span>
                </div>
                <p className="champion-portada-quote">
                  "El campeón del torneo online se consagró ante una multitud en el Microestadio Municipal de Garín como el rey absoluto e indiscutido del PES6 ARENA 2026."
                </p>
              </div>
            </div>

            <div className="champion-portada-footer">
              <div className="champion-portada-detail-item">
                <span className="c-label">Sede</span>
                <span className="c-val">Microestadio Garín</span>
              </div>
              <div className="c-sep"></div>
              <div className="champion-portada-detail-item">
                <span className="c-label">Participantes</span>
                <span className="c-val">16 Guerreros</span>
              </div>
              <div className="c-sep"></div>
              <div className="champion-portada-detail-item">
                <span className="c-label">Transmisión</span>
                <a href="https://kick.com/valenfulvo" target="_blank" rel="noopener noreferrer" className="c-link">
                  Kick.com/valenfulvo ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        <p className="hero-sub" style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>
          El evento más grande de la historia del PES6.<br />
          16 participantes que dejaron la vida y un campeón eterno.
        </p>

        <div className="portada-buttons">
          <Link href="/evento" className="portada-btn">
            <div className="portada-btn-icon">🏟️</div>
            <div className="portada-btn-text">
              <span className="portada-btn-title">RESUMEN DEL EVENTO</span>
              <span className="portada-btn-desc">Postales y detalles de la gran jornada en Garín</span>
            </div>
            <div className="portada-btn-arrow">→</div>
          </Link>

          <Link href="/participantes" className="portada-btn">
            <div className="portada-btn-icon">🎮</div>
            <div className="portada-btn-text">
              <span className="portada-btn-title">LOS PARTICIPANTES</span>
              <span className="portada-btn-desc">Los 16 protagonistas que hicieron historia</span>
            </div>
            <div className="portada-btn-arrow">→</div>
          </Link>

          <Link href="/llaves" className="portada-btn" style={{ borderColor: 'rgba(255, 215, 0, 0.4)' }}>
            <div className="portada-btn-icon">⚡</div>
            <div className="portada-btn-text">
              <span className="portada-btn-title" style={{ color: 'var(--gold)' }}>CUADRO Y CAMPEÓN</span>
              <span className="portada-btn-desc">Mirá los cruces y la consagración de CUBILLA</span>
            </div>
            <div className="portada-btn-arrow">→</div>
          </Link>
        </div>

        <div className="hero-stats">
          <div className="stat"><span className="stat-n">16</span><span className="stat-l">Participantes</span></div>
          <div className="stat-sep"></div>
          <div className="stat"><span className="stat-n">1</span><span className="stat-l">Campeón: CUBILLA</span></div>
          <div className="stat-sep"></div>
          <div className="stat"><span className="stat-n">🏆</span><span className="stat-l">PES6 ARENA 2026</span></div>
        </div>

        <div className="portada-footer-inner" style={{ flexDirection: 'column', alignItems: 'center', gap: '0.8rem', marginTop: '2.5rem' }}>
          <a
            href="https://wa.me/543816232650?text=Hola%20Mart%C3%ADn!%20Vi%20tu%20trabajo%20en%20la%20p%C3%A1gina%20de%20ValenFulvo%20y%20me%20gustar%C3%ADa%20consultar%20por%20tus%20servicios%20de%20desarrollo."
            target="_blank"
            rel="noopener noreferrer"
            className="portada-credit"
          >
            Desarrollado por <span>Martín Castillo</span>
          </a>
        </div>
      </div>
    </main>
  );
}
