/**
 * Toon Reel: The Lost Reel - Levels & Interactive Environments
 * Level definitions, platforms, interactables, puzzles, and enemies
 */

class ToonLevelManager {
  constructor() {
    this.currentLevelIndex = 0;
    this.levels = [
      this.createLevel1(),
      this.createLevel2(),
      this.createLevel3()
    ];
  }

  getLevel(index) {
    return this.levels[index] || this.levels[0];
  }

  // ACT 1: STEAMBOAT WILLIE & THE DOCKLANDS (1928 Focus)
  createLevel1() {
    return {
      id: 1,
      title: "Act I: Steamboat Willie's Docks",
      era: '1928',
      allowedEras: ['1928'],
      rescueTarget: 'minnie',
      dialogueIntro: {
        speaker: "NARRATOR",
        text: "Golly! The mischievous Ink Blot has scrambled the reels! Minnie Mouse is trapped high up on the runaway steamboat crane! Grab that 1928 reel and stretch into action!"
      },
      dialogueOutro: {
        speaker: "MINNIE MOUSE",
        text: "Oh, Mickey! You saved me! But Donald Duck is drowning in the Sorcerer's flooded workshop! Take this 1940s Technicolor Reel—its magic will guide you!"
      },
      width: 2800,
      height: 720,
      spawnX: 80,
      spawnY: 540,
      oswaldSpawnX: 40,
      oswaldSpawnY: 540,
      bgTheme: 'steamboat',

      // Solid Platforms
      platforms: [
        // Ground Dock Planks
        { x: 0, y: 600, w: 900, h: 120, type: 'wood' },
        { x: 980, y: 600, w: 850, h: 120, type: 'wood' },
        { x: 1900, y: 600, w: 900, h: 120, type: 'steamboat_deck' },

        // Raised Dock Crates & Scaffolds
        { x: 300, y: 480, w: 140, h: 24, type: 'crate' },
        { x: 500, y: 390, w: 160, h: 24, type: 'crate' },
        { x: 740, y: 300, w: 120, h: 24, type: 'wood' },

        // Steamboat Paddlewheel & Decks
        { x: 1040, y: 480, w: 180, h: 24, type: 'metal' },
        { x: 1300, y: 420, w: 160, h: 24, type: 'wood' },
        { x: 1540, y: 340, w: 200, h: 24, type: 'metal' },

        // Top Smokestack catwalks
        { x: 1820, y: 450, w: 180, h: 24, type: 'wood' },
        { x: 2080, y: 360, w: 160, h: 24, type: 'wood' },
        { x: 2320, y: 260, w: 220, h: 24, type: 'crane_deck' },

        // Crane Top Platform where Minnie is perched
        { x: 2580, y: 190, w: 140, h: 24, type: 'crane_deck' }
      ],

      // Era-Sensitive Interactive Props
      props: [
        // 1928 Rubber Trampolines (Super bounce in 1928 mode!)
        { id: 'tramp1', x: 230, y: 585, w: 50, h: 15, type: 'trampoline', eraOnly: '1928', bouncePower: -650 },
        { id: 'tramp2', x: 920, y: 585, w: 50, h: 15, type: 'trampoline', eraOnly: '1928', bouncePower: -720 },
        { id: 'tramp3', x: 1760, y: 585, w: 50, h: 15, type: 'trampoline', eraOnly: '1928', bouncePower: -700 },

        // Steamboat Steam Whistles (Smash with Squeaky Mallet!)
        { id: 'whistle1', x: 560, y: 340, w: 30, h: 50, type: 'whistle', triggered: false },
        { id: 'whistle2', x: 1400, y: 370, w: 30, h: 50, type: 'whistle', triggered: false },
        { id: 'whistle3', x: 2160, y: 310, w: 30, h: 50, type: 'whistle', triggered: false },

        // Oswald Electric Generators (Zap to activate bridges!)
        { id: 'gen1', x: 1060, y: 440, w: 35, h: 40, type: 'generator', powered: false },

        // Golden Film Reels to Collect
        { id: 'reel1', x: 360, y: 430, type: 'film_reel', collected: false },
        { id: 'reel2', x: 790, y: 250, type: 'film_reel', collected: false },
        { id: 'reel3', x: 1620, y: 290, type: 'film_reel', collected: false },
        { id: 'reel4', x: 2400, y: 210, type: 'film_reel', collected: false }
      ],

      // Rescuable Target
      rescuable: {
        character: 'minnie',
        x: 2650,
        y: 150,
        isRescued: false
      },

      // Enemies
      enemies: [
        { id: 'e1', x: 420, y: 575, vx: 50, patrolMin: 320, patrolMax: 580, type: 'ink_minion', hp: 1 },
        { id: 'e2', x: 1100, y: 575, vx: -60, patrolMin: 1000, patrolMax: 1300, type: 'ink_minion', hp: 1 },
        { id: 'e3', x: 1450, y: 575, vx: 55, patrolMin: 1350, patrolMax: 1600, type: 'ink_minion', hp: 1 },
        { id: 'e4', x: 1600, y: 315, vx: 40, patrolMin: 1550, patrolMax: 1720, type: 'ink_minion', hp: 1 },
        { id: 'e5', x: 2150, y: 335, vx: -50, patrolMin: 2100, patrolMax: 2220, type: 'ink_minion', hp: 1 }
      ]
    };
  }

