import React from 'react';
import { GameProvider, useGame } from './context/GameContext.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { GameCanvas } from './components/GameCanvas.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import { LoadingScreen } from './components/LoadingScreen.jsx';
import { MainMenu } from './components/MainMenu.jsx';
import { StoryIntro } from './components/StoryIntro.jsx';
import { WorldMap } from './components/WorldMap.jsx';
import { Hud } from './components/Hud.jsx';
import { DialogueModal } from './components/DialogueModal.jsx';
import { MiniGameModal } from './components/MiniGameModal.jsx';
import { PauseModal } from './components/PauseModal.jsx';
import { LevelCompleteModal } from './components/LevelCompleteModal.jsx';
import { FinaleModal } from './components/FinaleModal.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';
import { HelpModal } from './components/HelpModal.jsx';
import { AchievementsModal } from './components/AchievementsModal.jsx';
import { CreditsModal } from './components/CreditsModal.jsx';

function GameShell() {
  const { screen, curtainVisible } = useGame();
// App`
  return (
    <div id="app" className="app-root">
      <GameCanvas />``

      <div
        className={`transition-curtain${curtainVisible ? ' visible' : ''}`}
        aria-hidden="true"
      />

      <ToastContainer />

      {screen === 'loading' && <LoadingScreen />}
      {screen === 'menu' && <MainMenu />}
      {screen === 'story' && <StoryIntro />}
      {screen === 'map' && <WorldMap />}
      {screen === 'hud' && <Hud />}

      <DialogueModal />
      <MiniGameModal />
      <PauseModal />
      <LevelCompleteModal />
      <FinaleModal />
      <SettingsModal />
      <HelpModal />
      <AchievementsModal />
      <CreditsModal />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <GameShell />
      </GameProvider>
    </ErrorBoundary>
  );
}
