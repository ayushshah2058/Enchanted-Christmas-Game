/* ==========================================================================
   src/game/state.js – Save Schema, Achievements & LocalStorage Persistence
   ========================================================================== */
import { LEVELS } from './levels.js';

export const SAVE_KEY = 'enchanted_christmas_save_v1';

export const ACHIEVEMENTS = [
  { id: 'first_light', icon: '🏮', title: 'Lantern Bearer', desc: 'Awaken your very first dormant lantern.' },
  { id: 'village_hero', icon: '🏘️', title: 'Heart of Mistletoe', desc: 'Restore warm light to Mistletoe Village.' },
  { id: 'forest_friend', icon: '🌲', title: 'Keeper of the Pines', desc: 'Awaken the Whispering Pine Forest.' },
  { id: 'sweet_baker', icon: '🍪', title: 'Master Confectioner', desc: 'Complete Clara’s Gingerbread Pipe Puzzle.' },
  { id: 'snowball_ace', icon: '🎯', title: 'Snowball Marksman', desc: 'Win a Snowball Target Challenge.' },
  { id: 'ice_dancer', icon: '⛸️', title: 'Aurora Skater', desc: 'Guide all snowballs into Mirror Ice Lake’s sockets.' },
  { id: 'gift_hunter', icon: '🎁', title: 'Santa’s Top Helper', desc: 'Recover 15 or more lost Christmas gifts.' },
  { id: 'star_seeker', icon: '🌟', title: 'Collector of Wishes', desc: 'Collect 10 or more Christmas Stars.' },
  { id: 'christmas_savior', icon: '👑', title: 'Grand Star Restored', desc: 'Defeat the Frost Whisper Spell at Starlight Castle.' },
  { id: 'perfect_miracle', icon: '✨', title: 'A True Miracle', desc: 'Gather all 15 Stars and all 26 Gifts across the kingdom.' }
];

export const LOADING_TIPS = [
  'Tip: Walk near dormant lanterns and press E (or tap) to awaken their golden glow.',
  'Tip: Hidden Christmas Stars often shine softly behind snow-laden pine trees.',
  'Tip: Hold Shift to brisk-dash across wide snowy clearings.',
  'Tip: Every realm hides 3 Christmas Stars — one from exploring, one from puzzles, and one from its challenge!',
  'Tip: You can click or tap anywhere on the snow to guide Noelle there effortlessly.'
];

export const DEFAULT_SAVE = {
  version: 1,
  hasStarted: false,
  storySeen: false,
  currentRealm: 0,
  unlockedRealms: 1,
  totalScore: 0,
  realms: {},
  achievements: [],
  settings: {
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.55,
    sfxVolume: 0.75,
    reducedMotion: false
  }
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return clone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return clone(DEFAULT_SAVE);
    const merged = clone(DEFAULT_SAVE);
    merged.hasStarted = Boolean(parsed.hasStarted);
    merged.storySeen = Boolean(parsed.storySeen);
    merged.currentRealm = Number.isFinite(parsed.currentRealm) ? Math.max(0, Math.min(4, parsed.currentRealm)) : 0;
    merged.unlockedRealms = Number.isFinite(parsed.unlockedRealms) ? Math.max(1, Math.min(5, parsed.unlockedRealms)) : 1;
    merged.totalScore = Number.isFinite(parsed.totalScore) ? Math.max(0, parsed.totalScore) : 0;
    merged.realms = (parsed.realms && typeof parsed.realms === 'object') ? parsed.realms : {};
    merged.achievements = Array.isArray(parsed.achievements) ? parsed.achievements : [];
    if (parsed.settings && typeof parsed.settings === 'object') {
      merged.settings.musicEnabled = parsed.settings.musicEnabled !== false;
      merged.settings.sfxEnabled = parsed.settings.sfxEnabled !== false;
      if (Number.isFinite(parsed.settings.musicVolume)) merged.settings.musicVolume = Math.max(0, Math.min(1, parsed.settings.musicVolume));
      if (Number.isFinite(parsed.settings.sfxVolume)) merged.settings.sfxVolume = Math.max(0, Math.min(1, parsed.settings.sfxVolume));
      merged.settings.reducedMotion = Boolean(parsed.settings.reducedMotion);
    }
    return merged;
  } catch {
    return clone(DEFAULT_SAVE);
  }
}

export function persistSave(save) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Graceful no-op when storage unavailable
  }
}

export function getRealmProgress(save, idx) {
  if (!save.realms[idx]) {
    save.realms[idx] = {
      completed: false,
      bestScore: 0,
      stars: 0,
      gifts: 0,
      collectedGiftIds: [],
      collectedStarIds: []
    };
  }
  return save.realms[idx];
}

export function computeTotals(save) {
  const totalPossibleGifts = LEVELS.reduce((acc, l) => acc + l.gifts.length, 0);
  const totalPossibleStars = 15;
  let stars = 0;
  let gifts = 0;
  let completedCount = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    const r = save.realms[i];
    if (r) {
      stars += Math.min(3, r.stars || 0);
      gifts += (r.gifts || 0);
      if (r.completed) completedCount++;
    }
  }
  return {
    stars,
    totalPossibleStars,
    gifts,
    totalPossibleGifts,
    completedCount,
    achievements: save.achievements.length,
    totalAchievements: ACHIEVEMENTS.length
  };
}

export const StateStore = {
  save: loadSave(),
  listeners: new Set(),

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  notify(event, payload) {
    this.listeners.forEach((fn) => {
      try {
        fn(event, payload);
      } catch (err) {
        console.error(err);
      }
    });
  },

  persist() {
    persistSave(this.save);
    this.notify('saveChanged', this.save);
  },

  resetAll() {
    const keepSettings = clone(this.save.settings);
    this.save = clone(DEFAULT_SAVE);
    this.save.settings = keepSettings;
    this.persist();
  },

  getRealmProgress(idx) {
    return getRealmProgress(this.save, idx);
  },

  getTotals() {
    return computeTotals(this.save);
  },

  unlockAchievement(id) {
    if (this.save.achievements.includes(id)) return null;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return null;
    this.save.achievements.push(id);
    this.persist();
    this.notify('achievement', def);
    return def;
  },

  checkCollectionAchievements() {
    const totals = this.getTotals();
    const newly = [];
    if (totals.gifts >= 15) {
      const a = this.unlockAchievement('gift_hunter');
      if (a) newly.push(a);
    }
    if (totals.stars >= 10) {
      const a = this.unlockAchievement('star_seeker');
      if (a) newly.push(a);
    }
    if (totals.stars >= totals.totalPossibleStars && totals.gifts >= totals.totalPossibleGifts) {
      const a = this.unlockAchievement('perfect_miracle');
      if (a) newly.push(a);
    }
    return newly;
  }
};
