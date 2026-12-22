import { installerGestes } from "./retours-sonores.mjs";

export const ACTION_WINDOW = 350;

export const BOGOLAN_CONTROLS = 'button,a[href],summary,[role="button"],[role="tab"],input[type=checkbox],input[type=radio],input[type=submit],input[type=button]';

export const BOGOLAN_PREFS = Object.freeze({
 motion: true,
 haptics: true,
 voice: false
});

export function bogolanPreferences(saved = {}) {
 return Object.fromEntries(Object.entries(BOGOLAN_PREFS).map(([k, def]) => [ k, typeof saved?.[k] === "boolean" ? saved[k] : def ]));
}

export function createActivationGate({interval: interval = ACTION_WINDOW} = {}) {
 let last = null;
 return ({target: target, key: key, at: at, pointer: pointer = true}) => {
  if (!pointer) return false;
  const blocked = last !== null && at >= last.at && at - last.at <= interval && (target === last.target || key && key === last.key);
  last = {
   target: target,
   key: key,
   at: at
  };
  return Boolean(blocked);
 };
}

export function controlLabel(control) {
 const text = control.getAttribute("aria-label") ?? control.textContent?.trim() ?? "";
 return (text.trim() || control.getAttribute("title") || control.querySelector?.("img[alt]")?.alt || "").trim().slice(0, 100);
}

export function installBogolanInteractionEngine({root: root = document, host: host = window, son: son, settings: settings, announce: announce}) {
 const reduced = host.matchMedia("(prefers-reduced-motion: reduce)");
 const block = createActivationGate();
 const live = root.documentElement;
 let current = null, sequence = null;
 const rippleTimers = new WeakMap;
 const feedbackTarget = e => e.target?.closest?.(BOGOLAN_CONTROLS);
 const allowed = b => b && !b.closest('[data-silence],[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"],:disabled');
 const time = () => host.performance.now();
 const motion = () => settings().motion && !reduced.matches;
 const refresh = () => {
  live.dataset.bogolanMotion = motion() ? "on" : "off";
 };
 refresh();
 reduced.addEventListener?.("change", refresh);
 function audibleFeedback(name) {
  const b = sequence?.b;
  if (settings().haptics) {
   try {
    host.navigator.vibrate?.({
     clic: 14,
     double: [ 14, 40, 14 ],
     triple: [ 14, 40, 14, 40, 14 ],
     maintien: 32
    }[name] ?? 0);
   } catch {}
  }
  if (name === "maintien" && b?.isConnected && settings().voice) announce?.(controlLabel(b), b);
  return son.jouer(name);
 }
 installerGestes({
  initialiser: son.initialiser,
  jouer: audibleFeedback
 }, {
  document: root,
  "hôte": host
 });
 root.addEventListener("pointerdown", e => {
  const b = feedbackTarget(e);
  if (!allowed(b) || e.isPrimary === false || e.button !== 0) return;
  sequence = {
   b: b
  };
  current = {
   b: b,
   id: e.pointerId
  };
  if (motion() && e.pointerType === "touch" && typeof b.animate === "function") {
   const r = b.getBoundingClientRect();
   b.style.setProperty("--bogolan-x", Math.max(0, Math.min(100, 100 * (e.clientX - r.left) / Math.max(1, r.width))) + "%");
   b.style.setProperty("--bogolan-y", Math.max(0, Math.min(100, 100 * (e.clientY - r.top) / Math.max(1, r.height))) + "%");
   b.dataset.bogolanRipple = "";
   host.clearTimeout(rippleTimers.get(b));
   rippleTimers.set(b, host.setTimeout(() => {
    delete b.dataset.bogolanRipple;
    rippleTimers.delete(b);
   }, 360));
  }
  b.dataset.bogolanPressed = "";
 }, true);
 function resetPointer(e) {
  if (current && (!e || e.pointerId === current.id)) {
   delete current.b.dataset.bogolanPressed;
   current = null;
  }
 }
 for (const name of [ "pointerup", "pointercancel", "lostpointercapture" ]) root.addEventListener(name, resetPointer, true);
 root.addEventListener("scroll", () => resetPointer(), true);
 root.addEventListener("visibilitychange", () => {
  if (root.hidden) resetPointer();
 }, true);
 root.addEventListener("click", e => {
  const b = feedbackTarget(e);
  const protectedControl = b?.closest?.(".entry-door,.voice-trigger,.door,[data-bogolan-native]");
  if (!b || protectedControl || b.disabled || b.matches?.('[aria-disabled="true"]')) return;
  const pointer = e.detail > 0 || Boolean(e.pointerType);
  const scope = b.closest("dialog,article,header");
  const context = scope?.querySelector("h1,h2")?.textContent?.trim() ?? scope?.tagName ?? "";
  const label = controlLabel(b);
  const key = label ? context + "|" + b.tagName + "|" + label : "";
  if (block({
   target: b,
   key: key,
   at: time(),
   pointer: pointer
  })) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 }, true);
 return {
  refresh: refresh,
  motion: motion
 };
}