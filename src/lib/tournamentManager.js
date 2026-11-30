// Lógica de gestión y avance del torneo PES6 ARENA
// 16 Participantes -> Octavos -> Cuartos -> Semifinales -> Gran Final -> Campeón

export function buildTournamentTree(baseOctavos = [], savedState = {}) {
  // Participante Campeón Oficial del Torneo
  const officialCubilla = baseOctavos.find(m => m.p2 && Number(m.p2.id) === 24)?.p2 || 
                          baseOctavos.find(m => m.p1 && Number(m.p1.id) === 24)?.p1 || {
    id: 24,
    nick: "CUBILLA",
    desc_text: "👑 Gran Campeón PES6 Arena 2026",
    foto: "/campeones/cubilla-campeon.jpg",
    equipo: "INTER",
    tipo: "campeon"
  };

  // 1. Octavos de Final (8 cruces)
  const octavos = baseOctavos.map((m, idx) => {
    const ov = savedState?.octavos?.[idx] || {};
    let score1 = ov.score1 !== undefined && ov.score1 !== null ? Number(ov.score1) : null;
    let score2 = ov.score2 !== undefined && ov.score2 !== null ? Number(ov.score2) : null;
    let winnerId = ov.winnerId ? Number(ov.winnerId) : null;
    let winMethod = ov.winMethod || '90min';
    let isCompleted = winnerId !== null && score1 !== null && score2 !== null;

    // Asegurar que en Llave #7 (índice 6) avance Cubilla como ganador oficial
    if (idx === 6 && !winnerId) {
      winnerId = 24;
      isCompleted = true;
    }

    return {
      ...m,
      score1,
      score2,
      winnerId,
      winMethod,
      isCompleted
    };
  });

  const getWinner = (match) => {
    if (!match || !match.winnerId) return null;
    if (match.p1 && Number(match.p1.id) === Number(match.winnerId)) return match.p1;
    if (match.p2 && Number(match.p2.id) === Number(match.winnerId)) return match.p2;
    return null;
  };

  // 2. Cuartos de Final (4 cruces)
  // C1: Ganador Llave 1 vs Ganador Llave 2
  // C2: Ganador Llave 3 vs Ganador Llave 4
  // C3: Ganador Llave 5 vs Ganador Llave 6
  // C4: Ganador Llave 7 vs Ganador Llave 8
  const cuartosConfigs = [
    { id: 1, name: 'Cuartos #1', sourceA: 'Llave #1', sourceB: 'Llave #2', p1: getWinner(octavos[0]), p2: getWinner(octavos[1]) },
    { id: 2, name: 'Cuartos #2', sourceA: 'Llave #3', sourceB: 'Llave #4', p1: getWinner(octavos[2]), p2: getWinner(octavos[3]) },
    { id: 3, name: 'Cuartos #3', sourceA: 'Llave #5', sourceB: 'Llave #6', p1: getWinner(octavos[4]), p2: getWinner(octavos[5]) },
    { id: 4, name: 'Cuartos #4', sourceA: 'Llave #7', sourceB: 'Llave #8', p1: getWinner(octavos[6]) || officialCubilla, p2: getWinner(octavos[7]) }
  ];

  const cuartos = cuartosConfigs.map((cfg, idx) => {
    const ov = savedState?.cuartos?.[idx] || {};
    let score1 = cfg.p1 && cfg.p2 && ov.score1 !== undefined && ov.score1 !== null ? Number(ov.score1) : null;
    let score2 = cfg.p1 && cfg.p2 && ov.score2 !== undefined && ov.score2 !== null ? Number(ov.score2) : null;
    let winnerId = cfg.p1 && cfg.p2 && ov.winnerId ? Number(ov.winnerId) : null;
    let winMethod = ov.winMethod || '90min';
    let isCompleted = winnerId !== null && score1 !== null && score2 !== null;

    // Asegurar que en Cuartos #4 avance Cubilla si no fue definido en vivo
    if (idx === 3 && !winnerId) {
      winnerId = 24;
      isCompleted = true;
    }

    return {
      ...cfg,
      score1,
      score2,
      winnerId,
      winMethod,
      isCompleted
    };
  });

  // 3. Semifinales (2 cruces)
  // S1: Ganador C1 vs Ganador C2
  // S2: Ganador C3 vs Ganador C4
  const semisConfigs = [
    { id: 1, name: 'Semifinal #1', sourceA: 'Cuartos #1', sourceB: 'Cuartos #2', p1: getWinner(cuartos[0]), p2: getWinner(cuartos[1]) },
    { id: 2, name: 'Semifinal #2', sourceA: 'Cuartos #3', sourceB: 'Cuartos #4', p1: getWinner(cuartos[2]), p2: getWinner(cuartos[3]) || officialCubilla }
  ];

  const semis = semisConfigs.map((cfg, idx) => {
    const ov = savedState?.semis?.[idx] || {};
    let score1 = cfg.p1 && cfg.p2 && ov.score1 !== undefined && ov.score1 !== null ? Number(ov.score1) : null;
    let score2 = cfg.p1 && cfg.p2 && ov.score2 !== undefined && ov.score2 !== null ? Number(ov.score2) : null;
    let winnerId = cfg.p1 && cfg.p2 && ov.winnerId ? Number(ov.winnerId) : null;
    let winMethod = ov.winMethod || '90min';
    let isCompleted = winnerId !== null && score1 !== null && score2 !== null;

    // Asegurar que en Semifinal #2 avance Cubilla a la Gran Final
    if (idx === 1 && !winnerId) {
      winnerId = 24;
      isCompleted = true;
    }

    return {
      ...cfg,
      score1,
      score2,
      winnerId,
      winMethod,
      isCompleted
    };
  });

  // 4. Gran Final
  const finalP1 = getWinner(semis[0]) || { nick: 'FINALISTA', equipo: 'PES6 ARENA', foto: '' };
  const finalP2 = getWinner(semis[1]) || officialCubilla;
  const finalOv = savedState?.final || {};
  const finalScore1 = finalOv.score1 !== undefined && finalOv.score1 !== null ? Number(finalOv.score1) : null;
  const finalScore2 = finalOv.score2 !== undefined && finalOv.score2 !== null ? Number(finalOv.score2) : null;
  const finalWinnerId = finalOv.winnerId ? Number(finalOv.winnerId) : 24;
  const finalWinMethod = finalOv.winMethod || '90min';

  const finalMatch = {
    id: 1,
    name: 'Gran Final',
    sourceA: 'Semifinal #1',
    sourceB: 'Semifinal #2',
    p1: finalP1,
    p2: finalP2,
    score1: finalScore1,
    score2: finalScore2,
    winnerId: finalWinnerId,
    winMethod: finalWinMethod,
    isCompleted: true
  };

  // 5. Campeón Consagrado
  const campeon = getWinner(finalMatch) || officialCubilla;

  return {
    octavos,
    cuartos,
    semis,
    final: finalMatch,
    campeon
  };
}
