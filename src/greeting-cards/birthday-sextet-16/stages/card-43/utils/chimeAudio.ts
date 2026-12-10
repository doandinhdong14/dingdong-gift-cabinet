export class BirthdayChimePlayer {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playSparkleChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.095);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.095);
      gain.gain.exponentialRampToValueAtTime(0.052, now + idx * 0.095 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.095 + 0.58);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.095);
      osc.stop(now + idx * 0.095 + 0.62);
    });
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
