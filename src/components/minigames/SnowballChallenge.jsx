import React, { useEffect, useRef } from 'react';

function getCanvasPos(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

export function SnowballChallenge({ levelNum = 1, setMeta, setStatus, setNote, actionsRef, onComplete, Art, AudioEngine }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const isHard = levelNum === 2;
    const GOAL = isHard ? 260 : 180;
    const DURATION = 45;

    setMeta({
      kicker: isHard ? 'Mirror Ice Lake' : 'Whispering Pine Forest',
      title: isHard ? 'Snowball Challenge II' : 'Snowball Challenge I',
      instructions: isHard
        ? 'Aim slightly against the lake wind! Hit wreaths (+20), frost-sprites (+30), and golden bells (+50). Reach 260 pts!'
        : 'Click or tap anywhere to toss a snowball at moving wreaths (+20), frost-sprites (+30), and golden bells (+50). Reach 180 pts!',
      showHint: false
    });

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    let score = 0;
    let timeLeft = DURATION;
    let wind = isHard ? (Math.random() < 0.5 ? -36 : 36) : 0;
    let targets = [];
    let snowballs = [];
    let bursts = [];
    let streak = 0;
    let won = false;
    let ended = false;
    let lastTs = performance.now();
    let raf = 0;
    let spawnTimer = 0;
    let time = 0;

    function spawnTarget() {
      const roll = Math.random();
      const kind = roll < 0.2 ? 'bell' : roll < 0.55 ? 'sprite' : 'wreath';
      const dir = Math.random() < 0.5 ? 1 : -1;
      const laneY = 82 + Math.random() * 145;
      const speed = (isHard ? 95 : 68) + Math.random() * 48 + (kind === 'bell' ? 32 : 0);
      targets.push({
        kind,
        x: dir === 1 ? -40 : canvas.width + 40,
        y: laneY,
        vx: dir * speed,
        r: kind === 'bell' ? 20 : kind === 'sprite' ? 23 : 27,
        pts: kind === 'bell' ? 50 : kind === 'sprite' ? 30 : 20,
        bobOff: Math.random() * Math.PI * 2,
        hit: false
      });
    }

    function updateHud() {
      const windTxt = isHard ? `  •  Wind: ${wind > 0 ? '→' : '←'}` : '';
      setStatus(`Score: ${score}/${GOAL}  •  ${Math.ceil(timeLeft)}s${windTxt}`);
      if (!won && !ended) setNote(streak >= 2 ? `🔥 Combo x${streak}!` : 'Click targets as they glide past!');
    }

    function addBurst(x, y, col, text) {
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * 120;
        bursts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 25, life: 0.55, col, r: 3 + Math.random() * 3 });
      }
      if (text) bursts.push({ x, y: y - 16, vx: 0, vy: -45, life: 0.85, col: '#ffe88a', text });
    }

    function reset() {
      score = 0; timeLeft = DURATION; streak = 0; won = false; ended = false;
      targets = []; snowballs = []; bursts = [];
      wind = isHard ? (Math.random() < 0.5 ? -36 : 36) : 0;
      for (let i = 0; i < 4; i++) {
        spawnTarget();
        targets[i].x = 110 + i * 120;
      }
      lastTs = performance.now();
      updateHud();
    }

    const onThrow = (e) => {
      if (ended || won) return;
      const pos = getCanvasPos(canvas, e);
      AudioEngine.playSnowballThrow();
      snowballs.push({
        x: canvas.width / 2, y: canvas.height - 16,
        sx: canvas.width / 2, sy: canvas.height - 16,
        tx: pos.x, ty: pos.y, t: 0, dur: 0.28
      });
    };
    canvas.addEventListener('pointerdown', onThrow);

    actionsRef.current = { reset, hint: null };

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      time += dt;

      if (!ended && !won) {
        timeLeft -= dt;
        if (isHard && Math.random() < dt * 0.14) wind = -wind;
        spawnTimer -= dt;
        if (spawnTimer <= 0 && targets.length < 6) {
          spawnTarget();
          spawnTimer = isHard ? 0.95 : 1.15;
        }
        if (timeLeft <= 0) {
          timeLeft = 0;
          if (score >= GOAL) {
            won = true;
            setNote('🏆 Sharp shooting! Bells recovered!');
            onComplete(280 + (isHard ? 100 : 0));
          } else {
            ended = true;
            AudioEngine.playError();
            setNote(`Almost! You scored ${score}/${GOAL}. Hit Restart Puzzle to try again!`);
          }
        }
        updateHud();
      }

      const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
      sky.addColorStop(0, '#091b3d');
      sky.addColorStop(0.58, '#1f4478');
      sky.addColorStop(1, '#dcebf7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      Art.drawAurora(ctx, canvas.width, canvas.height, time, 0.7);

      ctx.fillStyle = '#c8def2';
      ctx.beginPath(); ctx.moveTo(0, 240); ctx.quadraticCurveTo(300, 210, 600, 245); ctx.lineTo(600, 360); ctx.lineTo(0, 360); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#edf5fc';
      ctx.beginPath(); ctx.moveTo(0, 285); ctx.quadraticCurveTo(300, 265, 600, 290); ctx.lineTo(600, 360); ctx.lineTo(0, 360); ctx.closePath(); ctx.fill();

      for (let i = targets.length - 1; i >= 0; i--) {
        const tg = targets[i];
        tg.x += tg.vx * dt;
        const drawY = tg.y + Math.sin(time * 3 + tg.bobOff) * (tg.kind === 'sprite' ? 14 : 5);
        tg.drawY = drawY;
        if (tg.x < -70 || tg.x > canvas.width + 70 || tg.hit) {
          targets.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(tg.x, drawY);
        if (tg.kind === 'wreath') {
          ctx.strokeStyle = '#1f8a58'; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.arc(0, 0, tg.r - 4, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#e03e52';
          ctx.beginPath(); ctx.arc(0, -tg.r + 3, 6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffe59c';
          ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        } else if (tg.kind === 'sprite') {
          Art.drawGlow(ctx, 'ice', 0, 0, 34, 0.65);
          ctx.fillStyle = '#b8efff';
          ctx.beginPath(); ctx.arc(0, 0, tg.r - 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#1e355a';
          ctx.beginPath(); ctx.arc(-5, -2, 2.5, 0, Math.PI * 2); ctx.arc(5, -2, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(0, 5, 4, 0, Math.PI); ctx.fill();
        } else {
          Art.drawGlow(ctx, 'gold', 0, 0, 38, 0.8);
          ctx.fillStyle = '#ffe066';
          ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(15, -10, 15, 11); ctx.lineTo(-15, 11); ctx.quadraticCurveTo(-15, -10, 0, -16); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#b87612';
          ctx.beginPath(); ctx.arc(0, 14, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      for (let i = snowballs.length - 1; i >= 0; i--) {
        const sb = snowballs[i];
        sb.t += dt;
        const p = Math.min(1, sb.t / sb.dur);
        const arc = Math.sin(p * Math.PI) * 58;
        sb.x = sb.sx + (sb.tx - sb.sx) * p + wind * p * p;
        sb.y = sb.sy + (sb.ty - sb.sy) * p - arc;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(sb.x, sb.y, 16 * (1 - p * 0.45), 0, Math.PI * 2); ctx.fill();
        if (p >= 1) {
          let hitAny = false;
          for (const tg of targets) {
            if (!tg.hit && Math.hypot(sb.x - tg.x, sb.y - (tg.drawY || tg.y)) <= tg.r + 16) {
              tg.hit = true;
              hitAny = true;
              streak++;
              const bonus = streak >= 3 ? 10 : 0;
              score += tg.pts + bonus;
              AudioEngine.playSnowballHit(tg.kind === 'bell' || bonus > 0);
              addBurst(tg.x, tg.drawY || tg.y, tg.kind === 'bell' ? '#ffe07d' : '#d8f4ff', `+${tg.pts + bonus}`);
              if (!won && score >= GOAL) {
                won = true;
                setNote('🏆 Sharp shooting! Bells recovered!');
                onComplete(300 + Math.round(timeLeft) * 5);
              }
              break;
            }
          }
          if (!hitAny) {
            streak = 0;
            addBurst(sb.x, sb.y, '#e8f5ff');
          }
          snowballs.splice(i, 1);
        }
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (b.life <= 0) { bursts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, b.life * 1.4);
        if (b.text) {
          ctx.font = 'bold 18px Quicksand, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = b.col;
          ctx.fillText(b.text, b.x, b.y);
        } else {
          ctx.fillStyle = b.col;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(canvas.width / 2 - 14, canvas.height - 10, 12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(canvas.width / 2 + 14, canvas.height - 10, 12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(canvas.width / 2, canvas.height - 20, 13, 0, Math.PI * 2); ctx.fill();

      raf = requestAnimationFrame(frame);
    }

    reset();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onThrow);
    };
  }, [levelNum, setMeta, setStatus, setNote, actionsRef, onComplete, Art, AudioEngine]);

  return <canvas ref={canvasRef} width={600} height={360} />;
}
