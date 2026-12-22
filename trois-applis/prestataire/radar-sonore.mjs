export const SWEEP = {
 id: "R016",
 file: "R016-turbine-douce.mp3",
 seconds: 8.136,
 label: "Turbine douce"
};

export const KON = {
 id: "FP007",
 file: "../FP007.mp3",
 seconds: .888,
 label: "Kon kon kon"
};

export const SIGNATURES = Object.freeze({
 "repere-nord": {
  id: "T007",
  file: "T007-tuyau-metallique.mp3",
  seconds: .744,
  label: "Tuyau métallique"
 },
 "repere-est": {
  id: "T008",
  file: "T008-cle-sur-raccord.mp3",
  seconds: .744,
  label: "Clé sur raccord"
 },
 "repere-sud": {
  id: "T009",
  file: "T009-gouttes-deau.mp3",
  seconds: .744,
  label: "Gouttes d’eau"
 },
 mariama: {
  id: "T007",
  file: "T007-tuyau-metallique.mp3",
  seconds: .744,
  label: "Tuyau métallique"
 },
 moussa: {
  id: "T008",
  file: "T008-cle-sur-raccord.mp3",
  seconds: .744,
  label: "Clé sur raccord"
 },
 binta: {
  id: "T009",
  file: "T009-gouttes-deau.mp3",
  seconds: .744,
  label: "Gouttes d’eau"
 },
 awa: {
  id: "T012",
  file: "T012-interrupteur.mp3",
  seconds: .744,
  label: "Interrupteur"
 },
 seydou: {
  id: "T063",
  file: "T063-colis-pose.mp3",
  seconds: .744,
  label: "Colis posé"
 }
});

const BEAR = x => (Number(x) % 360 + 360) % 360;

export function sweepPlan(profiles, {reduced: reduced = false} = {}) {
 const seen = new Set;
 const ordered = profiles.filter(p => p.id && Number.isFinite(p.n) && !seen.has(p.id) && seen.add(p.id)).map(p => ({
  ...p,
  n: BEAR(p.n)
 })).sort((a, b) => a.n - b.n);
 const result = [];
 let time = 0, last = 0;
 if (!ordered.length) return [ {
  kind: "move",
  from: 0,
  to: 360,
  start: 0,
  end: reduced ? 800 : 1e4
 } ];
 ordered.forEach((p, i) => {
  const to = p.n + 360;
  const move = i === 0 ? reduced ? 900 : 1e4 : Math.max(reduced ? 100 : 260, (to - last) * 10);
  result.push({
   kind: "move",
   from: last,
   to: to,
   start: time,
   end: time + move
  });
  time += move;
  const signature = KON, pause = Math.ceil(signature.seconds * 1e3) + 250;
  result.push({
   kind: "detect",
   angle: to,
   start: time,
   end: time + pause,
   profile: p,
   signature: signature
  });
  time += pause;
  last = to;
 });
 result.push({
  kind: "move",
  from: last,
  to: 720,
  start: time,
  end: time + Math.max(reduced ? 100 : 340, (720 - last) * 5)
 });
 return result;
}

export function radarAudio({audioHost: audioHost = globalThis, fetcher: fetcher = fetch, onEvent: onEvent = () => {}} = {}) {
 let ctx, gain, bed, voice, bedOffset = 0, v = 1, muted = false;
 const clips = new Map;
 function prepare() {
  const AC = audioHost.AudioContext || audioHost.webkitAudioContext;
  if (!AC) return Promise.resolve();
  if (!ctx) {
   ctx = new AC;
   gain = ctx.createGain();
   gain.connect(ctx.destination);
   gain.gain.value = muted ? 0 : v;
  }
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  const refs = [ ...new Map([ SWEEP, KON, ...Object.values(SIGNATURES) ].map(x => [ x.id, x ])).values() ];
  return Promise.allSettled(refs.map(ref => {
   if (clips.has(ref.id)) return Promise.resolve();
   return fetcher(new URL("./assets/sons/" + ref.file, import.meta.url)).then(r => {
    if (!r.ok) throw Error("Fichier du radar indisponible.");
    return r.arrayBuffer();
   }).then(buf => ctx.decodeAudioData(buf)).then(sample => clips.set(ref.id, sample));
  }));
 }
 function source(ref, loop, offset = 0) {
  if (!ref || !/^(FP007|R003)$/.test(ref.id)) return null;
  const b = ref && clips.get(ref.id);
  if (!ctx || !b || ctx.state !== "running" || muted || v === 0) return null;
  const n = ctx.createBufferSource();
  n.buffer = b;
  n.loop = loop;
  const s = ctx.createGain();
  s.gain.value = loop ? .88 : .94;
  n.connect(s);
  s.connect(gain);
  n.onended = () => {
   try {
    n.disconnect();
    s.disconnect();
   } catch {}
  };
  n.start(0, offset % b.duration);
  onEvent(loop ? "balayage-sonore" : "signature-sonore", ref.id);
  return n;
 }
 function stopSrc(n) {
  try {
   n?.stop();
  } catch {}
 }
 function pauseBed() {
  if (!bed) return;
  bedOffset += ctx.currentTime - bed.at;
  stopSrc(bed.node);
  bed = null;
 }
 function resumeBed() {
  if (bed || !ctx) return;
  const n = source(SWEEP, true, bedOffset);
  if (n) bed = {
   node: n,
   at: ctx.currentTime
  };
 }
 function stopSignature() {
  stopSrc(voice);
  voice = null;
 }
 function playSignature(ref) {
  pauseBed();
  stopSignature();
  voice = source(ref, false);
 }
 function stop() {
  pauseBed();
  stopSignature();
  bedOffset = 0;
 }
 function settings(volume, isMuted) {
  v = Math.max(0, Math.min(1, Number(volume) || 0));
  muted = !!isMuted;
  if (gain) gain.gain.value = muted ? 0 : v;
 }
 return {
  prepare: prepare,
  resumeBed: resumeBed,
  pauseBed: pauseBed,
  playSignature: playSignature,
  stopSignature: stopSignature,
  stop: stop,
  settings: settings
 };
}