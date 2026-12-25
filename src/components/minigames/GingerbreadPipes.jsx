import React, { useEffect, useRef } from 'react';

function getCanvasPos(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

export function GingerbreadPipes({ setMeta, setStatus, setNote, actionsRef, onComplete, Art, AudioEngine }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    setMeta({
      kicker: 'Candy Cane Crossing',
      title: 'Gingerbread Syrup Pipes',
      instructions: 'Click any icing pipe tile to rotate it! Connect the Warm Oven (top-left) to the Star Cookie (bottom-right) with golden syrup.',
      showHint: true
    });

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const N = 5;
    const TILE = 76;
    const PAD = 24;

    const rotMask = (mask, times) => {
      let m = mask;
      for (let i = 0; i < times % 4; i++) {
        m = ((m & 8) ? 1 : 0) | ((m & 1) ? 2 : 0) | ((m & 2) ? 4 : 0) | ((m & 4) ? 8 : 0);
      }
      return m;
    };

    const SOL_MASKS = [
      [10, 12, 10, 12, 6],
      [5,  3,  10, 12, 5],
      [5,  6,  12, 5,  3],
      [3,  9,  6,  9,  10],
      [10, 10, 3,  10, 10]
    ];
    const PATH_CELLS = new Set(['0,0', '0,1', '1,1', '1,2', '1,3', '2,3', '3,3', '3,2', '4,2', '4,3', '4,4']);

    let grid = [];
    let won = false;
    let moves = 0;
    let hintCell = null;
    let raf = 0;

    function computeFlow() {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) grid[r][c].filled = false;
      const startM = rotMask(grid[0][0].base, grid[0][0].rot);
      if (!(startM & 8)) return false;
      const queue = [[0, 0]];
      grid[0][0].filled = true;
      const dirs = [[-1, 0, 1, 4], [0, 1, 2, 8], [1, 0, 4, 1], [0, -1, 8, 2]];
      while (queue.length) {
        const [r, c] = queue.shift();
        const curM = rotMask(grid[r][c].base, grid[r][c].rot);
        for (const [dr, dc, outBit, inBit] of dirs) {
          if (!(curM & outBit)) continue;
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= N || nc < 0 || nc >= N || grid[nr][nc].filled) continue;
          if (rotMask(grid[nr][nc].base, grid[nr][nc].rot) & inBit) {
            grid[nr][nc].filled = true;
            queue.push([nr, nc]);
          }
        }
      }
      const endM = rotMask(grid[N - 1][N - 1].base, grid[N - 1][N - 1].rot);
      return grid[N - 1][N - 1].filled && Boolean(endM & 2);
    }

    const countFilled = () => grid.flat().filter((t) => t.filled).length;

    function initGrid() {
      grid = [];
      for (let r = 0; r < N; r++) {
        const row = [];
        for (let c = 0; c < N; c++) {
          let rot = Math.floor(Math.random() * 4);
          if (PATH_CELLS.has(`${r},${c}`) && rot === 0) rot = 1 + Math.floor(Math.random() * 3);
          row.push({ base: SOL_MASKS[r][c], rot, filled: false });
        }
        grid.push(row);
      }
      computeFlow();
    }

    const onTap = (e) => {
      if (won) return;
      const pos = getCanvasPos(canvas, e);
      const c = Math.floor((pos.x - PAD) / TILE);
      const r = Math.floor((pos.y - PAD) / TILE);
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      grid[r][c].rot = (grid[r][c].rot + 1) % 4;
      moves++;
      hintCell = null;
      AudioEngine.playClick();
      const solved = computeFlow();
      setStatus(`Rotations: ${moves}  •  Connected: ${countFilled()}`);
      if (solved) {
        won = true;
        setNote('🍪 Delicious! Golden syrup reached the Star Cookie!');
        onComplete(300 + Math.max(0, 150 - moves * 4));
      }
    };
    canvas.addEventListener('pointerdown', onTap);

    actionsRef.current = {
      reset() {
        won = false; moves = 0; hintCell = null; initGrid();
        setStatus(`Rotations: 0  •  Connected: ${countFilled()}`);
      },
      hint() {
        for (const key of PATH_CELLS) {
          const [r, c] = key.split(',').map(Number);
          if (rotMask(grid[r][c].base, grid[r][c].rot) !== SOL_MASKS[r][c]) {
            hintCell = [r, c];
            setNote('Watch the softly glowing green cookie tile!');
            return;
          }
        }
      }
    };

    function render() {
      ctx.fillStyle = '#3c1e2e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#ffe07a';
      ctx.font = 'bold 14px Quicksand, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔥', 12, PAD + TILE * 0.5 + 5);
      ctx.fillText('⭐', canvas.width - 12, PAD + TILE * 4.5 + 5);

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const tile = grid[r][c];
          const x = PAD + c * TILE;
          const y = PAD + r * TILE;
          const cx = x + TILE / 2;
          const cy = y + TILE / 2;
          const isHint = hintCell && hintCell[0] === r && hintCell[1] === c;

          ctx.fillStyle = tile.filled ? '#8f4f28' : '#633722';
          Art.drawRoundedRect(ctx, x + 3, y + 3, TILE - 6, TILE - 6, 12);
          ctx.fill();
          ctx.strokeStyle = isHint ? '#7ef7c5' : tile.filled ? '#ffe28c' : '#d4a37d';
          ctx.lineWidth = isHint ? 3.5 : 2;
          ctx.stroke();

          const m = rotMask(tile.base, tile.rot);
          const drawArm = (dx, dy) => {
            ctx.strokeStyle = tile.filled ? '#f6c963' : '#fff5ee';
            ctx.lineWidth = 20;
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * (TILE / 2 - 4), cy + dy * (TILE / 2 - 4)); ctx.stroke();
            if (tile.filled) {
              ctx.strokeStyle = '#fff3b8'; ctx.lineWidth = 7;
              ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * (TILE / 2 - 4), cy + dy * (TILE / 2 - 4)); ctx.stroke();
            } else {
              ctx.strokeStyle = '#e04258'; ctx.lineWidth = 4; ctx.setLineDash([6, 8]);
              ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * (TILE / 2 - 6), cy + dy * (TILE / 2 - 6)); ctx.stroke();
              ctx.setLineDash([]);
            }
          };
          if (m & 1) drawArm(0, -1);
          if (m & 2) drawArm(1, 0);
          if (m & 4) drawArm(0, 1);
          if (m & 8) drawArm(-1, 0);

          ctx.fillStyle = tile.filled ? '#fff0a8' : '#f4cad6';
          ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
        }
      }
      raf = requestAnimationFrame(render);
    }

    initGrid();
    setStatus(`Rotations: 0  •  Connected: ${countFilled()}`);
    setNote('Tap pipes to glow golden syrup from 🔥 to ⭐!');
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onTap);
    };
  }, [setMeta, setStatus, setNote, actionsRef, onComplete, Art, AudioEngine]);

  return <canvas ref={canvasRef} width={428} height={428} />;
}
