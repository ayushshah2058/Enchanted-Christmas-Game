import React, { useEffect, useRef, useState } from 'react';
import { Art } from '../game/art.js';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function WorldMap() {
  const {
    save,
    totals,
    levels,
    showScreen,
    enterRealm,
    getRealmProgress,
    setShowAchievements,
    setShowSettings,
    showToast
  } = useGame();

  const [selectedIdx, setSelectedIdx] = useState(() =>
    Math.min(save.currentRealm || 0, (save.unlockedRealms || 1) - 1)
  );
  const [cardOpen, setCardOpen] = useState(true);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext('2d');
    let time = 0;
    let raf = 0;

    const tick = () => {
      const rect = stage.getBoundingClientRect();
      const nw = Math.max(320, Math.floor(rect.width));
      const nh = Math.max(240, Math.floor(rect.height));
      if (canvas.width !== nw || canvas.height !== nh) {
        canvas.width = nw;
        canvas.height = nh;
      }
      const w = canvas.width;
      const h = canvas.height;
      time += 0.016;

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#091b3d');
      bg.addColorStop(0.42, '#1d4475');
      bg.addColorStop(0.75, '#6d99c2');
      bg.addColorStop(1, '#cfe3f5');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      Art.drawAurora(ctx, w, h * 0.65, time, 0.72);

      ctx.fillStyle = '#294d80';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.48);
      ctx.lineTo(w * 0.18, h * 0.34);
      ctx.lineTo(w * 0.38, h * 0.46);
      ctx.lineTo(w * 0.56, h * 0.32);
      ctx.lineTo(w * 0.78, h * 0.41);
      ctx.lineTo(w, h * 0.25);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#d7e7f7';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.66);
      ctx.bezierCurveTo(w * 0.28, h * 0.48, w * 0.64, h * 0.74, w, h * 0.48);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#6ec3e8';
      ctx.beginPath();
      ctx.ellipse(w * 0.75, h * 0.48, w * 0.09, h * 0.06, -0.15, 0, Math.PI * 2);
      ctx.fill();

      Art.drawCastleSilhouette(ctx, w * 0.84, h * 0.26, 0.45, time);
      Art.drawPineTree(ctx, w * 0.3, h * 0.55, 0.6, 1, time, true);
      Art.drawPineTree(ctx, w * 0.4, h * 0.53, 0.55, 1, time, true);
      Art.drawCottage(ctx, w * 0.12, h * 0.78, 0.42, 1, time);
      Art.drawGingerbreadHouse(ctx, w * 0.61, h * 0.74, 0.4, 1, time);

      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < levels.length - 1; i++) {
        const a = levels[i].mapPos;
        const b = levels[i + 1].mapPos;
        const ax = (a.x / 100) * w;
        const ay = (a.y / 100) * h;
        const bx = (b.x / 100) * w;
        const by = (b.y / 100) * h;
        const unlocked = i + 1 < (save.unlockedRealms || 1);
        ctx.strokeStyle = unlocked ? '#ffe596' : 'rgba(180, 200, 230, 0.38)';
        ctx.lineWidth = unlocked ? 4.5 : 3;
        ctx.setLineDash([10, 12]);
        ctx.lineDashOffset = unlocked ? -time * 18 : 0;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - 24, bx, by);
        ctx.stroke();
      }
      ctx.restore();

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [levels, save.unlockedRealms]);

  const selectedLevel = levels[selectedIdx];
  const selectedProg = getRealmProgress(selectedIdx);

  return (
    <section className="screen screen-map active" aria-label="Enchanted Kingdom World Map">
      <header className="map-header">
        <button
          className="btn btn-glass btn-sm"
          type="button"
          onClick={() => { AudioEngine.playClick(); showScreen('menu'); }}
        >
          ◂ Menu
        </button>
        <div className="map-title-group">
          <h2 className="map-title">The Enchanted Kingdom</h2>
          <p className="map-subtitle">Choose a realm to restore before the Midnight Bell</p>
        </div>
        <div className="map-stats">
          <div className="stat-pill" title="Collected Stars">
            <span className="stat-icon star-color">★</span>
            <span>{totals.stars} / {totals.totalPossibleStars}</span>
          </div>
          <div className="stat-pill" title="Recovered Gifts">
            <span className="stat-icon">🎁</span>
            <span>{totals.gifts} / {totals.totalPossibleGifts}</span>
          </div>
          <button
            className="btn btn-gold btn-sm"
            type="button"
            onClick={() => { AudioEngine.playClick(); setShowAchievements(true); }}
          >
            Trophies
          </button>
          <button
            className="icon-chip"
            type="button"
            title="Settings"
            aria-label="Settings"
            onClick={() => { AudioEngine.playClick(); setShowSettings(true); }}
          >
            ⚙
          </button>
        </div>
      </header>

      <div className="map-stage" ref={stageRef}>
        <canvas ref={canvasRef} id="map-canvas" aria-label="Interactive kingdom map" />
        <div className="map-nodes-layer">
          {levels.map((lvl, idx) => {
            const prog = getRealmProgress(idx);
            const unlocked = idx < (save.unlockedRealms || 1);
            const starsStr = '★'.repeat(prog.stars || 0) + '☆'.repeat(3 - (prog.stars || 0));
            return (
              <button
                key={lvl.id}
                type="button"
                className={`map-node ${prog.completed ? 'completed' : unlocked ? 'unlocked' : 'locked'}${selectedIdx === idx ? ' selected' : ''}`}
                style={{ left: `${lvl.mapPos.x}%`, top: `${lvl.mapPos.y}%` }}
                onClick={() => {
                  AudioEngine.unlock();
                  if (!unlocked) {
                    AudioEngine.playError();
                    showToast('Complete the previous realm to unlock!');
                    return;
                  }
                  AudioEngine.playClick();
                  setSelectedIdx(idx);
                  setCardOpen(true);
                }}
              >
                <div className="map-node-orb">{unlocked ? lvl.icon : '🔒'}</div>
                <span className="map-node-label">{lvl.name}</span>
                <span className="map-node-stars">{unlocked ? starsStr : 'Locked'}</span>
              </button>
            );
          })}
        </div>

        {cardOpen && selectedLevel && (
          <aside className="map-realm-card storybook-frame" aria-live="polite">
            <div className="realm-card-header">
              <span className="realm-badge">{selectedLevel.badge}</span>
              <button
                className="icon-close"
                type="button"
                aria-label="Close realm card"
                onClick={() => { AudioEngine.playClick(); setCardOpen(false); }}
              >
                ✕
              </button>
            </div>
            <h3 className="realm-card-title">{selectedLevel.name}</h3>
            <p className="realm-card-desc">{selectedLevel.desc}</p>
            <div className="realm-card-meta">
              <div className="realm-meta-item">
                <span className="meta-label">Stars</span>
                <span className="meta-value">
                  {'★'.repeat(selectedProg.stars || 0) + '☆'.repeat(3 - (selectedProg.stars || 0))}
                </span>
              </div>
              <div className="realm-meta-item">
                <span className="meta-label">Gifts</span>
                <span className="meta-value">{selectedProg.gifts || 0} / {selectedLevel.gifts.length}</span>
              </div>
              <div className="realm-meta-item">
                <span className="meta-label">Challenge</span>
                <span className="meta-value">{selectedLevel.miniGameLabel}</span>
              </div>
            </div>
            <button
              className="btn btn-primary btn-block"
              type="button"
              onClick={() => enterRealm(selectedIdx)}
            >
              {selectedProg.completed ? '✦ Replay Realm' : '✦ Enter Realm'}
            </button>
          </aside>
        )}
      </div>
    </section>
  );
}
