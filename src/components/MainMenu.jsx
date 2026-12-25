import React from 'react';
import { useGame } from '../context/GameContext.jsx';
import { AudioEngine } from '../game/audio.js';

export function MainMenu() {
  const {
    save,
    totals,
    levels,
    showScreen,
    setShowAchievements,
    setShowSettings,
    setShowCredits,
    toggleMusic,
    toggleSfx
  } = useGame();

  const hasProgress = save.hasStarted || totals.gifts > 0 || totals.stars > 0;
  const currentLvl = levels[save.currentRealm] || levels[0];

  const onPlay = () => {
    AudioEngine.unlock();
    AudioEngine.playClick();
    showScreen(save.storySeen ? 'map' : 'story');
  };

  const onContinue = () => {
    AudioEngine.unlock();
    AudioEngine.playClick();
    showScreen('map');
  };

  return (
    <section className="screen screen-menu active" aria-label="Main Menu">
      <div className="menu-overlay">
        <div className="menu-brand">
          <div className="brand-ornament" aria-hidden="true">
            <span className="orn-line" />
            <span className="orn-star">✦</span>
            <span className="orn-line" />
          </div>
          <h1 className="game-title">
            The Enchanted<br /><span>Christmas</span>
          </h1>
          <p className="game-tagline">A Fairy Tale Adventure</p>
        </div>

        <nav className="menu-actions" aria-label="Main Menu Navigation">
          <button className="btn btn-primary btn-lg" type="button" onClick={onPlay}>
            <span className="btn-icon" aria-hidden="true">✦</span>
            <span>Play New Adventure</span>
          </button>

          {hasProgress && (
            <button className="btn btn-emerald btn-lg" type="button" onClick={onContinue}>
              <span className="btn-icon" aria-hidden="true">➤</span>
              <span>Continue ({currentLvl.name})</span>
            </button>
          )}

          <div className="menu-secondary-row">
            <button
              className="btn btn-gold"
              type="button"
              onClick={() => { AudioEngine.playClick(); setShowAchievements(true); }}
            >
              <span className="btn-icon" aria-hidden="true">★</span>
              <span>Achievements</span>
            </button>
            <button
              className="btn btn-glass"
              type="button"
              onClick={() => { AudioEngine.playClick(); setShowSettings(true); }}
            >
              <span className="btn-icon" aria-hidden="true">⚙</span>
              <span>Settings</span>
            </button>
            <button
              className="btn btn-glass"
              type="button"
              onClick={() => { AudioEngine.playClick(); setShowCredits(true); }}
            >
              <span className="btn-icon" aria-hidden="true">❦</span>
              <span>Credits</span>
            </button>
          </div>
        </nav>

        {hasProgress && (
          <div className="menu-progress-pill">
            <span>★ <strong>{totals.stars}</strong>/{totals.totalPossibleStars}</span>
            <span className="pill-sep">•</span>
            <span>🎁 <strong>{totals.gifts}</strong>/{totals.totalPossibleGifts}</span>
            <span className="pill-sep">•</span>
            <span>🏆 <strong>{totals.achievements}</strong>/{totals.totalAchievements}</span>
          </div>
        )}
      </div>

      <div className="menu-sound-quick">
        <button
          className={`icon-chip${save.settings.musicEnabled ? '' : ' muted'}`}
          type="button"
          title="Toggle Music"
          aria-label="Toggle Music"
          onClick={toggleMusic}
        >
          ♪
        </button>
        <button
          className={`icon-chip${save.settings.sfxEnabled ? '' : ' muted'}`}
          type="button"
          title="Toggle Sound Effects"
          aria-label="Toggle Sound Effects"
          onClick={toggleSfx}
        >
          🔔
        </button>
      </div>
    </section>
  );
}