  // ACT 2: THE SORCERER'S FLOODED WORKSHOP (1940s Technicolor Focus)
  createLevel2() {
    return {
      id: 2,
      title: "Act II: The Sorcerer's Flooded Workshop",
      era: '1940',
      allowedEras: ['1928', '1940'],
      rescueTarget: 'donald',
      dialogueIntro: {
        speaker: "NARRATOR",
        text: "The Workshop is flooded with runaway magic water buckets and marching brooms! Donald Duck is spinning in a magic whirlpool! Use your Sorcerer Star Sparks and summon Enchanted Brooms to cross the tides!"
      },
      dialogueOutro: {
        speaker: "DONALD DUCK",
        text: "Aw phooey! Those brooms almost drowned me! But the Ink Blot has invaded the master Cartoon Vault and chained poor Goofy! Take the Modern Epic Paint Reel and stop him!"
      },
      width: 3200,
      height: 720,
      spawnX: 90,
      spawnY: 520,
      oswaldSpawnX: 50,
      oswaldSpawnY: 520,
      bgTheme: 'sorcerer_workshop',

      platforms: [
        // Stone arches and floor
        { x: 0, y: 580, w: 600, h: 140, type: 'stone' },
        // Deep Water Chasm (Requires Broom Ride or Sorcerer Glide!)
        { x: 750, y: 520, w: 200, h: 30, type: 'spellbook' },
        { x: 1100, y: 460, w: 220, h: 30, type: 'spellbook' },
        { x: 1450, y: 400, w: 260, h: 30, type: 'spellbook' },

        // Giant Stone Astrolabe Catwalks
        { x: 1800, y: 560, w: 450, h: 160, type: 'stone' },
        { x: 2350, y: 480, w: 200, h: 30, type: 'spellbook' },
        { x: 2650, y: 380, w: 220, h: 30, type: 'stone' },

        // Donald's Altar
        { x: 2950, y: 280, w: 200, h: 30, type: 'stone' }
      ],

      // Water Zones (Slows movement, but brooms float across effortlessly)
      waterZones: [
        { x: 600, y: 550, w: 1200, h: 170 },
        { x: 2250, y: 550, w: 700, h: 170 }
      ],

      props: [
        // Mystical Constellation Star Braziers (Light with Star Spark!)
        { id: 'brazier1', x: 820, y: 470, w: 40, h: 50, type: 'brazier', lit: false },
        { id: 'brazier2', x: 1550, y: 350, w: 40, h: 50, type: 'brazier', lit: false },
        { id: 'brazier3', x: 2720, y: 330, w: 40, h: 50, type: 'brazier', lit: false },

        // Summon Broom Pads (Press K / Secondary to spawn rideable broom)
        { id: 'broomPad1', x: 520, y: 560, w: 50, h: 20, type: 'broom_summoner' },
        { id: 'broomPad2', x: 2150, y: 540, w: 50, h: 20, type: 'broom_summoner' },

        // Golden Film Reels
        { id: 'reel1', x: 400, y: 480, type: 'film_reel', collected: false },
        { id: 'reel2', x: 1200, y: 410, type: 'film_reel', collected: false },
        { id: 'reel3', x: 2000, y: 500, type: 'film_reel', collected: false },
        { id: 'reel4', x: 2750, y: 320, type: 'film_reel', collected: false }
      ],

      rescuable: {
        character: 'donald',
        x: 3050,
        y: 230,
        isRescued: false
      },

      enemies: [
        // Runaway Magic Brooms carrying buckets!
        { id: 'b1', x: 850, y: 480, vx: 45, patrolMin: 760, patrolMax: 930, type: 'broom_enemy', hp: 2 },
        { id: 'b2', x: 1200, y: 420, vx: -50, patrolMin: 1120, patrolMax: 1300, type: 'broom_enemy', hp: 2 },
        { id: 'b3', x: 1950, y: 520, vx: 60, patrolMin: 1850, patrolMax: 2150, type: 'broom_enemy', hp: 2 },
        { id: 'b4', x: 2420, y: 440, vx: -45, patrolMin: 2360, patrolMax: 2530, type: 'broom_enemy', hp: 2 }
      ]
    };
  }

