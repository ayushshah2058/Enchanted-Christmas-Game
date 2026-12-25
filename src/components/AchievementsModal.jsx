import React from 'react';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function AchievementsModal() {
  const { showAchievements, setShowAchievements, achievementsList, save } = useGame();
  if (!showAchievements) return null;
  const unlocked = save.achievements || [];

  return (
    <div className="overlay-modal" role="dialog" aria-modal="true" aria-label="Royal Achievements">
      <div className="modal-card storybook-frame ach-card">
        <div className="modal-header-row">
          <div>
            <h2 className="modal-title">Royal Achievements</h2>
            <p className="modal-subtitle">{unlocked.length} of {achievementsList.length} unlocked</p>
          </div>
          <button
            className="icon-close"
            type="button"
            aria-label="Close Achievements"
            onClick={() => { AudioEngine.playClick(); setShowAchievements(false); }}
          >
            ✕
          </button>
        </div>
        <div className="ach-grid">
          {achievementsList.map((a) => {
            const isOn = unlocked.includes(a.id);
            return (
              <div key={a.id} className={`ach-card-item${isOn ? ' unlocked' : ''}`}>
                <div className="ach-icon">{a.icon}</div>
                <div className="ach-info">
                  <strong>{a.title}</strong>
                  <p>{a.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
