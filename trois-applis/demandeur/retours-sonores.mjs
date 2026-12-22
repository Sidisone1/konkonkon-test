export const sons = Object.freeze({
 clic: [ [ 430, .047 ] ],
 microOuvert: [ [ 590, .1 ] ],
 microFerme: [ [ 430, .11 ] ],
 double: [ [ 460, .05 ], [ 620, .06 ] ],
 triple: [ [ 460, .05 ], [ 620, .055 ], [ 810, .08 ] ],
 maintien: [ [ 310, .09 ], [ 470, .07 ] ],
 radar: [ [ 440, .09 ], [ 700, .1 ] ],
 "trouvé": [ [ 530, .06 ], [ 780, .08 ] ],
 porte: [ [ 175, .076 ], [ 220, .1 ] ],
 publication: [ [ 480, .065 ], [ 620, .065 ], [ 830, .11 ] ],
 aimer: [ [ 720, .055 ], [ 960, .09 ] ],
 retirer: [ [ 580, .055 ], [ 390, .06 ] ],
 commentaire: [ [ 410, .055 ], [ 580, .09 ] ],
 partage: [ [ 490, .06 ], [ 650, .065 ], [ 860, .09 ] ],
 message: [ [ 610, .065 ], [ 760, .085 ] ],
 "réponse": [ [ 540, .055 ], [ 700, .1 ] ],
 alerte: [ [ 415, .08 ], [ 280, .11 ] ]
});

const clé = "konkonkon-effets-sonores-v1";

const FICHIERS = Object.freeze({
 clic: "T094-clic-souris.mp3",
 double: "T094-clic-souris.mp3",
 triple: "T094-clic-souris.mp3",
 maintien: "T093-signal-numerique.mp3",
 microOuvert: "T012-interrupteur.mp3",
 microFerme: "T045-contacteur.mp3",
 "trouvé": "FP007.mp3",
 porte: "FP007-coup-1.mp3",
 message: "sons-ui/R468-signal-destination.mp3",
 "réponse": "sons-ui/R470-signal-reception.mp3",
 partage: "sons-ui/R468-signal-destination.mp3",
 commentaire: "sons-ui/R469-vibration-messagerie.mp3",
 publication: "sons-ui/R559-carillon-validation.mp3",
 aimer: "T012-interrupteur.mp3",
 retirer: "T104-tampon.mp3",
 alerte: "T148-tonalite-profonde.mp3"
});

export function créerSon({"hôte": hôte = globalThis, document: horizon = hôte.document} = {}) {
 let contexte, sortie, actif = true, intervalle, enCours = false, volume = .5;
 try {
  actif = hôte.localStorage?.getItem(clé) !== "off";
 } catch {}
 const couperRadar = () => {
  enCours = false;
  if (intervalle != null) hôte.clearInterval(intervalle);
  intervalle = null;
 };
 const initialiser = () => {
  if (!actif || horizon?.hidden) return;
  const Audio = hôte.AudioContext ?? hôte.webkitAudioContext;
  if (!Audio) return;
  try {
   if (!contexte) {
    contexte = new Audio;
    sortie = contexte.createGain();
    sortie.gain.value = .22 * volume / .5;
    sortie.connect(contexte.destination);
   }
   if (contexte.state === "suspended") void contexte.resume().catch(() => {});
  } catch {}
 };
 function jouer(nom) {
  if (!actif || horizon?.hidden || !sons[nom]) return false;
  if (nom !== "trouvé") return false;
  const fichier = FICHIERS[nom];
  if (fichier) {
   try {
    if (/^sons-ui\//.test(fichier) || !hôte.kkPlay) {
     const a = new hôte.Audio("./assets/" + fichier);
     a.volume = Math.min(1, .8 * volume / .5);
     void a.play()?.catch?.(() => {});
    } else void hôte.kkPlay(fichier, Math.min(1, .9 * volume / .5));
   } catch {}
   if (hôte.CustomEvent) horizon?.dispatchEvent(new hôte.CustomEvent("kk:effet-sonore", {
    detail: nom
   }));
   return true;
  }
  initialiser();
  if (!contexte || !sortie) return false;
  try {
   let départ = contexte.currentTime + .014;
   for (const [fréquence, durée] of sons[nom]) {
    const note = contexte.createOscillator(), enveloppe = contexte.createGain();
    note.type = "sine";
    note.frequency.value = fréquence;
    enveloppe.gain.setValueAtTime(1e-4, départ);
    enveloppe.gain.exponentialRampToValueAtTime(.14, départ + .012);
    enveloppe.gain.exponentialRampToValueAtTime(1e-4, départ + durée);
    note.connect(enveloppe);
    enveloppe.connect(sortie);
    note.start(départ);
    note.stop(départ + durée + .01);
    note.onended = () => {
     note.disconnect();
     enveloppe.disconnect();
    };
    départ += durée + .035;
   }
   if (hôte.CustomEvent) horizon?.dispatchEvent(new hôte.CustomEvent("kk:effet-sonore", {
    detail: nom
   }));
   return true;
  } catch {
   return false;
  }
 }
 function définir(choix) {
  actif = Boolean(choix);
  try {
   hôte.localStorage?.setItem(clé, actif ? "on" : "off");
  } catch {}
  if (sortie) sortie.gain.value = actif ? .22 * volume / .5 : 0;
  if (actif) initialiser();
  return actif;
 }
 function réglerVolume(v) {
  volume = Math.max(0, Math.min(1, Number(v) || 0));
  if (sortie) sortie.gain.value = actif ? .22 * volume / .5 : 0;
 }
 function radar() {
  couperRadar();
  enCours = true;
  jouer("radar");
  intervalle = hôte.setInterval(() => {
   if (enCours) jouer("radar");
  }, 480);
 }
 horizon?.addEventListener("visibilitychange", () => {
  if (horizon.hidden) couperRadar();
 });
 hôte.addEventListener?.("pagehide", couperRadar);
 return {
  jouer: jouer,
  initialiser: initialiser,
  "définir": définir,
  "réglerVolume": réglerVolume,
  actif: () => actif,
  radar: radar,
  "arrêterRadar": couperRadar
 };
}

