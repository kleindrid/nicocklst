import { PushNotification } from '../types/phone';

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let sharedCtx: AudioContext | null = null;
let ringtoneTimer: number | null = null;
let ringtoneStopTokens: Array<() => void> = [];

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (sharedCtx) return sharedCtx;
  try {
    const AudioCtx =
      window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
    return sharedCtx;
  } catch {
    return null;
  }
};

export const unlockAudio = (): void => {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
};

const ensureRunningContext = (): AudioContext | null => {
  const ctx = getAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
};

interface ToneOptions {
  freq: number;
  endFreq?: number;
  startOffset?: number;
  duration?: number;
  gain?: number;
  type?: OscillatorType;
  attack?: number;
  onStopRegister?: (stopFn: () => void) => void;
}

const scheduleTone = (ctx: AudioContext, opts: ToneOptions): void => {
  const {
    freq,
    endFreq,
    startOffset = 0,
    duration = 0.28,
    gain = 0.14,
    type = 'sine',
    attack = 0.008,
    onStopRegister,
  } = opts;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, endFreq),
      now + duration * 0.75
    );
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);

  if (onStopRegister) {
    onStopRegister(() => {
      try {
        amp.gain.cancelScheduledValues(ctx.currentTime);
        amp.gain.setValueAtTime(0.0001, ctx.currentTime);
        osc.stop();
      } catch {
        // Ignore if oscillator already stopped
      }
    });
  }
};

export const playNotificationSound = (app: PushNotification['app']): void => {
  const ctx = ensureRunningContext();
  if (!ctx) return;

  try {
    switch (app) {
      case 'emergency': {
        [0, 0.27].forEach((offset) => {
          scheduleTone(ctx, {
            freq: 853,
            startOffset: offset,
            duration: 0.18,
            gain: 0.085,
            type: 'sine',
            attack: 0.006,
          });
          scheduleTone(ctx, {
            freq: 960,
            startOffset: offset,
            duration: 0.18,
            gain: 0.085,
            type: 'sine',
            attack: 0.006,
          });
        });
        break;
      }

      case 'whatsapp': {
        scheduleTone(ctx, {
          freq: 987.77,
          startOffset: 0,
          duration: 0.22,
          gain: 0.13,
          type: 'triangle',
        });
        scheduleTone(ctx, {
          freq: 1318.51,
          startOffset: 0.09,
          duration: 0.34,
          gain: 0.14,
          type: 'sine',
        });
        break;
      }

      case 'instagram': {
        scheduleTone(ctx, {
          freq: 783.99,
          startOffset: 0,
          duration: 0.19,
          gain: 0.11,
          type: 'sine',
        });
        scheduleTone(ctx, {
          freq: 1174.66,
          startOffset: 0.075,
          duration: 0.3,
          gain: 0.12,
          type: 'sine',
        });
        scheduleTone(ctx, {
          freq: 2349.32,
          startOffset: 0.075,
          duration: 0.2,
          gain: 0.03,
          type: 'sine',
        });
        break;
      }

      case 'mail': {
        scheduleTone(ctx, {
          freq: 659.25,
          startOffset: 0,
          duration: 0.42,
          gain: 0.09,
          type: 'sine',
        });
        scheduleTone(ctx, {
          freq: 830.61,
          startOffset: 0.04,
          duration: 0.44,
          gain: 0.08,
          type: 'sine',
        });
        scheduleTone(ctx, {
          freq: 987.77,
          startOffset: 0.08,
          duration: 0.46,
          gain: 0.08,
          type: 'sine',
        });
        break;
      }

      case 'google': {
        scheduleTone(ctx, {
          freq: 739.99,
          startOffset: 0,
          duration: 0.2,
          gain: 0.11,
          type: 'sine',
        });
        scheduleTone(ctx, {
          freq: 880,
          startOffset: 0.095,
          duration: 0.34,
          gain: 0.12,
          type: 'sine',
        });
        break;
      }

      case 'phone': {
        scheduleTone(ctx, {
          freq: 587.33,
          startOffset: 0,
          duration: 0.2,
          gain: 0.1,
          type: 'sine',
        });
        scheduleTone(ctx, {
          freq: 880,
          startOffset: 0.08,
          duration: 0.3,
          gain: 0.11,
          type: 'sine',
        });
        break;
      }
    }
  } catch {
    // Ignore playback errors in restricted environments
  }
};

export const playMessageReceiveSound = (): void => {
  const ctx = ensureRunningContext();
  if (!ctx) return;
  try {
    scheduleTone(ctx, {
      freq: 620,
      endFreq: 920,
      duration: 0.075,
      gain: 0.075,
      type: 'sine',
      attack: 0.004,
    });
  } catch {
    // Ignore
  }
};

export const playMessageSendSound = (): void => {
  const ctx = ensureRunningContext();
  if (!ctx) return;
  try {
    scheduleTone(ctx, {
      freq: 520,
      endFreq: 760,
      duration: 0.055,
      gain: 0.045,
      type: 'sine',
      attack: 0.003,
    });
  } catch {
    // Ignore
  }
};

