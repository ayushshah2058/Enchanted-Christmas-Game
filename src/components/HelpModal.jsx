import React from 'react';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function HelpModal() {
  const { showHelp, setShowHelp } = useGame();
  if (!showHelp) return null;
  const close = () => { AudioEngine.playClick(); setShowHelp(false); };

  return (
    <div className="overlay-modal" role="dialog" aria-modal="true" aria-label="How to Play">
      <div className="modal-card storybook-frame help-card">
        <div className="modal-header-row">
          <h2 className="modal-title">How to Play</h2>
          <button className="icon-close" type="button" aria-label="Close Instructions" onClick={close}>✕</button>
        </div>
        <div className="help-grid">
          <div className="help-item">
            <span className="help-icon">🧭</span>
            <div>
              <strong>Explore the Realm</strong>
              <p>Use <kbd>WASD</kbd> or <kbd>Arrow Keys</kbd> (or click/tap anywhere, or use the touch joystick) to guide Noelle across the snow.</p>
            </div>
          </div>
          <div className="help-item">
            <span className="help-icon">🏮</span>
            <div>
              <strong>Awaken Magic</strong>
              <p>Walk near dormant lanterns, runestones, braziers, or friends and press <kbd>E</kbd>/<kbd>Space</kbd> (or tap the glowing button).</p>
            </div>
          </div>
          <div className="help-item">
            <span className="help-icon">🎁</span>
            <div>
              <strong>Collect Gifts & Stars</strong>
              <p>Pick up lost presents by walking over them. Look behind trees and solve puzzles to claim all <strong>3 Stars</strong> in every realm.</p>
            </div>
          </div>
          <div className="help-item">
            <span className="help-icon">❄</span>
            <div>
              <strong>Brisk Dash & Ice Glide</strong>
              <p>Hold <kbd>Shift</kbd> to dash swiftly through snow. On Mirror Ice Lake, steer gently to push enchanted snowballs into sockets!</p>
            </div>
          </div>
          <div className="help-item">
            <span className="help-icon">🎄</span>
            <div>
              <strong>Festive Mini-Games</strong>
              <p>Complete Ornament Match, Snowball Challenge, Gingerbread Pipes, and the Starlight Spire Finale to break the spell.</p>
            </div>
          </div>
          <div className="help-item">
            <span className="help-icon">💾</span>
            <div>
              <strong>Auto-Save</strong>
              <p>Your progress, stars, gifts, achievements, and audio preferences are automatically saved in your browser.</p>
            </div>
          </div>
        </div>
        <button className="btn btn-primary btn-block" type="button" onClick={close}>
          ✦ Got It — Let’s Begin!
        </button>
      </div>
    </div>
  );
}
