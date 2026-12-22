export function locationRadius(value, fallback = 60) {
 if (value === null || value === "" || !Number.isFinite(Number(value))) return fallback;
 return Math.round(Math.max(0, Math.min(200, Number(value))));
}

export const locationError = code => code === 1 ? "Autorisation refusée. Pour réessayer, vérifie les permissions GPS du site." : code === 3 ? "La position n’a pas été trouvée à temps. Tu peux réessayer." : "Position indisponible. Vérifie le GPS puis réessaie.";

export function privateLocationCheck(gps, report, isVisible = () => true) {
 let generation = 0, watch = null;
 const stop = (announce = true) => {
  generation++;
  if (watch !== null) {
   gps?.clearWatch?.(watch);
   watch = null;
  }
  if (announce) report({
   state: "off"
  });
 };
 function start({live: live = false, economy: economy = false} = {}) {
  stop(false);
  const mode = live ? "watchPosition" : "getCurrentPosition";
  if (!isVisible()) return;
  if (typeof gps?.[mode] !== "function") {
   report({
    state: "error",
    message: "GPS indisponible sur cet appareil."
   });
   return;
  }
  const token = generation;
  report({
   state: "pending",
   live: live
  });
  const eligible = () => generation === token && isVisible();
  const ok = ({coords: coords = {}} = {}) => {
   if (!eligible()) return;
   if (!Number.isFinite(coords.accuracy) || coords.accuracy < 0) return;
   report({
    state: "ready",
    live: live,
    accuracy: Math.ceil(coords.accuracy)
   });
  };
  const error = e => {
   if (!eligible()) return;
   stop(false);
   report({
    state: "error",
    message: locationError(e?.code)
   });
  };
  try {
   const id = gps[mode](ok, error, {
    enableHighAccuracy: !economy,
    maximumAge: economy ? 1e4 : 0,
    timeout: 15e3
   });
   if (live) {
    if (eligible()) watch = id; else gps.clearWatch?.(id);
   }
  } catch (e) {
   error(e);
  }
 }
 return {
  start: start,
  stop: stop
 };
}