let cachedPageNoiseBuffer: AudioBuffer | null = null;

const getPageNoiseBuffer = (ctx: AudioContext): AudioBuffer => {
  if (
    cachedPageNoiseBuffer &&
    cachedPageNoiseBuffer.sampleRate === ctx.sampleRate
  ) {
    return cachedPageNoiseBuffer;
  }

  const seconds = 0.32;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let prev = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = white * 0.72 - prev * 0.28;
    prev = white;
  }

  cachedPageNoiseBuffer = buffer;
  return buffer;
};

export const playPageTurnSound = (direction: 'prev' | 'next' = 'next'): void => {
  const ctx = ensureRunningContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const buffer = getPageNoiseBuffer(ctx);

    const sweepSrc = ctx.createBufferSource();
    sweepSrc.buffer = buffer;

    const sweepFilter = ctx.createBiquadFilter();
    sweepFilter.type = 'bandpass';
    sweepFilter.Q.setValueAtTime(1.15, now);
    if (direction === 'next') {
      sweepFilter.frequency.setValueAtTime(1250, now);
      sweepFilter.frequency.exponentialRampToValueAtTime(2800, now + 0.14);
    } else {
      sweepFilter.frequency.setValueAtTime(2550, now);
      sweepFilter.frequency.exponentialRampToValueAtTime(1180, now + 0.14);
    }

    const sweepGain = ctx.createGain();
    sweepGain.gain.setValueAtTime(0.0001, now);
    sweepGain.gain.linearRampToValueAtTime(0.14, now + 0.032);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.185);

    sweepSrc.connect(sweepFilter);
    sweepFilter.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweepSrc.start(now, Math.random() * 0.05, 0.21);

    const edgeSrc = ctx.createBufferSource();
    edgeSrc.buffer = buffer;

    const edgeHp = ctx.createBiquadFilter();
    edgeHp.type = 'highpass';
    edgeHp.frequency.setValueAtTime(2600, now);

    const edgeBp = ctx.createBiquadFilter();
    edgeBp.type = 'bandpass';
    edgeBp.frequency.setValueAtTime(direction === 'next' ? 3700 : 3200, now);
    edgeBp.Q.setValueAtTime(1.5, now);

    const edgeGain = ctx.createGain();
    edgeGain.gain.setValueAtTime(0.0001, now);
    edgeGain.gain.linearRampToValueAtTime(0.055, now + 0.018);
    edgeGain.gain.exponentialRampToValueAtTime(0.012, now + 0.095);
    edgeGain.gain.linearRampToValueAtTime(0.042, now + 0.135);
    edgeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

    edgeSrc.connect(edgeHp);
    edgeHp.connect(edgeBp);
    edgeBp.connect(edgeGain);
    edgeGain.connect(ctx.destination);
    edgeSrc.start(now, 0.02 + Math.random() * 0.05, 0.23);
  } catch {
    // Ignore playback errors in restricted environments
  }
};

export const stopIncomingRingtone = (): void => {
  if (ringtoneTimer !== null) {
    window.clearInterval(ringtoneTimer);
    ringtoneTimer = null;
  }
  ringtoneStopTokens.forEach((fn) => fn());
  ringtoneStopTokens = [];
};

const playRingtonePhrase = (): void => {
  const ctx = ensureRunningContext();
  if (!ctx) return;

  ringtoneStopTokens = [];
  const register = (fn: () => void) => {
    ringtoneStopTokens.push(fn);
  };

  const notes: Array<{ freq: number; offset: number; dur: number }> = [
    { freq: 659.25, offset: 0.0, dur: 0.2 },
    { freq: 830.61, offset: 0.14, dur: 0.2 },
    { freq: 987.77, offset: 0.28, dur: 0.22 },
    { freq: 1318.51, offset: 0.42, dur: 0.34 },
    { freq: 987.77, offset: 0.64, dur: 0.2 },
    { freq: 1174.66, offset: 0.78, dur: 0.42 },
  ];

  notes.forEach((note) => {
    scheduleTone(ctx, {
      freq: note.freq,
      startOffset: note.offset,
      duration: note.dur,
      gain: 0.13,
      type: 'triangle',
      attack: 0.008,
      onStopRegister: register,
    });
    scheduleTone(ctx, {
      freq: note.freq * 2,
      startOffset: note.offset,
      duration: note.dur * 0.7,
      gain: 0.03,
      type: 'sine',
      attack: 0.008,
      onStopRegister: register,
    });
  });
};

export const startIncomingRingtone = (): (() => void) => {
  stopIncomingRingtone();
  playRingtonePhrase();
  ringtoneTimer = window.setInterval(() => {
    playRingtonePhrase();
  }, 2400);

  return () => {
    stopIncomingRingtone();
  };
};
