// Sound and music, all synthesized with WebAudio — no audio files, no network.
// The room has a voice: wind outside the glass, fire in the stove, a music-box
// motif that returns when the room is quiet, and one small sound for each deed.

// A gentle music-box motif in A minor, played as sine notes with a long decay.
const MOTIF = [
  [880, 0], [659, 0.5], [523, 1.0], [659, 1.5],
  [784, 2.0], [659, 2.5], [587, 3.0], [523, 3.5],
  [440, 4.0], [523, 4.5], [587, 5.0], [659, 5.5],
  [784, 6.0], [880, 6.5], [1047, 7.0], [880, 7.5],
];
const MOTIF_GAP = 14;

/** Create the sound engine. It stays silent until the first gesture wakes it. */
export function createAudio() {
  const engine = {
    ctx: null,
    master: null,
    windGain: null,
    fireGain: null,
    motifTimer: null,
    started: false,
    muted: false,

    /** Wake the AudioContext from the first click or keypress. */
    ensure() {
      if (this.started) return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.5;
        this.master.connect(this.ctx.destination);
        this.startWind();
        this.startFire();
        this.scheduleMotif();
        this.started = true;
      } catch {
        // No audio on this machine: the game plays on silently.
        this.ctx = null;
      }
    },

    /** The sea wind: looped filtered noise, breathing slowly in and out. */
    startWind() {
      const ctx = this.ctx;
      const len = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      this.windGain = ctx.createGain();
      this.windGain.gain.value = 0.05;
      source.connect(filter).connect(this.windGain).connect(this.master);
      source.start();
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.025;
      lfo.connect(lfoGain).connect(this.windGain.gain);
      lfo.start();
    },

    /** The stove fire: tiny random crackles, one every little while. */
    startFire() {
      const ctx = this.ctx;
      this.fireGain = ctx.createGain();
      this.fireGain.gain.value = 0.12;
      this.fireGain.connect(this.master);
      const crackle = () => {
        if (!this.ctx) return;
        if (Math.random() < 0.6) this.pop(0.02 + Math.random() * 0.05);
        window.setTimeout(crackle, 120 + Math.random() * 700);
      };
      window.setTimeout(crackle, 400);
    },

    /** One short noise pop, for a fire crackle. */
    pop(volume) {
      const ctx = this.ctx;
      if (!ctx) return;
      const len = Math.floor(ctx.sampleRate * 0.03);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 900 + Math.random() * 1800;
      const gain = ctx.createGain();
      gain.gain.value = volume;
      source.connect(filter).connect(gain).connect(this.fireGain);
      source.start();
    },

    /** One sine note with a soft attack and a long decay — the music box. */
    note(freq, when, duration, volume) {
      const ctx = this.ctx;
      if (!ctx) return;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(volume, when + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(gain).connect(this.master);
      osc.start(when);
      osc.stop(when + duration + 0.1);
    },

    /** Play the motif once, then again after a quiet gap. */
    scheduleMotif() {
      if (!this.ctx) return;
      const play = () => {
        if (!this.ctx) return;
        const base = this.ctx.currentTime + 0.1;
        for (const [freq, offset] of MOTIF) this.note(freq, base + offset, 1.8, 0.055);
        this.motifTimer = window.setTimeout(play, (MOTIF_GAP + 8) * 1000);
      };
      play();
    },

    /** A low wooden thunk for using a thing. */
    thunk() {
      const ctx = this.ctx;
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(70, t + 0.12);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(gain).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.2);
    },

    /** A soft footstep: a filtered noise tap. */
    step() {
      const ctx = this.ctx;
      if (!ctx) return;
      const t = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.05);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 500;
      const gain = ctx.createGain();
      gain.gain.value = 0.12;
      source.connect(filter).connect(gain).connect(this.master);
      source.start(t);
    },

    /** A two-note chime for picking something up. */
    pickup() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.note(880, t, 0.6, 0.12);
      this.note(1318, t + 0.09, 0.8, 0.1);
    },

    /** A deep clunk for the door unlocking. */
    unlock() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.note(220, t, 0.3, 0.2);
      this.note(330, t + 0.12, 0.4, 0.18);
      this.thunk();
    },

    /** A low, kind buzz for a thing that does not work. */
    error() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.note(196, t, 0.25, 0.09);
      this.note(185, t + 0.1, 0.3, 0.08);
    },

    /** A gull's cry: two descending slides. */
    gull() {
      const ctx = this.ctx;
      if (!ctx) return;
      for (let k = 0; k < 2; k += 1) {
        const t = ctx.currentTime + k * 0.28;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1400, t);
        osc.frequency.exponentialRampToValueAtTime(700, t + 0.22);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        osc.connect(gain).connect(this.master);
        osc.start(t);
        osc.stop(t + 0.26);
      }
    },

    /** The win: a rising arpeggio, then the motif in a higher voice. */
    win() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      [523, 659, 784, 1047, 1319].forEach((freq, i) => this.note(freq, t + i * 0.12, 1.2, 0.12));
      this.note(1568, t + 0.7, 2.2, 0.1);
    },

    /** A small blip for a button or a dialogue choice. */
    blip() {
      if (!this.ctx) return;
      this.note(660, this.ctx.currentTime, 0.15, 0.07);
    },

    /** Play a named deed-sound. */
    play(name) {
      if (!this.started || this.muted) return;
      if (name === 'pickup') this.pickup();
      else if (name === 'use') this.thunk();
      else if (name === 'unlock') this.unlock();
      else if (name === 'error') this.error();
      else if (name === 'gull') this.gull();
      else if (name === 'win') this.win();
      else if (name === 'talk' || name === 'step') { /* talk and steps are quiet by design */ }
    },

    /** Mute or unmute everything at once. */
    setMuted(muted) {
      this.muted = muted;
      if (this.master) this.master.gain.value = muted ? 0 : 0.5;
    },
  };
  return engine;
}