export function installerGestes(son, {document: horizon = globalThis.document, "hôte": hôte = globalThis, fenetre: fenetre = 320, delaiMaintien: delaiMaintien = 550} = {}) {
 let pression, attente, ignorer;
 const visuels = new Map, attribut = "data-kk-geste";
 const selecteur = 'button,a[href],[role="button"],summary,input[type=checkbox],input[type=radio]';
 const viser = e => e.target?.closest?.(selecteur);
 const eligible = (b, detach = false) => b && !horizon.hidden && !b.closest('[data-silence],[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"],:disabled') && (detach || b.isConnected !== false);
 const temps = () => hôte.performance?.now() ?? Date.now();
 const effacer = () => {
  if (pression) hôte.clearTimeout(pression.timer);
  pression = null;
 };
 const jouer = (b, nom) => {
  if (eligible(b, true)) son.jouer(nom);
 };
 const effacerVisuel = b => {
  if (!visuels.has(b)) return;
  hôte.clearTimeout(visuels.get(b));
  visuels.delete(b);
  b.removeAttribute(attribut);
 };
 function montrer(b, nom) {
  if (!eligible(b) || !b.setAttribute || !b.removeAttribute) return;
  effacerVisuel(b);
  b.setAttribute(attribut, nom);
  visuels.set(b, hôte.setTimeout(() => effacerVisuel(b), 460));
 }
 function terminer(emettre = true) {
  if (!attente) return;
  const {b: b, count: count, timer: timer} = attente;
  attente = null;
  hôte.clearTimeout(timer);
  if (emettre) jouer(b, [ "clic", "double", "triple" ][count - 1]);
 }
 function invalider() {
  if (pression) ignorer = {
   b: pression.b,
   jusqua: temps() + 750
  };
  effacer();
  terminer(false);
 }
 horizon.addEventListener("pointerdown", e => {
  if (e.isPrimary === false || e.button !== 0) return;
  const b = viser(e);
  if (!eligible(b)) return;
  son.initialiser();
  effacer();
  ignorer = null;
  const p = {
   b: b,
   id: e.pointerId,
   x: e.clientX,
   y: e.clientY
  };
  p.timer = hôte.setTimeout(() => {
   if (pression !== p) return;
   if (attente?.b === b) terminer(false); else terminer();
   ignorer = {
    b: b,
    jusqua: temps() + 1200
   };
   p.long = true;
   montrer(b, "maintien");
   jouer(b, "maintien");
  }, delaiMaintien);
  pression = p;
 }, true);
 horizon.addEventListener("pointermove", e => {
  if (pression?.id === e.pointerId && Math.hypot(e.clientX - pression.x, e.clientY - pression.y) > 12) invalider();
 }, true);
 horizon.addEventListener("pointerup", e => {
  if (pression?.id === e.pointerId) {
   if (pression.long) ignorer = {
    b: pression.b,
    jusqua: temps() + 750
   };
   effacer();
  }
 }, true);
 for (const nom of [ "pointercancel", "lostpointercapture" ]) horizon.addEventListener(nom, e => {
  if (pression?.id === e.pointerId) invalider();
 }, true);
 horizon.addEventListener("scroll", () => {
  if (pression) invalider();
 }, true);
 horizon.addEventListener("visibilitychange", () => {
  if (horizon.hidden) {
   invalider();
   for (const b of visuels.keys()) effacerVisuel(b);
  }
 }, true);
 horizon.addEventListener("click", e => {
  const b = viser(e);
  if (!eligible(b)) return;
  if (e.detail !== 0 && ignorer?.b === b && temps() < ignorer.jusqua) {
   ignorer = null;
   return;
  }
  son.initialiser();
  if (e.detail === 0 && e.pointerType !== "touch") {
   terminer();
   montrer(b, "clic");
   jouer(b, "clic");
   return;
  }
  if (attente?.b !== b) terminer();
  const count = (attente?.count ?? 0) + 1;
  if (attente) hôte.clearTimeout(attente.timer);
  attente = {
   b: b,
   count: count,
   timer: null
  };
  montrer(b, [ "clic", "double", "triple" ][count - 1]);
  if (count === 3) {
   terminer();
   return;
  }
  attente.timer = hôte.setTimeout(() => terminer(), fenetre);
 }, true);
 horizon.addEventListener("change", e => {
  if (e.target?.matches?.("select,input[type=range]")) jouer(e.target, "clic");
 }, true);
}