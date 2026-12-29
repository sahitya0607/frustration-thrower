import { Howler } from 'howler';
import type { EnvironmentMeta } from '@/types/game';

type SoundEffectName =
  | 'punch'
  | 'heavy-hit'
  | 'throw'
  | 'jump'
  | 'break'
  | 'ui-click'
  | 'bill-ding';

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private sfxVolume = 0.75;
  private ambientVolume = 0.35;
  private ambientOsc: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  configure(options: {
    enabled: boolean;
    sfxVolume: number;
    ambientVolume: number;
  }) {
    this.enabled = options.enabled;
    this.sfxVolume = options.sfxVolume;
    this.ambientVolume = options.ambientVolume;
    Howler.mute(!options.enabled);
    if (!options.enabled) {
      this.stopAmbient();
    } else if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(
        this.ambientVolume * 0.06,
        this.ctx.currentTime,
        0.1
      );
    }
  }

  playSfx(name: SoundEffectName) {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    const vol = Math.max(0.01, this.sfxVolume * 0.35);

    if (name === 'punch' || name === 'heavy-hit') {
      const osc = ctx.createOscillator();
      osc.type = name === 'heavy-hit' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(name === 'heavy-hit' ? 140 : 210, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (name === 'throw') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
      gain.gain.setValueAtTime(vol * 0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (name === 'jump') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.1);
      gain.gain.setValueAtTime(vol * 0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (name === 'break') {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.22);
      gain.gain.setValueAtTime(vol * 0.8, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (name === 'bill-ding') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1174, now + 0.06);
      gain.gain.setValueAtTime(vol * 0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.23);
    } else {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(vol * 0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  }

  startAmbient(profile: EnvironmentMeta['soundProfile']) {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    this.stopAmbient();

    const baseFreqs: Record<EnvironmentMeta['soundProfile'], number> = {
      city: 58,
      indoor: 48,
      office: 64,
      concrete: 52,
      wind: 74,
      industrial: 44,
    };

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreqs[profile], ctx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, ctx.currentTime);

    gain.gain.setValueAtTime(this.ambientVolume * 0.05, ctx.currentTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    this.ambientOsc = osc;
    this.ambientGain = gain;
  }

  stopAmbient() {
    if (this.ambientOsc) {
      try {
        this.ambientOsc.stop();
        this.ambientOsc.disconnect();
      } catch {
        // Ignore already stopped
      }
      this.ambientOsc = null;
    }
    if (this.ambientGain) {
      this.ambientGain.disconnect();
      this.ambientGain = null;
    }
  }
}

export const soundManager = new SoundManager();
