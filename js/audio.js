/**
 * Toon Reel: The Lost Reel - Audio Engine
 * 100% Procedural Web Audio API sound synthesizer
 * Features era-adaptive music (1928 Ragtime, 1940s Sorcerer Danse, Modern Epic)
 * and slapstick cartoon sound effects with zero external audio assets!
 */

class ToonAudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.currentEra = '1928';
    this.isPlayingMusic = false;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    // Filters for era sound profiles
    this.phonographFilter = null;
    this.projectorNoiseNode = null;
    this.currentSequenceTimer = null;
    this.stepIndex = 0;
    this.tempo = 120; // BPM
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    this.ctx = new AudioContext();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.45, this.ctx.currentTime);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(0.65, this.ctx.currentTime);
    this.sfxGain.connect(this.masterGain);

    // Bandpass phonograph filter for 1928 era
    this.phonographFilter = this.ctx.createBiquadFilter();
    this.phonographFilter.type = 'bandpass';
    this.phonographFilter.frequency.setValueAtTime(1400, this.ctx.currentTime);
    this.phonographFilter.Q.setValueAtTime(0.9, this.ctx.currentTime);

    this.updateEraAudioFilter(this.currentEra);
    this.startMusic();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.85, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  setEra(era) {
    if (this.currentEra === era) return;
    this.currentEra = era;
    this.updateEraAudioFilter(era);
    this.playSfx('reelShift');
  }

  updateEraAudioFilter(era) {
    if (!this.ctx || !this.musicGain) return;

    // Disconnect old chain
    this.musicGain.disconnect();

    if (era === '1928') {
      // 1928: Scratchy phonograph bandpass + low-fi treble cut
      this.musicGain.connect(this.phonographFilter);
      this.phonographFilter.disconnect();
      this.phonographFilter.connect(this.masterGain);
      this.tempo = 135;
    } else if (era === '1940') {
      // 1940s: Lush rich full spectrum with slight reverb/delay emulation
      this.musicGain.connect(this.masterGain);
      this.tempo = 124;
    } else {
      // Modern: Crisp punchy high-definition sound
      this.musicGain.connect(this.masterGain);
      this.tempo = 130;
    }
  }

  // Note pitch helper (semitones to Hz)
  noteFreq(note, octave = 4) {
    const notes = { 'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11 };
    const semitone = notes[note] !== undefined ? notes[note] : 0;
    const midi = 12 + (octave * 12) + semitone;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Slapstick Sound Effects
  playSfx(name, opts = {}) {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    switch (name) {
      case 'jump': {
        // Cartoon slide whistle ascending sweep
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, t);
        osc.frequency.exponentialRampToValueAtTime(660, t + 0.22);
        g.gain.setValueAtTime(0.4, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.25);
        break;
      }

      case 'land': {
        // Bouncy boing
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(70, t + 0.12);
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.14);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.14);
        break;
      }

      case 'stretch': {
        // Rubber hose stretch slinky whoosh
        const osc = this.ctx.createOscillator();
        const mod = this.ctx.createOscillator();
        const modGain = this.ctx.createGain();
        const g = this.ctx.createGain();

        mod.frequency.setValueAtTime(28, t);
        modGain.gain.setValueAtTime(80, t);
        mod.connect(osc.frequency);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(740, t + 0.18);

        g.gain.setValueAtTime(0.3, t);
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.2);

        osc.connect(g);
        g.connect(this.sfxGain);
        mod.start(t);
        osc.start(t);
        mod.stop(t + 0.2);
        osc.stop(t + 0.2);
        break;
      }

      case 'mallet': {
        // Squeaky cartoon hammer: high chirp + punchy wood thud
        // Chirp
        const squeak = this.ctx.createOscillator();
        const sg = this.ctx.createGain();
        squeak.type = 'sine';
        squeak.frequency.setValueAtTime(1400, t);
        squeak.frequency.exponentialRampToValueAtTime(2600, t + 0.08);
        sg.gain.setValueAtTime(0.4, t);
        sg.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        squeak.connect(sg);
        sg.connect(this.sfxGain);
        squeak.start(t);
        squeak.stop(t + 0.1);

        // Thud
        const thud = this.ctx.createOscillator();
        const tg = this.ctx.createGain();
        thud.type = 'square';
        thud.frequency.setValueAtTime(120, t);
        thud.frequency.exponentialRampToValueAtTime(40, t + 0.15);
        tg.gain.setValueAtTime(0.6, t);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        thud.connect(tg);
        tg.connect(this.sfxGain);
        thud.start(t);
        thud.stop(t + 0.18);
        break;
      }

      case 'magicSpark': {
        // Enchanted star chime arpeggio
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t + idx * 0.04);
          g.gain.setValueAtTime(0.2, t + idx * 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.04 + 0.25);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(t + idx * 0.04);
          osc.stop(t + idx * 0.04 + 0.25);
        });
        break;
      }

      case 'broomMarch': {
        // Wooden footstep clatter
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(180, t);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.06);
        break;
      }

      case 'paint': {
        // Wet ink brush stroke
        const bufSize = this.ctx.sampleRate * 0.15;
        const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.3));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(600, t);
        filter.frequency.linearRampToValueAtTime(1800, t + 0.14);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.4, t);
        g.gain.linearRampToValueAtTime(0.001, t + 0.15);
        noise.connect(filter);
        filter.connect(g);
        g.connect(this.sfxGain);
        noise.start(t);
        break;
      }

      case 'thinner': {
        // Solvent sizzle bubbles
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.linearRampToValueAtTime(250, t + 0.2);
        g.gain.setValueAtTime(0.3, t);
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.2);
        break;
      }

      case 'reelShift': {
        // Film projector click flutter & rewind
        for (let i = 0; i < 4; i++) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(500 - i * 60, t + i * 0.04);
          g.gain.setValueAtTime(0.3, t + i * 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.04 + 0.03);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(t + i * 0.04);
          osc.stop(t + i * 0.04 + 0.04);
        }
        break;
      }

      case 'zap': {
        // Oswald electric remote zap
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, t);
        osc.frequency.setValueAtTime(220, t + 0.04);
        osc.frequency.setValueAtTime(140, t + 0.08);
        g.gain.setValueAtTime(0.35, t);
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.16);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.16);
        break;
      }

      case 'copter': {
        // Oswald ear copter flutter
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(45, t);
        g.gain.setValueAtTime(0.25, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.1);
        break;
      }

      case 'collectReel': {
        // Golden fanfare chord
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, t + idx * 0.05);
          g.gain.setValueAtTime(0.3, t + idx * 0.05);
          g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.05 + 0.45);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(t + idx * 0.05);
          osc.stop(t + idx * 0.05 + 0.5);
        });
        break;
      }

      case 'damage': {
        // Cartoon comic "ouch" trombone slide down
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(280, t);
        osc.frequency.linearRampToValueAtTime(110, t + 0.35);
        g.gain.setValueAtTime(0.4, t);
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.38);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.38);
        break;
      }

      case 'enemySquash': {
        // Comic pop
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, t);
        osc.frequency.exponentialRampToValueAtTime(150, t + 0.1);
        g.gain.setValueAtTime(0.45, t);
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.12);
        break;
      }

      case 'whistle': {
        // Steamboat 3-tone steam whistle chord
        [440, 554.37, 659.25].forEach(f => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.2, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(t);
          osc.stop(t + 0.65);
        });
        break;
      }
    }
  }

  // Adaptive Interactive Music System
  startMusic() {
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.stepIndex = 0;
    this.scheduleNextBar();
  }

  scheduleNextBar() {
    if (!this.isPlayingMusic || !this.ctx) return;

    const beatDuration = 60 / this.tempo; // quarter note duration
    const stepDuration = beatDuration / 2; // eighth note step
    const barSteps = 16; // 2 bars of 4/4 or 3/8

    const startTime = this.ctx.currentTime + 0.05;

    for (let step = 0; step < barSteps; step++) {
      const stepTime = startTime + (step * stepDuration);
      this.playMusicStep(this.stepIndex % 32, stepTime, stepDuration);
      this.stepIndex++;
    }

    const nextBatchDelay = (barSteps * stepDuration * 1000) - 80;
    this.currentSequenceTimer = setTimeout(() => {
      this.scheduleNextBar();
    }, Math.max(20, nextBatchDelay));
  }

  playMusicStep(step, time, dur) {
    if (this.isMuted) return;

    if (this.currentEra === '1928') {
      // 1928: "Steamboat Rag" Stride Piano & Projector click
      // Rhythmic projector click on every step
      if (step % 2 === 0) {
        this.playProjectorClick(time);
      }

      // Stride bass (Oom-Pah: Low bass on 1 & 3, chord on 2 & 4)
      const beatInBar = step % 8;
      if (beatInBar === 0) {
        // Low Bass C or F
        const note = (step < 16) ? 'C' : 'F';
        this.playPianoTone(this.noteFreq(note, 2), time, dur * 1.4, 0.45);
      } else if (beatInBar === 4) {
        // Low Bass G or C
        const note = (step < 16) ? 'G' : 'C';
        this.playPianoTone(this.noteFreq(note, 2), time, dur * 1.4, 0.45);
      } else if (beatInBar === 2 || beatInBar === 6) {
        // Stride mid chord (E-G-B or A-C-E)
        this.playPianoTone(this.noteFreq('E', 3), time, dur * 0.8, 0.25);
        this.playPianoTone(this.noteFreq('G', 3), time, dur * 0.8, 0.25);
        this.playPianoTone(this.noteFreq('C', 4), time, dur * 0.8, 0.25);
      }

      // Syncopated Ragtime Treble Melody
      const melody1928 = [
        'C', null, 'D', 'D#', 'E', 'G', 'A', 'G',
        'E', null, 'D', null, 'C', 'D', 'C', null,
        'A', null, 'C', 'D', 'Eb', 'E', 'G', 'C',
        'B', 'A', 'G', 'E', 'D', 'C', 'D', null
      ];
      const melodyNote = melody1928[step];
      if (melodyNote) {
        this.playPianoTone(this.noteFreq(melodyNote, 4), time, dur * 0.9, 0.35);
      }

    } else if (this.currentEra === '1940') {
      // 1940s: "Sorcerer's Danse" (Paul Dukas Fantasia style in triple meter)
      const stepInMeasure = step % 6;
      
      // Deep bassoon / bass motif
      if (stepInMeasure === 0) {
        this.playOrchestralBass(this.noteFreq('D', 2), time, dur * 2.2, 0.4);
      } else if (stepInMeasure === 3) {
        this.playOrchestralBass(this.noteFreq('A', 2), time, dur * 1.8, 0.35);
      }

      // Celestial harp / bell chime arpeggios
      const sorcererMotif = [
        'D', 'F', 'A', 'D', 'F', 'A',
        'C#', 'E', 'A', 'C#', 'E', 'A',
        'D', 'G', 'Bb', 'D', 'G', 'Bb',
        'A', 'G', 'F', 'E', 'D', 'C#'
      ];
      const note = sorcererMotif[step % 24];
      if (note) {
        this.playMagicFlute(this.noteFreq(note, 4), time, dur * 0.8, 0.28);
      }

    } else {
      // Modern / Epic: Driving bass, synth lead, heroic momentum
      const beatInBar = step % 8;
      // Driving 8th-note electro-orchestral bass
      const bassRoots = ['A', 'A', 'F', 'F', 'C', 'C', 'G', 'G'];
      const bassNote = bassRoots[Math.floor(step / 4) % bassRoots.length];
      this.playModernBass(this.noteFreq(bassNote, 2), time, dur * 0.8, 0.4);

      // Heroic Lead arpeggio
      const modernLead = [
        'A', null, 'C', 'E', 'D', 'C', 'A', null,
        'F', 'A', 'C', 'F', 'E', null, 'D', null,
        'C', 'E', 'G', 'C', 'B', 'G', 'E', null,
        'G', 'B', 'D', 'G', 'A', null, null, null
      ];
      const leadNote = modernLead[step];
      if (leadNote) {
        this.playModernLead(this.noteFreq(leadNote, 4), time, dur * 1.1, 0.3);
      }
    }
  }

  // Instrument sound synthesizers
  playPianoTone(freq, time, dur, gainVal) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + dur);
  }

  playProjectorClick(time) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(80, time);
    g.gain.setValueAtTime(0.08, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.02);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.025);
  }

  playOrchestralBass(freq, time, dur, gainVal) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(280, time);

    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + dur);
  }

  playMagicFlute(freq, time, dur, gainVal) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    g.gain.setValueAtTime(gainVal * 0.5, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + dur);
  }

  playModernBass(freq, time, dur, gainVal) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, time);
    filter.frequency.exponentialRampToValueAtTime(150, time + dur);

    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.01, time + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + dur);
  }

  playModernLead(freq, time, dur, gainVal) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, time);

    g.gain.setValueAtTime(gainVal * 0.7, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + dur);
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.currentSequenceTimer) {
      clearTimeout(this.currentSequenceTimer);
    }
  }
}

window.toonAudio = new ToonAudioEngine();
