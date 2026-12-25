import React from 'react';
import { Engine } from '../game/engine.js';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function PauseModal() {
  const { paused, setPaused, togglePause, setShowHelp, setShowSettings, enterRealm, showScreen } = useGame();
  if (!paused) return null;

  return (
    <div className="overlay-modal" role="dialog" aria-modal="true" aria-label="Game Paused">
      <div className="modal-card storybook-frame compact-card">
        <div className="modal-ornament">❄</div>
        <h2 className="modal-title">Paused</h2>
        <p className="modal-subtitle">The snow gently waits for your return.</p>
        <div className="modal-btn-stack">
          <button className="btn btn-primary btn-block" type="button" onClick={togglePause}>
            ✦ Resume Adventure
          </button>
          <button
            className="btn btn-gold btn-block"
            type="button"
            onClick={() => { AudioEngine.playClick(); setShowHelp(true); }}
          >
            How to Play
          </button>
          <button
            className="btn btn-glass btn-block"
            type="button"
            onClick={() => { AudioEngine.playClick(); setShowSettings(true); }}
          >
            Settings
          </button>
          <button
            className="btn btn-glass btn-block"
            type="button"
            onClick={() => { setPaused(false); enterRealm(Engine.levelIdx); }}
          >
            Restart Realm
          </button>
          <button
            className="btn btn-emerald btn-block"
            type="button"
            onClick={() => { AudioEngine.playClick(); setPaused(false); showScreen('map'); }}
          >
            World Map
          </button>
          <button
            className="btn btn-glass btn-block"
            type="button"
            onClick={() => { AudioEngine.playClick(); setPaused(false); showScreen('menu'); }}
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
