const N = 512, HOP = 160, K = 257;

function fft(a, b) {
 for (let i = 1, j = 0; i < N; i++) {
  let bit = N >> 1;
  for (;j & bit; bit >>= 1) j ^= bit;
  j ^= bit;
  if (i < j) {
   [a[i], a[j]] = [ a[j], a[i] ];
   [b[i], b[j]] = [ b[j], b[i] ];
  }
 }
 for (let l = 2; l <= N; l *= 2) for (let j = 0; j < l / 2; j++) {
  const c = Math.cos(-2 * Math.PI * j / l), s = Math.sin(-2 * Math.PI * j / l);
  for (let i = j; i < N; i += l) {
   const k = i + l / 2, x = a[k] * c - b[k] * s, y = a[k] * s + b[k] * c;
   a[k] = a[i] - x;
   b[k] = b[i] - y;
   a[i] += x;
   b[i] += y;
  }
 }
}

export function bmFeatures(samples, {fb: fb, window: window}) {
 if (!(samples instanceof Float32Array) || samples.length < 6400 || samples.length > 16e4) throw Error("Parle entre une demi-seconde et dix secondes.");
 let square = 0;
 const pre = new Float32Array(samples.length);
 for (let i = 0; i < samples.length; i++) {
  const v = samples[i];
  square += v * v;
  pre[i] = v - .97 * (samples[i - 1] || 0);
 }
 if (Math.sqrt(square / samples.length) < .001) throw Error("Aucune voix suffisamment audible.");
 const frames = Math.ceil(pre.length / HOP), out = new Float32Array(64 * frames), a = new Float64Array(N), b = new Float64Array(N), start = Math.floor((N - window.length) / 2);
 for (let t = 0; t < frames; t++) {
  a.fill(0);
  b.fill(0);
  for (let i = 0; i < window.length; i++) {
   let j = t * HOP - N / 2 + start + i;
   if (j < 0) j = -j;
   if (j >= pre.length) j = 2 * pre.length - 2 - j;
   a[start + i] = pre[j] * window[i];
  }
  fft(a, b);
  for (let f = 0; f < 64; f++) {
   let en = 0;
   for (let k = 0; k < K; k++) en += fb[f][k] * (a[k] ** 2 + b[k] ** 2);
   out[f * frames + t] = Math.log(en + 2 ** -24);
  }
 }
 for (let f = 0; f < 64; f++) {
  let mean = 0, varn = 0, at = f * frames;
  for (let t = 0; t < frames; t++) mean += out[at + t] / frames;
  for (let t = 0; t < frames; t++) varn += (out[at + t] - mean) ** 2 / Math.max(1, frames - 1);
  let d = Math.sqrt(varn) + 1e-5;
  for (let t = 0; t < frames; t++) out[at + t] = (out[at + t] - mean) / d;
 }
 return {
  out: out,
  frames: frames
 };
}

export function decodeCTC(data, steps, vocab) {
 let prev = -1, text = "";
 for (let t = 0; t < steps; t++) {
  let best = 0;
  for (let i = 1; i <= vocab.length; i++) if (data[i * steps + t] > data[best * steps + t]) best = i;
  if (best !== prev && best !== vocab.length) text += vocab[best];
  prev = best;
 }
 return text.trim();
}