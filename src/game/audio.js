/* ==========================================================================
   src/game/audio.js – Procedural Web Audio Christmas Music Box & SFX Engine
   ========================================================================== */
import { StateStore } from './state.js';

const NOTES = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51, G3: 196.00, A3: 220.00, F3: 174.61, E3: 164.81, C3: 130.81
};

const MENU_MELODY = [
  ['E5', 0.6], ['G5', 0.3], ['C6', 0.9], ['B5', 0.6], ['G5', 0.6],
  ['A5', 0.6], ['F5', 0.3], ['D5', 0.6], ['G5', 1.2],
  ['E5', 0.6], ['G5', 0.3], ['A5', 0.9], ['G5', 0.6], ['E5', 0.6],
  ['F5', 0.6], ['D5', 0.6], ['C5', 1.5],
  ['G5', 0.6], ['E5', 0.3], ['C5', 0.9], ['D5', 0.6], ['E5', 0.6],
  ['F5', 0.6], ['A5', 0.6], ['G5', 1.2],
  ['E5', 0.6], ['C6', 0.6], ['B5', 0.6], ['A5', 0.6], ['G5', 0.6],
  ['E5', 0.6], ['D5', 0.6], ['C5', 1.6]
];

const GAME_BASS = [
  ['C3', 2.4], ['G3', 2.4], ['F3', 2.4], ['G3', 2.4],
  ['C3', 2.4], ['A3', 2.4], ['F3', 2.4], ['C3', 2.4]
];

export const AudioEngine = {
  ctx: null,
  musicGain: null,
  sfxGain: null,
  windGain: null,
  windSource: null,
  unlocked: false,
  musicTimer: null,
  noteIdx: 0,
  bassIdx: 0,
  mood: 'menu',
  lastStepAt: 0,

  init() {
    this.syncVolumes();
  },

  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.unlocked = true;
      this.syncVolumes();
      this.startWind();
      this.startMusicLoop();
    } catch {
      this.unlocked = false;
    }
  },

  syncVolumes() {
    const s = StateStore.save.settings;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(s.musicEnabled ? s.musicVolume * 0.34 : 0, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(s.sfxEnabled ? s.sfxVolume * 0.55 : 0, now, 0.05);
    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(s.sfxEnabled ? s.sfxVolume * 0.065 : 0, now, 0.15);
    }
  },

  setMood(mood) {
    this.mood = mood;
  },

  startWind() {
    if (!this.ctx || this.windSource) return;
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 1.8;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.4;

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.13;
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;
    src.connect(filter);
    filter.connect(this.windGain);
    this.windGain.connect(this.ctx.destination);
    src.start();
    this.windSource = src;
    this.syncVolumes();
  },

  startMusicLoop() {
    if (this.musicTimer) return;
    const tickMelody = () => {
      if (!this.ctx || !this.unlocked) return;
      const s = StateStore.save.settings;
      if (s.musicEnabled && this.ctx.state === 'running') {
        const [noteName, dur] = MENU_MELODY[this.noteIdx % MENU_MELODY.length];
        this.noteIdx++;
        const baseFreq = NOTES[noteName] || 523.25;
        const transpose = this.mood === 'finale' ? 1.122 : (this.mood === 'realm' ? 0.944 : 1);
        this.playCelesta(baseFreq * transpose, dur * 1.45, this.mood === 'finale' ? 0.42 : 0.3);

        if (this.noteIdx % 2 === 0) {
          const [bName] = GAME_BASS[this.bassIdx % GAME_BASS.length];
          if (this.noteIdx % 4 === 0) this.bassIdx++;
          this.playPad((NOTES[bName] || 130.81) * transpose, 2.2, 0.12);
        }
        if (this.noteIdx % 8 === 0) {
          this.playShimmerChime(baseFreq * transpose * 2, 0.08);
        }
        this.musicTimer = setTimeout(tickMelody, dur * (this.mood === 'finale' ? 680 : 880));
      } else {
        this.musicTimer = setTimeout(tickMelody, 600);
      }
    };
    tickMelody();
  },

  playCelesta(freq, dur, vol) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    const ovGain = this.ctx.createGain();
    ovGain.gain.setValueAtTime(0.14, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    overtone.connect(ovGain);
    ovGain.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + dur + 0.05);
    overtone.stop(now + dur + 0.05);
  },

  playPad(freq, dur, vol) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  },

  playShimmerChime(freq, vol) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 1.15);
  },

  canPlaySfx() {
    return this.unlocked && this.ctx && this.sfxGain && StateStore.save.settings.sfxEnabled;
  },

  playClick() {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.07);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  },

  playFootstep(onIce) {
    if (!this.canPlaySfx()) return;
    const nowMs = performance.now();
    if (nowMs - this.lastStepAt < 250) return;
    this.lastStepAt = nowMs;

    const now = this.ctx.currentTime;
    if (onIce) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1500 + Math.random() * 600, now);
      osc.frequency.exponentialRampToValueAtTime(2200, now + 0.06);
      g.gain.setValueAtTime(0.045, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.1);
      return;
    }

    const len = Math.floor(this.ctx.sampleRate * 0.075);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100 + Math.random() * 400;
    filter.Q.value = 0.85;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
  },

  playGiftPickup() {
    if (!this.canPlaySfx()) return;
    [587.33, 783.99, 1046.5].forEach((f, i) => {
      const now = this.ctx.currentTime + i * 0.065;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  },

  playStarCollect() {
    if (!this.canPlaySfx()) return;
    [659.25, 783.99, 987.77, 1318.51, 1567.98].forEach((f, i) => {
      const now = this.ctx.currentTime + i * 0.075;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.68);
    });
  },

  playLanternLight() {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.32);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.48);

    [523.25, 659.25, 1046.5].forEach((f, i) => {
      const t = now + 0.1 + i * 0.08;
      const bell = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(f, t);
      bg.gain.setValueAtTime(0.2, t);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      bell.connect(bg);
      bg.connect(this.sfxGain);
      bell.start(t);
      bell.stop(t + 0.58);
    });
  },

  playBell(freq, duration) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const d = duration || 0.7;
    [1, 2.01, 3.0].forEach((mult, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * mult, now);
      g.gain.setValueAtTime(idx === 0 ? 0.32 : 0.09 / idx, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + d / (idx + 1));
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + d + 0.05);
    });
  },

  playMatchCombo(combo) {
    if (!this.canPlaySfx()) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const f = scale[Math.min(scale.length - 1, Math.max(0, (combo || 1) - 1))];
    this.playBell(f, 0.5);
  },

  playSnowballThrow() {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);
  },

  playSnowballHit(bonus) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.11);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    if (bonus) this.playBell(1046.5, 0.55);
    else this.playBell(698.46, 0.3);
  },

  playSpellFanfare() {
    if (!this.canPlaySfx()) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      setTimeout(() => this.playBell(f, 1.35), i * 95);
    });
  },

  playAchievement() {
    if (!this.canPlaySfx()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playBell(f, 0.8), i * 80);
    });
  },

  playError() {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(160, now + 0.16);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }
};
