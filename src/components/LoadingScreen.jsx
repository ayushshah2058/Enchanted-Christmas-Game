import React, { useEffect, useState } from 'react';
import { LOADING_TIPS } from '../game/state.js';
import { useGame } from '../context/GameContext.jsx';

export function LoadingScreen() {
  const { showScreen } = useGame();
  const [pct, setPct] = useState(0);
  const [tip] = useState(() => LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)]);

  useEffect(() => {
    const timer = setInterval(() => {
      setPct((prev) => {
        const next = Math.min(100, prev + 18 + Math.random() * 16);
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => showScreen('menu'), 260);
        }
        return next;
      });
    }, 150);
    return () => clearInterval(timer);
  }, [showScreen]);

  return (
    <section className="screen screen-loading active" aria-label="Loading">
      <div className="loading-card storybook-frame">
        <div className="loading-star-emblem" aria-hidden="true">✦</div>
        <h1 className="loading-title">The Enchanted Christmas</h1>
        <p className="loading-subtitle">Lighting the lanterns of the winter kingdom…</p>
        <div className="loading-bar-track">
          <div className="loading-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="loading-tip">{tip}</p>
      </div>
    </section>
  );
}
