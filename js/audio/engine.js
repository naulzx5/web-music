/**
 * SONORA Studio Web Audio Engine
 * Hybrid Engine:
 *  - Mode A: Sample-accurate lookahead Multi-Track Musical Synthesizer (Chords, Bass, Lead, Drums, Delay, Vinyl)
 *  - Mode B: Native HTMLAudioElement for user-uploaded MP3/WAV/OGG/FLAC files
 * Both modes route through the same 5-Band Parametric Equalizer -> Master Limiter -> Gain -> FFT Analyser.
 */

const EQ_FREQUENCIES = [60, 230, 910, 3600, 14000];
const EQ_TYPES = ['lowshelf', 'peaking', 'peaking', 'peaking', 'highshelf'];

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class SonoraAudioEngine {
  constructor() {
    this.ctx = null;
    this.busInput = null;
    this.delaySend = null;
    this.eqFilters = [];
    this.compressor = null;
    this.masterGain = null;
    this.analyser = null;
    this.noiseBuffer = null;

    // Local audio element bridge
    this.audioEl = new Audio();
    this.audioEl.crossOrigin = 'anonymous';
    this.mediaSource = null;

    // Playback state
    this.track = null;
    this.isPlaying = false;
    this.volume = 0.78;
    this.isMuted = false;
    this.eqGains = [0, 0, 0, 0, 0];

    // Synth timeline state
    this.currentTime = 0;
    this.lastTickPerf = 0;
    this.schedulerTimer = null;
    this.nextStepTime = 0;
    this.currentStep = 0;

    // Vinyl subtle noise node
    this.vinylGain = null;
    this.vinylSource = null;

    // Callbacks
    this.onTimeUpdate = null;
    this.onEnded = null;

    this.audioEl.addEventListener('ended', () => {
      if (this.track?.isLocal) {
        this.isPlaying = false;
        if (this.onEnded) this.onEnded();
      }
    });

    this.audioEl.addEventListener('timeupdate', () => {
      if (this.track?.isLocal && this.isPlaying) {
        this.currentTime = this.audioEl.currentTime;
        if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, this.audioEl.duration || this.track.duration);
      }
    });
  }

  _ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.busInput = this.ctx.createGain();
    this.busInput.gain.value = 0.85;

    // Subtle stereo-style warm echo send
    this.delaySend = this.ctx.createGain();
    this.delaySend.gain.value = 0.24;
    const delayNode = this.ctx.createDelay(1.2);
    delayNode.delayTime.value = 0.34;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2600;
    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.value = 0.3;

    this.delaySend.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayFilter.connect(this.busInput);

    // 5-Band Equalizer chain
    this.eqFilters = EQ_FREQUENCIES.map((freq, idx) => {
      const f = this.ctx.createBiquadFilter();
      f.type = EQ_TYPES[idx];
      f.frequency.value = freq;
      f.Q.value = 1.1;
      f.gain.value = this.eqGains[idx] || 0;
      return f;
    });

    // Master Limiter / Warm Compressor
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -10;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.008;
    this.compressor.release.value = 0.18;

    // Master Volume
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;

    // FFT Analyser for smooth visualizers
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.82;

    // Wire graph
    let node = this.busInput;
    for (const eq of this.eqFilters) {
      node.connect(eq);
      node = eq;
    }
    node.connect(this.compressor);
    this.compressor.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    // Attach HTMLAudioElement into exact same EQ + Analyser bus
    try {
      this.mediaSource = this.ctx.createMediaElementSource(this.audioEl);
      this.mediaSource.connect(this.busInput);
    } catch {
      // Already connected
    }

    // Pre-generate white noise buffer for percussion & vinyl dust
    const len = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  loadTrack(track, autoPlay = false) {
    this.stopScheduler();
    this._stopVinyl();
    this.audioEl.pause();

    this.track = track;
    this.currentTime = 0;
    this.currentStep = 0;

    if (track?.isLocal && track.audioUrl) {
      this.audioEl.src = track.audioUrl;
      this.audioEl.currentTime = 0;
    }

    if (autoPlay) {
      this.play();
    } else {
      this.isPlaying = false;
      if (this.onTimeUpdate && track) {
        this.onTimeUpdate(0, track.duration || 180);
      }
    }
  }

  play() {
    if (!this.track) return;
    this._ensureContext();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    this.isPlaying = true;

    if (this.track.isLocal && this.track.audioUrl) {
      this.audioEl.currentTime = this.currentTime;
      this.audioEl.play().catch(() => {});
      return;
    }

    // Synth track start
    this.lastTickPerf = performance.now();
    this.nextStepTime = this.ctx.currentTime + 0.04;
    this._syncStepFromTime();
    if (this.track.synth?.vinyl) {
      this._startVinyl();
    }
    this._startScheduler();
  }

  pause() {
    this.isPlaying = false;
    this.stopScheduler();
    this._stopVinyl();
    if (this.track?.isLocal) {
      this.audioEl.pause();
      this.currentTime = this.audioEl.currentTime;
    }
  }

  seek(seconds) {
    if (!this.track) return;
    const duration = this.track.isLocal ? (this.audioEl.duration || this.track.duration || 1) : (this.track.duration || 180);
    const clamped = Math.max(0, Math.min(seconds, duration));
    this.currentTime = clamped;

    if (this.track.isLocal) {
      this.audioEl.currentTime = clamped;
    } else {
      this._syncStepFromTime();
      this.lastTickPerf = performance.now();
      if (this.ctx && this.isPlaying) {
        this.nextStepTime = this.ctx.currentTime + 0.04;
      }
    }

    if (this.onTimeUpdate) {
      this.onTimeUpdate(this.currentTime, duration);
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.volume > 0 && this.isMuted) {
      this.isMuted = false;
    }
    this._applyGain();
  }

  setMuted(muted) {
    this.isMuted = muted;
    this._applyGain();
  }

  _applyGain() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.isMuted ? 0 : Math.pow(this.volume, 1.35);
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
  }

  setEqGain(bandIndex, db) {
    const clamped = Math.max(-12, Math.min(12, db));
    this.eqGains[bandIndex] = clamped;
    if (this.eqFilters[bandIndex] && this.ctx) {
      this.eqFilters[bandIndex].gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.025);
    }
  }

  setAllEqGains(gains) {
    gains.forEach((db, i) => this.setEqGain(i, db));
  }

  getFrequencyData() {
    if (!this.analyser || !this.isPlaying) return null;
    const arr = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(arr);
    return arr;
  }

  _syncStepFromTime() {
    if (!this.track?.synth) return;
    const stepDur = 60 / this.track.synth.bpm / 4; // 16th note
    this.currentStep = Math.floor(this.currentTime / stepDur);
  }

  _startScheduler() {
    this.stopScheduler();
    const lookahead = 0.13;

    this.schedulerTimer = setInterval(() => {
      if (!this.isPlaying || !this.track?.synth || !this.ctx) return;

      // Update wall clock time smoothly
      const nowPerf = performance.now();
      const dt = (nowPerf - this.lastTickPerf) / 1000;
      this.lastTickPerf = nowPerf;
      this.currentTime += dt;

      const duration = this.track.duration || 180;
      if (this.currentTime >= duration) {
        this.currentTime = duration;
        if (this.onTimeUpdate) this.onTimeUpdate(duration, duration);
        this.pause();
        if (this.onEnded) this.onEnded();
        return;
      }

      if (this.onTimeUpdate) {
        this.onTimeUpdate(this.currentTime, duration);
      }

      // Schedule sample-accurate audio events
      const bpm = this.track.synth.bpm || 90;
      const stepDur = 60 / bpm / 4; // 16th note
      const swing = this.track.synth.swing || 0;

      // Guard against tab-sleep lag
      if (this.nextStepTime < this.ctx.currentTime - 0.25) {
        this.nextStepTime = this.ctx.currentTime + 0.03;
      }

      while (this.nextStepTime < this.ctx.currentTime + lookahead) {
        const isOffbeat = this.currentStep % 2 === 1;
        const swingOffset = isOffbeat ? stepDur * swing : 0;
        this._scheduleStep(this.currentStep, this.nextStepTime + swingOffset, stepDur);
        this.nextStepTime += stepDur;
        this.currentStep++;
      }
    }, 25);
  }

  stopScheduler() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  _scheduleStep(step, time, stepDur) {
    const s = this.track.synth;
    const bar = Math.floor(step / 16);
    const stepInBar = step % 16;
    const chordIdx = bar % s.chords.length;
    const chord = s.chords[chordIdx];
    const bassNote = s.bass[chordIdx];

    // Smooth musical arrangement structure (Intro -> Verse -> Chorus -> Bridge)
    const sectionBar = bar % 20;
    const isIntro = bar < 2;
    const isChorus = sectionBar >= 10 && sectionBar < 16;
    const isBridge = sectionBar >= 16;

    // Gentle fade-out over final 6 seconds
    const remaining = (this.track.duration || 180) - this.currentTime;
    const fadeMul = remaining < 6 ? Math.max(0.05, remaining / 6) : 1;

    // 1. Chords / Pad accompaniment
    if (stepInBar === 0 || (isChorus && stepInBar === 8 && s.drumStyle !== 'ambient')) {
      const chordDur = stepInBar === 0 && !isChorus ? stepDur * 15.2 : stepDur * 7.6;
      const chordVel = (isChorus ? 0.14 : 0.11) * fadeMul;
      this._playChord(chord, time, chordDur, chordVel, s.leadTone);
    } else if (s.drumStyle === 'acoustic' && (stepInBar === 4 || stepInBar === 10 || stepInBar === 14)) {
      // Gentle acoustic guitar strumming arpeggio accents
      const arpNote = chord[stepInBar % chord.length];
      this._playPluck(midiToFreq(arpNote), time, stepDur * 4, 0.09 * fadeMul);
    }

    // 2. Warm Bassline
    if (!isIntro) {
      const playBass =
        (s.drumStyle === 'house' && (stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14)) ||
        (s.drumStyle === 'synthwave' && stepInBar % 2 === 0) ||
        (s.drumStyle === 'jazz' && stepInBar % 4 === 0) ||
        (s.drumStyle !== 'house' && s.drumStyle !== 'synthwave' && s.drumStyle !== 'jazz' && (stepInBar === 0 || stepInBar === 10));

      if (playBass) {
        let note = bassNote;
        if (s.drumStyle === 'jazz' && stepInBar === 8) note += 5;
        if (s.drumStyle === 'jazz' && stepInBar === 12) note += 7;
        if (s.drumStyle === 'synthwave' && stepInBar % 4 === 2) note += 12;
        const bassDur = s.drumStyle === 'synthwave' ? stepDur * 1.7 : stepDur * 4.5;
        this._playBass(midiToFreq(note), time, bassDur, (isChorus ? 0.28 : 0.22) * fadeMul, s.drumStyle);
      }
    }

    // 3. Melodic Lead Phrase (plays on alternating 8th notes for lyrical breathing space)
    if (!isIntro && !isBridge && stepInBar % 2 === 0) {
      const melIdx = ((bar % 2) * 8 + stepInBar / 2) % s.melody.length;
      const midi = s.melody[melIdx];
      if (midi > 0) {
        const octaveShift = isChorus && melIdx % 4 === 0 ? 12 : 0;
        const freq = midiToFreq(midi + octaveShift);
        const vel = (isChorus ? 0.19 : 0.14) * fadeMul;
        this._playLead(freq, time, stepDur * 3.4, vel, s.leadTone);
      }
    }

    // 4. Drums / Percussion
    if (!isIntro && s.drumStyle !== 'ambient') {
      this._scheduleDrums(s.drumStyle, stepInBar, time, fadeMul, isChorus, isBridge);
    }
  }

  _scheduleDrums(style, step, time, fade, isChorus, isBridge) {
    if (style === 'house') {
      if (step % 4 === 0) this._playKick(time, 0.42 * fade, 150, 42);
      if (step === 4 || step === 12) this._playSnare(time, 0.18 * fade, true);
      if (step % 4 === 2) this._playHat(time, 0.12 * fade, 0.08);
      if (isChorus && step % 2 === 1) this._playHat(time, 0.05 * fade, 0.03);
    } else if (style === 'synthwave') {
      if (step === 0 || step === 8 || (isChorus && step === 10)) this._playKick(time, 0.42 * fade, 145, 44);
      if (step === 4 || step === 12) this._playSnare(time, 0.26 * fade, false);
      if (step % 2 === 0) this._playHat(time, 0.08 * fade, 0.045);
    } else if (style === 'lofi') {
      if (step === 0 || step === 10 || (isChorus && step === 7)) this._playKick(time, 0.34 * fade, 115, 46);
      if (!isBridge && (step === 4 || step === 12)) this._playSnare(time, 0.14 * fade, true);
      if (step % 2 === 0) this._playHat(time, (step % 4 === 0 ? 0.065 : 0.035) * fade, 0.035);
    } else if (style === 'rnb') {
      if (step === 0 || step === 6 || step === 10) this._playKick(time, 0.36 * fade, 125, 43);
      if (step === 4 || step === 12) this._playSnare(time, 0.18 * fade, true);
      if (step % 2 === 0 || (isChorus && step === 15)) this._playHat(time, 0.06 * fade, 0.04);
    } else if (style === 'jazz') {
      if (step === 0 || step === 10) this._playKick(time, 0.18 * fade, 95, 48);
      if (step % 4 === 0 || step === 6 || step === 14) this._playHat(time, 0.065 * fade, 0.11);
      if (step === 4 || step === 12) this._playSnare(time, 0.07 * fade, true);
    } else if (style === 'acoustic') {
      if (step === 0 || step === 8) this._playKick(time, 0.24 * fade, 105, 48);
      if (step === 4 || step === 12) this._playSnare(time, 0.09 * fade, true);
      if (step % 2 === 0) this._playHat(time, 0.04 * fade, 0.03);
    }
  }

  _playChord(notes, time, dur, gainVal, tone) {
    const ctx = this.ctx;
    const perNote = gainVal / Math.max(1, notes.length * 0.72);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(tone === 'sawLead' ? 2200 : 1650, time);
    filter.frequency.exponentialRampToValueAtTime(620, time + dur);
    filter.connect(this.busInput);
    filter.connect(this.delaySend);

    notes.forEach((midi, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = tone === 'sawLead' ? 'sawtooth' : idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(midiToFreq(midi), time);
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, time);

      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(perNote, time + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

      osc.connect(env);
      env.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.06);
    });
  }

  _playBass(freq, time, dur, gainVal, style) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = style === 'synthwave' || style === 'house' ? 'sawtooth' : 'triangle';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    sub.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(style === 'synthwave' ? 780 : 420, time);
    filter.frequency.exponentialRampToValueAtTime(160, time + dur);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainVal, time + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(env);
    env.connect(this.busInput);

    osc.start(time);
    sub.start(time);
    osc.stop(time + dur + 0.04);
    sub.stop(time + dur + 0.04);
  }

  _playLead(freq, time, dur, gainVal, tone) {
    if (tone === 'pluck') {
      this._playPluck(freq, time, dur, gainVal);
      return;
    }

    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    if (tone === 'sawLead') {
      osc.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc2.detune.value = 9;
      filter.frequency.setValueAtTime(2800, time);
      filter.frequency.exponentialRampToValueAtTime(900, time + dur);
    } else if (tone === 'bell') {
      osc.type = 'sine';
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, time);
      filter.frequency.setValueAtTime(4200, time);
    } else if (tone === 'flute') {
      osc.type = 'sine';
      osc2.type = 'sine';
      osc2.detune.value = 4;
      filter.frequency.setValueAtTime(1900, time);
    } else {
      // rhodes / piano
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, time);
      filter.frequency.setValueAtTime(2400, time);
      filter.frequency.exponentialRampToValueAtTime(750, time + dur);
    }

    osc.frequency.setValueAtTime(freq, time);
    if (tone !== 'bell' && tone !== 'rhodes' && tone !== 'piano') {
      osc2.frequency.setValueAtTime(freq, time);
    }

    const attack = tone === 'flute' ? 0.08 : 0.015;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainVal, time + attack);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = tone === 'sawLead' ? 0.7 : 0.25;

    osc.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.busInput);
    env.connect(this.delaySend);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
  }

  _playPluck(freq, time, dur, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, time);
    filter.frequency.exponentialRampToValueAtTime(540, time + Math.min(dur, 0.32));

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainVal, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.busInput);
    env.connect(this.delaySend);

    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  _playKick(time, gainVal, startFreq, endFreq) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.09);

    env.gain.setValueAtTime(gainVal, time);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.26);

    osc.connect(env);
    env.connect(this.busInput);
    osc.start(time);
    osc.stop(time + 0.28);
  }

  _playSnare(time, gainVal, soft) {
    const ctx = this.ctx;
    // Noise burst
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = soft ? 1600 : 2200;
    filter.Q.value = 0.8;

    const env = ctx.createGain();
    env.gain.setValueAtTime(gainVal, time);
    env.gain.exponentialRampToValueAtTime(0.001, time + (soft ? 0.13 : 0.22));

    src.connect(filter);
    filter.connect(env);
    env.connect(this.busInput);
    src.start(time, Math.random() * 0.5, 0.24);

    // Snare body
    const body = ctx.createOscillator();
    const bodyEnv = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, time);
    body.frequency.exponentialRampToValueAtTime(110, time + 0.07);
    bodyEnv.gain.setValueAtTime(gainVal * 0.55, time);
    bodyEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
    body.connect(bodyEnv);
    bodyEnv.connect(this.busInput);
    body.start(time);
    body.stop(time + 0.1);
  }

  _playHat(time, gainVal, dur) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7600;
    const env = ctx.createGain();
    env.gain.setValueAtTime(gainVal, time);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    src.connect(hp);
    hp.connect(env);
    env.connect(this.busInput);
    src.start(time, Math.random(), dur + 0.02);
  }

  _startVinyl() {
    this._stopVinyl();
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2800;
    bp.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.012;

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.busInput);
    src.start();
    this.vinylSource = src;
    this.vinylGain = gain;
  }

  _stopVinyl() {
    if (this.vinylSource) {
      try {
        this.vinylSource.stop();
      } catch {
        // ignore
      }
      this.vinylSource.disconnect();
      this.vinylSource = null;
    }
  }
}
