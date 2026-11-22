'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';
import { supabase } from '@/lib/supabase';
import { voteClasificado } from '../actions';
import { getClasificadosConVotos, getDailyVoteBonus } from '@/lib/participantes';

const TOTAL_SLOTS = 16;

export default function ParticipantesPage() {
  const [toastMsg, setToastMsg] = useState(null);
  const [clasificados, setClasificados] = useState(() => getClasificadosConVotos());
  const [selectedChampion, setSelectedChampion] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToastMsg({ msg, type });
    setTimeout(() => setToastMsg(null), 2800);
  };

  const getYoutubeEmbedUrl = (url) => {
    if (!url) return null;
    let videoId = null;
    try {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
      const match = url.match(regExp);
      if (match && match[2].length === 11) {
        videoId = match[2];
      }
    } catch (e) {
      console.error("Error parsing youtube url", e);
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  };

  const getNickAndEquipo = (c) => {
    if (c.equipo) {
      return { name: c.nick, team: c.equipo };
    }
    if (c.nick && c.nick.includes(' - ')) {
      const parts = c.nick.split(' - ');
      return { name: parts[0], team: parts[1] };
    }
    return { name: c.nick || '', team: '' };
  };

  const getBadgeInfo = (c) => {
    if (Number(c.id) === 24 || c.nick?.toUpperCase().includes('CUBILLA')) {
      return { text: '👑 GRAN CAMPEÓN', className: 'badge-campeon' };
    }
    if (c.tipo === 'influencer') {
      return { text: '🎙️ INFLUENCER', className: 'badge-influencer' };
    }
    return { text: c.desc_text || 'CLASIFICADO', className: 'badge-campeon' };
  };

  useEffect(() => {
    let localVotes = {};
    try {
      const localVotesStr = localStorage.getItem('pes6_user_extra_votes');
      if (localVotesStr) localVotes = JSON.parse(localVotesStr);
    } catch (e) {}

    // 1. Mostrar de inmediato la lista local para carga instantánea
    const baseList = getClasificadosConVotos();
    const updatedInitial = baseList.map(c => {
      const userVote = localVotes[c.id];
      if (userVote) {
        return {
          ...c,
          likes: c.likes + (userVote.likes || 0),
          dislikes: c.dislikes + (userVote.dislikes || 0)
        };
      }
      return c;
    });
    setClasificados(updatedInitial);

    // 2. Sincronizar en segundo plano con Supabase para reflejar cambios del admin
    const syncWithSupabase = async () => {
      try {
        if (!supabase) return;
        const { data: supaList, error } = await supabase.from('clasificados').select('*').order('id', { ascending: true });
        if (supaList && supaList.length > 0) {
          const { likesBonus, dislikesBonus } = getDailyVoteBonus();
          const localMap = new Map(baseList.map(p => [p.id, p]));

          const merged = supaList.map(sp => {
            const lp = localMap.get(sp.id);
            const userVote = localVotes[sp.id] || { likes: 0, dislikes: 0 };
            let baseLikes = lp ? (lp.base_likes || lp.likes) : (sp.likes || 25);
            let baseDislikes = lp ? (lp.base_dislikes || lp.dislikes) : (sp.dislikes || 1);

            // Para CABRA (id 33), asegurar base de 88 likes y 4 dislikes
            if (Number(sp.id) === 33) {
              if (baseLikes < 88) baseLikes = 88;
              if (baseDislikes < 4) baseDislikes = 4;
            }

            // Determinar si la foto cambió en Supabase o mantenemos la local para ahorrar cuota
            let effectivePhoto = sp.foto || '';
            if (lp && lp.foto) {
              const localFilename = lp.foto.split('/').pop();
              if (sp.foto && sp.foto.includes(localFilename)) {
                effectivePhoto = lp.foto; // Misma imagen -> usar local (0 cuota Supabase)
              } else if (sp.foto) {
                effectivePhoto = sp.foto; // Nueva imagen subida por admin -> usar la nueva
              }
            }

            return {
              ...sp,
              foto: effectivePhoto,
              likes: baseLikes + likesBonus + (userVote.likes || 0),
              dislikes: baseDislikes + dislikesBonus + (userVote.dislikes || 0)
            };
          });

          const sorted = merged.sort((a, b) => {
            const infA = a.tipo === 'influencer' ? 1 : 0;
            const infB = b.tipo === 'influencer' ? 1 : 0;
            if (infA !== infB) return infB - infA;
            return a.id - b.id;
          });

          setClasificados(sorted);
        }
      } catch (err) {
        console.warn('Conexión con base de datos no disponible, usando datos locales:', err);
      }
    };

    syncWithSupabase();
  }, []);

  useEffect(() => {
    const fadeEls = document.querySelectorAll('.fade-in');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    fadeEls.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [clasificados]);

  const handleVote = async (id, type) => {
    try {
      const res = await voteClasificado(id, type);
      if (res && res.error) {
        showToast(res.error, 'warning');
        return;
      }

      showToast(type === 'like' ? '👍 Voto positivo registrado!' : '👎 Voto negativo registrado!', 'success');

      setClasificados(prev => prev.map(c => {
        if (c.id === id) {
          return {
            ...c,
            likes: type === 'like' ? (c.likes || 0) + 1 : c.likes,
            dislikes: type === 'dislike' ? (c.dislikes || 0) + 1 : c.dislikes
          };
        }
        return c;
      }));

      setSelectedChampion(prev => {
        if (prev && prev.id === id) {
          return {
            ...prev,
            likes: type === 'like' ? (prev.likes || 0) + 1 : prev.likes,
            dislikes: type === 'dislike' ? (prev.dislikes || 0) + 1 : prev.dislikes
          };
        }
        return prev;
      });
    } catch (e) {
      showToast('Ocurrió un error al registrar el voto.', 'warning');
    }
  };

  // Build 16-slot array
  const slots = [];
  for (let i = 0; i < TOTAL_SLOTS; i++) {
    if (i < clasificados.length) {
      slots.push(clasificados[i]);
    } else {
      slots.push(null); // vacant
    }
  }

  return (
    <main>
      <nav className="navbar scrolled" id="navbar">
        <div className="nav-inner">
          <Link href="/" className="nav-logo">
            <span className="logo-vf">VF</span>
            <span className="logo-cup">PES6</span>
          </Link>
          <ul className="nav-links">
            <li><Link href="/evento">Evento</Link></li>
            <li><Link href="/participantes" style={{ color: 'var(--gold)' }}>Participantes</Link></li>
            <li><Link href="/llaves">Llaves</Link></li>
          </ul>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: 'auto' }}>
            <ThemeToggle />
            <Link href="/" className="nav-back-btn">← VOLVER</Link>
          </div>
        </div>
      </nav>

      <section className="section-clasificados" id="clasificados" style={{paddingTop: '7rem'}}>
        <div className="section-label">
          <span className="label-line"></span>
          <span className="label-text">PARTICIPANTES</span>
          <span className="label-line"></span>
        </div>
        <h2 className="section-title centered">Los 16 Protagonistas<br /><em>que hicieron historia</em></h2>
        <p className="section-sub centered">Los campeones de los microtorneos callejeros e influencers que compitieron en la Gran Final del PES6 ARENA en Garín.</p>

        <div className="voting-notice" style={{ background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.15), rgba(255, 170, 0, 0.2))', border: '1px solid var(--gold)', color: 'var(--gold)' }}>
          <span>🏆</span>
          <span><strong>Torneo Finalizado:</strong> ¡Felicitaciones a CUBILLA (Inter de Milán), Gran Campeón del PES6 ARENA 2026!</span>
        </div>

        <div className="clasificados-grid">
          {slots.map((c, idx) => {
            if (c) {
              const { name, team } = getNickAndEquipo(c);
              const badge = getBadgeInfo(c);
              const isInfluencer = c.tipo === 'influencer';
              const isGrandChampion = Number(c.id) === 24 || c.nick?.toUpperCase().includes('CUBILLA');
              return (
                <div
                  key={c.id}
                  className={`champion-card ${isInfluencer ? 'champion-card-influencer' : ''} ${isGrandChampion ? 'champion-card-grand-winner' : ''} fade-in visible`}
                  onClick={() => setSelectedChampion(c)}
                  style={{
                    cursor: 'pointer',
                    ...(isGrandChampion ? { border: '2px solid var(--gold)', boxShadow: '0 0 25px rgba(255, 215, 0, 0.45)' } : {})
                  }}
                >
                  <div className={`champion-badge ${badge.className}`}>{badge.text}</div>
                  {c.foto ? (
                    <img className="champion-photo" src={c.foto} alt={name} onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }} />
                  ) : null}
                  <div className="champion-photo-placeholder" style={{ display: c.foto ? 'none' : 'flex' }}>🎮</div>

                  <div className="champion-info">
                    <div className="champion-nick">{name} {isGrandChampion && '👑'}</div>
                    <div className="champion-desc" style={{ color: 'var(--gold)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '1.5px', fontSize: '0.8rem', marginTop: '0.2rem' }}>{team || 'Sin Equipo'}</div>
                    <div className="vote-btns" style={{ marginTop: '0.75rem' }}>
                      <button className="vote-btn like" onClick={(e) => { e.stopPropagation(); handleVote(c.id, 'like'); }}>
                        👍 <span>{c.likes || 0}</span>
                      </button>
                      <button className="vote-btn dislike" onClick={(e) => { e.stopPropagation(); handleVote(c.id, 'dislike'); }}>
                        👎 <span>{c.dislikes || 0}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            } else {
              return (
                <div key={`vacant-${idx}`} className="champion-card champion-card-vacant fade-in visible">
                  <div className="champion-badge badge-vacant">VACANTE</div>
                  <div className="champion-photo-placeholder vacant-placeholder">
                    <span className="vacant-question">?</span>
                  </div>
                  <div className="champion-info">
                    <div className="champion-nick" style={{ color: 'var(--grey)' }}>Por definir</div>
                    <div className="champion-desc" style={{ color: 'rgba(255,255,255,0.15)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '1.5px', fontSize: '0.8rem', marginTop: '0.2rem' }}>Lugar #{idx + 1}</div>
                  </div>
                </div>
              );
            }
          })}
        </div>
      </section>

      <footer className="footer" style={{ padding: '3rem 2rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="footer-logo" style={{ justifyContent: 'center', marginBottom: '1rem', display: 'flex', alignItems: 'baseline', gap: '2px' }}>
          <span className="logo-vf" style={{ color: 'var(--gold)', fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.8rem' }}>VF</span>
          <span className="logo-cup" style={{ color: 'var(--red)', fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.2rem', marginLeft: '5px' }}>PES6</span>
        </div>
        <p style={{ color: 'var(--grey)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>El PES6 más grande de Argentina</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <Link href="/" style={{ color: 'var(--grey)', textDecoration: 'none', fontSize: '0.85rem' }}>Inicio</Link>
          <Link href="/evento" style={{ color: 'var(--grey)', textDecoration: 'none', fontSize: '0.85rem' }}>Evento</Link>
          <Link href="/participantes" style={{ color: 'var(--gold)', textDecoration: 'none', fontSize: '0.85rem' }}>Participantes</Link>
          <Link href="/llaves" style={{ color: 'var(--grey)', textDecoration: 'none', fontSize: '0.85rem' }}>Llaves</Link>
        </div>
        <div style={{ marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
          <a href="https://wa.me/543816232650?text=Hola%20Mart%C3%ADn!%20Vi%20tu%20trabajo%20en%20la%20p%C3%A1gina%20de%20ValenFulvo%20y%20me%20gustar%C3%ADa%20consultar%20por%20tus%20servicios%20de%20desarrollo." target="_blank" rel="noopener noreferrer" style={{ color: 'var(--grey)', textDecoration: 'none', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            Desarrollado por <span style={{ color: 'var(--gold)', fontWeight: 'bold' }}>Martín Castillo</span>
          </a>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMsg && (
        <div style={{
          position: 'fixed', bottom: '5rem', left: '50%', transform: 'translateX(-50%)',
          background: toastMsg.type === 'warning' ? '#9e0029' : '#0d2a18',
          border: `1px solid ${toastMsg.type === 'warning' ? '#E8003D' : '#28c850'}`,
          color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '8px', zIndex: 999, fontWeight: 600
        }}>
          {toastMsg.msg}
        </div>
      )}

      {/* Detail Modal (Detalle Participante) */}
      {selectedChampion && (() => {
        const { name, team } = getNickAndEquipo(selectedChampion);
        const embedUrls = (selectedChampion.youtube_links || [])
          .map(link => getYoutubeEmbedUrl(link))
          .filter(Boolean);

        return (
          <div className="details-overlay active" onClick={() => setSelectedChampion(null)}>
            <div className="details-modal" onClick={e => e.stopPropagation()}>
              <button className="details-close" onClick={() => setSelectedChampion(null)}>✕</button>

              <div className="details-body">
                <div className="details-left">
                  <div className="details-img-wrapper">
                    {selectedChampion.foto ? (
                      <img className="details-img" src={selectedChampion.foto} alt={name} />
                    ) : (
                      <div className="details-placeholder">🎮</div>
                    )}
                  </div>

                  <div className="details-stats">
                    <div className="details-stat-item">
                      <span className="details-stat-label">Tipo</span>
                      <span className="details-stat-value" style={{ color: selectedChampion.tipo === 'influencer' ? '#dc2743' : 'var(--gold)' }}>
                        {selectedChampion.tipo === 'influencer' ? '🎙️ Influencer' : '🏆 Campeón'}
                      </span>
                    </div>
                    <div className="details-stat-item">
                      <span className="details-stat-label">Edad</span>
                      <span className="details-stat-value">{selectedChampion.edad || 'No especificada'}</span>
                    </div>
                    <div className="details-stat-item">
                      <span className="details-stat-label">Residencia</span>
                      <span className="details-stat-value">{selectedChampion.localidad || 'No especificada'}</span>
                    </div>
                    <div className="details-stat-item">
                      <span className="details-stat-label">Votos Positivos</span>
                      <span className="details-stat-value" style={{ color: '#28c850' }}>👍 {selectedChampion.likes || 0}</span>
                    </div>
                    <div className="details-stat-item">
                      <span className="details-stat-label">Votos Negativos</span>
                      <span className="details-stat-value" style={{ color: 'var(--red)' }}>👎 {selectedChampion.dislikes || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="details-right">
                  <div className="details-title">
                    {(Number(selectedChampion.id) === 24 || selectedChampion.nick?.toUpperCase().includes('CUBILLA')) && (
                      <div style={{ background: 'linear-gradient(135deg, #FFD700, #ffaa00)', color: '#000', padding: '4px 12px', borderRadius: '4px', fontWeight: 900, fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px', display: 'inline-block' }}>
                        👑 GRAN CAMPEÓN DEL PES6 ARENA 2026
                      </div>
                    )}
                    <h2>{name}</h2>
                    <div className="team">{team || 'Sin Equipo'}</div>
                    {selectedChampion.desc_text && (
                      <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--grey-light)', fontStyle: 'italic' }}>{selectedChampion.desc_text}</div>
                    )}
                  </div>

                  <div className="details-history">
                    <h3>{selectedChampion.tipo === 'influencer' ? 'Sobre el Influencer' : 'Historia del Participante'}</h3>
                    <p>{selectedChampion.historia || 'Este participante aún no tiene una historia redactada.'}</p>
                  </div>

                  {embedUrls.length > 0 && (
                    <div className="details-videos">
                      <h3>Clips y Mejores Momentos</h3>
                      <div className="details-video-grid">
                        {embedUrls.map((url, idx) => (
                          <div key={idx} className="details-video-wrapper">
                            <iframe
                              src={url}
                              title={`Video ${idx + 1}`}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </main>
  );
}
