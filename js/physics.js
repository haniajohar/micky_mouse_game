/**
 * Toon Reel: The Lost Reel - Physics & Entity Simulation
 * Handles player movement, jumping, collisions, weapons,
 * Oswald companion AI / 2P mode, and boss mechanics
 */

class ToonPhysicsEngine {
  constructor() {
    this.gravity = 980; // px/s^2
  }

  // Update Player 1 (Mickey)
  updatePlayer(player, input, dt, level, audio, particles) {
    // Horizontal Movement
    let targetVx = 0;
    if (input.left) {
      targetVx = -player.speed;
      player.facing = -1;
    } else if (input.right) {
      targetVx = player.speed;
      player.facing = 1;
    }

    // Acceleration & Friction
    const accel = player.isGrounded ? 1800 : 900;
    if (targetVx !== 0) {
      player.vx += (targetVx - player.vx) * Math.min(1, accel * dt / player.speed);
    } else {
      const friction = player.isGrounded ? 1500 : 400;
      if (player.vx > 0) player.vx = Math.max(0, player.vx - friction * dt);
      else if (player.vx < 0) player.vx = Math.min(0, player.vx + friction * dt);
    }

    // Coyote Time & Jump Buffering
    if (player.isGrounded) {
      player.coyoteTimer = 0.12;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      player.jumpBufferTimer = 0.15;
    } else {
      player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
    }

    // Jump Execution
    if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
      player.vy = -player.jumpForce;
      player.isGrounded = false;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      audio.playSfx('jump');
    }

    // Variable jump height (releasing jump cuts upward velocity)
    if (!input.jump && player.vy < -150) {
      player.vy += 1200 * dt;
    }

    // Sorcerer Glide in 1940s Era
    if (player.era === '1940' && input.jump && player.vy > 0) {
      player.isGliding = true;
      player.vy = Math.min(player.vy, 85); // Gentle float descent
      if (Math.random() < 0.25) {
        particles.spawnMagicStars(player.x, player.y + 15, 2);
      }
    } else {
      player.isGliding = false;
    }

    // Apply Gravity
    if (!player.isGliding) {
      player.vy += this.gravity * dt;
    }

    // Cap fall speed
    player.vy = Math.min(player.vy, 750);

    // Integrate Position
    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // World Bounds
    player.x = Math.max(25, Math.min(level.width - 25, player.x));

    // Platform Collisions
    player.isGrounded = false;
    const pBox = { x: player.x - 14, y: player.y - 25, w: 28, h: 55 };

    for (const plat of level.platforms) {
      // Wireframe platform only solid if painted in Modern era
      if (plat.type === 'wireframe' && !plat.isPainted) continue;

      if (this.checkAABB(pBox, plat)) {
        // Landing on top of platform
        const prevBottom = player.y + 30 - player.vy * dt;
        if (prevBottom <= plat.y + 12 && player.vy >= 0) {
          player.y = plat.y - 30;
          player.vy = 0;
          player.isGrounded = true;
        } else if (player.vy < 0 && (player.y - 25) >= plat.y + plat.h - 10) {
          // Hitting ceiling
          player.y = plat.y + plat.h + 26;
          player.vy = 0;
        } else if (player.vx > 0 && player.x < plat.x) {
          // Left wall
          player.x = plat.x - 15;
          player.vx = 0;
        } else if (player.vx < 0 && player.x > plat.x + plat.w) {
          // Right wall
          player.x = plat.x + plat.w + 15;
          player.vx = 0;
        }
      }
    }

    // Interactive Props Collision (Trampolines, Whistles, Braziers, Reels)
    for (const prop of level.props) {
      if (prop.type === 'trampoline') {
        const tBox = { x: prop.x, y: prop.y, w: prop.w, h: prop.h };
        if (this.checkAABB(pBox, tBox) && player.vy > 0) {
          // Super Trampoline Boing!
          player.vy = prop.bouncePower || -700;
          player.isGrounded = false;
          audio.playSfx('land');
          particles.spawnComicText(player.x, player.y, 'BOING!', '#ff0054');
        }
      } else if (prop.type === 'film_reel' && !prop.collected) {
        const rDist = Math.hypot(player.x - prop.x, player.y - prop.y);
        if (rDist < 30) {
          prop.collected = true;
          player.filmReelsCollected++;
          audio.playSfx('collectReel');
          particles.spawnMagicStars(prop.x, prop.y, 12);
          particles.spawnComicText(prop.x, prop.y, '+1 REEL!', '#ffd166');
        }
      }
    }

