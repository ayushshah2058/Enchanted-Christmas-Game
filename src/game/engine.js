/* ==========================================================================
   engine.js – Core 60 FPS Game Loop, Physics, Collisions, Particles & Lighting
   ========================================================================== */
import { Art as ArtMod } from './art.js';
import { AudioEngine as AudioMod } from './audio.js';
import { StateStore as StateMod } from './state.js';
import { LEVELS } from './levels.js';

const Art = () => ArtMod;
const Audio = () => AudioMod;
const State = () => StateMod;

export const Engine = {
    canvas: null,
    ctx: null,
    w: 1280,
    h: 720,
    dpr: 1,
    raf: 0,
    lastTs: 0,
    time: 0,
    mode: 'menu', // 'menu' | 'play' | 'finale'
    paused: false,
    modalOpen: false,

    // Active realm runtime state
    level: null,
    levelIdx: 0,
    player: null,
    cam: { x: 0, y: 0, shake: 0 },
    keys: {},
    touchVec: { x: 0, y: 0 },
    touchDash: false,
    moveTarget: null,

    snow: [],
    footprints: [],
    particles: [],
    floatingTexts: [],
    fireworks: [],

    // Runtime world objects
    gifts: [],
    stars: [],
    lights: [], // lanterns, runestones, or braziers
    switches: [],
    snowballs: [],
    sockets: [],
    npcs: [],
    station: null,
    colliders: [],

    realmScore: 0,
    elapsed: 0,
    hudTimer: 0,
    finaleFwTimer: 0,
    magicLevel: 0, // 0..1 dynamically illuminates the realm!
    miniGameDone: false,
    awakeningWave: null, // { x, y, r }
    realmCompleted: false,
    nearestInteract: null,
    lastFootprintPos: { x: 0, y: 0 },
    onHudUpdate: null,
    onInteractPrompt: null,
    onLevelComplete: null,
    onTalkNPC: null,
    onOpenMiniGame: null,

    listenersBound: false,
    onTogglePause: null,

    init(canvas, callbacks) {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      Object.assign(this, callbacks || {});
      Art().init();
      this.resize();
      this.initSnow();
      this.bindEvents();
      this.lastTs = performance.now();
      this.raf = requestAnimationFrame((ts) => this.loop(ts));
    },

    resize() {
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    initSnow() {
      this.snow = [];
      const count = State().save.settings.reducedMotion ? 55 : 125;
      for (let i = 0; i < count; i++) {
        const depth = Math.random();
        this.snow.push({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          r: 1.1 + depth * 2.9,
          vy: 20 + depth * 48,
          vx: -10 + Math.random() * 20,
          wobble: Math.random() * Math.PI * 2,
          alpha: 0.28 + depth * 0.62,
          tint: i % 11 === 0 ? '#fff6d6' : '#ffffff'
        });
      }
    },

    bindEvents() {
      if (this.listenersBound) return;
      this.listenersBound = true;
      window.addEventListener('resize', () => this.resize());
      window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
          if (this.mode === 'play') e.preventDefault();
        }
        this.keys[k] = true;
        if (this.mode === 'play' && !this.paused && !this.modalOpen) {
          if (k === 'e' || k === ' ') this.triggerInteract();
          if (k === 'escape' || k === 'p') this.onTogglePause && this.onTogglePause();
        }
      });
      window.addEventListener('keyup', (e) => {
        this.keys[e.key.toLowerCase()] = false;
      });
      // Click / Tap on world canvas to walk or interact
      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.mode !== 'play' || this.paused || this.modalOpen) return;
        Audio().unlock();
        const rect = this.canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const wx = sx + this.cam.x;
        const wy = sy + this.cam.y;
        // If clicking near an interactable and player is already close, interact immediately
        if (this.nearestInteract && Math.hypot(wx - this.nearestInteract.x, wy - (this.nearestInteract.y - 20)) < 68) {
          this.triggerInteract();
          return;
        }
        this.moveTarget = { x: wx, y: wy, t: 0 };
      });
    },

    setMode(mode) {
      this.mode = mode;
      if (mode === 'menu') {
        Audio().setMood('menu');
        this.paused = false;
      } else if (mode === 'finale') {
        Audio().setMood('finale');
        this.spawnFireworks(6);
      }
    },

    loadLevel(idx) {
      const def = LEVELS[idx];
      if (!def) return;
      this.level = def;
      this.levelIdx = idx;
      this.mode = 'play';
      this.paused = false;
      this.modalOpen = false;
      this.realmCompleted = false;
      this.awakeningWave = null;
      this.realmScore = 0;
      this.elapsed = 0;
      this.miniGameDone = false;
      this.moveTarget = null;
      this.footprints = [];
      this.particles = [];
      this.floatingTexts = [];
      this.fireworks = [];

      const scarf = [];
      for (let i = 0; i < 6; i++) scarf.push({ x: def.spawn.x - i * 4, y: def.spawn.y });
      this.player = {
        x: def.spawn.x,
        y: def.spawn.y,
        vx: 0,
        vy: 0,
        facing: 1,
        walkPhase: 0,
        scarf
      };
      this.lastFootprintPos = { x: def.spawn.x, y: def.spawn.y };

      this.gifts = def.gifts.map((g) => ({ ...g, collected: false }));
      this.stars = def.stars.map((s) => ({
        ...s,
        collected: false,
        revealed: !s.hiddenUntil
      }));
      this.lights = []
        .concat((def.lanterns || []).map((l) => ({ ...l, kind: 'lantern', lit: false })))
        .concat((def.runestones || []).map((r) => ({ ...r, kind: 'runestone', lit: false })))
        .concat((def.braziers || []).map((b) => ({ ...b, kind: 'brazier', lit: false })));
      this.switches = (def.switches || []).map((sw) => ({ ...sw, active: false }));
      this.snowballs = (def.snowballs || []).map((sb) => ({ ...sb, vx: 0, vy: 0, locked: false }));
      this.sockets = (def.sockets || []).map((sk) => ({ ...sk, filled: false }));
      this.npcs = (def.npcs || []).map((n) => ({ ...n }));
      this.station = def.station ? { ...def.station, completed: false } : null;

      // Build static rounded colliders for cottages, trees, grand tree, castle front
      this.colliders = [];
      (def.cottages || []).forEach((c) => {
        this.colliders.push({ x: c.x, y: c.y - 10, rx: 58 * (c.scale || 1), ry: 26 * (c.scale || 1) });
      });
      (def.trees || []).forEach((t) => {
        this.colliders.push({ x: t.x, y: t.y - 2, rx: 16 * (t.s || 1), ry: 10 * (t.s || 1) });
      });
      if (def.grandTree) {
        this.colliders.push({ x: def.grandTree.x, y: def.grandTree.y, rx: 32, ry: 16 });
      }
      if (def.castleFront) {
        this.colliders.push({ x: def.castleFront.x, y: def.castleFront.y - 20, rx: 220, ry: 44 });
      }

      this.cam.x = Math.max(0, Math.min(def.worldW - this.w, this.player.x - this.w / 2));
      this.cam.y = Math.max(0, Math.min(def.worldH - this.h, this.player.y - this.h / 2));
      this.updateMagicLevel();
      Audio().setMood('realm');
      this.emitHud();
    },

    getPuzzleLightsProgress() {
      if (this.lights.length > 0) {
        return { done: this.lights.filter((l) => l.lit).length, total: this.lights.length };
      }
      if (this.switches.length > 0) {
        return { done: this.switches.filter((s) => s.active).length, total: this.switches.length };
      }
      if (this.sockets.length > 0) {
        return { done: this.sockets.filter((s) => s.filled).length, total: this.sockets.length };
      }
      return { done: 0, total: 0 };
    },

    updateMagicLevel() {
      const giftsDone = this.gifts.filter((g) => g.collected).length;
      const giftsTotal = this.gifts.length;
      const lightProg = this.getPuzzleLightsProgress();
      const total = giftsTotal + lightProg.total + 1; // +1 for mini-game
      const done = giftsDone + lightProg.done + (this.miniGameDone ? 1 : 0);
      this.magicLevel = total > 0 ? done / total : 0;

      // Reveal puzzle star once all lights/switches/sockets done
      if (lightProg.total > 0 && lightProg.done >= lightProg.total) {
        const ps = this.stars.find((s) => s.hiddenUntil === 'lights' && !s.revealed);
        if (ps) {
          ps.revealed = true;
          this.burstSparkles(ps.x, ps.y - 16, '#ffe58f', 24);
          this.addFloatText(ps.x, ps.y - 42, '★ Hidden Star Appeared!');
          Audio().playBell(987.77, 0.8);
          if (this.levelIdx === 3) State().unlockAchievement('ice_dancer');
        }
      }
      if (this.miniGameDone) {
        const ms = this.stars.find((s) => s.hiddenUntil === 'minigame' && !s.revealed);
        if (ms) {
          ms.revealed = true;
          this.burstSparkles(ms.x, ms.y - 16, '#ffe58f', 26);
          this.addFloatText(ms.x, ms.y - 42, '★ Challenge Star Appeared!');
        }
      }
    },

    completeMiniGame(bonus) {
      if (!this.miniGameDone) {
        this.miniGameDone = true;
        if (this.station) this.station.completed = true;
        this.realmScore += bonus || 300;
        this.cam.shake = 7;
        if (this.station) this.burstSparkles(this.station.x, this.station.y - 24, '#ffe59c', 36);
        this.addFloatText(this.player.x, this.player.y - 60, `+${bonus || 300} Magic!`);
        if (this.level.miniGameId === 'snowball1' || this.level.miniGameId === 'snowball2') {
          State().unlockAchievement('snowball_ace');
        }
        if (this.level.miniGameId === 'gingerbread') {
          State().unlockAchievement('sweet_baker');
        }
      }
      this.updateMagicLevel();
      this.emitHud();
      this.checkRealmCompletion();
    },

    checkRealmCompletion() {
      if (this.realmCompleted) return;
      const giftsAll = this.gifts.every((g) => g.collected);
      const lp = this.getPuzzleLightsProgress();
      const lightsAll = lp.done >= lp.total;
      if (giftsAll && lightsAll && this.miniGameDone) {
        this.realmCompleted = true;
        this.magicLevel = 1;
        this.awakeningWave = { x: this.player.x, y: this.player.y, r: 10 };
        this.cam.shake = 10;
        Audio().playSpellFanfare();
        this.spawnFireworks(8);
        // Auto-collect any revealed mini-game/puzzle stars if close? No, award earned count cleanly!
        setTimeout(() => this.finalizeLevelComplete(), 1950);
      }
    },

    finalizeLevelComplete() {
      const saveProg = State().getRealmProgress(this.levelIdx);
      const collectedStars = this.stars.filter((s) => s.collected);
      const collectedGifts = this.gifts.filter((g) => g.collected);

      // Ensure at least 2 stars if realm completed cleanly (1 for finishing + 1 for gifts + 1 for explore star or mini)
      const earnedStarCount = Math.max(collectedStars.length, Math.min(3, 1 + (collectedGifts.length === this.gifts.length ? 1 : 0) + (this.stars.some((s) => s.source === 'explore' && s.collected) ? 1 : 0)));
      const timeBonus = Math.max(100, Math.round(450 - this.elapsed * 1.5));
      const finalScore = this.realmScore + timeBonus;

      saveProg.completed = true;
      saveProg.bestScore = Math.max(saveProg.bestScore || 0, finalScore);
      saveProg.stars = Math.max(saveProg.stars || 0, earnedStarCount);
      saveProg.gifts = Math.max(saveProg.gifts || 0, collectedGifts.length);

      collectedGifts.forEach((g) => {
        if (!saveProg.collectedGiftIds.includes(g.id)) saveProg.collectedGiftIds.push(g.id);
      });
      collectedStars.forEach((s) => {
        if (!saveProg.collectedStarIds.includes(s.id)) saveProg.collectedStarIds.push(s.id);
      });

      State().save.totalScore = (State().save.totalScore || 0) + finalScore;
      State().save.unlockedRealms = Math.max(State().save.unlockedRealms || 1, Math.min(5, this.levelIdx + 2));
      State().save.currentRealm = Math.min(4, this.levelIdx + 1);

      const newAchs = [];
      if (this.levelIdx === 0) { const a = State().unlockAchievement('village_hero'); if (a) newAchs.push(a); }
      if (this.levelIdx === 1) { const a = State().unlockAchievement('forest_friend'); if (a) newAchs.push(a); }
      if (this.levelIdx === 4) { const a = State().unlockAchievement('christmas_savior'); if (a) newAchs.push(a); }
      newAchs.push(...State().checkCollectionAchievements());
      State().persist();

      if (this.onLevelComplete) {
        this.onLevelComplete({
          level: this.level,
          stars: earnedStarCount,
          gifts: collectedGifts.length,
          giftsTotal: this.gifts.length,
          score: finalScore,
          timeBonus,
          achievements: newAchs,
          isFinal: this.levelIdx === 4
        });
      }
    },

    burstSparkles(x, y, color, count) {
      for (let i = 0; i < (count || 16); i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * 130;
        this.particles.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 35,
          life: 0.5 + Math.random() * 0.45,
          maxLife: 0.95,
          r: 2 + Math.random() * 3.5,
          col: i % 3 === 0 ? '#ffffff' : color
        });
      }
    },

    addFloatText(x, y, text) {
      this.floatingTexts.push({ x, y, text, life: 1.5 });
    },

    spawnFireworks(count) {
      const cols = ['#ffe594', '#ff7b8a', '#7ff5c8', '#8ce8ff', '#fface0'];
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const fx = (this.mode === 'play' ? this.cam.x : 0) + this.w * (0.2 + Math.random() * 0.6);
          const fy = (this.mode === 'play' ? this.cam.y : 0) + this.h * (0.18 + Math.random() * 0.36);
          this.burstSparkles(fx, fy, cols[i % cols.length], 28);
          Audio().playBell(780 + (i % 4) * 140, 0.5);
        }, i * 320);
      }
    },

    isOnIce(x, y) {
      if (!this.level) return false;
      for (const p of (this.level.icePatches || [])) {
        const dx = (x - p.x) / p.rx;
        const dy = (y - p.y) / p.ry;
        if (dx * dx + dy * dy <= 1) return true;
      }
      return false;
    },

    blockedByRiver(x, y) {
      if (!this.level) return false;
      for (const r of (this.level.rivers || [])) {
        if (y > r.y - 6 && y < r.y + r.h + 6) {
          const onBridge = r.bridges.some((b) => Math.abs(x - b.x) < b.w / 2);
          if (!onBridge) return true;
        }
      }
      return false;
    },

    resolveCollisions(ent, radius) {
      ent.x = Math.max(48, Math.min(this.level.worldW - 48, ent.x));
      ent.y = Math.max(96, Math.min(this.level.worldH - 42, ent.y));
      for (const c of this.colliders) {
        const dx = ent.x - c.x;
        const dy = ent.y - c.y;
        const rx = c.rx + radius;
        const ry = c.ry + radius * 0.65;
        const distSq = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (distSq < 1 && distSq > 0.0001) {
          const push = 1 / Math.sqrt(distSq);
          ent.x = c.x + dx * push;
          ent.y = c.y + dy * push;
        }
      }
    },

    triggerInteract() {
      if (!this.nearestInteract || this.paused || this.modalOpen) return;
      const it = this.nearestInteract;
      if (it.kind === 'light') {
        const l = it.ref;
        l.lit = true;
        this.realmScore += 150;
        Audio().playLanternLight();
        this.burstSparkles(l.x, l.y - 36, '#ffe594', 28);
        this.addFloatText(l.x, l.y - 68, '+150 Lit!');
        this.cam.shake = 4;
        State().unlockAchievement('first_light');
        this.updateMagicLevel();
        this.emitHud();
        this.checkRealmCompletion();
      } else if (it.kind === 'station') {
        Audio().playClick();
        if (this.onOpenMiniGame) this.onOpenMiniGame(it.ref.miniGameId);
      } else if (it.kind === 'npc') {
        Audio().playClick();
        if (this.onTalkNPC) this.onTalkNPC(it.ref);
      }
    },

    update(dt) {
      this.time += dt;

      // Always drift snow gently
      for (const f of this.snow) {
        f.wobble += dt * 1.4;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.wobble) * 14) * dt;
        if (f.y > this.h + 12) { f.y = -10; f.x = Math.random() * this.w; }
        if (f.x < -12) f.x = this.w + 10;
        if (f.x > this.w + 12) f.x = -10;
      }

      if (this.mode === 'finale') {
        this.finaleFwTimer -= dt;
        if (this.finaleFwTimer <= 0) {
          this.finaleFwTimer = 1.6;
          this.spawnFireworks(2);
        }
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const pt = this.particles[i];
          pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 90 * dt; pt.life -= dt;
          if (pt.life <= 0) this.particles.splice(i, 1);
        }
        return;
      }

      if (this.mode !== 'play' || !this.player || this.paused || this.modalOpen) return;

      this.elapsed += dt;
      this.hudTimer += dt;
      if (this.hudTimer >= 1) {
        this.hudTimer = 0;
        this.emitHud();
      }
      const p = this.player;

      // Movement vector
      let ix = 0, iy = 0;
      if (this.keys['arrowleft'] || this.keys['a']) ix -= 1;
      if (this.keys['arrowright'] || this.keys['d']) ix += 1;
      if (this.keys['arrowup'] || this.keys['w']) iy -= 1;
      if (this.keys['arrowdown'] || this.keys['s']) iy += 1;

      if (Math.hypot(this.touchVec.x, this.touchVec.y) > 0.08) {
        ix = this.touchVec.x;
        iy = this.touchVec.y;
        this.moveTarget = null;
      } else if (ix !== 0 || iy !== 0) {
        this.moveTarget = null;
      } else if (this.moveTarget) {
        const dx = this.moveTarget.x - p.x;
        const dy = this.moveTarget.y - p.y;
        const dist = Math.hypot(dx, dy);
        this.moveTarget.t += dt;
        if (dist > 14 && this.moveTarget.t < 8) {
          ix = dx / dist;
          iy = dy / dist;
        } else {
          this.moveTarget = null;
        }
      }

      const mag = Math.hypot(ix, iy);
      if (mag > 1) { ix /= mag; iy /= mag; }

      const dashing = this.keys['shift'] || this.touchDash;
      const onIce = this.isOnIce(p.x, p.y);
      const speed = (dashing ? 315 : 225) * (onIce ? 1.18 : 1);

      const accel = onIce ? 2.6 : 11.5;
      p.vx += (ix * speed - p.vx) * Math.min(1, dt * accel);
      p.vy += (iy * speed - p.vy) * Math.min(1, dt * accel);

      if (Math.abs(p.vx) > 8) p.facing = p.vx >= 0 ? 1 : -1;

      const prevX = p.x, prevY = p.y;
      p.x += p.vx * dt;
      if (this.blockedByRiver(p.x, prevY)) { p.x = prevX; p.vx = 0; }
      p.y += p.vy * dt;
      if (this.blockedByRiver(p.x, p.y)) { p.y = prevY; p.vy = 0; }
      this.resolveCollisions(p, 15);

      // Pushable snowballs on Mirror Ice Lake
      for (const sb of this.snowballs) {
        if (!sb.locked) {
          const dx = sb.x - p.x;
          const dy = sb.y - p.y;
          const d = Math.hypot(dx, dy);
          if (d < sb.r + 16 && d > 0.01) {
            sb.vx = (dx / d) * 185;
            sb.vy = (dy / d) * 185;
          }
          sb.x += sb.vx * dt;
          sb.y += sb.vy * dt;
          sb.vx *= Math.pow(0.22, dt);
          sb.vy *= Math.pow(0.22, dt);
          this.resolveCollisions(sb, sb.r);

          for (const sk of this.sockets) {
            if (!sk.filled && Math.hypot(sb.x - sk.x, sb.y - sk.y) < 34) {
              sb.x = sk.x;
              sb.y = sk.y + 4;
              sb.vx = 0; sb.vy = 0;
              sb.locked = true;
              sk.filled = true;
              this.realmScore += 180;
              Audio().playLanternLight();
              this.burstSparkles(sk.x, sk.y, '#ffe594', 28);
              this.addFloatText(sk.x, sk.y - 36, 'Socket Locked! +180');
              this.updateMagicLevel();
              this.emitHud();
              this.checkRealmCompletion();
              break;
            }
          }
        }
      }

      // Peppermint floor switches
      for (const sw of this.switches) {
        if (!sw.active && Math.hypot(p.x - sw.x, p.y - sw.y) < 34) {
          sw.active = true;
          this.realmScore += 120;
          Audio().playLanternLight();
          this.burstSparkles(sw.x, sw.y, '#ff9ec9', 22);
          this.addFloatText(sw.x, sw.y - 32, 'Switch Active! +120');
          this.updateMagicLevel();
          this.emitHud();
          this.checkRealmCompletion();
        }
      }

      // Walk cycle, footsteps & scarf physics
      const curSpd = Math.hypot(p.vx, p.vy);
      if (curSpd > 22) {
        p.walkPhase += dt * (curSpd / 28);
        if (Math.hypot(p.x - this.lastFootprintPos.x, p.y - this.lastFootprintPos.y) > 26) {
          this.footprints.push({ x: p.x, y: p.y + 2, life: 3.4, ice: onIce });
          this.lastFootprintPos = { x: p.x, y: p.y };
          Audio().playFootstep(onIce);
        }
      }
      // Scarf segment follow
      p.scarf[0].x = p.x - p.facing * 5;
      p.scarf[0].y = p.y;
      for (let i = 1; i < p.scarf.length; i++) {
        const prev = p.scarf[i - 1];
        const cur = p.scarf[i];
        const dx = cur.x - prev.x;
        const dy = cur.y - prev.y;
        const d = Math.hypot(dx, dy) || 1;
        const seg = 5.5;
        if (d > seg) {
          cur.x = prev.x + (dx / d) * seg;
          cur.y = prev.y + (dy / d) * seg;
        }
        cur.x += Math.sin(this.time * 5 + i) * 14 * dt;
      }

      // Collect gifts automatically on walk-over
      for (const g of this.gifts) {
        if (!g.collected && Math.hypot(p.x - g.x, p.y - g.y) < 38) {
          g.collected = true;
          this.realmScore += 125;
          Audio().playGiftPickup();
          this.burstSparkles(g.x, g.y - 10, '#ffd86b', 20);
          this.addFloatText(g.x, g.y - 38, '🎁 +125');
          this.updateMagicLevel();
          this.emitHud();
          this.checkRealmCompletion();
        }
      }

      // Collect revealed stars automatically on walk-over
      for (const s of this.stars) {
        if (!s.collected && s.revealed && Math.hypot(p.x - s.x, p.y - s.y) < 42) {
          s.collected = true;
          this.realmScore += 250;
          Audio().playStarCollect();
          this.burstSparkles(s.x, s.y - 14, '#fff1a8', 30);
          this.addFloatText(s.x, s.y - 44, '★ Star Found! +250');
          this.emitHud();
        }
      }

      // Nearest interactable prompt
      let best = null;
      let bestDist = 78;
      for (const l of this.lights) {
        if (l.lit) continue;
        const d = Math.hypot(p.x - l.x, p.y - l.y);
        if (d < bestDist) {
          bestDist = d;
          best = { kind: 'light', ref: l, x: l.x, y: l.y, label: `Awaken ${l.label}` };
        }
      }
      if (this.station) {
        const d = Math.hypot(p.x - this.station.x, p.y - this.station.y);
        if (d < 86 && d < bestDist) {
          bestDist = d;
          best = {
            kind: 'station',
            ref: this.station,
            x: this.station.x,
            y: this.station.y,
            label: this.station.completed ? `Replay ${this.station.label}` : `Open ${this.station.label}`
          };
        }
      }
      for (const n of this.npcs) {
        const d = Math.hypot(p.x - n.x, p.y - n.y);
        if (d < 82 && d < bestDist) {
          bestDist = d;
          best = { kind: 'npc', ref: n, x: n.x, y: n.y, label: `Talk to ${n.name}` };
        }
      }
      if ((best && !this.nearestInteract) || (!best && this.nearestInteract) || (best && this.nearestInteract && best.label !== this.nearestInteract.label)) {
        if (this.onInteractPrompt) this.onInteractPrompt(best);
      }
      this.nearestInteract = best;

      // Smooth camera follow
      const targetCamX = Math.max(0, Math.min(Math.max(0, this.level.worldW - this.w), p.x - this.w / 2 + p.vx * 0.12));
      const targetCamY = Math.max(0, Math.min(Math.max(0, this.level.worldH - this.h), p.y - this.h / 2 + p.vy * 0.12));
      this.cam.x += (targetCamX - this.cam.x) * Math.min(1, dt * 6);
      this.cam.y += (targetCamY - this.cam.y) * Math.min(1, dt * 6);
      this.cam.shake = Math.max(0, this.cam.shake - dt * 18);

      // Update awakening wave
      if (this.awakeningWave) {
        this.awakeningWave.r += dt * 780;
        if (this.awakeningWave.r > 1800) this.awakeningWave = null;
      }

      // Decay footprints, particles & floating text
      for (let i = this.footprints.length - 1; i >= 0; i--) {
        this.footprints[i].life -= dt;
        if (this.footprints[i].life <= 0) this.footprints.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt; pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 36 * dt; ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    },

    emitHud() {
      if (!this.onHudUpdate || !this.level) return;
      const lp = this.getPuzzleLightsProgress();
      this.onHudUpdate({
        level: this.level,
        giftsDone: this.gifts.filter((g) => g.collected).length,
        giftsTotal: this.gifts.length,
        lightsDone: lp.done,
        lightsTotal: lp.total,
        miniDone: this.miniGameDone,
        starsDone: this.stars.filter((s) => s.collected).length,
        score: this.realmScore,
        magicPct: Math.round(this.magicLevel * 100),
        elapsed: this.elapsed
      });
    },

    render() {
      const ctx = this.ctx;
      if (this.mode === 'menu' || this.mode === 'finale' || !this.level) {
        Art().drawMenuPanorama(ctx, this.w, this.h, this.time, this.snow);
        if (this.mode === 'finale') {
          for (let i = 0; i < this.particles.length; i++) {
            const pt = this.particles[i];
            ctx.globalAlpha = Math.max(0, pt.life / (pt.maxLife || 1));
            ctx.fillStyle = pt.col;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        return;
      }

      const lvl = this.level;
      const sx = this.cam.shake > 0 ? (Math.random() - 0.5) * this.cam.shake : 0;
      const sy = this.cam.shake > 0 ? (Math.random() - 0.5) * this.cam.shake : 0;

      ctx.save();
      ctx.translate(-Math.round(this.cam.x) + sx, -Math.round(this.cam.y) + sy);

      // 1. Ground snow gradient
      const grd = ctx.createLinearGradient(0, 0, 0, lvl.worldH);
      grd.addColorStop(0, lvl.theme.snowTop);
      grd.addColorStop(1, lvl.theme.snowBot);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, lvl.worldW, lvl.worldH);

      // Soft decorative snowdrift contour ovals
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.ellipse(((i * 310 + 180) % lvl.worldW), ((i * 217 + 120) % lvl.worldH), 190, 72, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Paths, plazas & royal carpets
      for (const pth of (lvl.paths || [])) {
        if (pth.type === 'ice') {
          const ig = ctx.createRadialGradient(pth.x - 80, pth.y - 60, 40, pth.x, pth.y, pth.rx);
          ig.addColorStop(0, '#c6f1ff');
          ig.addColorStop(0.55, '#6cbde3');
          ig.addColorStop(1, '#3b84b8');
          ctx.fillStyle = ig;
          ctx.beginPath();
          ctx.ellipse(pth.x, pth.y, pth.rx, pth.ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(240, 252, 255, 0.85)';
          ctx.lineWidth = 8;
          ctx.stroke();
          // Drifting aurora shimmer reflected inside the mirror lake!
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(pth.x, pth.y, pth.rx - 10, pth.ry - 10, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.globalAlpha = 0.22 + this.magicLevel * 0.16;
          ctx.fillStyle = '#ffbbe0';
          ctx.beginPath();
          ctx.ellipse(pth.x + Math.sin(this.time * 0.6) * 90, pth.y - 40, 220, 42, -0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#a0ffd8';
          ctx.beginPath();
          ctx.ellipse(pth.x - Math.cos(this.time * 0.5) * 100, pth.y + 60, 200, 38, 0.18, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (pth.type === 'plaza' || pth.type === 'royalPlaza') {
          ctx.fillStyle = pth.type === 'royalPlaza' ? 'rgba(224, 212, 185, 0.68)' : lvl.theme.pathColor;
          ctx.beginPath();
          ctx.ellipse(pth.x, pth.y, pth.rx, pth.ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = pth.type === 'royalPlaza' ? 'rgba(246, 201, 99, 0.6)' : 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 4;
          ctx.stroke();
        } else if (pth.type === 'carpet') {
          ctx.fillStyle = lvl.theme.pathColor;
          ctx.fillRect(pth.x, pth.y, pth.w, pth.h);
          ctx.strokeStyle = '#f6c963';
          ctx.lineWidth = 4;
          ctx.strokeRect(pth.x + 6, pth.y, pth.w - 12, pth.h);
        } else {
          ctx.fillStyle = lvl.theme.pathColor;
          Art().drawRoundedRect(ctx, pth.x, pth.y, pth.w, pth.h, 24);
          ctx.fill();
        }
      }

      // 3. Rivers & candy-cane / wooden bridges
      for (const r of (lvl.rivers || [])) {
        ctx.fillStyle = r.color;
        ctx.fillRect(0, r.y, lvl.worldW, r.h);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, r.y); ctx.lineTo(lvl.worldW, r.y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, r.y + r.h); ctx.lineTo(lvl.worldW, r.y + r.h); ctx.stroke();
        for (const b of r.bridges) {
          ctx.fillStyle = r.style === 'cocoa' ? '#fff4f0' : '#85583a';
          ctx.fillRect(b.x - b.w / 2, r.y - 12, b.w, r.h + 24);
          ctx.strokeStyle = r.style === 'cocoa' ? '#e04258' : '#573620';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(b.x - b.w / 2, r.y - 12); ctx.lineTo(b.x - b.w / 2, r.y + r.h + 12);
          ctx.moveTo(b.x + b.w / 2, r.y - 12); ctx.lineTo(b.x + b.w / 2, r.y + r.h + 12);
          ctx.stroke();
        }
      }

      // 4. Floor switches & star sockets
      for (const sw of this.switches) Art().drawSwitchTile(ctx, sw, this.time);
      for (const sk of this.sockets) Art().drawStarSocket(ctx, sk, this.time);

      // 5. Footprints
      for (const fp of this.footprints) {
        ctx.fillStyle = fp.ice ? `rgba(255,255,255,${fp.life * 0.14})` : `rgba(80,115,155,${fp.life * 0.08})`;
        ctx.beginPath();
        ctx.ellipse(fp.x, fp.y, 7, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Move-target star waypoint
      if (this.moveTarget) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 229, 140, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(this.moveTarget.x, this.moveTarget.y, 12 + Math.sin(this.time * 8) * 3, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Castle grand facade behind courtyard (top layer before Y-sorted actors)
      if (lvl.castleFront) {
        Art().drawCastleSilhouette(ctx, lvl.castleFront.x, lvl.castleFront.y, 1.55, this.time);
      }

      // 6. Y-Sorted Renderables
      const items = [];
      const litRatio = 0.2 + this.magicLevel * 0.8;

      (lvl.cottages || []).forEach((c) => items.push({
        y: c.y,
        draw: () => c.kind === 'gingerbread'
          ? Art().drawGingerbreadHouse(ctx, c.x, c.y, c.scale, litRatio, this.time)
          : Art().drawCottage(ctx, c.x, c.y, c.scale, litRatio, this.time)
      }));
      (lvl.trees || []).forEach((t) => items.push({
        y: t.y,
        draw: () => Art().drawPineTree(ctx, t.x, t.y, t.s, litRatio, this.time, this.magicLevel > 0.35 || this.realmCompleted)
      }));
      if (lvl.grandTree) {
        items.push({ y: lvl.grandTree.y, draw: () => Art().drawGrandTree(ctx, lvl.grandTree.x, lvl.grandTree.y, this.miniGameDone ? 1 : this.magicLevel * 0.7, this.time) });
      }
      (lvl.iceArches || []).forEach((a) => items.push({
        y: a.y, draw: () => Art().drawIceArch(ctx, a.x, a.y, a.s, this.time)
      }));
      (lvl.lollipopLamps || []).forEach((l) => items.push({
        y: l.y, draw: () => Art().drawLollipopLamp(ctx, l.x, l.y, litRatio, this.time)
      }));
      this.lights.forEach((l) => items.push({
        y: l.y,
        draw: () => {
          if (l.kind === 'lantern') Art().drawLantern(ctx, l.x, l.y, l.lit ? 1 : 0, this.time);
          else if (l.kind === 'runestone') Art().drawRunestone(ctx, l.x, l.y, l.lit ? 1 : 0, l.color, this.time);
          else Art().drawBrazier(ctx, l.x, l.y, l.lit ? 1 : 0, l.color, this.time);
        }
      }));
      if (this.station) items.push({ y: this.station.y, draw: () => Art().drawMiniGameStation(ctx, this.station, this.time) });
      this.gifts.filter((g) => !g.collected).forEach((g) => items.push({ y: g.y, draw: () => Art().drawGift(ctx, g, this.time) }));
      this.stars.filter((s) => !s.collected && s.revealed).forEach((s) => items.push({ y: s.y, draw: () => Art().drawStarCollectible(ctx, s, this.time) }));
      this.snowballs.forEach((sb) => items.push({ y: sb.y, draw: () => Art().drawSnowballPuzzle(ctx, sb, this.time) }));
      this.npcs.forEach((n) => items.push({ y: n.y, draw: () => Art().drawNPC(ctx, n, this.time) }));
      items.push({ y: this.player.y, draw: () => Art().drawPlayer(ctx, this.player, this.time) });

      items.sort((a, b) => a.y - b.y);
      for (const it of items) it.draw();

      // 7. Particles & floating rewards
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / (pt.maxLife || 1));
        ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = Math.min(1, ft.life);
        ctx.font = 'bold 17px Quicksand, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(10, 18, 42, 0.85)';
        ctx.lineWidth = 4;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = '#fff3b8';
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;

      // 8. Awakening Wave golden ripple
      if (this.awakeningWave) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 232, 145, 0.9)';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.arc(this.awakeningWave.x, this.awakeningWave.y, this.awakeningWave.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      // 9. Atmospheric cozy twilight tint (brightens gloriously as magic rises!)
      const darkAlpha = Math.max(0.05, (lvl.theme.darkness || 0.45) * (1 - this.magicLevel * 0.82));
      if (darkAlpha > 0.04) {
        ctx.save();
        ctx.fillStyle = `rgba(9, 20, 48, ${darkAlpha})`;
        ctx.fillRect(0, 0, this.w, this.h);
        // Punch warm radial light around Noelle's screen position
        const px = this.player.x - this.cam.x;
        const py = this.player.y - this.cam.y - 20;
        Art().drawGlow(ctx, 'gold', px, py, 200, 0.24 * (1 - this.magicLevel * 0.5));
        ctx.restore();
      }

      // 10. Gentle aurora band at very top & falling snow
      Art().drawAurora(ctx, this.w, 220, this.time, 0.25 + this.magicLevel * 0.75, lvl.theme.aurora);
      Art().drawSnowLayer(ctx, this.w, this.h, this.snow);
    },

    loop(ts) {
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.update(dt);
      this.render();
      this.raf = requestAnimationFrame((next) => this.loop(next));
    }
  };
