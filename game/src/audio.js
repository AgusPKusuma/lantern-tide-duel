// Tiny WebAudio chimes, synthesized in code: no audio files, no network.
// A soft bell for a lantern-lit card, a low thud for damage, a harp
// arpeggio for a Surge and for victory.

let ctx = null;

function tone(freq, start, length, type = "sine", gain = 0.08) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length);
}

export function unlockAudio() {
  if (!ctx && typeof AudioContext !== "undefined") ctx = new AudioContext();
  if (ctx && ctx.state === "suspended") ctx.resume();
}

export function playSound(kind) {
  if (!ctx) return;
  if (kind === "lit") { tone(880, 0, 0.35); tone(1320, 0.07, 0.4); }
  else if (kind === "hit") { tone(140, 0, 0.22, "triangle", 0.14); }
  else if (kind === "guard") { tone(392, 0, 0.3, "triangle"); }
  else if (kind === "surge") { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.08, 0.4)); }
  else if (kind === "win") { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.6)); }
  else if (kind === "lose") { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.6, "triangle")); }
  else tone(660, 0, 0.18);
}
