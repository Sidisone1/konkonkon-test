import { SIGNATURES, KON } from "./radar-sonore.mjs?v=169";

const bearing = n => (n % 360 + 360) % 360;

const forward = (start, target) => start + bearing(target - bearing(start));

const unit = n => Math.max(0, Math.min(1, n));

export function progressiveSweep(providers, radius, {reduced: reduced = false} = {}) {
 const seen = new Set;
 const end = Number.isFinite(radius) && radius > 0 ? radius : 0;
 const hits = providers.filter(p => p.id && Number.isFinite(p.km) && p.km >= 0 && p.km <= end && Number.isFinite(p.n) && !seen.has(p.id) && seen.add(p.id)).sort((a, b) => a.km - b.km || bearing(a.n) - bearing(b.n));
 const stages = [];
 let t = 0, angle = 0, km = 0;
 const add = (def, duration) => {
  stages.push({
   ...def,
   start: t,
   end: t + duration
  });
  t += duration;
 };
 const move = (destKm, destAngle, duration) => {
  add({
   kind: "move",
   from: angle,
   to: destAngle,
   kmFrom: km,
   kmTo: destKm
  }, duration);
  angle = destAngle;
  km = destKm;
 };
 for (const [i, p] of hits.entries()) {
  const target = forward(angle, p.n) + (i === 0 ? 360 : 0);
  const distanceRatio = end ? (p.km - km) / end : 0;
  const travel = i === 0 ? reduced ? 900 : 1e4 : Math.max(reduced ? 16 : 56, (reduced ? 1300 : 7400) * distanceRatio);
  move(p.km, target, travel);
  const signature = KON;
  const dwell = signature ? Math.ceil(signature.seconds * 1e3) + 250 : hits.length > 12 ? reduced ? 20 : 110 : reduced ? 120 : 350;
  add({
   kind: "detect",
   angle: angle,
   km: km,
   profile: p,
   signature: signature
  }, dwell);
 }
 const remaining = end ? (end - km) / end : 0;
 move(end, angle + 360, !hits.length ? reduced ? 850 : 1e4 : Math.max(reduced ? 180 : 750, remaining * (reduced ? 1200 : 6500)));
 return stages;
}

export function scanPosition(step, time) {
 if (step.kind === "detect") return {
  km: step.km,
  angle: step.angle
 };
 const r = unit((time - step.start) / Math.max(1, step.end - step.start));
 return {
  km: step.kmFrom + (step.kmTo - step.kmFrom) * r,
  angle: step.from + (step.to - step.from) * r
 };
}