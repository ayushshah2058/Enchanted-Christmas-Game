import React, { useEffect, useRef, useState } from 'react';
import { STORY_PAGES } from '../game/levels.js';
import { Art } from '../game/art.js';
import { AudioEngine } from '../game/audio.js';
import { useGame } from '../context/GameContext.jsx';

export function StoryIntro() {
  const { showScreen, markStorySeen } = useGame();
  const [pageIdx, setPageIdx] = useState(0);
  const canvasRef = useRef(null);
  const idxRef = useRef(0);

  useEffect(() => {
    idxRef.current = pageIdx;
  }, [pageIdx]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let time = 0;
    let raf = 0;
    const loop = () => {
      time += 0.016;
      Art.drawStoryPanel(ctx, canvas.width, canvas.height, idxRef.current, time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const page = STORY_PAGES[pageIdx];

  const finishStory = () => {
    AudioEngine.playClick();
    markStorySeen();
    showScreen('map');
  };

  return (
    <section className="screen screen-story active" aria-label="Story Introduction">
      <div className="story-shell storybook-frame">
        <button className="btn btn-glass btn-sm story-skip" type="button" onClick={finishStory}>
          Skip Story ▸
        </button>
        <div className="story-page">
          <div className="story-illustration-wrap">
            <canvas ref={canvasRef} id="story-canvas" width="900" height="440" />
            <div className="story-chapter-badge">{page.chapter}</div>
          </div>
          <div className="story-text-panel">
            <h2 className="story-heading">{page.title}</h2>
            <p className="story-body">{page.text}</p>
            <div className="story-controls">
              <button
                className="btn btn-glass btn-sm"
                type="button"
                disabled={pageIdx === 0}
                onClick={() => { AudioEngine.playClick(); setPageIdx((i) => Math.max(0, i - 1)); }}
              >
                ◂ Back
              </button>
              <div className="story-dots" aria-label="Story progress">
                {STORY_PAGES.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`story-dot${i === pageIdx ? ' active' : ''}`}
                    aria-label={`Page ${i + 1}`}
                    onClick={() => { AudioEngine.playClick(); setPageIdx(i); }}
                  />
                ))}
              </div>
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => {
                  if (pageIdx < STORY_PAGES.length - 1) {
                    AudioEngine.playClick();
                    setPageIdx((i) => i + 1);
                  } else {
                    finishStory();
                  }
                }}
              >
                {pageIdx === STORY_PAGES.length - 1 ? 'Enter the Kingdom ✦' : 'Next Page ▸'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
