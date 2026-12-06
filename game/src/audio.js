// The Last Light of Marrow Bay — small synthesized sounds.
//
// No audio files ship with the game: every blip is a WebAudio oscillator
// shaped in code, so the game stays plain text and plays offline. Sound only
// starts after the player's first gesture, as browsers require.

let audioCtx = null;

function ctx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, ac.currentTime + when);
  amp.gain.linearRampToValueAtTime(gain, ac.currentTime + when + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.05);
}

// A soft wooden knock for moving focus and opening lines.
export function blip() { tone(660, 0.09, 'sine', 0.08); }

// A two-note chime when something joins the pockets.
export function pickupSound() { tone(523, 0.12, 'triangle', 0.12); tone(784, 0.18, 'triangle', 0.1, 0.09); }

// A low thud when a plan does not work.
export function thudSound() { tone(140, 0.22, 'sine', 0.14); tone(98, 0.26, 'sine', 0.1, 0.05); }

// The lamp lighting: a rising little arpeggio, warm as the beam.
export function winSound() {
  tone(392, 0.16, 'triangle', 0.12);
  tone(523, 0.16, 'triangle', 0.12, 0.12);
  tone(659, 0.2, 'triangle', 0.12, 0.24);
  tone(784, 0.5, 'triangle', 0.14, 0.36);
}
