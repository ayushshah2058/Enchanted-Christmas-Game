import React from 'react';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function FinaleModal() {
  const { showFinale, setShowFinale, totals, save, showScreen, setShowCredits } = useGame();
  if (!showFinale) return null;

  return (
    <div className="overlay-modal" role="dialog" aria-modal="true" aria-label="Grand Finale">
      <div className="modal-card storybook-frame finale-card">
        <div className="finale-star">✦</div>
        <div className="complete-ribbon">Christmas Magic Restored!</div>
        <h2 className="modal-title">Happily Ever After</h2>
        <p className="finale-story">
          Before the final chime of midnight, the Grand Christmas Star blazes across Starlight Castle.
          From Mistletoe Village to Mirror Ice Lake, every tree shimmers, every gift shines beneath the hearth,
          and Santa’s sleigh lifts softly into the aurora sky—carrying your magic to children everywhere.
        </p>
        <div className="complete-stats-grid">
          <div className="complete-stat">
            <span className="cs-label">Total Stars</span>
            <strong>{totals.stars} / {totals.totalPossibleStars}</strong>
          </div>
          <div className="complete-stat">
            <span className="cs-label">Total Gifts</span>
            <strong>{totals.gifts} / {totals.totalPossibleGifts}</strong>
          </div>
          <div className="complete-stat">
            <span className="cs-label">Total Score</span>
            <strong>{(save.totalScore || 0).toLocaleString()}</strong>
          </div>
        </div>
        <div className="modal-btn-row">
          <button
            className="btn btn-emerald"
            type="button"
            onClick={() => { AudioEngine.playClick(); setShowFinale(false); showScreen('map'); }}
          >
            Explore Realms
          </button>
          <button
            className="btn btn-gold"
            type="button"
            onClick={() => { AudioEngine.playClick(); setShowCredits(true); }}
          >
            Credits
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => { AudioEngine.playClick(); setShowFinale(false); showScreen('menu'); }}
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
