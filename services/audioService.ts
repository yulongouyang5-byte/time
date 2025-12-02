
// Singleton AudioContext pattern
const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
let audioCtx: AudioContext | null = null;

const getCtx = () => {
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
};

export const initAudio = () => {
  const ctx = getCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
};

export type SoundType = 'BOOT' | 'TICK' | 'NEW_ENTRY' | 'USER_SUBMIT' | 'DEAD_END';

export const playSound = (type: SoundType) => {
  try {
    const ctx = getCtx();
    // If context is suspended (autoplay policy), we can't force it, but we try.
    // Ideally initAudio() is called on user interaction previously.
    if (ctx.state === 'suspended') return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);

    // Create main oscillator
    const osc = ctx.createOscillator();
    osc.connect(masterGain);

    switch (type) {
      case 'BOOT':
        // Sci-fi power up sound
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.8);
        
        masterGain.gain.setValueAtTime(0, now);
        masterGain.gain.linearRampToValueAtTime(0.3, now + 0.1);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        
        osc.start(now);
        osc.stop(now + 1.2);
        
        // Add a secondary low frequency hum
        const oscLow = ctx.createOscillator();
        const gainLow = ctx.createGain();
        oscLow.connect(gainLow);
        gainLow.connect(ctx.destination);
        oscLow.type = 'sawtooth';
        oscLow.frequency.setValueAtTime(50, now);
        gainLow.gain.setValueAtTime(0.1, now);
        gainLow.gain.linearRampToValueAtTime(0, now + 1);
        oscLow.start(now);
        oscLow.stop(now + 1);
        break;

      case 'TICK':
        // Crisp digital clock sync
        osc.type = 'square';
        osc.frequency.setValueAtTime(1200, now);
        masterGain.gain.setValueAtTime(0.03, now);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
        break;

      case 'NEW_ENTRY':
        // Data transmission / Glitch sound
        osc.type = 'sawtooth';
        // Pitch jump to simulate data burst
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1760, now + 0.05);
        osc.frequency.setValueAtTime(440, now + 0.1);
        osc.frequency.setValueAtTime(2200, now + 0.15);
        
        masterGain.gain.setValueAtTime(0.05, now);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        
        osc.start(now);
        osc.stop(now + 0.25);
        break;

      case 'USER_SUBMIT':
        // Harmonious confirmation
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now); // A4
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.2); // A5
        masterGain.gain.setValueAtTime(0.1, now);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
        break;

      case 'DEAD_END':
        // Alarm / Warning
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110, now);
        // Pitch modulation for siren effect
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 15;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 30;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(now);
        lfo.stop(now + 0.8);

        masterGain.gain.setValueAtTime(0.15, now);
        masterGain.gain.linearRampToValueAtTime(0, now + 0.8);
        
        osc.start(now);
        osc.stop(now + 0.8);
        break;
    }

  } catch (e) {
    // Ignore audio errors if context fails or is blocked
    console.warn("Audio playback failed", e);
  }
};