  // ACT 3: THE CARTOON VAULT & PHANTOM INK BLOT (Modern / Multi-Era Boss Finale)
  createLevel3() {
    return {
      id: 3,
      title: "Act III: The Cartoon Vault & The Phantom Blot",
      era: 'modern',
      allowedEras: ['1928', '1940', 'modern'],
      rescueTarget: 'goofy',
      dialogueIntro: {
        speaker: "NARRATOR",
        text: "You have arrived at the Heart of the Cartoon Vault! The colossal PHANTOM INK BLOT has trapped Goofy and is absorbing the animation frames of history! Shift through all three eras to conquer the Blot!"
      },
      dialogueOutro: {
        speaker: "MICKEY MOUSE",
        text: "Hot dog! The Lost Reel is restored! With all eras united, animation is saved forever! Ha-ha!"
      },
      width: 2400,
      height: 720,
      spawnX: 100,
      spawnY: 520,
      oswaldSpawnX: 60,
      oswaldSpawnY: 520,
      bgTheme: 'ink_vault',

      platforms: [
        // Main Boss Arena Deck
        { x: 0, y: 580, w: 2400, h: 140, type: 'film_deck' },

        // Floating Celluloid Platforms (Elevated Arena Platforms)
        { x: 250, y: 440, w: 180, h: 22, type: 'film_strip' },
        { x: 550, y: 340, w: 200, h: 22, type: 'film_strip' },
        { x: 950, y: 420, w: 240, h: 22, type: 'film_strip' },
        { x: 1350, y: 340, w: 200, h: 22, type: 'film_strip' },
        { x: 1750, y: 440, w: 180, h: 22, type: 'film_strip' },

        // Wireframe Platforms (Need Paint in Modern Era to become solid!)
        { id: 'paintPlat1', x: 450, y: 460, w: 150, h: 20, type: 'wireframe', isPainted: false },
        { id: 'paintPlat2', x: 1550, y: 460, w: 150, h: 20, type: 'wireframe', isPainted: false }
      ],

      props: [
        // Trampolines for 1928 B&W bouncing attacks
        { id: 'bossTrampL', x: 280, y: 565, w: 60, h: 15, type: 'trampoline', bouncePower: -720 },
        { id: 'bossTrampR', x: 1800, y: 565, w: 60, h: 15, type: 'trampoline', bouncePower: -720 },

        // Toxic Ink Barriers (Melt with Thinner!)
        { id: 'inkBarrierL', x: 780, y: 500, w: 30, h: 80, type: 'ink_barrier', melted: false },
        { id: 'inkBarrierR', x: 1300, y: 500, w: 30, h: 80, type: 'ink_barrier', melted: false }
      ],

      // Goofy is imprisoned above the arena center!
      rescuable: {
        character: 'goofy',
        x: 1070,
        y: 350,
        isRescued: false
      },

      // The Boss: The Phantom Ink Blot!
      boss: {
        x: 1070,
        y: 420,
        hp: 150,
        maxHp: 150,
        phase: 1, // 1: B&W Slapstick, 2: 1940s Sorcerer Flood, 3: Modern Thinner & Paint Finale
        phaseTimer: 0,
        attackTimer: 2.0,
        isInvulnerable: false,
        vulnerableEra: '1928'
      },

      enemies: []
    };
  }
}

window.toonLevelManager = new ToonLevelManager();
