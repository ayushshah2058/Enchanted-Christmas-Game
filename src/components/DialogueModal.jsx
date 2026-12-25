import React, { useEffect, useState } from 'react';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function DialogueModal() {
  const { dialogueNpc, setDialogueNpc, setActiveMiniGame } = useGame();
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    setLineIdx(0);
  }, [dialogueNpc]);

  if (!dialogueNpc) return null;
  const lines = dialogueNpc.lines || [];

  const handleNext = () => {
    AudioEngine.playClick();
    if (lineIdx >= lines.length - 1) setDialogueNpc(null);
    else setLineIdx((i) => i + 1);
  };

  return (
    <div className="overlay-modal overlay-bottom" role="dialog" aria-modal="true">
      <div className="dialogue-box storybook-frame">
        <div className="dialogue-portrait" aria-hidden="true">{dialogueNpc.portrait || '✦'}</div>
        <div className="dialogue-content">
          <div className="dialogue-header">
            <h3 className="dialogue-speaker">{dialogueNpc.name}</h3>
            <span className="dialogue-role">{dialogueNpc.role || ''}</span>
          </div>
          <p className="dialogue-text">{lines[lineIdx] || ''}</p>
          <div className="dialogue-actions">
            {dialogueNpc.miniGame && (
              <button
                className="btn btn-emerald btn-sm"
                type="button"
                onClick={() => {
                  AudioEngine.playClick();
                  const mg = dialogueNpc.miniGame;
                  setDialogueNpc(null);
                  setActiveMiniGame(mg);
                }}
              >
                {dialogueNpc.miniGameLabel || 'Play Challenge'}
              </button>
            )}
            <button className="btn btn-primary btn-sm" type="button" onClick={handleNext}>
              {lineIdx >= lines.length - 1 ? 'Close ✓' : 'Continue ▸'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
