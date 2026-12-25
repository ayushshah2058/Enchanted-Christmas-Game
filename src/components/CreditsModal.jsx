import React from 'react';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function CreditsModal() {
  const { showCredits, setShowCredits } = useGame();
  if (!showCredits) return null;
  const close = () => { AudioEngine.playClick(); setShowCredits(false); };

  return (
    <div className="overlay-modal" role="dialog" aria-modal="true" aria-label="Credits">
      <div className="modal-card storybook-frame compact-card credits-card">
        <div className="modal-header-row">
          <h2 className="modal-title">Credits</h2>
          <button className="icon-close" type="button" aria-label="Close Credits" onClick={close}>✕</button>
        </div>
        <div className="credits-body">
          <div className="credits-star">✦</div>
          <p className="credits-lead"><strong>The Enchanted Christmas</strong><br />A Fairy Tale Adventure</p>
          <div className="credits-row"><span>Stack</span><strong>React 19 + Vite + HTML5 Canvas</strong></div>
          <div className="credits-row"><span>2D Storybook Art & Lighting</span><strong>Procedural Canvas 2D</strong></div>
          <div className="credits-row"><span>Original Music Box & SFX</span><strong>Web Audio Synthesizer</strong></div>
          <div className="credits-row"><span>Dedicated To</span><strong>Everyone who believes in Christmas magic</strong></div>
          <p className="credits-wish">May your holidays glow warm with wonder, kindness, and starlight.</p>
        </div>
        <button className="btn btn-primary btn-block" type="button" onClick={close}>Back</button>
      </div>
    </div>
  );
}
