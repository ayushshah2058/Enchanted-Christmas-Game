import React, { useEffect, useState } from 'react';
import { Engine } from '../game/engine.js';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function LevelCompleteModal() {
  const { levelCompleteData, setLevelCompleteData, showScreen, enterRealm } = useGame();
  const [litCount, setLitCount] = useState(0);

  useEffect(() => {
    if (!levelCompleteData) return;
    setLitCount(0);
    const timers = [];
    for (let i = 0; i < levelCompleteData.stars; i++) {
      timers.push(setTimeout(() => setLitCount(i + 1), 180 + i * 240));
    }
    return () => timers.forEach(clearTimeout);
  }, [levelCompleteData]);

  if (!levelCompleteData) return null;
  const r = levelCompleteData;

  return (
    <div className="overlay-modal" role="dialog" aria-modal="true">
      <div className="modal-card storybook-frame complete-card">
        <div className="complete-ribbon">Realm Awakened!</div>
        <h2 className="modal-title">{r.level.name}</h2>
        <p className="modal-subtitle">{r.level.completionSubtitle}</p>

        <div className="complete-stars-row" aria-label="Earned stars">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`reward-star${i < litCount ? ' earned' : ''}`}>★</span>
          ))}
        </div>

        <div className="complete-stats-grid">
          <div className="complete-stat">
            <span className="cs-label">Gifts Found</span>
            <strong>{r.gifts} / {r.giftsTotal}</strong>
          </div>
          <div className="complete-stat">
            <span className="cs-label">Realm Score</span>
            <strong>{r.score.toLocaleString()}</strong>
          </div>
          <div className="complete-stat">
            <span className="cs-label">Time Bonus</span>
            <strong>+{r.timeBonus}</strong>
          </div>
        </div>

        {r.achievements.length > 0 && (
          <div className="complete-achievements">
            <span className="ach-banner-title">🏆 New Achievements Unlocked</span>
            <div className="complete-ach-list">
              {r.achievements.map((a) => (
                <span key={a.id} className="ach-chip">{a.icon} {a.title}</span>
              ))}
            </div>
          </div>
        )}

        <div className="modal-btn-row">
          <button
            className="btn btn-glass"
            type="button"
            onClick={() => { AudioEngine.playClick(); setLevelCompleteData(null); showScreen('map'); }}
          >
            World Map
          </button>
          <button
            className="btn btn-gold"
            type="button"
            onClick={() => { setLevelCompleteData(null); enterRealm(Engine.levelIdx); }}
          >
            Replay
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => { setLevelCompleteData(null); enterRealm(Math.min(4, Engine.levelIdx + 1)); }}
          >
            Next Realm ▸
          </button>
        </div>
      </div>
    </div>
  );
}
