// Synthesised fight sounds: short noise-and-tone bursts for hits, blocks, swings,
// the Petal Bolt and the round bell. No audio files, nothing loaded from the network.

let context = null;

export function ensureAudio() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, seconds, type, gain, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

function noise(seconds, gain, filterFreq) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start();
}

export function playEventSound(event) {
  if (!context) return;
  if (event.type === 'hit') {
    noise(0.09, 0.22, 1800);
    tone(event.damage >= 10 ? 130 : 190, 0.12, 'square', 0.12, 70);
  } else if (event.type === 'block') {
    tone(520, 0.07, 'triangle', 0.14, 340);
    noise(0.05, 0.08, 3200);
  } else if (event.type === 'swing') {
    noise(0.06, 0.05, 2400);
  } else if (event.type === 'projectile') {
    tone(880, 0.18, 'sawtooth', 0.07, 240);
  } else if (event.type === 'roundEnd') {
    tone(660, 0.35, 'sine', 0.16);
    tone(990, 0.4, 'sine', 0.1);
  }
}
