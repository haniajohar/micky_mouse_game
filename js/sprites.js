/**
 * Toon Reel: The Lost Reel - Sprites & Procedural Animation Renderer
 * Procedural vector graphics using HTML5 Canvas 2D
 * Renders Mickey (1928, 1940s Sorcerer, Modern), Oswald, Minnie, Donald, Goofy,
 * walking brooms, squeaky mallets, ink minions, and the Phantom Blot!
 */

class ToonSpriteRenderer {
  constructor() {
    this.animTime = 0;
  }

  update(dt) {
    this.animTime += dt;
  }

  // Draw Mickey Mouse with era-specific styling & procedural rubber-hose limbs
  drawMickey(ctx, x, y, state) {
    const {
      era = '1928',
      facing = 1,
      isMoving = false,
      isGrounded = true,
      vy = 0,
      isStretching = false,
      stretchDist = 0,
      isAttacking = false,
      attackType = 'none',
      isGliding = false,
      invulnerable = false
    } = state;

    if (invulnerable && Math.floor(this.animTime * 15) % 2 === 0) {
      return; // Flash effect when damaged
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    // Dynamic squash and stretch
    let squashX = 1;
    let squashY = 1;
    if (!isGrounded) {
      // Stretch when jumping / falling
      squashY = Math.min(1.25, Math.max(0.85, 1 - vy * 0.015));
      squashX = 1 / squashY;
    } else if (isMoving) {
      // Bouncy walk cycle squash
      const bounce = Math.sin(this.animTime * 14) * 0.08;
      squashY = 1 + bounce;
      squashX = 1 - bounce;
    }
    ctx.scale(squashX, squashY);

    // Color Palettes by Era
    const is1928 = era === '1928';
    const is1940 = era === '1940';
    const isModern = era === 'modern';

    const skinColor = is1928 ? '#e6decb' : '#ffe4c4';
    const shortsColor = is1928 ? '#2a2621' : '#d90429';
    const shoeColor = is1928 ? '#403830' : '#ffb703';
    const gloveColor = is1928 ? '#f2ecdc' : '#ffffff';
    const bodyColor = '#11100e';

    const walkPhase = isMoving ? Math.sin(this.animTime * 14) : 0;
    const walkCos = isMoving ? Math.cos(this.animTime * 14) : 0;

    // --- LEGS & SHOES (Rubber-hose style) ---
    // Left Leg
    this.drawRubberLimb(ctx, -8, 12, -10 + walkPhase * 8, 30, bodyColor, 5);
    // Right Leg
    this.drawRubberLimb(ctx, 8, 12, 10 - walkPhase * 8, 30, bodyColor, 5);

    // Left Shoe
    this.drawCartoonShoe(ctx, -10 + walkPhase * 8, 30, shoeColor, is1928);
    // Right Shoe
    this.drawCartoonShoe(ctx, 10 - walkPhase * 8, 30, shoeColor, is1928);

    // --- TAIL ---
    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = bodyColor;
    ctx.moveTo(-6, 12);
    ctx.quadraticCurveTo(-22, 10 + Math.sin(this.animTime * 8) * 6, -26, 4);
    ctx.stroke();

    // --- BODY & SHORTS / ROBE ---
    if (is1940) {
      // 1940s: Crimson Sorcerer Robe
      ctx.fillStyle = '#b7094c';
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(0, -6, 14, 0);
      ctx.lineTo(16, 22);
      ctx.quadraticCurveTo(0, 26, -16, 22);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#670024';
      ctx.stroke();

      // Golden cord belt
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-13, 10);
      ctx.quadraticCurveTo(0, 13, 13, 10);
      ctx.stroke();
    } else {
      // Classic Body (Black torso)
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.ellipse(0, 4, 13, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shorts (Red or B&W)
      ctx.fillStyle = shortsColor;
      ctx.beginPath();
      ctx.ellipse(0, 12, 13.5, 11, 0, 0, Math.PI);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = is1928 ? '#1a1612' : '#800016';
      ctx.stroke();

      // Two White Oval Buttons on Shorts
      ctx.fillStyle = is1928 ? '#d8ceb9' : '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-5, 12, 3.2, 5, 0.15, 0, Math.PI * 2);
      ctx.ellipse(5, 12, 3.2, 5, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // --- ARMS & WEAPONS / ACTIONS ---
    // Left Arm (Back)
    const armSwing = walkCos * 10;
    this.drawRubberLimb(ctx, -10, 2, -18 - armSwing, 14, bodyColor, 4.5);
    this.drawCartoonGlove(ctx, -18 - armSwing, 14, gloveColor, is1928);

    // Right Arm (Front)
    if (isStretching && is1928) {
      // 1928 Rubber-hose super stretch punch!
      const targetReach = 40 + stretchDist;
      ctx.beginPath();
      ctx.lineWidth = 6;
      ctx.strokeStyle = bodyColor;
      ctx.moveTo(8, 2);
      // Slinky wave arm
      const coils = 5;
      for (let i = 1; i <= coils; i++) {
        const segX = 8 + (targetReach / coils) * i;
        const segY = 2 + (i % 2 === 0 ? -6 : 6);
        ctx.lineTo(segX, segY);
      }
      ctx.stroke();
      // Giant Boxing Glove / Fist
      this.drawCartoonFist(ctx, 8 + targetReach, 2, gloveColor, is1928, 1.4);
    } else if (isAttacking && attackType === 'mallet' && is1928) {
      // Giant Squeaky Mallet smash
      this.drawRubberLimb(ctx, 8, 2, 22, -6, bodyColor, 5);
      this.drawCartoonGlove(ctx, 22, -6, gloveColor, is1928);
      this.drawSqueakyMallet(ctx, 24, -12);
    } else if (isAttacking && attackType === 'paint' && isModern) {
      // Magic Paintbrush
      this.drawRubberLimb(ctx, 8, 2, 20, 2, bodyColor, 5);
      this.drawCartoonGlove(ctx, 20, 2, gloveColor, false);
      this.drawPaintbrush(ctx, 22, 2, '#00f5d4');
    } else if (isAttacking && attackType === 'thinner' && isModern) {
      // Thinner Solvent Flask
      this.drawRubberLimb(ctx, 8, 2, 18, 4, bodyColor, 5);
      this.drawCartoonGlove(ctx, 18, 4, gloveColor, false);
      this.drawThinnerBottle(ctx, 20, 2);
    } else if (is1940 && isGliding) {
      // Sorcerer Glide pose: arms outstretched with starry magic
      this.drawRubberLimb(ctx, 8, 0, 22, -8, bodyColor, 5);
      this.drawCartoonGlove(ctx, 22, -8, gloveColor, false);
    } else {
      // Default Front Arm
      this.drawRubberLimb(ctx, 8, 2, 16 + armSwing, 14, bodyColor, 4.5);
      this.drawCartoonGlove(ctx, 16 + armSwing, 14, gloveColor, is1928);
    }

    // --- HEAD & EARS ---
    const headBobY = isMoving ? Math.abs(walkPhase) * 2 : 0;
    ctx.translate(0, headBobY);

    // Mickey Ears (Spherical silhouette)
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(-14, -24, 11, 0, Math.PI * 2);
    ctx.arc(14, -24, 11, 0, Math.PI * 2);
    ctx.fill();

    // Head Base
    ctx.beginPath();
    ctx.arc(0, -12, 14, 0, Math.PI * 2);
    ctx.fill();

    // 1940s: Sorcerer Hat (The iconic blue pointed hat with crescent & stars)
    if (is1940) {
      ctx.fillStyle = '#103783';
      ctx.beginPath();
      ctx.moveTo(-16, -18);
      ctx.lineTo(6, -46);
      ctx.lineTo(16, -18);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#071e4a';
      ctx.stroke();

      // Yellow Crescent Moon & Stars on hat
      ctx.fillStyle = '#ffd166';
      // Moon
      ctx.beginPath();
      ctx.arc(2, -32, 6, -Math.PI * 0.4, Math.PI * 0.7);
      ctx.arc(5, -32, 5, Math.PI * 0.7, -Math.PI * 0.4, true);
      ctx.fill();
      // Stars
      this.drawStar(ctx, -4, -24, 4, 4);
      this.drawStar(ctx, 8, -26, 3, 3);
    }

    // White / Flesh Mask (Face Silhouette)
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    // Brow arches and cheeks
    ctx.ellipse(-5, -15, 6, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(5, -15, 6, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(0, -8, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Snout & Nose
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.ellipse(5, -8, 8, 6, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Black Button Nose
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(10, -9, 4, 2.8, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    if (is1928) {
      // 1928 Classic Pie-Cut Eyes!
      this.drawPieEye(ctx, -2, -15, 3.2, 6.5, -0.1);
      this.drawPieEye(ctx, 5, -15, 3.2, 6.5, 0.1);
    } else {
      // 1940s / Modern expressive cartoon eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-2, -16, 3.8, 6.8, -0.05, 0, Math.PI * 2);
      ctx.ellipse(5, -16, 3.8, 6.8, 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#111';
      ctx.stroke();

      // Pupils
      ctx.fillStyle = '#080808';
      ctx.beginPath();
      ctx.ellipse(0, -15, 2, 3.5, 0, 0, Math.PI * 2);
      ctx.ellipse(6, -15, 2, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Happy Smile
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#111';
    ctx.beginPath();
    ctx.arc(4, -4, 7, 0.1, Math.PI * 0.75);
    ctx.stroke();
    // Smile dimple
    ctx.beginPath();
    ctx.arc(10, -4, 2.5, 0, Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  // Draw Oswald the Lucky Rabbit (P2 / AI Companion)
  drawOswald(ctx, x, y, state) {
    const {
      facing = 1,
      isMoving = false,
      isHovering = false,
      isZapping = false
    } = state;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    const bodyColor = '#11100e';
    const skinColor = '#eae2cf';
    const shortsColor = '#1d3557'; // Vintage blue shorts

    // Walk cycle
    const walkPhase = isMoving ? Math.sin(this.animTime * 14) : 0;

    // Legs & Shoes
    this.drawRubberLimb(ctx, -7, 12, -9 + walkPhase * 8, 28, bodyColor, 4.5);
    this.drawRubberLimb(ctx, 7, 12, 9 - walkPhase * 8, 28, bodyColor, 4.5);
    this.drawCartoonShoe(ctx, -9 + walkPhase * 8, 28, bodyColor, true);
    this.drawCartoonShoe(ctx, 9 - walkPhase * 8, 28, bodyColor, true);

    // Rabbit Tail (Puff ball)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-13, 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Body & Shorts
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 4, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = shortsColor;
    ctx.beginPath();
    ctx.ellipse(0, 11, 12, 10, 0, 0, Math.PI);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#0e1e33';
    ctx.stroke();

    // Arms & Remote Control
    this.drawRubberLimb(ctx, -9, 2, -16, 12, bodyColor, 4);
    this.drawCartoonGlove(ctx, -16, 12, '#ffffff', true);

    // Front Arm holding Remote Control
    this.drawRubberLimb(ctx, 8, 2, 18, 4, bodyColor, 4);
    this.drawCartoonGlove(ctx, 18, 4, '#ffffff', true);

    // Vintage Oswald Remote Control Gadget
    ctx.fillStyle = '#495057';
    ctx.fillRect(16, -3, 10, 14);
    ctx.strokeStyle = '#212529';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, -3, 10, 14);
    // Antenna
    ctx.strokeStyle = '#adb5bd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(21, -3);
    ctx.lineTo(21, -12);
    ctx.stroke();
    // Antenna tip
    ctx.fillStyle = isZapping ? '#00f5d4' : '#e63946';
    ctx.beginPath();
    ctx.arc(21, -13, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Electrical Zap Sparks
    if (isZapping) {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 2;
      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        ctx.moveTo(21, -13);
        ctx.lineTo(28 + Math.random() * 14, -13 + (Math.random() - 0.5) * 14);
        ctx.stroke();
      }
    }

    // Head
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, -10, 12, 0, Math.PI * 2);
    ctx.fill();

    // LONG RABBIT EARS (Or Helicopter Blades!)
    if (isHovering) {
      // Helicopter Rotor Spin
      ctx.save();
      ctx.translate(0, -22);
      const rotorAngle = this.animTime * 28;
      ctx.rotate(rotorAngle);
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Classic Long Floppy Rabbit Ears
      ctx.fillStyle = bodyColor;
      // Left Ear
      ctx.beginPath();
      ctx.ellipse(-6, -28, 5, 18, -0.2, 0, Math.PI * 2);
      ctx.fill();
      // Right Ear
      ctx.beginPath();
      ctx.ellipse(6, -28, 5, 18, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Face Mask
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.ellipse(2, -8, 9, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(8, -8, 3.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pie-Cut Eyes
    this.drawPieEye(ctx, -1, -12, 2.8, 5.5, -0.1);
    this.drawPieEye(ctx, 5, -12, 2.8, 5.5, 0.1);

    // Smile
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#111';
    ctx.beginPath();
    ctx.arc(3, -4, 5, 0, Math.PI * 0.8);
    ctx.stroke();

    ctx.restore();
  }

  // Draw Rescuable Friends (Minnie, Donald, Goofy)
  drawRescuable(ctx, x, y, character, isRescued) {
    ctx.save();
    ctx.translate(x, y);

    if (character === 'minnie') {
      // 1928 Minnie Mouse
      // Hat with Flower
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.ellipse(0, -18, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Flower Stem & Petals
      ctx.strokeStyle = '#2d6a4f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(4, -30);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(4, -30, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(4, -30, 2, 0, Math.PI * 2);
      ctx.fill();

      // Ears & Head
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(-12, -22, 9, 0, Math.PI * 2);
      ctx.arc(12, -22, 9, 0, Math.PI * 2);
      ctx.arc(0, -10, 11, 0, Math.PI * 2);
      ctx.fill();

      // Face Mask & Eyelashes
      ctx.fillStyle = '#f3ebd9';
      ctx.beginPath();
      ctx.ellipse(0, -8, 9, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      this.drawPieEye(ctx, -2, -12, 2.8, 5, -0.1);
      this.drawPieEye(ctx, 4, -12, 2.8, 5, 0.1);

      // Eyelashes
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, -17); ctx.lineTo(-7, -20);
      ctx.moveTo(6, -17); ctx.lineTo(9, -20);
      ctx.stroke();

      // Polka-Dot Skirt
      ctx.fillStyle = '#d90429';
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.lineTo(12, 4);
      ctx.lineTo(16, 18);
      ctx.lineTo(-16, 18);
      ctx.closePath();
      ctx.fill();

      // White Polka Dots
      ctx.fillStyle = '#ffffff';
      [-8, 0, 8].forEach(px => {
        ctx.beginPath();
        ctx.arc(px, 11, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Waving Hands
      const wave = Math.sin(this.animTime * 8) * 8;
      this.drawRubberLimb(ctx, -8, 2, -18, 0 + wave, '#111', 3.5);
      this.drawCartoonGlove(ctx, -18, 0 + wave, '#fff', true);

    } else if (character === 'donald') {
      // 1940s Donald Duck
      // Sailor Hat
      ctx.fillStyle = '#1d3557';
      ctx.beginPath();
      ctx.ellipse(2, -24, 8, 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Black Ribbon
      ctx.fillStyle = '#111';
      ctx.fillRect(-6, -24, 4, 10);

      // Head & Feathers
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -12, 11, 0, Math.PI * 2);
      ctx.fill();

      // Big Yellow Duck Bill
      ctx.fillStyle = '#f4a261';
      ctx.beginPath();
      ctx.ellipse(8, -8, 10, 5, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e76f51';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.ellipse(0, -15, 2, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(5, -15, 2, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sailor Shirt & Red Bow Tie
      ctx.fillStyle = '#1d3557';
      ctx.beginPath();
      ctx.ellipse(0, 8, 12, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Bow Tie
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.moveTo(-5, 0); ctx.lineTo(5, 4); ctx.lineTo(5, -4); ctx.closePath();
      ctx.moveTo(5, 0); ctx.lineTo(-5, 4); ctx.lineTo(-5, -4); ctx.closePath();
      ctx.fill();

    } else if (character === 'goofy') {
      // Modern Goofy
      // Tall Green Hat
      ctx.fillStyle = '#588157';
      ctx.beginPath();
      ctx.ellipse(0, -22, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-5, -34, 10, 14);

      // Floppy Long Dog Ears
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.ellipse(-12, -8, 4, 16, 0.2, 0, Math.PI * 2);
      ctx.ellipse(12, -8, 4, 16, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Head & Muzzle
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(0, -12, 10, 0, Math.PI * 2);
      ctx.fill();
      // Muzzle
      ctx.fillStyle = '#eae2cf';
      ctx.beginPath();
      ctx.ellipse(2, -6, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Bulbous Black Nose
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(10, -8, 4, 0, Math.PI * 2);
      ctx.fill();
      // 2 Big Buck Teeth
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, -1, 3, 4);
      ctx.fillRect(4, -1, 3, 4);

      // Orange Turtleneck & Brown Vest
      ctx.fillStyle = '#f77f00';
      ctx.beginPath();
      ctx.ellipse(0, 12, 12, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b1e16';
      ctx.fillRect(-11, 4, 4, 16);
      ctx.fillRect(7, 4, 4, 16);
    }

    // Trapped Bubble / Celluloid Ring if not yet rescued
    if (!isRescued) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // "HELP!" Cartoon Speech Bubble
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.roundRect(-22, -48, 44, 18, 6);
      ctx.fill();
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#e63946';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HELP!', 0, -35);
    }

    ctx.restore();
  }

  // Draw Enchanted Walking Broom (1940s summoned companion / platform)
  drawEnchantedBroom(ctx, x, y, facing, walkPhase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    // Broom Bristles (Base)
    ctx.fillStyle = '#d4a373';
    ctx.beginPath();
    ctx.moveTo(-10, 18);
    ctx.lineTo(10, 18);
    ctx.lineTo(14, 30);
    ctx.lineTo(-14, 30);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8d5b4c';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Wooden Handle
    ctx.strokeStyle = '#9c6644';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(0, -28);
    ctx.stroke();

    // Twin Wooden Water Buckets carried on arms
    const armWobble = Math.sin(walkPhase) * 6;
    // Left Bucket
    this.drawWaterBucket(ctx, -16, 0 + armWobble);
    // Right Bucket
    this.drawWaterBucket(ctx, 16, 0 - armWobble);

    // Wooden Broom Arms
    ctx.strokeStyle = '#7f4f24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(-16, 0 + armWobble);
    ctx.moveTo(0, -6);
    ctx.lineTo(16, 0 - armWobble);
    ctx.stroke();

    // Cartoon Walking Legs (Split bristles)
    const legSwing = Math.sin(walkPhase * 2) * 8;
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-6, 30);
    ctx.lineTo(-6 - legSwing, 40);
    ctx.moveTo(6, 30);
    ctx.lineTo(6 + legSwing, 40);
    ctx.stroke();

    ctx.restore();
  }

  drawWaterBucket(ctx, bx, by) {
    ctx.save();
    ctx.translate(bx, by);
    // Bucket body
    ctx.fillStyle = '#b08968';
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.lineTo(6, 10);
    ctx.lineTo(-6, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#583101';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Metal hoops
    ctx.strokeStyle = '#9381ff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-7, -1); ctx.lineTo(7, -1);
    ctx.moveTo(-6, 6); ctx.lineTo(6, 6);
    ctx.stroke();
    // Sloshing water
    ctx.fillStyle = '#48cae4';
    ctx.beginPath();
    ctx.ellipse(0, -5, 7, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Draw The Phantom Ink Blot (Giant Boss)
  drawPhantomBlot(ctx, x, y, state) {
    const {
      phase = 1,
      hp = 100,
      maxHp = 100,
      isInvulnerable = false,
      stateName = 'idle'
    } = state;

    ctx.save();
    ctx.translate(x, y);

    const blotTime = this.animTime * 3;
    const breathe = Math.sin(blotTime) * 8;

    // Glowing Ink Shadow Aura
    const grad = ctx.createRadialGradient(0, -20, 20, 0, -20, 90);
    grad.addColorStop(0, 'rgba(15, 10, 18, 0.95)');
    grad.addColorStop(0.6, 'rgba(80, 10, 40, 0.5)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -20, 95 + breathe, 0, Math.PI * 2);
    ctx.fill();

    // Shifting Ink Tentacles (Wobbly procedural curves)
    ctx.fillStyle = '#0a080c';
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const tentacleLength = 55 + Math.sin(blotTime + i) * 20;
      const tx = Math.cos(angle) * tentacleLength;
      const ty = Math.sin(angle) * tentacleLength - 20;

      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.quadraticCurveTo(
        Math.cos(angle + 0.3) * (tentacleLength * 0.7),
        Math.sin(angle + 0.3) * (tentacleLength * 0.7) - 20,
        tx, ty
      );
      ctx.lineTo(
        Math.cos(angle - 0.3) * (tentacleLength * 0.5),
        Math.sin(angle - 0.3) * (tentacleLength * 0.5) - 20
      );
      ctx.closePath();
      ctx.fill();
    }

    // Main Ink Demon Torso
    ctx.fillStyle = isInvulnerable ? '#4a154b' : '#050308';
    ctx.beginPath();
    ctx.ellipse(0, -20, 50 + breathe * 0.5, 45 - breathe * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = phase === 3 ? '#00f5d4' : '#ff0054';
    ctx.stroke();

    // Giant Dripping Ink Droplets
    for (let d = 0; d < 5; d++) {
      const dropY = 20 + ((this.animTime * 60 + d * 30) % 50);
      const dropX = -35 + d * 18;
      ctx.fillStyle = '#050308';
      ctx.beginPath();
      ctx.arc(dropX, dropY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wicked Glowing Yellow / Red Eyes
    const eyeGlow = phase === 2 ? '#ff0054' : '#ffd166';
    ctx.fillStyle = eyeGlow;
    // Left Eye
    ctx.beginPath();
    ctx.ellipse(-18, -26, 12, 16, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Right Eye
    ctx.beginPath();
    ctx.ellipse(18, -26, 12, 16, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Sharp Pupils
    ctx.fillStyle = '#110508';
    ctx.beginPath();
    ctx.ellipse(-16, -26, 3, 10, -0.2, 0, Math.PI * 2);
    ctx.ellipse(16, -26, 3, 10, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Sharp Grinning Mouth with Jagged Teeth
    ctx.fillStyle = '#110508';
    ctx.beginPath();
    ctx.arc(0, -8, 24, 0.1, Math.PI * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = eyeGlow;
    ctx.stroke();

    // Jagged white/yellow teeth
    ctx.fillStyle = '#ffffff';
    for (let t = -18; t <= 18; t += 7) {
      ctx.beginPath();
      ctx.moveTo(t - 3, -6);
      ctx.lineTo(t, 2);
      ctx.lineTo(t + 3, -6);
      ctx.fill();
    }

    // Top Hat or Horns
    ctx.fillStyle = '#1b1420';
    ctx.fillRect(-22, -64, 44, 18);
    ctx.fillRect(-32, -48, 64, 6);
    ctx.fillStyle = '#ff0054';
    ctx.fillRect(-22, -50, 44, 4); // Hat ribbon

    ctx.restore();
  }

  // Draw Common Ink Minions
  drawInkMinion(ctx, x, y, state) {
    ctx.save();
    ctx.translate(x, y);

    const squish = Math.sin(this.animTime * 12) * 4;

    // Dripping Blob Body
    ctx.fillStyle = '#0a080c';
    ctx.beginPath();
    ctx.ellipse(0, 4, 14 + squish, 12 - squish, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a0ca3';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Yellow Mischievous Eyes
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(-5, 0, 3.5, 0, Math.PI * 2);
    ctx.arc(5, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Sharp Black Pupils
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-4, 0, 1.5, 0, Math.PI * 2);
    ctx.arc(6, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Helpers for Cartoon Shapes
  drawRubberLimb(ctx, x1, y1, x2, y2, color, thickness) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.moveTo(x1, y1);
    // Curve midpoint outward for rubber-hose aesthetic
    const mx = (x1 + x2) / 2 + (x2 > x1 ? 4 : -4);
    const my = (y1 + y2) / 2 + 3;
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
  }

  drawCartoonShoe(ctx, x, y, color, is1928) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x + 2, y, 9, 6, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = is1928 ? '#1a1612' : '#b27a00';
    ctx.stroke();
  }

  drawCartoonGlove(ctx, x, y, color, is1928) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = is1928 ? '#1a1612' : '#333';
    ctx.stroke();

    // 3 Dart Stitches on back of glove
    ctx.strokeStyle = is1928 ? '#1a1612' : '#222';
    ctx.lineWidth = 1;
    [-2, 0, 2].forEach(ox => {
      ctx.beginPath();
      ctx.moveTo(x + ox, y - 4);
      ctx.lineTo(x + ox, y + 2);
      ctx.stroke();
    });
  }

  drawCartoonFist(ctx, x, y, color, is1928, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = is1928 ? '#111' : '#333';
    ctx.stroke();
    // Knuckles
    for (let k = -6; k <= 6; k += 4) {
      ctx.beginPath();
      ctx.arc(k, -8, 3, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawPieEye(ctx, x, y, rw, rh, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = '#11100e';
    ctx.beginPath();
    ctx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pie-slice notch cutout
    ctx.fillStyle = '#e6decb';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, rw + 1, -Math.PI * 0.15, Math.PI * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawStar(ctx, x, y, r, points) {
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

  drawSqueakyMallet(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.3);
    // Mallet Handle
    ctx.fillStyle = '#b08968';
    ctx.fillRect(-4, 0, 8, 32);
    // Mallet Head (Giant Barrel)
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.roundRect(-20, -18, 40, 24, 6);
    ctx.fill();
    ctx.strokeStyle = '#9d0208';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Yellow Squeaker Caps on ends
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-22, -16, 5, 20);
    ctx.fillRect(17, -16, 5, 20);
    ctx.restore();
  }

  drawPaintbrush(ctx, x, y, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.4);
    // Wooden Brush Handle
    ctx.fillStyle = '#b08968';
    ctx.fillRect(-2, 0, 4, 22);
    // Metal ferrule
    ctx.fillStyle = '#ced4da';
    ctx.fillRect(-3, -4, 6, 5);
    // Bristles soaked in glowing paint
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-3, -4);
    ctx.lineTo(3, -4);
    ctx.lineTo(0, -14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawThinnerBottle(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    // Glass flask
    ctx.fillStyle = 'rgba(180, 240, 200, 0.5)';
    ctx.beginPath();
    ctx.roundRect(-6, -8, 12, 18, 3);
    ctx.fill();
    ctx.strokeStyle = '#2d6a4f';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Green solvent liquid inside
    ctx.fillStyle = '#52b788';
    ctx.fillRect(-5, 0, 10, 8);
    // Cork stopper
    ctx.fillStyle = '#9c6644';
    ctx.fillRect(-3, -11, 6, 3);
    ctx.restore();
  }

  // Draw Celluloid Golden Film Reel Collectible
  drawFilmReel(ctx, x, y, collected) {
    if (collected) return;
    ctx.save();
    ctx.translate(x, y);
    const spin = this.animTime * 3;
    ctx.rotate(spin);

    // Golden Reel Rim
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Reel Spoke holes
    ctx.fillStyle = '#221c15';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 7, Math.sin(a) * 7, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Center spindle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

window.toonSprites = new ToonSpriteRenderer();
