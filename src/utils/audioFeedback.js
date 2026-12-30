let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playParkingSound(type = 'tap', enabled = true) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const tone = (freq, offset, dur, gainVal = 0.06, wave = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + offset);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + dur + 0.02);
  };

  if (type === 'tap') {
    tone(620, 0, 0.1, 0.05, 'sine');
  } else if (type === 'lift') {
    tone(320, 0, 0.12, 0.04, 'triangle');
    tone(420, 0.1, 0.14, 0.04, 'triangle');
  } else if (type === 'success') {
    tone(523.25, 0, 0.14, 0.07, 'sine');
    tone(659.25, 0.1, 0.16, 0.07, 'sine');
    tone(783.99, 0.2, 0.22, 0.06, 'sine');
  } else if (type === 'warning') {
    tone(300, 0, 0.16, 0.08, 'sawtooth');
    tone(250, 0.18, 0.2, 0.08, 'sawtooth');
  } else if (type === 'emergency') {
    tone(780, 0, 0.18, 0.1, 'square');
    tone(520, 0.2, 0.22, 0.1, 'square');
  }
}

export function speakParkingAlert(text, enabled = true) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.02;
    utter.volume = 0.9;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore restricted speech synthesis errors
  }
}
