import React, { useEffect, useRef } from 'react';

function getCanvasPos(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

export function OrnamentMatch({ setMeta, setStatus, setNote, actionsRef, onComplete, Art, AudioEngine }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    setMeta({
      kicker: 'Mistletoe Village',
      title: 'Ornament Match',
      instructions: 'Click or drag two adjacent ornaments to match 3 or more! Reach 420 points to relight the Great Tree.',
      showHint: true
    });

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const N = 6;
    const TILE = 68;
    const PAD = 18;
    const GOAL = 420;
    const MAX_MOVES = 20;

    const TYPES = [
      { id: 0, color: '#e03e52', hi: '#ff9ea8', shape: 'bauble' },
      { id: 1, color: '#26a06e', hi: '#8cf7c5', shape: 'tree' },
      { id: 2, color: '#f5be42', hi: '#fff0a6', shape: 'bell' },
      { id: 3, color: '#4cb8f0', hi: '#c9f0ff', shape: 'snowflake' },
      { id: 4, color: '#ec7ab4', hi: '#ffd4e9', shape: 'heart' }
    ];

    let board = [];
    let score = 0;
    let moves = MAX_MOVES;
    let selected = null;
    let dragStart = null;
    let hintPair = null;
    let particles = [];
    let busy = false;
    let won = false;
    let raf = 0;
    let time = 0;
    let cascadeTimer = 0;

    const randomType = () => Math.floor(Math.random() * TYPES.length);

    function findMatches() {
      const matched = new Set();
      for (let r = 0; r < N; r++) {
        let run = 1;
        for (let c = 1; c <= N; c++) {
          if (c < N && board[r][c] !== -1 && board[r][c] === board[r][c - 1]) run++;
          else {
            if (run >= 3) for (let k = c - run; k < c; k++) matched.add(`${r},${k}`);
            run = 1;
          }
        }
      }
      for (let c = 0; c < N; c++) {
        let run = 1;
        for (let r = 1; r <= N; r++) {
          if (r < N && board[r][c] !== -1 && board[r][c] === board[r - 1][c]) run++;
          else {
            if (run >= 3) for (let k = r - run; k < r; k++) matched.add(`${k},${c}`);
            run = 1;
          }
        }
      }
      return matched;
    }

    function findValidMove() {
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          for (const [dr, dc] of [[0, 1], [1, 0]]) {
            const nr = r + dr, nc = c + dc;
            if (nr >= N || nc >= N) continue;
            const tmp = board[r][c];
            board[r][c] = board[nr][nc];
            board[nr][nc] = tmp;
            const ok = findMatches().size > 0;
            board[nr][nc] = board[r][c];
            board[r][c] = tmp;
            if (ok) return [[r, c], [nr, nc]];
          }
        }
      }
      return null;
    }

    function initBoard() {
      board = Array.from({ length: N }, () => Array(N).fill(0));
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          let t = randomType();
          while (
            (c >= 2 && board[r][c - 1] === t && board[r][c - 2] === t) ||
            (r >= 2 && board[r - 1][c] === t && board[r - 2][c] === t)
          ) t = randomType();
          board[r][c] = t;
        }
      }
      if (!findValidMove()) initBoard();
    }

    function updateHud() {
      setStatus(`Score: ${score}/${GOAL}  •  Moves: ${moves}`);
      if (!won && moves > 0) setNote(`Need ${Math.max(0, GOAL - score)} more points!`);
    }

    function burstAt(r, c, color) {
      const cx = PAD + c * TILE + TILE / 2;
      const cy = PAD + r * TILE + TILE / 2;
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 55 + Math.random() * 110;
        particles.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, life: 0.65, col: i % 2 ? '#fff4b8' : color, r: 3 + Math.random() * 3 });
      }
    }

    function resolveCascades(combo) {
      const m = findMatches();
      if (m.size === 0) {
        busy = false;
        if (!won && score >= GOAL) {
          won = true;
          setNote('✨ Tree Lit! Sparkling victory!');
          onComplete(300 + moves * 15);
          return;
        }
        if (!won && moves <= 0) {
          setNote('Out of moves — click Restart Puzzle to try again!');
          AudioEngine.playError();
        } else if (!findValidMove()) {
          initBoard();
        }
        updateHud();
        return;
      }
      score += m.size * 20 * combo;
      AudioEngine.playMatchCombo(combo);
      m.forEach((key) => {
        const [r, c] = key.split(',').map(Number);
        const t = board[r][c];
        if (t >= 0) burstAt(r, c, TYPES[t].color);
        board[r][c] = -1;
      });
      for (let c = 0; c < N; c++) {
        let write = N - 1;
        for (let r = N - 1; r >= 0; r--) {
          if (board[r][c] !== -1) {
            board[write][c] = board[r][c];
            if (write !== r) board[r][c] = -1;
            write--;
          }
        }
        for (let r = write; r >= 0; r--) board[r][c] = randomType();
      }
      updateHud();
      cascadeTimer = setTimeout(() => resolveCascades(combo + 1), 240);
    }

    function trySwap(r1, c1, r2, c2) {
      if (busy || won || moves <= 0) return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
      hintPair = null;
      const tmp = board[r1][c1];
      board[r1][c1] = board[r2][c2];
      board[r2][c2] = tmp;
      if (findMatches().size > 0) {
        moves--;
        busy = true;
        selected = null;
        resolveCascades(1);
      } else {
        board[r2][c2] = board[r1][c1];
        board[r1][c1] = tmp;
        AudioEngine.playError();
        selected = null;
      }
      updateHud();
    }

    const cellFromPos = (pos) => {
      const c = Math.floor((pos.x - PAD) / TILE);
      const r = Math.floor((pos.y - PAD) / TILE);
      if (r < 0 || r >= N || c < 0 || c >= N) return null;
      return { r, c };
    };

    const onDown = (e) => {
      if (busy || won || moves <= 0) return;
      const cell = cellFromPos(getCanvasPos(canvas, e));
      if (!cell) return;
      dragStart = cell;
      if (!selected) {
        selected = cell;
        AudioEngine.playClick();
      } else if (selected.r === cell.r && selected.c === cell.c) {
        selected = null;
      } else if (Math.abs(selected.r - cell.r) + Math.abs(selected.c - cell.c) === 1) {
        trySwap(selected.r, selected.c, cell.r, cell.c);
      } else {
        selected = cell;
        AudioEngine.playClick();
      }
    };

    const onMove = (e) => {
      if (!dragStart || busy || won) return;
      const cell = cellFromPos(getCanvasPos(canvas, e));
      if (cell && Math.abs(cell.r - dragStart.r) + Math.abs(cell.c - dragStart.c) === 1) {
        const s = dragStart;
        dragStart = null;
        trySwap(s.r, s.c, cell.r, cell.c);
      }
    };

    const onUp = () => { dragStart = null; };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    function drawOrnament(t, cx, cy, isSelected, isHint) {
      const def = TYPES[t];
      if (!def) return;
      const pulse = isHint ? 1 + Math.sin(time * 9) * 0.1 : isSelected ? 1.12 : 1;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#f6c963';
      ctx.fillRect(-5, -24, 10, 6);
      ctx.strokeStyle = '#fff3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -26, 3.5, 0, Math.PI * 2); ctx.stroke();

      const grad = ctx.createRadialGradient(-7, -7, 3, 0, 2, 23);
      grad.addColorStop(0, def.hi);
      grad.addColorStop(0.55, def.color);
      grad.addColorStop(1, '#1a1228');
      ctx.fillStyle = grad;

      if (def.shape === 'bauble') {
        ctx.beginPath(); ctx.arc(0, 1, 20, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,235,170,0.65)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-19, 1); ctx.quadraticCurveTo(0, 9, 19, 1); ctx.stroke();
      } else if (def.shape === 'tree') {
        ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(-19, 16); ctx.lineTo(19, 16); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff3a8';
        Art.drawStarPath(ctx, 0, -17, 5, 2, 5); ctx.fill();
      } else if (def.shape === 'bell') {
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(16, -14, 17, 12); ctx.lineTo(-17, 12); ctx.quadraticCurveTo(-16, -14, 0, -18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff2c2';
        ctx.beginPath(); ctx.arc(0, 15, 5, 0, Math.PI * 2); ctx.fill();
      } else if (def.shape === 'snowflake') {
        ctx.beginPath(); ctx.arc(0, 1, 19, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(Math.cos(a) * 13, 1 + Math.sin(a) * 13); ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(0, 17);
        ctx.bezierCurveTo(-24, 4, -22, -20, 0, -8);
        ctx.bezierCurveTo(22, -20, 24, 4, 0, 17);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(-7, -8, 5, 3, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function render() {
      time += 0.016;
      ctx.fillStyle = '#091632';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const x = PAD + c * TILE;
          const y = PAD + r * TILE;
          ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(30, 58, 108, 0.72)' : 'rgba(18, 38, 76, 0.72)';
          Art.drawRoundedRect(ctx, x + 2, y + 2, TILE - 4, TILE - 4, 10);
          ctx.fill();
          const isSel = selected && selected.r === r && selected.c === c;
          const isHint = hintPair && ((hintPair[0][0] === r && hintPair[0][1] === c) || (hintPair[1][0] === r && hintPair[1][1] === c));
          if (isSel || isHint) {
            ctx.strokeStyle = isSel ? '#ffe894' : '#7ef7c5';
            ctx.lineWidth = 3;
            ctx.stroke();
          }
          drawOrnament(board[r][c], x + TILE / 2, y + TILE / 2 + 2, isSel, isHint);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * 0.016;
        p.y += p.vy * 0.016;
        p.vy += 180 * 0.016;
        p.life -= 0.016;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(render);
    }

    actionsRef.current = {
      reset() {
        score = 0; moves = MAX_MOVES; selected = null; hintPair = null; won = false; busy = false;
        initBoard(); updateHud();
      },
      hint() {
        hintPair = findValidMove();
      }
    };

    initBoard();
    updateHud();
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(cascadeTimer);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [setMeta, setStatus, setNote, actionsRef, onComplete, Art, AudioEngine]);

  return <canvas ref={canvasRef} width={444} height={444} />;
}
