/* ==========================================================================
   art.js – Disney-Storybook Procedural 2D Canvas Renderer
   Pre-rendered glow blooms, painterly winter props, auroras & animated characters
   ========================================================================== */
export const Art = {
    glows: {},

    init() {
      if (this.glows.warm) return;
      this.glows.warm = this.makeGlow('rgba(255, 224, 140, 0.95)', 'rgba(255, 168, 56, 0.36)', 'rgba(255, 120, 20, 0)');
      this.glows.gold = this.makeGlow('rgba(255, 245, 185, 0.98)', 'rgba(246, 201, 99, 0.42)', 'rgba(246, 175, 40, 0)');
      this.glows.ice = this.makeGlow('rgba(220, 248, 255, 0.92)', 'rgba(110, 208, 255, 0.34)', 'rgba(60, 150, 255, 0)');
      this.glows.pink = this.makeGlow('rgba(255, 232, 242, 0.9)', 'rgba(248, 154, 198, 0.34)', 'rgba(220, 90, 160, 0)');
      this.glows.emerald = this.makeGlow('rgba(205, 255, 230, 0.92)', 'rgba(60, 215, 155, 0.36)', 'rgba(20, 160, 100, 0)');
      this.glows.crimson = this.makeGlow('rgba(255, 215, 215, 0.88)', 'rgba(230, 72, 82, 0.32)', 'rgba(180, 20, 40, 0)');
    },

    makeGlow(c0, c1, c2) {
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 160;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(80, 80, 2, 80, 80, 78);
      grad.addColorStop(0, c0);
      grad.addColorStop(0.32, c1);
      grad.addColorStop(1, c2);
      g.fillStyle = grad;
      g.fillRect(0, 0, 160, 160);
      return c;
    },

    drawGlow(ctx, kind, x, y, radius, alpha) {
      const sprite = this.glows[kind] || this.glows.warm;
      if (!sprite) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha === undefined ? 0.65 : alpha));
      ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
      ctx.restore();
    },

    drawStarPath(ctx, cx, cy, outerR, innerR, points) {
      const pts = points || 5;
      ctx.beginPath();
      for (let i = 0; i < pts * 2; i++) {
        const ang = (i * Math.PI) / pts - Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    },

    drawRoundedRect(ctx, x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    },

    // ============ AURORA & NIGHT SKY ============
    drawAurora(ctx, w, h, time, intensity, colors) {
      const pal = colors || ['rgba(80, 240, 190, 0.24)', 'rgba(130, 195, 255, 0.22)', 'rgba(220, 145, 255, 0.16)'];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let band = 0; band < 3; band++) {
        const yBase = h * (0.14 + band * 0.08);
        const grad = ctx.createLinearGradient(0, yBase - 60, 0, yBase + 95);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.5, pal[band % pal.length]);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.globalAlpha = (0.45 + 0.55 * intensity) * (0.85 - band * 0.15);
        ctx.beginPath();
        ctx.moveTo(0, yBase + 110);
        for (let x = 0; x <= w; x += 48) {
          const wave = Math.sin(x * 0.0045 + time * (0.35 + band * 0.1) + band * 2.1) * 28
            + Math.cos(x * 0.009 - time * 0.25 + band) * 14;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(w, yBase + 120);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },

    // ============ PANORAMIC ANIMATED MENU BACKDROP ============
    drawMenuPanorama(ctx, w, h, time, snow) {
      this.init();
      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#040a1a');
      sky.addColorStop(0.38, '#0c2046');
      sky.addColorStop(0.72, '#1d3c72');
      sky.addColorStop(1, '#314f86');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Twinkling sky stars
      ctx.save();
      for (let i = 0; i < 85; i++) {
        const sx = ((i * 197.3) % 1000) / 1000 * w;
        const sy = ((i * 131.7) % 520) / 1000 * h;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * (1.2 + (i % 5) * 0.3) + i));
        const r = (i % 7 === 0) ? 2.2 : 1.15;
        ctx.fillStyle = i % 9 === 0 ? '#ffe9a8' : '#e6f5ff';
        ctx.globalAlpha = tw;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Aurora
      this.drawAurora(ctx, w, h, time, 0.85);

      // Radiant full moon
      const moonX = w * 0.78;
      const moonY = h * 0.2;
      const moonR = Math.min(w, h) * 0.085;
      this.drawGlow(ctx, 'gold', moonX, moonY, moonR * 3.1, 0.34);
      const mg = ctx.createRadialGradient(moonX - moonR * 0.25, moonY - moonR * 0.2, moonR * 0.1, moonX, moonY, moonR);
      mg.addColorStop(0, '#fffdf2');
      mg.addColorStop(0.75, '#f8e6b4');
      mg.addColorStop(1, '#d8be80');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // Flying Santa sleigh silhouette crossing the moonlit sky
      const sleighProg = ((time * 0.045) % 1.35) - 0.18;
      const sleighX = sleighProg * w;
      const sleighY = h * 0.22 + Math.sin(time * 2.2) * 10 - (sleighProg - 0.5) * 32;
      this.drawFlyingSleigh(ctx, sleighX, sleighY, Math.min(1, Math.max(0.55, w / 1200)), time);

      // Far snowy mountains
      ctx.fillStyle = '#12274b';
      ctx.beginPath();
      ctx.moveTo(0, h);
      const pts = [0, 0.14, 0.28, 0.44, 0.56, 0.72, 0.86, 1];
      const hts = [0.68, 0.56, 0.64, 0.49, 0.59, 0.52, 0.63, 0.66];
      for (let i = 0; i < pts.length; i++) ctx.lineTo(w * pts[i], h * hts[i]);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Starlight Castle silhouette on center-left ridge
      const cx = w * 0.22;
      const cy = h * 0.56;
      this.drawCastleSilhouette(ctx, cx, cy, Math.min(1.15, w / 1000), time);

      // Mid snowy hills
      const hillGrad = ctx.createLinearGradient(0, h * 0.58, 0, h);
      hillGrad.addColorStop(0, '#c8e0f5');
      hillGrad.addColorStop(0.35, '#8ab0d6');
      hillGrad.addColorStop(1, '#314f7c');
      ctx.fillStyle = hillGrad;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.25, h * 0.61, w * 0.52, h * 0.71);
      ctx.quadraticCurveTo(w * 0.78, h * 0.6, w, h * 0.7);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Distant cozy village silhouettes
      const vx = w * 0.74;
      const vy = h * 0.69;
      this.drawCottage(ctx, vx - 75, vy + 10, 0.62, 1, time);
      this.drawCottage(ctx, vx + 30, vy + 18, 0.72, 1, time);
      this.drawPineTree(ctx, vx - 140, vy + 16, 0.85, 1, time, true);
      this.drawPineTree(ctx, vx + 112, vy + 12, 0.92, 1, time, true);

      // Foreground snowbank
      const fg = ctx.createLinearGradient(0, h * 0.76, 0, h);
      fg.addColorStop(0, '#f2f7fd');
      fg.addColorStop(0.55, '#c4dbf0');
      fg.addColorStop(1, '#6f92bc');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.82);
      ctx.bezierCurveTo(w * 0.28, h * 0.74, w * 0.68, h * 0.88, w, h * 0.77);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Foreground decorated framing trees
      this.drawPineTree(ctx, w * 0.08, h * 0.92, 1.35, 1, time, true);
      this.drawPineTree(ctx, w * 0.16, h * 0.97, 1.0, 1, time, true);
      this.drawPineTree(ctx, w * 0.9, h * 0.93, 1.4, 1, time, true);
      this.drawPineTree(ctx, w * 0.82, h * 0.98, 0.95, 1, time, true);

      // Glowing Snowman greeting at bottom left
      this.drawNPC(ctx, { type: 'snowman', x: w * 0.26, y: h * 0.92 }, time, 0.9);
      this.drawLantern(ctx, w * 0.72, h * 0.88, 1, time);

      // Falling snow
      this.drawSnowLayer(ctx, w, h, snow);
    },

    drawFlyingSleigh(ctx, x, y, scale, time) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Golden stardust trail
      for (let i = 1; i <= 14; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,232,140,0.65)' : 'rgba(200,240,255,0.45)';
        const tx = -i * 12;
        const ty = Math.sin(time * 6 + i) * 4 + i * 0.5;
        ctx.globalAlpha = Math.max(0, 0.8 - i * 0.055);
        ctx.beginPath();
        ctx.arc(tx, ty, 3 - i * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Reins
      ctx.strokeStyle = 'rgba(246, 201, 99, 0.7)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(14, -4);
      ctx.quadraticCurveTo(42, 4, 92, -6);
      ctx.stroke();

      // Two reindeer silhouettes
      [54, 88].forEach((rx, idx) => {
        const gallop = Math.sin(time * 9 + idx * 1.4) * 5;
        ctx.fillStyle = '#0e1830';
        ctx.beginPath();
        ctx.ellipse(rx, -2 + gallop * 0.3, 12, 6, -0.1, 0, Math.PI * 2);
        ctx.fill();
        // Neck & head
        ctx.beginPath();
        ctx.arc(rx + 12, -10 + gallop * 0.25, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // Antlers
        ctx.strokeStyle = '#0e1830';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rx + 11, -13);
        ctx.lineTo(rx + 8, -21);
        ctx.moveTo(rx + 12, -13);
        ctx.lineTo(rx + 16, -20);
        ctx.stroke();
        // Legs
        ctx.beginPath();
        ctx.moveTo(rx - 6, 3);
        ctx.lineTo(rx - 10 + gallop, 11);
        ctx.moveTo(rx + 6, 3);
        ctx.lineTo(rx + 10 - gallop, 11);
        ctx.stroke();
        if (idx === 1) {
          // Rudolph warm red glow!
          ctx.fillStyle = '#ff5460';
          ctx.beginPath();
          ctx.arc(rx + 16, -10 + gallop * 0.25, 2.2, 0, Math.PI * 2);
          ctx.fill();
          this.drawGlow(ctx, 'crimson', rx + 16, -10 + gallop * 0.25, 10, 0.7);
        }
      });

      // Sleigh body
      ctx.fillStyle = '#7a1220';
      ctx.beginPath();
      ctx.moveTo(-24, -4);
      ctx.quadraticCurveTo(-18, 12, 16, 10);
      ctx.lineTo(24, -2);
      ctx.quadraticCurveTo(10, 2, -2, -2);
      ctx.lineTo(-14, -14);
      ctx.quadraticCurveTo(-24, -14, -24, -4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f6c963';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-24, 14);
      ctx.quadraticCurveTo(0, 16, 28, 12);
      ctx.stroke();
      // Santa silhouette
      ctx.fillStyle = '#b91f30';
      ctx.beginPath();
      ctx.arc(-2, -11, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9d6';
      ctx.beginPath();
      ctx.arc(0, -19, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawCastleSilhouette(ctx, x, y, scale, time) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Spire glow behind
      this.drawGlow(ctx, 'gold', 0, -155, 76, 0.42 + Math.sin(time * 2) * 0.08);
      this.drawGlow(ctx, 'ice', 0, -45, 95, 0.25);

      ctx.fillStyle = '#1b2e59';
      // Base keep
      ctx.fillRect(-68, -60, 136, 95);
      // Left & right towers
      ctx.fillRect(-84, -102, 32, 137);
      ctx.fillRect(52, -102, 32, 137);
      // Center tall tower
      ctx.fillRect(-28, -124, 56, 159);

      // Steep fairy-tale blue roofs
      ctx.fillStyle = '#244682';
      const drawRoof = (cx, topY, baseY, halfW) => {
        ctx.beginPath();
        ctx.moveTo(cx, topY);
        ctx.lineTo(cx - halfW, baseY);
        ctx.lineTo(cx + halfW, baseY);
        ctx.closePath();
        ctx.fill();
        // Snow rim
        ctx.strokeStyle = 'rgba(220, 240, 255, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - halfW, baseY);
        ctx.lineTo(cx + halfW, baseY);
        ctx.stroke();
      };
      drawRoof(-68, -152, -102, 22);
      drawRoof(68, -152, -102, 22);
      drawRoof(0, -196, -124, 34);

      // Grand glowing windows
      ctx.fillStyle = '#ffe294';
      const wins = [[-68, -78], [68, -78], [-42, -32], [42, -32], [0, -90]];
      wins.forEach(([wx, wy]) => {
        ctx.beginPath();
        ctx.arc(wx, wy, 5.5, Math.PI, 0);
        ctx.lineTo(wx + 5.5, wy + 12);
        ctx.lineTo(wx - 5.5, wy + 12);
        ctx.closePath();
        ctx.fill();
      });

      // Grand Christmas Star floating above spire
      const sy = -212 + Math.sin(time * 2.4) * 4;
      ctx.fillStyle = '#fff3b8';
      this.drawStarPath(ctx, 0, sy, 14, 5, 8);
      ctx.fill();
      ctx.restore();
    },

    // ============ WORLD PROPS (Y-SORTED) ============
    drawPineTree(ctx, x, y, scale, lit, time, hasLights) {
      const s = scale || 1;
      const sway = Math.sin(time * 1.4 + x * 0.03) * 2.2 * s;
      ctx.save();
      ctx.translate(x, y);

      // Ground shadow
      ctx.fillStyle = 'rgba(18, 38, 72, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 4 * s, 32 * s, 11 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.fillStyle = '#4e3120';
      ctx.fillRect(-7 * s, -16 * s, 14 * s, 20 * s);

      // 3 layered emerald boughs with snow caps
      const tiers = [
        { y: -14 * s, w: 38 * s, h: 42 * s, col: '#134c38', col2: '#1f6e52' },
        { y: -40 * s, w: 31 * s, h: 38 * s, col: '#165842', col2: '#257d5e' },
        { y: -64 * s, w: 22 * s, h: 34 * s, col: '#1b664b', col2: '#2d8e6b' }
      ];
      tiers.forEach((t, idx) => {
        const sw = sway * (idx + 1) * 0.4;
        const g = ctx.createLinearGradient(-t.w, t.y, t.w, t.y - t.h);
        g.addColorStop(0, t.col);
        g.addColorStop(1, t.col2);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(sw, t.y - t.h);
        ctx.quadraticCurveTo(-t.w * 0.4, t.y - t.h * 0.3, -t.w + sw * 0.2, t.y);
        ctx.quadraticCurveTo(0, t.y + 8 * s, t.w + sw * 0.2, t.y);
        ctx.quadraticCurveTo(t.w * 0.4, t.y - t.h * 0.3, sw, t.y - t.h);
        ctx.closePath();
        ctx.fill();

        // Thick velvety snow cap on top edge
        ctx.fillStyle = lit > 0.5 ? '#fdfeff' : '#d6e6f5';
        ctx.beginPath();
        ctx.moveTo(sw, t.y - t.h);
        ctx.quadraticCurveTo(-t.w * 0.36, t.y - t.h * 0.62, -t.w * 0.72 + sw * 0.3, t.y - t.h * 0.32);
        ctx.quadraticCurveTo(-t.w * 0.25, t.y - t.h * 0.44, sw, t.y - t.h * 0.26);
        ctx.quadraticCurveTo(t.w * 0.25, t.y - t.h * 0.44, t.w * 0.72 + sw * 0.3, t.y - t.h * 0.32);
        ctx.quadraticCurveTo(t.w * 0.36, t.y - t.h * 0.62, sw, t.y - t.h);
        ctx.closePath();
        ctx.fill();
      });

      // Twinkling Christmas lights when lit!
      if (hasLights && lit > 0.1) {
        const bulbCols = ['#ffd966', '#ff5b6b', '#7be8ff', '#ff99cc'];
        const bulbs = [
          [-20, -20], [-6, -16], [10, -18], [22, -23],
          [-15, -45], [0, -42], [14, -46],
          [-8, -70], [8, -71]
        ];
        ctx.save();
        ctx.globalAlpha = Math.min(1, lit);
        bulbs.forEach(([bx, by], i) => {
          const tw = 0.55 + 0.45 * Math.sin(time * 3.5 + i * 1.1 + x * 0.05);
          ctx.fillStyle = bulbCols[i % bulbCols.length];
          ctx.beginPath();
          ctx.arc(bx * s + sway * 0.4, by * s, (2.6 + tw * 1.1) * s, 0, Math.PI * 2);
          ctx.fill();
          if (tw > 0.8) {
            this.drawGlow(ctx, i % 2 === 0 ? 'gold' : 'ice', bx * s + sway * 0.4, by * s, 9 * s, 0.35 * lit);
          }
        });
        ctx.restore();
      }
      ctx.restore();
    },

    drawGrandTree(ctx, x, y, lit, time) {
      ctx.save();
      ctx.translate(x, y);
      if (lit > 0.15) {
        this.drawGlow(ctx, 'gold', 0, -90, 145 * (0.6 + 0.5 * lit), 0.38 * lit);
      }
      // Shadow
      ctx.fillStyle = 'rgba(15, 32, 62, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 10, 68, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk & decorative skirt
      ctx.fillStyle = '#5a331d';
      ctx.fillRect(-14, -22, 28, 30);
      ctx.fillStyle = '#9e1c2a';
      ctx.beginPath();
      ctx.ellipse(0, 6, 46, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      const tiers = [
        { y: -16, w: 72, h: 64 },
        { y: -56, w: 58, h: 58 },
        { y: -96, w: 44, h: 52 },
        { y: -130, w: 28, h: 46 }
      ];
      tiers.forEach((t) => {
        const g = ctx.createLinearGradient(-t.w, t.y, t.w, t.y - t.h);
        g.addColorStop(0, '#0e4a35');
        g.addColorStop(0.55, '#1b7a58');
        g.addColorStop(1, '#26946b');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, t.y - t.h);
        ctx.quadraticCurveTo(-t.w * 0.45, t.y - t.h * 0.25, -t.w, t.y);
        ctx.quadraticCurveTo(0, t.y + 18, t.w, t.y);
        ctx.quadraticCurveTo(t.w * 0.45, t.y - t.h * 0.25, 0, t.y - t.h);
        ctx.closePath();
        ctx.fill();

        // Garland swag
        ctx.strokeStyle = lit > 0.2 ? '#f7d16c' : 'rgba(180,195,215,0.4)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-t.w * 0.68, t.y - 14);
        ctx.quadraticCurveTo(0, t.y + 12, t.w * 0.68, t.y - 14);
        ctx.stroke();
      });

      // Ornaments
      const ornCols = ['#e63b4b', '#f8cf5f', '#72d9ff', '#ff9ec9', '#ffffff'];
      const pts = [
        [-42, -22], [-18, -14], [12, -16], [40, -24],
        [-34, -60], [-8, -54], [22, -58], [38, -64],
        [-22, -98], [4, -96], [24, -104],
        [-10, -134], [12, -136]
      ];
      pts.forEach(([ox, oy], i) => {
        ctx.fillStyle = ornCols[i % ornCols.length];
        ctx.beginPath();
        ctx.arc(ox, oy, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(ox - 1.5, oy - 1.5, 1.7, 0, Math.PI * 2);
        ctx.fill();
        if (lit > 0.25) {
          const pulse = 0.5 + 0.5 * Math.sin(time * 4 + i * 0.8);
          this.drawGlow(ctx, i % 3 === 0 ? 'gold' : (i % 3 === 1 ? 'crimson' : 'ice'), ox, oy, 14 * pulse + 8, 0.36 * lit);
        }
      });

      // Crowning Star
      const starY = -182 + Math.sin(time * 2.5) * 2;
      if (lit > 0.3) {
        this.drawGlow(ctx, 'gold', 0, starY, 38, 0.85 * lit);
      }
      ctx.fillStyle = lit > 0.3 ? '#fff3b8' : '#7385a3';
      this.drawStarPath(ctx, 0, starY, 16, 6.5, 5);
      ctx.fill();
      ctx.restore();
    },

    drawCottage(ctx, x, y, scale, lit, time) {
      const s = scale || 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);

      // Shadow
      ctx.fillStyle = 'rgba(14, 30, 60, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 74, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Chimney & puffing cozy smoke
      ctx.fillStyle = '#6c5a56';
      ctx.fillRect(28, -96, 18, 38);
      ctx.fillStyle = '#f2f7fc';
      ctx.fillRect(25, -100, 24, 6);
      for (let i = 0; i < 3; i++) {
        const p = (time * 0.45 + i * 0.33) % 1;
        ctx.fillStyle = `rgba(235, 244, 255, ${(1 - p) * 0.38})`;
        ctx.beginPath();
        ctx.arc(37 + Math.sin(time * 2 + i) * 7 + p * 14, -106 - p * 44, 6 + p * 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cozy cream-timber walls
      ctx.fillStyle = '#e8dcc8';
      this.drawRoundedRect(ctx, -56, -54, 112, 64, 4);
      ctx.fill();
      ctx.strokeStyle = '#63412b';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Timber beams
      ctx.strokeStyle = '#734d34';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-56, -24);
      ctx.lineTo(56, -24);
      ctx.moveTo(-26, -54);
      ctx.lineTo(-26, 10);
      ctx.moveTo(26, -54);
      ctx.lineTo(26, 10);
      ctx.stroke();

      // Wooden arched door & Christmas wreath
      ctx.fillStyle = '#7e242c';
      ctx.beginPath();
      ctx.arc(0, -14, 14, Math.PI, 0);
      ctx.lineTo(14, 10);
      ctx.lineTo(-14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#57331e';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Wreath
      ctx.strokeStyle = '#1f704e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -10, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e63b4b';
      ctx.beginPath();
      ctx.arc(0, -16, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Glowing mullioned windows
      const winAlpha = 0.25 + 0.75 * lit;
      [-40, 40].forEach((wx) => {
        if (lit > 0.2) this.drawGlow(ctx, 'warm', wx, -24, 34, 0.32 * lit);
        ctx.fillStyle = lit > 0.2 ? `rgba(255, 224, 130, ${winAlpha})` : '#324869';
        this.drawRoundedRect(ctx, wx - 11, -35, 22, 22, 3);
        ctx.fill();
        ctx.strokeStyle = '#593924';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(wx, -35); ctx.lineTo(wx, -13);
        ctx.moveTo(wx - 11, -24); ctx.lineTo(wx + 11, -24);
        ctx.stroke();
      });

      // Snow-covered pitched roof
      ctx.fillStyle = '#7c2128';
      ctx.beginPath();
      ctx.moveTo(0, -104);
      ctx.lineTo(-70, -48);
      ctx.lineTo(70, -48);
      ctx.closePath();
      ctx.fill();
      // Thick snow frosting layer
      ctx.fillStyle = '#f8fbff';
      ctx.beginPath();
      ctx.moveTo(0, -106);
      ctx.quadraticCurveTo(-36, -80, -72, -48);
      ctx.quadraticCurveTo(-52, -39, -36, -48);
      ctx.quadraticCurveTo(-18, -38, 0, -48);
      ctx.quadraticCurveTo(18, -38, 36, -48);
      ctx.quadraticCurveTo(52, -39, 72, -48);
      ctx.quadraticCurveTo(36, -80, 0, -106);
      ctx.closePath();
      ctx.fill();

      // Eave fairy lights
      if (lit > 0.15) {
        for (let i = -54; i <= 54; i += 18) {
          const tw = 0.5 + 0.5 * Math.sin(time * 4 + i * 0.2);
          ctx.fillStyle = (Math.abs(i) / 18) % 2 === 0 ? '#ffe07a' : '#ff6b78';
          ctx.globalAlpha = lit * (0.65 + 0.35 * tw);
          ctx.beginPath();
          ctx.arc(i, -45, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    },

    drawGingerbreadHouse(ctx, x, y, scale, lit, time) {
      const s = scale || 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);

      ctx.fillStyle = 'rgba(70, 28, 52, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 72, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Caramel gingerbread walls
      ctx.fillStyle = '#c47b3d';
      this.drawRoundedRect(ctx, -56, -54, 112, 64, 8);
      ctx.fill();
      ctx.strokeStyle = '#fff5ee';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Peppermint pillars
      [-54, 54].forEach((px) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px - 5, -52, 10, 62);
        ctx.fillStyle = '#e03e52';
        for (let sy = -50; sy < 8; sy += 14) {
          ctx.fillRect(px - 5, sy, 10, 6);
        }
      });

      // Heart window / gumdrop glow
      [-32, 32].forEach((wx) => {
        if (lit > 0.2) this.drawGlow(ctx, 'pink', wx, -24, 30, 0.35 * lit);
        ctx.fillStyle = lit > 0.2 ? '#ffe59c' : '#6f4259';
        ctx.beginPath();
        ctx.arc(wx, -24, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff8f2';
        ctx.lineWidth = 3;
        ctx.stroke();
      });

      // Arched frosting door
      ctx.fillStyle = '#8b2f45';
      ctx.beginPath();
      ctx.arc(0, -14, 14, Math.PI, 0);
      ctx.lineTo(14, 10);
      ctx.lineTo(-14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fff7f0';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Pink frosted roof
      ctx.fillStyle = '#f59bb8';
      ctx.beginPath();
      ctx.moveTo(0, -104);
      ctx.lineTo(-70, -48);
      ctx.lineTo(70, -48);
      ctx.closePath();
      ctx.fill();
      // White icing scallops
      ctx.fillStyle = '#fffdf9';
      for (let rx = -58; rx <= 58; rx += 19) {
        ctx.beginPath();
        ctx.arc(rx, -46, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      // Gumdrops along roof ridge
      const gCols = ['#ff596e', '#5ce0a8', '#ffe169', '#8cd4ff'];
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = gCols[(i + 6) % gCols.length];
        ctx.beginPath();
        ctx.arc(i * 15, -56 - (3 - Math.abs(i)) * 12, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Big lollipop heart atop gable
      ctx.fillStyle = '#ff6b8b';
      ctx.beginPath();
      ctx.arc(0, -110 + Math.sin(time * 2) * 1.5, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    },

    drawLantern(ctx, x, y, lit, time) {
      ctx.save();
      ctx.translate(x, y);
      // Shadow
      ctx.fillStyle = 'rgba(15, 32, 62, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 3, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Post
      ctx.fillStyle = '#2b3142';
      ctx.fillRect(-3, -52, 6, 54);
      ctx.fillRect(-7, -3, 14, 6);
      // Scroll arm
      ctx.strokeStyle = '#2b3142';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.quadraticCurveTo(0, -64, 10, -58);
      ctx.stroke();
      // Glass housing
      const flicker = 0.85 + 0.15 * Math.sin(time * 6 + x);
      if (lit > 0.1) {
        this.drawGlow(ctx, 'gold', 0, -56, 48 * flicker, 0.68 * lit);
      }
      ctx.fillStyle = lit > 0.1 ? '#ffeb9e' : '#3a4c6e';
      this.drawRoundedRect(ctx, -8, -66, 16, 20, 4);
      ctx.fill();
      ctx.strokeStyle = '#222836';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Cap
      ctx.fillStyle = '#222836';
      ctx.beginPath();
      ctx.moveTo(-11, -66);
      ctx.lineTo(0, -76);
      ctx.lineTo(11, -66);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },

    drawRunestone(ctx, x, y, lit, color, time) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(10, 26, 52, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      const glowKind = color === 'pink' ? 'pink' : (color === 'emerald' ? 'emerald' : (color === 'gold' ? 'gold' : 'ice'));
      if (lit > 0.1) {
        this.drawGlow(ctx, glowKind, 0, -24, 52 + Math.sin(time * 4) * 6, 0.62 * lit);
      }
      ctx.fillStyle = lit > 0.1 ? '#4e6791' : '#2e3f5c';
      ctx.beginPath();
      ctx.moveTo(-14, 4);
      ctx.lineTo(-18, -28);
      ctx.lineTo(0, -50);
      ctx.lineTo(18, -28);
      ctx.lineTo(14, 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = lit > 0.1 ? '#e2f6ff' : '#1b2638';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Engraved star rune
      const runeCol = lit > 0.1 ? (color === 'gold' ? '#ffe89c' : (color === 'pink' ? '#ffa6d4' : (color === 'emerald' ? '#7cf7c2' : '#9eeeff'))) : '#566d8e';
      ctx.fillStyle = runeCol;
      this.drawStarPath(ctx, 0, -24, 9, 3.5, 4);
      ctx.fill();
      ctx.restore();
    },

    drawBrazier(ctx, x, y, lit, realmColor, time) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(10, 20, 42, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, 5, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      // Gold marble pedestal
      ctx.fillStyle = '#d4c39c';
      ctx.fillRect(-14, -22, 28, 25);
      ctx.fillStyle = '#8b6a2c';
      ctx.beginPath();
      ctx.ellipse(0, -24, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      if (lit > 0.1) {
        const gKind = realmColor === 'emerald' ? 'emerald' : (realmColor === 'pink' ? 'pink' : (realmColor === 'ice' ? 'ice' : 'gold'));
        this.drawGlow(ctx, gKind, 0, -40, 62 + Math.sin(time * 5) * 8, 0.72 * lit);
        const fCol = realmColor === 'emerald' ? '#63f5b8' : (realmColor === 'pink' ? '#ff9ed0' : (realmColor === 'ice' ? '#8ce8ff' : '#ffd866'));
        const flicker = Math.sin(time * 8 + x) * 4;
        ctx.fillStyle = fCol;
        ctx.beginPath();
        ctx.moveTo(-12, -26);
        ctx.quadraticCurveTo(-14, -44, flicker * 0.4, -62 - flicker);
        ctx.quadraticCurveTo(14, -44, 12, -26);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fffdf0';
        ctx.beginPath();
        ctx.moveTo(-6, -26);
        ctx.quadraticCurveTo(0, -48 - flicker * 0.6, 6, -26);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },

    drawIceArch(ctx, x, y, scale, time) {
      const s = scale || 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      this.drawGlow(ctx, 'ice', 0, -46, 56, 0.25 + 0.08 * Math.sin(time * 2));
      ctx.strokeStyle = '#c8f2ff';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 44, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 48, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();
    },

    drawLollipopLamp(ctx, x, y, lit, time) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(80, 20, 50, 0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6f0';
      ctx.fillRect(-3.5, -52, 7, 54);
      ctx.fillStyle = '#e04258';
      for (let sy = -48; sy < -2; sy += 12) ctx.fillRect(-3.5, sy, 7, 5);
      if (lit > 0.1) this.drawGlow(ctx, 'pink', 0, -58, 38, 0.55 * lit);
      ctx.fillStyle = lit > 0.1 ? '#ff99c2' : '#9c6e85';
      ctx.beginPath();
      ctx.arc(0, -58, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -58, 7, 0.2, Math.PI * 1.6);
      ctx.stroke();
      ctx.restore();
    },

    drawGift(ctx, g, time) {
      const bob = Math.sin(time * 3.2 + g.x * 0.05) * 3.5;
      const pal = [
        { box: '#d63345', rib: '#ffd86b' },
        { box: '#238c63', rib: '#ff6e7f' },
        { box: '#f0b63d', rib: '#c22b38' },
        { box: '#e87dad', rib: '#fff6fa' }
      ][g.colorIdx % 4];
      ctx.save();
      ctx.translate(g.x, g.y);
      this.drawGlow(ctx, 'gold', 0, -10 + bob, 30, 0.34 + 0.16 * Math.sin(time * 4 + g.x));
      ctx.fillStyle = 'rgba(15, 32, 62, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(0, bob);
      // Box
      ctx.fillStyle = pal.box;
      this.drawRoundedRect(ctx, -13, -18, 26, 22, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Lid
      ctx.fillStyle = pal.box;
      this.drawRoundedRect(ctx, -15, -22, 30, 7, 3);
      ctx.fill();
      // Satin ribbon
      ctx.fillStyle = pal.rib;
      ctx.fillRect(-3, -22, 6, 26);
      ctx.fillRect(-13, -10, 26, 5);
      // Bow loops
      ctx.beginPath();
      ctx.ellipse(-6, -24, 6, 3.8, -0.4, 0, Math.PI * 2);
      ctx.ellipse(6, -24, 6, 3.8, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawStarCollectible(ctx, s, time) {
      const bob = Math.sin(time * 3.8 + s.x * 0.04) * 6;
      const rot = Math.sin(time * 1.8 + s.x) * 0.16;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.fillStyle = 'rgba(15, 32, 62, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 8, 12, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(0, -18 + bob);
      ctx.rotate(rot);
      this.drawGlow(ctx, 'gold', 0, 0, 44, 0.72 + 0.18 * Math.sin(time * 5));
      ctx.fillStyle = '#ffe999';
      ctx.strokeStyle = '#fffdf2';
      ctx.lineWidth = 2;
      this.drawStarPath(ctx, 0, 0, 17, 7, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },

    drawSnowballPuzzle(ctx, sb, time) {
      ctx.save();
      ctx.translate(sb.x, sb.y);
      if (sb.locked) this.drawGlow(ctx, 'gold', 0, -10, 34, 0.65);
      ctx.fillStyle = 'rgba(20, 50, 86, 0.26)';
      ctx.beginPath();
      ctx.ellipse(0, 6, sb.r * 0.95, sb.r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      const g = ctx.createRadialGradient(-sb.r * 0.3, -sb.r * 0.65, 3, 0, -sb.r * 0.4, sb.r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.7, '#d4ecff');
      g.addColorStop(1, '#8fb8df');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -sb.r * 0.42, sb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = sb.locked ? '#ffe07d' : '#a7d4f5';
      ctx.lineWidth = sb.locked ? 3 : 1.5;
      ctx.stroke();
      // Sparkle star emblem on snowball
      ctx.fillStyle = sb.locked ? '#ffd95e' : 'rgba(110, 195, 255, 0.7)';
      this.drawStarPath(ctx, 0, -sb.r * 0.42, 7 + Math.sin(time * 3) * 0.5, 2.8, 4);
      ctx.fill();
      ctx.restore();
    },

    drawSwitchTile(ctx, sw, time) {
      ctx.save();
      ctx.translate(sw.x, sw.y);
      if (sw.active) this.drawGlow(ctx, 'pink', 0, 0, 36, 0.55);
      ctx.fillStyle = sw.active ? '#ff99c2' : '#734b62';
      ctx.strokeStyle = sw.active ? '#fff8d4' : '#e0bfd2';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = sw.active ? '#fffdf0' : '#d6b6c9';
      this.drawStarPath(ctx, 0, -1, 10 + (sw.active ? Math.sin(time * 5) * 1.2 : 0), 4, 5);
      ctx.fill();
      ctx.restore();
    },

    drawStarSocket(ctx, sock, time) {
      ctx.save();
      ctx.translate(sock.x, sock.y);
      if (sock.filled) this.drawGlow(ctx, 'gold', 0, 0, 36, 0.55);
      ctx.strokeStyle = sock.filled ? '#ffe894' : 'rgba(110, 210, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.fillStyle = sock.filled ? 'rgba(255, 224, 120, 0.35)' : 'rgba(30, 80, 130, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e6f9ff';
      ctx.lineWidth = 1.5;
      this.drawStarPath(ctx, 0, 0, 10 + Math.sin(time * 3) * 1, 4, 5);
      ctx.stroke();
      ctx.restore();
    },

    drawMiniGameStation(ctx, st, time) {
      ctx.save();
      ctx.translate(st.x, st.y);
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.5);
      this.drawGlow(ctx, st.completed ? 'emerald' : 'gold', 0, -24, 52 + pulse * 10, st.completed ? 0.38 : 0.65);

      ctx.fillStyle = 'rgba(12, 26, 52, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pedestal
      ctx.fillStyle = '#6d4429';
      this.drawRoundedRect(ctx, -20, -20, 40, 24, 6);
      ctx.fill();
      ctx.strokeStyle = '#f6c963';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Floating icon orb
      const bob = Math.sin(time * 3) * 4;
      ctx.fillStyle = st.completed ? '#1f7a58' : '#b82535';
      ctx.beginPath();
      ctx.arc(0, -40 + bob, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffe59c';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.completed ? '✓' : (st.icon || '✦'), 0, -39 + bob);
      ctx.restore();
    },

    // ============ CHARACTERS ============
    drawPlayer(ctx, p, time) {
      const moving = Math.hypot(p.vx, p.vy) > 10;
      const bounce = moving ? Math.abs(Math.sin(p.walkPhase * 2)) * 5 : Math.sin(time * 3) * 1.4;
      const swing = moving ? Math.sin(p.walkPhase * 2) * 5 : 0;
      const f = p.facing || 1;

      ctx.save();
      ctx.translate(p.x, p.y);

      // Warm lantern glow on ground around Noelle
      this.drawGlow(ctx, 'gold', f * 18, -16, 76 + Math.sin(time * 5) * 5, 0.34);

      // Shadow
      ctx.fillStyle = 'rgba(12, 24, 52, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trailing crimson/gold scarf physics
      if (p.scarf && p.scarf.length > 1) {
        ctx.strokeStyle = '#e0424e';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(p.scarf[0].x - p.x, p.scarf[0].y - p.y - 24 - bounce);
        for (let i = 1; i < p.scarf.length; i++) {
          ctx.lineTo(p.scarf[i].x - p.x, p.scarf[i].y - p.y - 22 + i * 2);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffe082';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Little boots
      ctx.fillStyle = '#4e2b1d';
      ctx.beginPath();
      ctx.ellipse(-5 + swing * 0.6, 1 - Math.max(0, swing * 0.3), 4.5, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(5 - swing * 0.6, 1 + Math.min(0, swing * 0.3), 4.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(0, -bounce);

      // Crimson velvet hooded cloak body
      const cloakGrad = ctx.createLinearGradient(-14, -30, 14, -2);
      cloakGrad.addColorStop(0, '#e34252');
      cloakGrad.addColorStop(0.6, '#b81d2c');
      cloakGrad.addColorStop(1, '#7a0f1c');
      ctx.fillStyle = cloakGrad;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.quadraticCurveTo(-15, -18, -16, -2);
      ctx.quadraticCurveTo(0, 3, 16, -2);
      ctx.quadraticCurveTo(15, -18, 0, -34);
      ctx.closePath();
      ctx.fill();

      // Plush white fur cloak trim
      ctx.strokeStyle = '#fdfcff';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-15, -2);
      ctx.quadraticCurveTo(0, 3, 15, -2);
      ctx.stroke();

      // Head & hood
      ctx.fillStyle = '#b81d2c';
      ctx.beginPath();
      ctx.arc(0, -37, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9f5';
      ctx.beginPath();
      ctx.arc(0, -37, 11.5, 0, Math.PI * 2);
      ctx.fill();
      // Face
      ctx.fillStyle = '#ffdcc4';
      ctx.beginPath();
      ctx.arc(f * 2, -36, 9.2, 0, Math.PI * 2);
      ctx.fill();
      // Eyes & rosy cheeks
      ctx.fillStyle = '#241826';
      ctx.beginPath();
      ctx.arc(f * 2 - 3.2, -37, 1.5, 0, Math.PI * 2);
      ctx.arc(f * 2 + 3.2, -37, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(240, 115, 130, 0.55)';
      ctx.beginPath();
      ctx.arc(f * 2 - 5, -34.2, 2, 0, Math.PI * 2);
      ctx.arc(f * 2 + 5, -34.2, 2, 0, Math.PI * 2);
      ctx.fill();
      // Golden hood clasp & pom-pom
      ctx.fillStyle = '#ffe07d';
      ctx.beginPath();
      ctx.arc(0, -26, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fdfcff';
      ctx.beginPath();
      ctx.arc(-f * 9, -46, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Held Golden Lantern!
      const lx = f * 17;
      const ly = -16 + Math.sin(time * 4.5 + p.walkPhase) * 2;
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f * 10, -22);
      ctx.lineTo(lx, ly - 5);
      ctx.stroke();
      this.drawGlow(ctx, 'gold', lx, ly, 24, 0.85);
      ctx.fillStyle = '#fff0a8';
      this.drawRoundedRect(ctx, lx - 5, ly - 6, 10, 12, 3);
      ctx.fill();
      ctx.strokeStyle = '#6b4111';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    },

    drawNPC(ctx, npc, time, scaleOverride) {
      const s = scaleOverride || 1;
      const bob = Math.sin(time * 2.6 + npc.x * 0.05) * 2.2;
      ctx.save();
      ctx.translate(npc.x, npc.y);
      ctx.scale(s, s);

      ctx.fillStyle = 'rgba(12, 24, 52, 0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(0, -bob);

      if (npc.type === 'elf' || npc.type === 'baker') {
        const isBaker = npc.type === 'baker';
        // Tunic
        ctx.fillStyle = isBaker ? '#e87dad' : '#1f7a54';
        ctx.beginPath();
        ctx.moveTo(0, -28); ctx.lineTo(-12, -2); ctx.lineTo(12, -2); ctx.closePath();
        ctx.fill();
        // Apron or belt
        ctx.fillStyle = isBaker ? '#fff8f2' : '#d83846';
        ctx.fillRect(isBaker ? -6 : -9, -15, isBaker ? 12 : 18, isBaker ? 13 : 4);
        // Head
        ctx.fillStyle = '#ffdcc4';
        ctx.beginPath();
        ctx.arc(0, -34, 9.5, 0, Math.PI * 2);
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#241826';
        ctx.beginPath();
        ctx.arc(-3, -35, 1.4, 0, Math.PI * 2);
        ctx.arc(3, -35, 1.4, 0, Math.PI * 2);
        ctx.fill();
        // Hat
        if (isBaker) {
          ctx.fillStyle = '#fffdf8';
          ctx.beginPath();
          ctx.arc(-5, -45, 6, 0, Math.PI * 2);
          ctx.arc(0, -49, 7, 0, Math.PI * 2);
          ctx.arc(5, -45, 6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#1f7a54';
          ctx.beginPath();
          ctx.moveTo(-11, -40); ctx.lineTo(0, -58); ctx.lineTo(11, -40); ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffe07d';
          ctx.beginPath();
          ctx.arc(0, -58, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (npc.type === 'snowman') {
        ctx.fillStyle = '#f8fbff';
        ctx.beginPath();
        ctx.arc(0, -8, 14, 0, Math.PI * 2);
        ctx.arc(0, -25, 10.5, 0, Math.PI * 2);
        ctx.arc(0, -40, 8, 0, Math.PI * 2);
        ctx.fill();
        // Scarf
        ctx.strokeStyle = '#d63345';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-9, -32); ctx.lineTo(9, -32); ctx.lineTo(13, -22);
        ctx.stroke();
        // Carrot nose & eyes
        ctx.fillStyle = '#ff8b38';
        ctx.beginPath();
        ctx.moveTo(0, -40); ctx.lineTo(9, -38); ctx.lineTo(0, -37); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#202636';
        ctx.beginPath();
        ctx.arc(-3, -42, 1.4, 0, Math.PI * 2);
        ctx.arc(3, -42, 1.4, 0, Math.PI * 2);
        ctx.fill();
        // Top hat
        ctx.fillStyle = '#222b3e';
        ctx.fillRect(-10, -48, 20, 3);
        ctx.fillRect(-7, -60, 14, 13);
        ctx.fillStyle = '#d63345';
        ctx.fillRect(-7, -51, 14, 3);
      } else if (npc.type === 'reindeer') {
        ctx.fillStyle = '#996038';
        // Legs
        ctx.fillRect(-10, -10, 4, 12);
        ctx.fillRect(6, -10, 4, 12);
        // Body
        ctx.beginPath();
        ctx.ellipse(0, -16, 15, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        // Head
        ctx.beginPath();
        ctx.arc(10, -32, 8.5, 0, Math.PI * 2);
        ctx.fill();
        // Antlers with tiny glowing fairy lights
        ctx.strokeStyle = '#5c381f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(8, -38); ctx.lineTo(3, -52); ctx.moveTo(5, -45); ctx.lineTo(1, -47);
        ctx.moveTo(13, -38); ctx.lineTo(18, -52); ctx.moveTo(15, -45); ctx.lineTo(20, -47);
        ctx.stroke();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.arc(3, -52, 2.2, 0, Math.PI * 2);
        ctx.arc(18, -52, 2.2, 0, Math.PI * 2);
        ctx.fill();
        // Red collar + golden bell
        ctx.fillStyle = '#d63345';
        ctx.fillRect(4, -25, 11, 3.5);
        ctx.fillStyle = '#ffd86b';
        ctx.beginPath();
        ctx.arc(10, -21, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e63946';
        ctx.beginPath();
        ctx.arc(18, -32, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (npc.type === 'fairy') {
        const wingFlap = Math.sin(time * 12) * 0.28;
        this.drawGlow(ctx, 'ice', 0, -28, 34, 0.55);
        ctx.save();
        ctx.translate(0, -28 + Math.sin(time * 4) * 5);
        // Fluttering crystal wings
        ctx.fillStyle = 'rgba(195, 244, 255, 0.72)';
        ctx.save(); ctx.rotate(-0.4 + wingFlap);
        ctx.beginPath(); ctx.ellipse(-12, -4, 12, 6, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.save(); ctx.rotate(0.4 - wingFlap);
        ctx.beginPath(); ctx.ellipse(12, -4, 12, 6, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // Dress & head
        ctx.fillStyle = '#8ee2ff';
        ctx.beginPath();
        ctx.moveTo(0, -6); ctx.lineTo(-9, 12); ctx.lineTo(9, 12); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffe6d6';
        ctx.beginPath();
        ctx.arc(0, -10, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe599';
        this.drawStarPath(ctx, 0, -21, 4.5, 2, 4);
        ctx.fill();
        ctx.restore();
      } else if (npc.type === 'santa') {
        this.drawGlow(ctx, 'gold', 0, -26, 44, 0.35);
        // Boots
        ctx.fillStyle = '#1f181a';
        ctx.fillRect(-11, -3, 9, 6);
        ctx.fillRect(2, -3, 9, 6);
        // Grand crimson coat
        ctx.fillStyle = '#c41e30';
        ctx.beginPath();
        ctx.ellipse(0, -18, 17, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        // Belt & gold buckle
        ctx.fillStyle = '#20181c';
        ctx.fillRect(-16, -18, 32, 5);
        ctx.fillStyle = '#f8d264';
        ctx.fillRect(-5, -19, 10, 7);
        // Fur trim
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-14, -4); ctx.quadraticCurveTo(0, 1, 14, -4);
        ctx.stroke();
        // Head & jolly beard
        ctx.fillStyle = '#ffdac2';
        ctx.beginPath();
        ctx.arc(0, -39, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fdfcff';
        ctx.beginPath();
        ctx.arc(0, -31, 11, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#221824';
        ctx.beginPath();
        ctx.arc(-3.5, -41, 1.5, 0, Math.PI * 2);
        ctx.arc(3.5, -41, 1.5, 0, Math.PI * 2);
        ctx.fill();
        // Hat
        ctx.fillStyle = '#c41e30';
        ctx.beginPath();
        ctx.moveTo(-12, -45); ctx.lineTo(2, -62); ctx.lineTo(12, -45); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        this.drawRoundedRect(ctx, -13, -47, 26, 6, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(3, -62, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Friendly speech indicator dot when NPC has a quest/mini-game
      if (npc.dialogue && npc.showMarker !== false) {
        const my = (npc.type === 'santa' ? -72 : -62) + Math.sin(time * 4.5) * 3;
        ctx.fillStyle = '#ffe596';
        ctx.beginPath();
        ctx.arc(0, my, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4f2800';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(npc.miniGame ? '★' : '…', 0, my + 0.5);
      }

      ctx.restore();
    },

    drawSnowLayer(ctx, w, h, snow) {
      if (!snow) return;
      ctx.save();
      for (let i = 0; i < snow.length; i++) {
        const f = snow[i];
        ctx.fillStyle = f.tint || '#ffffff';
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    // ============ STORY INTRO PANEL ART ============
    drawStoryPanel(ctx, w, h, index, time) {
      this.init();
      ctx.clearRect(0, 0, w, h);
      const palettes = [
        ['#06112b', '#143266', '#2a4f8f'],
        ['#070f28', '#22386e', '#566494'],
        ['#091736', '#18406e', '#2f6a94'],
        ['#18153d', '#3e2d6b', '#6d4c85'],
        ['#0a1d3e', '#214c7e', '#4b7aa8']
      ];
      const pal = palettes[index % palettes.length];
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, pal[0]);
      sky.addColorStop(0.6, pal[1]);
      sky.addColorStop(1, pal[2]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Stars
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = '#fff6d6';
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.8 + i));
        ctx.beginPath();
        ctx.arc(((i * 149) % w), ((i * 73) % (h * 0.58)), (i % 5 === 0) ? 2.1 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      this.drawAurora(ctx, w, h, time, index === 1 ? 0.25 : 0.85);

      // Snowy ground
      ctx.fillStyle = '#dbeafa';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78);
      ctx.quadraticCurveTo(w * 0.5, h * 0.68, w, h * 0.79);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      ctx.fill();

      if (index === 0) {
        this.drawCastleSilhouette(ctx, w * 0.5, h * 0.73, 1.15, time);
        this.drawGrandTree(ctx, w * 0.18, h * 0.84, 1, time);
        this.drawCottage(ctx, w * 0.8, h * 0.82, 0.85, 1, time);
      } else if (index === 1) {
        // Shattering Frost Whisper Spell
        this.drawCastleSilhouette(ctx, w * 0.5, h * 0.75, 1.05, time);
        for (let i = 0; i < 7; i++) {
          const ang = (i / 7) * Math.PI * 2 + time * 0.4;
          const dist = 35 + ((time * 38 + i * 24) % 120);
          ctx.fillStyle = '#b8e8ff';
          this.drawStarPath(ctx, w * 0.5 + Math.cos(ang) * dist, h * 0.28 + Math.sin(ang) * dist * 0.6, 8, 3, 4);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(15, 34, 70, 0.42)';
        ctx.fillRect(0, 0, w, h);
      } else if (index === 2) {
        this.drawCottage(ctx, w * 0.24, h * 0.8, 0.9, 0.4, time);
        this.drawPineTree(ctx, w * 0.76, h * 0.82, 1.1, 0.7, time, true);
        this.drawLantern(ctx, w * 0.58, h * 0.84, 1, time);
        this.drawPlayer(ctx, { x: w * 0.46, y: h * 0.86, vx: 0, vy: 0, facing: 1, walkPhase: 0 }, time);
      } else if (index === 3) {
        this.drawGingerbreadHouse(ctx, w * 0.24, h * 0.82, 0.85, 1, time);
        this.drawPineTree(ctx, w * 0.78, h * 0.82, 1.05, 1, time, true);
        this.drawNPC(ctx, { type: 'elf', x: w * 0.4, y: h * 0.85, showMarker: false }, time, 1.1);
        this.drawNPC(ctx, { type: 'reindeer', x: w * 0.52, y: h * 0.86, showMarker: false }, time, 1.05);
        this.drawNPC(ctx, { type: 'fairy', x: w * 0.63, y: h * 0.84, showMarker: false }, time, 1.1);
        this.drawNPC(ctx, { type: 'santa', x: w * 0.5, y: h * 0.77, showMarker: false }, time, 1.0);
      } else {
        this.drawFlyingSleigh(ctx, w * 0.35 + Math.sin(time * 0.8) * 90, h * 0.3, 1.25, time);
        this.drawGrandTree(ctx, w * 0.5, h * 0.88, 1, time);
        this.drawGlow(ctx, 'gold', w * 0.5, h * 0.45, 170, 0.45);
        this.drawPlayer(ctx, { x: w * 0.33, y: h * 0.88, vx: 0, vy: 0, facing: 1, walkPhase: 0 }, time);
      }
    }
  };
