/**
 * Toon Reel: The Lost Reel - Particle & Visual FX System
 * Handles vintage film dust, scratches, magical star sparks,
 * ink splashes, thinner fizz bubbles, and cartoon comic impact puffs!
 */

class ToonParticleSystem {
  constructor() {
    this.particles = [];
    this.comicTexts = [];
  }

  update(dt) {
    // Update active particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.gravity || 0) * dt;

      if (p.rotSpeed) {
        p.rotation += p.rotSpeed * dt;
      }
      p.scale = Math.max(0, p.scale + (p.scaleSpeed || 0) * dt);
    }

    // Update comic text popups ("POW!", "SQUEAK!", "ZAP!", "BOING!")
    for (let i = this.comicTexts.length - 1; i >= 0; i--) {
      const ct = this.comicTexts[i];
      ct.life -= dt;
      if (ct.life <= 0) {
        this.comicTexts.splice(i, 1);
        continue;
      }
      ct.y += ct.vy * dt;
      ct.scale = Math.min(1.3, ct.scale + dt * 3.5);
    }
  }

  draw(ctx, era) {
    // Draw Particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const alpha = Math.min(1, p.life / p.maxLife);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      if (p.rotation) ctx.rotate(p.rotation);

      if (p.type === 'star') {
        // Magical 1940s star particle
        ctx.fillStyle = p.color || '#ffd166';
        this.drawStarPath(ctx, 0, 0, p.size * p.scale, 4);
      } else if (p.type === 'ink') {
        // Modern/Dark Ink Splat
        ctx.fillStyle = p.color || '#0a080c';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * p.scale, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'thinner') {
        // Green Solvent Bubble
        ctx.strokeStyle = '#52b788';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * p.scale, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === 'paint') {
        // Glowing cyan paint droplet
        ctx.fillStyle = '#00f5d4';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * p.scale, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'steam') {
        // 1928 Cartoon steam puff
        ctx.fillStyle = era === '1928' ? '#d8ceb9' : '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * p.scale, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Default circle
        ctx.fillStyle = p.color || '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * p.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // Draw Comic Text Popups
    for (let i = 0; i < this.comicTexts.length; i++) {
      const ct = this.comicTexts[i];
      const alpha = Math.min(1, ct.life / 0.3);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ct.x, ct.y);
      ctx.scale(ct.scale, ct.scale);

      // Starburst comic bubble
      ctx.fillStyle = '#ffd166';
      this.drawStarPath(ctx, 0, 0, 26, 8);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Bold Comic Text
      ctx.font = '900 13px "Fredoka One", cursive, sans-serif';
      ctx.fillStyle = ct.color || '#d90429';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ct.text, 0, 0);

      ctx.restore();
    }
  }

  // Draw vintage celluloid film scratches directly into screen coordinates
  drawFilmArtifacts(ctx, width, height, era) {
    if (era !== '1928') return;

    // Random vertical film scratches
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 220, 190, 0.22)';
    ctx.lineWidth = 1;

    for (let i = 0; i < 3; i++) {
      if (Math.random() < 0.4) {
        const sx = Math.random() * width;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx + (Math.random() - 0.5) * 4, height);
        ctx.stroke();
      }
    }

    // Random black dust specks
    ctx.fillStyle = 'rgba(10, 8, 6, 0.4)';
    for (let i = 0; i < 4; i++) {
      const dx = Math.random() * width;
      const dy = Math.random() * height;
      const dr = Math.random() * 2 + 1;
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Emitters
  spawnMagicStars(x, y, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 120;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        gravity: 60,
        type: 'star',
        color: ['#ffd166', '#ffbe0b', '#ffffff', '#00f5d4'][Math.floor(Math.random() * 4)],
        size: 5 + Math.random() * 4,
        scale: 1,
        scaleSpeed: -0.8,
        life: 0.6 + Math.random() * 0.4,
        maxLife: 1.0,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 10
      });
    }
  }

  spawnInkSplatter(x, y, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 140;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        gravity: 280,
        type: 'ink',
        color: '#08050a',
        size: 3 + Math.random() * 5,
        scale: 1,
        scaleSpeed: -0.6,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8
      });
    }
  }

  spawnPaintSplash(x, y, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() - 0.5) * Math.PI;
      const speed = 50 + Math.random() * 100;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        gravity: 180,
        type: 'paint',
        size: 4 + Math.random() * 3,
        scale: 1,
        scaleSpeed: -0.5,
        life: 0.4 + Math.random() * 0.3,
        maxLife: 0.7
      });
    }
  }

  spawnThinnerFizz(x, y, count = 8) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 30,
        vy: -40 - Math.random() * 50,
        gravity: -20, // Rises like carbonated bubbles!
        type: 'thinner',
        size: 3 + Math.random() * 3,
        scale: 1,
        scaleSpeed: -0.6,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8
      });
    }
  }

  spawnSteamPuffs(x, y, count = 5) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y,
        vx: (Math.random() - 0.5) * 25,
        vy: -50 - Math.random() * 60,
        gravity: -15,
        type: 'steam',
        size: 6 + Math.random() * 6,
        scale: 0.8,
        scaleSpeed: 0.8,
        life: 0.6 + Math.random() * 0.4,
        maxLife: 1.0
      });
    }
  }

  spawnComicText(x, y, text, color = '#d90429') {
    this.comicTexts.push({
      x,
      y: y - 10,
      text,
      color,
      vy: -35,
      scale: 0.3,
      life: 0.75
    });
  }

  drawStarPath(ctx, x, y, r, points) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const radius = (i % 2 === 0) ? r : r * 0.45;
      const angle = (i * Math.PI) / points;
      const sx = x + Math.cos(angle) * radius;
      const sy = y + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
  }
}

window.toonParticles = new ToonParticleSystem();
