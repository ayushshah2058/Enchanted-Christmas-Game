import React, { useEffect, useRef } from 'react';

function getCanvasPos(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

export function StarlightSpire({ setMeta, setStatus, setNote, actionsRef, onComplete, Art, AudioEngine }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    setMeta({
      kicker: 'Starlight Castle Finale',
      title: 'Restore the Grand Star',
      instructions: 'Phase 1: Click each of the 4 celestial prism rings to aim its beam straight toward the center Star!',
      showHint: false
    });

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    let phase = 1;
    let time = 0;
    let raf = 0;
    let won = false;
    const timers = [];

    const prisms = [
      { label: 'Village', color: '#ffd866', x: cx - 150, y: cy - 95 },
      { label: 'Forest',  color: '#63f5b8', x: cx + 150, y: cy - 95 },
      { label: 'Candy',   color: '#ff96c8', x: cx + 150, y: cy + 95 },
      { label: 'Lake',    color: '#82e4ff', x: cx - 150, y: cy + 95 }
    ];
    prisms.forEach((p, i) => {
      p.baseInward = Math.atan2(cy - p.y, cx - p.x);
      p.step = 1 + (i % 3);
    });

    const BELL_FREQS = [523.25, 587.33, 659.25, 783.99, 1046.5];
    const BELL_COLS = ['#ffd866', '#63f5b8', '#ff96c8', '#82e4ff', '#ffffff'];
    const melody = [0, 2, 3, 4, 2];
    let playerIdx = 0;
    let playingDemo = false;
    let litBell = -1;

    function playBellDemo() {
      playingDemo = true;
      playerIdx = 0;
      setNote('Listen to the Starlight Bells…');
      melody.forEach((bIdx, step) => {
        timers.push(setTimeout(() => {
          litBell = bIdx;
          AudioEngine.playBell(BELL_FREQS[bIdx], 0.55);
          timers.push(setTimeout(() => { if (litBell === bIdx) litBell = -1; }, 340));
          if (step === melody.length - 1) {
            timers.push(setTimeout(() => {
              playingDemo = false;
              setNote('Now ring the bells in the same order!');
            }, 480));
          }
        }, 420 + step * 520));
      });
    }

    const getBellPos = (i) => ({ x: cx + (i - 2) * 94, y: cy + 38 });

    const onTap = (e) => {
      if (won) return;
      const pos = getCanvasPos(canvas, e);
      if (phase === 1) {
        for (const p of prisms) {
          if (Math.hypot(pos.x - p.x, pos.y - p.y) <= 44) {
            p.step = (p.step + 1) % 4;
            AudioEngine.playBell(p.step === 0 ? 880 : 440, 0.35);
            const aligned = prisms.filter((q) => q.step === 0).length;
            setStatus(`Prisms Aligned: ${aligned} / 4`);
            if (aligned === 4) {
              setNote('✨ All 4 Realm Beams united! Beginning Grand Bell Melody…');
              AudioEngine.playSpellFanfare();
              timers.push(setTimeout(() => {
                phase = 2;
                setMeta({
                  kicker: 'Starlight Castle Finale',
                  title: 'The Midnight Bell Melody',
                  instructions: 'Phase 2: Repeat the glowing 5-bell Christmas melody to shatter the Frost Whisper Spell!',
                  showHint: false
                });
                setStatus(`Notes: 0 / ${melody.length}`);
                playBellDemo();
              }, 1100));
            }
            return;
          }
        }
      } else if (phase === 2 && !playingDemo) {
        for (let i = 0; i < 5; i++) {
          const bp = getBellPos(i);
          if (Math.hypot(pos.x - bp.x, pos.y - bp.y) <= 40) {
            litBell = i;
            AudioEngine.playBell(BELL_FREQS[i], 0.6);
            timers.push(setTimeout(() => { if (litBell === i) litBell = -1; }, 280));
            if (i === melody[playerIdx]) {
              playerIdx++;
              setStatus(`Notes: ${playerIdx} / ${melody.length}`);
              if (playerIdx >= melody.length) {
                won = true;
                setNote('🌟 The Grand Christmas Star is restored! Christmas is saved!');
                onComplete(600);
              }
            } else {
              AudioEngine.playError();
              setNote('Oops! Listen closely and try again…');
              timers.push(setTimeout(playBellDemo, 650));
            }
            return;
          }
        }
      }
    };
    canvas.addEventListener('pointerdown', onTap);

    actionsRef.current = {
      reset() {
        won = false;
        if (phase === 1) {
          prisms.forEach((p, i) => { p.step = 1 + (i % 3); });
          setStatus('Prisms Aligned: 0 / 4');
        } else {
          playBellDemo();
        }
      },
      hint: null
    };

    function render() {
      time += 0.016;
      const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 340);
      bg.addColorStop(0, '#1e3875');
      bg.addColorStop(1, '#060e24');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(246, 201, 99, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, 130, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.stroke();

      if (phase === 1) {
        for (const p of prisms) {
          const ang = p.baseInward + p.step * (Math.PI / 2);
          ctx.save();
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.step === 0 ? 7 : 3;
          ctx.globalAlpha = p.step === 0 ? 0.92 : 0.48;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(ang) * 180, p.y + Math.sin(ang) * 180); ctx.stroke();
          ctx.restore();

          Art.drawGlow(ctx, 'gold', p.x, p.y, p.step === 0 ? 48 : 30, p.step === 0 ? 0.6 : 0.25);
          ctx.fillStyle = '#142a56';
          ctx.beginPath(); ctx.arc(p.x, p.y, 32, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = p.step === 0 ? '#fff4b8' : p.color;
          ctx.lineWidth = p.step === 0 ? 4 : 2.5;
          ctx.stroke();

          ctx.fillStyle = p.color;
          ctx.font = 'bold 12px Quicksand, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.label, p.x, p.y + 4);
        }
        const aligned = prisms.filter((q) => q.step === 0).length;
        Art.drawGlow(ctx, 'gold', cx, cy, 42 + aligned * 16, 0.35 + aligned * 0.14);
        ctx.fillStyle = aligned === 4 ? '#fff6bf' : '#7f93b5';
        Art.drawStarPath(ctx, cx, cy, 28 + aligned * 3, 12, 8);
        ctx.fill();
      } else {
        Art.drawGlow(ctx, 'gold', cx, cy - 82, 95, 0.65 + Math.sin(time * 3) * 0.1);
        ctx.fillStyle = '#fff5b8';
        Art.drawStarPath(ctx, cx, cy - 82, 34, 14, 8);
        ctx.fill();

        for (let i = 0; i < 5; i++) {
          const bp = getBellPos(i);
          const lit = litBell === i;
          if (lit) Art.drawGlow(ctx, 'gold', bp.x, bp.y, 58, 0.9);
          ctx.save();
          ctx.translate(bp.x, bp.y);
          ctx.scale(lit ? 1.15 : 1, lit ? 1.15 : 1);
          ctx.fillStyle = lit ? '#fff8d4' : BELL_COLS[i];
          ctx.beginPath(); ctx.moveTo(0, -24); ctx.quadraticCurveTo(22, -16, 22, 16); ctx.lineTo(-22, 16); ctx.quadraticCurveTo(-22, -16, 0, -24); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = lit ? 3 : 1.5;
          ctx.stroke();
          ctx.fillStyle = '#3d2200';
          ctx.font = 'bold 14px Quicksand, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(i + 1), 0, 6);
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(render);
    }

    setStatus('Prisms Aligned: 0 / 4');
    setNote('Click each prism ring to turn its light beam toward the center Star!');
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      canvas.removeEventListener('pointerdown', onTap);
    };
  }, [setMeta, setStatus, setNote, actionsRef, onComplete, Art, AudioEngine]);

  return <canvas ref={canvasRef} width={560} height={380} />;
}
