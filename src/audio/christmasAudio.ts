/**
 * Procedural Web Audio API Christmas music-box engine & tactile SFX.
 * Zero external audio URLs; unlocks safely on first user gesture.
 */

type NoteEvent = { midi: number | null; beats: number; harmony?: number };

const MIDI_FREQ = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

// Gentle music-box arrangement: "We Wish You a Merry Christmas" (in F major)
const WE_WISH_MELODY: NoteEvent[] = [
  { midi: 60, beats: 1 },
  { midi: 65, beats: 1, harmony: 53 },
  { midi: 65, beats: 0.5 },
  { midi: 67, beats: 0.5 },
  { midi: 65, beats: 0.5 },
  { midi: 64, beats: 0.5 },
  { midi: 62, beats: 1, harmony: 50 },
  { midi: 62, beats: 1 },
  { midi: 62, beats: 1 },
  { midi: 67, beats: 1, harmony: 55 },
  { midi: 67, beats: 0.5 },
  { midi: 69, beats: 0.5 },
  { midi: 67, beats: 0.5 },
  { midi: 65, beats: 0.5 },
  { midi: 64, beats: 1, harmony: 52 },
  { midi: 60, beats: 1 },
  { midi: 60, beats: 1 },
  { midi: 69, beats: 1, harmony: 57 },
  { midi: 69, beats: 0.5 },
  { midi: 70, beats: 0.5 },
  { midi: 69, beats: 0.5 },
  { midi: 67, beats: 0.5 },
  { midi: 65, beats: 1, harmony: 53 },
  { midi: 62, beats: 1 },
  { midi: 60, beats: 0.5 },
  { midi: 60, beats: 0.5 },
  { midi: 62, beats: 1, harmony: 50 },
  { midi: 67, beats: 1, harmony: 55 },
  { midi: 64, beats: 1, harmony: 52 },
  { midi: 65, beats: 2.5, harmony: 53 },
  { midi: null, beats: 1.5 },
];

// Gentle music-box arrangement: "Jingle Bells" chorus (in F major)
const JINGLE_MELODY: NoteEvent[] = [
  { midi: 69, beats: 1, harmony: 53 },
  { midi: 69, beats: 1 },
  { midi: 69, beats: 2 },
  { midi: 69, beats: 1, harmony: 53 },
  { midi: 69, beats: 1 },
  { midi: 69, beats: 2 },
  { midi: 69, beats: 1, harmony: 53 },
  { midi: 72, beats: 1 },
  { midi: 65, beats: 1.5, harmony: 53 },
  { midi: 67, beats: 0.5 },
  { midi: 69, beats: 3, harmony: 57 },
  { midi: null, beats: 1 },
  { midi: 70, beats: 1, harmony: 58 },
  { midi: 70, beats: 1 },
  { midi: 70, beats: 1.5 },
  { midi: 70, beats: 0.5 },
  { midi: 70, beats: 1, harmony: 53 },
  { midi: 69, beats: 1 },
  { midi: 69, beats: 1 },
  { midi: 69, beats: 0.5 },
  { midi: 69, beats: 0.5 },
  { midi: 69, beats: 1, harmony: 55 },
  { midi: 67, beats: 1 },
  { midi: 67, beats: 1 },
  { midi: 69, beats: 1 },
  { midi: 67, beats: 2, harmony: 55 },
  { midi: 72, beats: 2, harmony: 52 },
  { midi: 69, beats: 1, harmony: 53 },
  { midi: 69, beats: 1 },
  { midi: 69, beats: 2 },
  { midi: 69, beats: 1, harmony: 53 },
  { midi: 69, beats: 1 },
  { midi: 69, beats: 2 },
  { midi: 69, beats: 1, harmony: 53 },
  { midi: 72, beats: 1 },
  { midi: 65, beats: 1.5, harmony: 53 },
  { midi: 67, beats: 0.5 },
  { midi: 69, beats: 3, harmony: 57 },
  { midi: null, beats: 1 },
  { midi: 70, beats: 1, harmony: 58 },
  { midi: 70, beats: 1 },
  { midi: 70, beats: 1.5 },
  { midi: 70, beats: 0.5 },
  { midi: 70, beats: 1, harmony: 53 },
  { midi: 69, beats: 1 },
  { midi: 69, beats: 1 },
  { midi: 69, beats: 0.5 },
  { midi: 69, beats: 0.5 },
  { midi: 72, beats: 1, harmony: 55 },
  { midi: 72, beats: 1 },
  { midi: 70, beats: 1 },
  { midi: 67, beats: 1 },
  { midi: 65, beats: 3, harmony: 53 },
  { midi: null, beats: 2 },
];

