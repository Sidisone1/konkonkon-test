export const RADAR_EDGE = 43;

export function radarPoint(km, bearing, radius, edge = RADAR_EDGE) {
 if (![ km, bearing, radius, edge ].every(Number.isFinite) || km < 0 || radius < 0 || edge <= 0 || edge > 50 || km > radius + 1e-8) return null;
 const a = bearing * Math.PI / 180, r = radius === 0 ? 0 : Math.min(1, km / radius) * edge;
 const flat = x => Math.round(x * 1e8) / 1e8;
 return {
  x: flat(50 + r * Math.sin(a)),
  y: flat(50 - r * Math.cos(a))
 };
}

export function radarRings(radius) {
 if (!Number.isFinite(radius) || radius <= 0) return [];
 return [ 1, 2, 3, 4, 5 ].map(i => ({
  km: radius * i / 5,
  percent: RADAR_EDGE * 2 * i / 5
 }));
}

export function demoMovement(seconds) {
 const t = Math.max(0, Math.min(1, seconds / 20));
 return {
  demandeur: {
   east: .28 * t,
   north: .5 * t
  },
  prestataire: {
   east: .3 - .02 * t,
   north: .55 - .03 * t
  }
 };
}

export function gpsSubscription(gps, {onPosition: onPosition, onError: onError, allowed: allowed}) {
 let watch = null, active = true;
 const stop = () => {
  active = false;
  if (watch !== null) {
   gps.clearWatch(watch);
   watch = null;
  }
 };
 const good = ({coords: coords, timestamp: timestamp}) => {
  if (!active) return;
  if (!allowed()) {
   stop();
   return;
  }
  if (![ coords.latitude, coords.longitude, coords.accuracy ].every(Number.isFinite)) return;
  onPosition({
   lat: coords.latitude,
   lon: coords.longitude,
   accuracy: coords.accuracy,
   at: timestamp
  });
 };
 try {
  const id = gps.watchPosition(good, error => {
   if (!active) return;
   onError(error);
   if (error.code === 1) stop();
  }, {
   enableHighAccuracy: true,
   maximumAge: 3e3,
   timeout: 15e3
  });
  watch = id;
  if (!active) gps.clearWatch(id);
 } catch (e) {
  stop();
  onError(e);
 }
 return stop;
}