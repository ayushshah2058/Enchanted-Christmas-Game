import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { StateStore, ACHIEVEMENTS } from '../game/state.js';
import { AudioEngine } from '../game/audio.js';
import { Engine } from '../game/engine.js';
import { LEVELS } from '../game/levels.js';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [screen, setScreenState] = useState('loading');
  const [curtainVisible, setCurtainVisible] = useState(false);
  const [saveTick, setSaveTick] = useState(0);
  const [toasts, setToasts] = useState([]);

  // Gameplay HUD & Modals state
  const [hudData, setHudData] = useState(null);
  const [interactPrompt, setInteractPrompt] = useState(null);
  const [dialogueNpc, setDialogueNpc] = useState(null);
  const [activeMiniGame, setActiveMiniGame] = useState(null);
  const [paused, setPaused] = useState(false);
  const [levelCompleteData, setLevelCompleteData] = useState(null);
  const [showFinale, setShowFinale] = useState(false);

  // Utility modals
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showCredits, setShowCredits] = useState(false);

  const toastIdRef = useRef(0);

  const showToast = useCallback((message) => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2900);
  }, []);

  // Sync Engine modalOpen flag whenever any modal overlay is open
  useEffect(() => {
    const anyModal = Boolean(
      dialogueNpc ||
      activeMiniGame ||
      levelCompleteData ||
      showFinale ||
      showSettings ||
      showHelp ||
      showAchievements ||
      showCredits
    );
    Engine.modalOpen = anyModal;
  }, [dialogueNpc, activeMiniGame, levelCompleteData, showFinale, showSettings, showHelp, showAchievements, showCredits]);

  // Subscribe to StateStore updates & unlock Audio on first gesture
  useEffect(() => {
    AudioEngine.init();
    const unsub = StateStore.subscribe((event, payload) => {
      if (event === 'saveChanged') {
        setSaveTick((t) => t + 1);
      } else if (event === 'achievement' && payload) {
        showToast(`🏆 Achievement: ${payload.title}`);
        AudioEngine.playAchievement();
        setSaveTick((t) => t + 1);
      }
    });

    const unlockOnce = () => {
      AudioEngine.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    return () => {
      unsub();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, [showToast]);

  const showScreen = useCallback((nextScreen) => {
    setCurtainVisible(true);
    setTimeout(() => {
      setScreenState(nextScreen);
      if (nextScreen === 'menu' || nextScreen === 'map') {
        Engine.setMode('menu');
        setPaused(false);
        Engine.paused = false;
        setInteractPrompt(null);
      }
      setCurtainVisible(false);
    }, 220);
  }, []);

  const enterRealm = useCallback((idx) => {
    AudioEngine.unlock();
    AudioEngine.playClick();
    StateStore.save.hasStarted = true;
    StateStore.save.currentRealm = idx;
    StateStore.persist();

    setPaused(false);
    setDialogueNpc(null);
    setActiveMiniGame(null);
    setLevelCompleteData(null);
    setShowFinale(false);
    setInteractPrompt(null);

    Engine.loadLevel(idx);
    showScreen('hud');

    try {
      if (!window.localStorage.getItem('etc_help_shown')) {
        window.localStorage.setItem('etc_help_shown', '1');
        setTimeout(() => {
          setShowHelp(true);
        }, 520);
      }
    } catch {
      // ignore storage errors
    }
  }, [showScreen]);

  const togglePause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      Engine.paused = next;
      AudioEngine.playClick();
      return next;
    });
  }, []);

  const toggleMusic = useCallback(() => {
    AudioEngine.unlock();
    AudioEngine.playClick();
    StateStore.save.settings.musicEnabled = !StateStore.save.settings.musicEnabled;
    StateStore.persist();
    AudioEngine.syncVolumes();
  }, []);

  const toggleSfx = useCallback(() => {
    AudioEngine.unlock();
    AudioEngine.playClick();
    StateStore.save.settings.sfxEnabled = !StateStore.save.settings.sfxEnabled;
    StateStore.persist();
    AudioEngine.syncVolumes();
  }, []);

  const toggleReducedMotion = useCallback(() => {
    AudioEngine.playClick();
    StateStore.save.settings.reducedMotion = !StateStore.save.settings.reducedMotion;
    StateStore.persist();
    Engine.initSnow();
  }, []);

  const setMusicVolume = useCallback((vol) => {
    StateStore.save.settings.musicVolume = vol;
    StateStore.persist();
    AudioEngine.syncVolumes();
  }, []);

  const setSfxVolume = useCallback((vol) => {
    StateStore.save.settings.sfxVolume = vol;
    StateStore.persist();
    AudioEngine.syncVolumes();
  }, []);

  const resetAllProgress = useCallback(() => {
    StateStore.resetAll();
    showToast('Progress cleared. Ready for a fresh adventure!');
    setShowSettings(false);
    setShowFinale(false);
    setLevelCompleteData(null);
    showScreen('menu');
  }, [showScreen, showToast]);

  const finishMiniGame = useCallback((bonus) => {
    setActiveMiniGame(null);
    Engine.completeMiniGame(bonus);
  }, []);

  const handleLevelComplete = useCallback((res) => {
    if (res.isFinal) {
      Engine.setMode('finale');
      setShowFinale(true);
    } else {
      setLevelCompleteData(res);
    }
    setSaveTick((t) => t + 1);
  }, []);

  const value = {
    screen,
    curtainVisible,
    save: StateStore.save,
    saveTick,
    totals: StateStore.getTotals(),
    levels: LEVELS,
    achievementsList: ACHIEVEMENTS,
    toasts,
    showToast,
    showScreen,
    enterRealm,
    hudData,
    setHudData,
    interactPrompt,
    setInteractPrompt,
    dialogueNpc,
    setDialogueNpc,
    activeMiniGame,
    setActiveMiniGame,
    finishMiniGame,
    paused,
    setPaused,
    togglePause,
    levelCompleteData,
    setLevelCompleteData,
    handleLevelComplete,
    showFinale,
    setShowFinale,
    showSettings,
    setShowSettings,
    showHelp,
    setShowHelp,
    showAchievements,
    setShowAchievements,
    showCredits,
    setShowCredits,
    toggleMusic,
    toggleSfx,
    toggleReducedMotion,
    setMusicVolume,
    setSfxVolume,
    resetAllProgress,
    getRealmProgress: (idx) => StateStore.getRealmProgress(idx),
    markStorySeen: () => {
      StateStore.save.storySeen = true;
      StateStore.persist();
    }
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
