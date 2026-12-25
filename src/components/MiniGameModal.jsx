import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Art } from '../game/art.js';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';
import { OrnamentMatch } from './minigames/OrnamentMatch.jsx';
import { SnowballChallenge } from './minigames/SnowballChallenge.jsx';
import { GingerbreadPipes } from './minigames/GingerbreadPipes.jsx';
import { StarlightSpire } from './minigames/StarlightSpire.jsx';

export function MiniGameModal() {
  const { activeMiniGame, setActiveMiniGame, finishMiniGame } = useGame();
  const [meta, setMeta] = useState({ kicker: 'Festive Challenge', title: '', instructions: '', showHint: true });
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');
  const actionsRef = useRef({ reset: null, hint: null });
  const finishTimerRef = useRef(0);

  useEffect(() => {
    setStatus('');
    setNote('');
    return () => clearTimeout(finishTimerRef.current);
  }, [activeMiniGame]);

  const handleComplete = useCallback((bonus) => {
    AudioEngine.playSpellFanfare();
    clearTimeout(finishTimerRef.current);
    finishTimerRef.current = setTimeout(() => finishMiniGame(bonus || 250), 1200);
  }, [finishMiniGame]);

  if (!activeMiniGame) return null;

  const sharedProps = {
    setMeta,
    setStatus,
    setNote,
    actionsRef,
    onComplete: handleComplete,
    Art,
    AudioEngine
  };

  return (
    <div className="overlay-modal" role="dialog" aria-modal="true">
      <div className="minigame-frame storybook-frame">
        <div className="mg-header">
          <div>
            <span className="mg-kicker">{meta.kicker}</span>
            <h2 className="mg-title">{meta.title}</h2>
          </div>
          <div className="mg-status">{status}</div>
          <button
            className="icon-close"
            type="button"
            title="Close Mini-Game"
            aria-label="Close Mini-Game"
            onClick={() => { AudioEngine.playClick(); setActiveMiniGame(null); }}
          >
            ✕
          </button>
        </div>

        <p className="mg-instructions">{meta.instructions}</p>

        <div className="mg-stage">
          {activeMiniGame === 'ornament' && <OrnamentMatch {...sharedProps} />}
          {activeMiniGame === 'snowball1' && <SnowballChallenge {...sharedProps} levelNum={1} />}
          {activeMiniGame === 'snowball2' && <SnowballChallenge {...sharedProps} levelNum={2} />}
          {activeMiniGame === 'gingerbread' && <GingerbreadPipes {...sharedProps} />}
          {activeMiniGame === 'spire' && <StarlightSpire {...sharedProps} />}
        </div>

        <div className="mg-footer">
          <div className="mg-progress-note">{note}</div>
          <div className="mg-footer-actions">
            <button
              className="btn btn-glass btn-sm"
              type="button"
              onClick={() => { AudioEngine.playClick(); actionsRef.current.reset && actionsRef.current.reset(); }}
            >
              Restart Puzzle
            </button>
            {meta.showHint && (
              <button
                className="btn btn-gold btn-sm"
                type="button"
                onClick={() => { AudioEngine.playClick(); actionsRef.current.hint && actionsRef.current.hint(); }}
              >
                Hint
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
