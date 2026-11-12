/**
 * Toon Reel: The Lost Reel - Main Game Loop & State Controller
 * Manages game state, camera tracking, era shifts, enemy behaviors,
 * boss fight scripting, cutscenes, rescue interactions, and rendering.
 */

class ToonGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.internalWidth = 1280;
    this.internalHeight = 720;
    this.canvas.width = this.internalWidth;
    this.canvas.height = this.internalHeight;

    // Camera
    this.camera = { x: 0, y: 0, targetX: 0, targetY: 0 };

    // Game States: 'TITLE', 'CUTSCENE', 'PLAYING', 'PAUSED', 'LEVEL_COMPLETE', 'GAME_OVER', 'VICTORY'
    this.gameState = 'TITLE';
    this.currentLevelIndex = 0;
    this.currentLevel = null;

    // Mickey (Player 1)
    this.player = {
      x: 100,
      y: 500,
      vx: 0,
      vy: 0,
      speed: 260,
      jumpForce: 480,
      facing: 1,
      isGrounded: true,
      isGliding: false,
      isStretching: false,
      stretchDist: 0,
      isAttacking: false,
      attackType: 'none',
      era: '1928',
      unlockedEras: ['1928'],
      hp: 3,
      maxHp: 3,
      filmReelsCollected: 0,
      invulnerableTimer: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0
    };

    // Oswald (P2 / AI Companion)
    this.oswald = {
      x: 60,
      y: 500,
      vx: 0,
      vy: 0,
      speed: 240,
      jumpForce: 450,
      facing: 1,
      isGrounded: true,
      isHovering: false,
      isZapping: false,
      isHumanControlled: false // Toggle between AI Companion and Player 2!
    };

    // Input States
    this.inputP1 = {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
      jumpPressed: false,
      action1: false,
      action2: false
    };

    this.inputP2 = {
      left: false,
      right: false,
      jump: false,
      action1: false
    };

    this.lastTime = 0;
    this.isCutsceneActive = false;
    this.cutsceneData = null;

    // Bind event handlers
    this.setupInputs();
    this.setupUI();
  }

  init() {
    this.loadLevel(0);
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    this.currentLevel = window.toonLevelManager.getLevel(index);

    // Reset player position
    this.player.x = this.currentLevel.spawnX;
    this.player.y = this.currentLevel.spawnY;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.era = this.currentLevel.era;
    this.player.unlockedEras = [...this.currentLevel.allowedEras];

    // Reset Oswald
    this.oswald.x = this.currentLevel.oswaldSpawnX;
    this.oswald.y = this.currentLevel.oswaldSpawnY;
    this.oswald.vx = 0;
    this.oswald.vy = 0;

    // Reset camera
    this.camera.x = Math.max(0, this.player.x - this.internalWidth / 2);
    this.camera.y = 0;

    this.updateEraUI(this.player.era);
    this.updateHUD();

    if (window.toonAudio) {
      window.toonAudio.setEra(this.player.era);
    }

    // Trigger level intro dialogue card
    if (this.currentLevel.dialogueIntro) {
      this.showDialogue(
        this.currentLevel.dialogueIntro.speaker,
        this.currentLevel.dialogueIntro.text,
        () => {
          this.gameState = 'PLAYING';
        }
      );
    } else {
      this.gameState = 'PLAYING';
    }
  }

  // Input listeners
  setupInputs() {
    window.addEventListener('keydown', (e) => {
      if (window.toonAudio) window.toonAudio.init();

      if (this.isCutsceneActive) {
        if (e.code === 'Space' || e.code === 'Enter') {
          this.advanceDialogue();
        }
        return;
      }

      // Era Switch Shortcuts
      if (e.key === '1') this.switchEra('1928');
      if (e.key === '2') this.switchEra('1940');
      if (e.key === '3') this.switchEra('modern');
      if (e.code === 'KeyQ') this.cycleEra(-1);
      if (e.code === 'KeyE' || e.code === 'Tab') {
        e.preventDefault();
        this.cycleEra(1);
      }

      // Player 1 Controls (WASD / J, K)
      if (e.code === 'KeyA') this.inputP1.left = true;
      if (e.code === 'KeyD') this.inputP1.right = true;
      if (e.code === 'KeyW' || e.code === 'Space') {
        if (!this.inputP1.jump) this.inputP1.jumpPressed = true;
        this.inputP1.jump = true;
      }
      if (e.code === 'KeyJ' || e.code === 'KeyZ') {
        this.inputP1.action1 = true;
        window.toonPhysics.triggerPrimaryAction(this.player, this.currentLevel, window.toonAudio, window.toonParticles);
      }
      if (e.code === 'KeyK' || e.code === 'KeyX') {
        this.inputP1.action2 = true;
        window.toonPhysics.triggerSecondaryAction(this.player, this.currentLevel, window.toonAudio, window.toonParticles);
      }

      // Player 2 Controls (Arrow Keys / Numpad / Toggle AI)
      if (e.code === 'ArrowLeft') {
        this.inputP2.left = true;
        this.oswald.isHumanControlled = true;
        this.updateOswaldBadge();
      }
      if (e.code === 'ArrowRight') {
        this.inputP2.right = true;
        this.oswald.isHumanControlled = true;
        this.updateOswaldBadge();
      }
      if (e.code === 'ArrowUp') {
        this.inputP2.jump = true;
        this.oswald.isHumanControlled = true;
        this.updateOswaldBadge();
      }
      if (e.code === 'Period' || e.code === 'Numpad1') {
        this.inputP2.action1 = true;
        this.oswald.isHumanControlled = true;
        this.updateOswaldBadge();
      }

      // Toggle Oswald AI / 2P Mode with 'P'
      if (e.code === 'KeyP') {
        this.toggleOswaldMode();
      }

      // Pause Game
      if (e.code === 'Escape') {
        this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      // P1 Keys
      if (e.code === 'KeyA') this.inputP1.left = false;
      if (e.code === 'KeyD') this.inputP1.right = false;
      if (e.code === 'KeyW' || e.code === 'Space') {
        this.inputP1.jump = false;
        this.inputP1.jumpPressed = false;
      }
      if (e.code === 'KeyJ' || e.code === 'KeyZ') this.inputP1.action1 = false;
      if (e.code === 'KeyK' || e.code === 'KeyX') this.inputP1.action2 = false;

      // P2 Keys
      if (e.code === 'ArrowLeft') this.inputP2.left = false;
      if (e.code === 'ArrowRight') this.inputP2.right = false;
      if (e.code === 'ArrowUp') this.inputP2.jump = false;
      if (e.code === 'Period' || e.code === 'Numpad1') this.inputP2.action1 = false;
    });
  }

  setupUI() {
    // Title Screen Start
    const startBtn = document.getElementById('btn-start-game');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        if (window.toonAudio) window.toonAudio.init();
        document.getElementById('screen-title').classList.add('hidden');
        this.loadLevel(0);
      });
    }

    // Era Buttons
    document.querySelectorAll('.era-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const era = btn.getAttribute('data-era');
        this.switchEra(era);
      });
    });

    // Audio Toggle
    const audioBtn = document.getElementById('audio-toggle');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        if (window.toonAudio) {
          window.toonAudio.init();
          const muted = window.toonAudio.toggleMute();
          audioBtn.textContent = muted ? '🔇 MUTED' : '🔊 SOUND ON';
        }
      });
    }

    // Oswald Mode Toggle Badge
    const oswaldBadge = document.getElementById('oswald-badge');
    if (oswaldBadge) {
      oswaldBadge.addEventListener('click', () => {
        this.toggleOswaldMode();
      });
    }

    // Touch Virtual Buttons
    const btnLeft = document.getElementById('btn-touch-left');
    const btnRight = document.getElementById('btn-touch-right');
    const btnJump = document.getElementById('btn-touch-jump');
    const btnAct1 = document.getElementById('btn-touch-act1');
    const btnAct2 = document.getElementById('btn-touch-act2');

    const bindTouch = (elem, pressFn, releaseFn) => {
      if (!elem) return;
      const start = (e) => { e.preventDefault(); if (window.toonAudio) window.toonAudio.init(); pressFn(); };
      const end = (e) => { e.preventDefault(); releaseFn(); };
      elem.addEventListener('mousedown', start);
      elem.addEventListener('mouseup', end);
      elem.addEventListener('touchstart', start, { passive: false });
      elem.addEventListener('touchend', end, { passive: false });
    };

    bindTouch(btnLeft, () => { this.inputP1.left = true; }, () => { this.inputP1.left = false; });
    bindTouch(btnRight, () => { this.inputP1.right = true; }, () => { this.inputP1.right = false; });
    bindTouch(btnJump, () => {
      if (!this.inputP1.jump) this.inputP1.jumpPressed = true;
      this.inputP1.jump = true;
    }, () => {
      this.inputP1.jump = false;
      this.inputP1.jumpPressed = false;
    });
    bindTouch(btnAct1, () => {
      this.inputP1.action1 = true;
      window.toonPhysics.triggerPrimaryAction(this.player, this.currentLevel, window.toonAudio, window.toonParticles);
    }, () => { this.inputP1.action1 = false; });
    bindTouch(btnAct2, () => {
      this.inputP1.action2 = true;
      window.toonPhysics.triggerSecondaryAction(this.player, this.currentLevel, window.toonAudio, window.toonParticles);
    }, () => { this.inputP1.action2 = false; });

    // Dialogue Card Click / Dismiss
    const dialogueCard = document.getElementById('dialogue-card');
    if (dialogueCard) {
      dialogueCard.addEventListener('click', () => {
        this.advanceDialogue();
      });
    }

    // Retry / Next Level Buttons
    const btnRetry = document.getElementById('btn-retry');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        document.getElementById('screen-gameover').classList.add('hidden');
        this.player.hp = this.player.maxHp;
        this.loadLevel(this.currentLevelIndex);
      });
    }

    const btnNext = document.getElementById('btn-next-level');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        document.getElementById('screen-levelcomplete').classList.add('hidden');
        if (this.currentLevelIndex < 2) {
          this.loadLevel(this.currentLevelIndex + 1);
        } else {
          this.showVictoryScreen();
        }
      });
    }

    const btnReplay = document.getElementById('btn-replay-all');
    if (btnReplay) {
      btnReplay.addEventListener('click', () => {
        document.getElementById('screen-victory').classList.add('hidden');
        this.player.hp = this.player.maxHp;
        this.loadLevel(0);
      });
    }
  }

  // Switch Active Era Real-Time
  switchEra(targetEra) {
    if (!this.player.unlockedEras.includes(targetEra)) {
      window.toonParticles.spawnComicText(this.player.x, this.player.y - 20, 'LOCKED REEL!', '#e63946');
      return;
    }

    this.player.era = targetEra;
    this.updateEraUI(targetEra);
    if (window.toonAudio) window.toonAudio.setEra(targetEra);
    window.toonParticles.spawnComicText(this.player.x, this.player.y - 30, `ERA: ${targetEra.toUpperCase()}!`, '#ffd166');
  }

  cycleEra(dir) {
    const list = this.player.unlockedEras;
    const curIdx = list.indexOf(this.player.era);
    const nextIdx = (curIdx + dir + list.length) % list.length;
    this.switchEra(list[nextIdx]);
  }

  updateEraUI(era) {
    // Update viewport CSS filter class
    const viewport = document.getElementById('viewport');
    viewport.className = '';
    viewport.classList.add(`era-${era}`);

    // Update buttons active state
    document.querySelectorAll('.era-btn').forEach(btn => {
      if (btn.getAttribute('data-era') === era) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update Gag slot labels
    const gagSlot1 = document.getElementById('gag-slot-1');
    const gagSlot2 = document.getElementById('gag-slot-2');
    if (era === '1928') {
      gagSlot1.querySelector('.gag-icon').textContent = '🥊';
      gagSlot1.querySelector('.gag-name').textContent = 'STRETCH';
      gagSlot2.querySelector('.gag-icon').textContent = '🔨';
      gagSlot2.querySelector('.gag-name').textContent = 'MALLET';
    } else if (era === '1940') {
      gagSlot1.querySelector('.gag-icon').textContent = '⭐';
      gagSlot1.querySelector('.gag-name').textContent = 'SPARK';
      gagSlot2.querySelector('.gag-icon').textContent = '🧹';
      gagSlot2.querySelector('.gag-name').textContent = 'BROOM';
    } else {
      gagSlot1.querySelector('.gag-icon').textContent = '🖌️';
      gagSlot1.querySelector('.gag-name').textContent = 'PAINT';
      gagSlot2.querySelector('.gag-icon').textContent = '🧪';
      gagSlot2.querySelector('.gag-name').textContent = 'THINNER';
    }
  }

  toggleOswaldMode() {
    this.oswald.isHumanControlled = !this.oswald.isHumanControlled;
    this.updateOswaldBadge();
    const modeText = this.oswald.isHumanControlled ? '2P CO-OP ACTIVE!' : 'AI COMPANION!';
    window.toonParticles.spawnComicText(this.oswald.x, this.oswald.y - 20, modeText, '#90e0ef');
  }

  updateOswaldBadge() {
    const badge = document.getElementById('oswald-badge');
    if (badge) {
      badge.textContent = this.oswald.isHumanControlled ? '👥 P2: HUMAN' : '🤖 P2: AI COMPANION';
    }
  }

  updateHUD() {
    // Health hearts
    const hearts = document.querySelectorAll('.heart-icon');
    hearts.forEach((h, idx) => {
      if (idx < this.player.hp) {
        h.classList.remove('empty');
      } else {
        h.classList.add('empty');
      }
    });

    // Film reels counter
    const reelCounter = document.getElementById('reel-count-val');
    if (reelCounter) {
      reelCounter.textContent = `${this.player.filmReelsCollected}/12`;
    }

    // Boss health bar if level 3
    const bossHud = document.getElementById('boss-hud');
    if (this.currentLevel && this.currentLevel.boss) {
      bossHud.classList.add('visible');
      const boss = this.currentLevel.boss;
      const pct = Math.max(0, (boss.hp / boss.maxHp) * 100);
      document.getElementById('boss-hp-fill').style.width = `${pct}%`;
      document.getElementById('boss-name-label').textContent =
        `THE PHANTOM INK BLOT - PHASE ${boss.phase} (${boss.phase === 1 ? '1928 SLAPSTICK' : boss.phase === 2 ? '1940s MAGIC' : 'MODERN INK & PAINT'})`;
    } else {
      bossHud.classList.remove('visible');
    }
  }

  showDialogue(speaker, text, onComplete) {
    this.isCutsceneActive = true;
    this.cutsceneData = { speaker, text, onComplete };
    const card = document.getElementById('dialogue-card');
    document.getElementById('dialogue-speaker-text').textContent = speaker;
    document.getElementById('dialogue-body-text').textContent = text;
    card.classList.add('visible');
  }

  advanceDialogue() {
    if (!this.isCutsceneActive) return;
    const card = document.getElementById('dialogue-card');
    card.classList.remove('visible');
    this.isCutsceneActive = false;
    if (this.cutsceneData && this.cutsceneData.onComplete) {
      this.cutsceneData.onComplete();
    }
  }

  togglePause() {
    if (this.gameState === 'PLAYING') {
      this.gameState = 'PAUSED';
      document.getElementById('screen-pause').classList.remove('hidden');
    } else if (this.gameState === 'PAUSED') {
      this.gameState = 'PLAYING';
      document.getElementById('screen-pause').classList.add('hidden');
    }
  }

  showLevelComplete() {
    this.gameState = 'LEVEL_COMPLETE';
    const screen = document.getElementById('screen-levelcomplete');
    document.getElementById('level-complete-title').textContent = `${this.currentLevel.title} COMPLETE!`;
    screen.classList.remove('hidden');
    if (window.toonAudio) window.toonAudio.playSfx('collectReel');
  }

  showGameOver() {
    this.gameState = 'GAME_OVER';
    document.getElementById('screen-gameover').classList.remove('hidden');
    if (window.toonAudio) window.toonAudio.playSfx('damage');
  }

  showVictoryScreen() {
    this.gameState = 'VICTORY';
    document.getElementById('screen-victory').classList.remove('hidden');
    if (window.toonAudio) window.toonAudio.playSfx('collectReel');
  }

  // --- Main Update Loop ---
  update(dt) {
    if (this.gameState !== 'PLAYING') return;

    // Update Visuals & Particles
    window.toonSprites.update(dt);
    window.toonParticles.update(dt);

    // Update Physics for Player & Oswald
    window.toonPhysics.updatePlayer(this.player, this.inputP1, dt, this.currentLevel, window.toonAudio, window.toonParticles);
    window.toonPhysics.updateOswald(this.oswald, this.player, this.inputP2, dt, this.currentLevel, window.toonAudio, window.toonParticles);

    // Update Summoned Broom if active
    if (this.currentLevel.enchantedBroom) {
      const broom = this.currentLevel.enchantedBroom;
      broom.x += broom.vx * dt;
      broom.walkPhase += dt * 14;
      broom.life -= dt;
      if (Math.random() < 0.2) window.toonAudio.playSfx('broomMarch');

      // Player stands on broom
      if (Math.abs(this.player.x - broom.x) < 35 && Math.abs((this.player.y + 20) - broom.y) < 25) {
        this.player.y = broom.y - 20;
        this.player.vy = 0;
        this.player.isGrounded = true;
      }

      if (broom.life <= 0 || broom.x < 50 || broom.x > this.currentLevel.width - 50) {
        this.currentLevel.enchantedBroom = null;
      }
    }

    // Update Enemies
    for (let i = this.currentLevel.enemies.length - 1; i >= 0; i--) {
      const e = this.currentLevel.enemies[i];
      if (e.hp <= 0) {
        this.currentLevel.enemies.splice(i, 1);
        continue;
      }

      // Patrol movement
      e.x += e.vx * dt;
      if (e.x > e.patrolMax) {
        e.x = e.patrolMax;
        e.vx = -Math.abs(e.vx);
      } else if (e.x < e.patrolMin) {
        e.x = e.patrolMin;
        e.vx = Math.abs(e.vx);
      }

      // Damage player on contact
      const dist = Math.hypot(this.player.x - e.x, this.player.y - e.y);
      if (dist < 32) {
        window.toonPhysics.damagePlayer(this.player, 1, window.toonAudio, window.toonParticles);
      }
    }

    // Update Boss (Level 3)
    if (this.currentLevel.boss) {
      this.updateBoss(this.currentLevel.boss, dt);
    }

    // Check Rescuable Character Interaction
    const r = this.currentLevel.rescuable;
    if (r && !r.isRescued) {
      const dist = Math.hypot(this.player.x - r.x, this.player.y - r.y);
      if (dist < 50) {
        r.isRescued = true;
        window.toonAudio.playSfx('collectReel');
        window.toonParticles.spawnMagicStars(r.x, r.y, 25);
        window.toonParticles.spawnComicText(r.x, r.y, 'RESCUED!', '#ffd166');

        // Show Outro Dialogue Card
        this.showDialogue(
          this.currentLevel.dialogueOutro.speaker,
          this.currentLevel.dialogueOutro.text,
          () => {
            this.showLevelComplete();
          }
        );
      }
    }

    // Check Player Death
    if (this.player.hp <= 0) {
      this.showGameOver();
    }

    // Smooth Camera Follow
    const targetCamX = this.player.x - this.internalWidth * 0.4;
    this.camera.x += (targetCamX - this.camera.x) * 0.1;
    this.camera.x = Math.max(0, Math.min(this.currentLevel.width - this.internalWidth, this.camera.x));

    this.updateHUD();
  }

  // Boss Fight Logic (Multi-Era Battle)
  updateBoss(boss, dt) {
    boss.attackTimer -= dt;

    // Phase Transitions based on HP
    if (boss.hp <= 50 && boss.phase === 2) {
      boss.phase = 3;
      boss.shieldDown = false;
      this.switchEra('modern');
      window.toonParticles.spawnComicText(boss.x, boss.y - 60, 'PHASE 3: MODERN INK & PAINT!', '#00f5d4');
      window.toonAudio.playSfx('collectReel');
    } else if (boss.hp <= 100 && boss.phase === 1) {
      boss.phase = 2;
      this.switchEra('1940');
      window.toonParticles.spawnComicText(boss.x, boss.y - 60, 'PHASE 2: SORCERER WATER FLOOD!', '#ffd166');
      window.toonAudio.playSfx('magicSpark');
    }

    // Boss Attacks
    if (boss.attackTimer <= 0) {
      boss.attackTimer = 3.5;
      if (boss.phase === 1) {
        // Slam ink shockwave along the floor
        window.toonParticles.spawnInkSplatter(boss.x, boss.y + 40, 20);
        window.toonParticles.spawnComicText(boss.x, boss.y - 40, 'SLAM!', '#ff0054');
        window.toonAudio.playSfx('mallet');
        if (this.player.isGrounded && Math.abs(this.player.x - boss.x) < 300) {
          window.toonPhysics.damagePlayer(this.player, 1, window.toonAudio, window.toonParticles);
        }
      } else if (boss.phase === 2) {
        // Summon ink rain from above
        window.toonParticles.spawnMagicStars(boss.x, boss.y - 80, 15);
        window.toonParticles.spawnComicText(boss.x, boss.y - 50, 'INK FLOOD!', '#ffd166');
        window.toonAudio.playSfx('magicSpark');
      } else {
        // Modern Ink Barrage
        window.toonParticles.spawnInkSplatter(boss.x, boss.y, 25);
        window.toonParticles.spawnComicText(boss.x, boss.y - 50, 'INK STORM!', '#00f5d4');
        window.toonAudio.playSfx('thinner');
      }
    }

    // Boss Defeat
    if (boss.hp <= 0 && !this.currentLevel.rescuable.isRescued) {
      boss.hp = 0;
      this.currentLevel.rescuable.isRescued = true;
      window.toonParticles.spawnMagicStars(boss.x, boss.y, 40);
      window.toonParticles.spawnComicText(boss.x, boss.y, 'BLOT SEALED IN REEL!', '#ffd166');
      this.showDialogue(
        this.currentLevel.dialogueOutro.speaker,
        this.currentLevel.dialogueOutro.text,
        () => {
          this.showVictoryScreen();
        }
      );
    }
  }

  // --- Rendering Loop ---
  draw() {
    this.ctx.clearRect(0, 0, this.internalWidth, this.internalHeight);

    if (this.gameState === 'TITLE') {
      return;
    }

    this.ctx.save();
    // Apply Camera Offset
    this.ctx.translate(-Math.floor(this.camera.x), -Math.floor(this.camera.y));

    // 1. Draw Themed Background
    this.drawBackground();

    // 2. Draw Solid Platforms
    this.drawPlatforms();

    // 3. Draw Interactive Props (Trampolines, Whistles, Reels)
    this.drawProps();

    // 4. Draw Rescuable Friend
    if (this.currentLevel.rescuable) {
      const r = this.currentLevel.rescuable;
      window.toonSprites.drawRescuable(this.ctx, r.x, r.y, r.character, r.isRescued);
    }

    // 5. Draw Summoned Enchanted Broom
    if (this.currentLevel.enchantedBroom) {
      const b = this.currentLevel.enchantedBroom;
      window.toonSprites.drawEnchantedBroom(this.ctx, b.x, b.y, b.facing, b.walkPhase);
    }

    // 6. Draw Enemies
    for (const e of this.currentLevel.enemies) {
      if (e.type === 'broom_enemy') {
        window.toonSprites.drawEnchantedBroom(this.ctx, e.x, e.y - 10, Math.sign(e.vx), performance.now() * 0.01);
      } else {
        window.toonSprites.drawInkMinion(this.ctx, e.x, e.y, e);
      }
    }

    // 7. Draw Boss (if level 3)
    if (this.currentLevel.boss) {
      window.toonSprites.drawPhantomBlot(this.ctx, this.currentLevel.boss.x, this.currentLevel.boss.y, this.currentLevel.boss);
    }

    // 8. Draw Oswald
    const oswaldState = {
      facing: this.oswald.facing,
      isMoving: Math.abs(this.oswald.vx) > 10,
      isHovering: this.oswald.isHovering,
      isZapping: this.oswald.isZapping
    };
    window.toonSprites.drawOswald(this.ctx, this.oswald.x, this.oswald.y, oswaldState);

    // 9. Draw Mickey
    const playerState = {
      era: this.player.era,
      facing: this.player.facing,
      isMoving: Math.abs(this.player.vx) > 10,
      isGrounded: this.player.isGrounded,
      vy: this.player.vy,
      isStretching: this.player.isStretching,
      stretchDist: this.player.stretchDist,
      isAttacking: this.player.isAttacking,
      attackType: this.player.attackType,
      isGliding: this.player.isGliding,
      invulnerable: this.player.invulnerableTimer > 0
    };
    window.toonSprites.drawMickey(this.ctx, this.player.x, this.player.y, playerState);

    // 10. Draw Particles
    window.toonParticles.draw(this.ctx, this.player.era);

    this.ctx.restore();

    // 11. Draw Screen-Space Film Artifacts (1928 scratches & dust)
    window.toonParticles.drawFilmArtifacts(this.ctx, this.internalWidth, this.internalHeight, this.player.era);
  }

  drawBackground() {
    const era = this.player.era;
    const is1928 = era === '1928';
    const is1940 = era === '1940';

    if (this.currentLevel.bgTheme === 'steamboat') {
      // 1928 Steamboat Willie River & Docks
      const skyGrad = this.ctx.createLinearGradient(0, 0, 0, 500);
      skyGrad.addColorStop(0, is1928 ? '#cfc4af' : '#a8dadc');
      skyGrad.addColorStop(1, is1928 ? '#e6decb' : '#f1faee');
      this.ctx.fillStyle = skyGrad;
      this.ctx.fillRect(0, 0, this.currentLevel.width, 600);

      // River Water
      this.ctx.fillStyle = is1928 ? '#403830' : '#1d3557';
      this.ctx.fillRect(0, 570, this.currentLevel.width, 150);

      // Parallax Distant Riverbanks & Cartoon Clouds
      this.ctx.fillStyle = is1928 ? '#8c8070' : '#457b9d';
      for (let x = 0; x < this.currentLevel.width; x += 320) {
        this.ctx.beginPath();
        this.ctx.arc(x + 100, 480, 80, 0, Math.PI);
        this.ctx.fill();
      }

      // Steamboat Silhouette in Background
      this.ctx.fillStyle = is1928 ? '#2b231d' : '#14213d';
      this.ctx.fillRect(1100, 360, 420, 160);
      // Smokestacks
      this.ctx.fillRect(1200, 240, 40, 120);
      this.ctx.fillRect(1320, 240, 40, 120);

    } else if (this.currentLevel.bgTheme === 'sorcerer_workshop') {
      // 1940s Mystical Sorcerer Cavern Workshop
      const caveGrad = this.ctx.createLinearGradient(0, 0, 0, 720);
      caveGrad.addColorStop(0, '#0a0d25');
      caveGrad.addColorStop(0.6, '#151b47');
      caveGrad.addColorStop(1, '#050714');
      this.ctx.fillStyle = caveGrad;
      this.ctx.fillRect(0, 0, this.currentLevel.width, 720);

      // Swirling Constellations & Star Clusters
      this.ctx.fillStyle = '#ffd166';
      for (let s = 0; s < 50; s++) {
        const sx = (s * 67) % this.currentLevel.width;
        const sy = (s * 31) % 400;
        const sr = (s % 3) + 1;
        this.ctx.beginPath();
        this.ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        this.ctx.fill();
      }

    } else {
      // Modern / Ink Vault Background
      const inkGrad = this.ctx.createRadialGradient(
        1200, 360, 100,
        1200, 360, 1400
      );
      inkGrad.addColorStop(0, '#1a0933');
      inkGrad.addColorStop(0.6, '#0b0416');
      inkGrad.addColorStop(1, '#020105');
      this.ctx.fillStyle = inkGrad;
      this.ctx.fillRect(0, 0, this.currentLevel.width, 720);

      // Giant Floating Celluloid Film Strips in Background
      this.ctx.strokeStyle = 'rgba(255, 209, 102, 0.12)';
      this.ctx.lineWidth = 14;
      this.ctx.beginPath();
      this.ctx.moveTo(0, 200);
      this.ctx.bezierCurveTo(600, 80, 1200, 350, 2400, 180);
      this.ctx.stroke();
    }
  }

  drawPlatforms() {
    const era = this.player.era;
    const is1928 = era === '1928';

    for (const plat of this.currentLevel.platforms) {
      if (plat.type === 'wireframe') {
        if (plat.isPainted) {
          // Solid painted platform
          this.ctx.fillStyle = '#00f5d4';
          this.ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
          this.ctx.strokeStyle = '#00bbf9';
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
        } else {
          // Unpainted sketch outline
          this.ctx.strokeStyle = 'rgba(0, 245, 212, 0.4)';
          this.ctx.lineWidth = 2;
          this.ctx.setLineDash([5, 5]);
          this.ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
          this.ctx.setLineDash([]);
        }
        continue;
      }

      if (plat.type === 'wood' || plat.type === 'steamboat_deck') {
        this.ctx.fillStyle = is1928 ? '#2e2620' : '#7f5539';
        this.ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        // Wood grain planks
        this.ctx.strokeStyle = is1928 ? '#1a1511' : '#583101';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
        for (let px = plat.x; px < plat.x + plat.w; px += 45) {
          this.ctx.beginPath();
          this.ctx.moveTo(px, plat.y);
          this.ctx.lineTo(px, plat.y + plat.h);
          this.ctx.stroke();
        }
      } else if (plat.type === 'stone' || plat.type === 'spellbook') {
        this.ctx.fillStyle = is1928 ? '#3a342c' : '#2b2d42';
        this.ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        this.ctx.strokeStyle = is1928 ? '#1b1713' : '#ffd166';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      } else {
        // Metal / Film Strips
        this.ctx.fillStyle = is1928 ? '#221e1a' : '#212529';
        this.ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        this.ctx.strokeStyle = is1928 ? '#403830' : '#ffd166';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      }
    }
  }

  drawProps() {
    for (const prop of this.currentLevel.props) {
      if (prop.type === 'trampoline') {
        // Cartoon Spring Trampoline
        this.ctx.fillStyle = '#d90429';
        this.ctx.fillRect(prop.x, prop.y + 4, prop.w, prop.h - 4);
        this.ctx.fillStyle = '#ffd166';
        this.ctx.fillRect(prop.x, prop.y, prop.w, 4);
        // Metal spring coil underneath
        this.ctx.strokeStyle = '#8d99ae';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(prop.x + 10, prop.y + prop.h);
        this.ctx.lineTo(prop.x + prop.w - 10, prop.y + prop.h);
        this.ctx.stroke();
      } else if (prop.type === 'whistle') {
        // Brass Steam Whistle
        this.ctx.fillStyle = prop.triggered ? '#ffd166' : '#d4af37';
        this.ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
        this.ctx.fillStyle = '#8b7019';
        this.ctx.fillRect(prop.x - 4, prop.y, prop.w + 8, 8);
      } else if (prop.type === 'brazier') {
        // Mystical Star Brazier
        this.ctx.fillStyle = '#495057';
        this.ctx.fillRect(prop.x, prop.y + 15, prop.w, prop.h - 15);
        this.ctx.fillStyle = prop.lit ? '#ffd166' : '#212529';
        this.ctx.beginPath();
        this.ctx.arc(prop.x + prop.w / 2, prop.y + 10, 14, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (prop.type === 'generator') {
        // Oswald Electric Generator
        this.ctx.fillStyle = prop.powered ? '#00f5d4' : '#495057';
        this.ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
        this.ctx.strokeStyle = '#212529';
        this.ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);
      } else if (prop.type === 'ink_barrier') {
        if (!prop.melted) {
          // Corrupted Ink Wall
          this.ctx.fillStyle = '#0a080c';
          this.ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
          this.ctx.strokeStyle = '#ff0054';
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(prop.x, prop.y, prop.w, prop.h);
        }
      } else if (prop.type === 'film_reel') {
        window.toonSprites.drawFilmReel(this.ctx, prop.x, prop.y, prop.collected);
      }
    }
  }

  gameLoop(currentTime) {
    const dt = Math.min(0.06, (currentTime - this.lastTime) / 1000);
    this.lastTime = currentTime;

    this.update(dt);
    this.draw();

    requestAnimationFrame((t) => this.gameLoop(t));
  }
}

// Start game on window load
window.addEventListener('DOMContentLoaded', () => {
  window.toonGame = new ToonGame();
  window.toonGame.init();
});
