'use client';

import React from 'react';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';
import TournamentBracket from '@/components/TournamentBracket';
import OFFICIAL_DEFINITIVE_MATCHES from '@/data/sorteoDefinitivo.json';
import { buildTournamentTree } from '@/lib/tournamentManager';

export default function LlavesPage() {
  const tournamentTree = buildTournamentTree(OFFICIAL_DEFINITIVE_MATCHES);

  return (
    <main>
      {/* Navbar */}
      <nav className="navbar scrolled" id="navbar">
        <div className="nav-inner">
          <Link href="/" className="nav-logo">
            <span className="logo-vf">VF</span>
            <span className="logo-cup">PES6</span>
          </Link>
          <ul className="nav-links">
            <li><Link href="/evento">Evento</Link></li>
            <li><Link href="/participantes">Participantes</Link></li>
            <li><Link href="/llaves" style={{ color: 'var(--gold)' }}>Llaves</Link></li>
          </ul>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: 'auto' }}>
            <ThemeToggle />
            <Link href="/" className="nav-back-btn">← VOLVER</Link>
          </div>
        </div>
      </nav>

      {/* Hero de Llaves */}
      <section className="section-llaves-hero" style={{ paddingTop: '7.5rem', textAlign: 'center', paddingBottom: '1.5rem' }}>
        <div className="section-label">
          <span className="label-line"></span>
          <span className="label-text">EDICIÓN 2026 · TORNEO FINALIZADO</span>
          <span className="label-line"></span>
        </div>
        <h1 className="section-title centered">Cuadro de Llaves<br /><em>CUBILLA es el Campeón</em></h1>
        <p className="section-sub centered">
          Los 16 participantes dejaron todo en el Microestadio de Garín. CUBILLA con el Inter de Milán conquistó la gloria eterna en el PES6 ARENA 2026.
        </p>
      </section>

      {/* Cuadro de Torneo (Bracket) */}
      <section className="section-bracket-view" style={{ padding: '0.5rem 1rem 5rem' }}>
        <TournamentBracket
          matches={OFFICIAL_DEFINITIVE_MATCHES}
          tournamentTree={tournamentTree}
          isDefinitive={true}
        />
      </section>

      {/* Footer */}
      <footer className="footer" style={{ padding: '3rem 2rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="footer-logo" style={{ justifyContent: 'center', marginBottom: '1rem', display: 'flex', alignItems: 'baseline', gap: '2px' }}>
          <span className="logo-vf" style={{ color: 'var(--gold)', fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.8rem' }}>VF</span>
          <span className="logo-cup" style={{ color: 'var(--red)', fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.2rem', marginLeft: '5px' }}>PES6</span>
        </div>
        <p style={{ color: 'var(--grey)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>El PES6 más grande de Argentina</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <Link href="/" style={{ color: 'var(--grey)', textDecoration: 'none', fontSize: '0.85rem' }}>Inicio</Link>
          <Link href="/evento" style={{ color: 'var(--grey)', textDecoration: 'none', fontSize: '0.85rem' }}>Evento</Link>
          <Link href="/participantes" style={{ color: 'var(--grey)', textDecoration: 'none', fontSize: '0.85rem' }}>Participantes</Link>
          <Link href="/llaves" style={{ color: 'var(--gold)', textDecoration: 'none', fontSize: '0.85rem' }}>Llaves</Link>
        </div>

        <div style={{ marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
          <a
            href="https://wa.me/543816232650?text=Hola%20Mart%C3%ADn!%20Vi%20tu%20trabajo%20en%20la%20p%C3%A1gina%20de%20ValenFulvo%20y%20me%20gustar%C3%ADa%20consultar%20por%20tus%20servicios%20de%20desarrollo."
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--grey)', textDecoration: 'none', fontSize: '0.85rem' }}
          >
            Desarrollado por <span style={{ color: 'var(--gold)', fontWeight: 'bold' }}>Martín Castillo</span>
          </a>
        </div>
      </footer>
    </main>
  );
}