class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private musicTimer: number | null = null;
  private isPlayingMusic = false;
  private songIndex = 0;
  private noteIndex = 0;
  private lastScratchSoundAt = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.24;
      this.musicGain.connect(this.masterGain);

      // Reusable soft noise buffer for tactile foil scratch SFX
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.25);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.04);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlock();
      if (!this.isPlayingMusic) {
        this.startMusic();
      }
    }
    return this.muted;
  }

  private playMusicBoxTone(freq: number, startTime: number, duration: number, volume: number): void {
    const ctx = this.ctx;
    const dest = this.musicGain;
    if (!ctx || !dest) return;

    // Warm sine fundamental + crystalline overtone like a Swiss celesta music box
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  public startMusic(): void {
    if (this.isPlayingMusic) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlayingMusic = true;
    const songs = [WE_WISH_MELODY, JINGLE_MELODY];
    const tempoBpm = 128;
    const secPerBeat = 60 / tempoBpm;

    const scheduleNext = () => {
      if (!this.isPlayingMusic || !this.ctx) return;
      const song = songs[this.songIndex % songs.length];
      const event = song[this.noteIndex % song.length];
      const durationSec = Math.max(0.15, event.beats * secPerBeat);

      if (event.midi !== null && !this.muted) {
        const now = this.ctx.currentTime + 0.03;
        this.playMusicBoxTone(MIDI_FREQ(event.midi), now, durationSec * 1.8, 0.45);
        if (event.harmony !== undefined) {
          this.playMusicBoxTone(MIDI_FREQ(event.harmony), now, durationSec * 2.4, 0.2);
        }
      }

      this.noteIndex += 1;
      if (this.noteIndex >= song.length) {
        this.noteIndex = 0;
        this.songIndex = (this.songIndex + 1) % songs.length;
      }

      this.musicTimer = window.setTimeout(scheduleNext, durationSec * 1000);
    };

    scheduleNext();
  }

  public stopMusic(): void {
    this.isPlayingMusic = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playSoftClick(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playOrnamentPop(pitchStep = 0): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const pentatonic = [72, 74, 77, 79, 81, 84, 86];
    const midi = pentatonic[pitchStep % pentatonic.length];

    // Gentle wood-pop + bright sleigh-chime ping
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(320, now);
    popOsc.frequency.exponentialRampToValueAtTime(520, now + 0.06);
    popGain.gain.setValueAtTime(0.12, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    popOsc.connect(popGain);
    popGain.connect(this.masterGain);
    popOsc.start(now);
    popOsc.stop(now + 0.09);

    const bellOsc = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bellOsc.type = 'sine';
    bellOsc.frequency.setValueAtTime(MIDI_FREQ(midi), now + 0.02);
    bellGain.gain.setValueAtTime(0.001, now + 0.02);
    bellGain.gain.linearRampToValueAtTime(0.16, now + 0.035);
    bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    bellOsc.connect(bellGain);
    bellGain.connect(this.masterGain);
    bellOsc.start(now + 0.02);
    bellOsc.stop(now + 0.6);
  }

  public playRemovePop(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.1);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playStarChime(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    // Radiant harp-like ascending F major 9th chord
    const notes = [65, 69, 72, 76, 77, 81, 84, 88];
    notes.forEach((midi, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(MIDI_FREQ(midi), t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.25);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.3);
    });
  }

  public playScratchGrain(): void {
    if (this.muted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastScratchSoundAt < 75) return;
    this.lastScratchSoundAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400 + Math.random() * 1400, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 0.1, 0.065);

    // Occasional tiny gold-sparkle glint
    if (Math.random() > 0.65) {
      const glint = ctx.createOscillator();
      const glintGain = ctx.createGain();
      glint.type = 'sine';
      glint.frequency.setValueAtTime(1400 + Math.random() * 900, now);
      glintGain.gain.setValueAtTime(0.028, now);
      glintGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
      glint.connect(glintGain);
      glintGain.connect(this.masterGain);
      glint.start(now);
      glint.stop(now + 0.16);
    }
  }

  public playRevealFanfare(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const melody = [
      { m: 72, t: 0.0, d: 0.5 },
      { m: 77, t: 0.09, d: 0.6 },
      { m: 81, t: 0.18, d: 0.8 },
      { m: 84, t: 0.3, d: 1.4 },
      { m: 88, t: 0.4, d: 1.5 },
    ];
    melody.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(MIDI_FREQ(note.m), now + note.t);
      gain.gain.setValueAtTime(0.001, now + note.t);
      gain.gain.linearRampToValueAtTime(0.16, now + note.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + note.t + note.d);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + note.t);
      osc.stop(now + note.t + note.d + 0.05);
    });
  }

  public playCardFlip(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.linearRampToValueAtTime(2200, now + 0.12);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, 0, 0.19);
  }
}

export const christmasAudio = new ChristmasAudioEngine();
