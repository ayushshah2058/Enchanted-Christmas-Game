import React, { useRef } from 'react';
import { Engine } from '../game/engine.js';
import { useGame } from '../context/GameContext.jsx';

export function Hud() {
  const {
    hudData,
    interactPrompt,
    save,
    toggleMusic,
    togglePause,
    setShowHelp
  } = useGame();

  const joyZoneRef = useRef(null);
  const joyKnobRef = useRef(null);
  const joyStateRef = useRef({ activeId: null, originX: 0, originY: 0 });

  const startMins = hudData ? ([10, 22, 34, 46, 55][hudData.level.id] || 10) : 10;
  const curMin = hudData ? Math.min(59, startMins + Math.floor(hudData.elapsed / 32)) : 10;

  const onJoyDown = (e) => {
    const zone = joyZoneRef.current;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    joyStateRef.current = {
      activeId: e.pointerId,
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2
    };
    zone.setPointerCapture(e.pointerId);
  };

  const onJoyMove = (e) => {
    if (e.pointerId !== joyStateRef.current.activeId) return;
    const dx = e.clientX - joyStateRef.current.originX;
    const dy = e.clientY - joyStateRef.current.originY;
    const dist = Math.min(34, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);
    if (joyKnobRef.current) {
      joyKnobRef.current.style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px)`;
    }
    Engine.touchVec = { x: (Math.cos(ang) * dist) / 34, y: (Math.sin(ang) * dist) / 34 };
  };

  const onJoyEnd = () => {
    joyStateRef.current.activeId = null;
    if (joyKnobRef.current) joyKnobRef.current.style.transform = 'translate(0, 0)';
    Engine.touchVec = { x: 0, y: 0 };
  };

  return (
    <section className="screen screen-hud hud-passthrough active" aria-label="Gameplay HUD">
      <div className="hud-top">
        <div className="hud-panel hud-objectives">
          <div className="hud-realm-row">
            <span className="hud-realm-name">{hudData ? hudData.level.name : 'Loading…'}</span>
            <span className="hud-clock" title="Time before Midnight Bell">
              🕰 11:{String(curMin).padStart(2, '0')} PM
            </span>
          </div>
          <ul className="hud-objectives-list">
            {hudData &&
              hudData.level.objectives.map((o) => {
                let done = false;
                let suffix = '';
                if (o.type === 'gifts') {
                  done = hudData.giftsDone >= hudData.giftsTotal;
                  suffix = ` (${hudData.giftsDone}/${hudData.giftsTotal})`;
                } else if (o.type === 'lights') {
                  done = hudData.lightsDone >= hudData.lightsTotal;
                  suffix = ` (${hudData.lightsDone}/${hudData.lightsTotal})`;
                } else if (o.type === 'minigame') {
                  done = hudData.miniDone;
                }
                return (
                  <li key={o.id} className={`hud-obj${done ? ' done' : ''}`}>
                    <span className="hud-obj-check">{done ? '✓' : '◇'}</span>
                    <span>{o.label}{suffix}</span>
                  </li>
                );
              })}
          </ul>
        </div>

        <div className="hud-center-badge" aria-label="Realm magic level">
          <span className="magic-label">Christmas Spirit</span>
          <div className="magic-bar-track">
            <div className="magic-bar-fill" style={{ width: `${hudData ? hudData.magicPct : 0}%` }} />
          </div>
          <span className="magic-pct">{hudData ? hudData.magicPct : 0}%</span>
        </div>

        <div className="hud-panel hud-right">
          <div className="hud-counters">
            <div className="hud-counter" title="Stars Collected">
              <span className="star-color">★</span>
              <span>{hudData ? hudData.starsDone : 0}/3</span>
            </div>
            <div className="hud-counter" title="Gifts Collected">
              <span>🎁</span>
              <span>{hudData ? `${hudData.giftsDone}/${hudData.giftsTotal}` : '0/0'}</span>
            </div>
            <div className="hud-counter" title="Score">
              <span>✦</span>
              <span>{hudData ? hudData.score : 0}</span>
            </div>
          </div>
          <div className="hud-buttons">
            <button
              className="icon-chip"
              type="button"
              title="Controls & Help"
              aria-label="Controls and Help"
              onClick={() => setShowHelp(true)}
            >
              ?
            </button>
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
              className="icon-chip"
              type="button"
              title="Pause Game"
              aria-label="Pause Game"
              onClick={togglePause}
            >
              ⏸
            </button>
          </div>
        </div>
      </div>

      {interactPrompt && (
        <div
          className="hud-interact-prompt"
          role="button"
          tabIndex={0}
          onClick={() => Engine.triggerInteract()}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') Engine.triggerInteract(); }}
        >
          <kbd>E</kbd>
          <span>{interactPrompt.label}</span>
        </div>
      )}

      <div className="hud-controls-hint">
        <span><kbd>WASD</kbd>/<kbd>Arrows</kbd> Move</span>
        <span>•</span>
        <span><kbd>Shift</kbd> Dash</span>
        <span>•</span>
        <span><kbd>E</kbd>/<kbd>Space</kbd> Interact</span>
        <span>•</span>
        <span>or Click / Tap anywhere</span>
      </div>

      <div className="touch-controls" aria-hidden="true">
        <div
          ref={joyZoneRef}
          className="joystick-zone"
          onPointerDown={onJoyDown}
          onPointerMove={onJoyMove}
          onPointerUp={onJoyEnd}
          onPointerCancel={onJoyEnd}
        >
          <div className="joystick-base">
            <div ref={joyKnobRef} className="joystick-knob" />
          </div>
        </div>
        <div className="touch-action-buttons">
          <button
            className="touch-btn touch-btn-sm"
            type="button"
            aria-label="Dash"
            onPointerDown={() => { Engine.touchDash = true; }}
            onPointerUp={() => { Engine.touchDash = false; }}
            onPointerCancel={() => { Engine.touchDash = false; }}
          >
            »
          </button>
          <button
            className="touch-btn touch-btn-lg"
            type="button"
            aria-label="Interact"
            onPointerDown={() => Engine.triggerInteract()}
          >
            ✦
          </button>
        </div>
      </div>
    </section>
  );
}
