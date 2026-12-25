import React from 'react';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function SettingsModal() {
  const {
    showSettings,
    setShowSettings,
    setShowHelp,
    save,
    toggleMusic,
    toggleSfx,
    toggleReducedMotion,
    setMusicVolume,
    setSfxVolume,
    resetAllProgress
  } = useGame();

  if (!showSettings) return null;
  const s = save.settings;
  const close = () => { AudioEngine.playClick(); setShowSettings(false); };

  return (
    <div className="overlay-modal" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="modal-card storybook-frame compact-card">
        <div className="modal-header-row">
          <h2 className="modal-title">Settings</h2>
          <button className="icon-close" type="button" aria-label="Close Settings" onClick={close}>✕</button>
        </div>

        <div className="settings-list">
          <div className="setting-row">
            <div>
              <strong className="setting-name">Background Music</strong>
              <span className="setting-desc">Soft Christmas music box & celesta</span>
            </div>
            <button
              className={`toggle-switch${s.musicEnabled ? ' on' : ''}`}
              type="button"
              role="switch"
              aria-checked={s.musicEnabled}
              onClick={toggleMusic}
            >
              <span className="toggle-knob" />
            </button>
          </div>

          <div className="setting-slider-row">
            <label htmlFor="slider-music-vol">Music Volume</label>
            <input
              id="slider-music-vol"
              type="range"
              min="0"
              max="100"
              value={Math.round(s.musicVolume * 100)}
              onChange={(e) => setMusicVolume(Number(e.target.value) / 100)}
            />
            <span>{Math.round(s.musicVolume * 100)}%</span>
          </div>

          <div className="setting-row">
            <div>
              <strong className="setting-name">Sound Effects</strong>
              <span className="setting-desc">Bells, snow footsteps, sparkles & winter wind</span>
            </div>
            <button
              className={`toggle-switch${s.sfxEnabled ? ' on' : ''}`}
              type="button"
              role="switch"
              aria-checked={s.sfxEnabled}
              onClick={toggleSfx}
            >
              <span className="toggle-knob" />
            </button>
          </div>

          <div className="setting-slider-row">
            <label htmlFor="slider-sfx-vol">SFX Volume</label>
            <input
              id="slider-sfx-vol"
              type="range"
              min="0"
              max="100"
              value={Math.round(s.sfxVolume * 100)}
              onChange={(e) => setSfxVolume(Number(e.target.value) / 100)}
            />
            <span>{Math.round(s.sfxVolume * 100)}%</span>
          </div>

          <div className="setting-row">
            <div>
              <strong className="setting-name">Reduced Motion</strong>
              <span className="setting-desc">Gentle snow & calmer camera transitions</span>
            </div>
            <button
              className={`toggle-switch${s.reducedMotion ? ' on' : ''}`}
              type="button"
              role="switch"
              aria-checked={s.reducedMotion}
              onClick={toggleReducedMotion}
            >
              <span className="toggle-knob" />
            </button>
          </div>
        </div>

        <div className="modal-btn-stack settings-footer-btns">
          <button
            className="btn btn-gold btn-block"
            type="button"
            onClick={() => { AudioEngine.playClick(); setShowHelp(true); }}
          >
            View Instructions
          </button>
          <button
            className="btn btn-danger btn-block"
            type="button"
            onClick={() => {
              if (window.confirm('Reset all stars, gifts, achievements, and unlocked realms?')) {
                resetAllProgress();
              }
            }}
          >
            Reset All Progress
          </button>
          <button className="btn btn-primary btn-block" type="button" onClick={close}>Done</button>
        </div>
      </div>
    </div>
  );
}