    // Water Zone Drag / Buoyancy
    if (level.waterZones) {
      for (const wz of level.waterZones) {
        if (this.checkAABB(pBox, wz)) {
          // Slow down in water
          player.vy = Math.min(player.vy, 150);
          player.vx *= 0.88;
        }
      }
    }

    // Pit fall check
    if (player.y > level.height + 60) {
      this.damagePlayer(player, 1, audio, particles);
      player.x = level.spawnX;
      player.y = level.spawnY;
      player.vx = 0;
      player.vy = 0;
    }

    // Invulnerability timer
    if (player.invulnerableTimer > 0) {
      player.invulnerableTimer -= dt;
    }
  }

  // Update Oswald the Lucky Rabbit (AI Companion or Player 2)
  updateOswald(oswald, player, input2, dt, level, audio, particles) {
    if (oswald.isHumanControlled) {
      // Manual Player 2 Control
      let targetVx = 0;
      if (input2.left) {
        targetVx = -oswald.speed;
        oswald.facing = -1;
      } else if (input2.right) {
        targetVx = oswald.speed;
        oswald.facing = 1;
      }
      oswald.vx += (targetVx - oswald.vx) * 0.25;

      // Helicopter Ear Hover on Jump
      if (input2.jump) {
        if (oswald.vy > 0) {
          oswald.isHovering = true;
          oswald.vy = Math.min(oswald.vy, 90);
          if (Math.random() < 0.2) audio.playSfx('copter');
        } else if (oswald.isGrounded) {
          oswald.vy = -oswald.jumpForce;
          oswald.isGrounded = false;
          audio.playSfx('jump');
        }
      } else {
        oswald.isHovering = false;
      }

      // Zap Action
      if (input2.action1) {
        oswald.isZapping = true;
        this.performOswaldZap(oswald, level, audio, particles);
      } else {
        oswald.isZapping = false;
      }

    } else {
      // AI Companion Mode: Follow Mickey smartly!
      const distToMickey = player.x - oswald.x;
      const absDist = Math.abs(distToMickey);

      // Follow horizontally if too far
      if (absDist > 70) {
        const dir = Math.sign(distToMickey);
        oswald.facing = dir;
        oswald.vx = dir * oswald.speed * 0.9;
      } else {
        oswald.vx *= 0.8;
      }

      // Jump if Mickey is much higher or obstacle in path
      if ((player.y < oswald.y - 60 || absDist > 180) && oswald.isGrounded) {
        oswald.vy = -oswald.jumpForce;
        oswald.isGrounded = false;
      }

      // Helicopter Hover if falling
      if (oswald.vy > 100 && player.y < oswald.y) {
        oswald.isHovering = true;
        oswald.vy = 80;
      } else {
        oswald.isHovering = false;
      }

      // Auto-Zap nearby enemies or generators
      let targetFound = false;
      for (const e of level.enemies) {
        const eDist = Math.hypot(e.x - oswald.x, e.y - oswald.y);
        if (eDist < 140) {
          oswald.isZapping = true;
          oswald.facing = Math.sign(e.x - oswald.x);
          this.performOswaldZap(oswald, level, audio, particles);
          targetFound = true;
          break;
        }
      }
      if (!targetFound) {
        oswald.isZapping = false;
      }
    }

    // Apply gravity
    if (!oswald.isHovering) {
      oswald.vy += this.gravity * dt;
    }
    oswald.vy = Math.min(oswald.vy, 700);

    oswald.x += oswald.vx * dt;
    oswald.y += oswald.vy * dt;
    oswald.x = Math.max(20, Math.min(level.width - 20, oswald.x));

    // Oswald Platform collision
    oswald.isGrounded = false;
    const oBox = { x: oswald.x - 12, y: oswald.y - 25, w: 24, h: 50 };
    for (const plat of level.platforms) {
      if (plat.type === 'wireframe' && !plat.isPainted) continue;
      if (this.checkAABB(oBox, plat)) {
        const prevBottom = oswald.y + 25 - oswald.vy * dt;
        if (prevBottom <= plat.y + 12 && oswald.vy >= 0) {
          oswald.y = plat.y - 25;
          oswald.vy = 0;
          oswald.isGrounded = true;
        }
      }
    }
  }

  // Oswald Zap Action
  performOswaldZap(oswald, level, audio, particles) {
    if (Math.random() < 0.2) audio.playSfx('zap');
    const zapReach = 110;
    const zapX = oswald.x + oswald.facing * 30;
    const zapY = oswald.y - 10;

    // Check generators
    for (const prop of level.props) {
      if (prop.type === 'generator' && !prop.powered) {
        if (Math.hypot(prop.x - zapX, prop.y - zapY) < zapReach) {
          prop.powered = true;
          audio.playSfx('collectReel');
          particles.spawnComicText(prop.x, prop.y, 'POWERED!', '#00f5d4');
          // Power up linked bridges
          level.platforms.push({ x: 1220, y: 440, w: 90, h: 20, type: 'metal' });
        }
      }
    }

    // Zap enemies
    for (const e of level.enemies) {
      if (Math.hypot(e.x - zapX, e.y - zapY) < zapReach) {
        e.hp -= 0.5;
        particles.spawnComicText(e.x, e.y, 'ZAP!', '#00f5d4');
        if (e.hp <= 0) {
          particles.spawnInkSplatter(e.x, e.y, 8);
          audio.playSfx('enemySquash');
        }
      }
    }
  }

  // Primary Attack Handler for Mickey
  triggerPrimaryAction(player, level, audio, particles) {
    if (player.era === '1928') {
      // 1928: Rubber-Hose Stretch Punch!
      player.isStretching = true;
      player.stretchDist = 70;
      audio.playSfx('stretch');

      const fistX = player.x + player.facing * 90;
      const fistY = player.y;

      // Check enemy hit
      for (const e of level.enemies) {
        if (Math.hypot(e.x - fistX, e.y - fistY) < 45) {
          e.hp -= 1;
          audio.playSfx('enemySquash');
          particles.spawnComicText(e.x, e.y, 'POW!', '#ff0054');
          particles.spawnInkSplatter(e.x, e.y, 10);
        }
      }

      // Check boss hit
      if (level.boss && Math.hypot(level.boss.x - fistX, level.boss.y - fistY) < 80) {
        if (level.boss.phase === 1 && !level.boss.isInvulnerable) {
          level.boss.hp -= 5;
          audio.playSfx('enemySquash');
          particles.spawnComicText(level.boss.x, level.boss.y, 'WHAM!', '#ffd166');
          particles.spawnInkSplatter(level.boss.x, level.boss.y, 16);
        }
      }

      setTimeout(() => {
        player.isStretching = false;
        player.stretchDist = 0;
      }, 220);

    } else if (player.era === '1940') {
      // 1940s: Sorcerer Star Spark Projectile!
      audio.playSfx('magicSpark');
      particles.spawnMagicStars(player.x + player.facing * 20, player.y - 10, 6);

      // Light up braziers
      for (const prop of level.props) {
        if (prop.type === 'brazier' && !prop.lit) {
          if (Math.hypot(prop.x - (player.x + player.facing * 50), prop.y - player.y) < 70) {
            prop.lit = true;
            audio.playSfx('collectReel');
            particles.spawnMagicStars(prop.x, prop.y, 16);
            particles.spawnComicText(prop.x, prop.y, 'LIT!', '#ffd166');
          }
        }
      }

      // Damage enemies with star magic
      for (const e of level.enemies) {
        if (Math.hypot(e.x - (player.x + player.facing * 60), e.y - player.y) < 70) {
          e.hp -= 1;
          audio.playSfx('enemySquash');
          particles.spawnMagicStars(e.x, e.y, 10);
          particles.spawnComicText(e.x, e.y, 'SPARKLE!', '#ffd166');
        }
      }

      // Damage Boss Phase 2
      if (level.boss && Math.hypot(level.boss.x - player.x, level.boss.y - player.y) < 140) {
        if (level.boss.phase === 2 && !level.boss.isInvulnerable) {
          level.boss.hp -= 5;
          audio.playSfx('enemySquash');
          particles.spawnMagicStars(level.boss.x, level.boss.y, 16);
          particles.spawnComicText(level.boss.x, level.boss.y, 'MAGIC HIT!', '#ffd166');
        }
      }

    } else {
      // Modern: Magic Paintbrush (Paint)!
      player.isAttacking = true;
      player.attackType = 'paint';
      audio.playSfx('paint');
      particles.spawnPaintSplash(player.x + player.facing * 35, player.y, 8);

      // Materialize wireframe platforms
      for (const plat of level.platforms) {
        if (plat.type === 'wireframe' && !plat.isPainted) {
          if (Math.hypot((plat.x + plat.w / 2) - player.x, plat.y - player.y) < 130) {
            plat.isPainted = true;
            audio.playSfx('collectReel');
            particles.spawnPaintSplash(plat.x + plat.w / 2, plat.y, 16);
            particles.spawnComicText(plat.x + plat.w / 2, plat.y, 'PAINTED!', '#00f5d4');
          }
        }
      }

      // Modern paint hit on Boss Phase 3
      if (level.boss && Math.hypot(level.boss.x - player.x, level.boss.y - player.y) < 140) {
        if (level.boss.phase === 3 && level.boss.shieldDown) {
          level.boss.hp -= 6;
          audio.playSfx('collectReel');
          particles.spawnPaintSplash(level.boss.x, level.boss.y, 20);
          particles.spawnComicText(level.boss.x, level.boss.y, 'RESTORED!', '#00f5d4');
        }
      }

      setTimeout(() => { player.isAttacking = false; }, 200);
    }
  }

  // Secondary Attack Handler for Mickey
  triggerSecondaryAction(player, level, audio, particles) {
    if (player.era === '1928') {
      // 1928: Squeaky Mallet Smash!
      player.isAttacking = true;
      player.attackType = 'mallet';
      audio.playSfx('mallet');
      particles.spawnComicText(player.x + player.facing * 35, player.y - 15, 'SQUEAK!', '#ffd166');

      // Trigger steam whistles
      for (const prop of level.props) {
        if (prop.type === 'whistle' && !prop.triggered) {
          if (Math.hypot(prop.x - (player.x + player.facing * 30), prop.y - player.y) < 65) {
            prop.triggered = true;
            audio.playSfx('whistle');
            particles.spawnSteamPuffs(prop.x, prop.y, 10);
            particles.spawnComicText(prop.x, prop.y, 'TOOT-TOOT!', '#fff');
          }
        }
      }

      // Squash enemies
      for (const e of level.enemies) {
        if (Math.hypot(e.x - (player.x + player.facing * 35), e.y - player.y) < 60) {
          e.hp -= 2;
          audio.playSfx('enemySquash');
          particles.spawnComicText(e.x, e.y, 'FLAT!', '#ff0054');
          particles.spawnInkSplatter(e.x, e.y, 12);
        }
      }

      setTimeout(() => { player.isAttacking = false; }, 220);

    } else if (player.era === '1940') {
      // 1940s: Summon / Ride Walking Enchanted Broom!
      audio.playSfx('broomMarch');
      particles.spawnMagicStars(player.x + player.facing * 40, player.y, 8);
      particles.spawnComicText(player.x, player.y - 20, 'MARCH!', '#d4a373');

      // Spawn moving enchanted broom companion platform
      if (!level.enchantedBroom) {
        level.enchantedBroom = {
          x: player.x + player.facing * 30,
          y: player.y + 10,
          vx: player.facing * 120,
          facing: player.facing,
          walkPhase: 0,
          life: 12.0
        };
      }

    } else {
      // Modern: Ink Thinner (Dissolves ink obstacles / shields)!
      player.isAttacking = true;
      player.attackType = 'thinner';
      audio.playSfx('thinner');
      particles.spawnThinnerFizz(player.x + player.facing * 35, player.y, 10);

      // Melt ink barriers
      for (const prop of level.props) {
        if (prop.type === 'ink_barrier' && !prop.melted) {
          if (Math.hypot(prop.x - player.x, prop.y - player.y) < 80) {
            prop.melted = true;
            audio.playSfx('enemySquash');
            particles.spawnThinnerFizz(prop.x, prop.y, 20);
            particles.spawnComicText(prop.x, prop.y, 'DISSOLVED!', '#52b788');
          }
        }
      }

      // Dissolve Boss Shield in Phase 3
      if (level.boss && Math.hypot(level.boss.x - player.x, level.boss.y - player.y) < 140) {
        if (level.boss.phase === 3) {
          level.boss.shieldDown = true;
          audio.playSfx('enemySquash');
          particles.spawnThinnerFizz(level.boss.x, level.boss.y, 25);
          particles.spawnComicText(level.boss.x, level.boss.y, 'SHIELD DOWN!', '#52b788');
        }
      }

      setTimeout(() => { player.isAttacking = false; }, 200);
    }
  }

  // Damage Player
  damagePlayer(player, amount, audio, particles) {
    if (player.invulnerableTimer > 0) return;
    player.hp = Math.max(0, player.hp - amount);
    player.invulnerableTimer = 1.2;
    audio.playSfx('damage');
    particles.spawnComicText(player.x, player.y, 'OUCH!', '#ff0054');
  }

  // AABB Collision Detection
  checkAABB(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }
}

window.toonPhysics = new ToonPhysicsEngine();
