/**
 * Soft Web Audio API music-box synthesizer playing a gentle
 * "We Wish You a Merry Christmas" chime loop with zero external audio files.
 */
const MELODY_NOTES: Array<[number, number]> = [
  // [frequency Hz, duration beats]
  [261.63, 1], // C4
  [349.23, 1], // F4
  [349.23, 0.5],
  [392.0, 0.5],
  [349.23, 0.5],
  [329.63, 0.5],
  [293.66, 1], // D4
  [293.66, 1],
  [293.66, 1],
  [392.0, 1], // G4
  [392.0, 0.5],
  [440.0, 0.5],
  [392.0, 0.5],
  [349.23, 0.5],
  [329.63, 1], // E4
  [261.63, 1], // C4
  [261.63, 1],
  [440.0, 1], // A4
  [440.0, 0.5],
  [493.88, 0.5],
  [440.0, 0.5],
  [392.0, 0.5],
  [349.23, 1], // F4
  [293.66, 1], // D4
  [261.63, 0.5],
  [261.63, 0.5],
  [293.66, 1], // D4
  [392.0, 1], // G4
  [329.63, 1], // E4
  [349.23, 2], // F4
];

export class HolidayChimePlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private noteIndex = 0;
  private playing = false;

  start() {
    if (this.playing) return;
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.playing = true;
      this.noteIndex = 0;
      this.scheduleNext();
    } catch {
      this.playing = false;
    }
  }

  private scheduleNext() {
    if (!this.playing || !this.ctx) return;
    const [freq, beats] = MELODY_NOTES[this.noteIndex % MELODY_NOTES.length];
    this.noteIndex++;

    const now = this.ctx.currentTime;
    const durSec = beats * 0.38;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durSec * 0.95);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + durSec);

    this.timerId = window.setTimeout(() => this.scheduleNext(), durSec * 1000);
  }

  stop() {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
