import React, { useEffect, useRef } from 'react';
import { Engine } from '../game/engine.js';
import { useGame } from '../context/GameContext.jsx';

export function GameCanvas() {
  const canvasRef = useRef(null);
  const {
    setHudData,
    setInteractPrompt,
    setDialogueNpc,
    setActiveMiniGame,
    handleLevelComplete,
    togglePause
  } = useGame();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    Engine.init(canvas, {
      onHudUpdate: (data) => setHudData(data),
      onInteractPrompt: (item) => setInteractPrompt(item),
      onTalkNPC: (npc) => setDialogueNpc(npc),
      onOpenMiniGame: (id) => setActiveMiniGame(id),
      onLevelComplete: (res) => handleLevelComplete(res),
      onTogglePause: () => togglePause()
    });
  }, [setHudData, setInteractPrompt, setDialogueNpc, setActiveMiniGame, handleLevelComplete, togglePause]);

  return (
    <canvas
      ref={canvasRef}
      id="game-canvas"
      aria-label="The Enchanted Christmas game world"
    />
  );
}
