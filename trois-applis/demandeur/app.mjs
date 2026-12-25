import { eligibleReview, compileReview, submitDemoReview, reviewView, ratingSummary } from "./avis-recette.mjs?v=166";

import { demandState, demandCounts, visibleDemands, alertStamp, readAlertStamps } from "./centre-demandes.mjs?v=165";

import { frenchSearchReply } from "./confirmation-recherche.mjs?v=163";

import { locationRadius, locationError, privateLocationCheck } from "./localisation-centre.mjs?v=161";

import { beginCall, nextCall, callList, CALL_STATES } from "./appels-recette.mjs?v=160";

import { videoMenuGroups, requestHistory, CURRENCIES, updateFavorite } from "./menu-parcours.mjs?v=158";

import { ROUTE_TIPS } from "./guides-parcours.mjs";

import { EXAMPLE_SERVICES, ENGLISH_TRADES } from "./fiches-metiers.mjs";

import { progressiveSweep, scanPosition } from "./radar-progressif.mjs?v=169";

import { DEMO_ZONES, DEMO_PROVIDERS, searchDemo } from "./radar-demo.mjs";

import { DIRECTORY_TRADES, TRADE_ICONS } from "./metiers-annuaire.mjs";

import { RESUME_BEEP_URL, shouldBeepBeforeListening, playResumeBeep } from "./bip-reprise.mjs";

import { astraAvailable, recognizeAstra } from "./astra-vocale.mjs";

import { SERVICE_ICONS, radarOptions, resolveRadarService } from "./catalogue-radar.mjs";

import { makeBrowserDictation } from "./dictee-navigateur.mjs";

import { mountMeetingMap, readMapInvite } from "./carte-rencontre.mjs";

import { recognizeWhisperPcm, voicePcm } from "./francais-local.mjs";

import { attachLevelMeter, openMicrophone, microphoneIssue, handsFreeUtterance, androidSpeech } from "./niveau-micro.mjs";

import { vocalAction, captureCommand } from "./navigation-vocale.mjs";

import { spokenSearch, spokenProfession, matchNeed, needLabels, transcribeSearchClip, detectBilingualSearch, followUpSearch } from "./intention-vocale.mjs?v=163";

import { createKnockSequence, KNOCKS, DOOR_GREETING, finishDoorEntry } from "./porte-rythme.mjs?v=154";

import { radarPoint, radarRings, gpsSubscription } from "./geometrie-radar.mjs";

import { preferences, command, endpoint, bindMicroGesture } from "./parcours-vocal.mjs";

import { SWEEP, SIGNATURES, sweepPlan, radarAudio } from "./radar-sonore.mjs?v=170";

import { créerSon } from "./retours-sonores.mjs";

import { bogolanPreferences, installBogolanInteractionEngine } from "./bogolan-interaction-engine.mjs?v=155";

import { createExchange } from "./echange-invitation.mjs?v=166";

import { recognizeBm, recognizeBmPcm } from "./bambara-local.mjs";

import { matchJob, fixtures, serviceGestures } from "./recherche-vocale.mjs";

import { capture } from "./vocaux.mjs";

import { BAMAKO, account, previewAccount, requestProvider, reviewDemo, switchRole, findProviders, distanceLabel, direction, CATEGORIES } from "./modele.mjs";

const $ = s => document.querySelector(s);

const mount = $("#mount"), notice = $("#notice");

const registry = await fetch("./registre.json").then(r => {
 if (!r.ok) throw Error("Registre indisponible");
 return r.json();
});

const mk = (tag, txt, cls) => {
 const e = document.createElement(tag);
 if (txt != null) e.textContent = txt;
 if (cls) e.className = cls;
 return e;
};

const btn = (txt, fn, cls) => {
 let b = mk("button", txt, cls);
 b.type = "button";
 b.onclick = fn;
 return b;
};

const write = (k, v) => {
 try {
  localStorage.setItem(k, JSON.stringify(v));
 } catch {}
};

const get = (k, d) => {
 try {
  return JSON.parse(localStorage.getItem(k)) ?? d;
 } catch {
  return d;
 }
};

const scenario = new URLSearchParams(location.search).get("recette") || "demo";

const recipeTools = new URLSearchParams(location.search).get("outils") === "1";

const guestScenario = scenario === "invite";

const fullDemo = scenario === "demo";

let demoZone = "centre";

const realDirectory = scenario !== "demo" && scenario !== "inscription" && !guestScenario;

const requestedSpace = new URLSearchParams(location.search).get("espace");

let assistantMode = new URLSearchParams(location.search).get("assistant") === "1";

function assistantFocus(enabled) {
 assistantMode = enabled;
 roleHome();
}

function mountAssistantHero(m, speakAction) {
 if (!assistantMode) return;
 m.classList.add("with-assistant");
 const bar = mk("section", null, "assistant-hero");
 bar.setAttribute("aria-label", L("Assistant KonKonKon", null, "KonKonKon assistant"));
 const menu = iconButton(L("Ouvrir le menu", null, "Open the menu"), "MAHdkA9AYKY", () => menuMain(), "assistant-round");
 const call = iconButton(L("Parler à l’assistant", null, "Talk to the assistant"), "MAHdouQHgr4", speakAction, "assistant-round assistant-call");
 const brand = mk("div", null, "assistant-brand");
 brand.append(photo("mode-vocal-bogolan.svg", "assistant-avatar"), mk("strong", "Assistant KonKonKon"));
 const row = mk("div", null, "assistant-hero-row");
 row.append(menu, brand, call);
 const help = mk("p", L("Touchez le combiné pour parler à l’assistant, ou utilisez les commandes ci-dessous.", null, "Tap the handset to talk to the assistant, or use the controls below."));
 bar.append(row, help, btn(L("Quitter le mode assistant", null, "Leave assistant view"), () => assistantFocus(false), "assistant-back"));
 m.prepend(bar);
}

async function checkAssistantAdmin(button) {
 try {
  const res = await fetch("./api/admin/assistant", {
   method: "HEAD",
   cache: "no-store"
  });
  if (button.isConnected && res.status === 204) button.hidden = false;
 } catch {}
}

async function showAssistantAdmin() {
 panel.close();
 const m = show("Configuration IA", "Administration KonKonKon");
 const out = mk("div", null, "assistant-admin");
 const status = mk("p", "Vérification de ton accès…");
 status.setAttribute("role", "status");
 m.append(status, out, btn("Retour à KonKonKon", () => {
  if (location.hash) location.hash = ""; else roleHome();
 }));
 async function send(method = "GET", body) {
  return fetch("./api/admin/assistant", {
   method: method,
   cache: "no-store",
   ...body ? {
    headers: {
     "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
   } : {}
  });
 }
 function paintKey(present) {
  status.textContent = present ? "Une clé serveur est configurée. La disponibilité du fournisseur n’a pas été testée." : "Aucune clé serveur configurée. La dictée existante reste accessible.";
 }
 let initial;
 try {
  const res = await send();
  if (!m.isConnected) return;
  if (res.status === 403) {
   status.textContent = "Accès réservé à l’administrateur.";
   return;
  }
  if (!res.ok) throw Error("Configuration serveur indisponible.");
  initial = await res.json();
  if (!m.isConnected) return;
  paintKey(initial.keyPresent);
 } catch (error) {
  if (m.isConnected) status.textContent = "Configuration serveur indisponible. Réessaie depuis le menu.";
  return;
 }
 const form = mk("form", null, "stack");
 const field = (title, hint, value, pattern) => {
  const l = mk("label", title), input = mk("input");
  input.placeholder = hint;
  input.value = value;
  input.pattern = pattern;
  input.required = true;
  input.maxLength = 96;
  input.autocomplete = "off";
  input.spellcheck = false;
  l.append(input);
  form.append(l);
  return input;
 };
 const org = field("Identifiant de l’organisation OpenAI", "org-…", initial.draft.organization, "org-[a-zA-Z0-9_\\-]{2,88}");
 const project = field("Identifiant du projet OpenAI", "proj_…", initial.draft.project, "proj_[a-zA-Z0-9_\\-]{2,88}");
 const expiryLabel = mk("label", "Expiration souhaitée pour une future clé"), expiry = mk("select");
 for (const [value, label] of [ [ "30", "30 jours" ], [ "90", "90 jours" ], [ "180", "180 jours" ], [ "never", "Jamais" ] ]) expiry.append(new Option(label, value));
 expiry.value = initial.draft.expiry;
 expiryLabel.append(expiry);
 form.append(expiryLabel);
 form.append(mk("p", "Enregistre uniquement les identifiants et la durée souhaitée. Ce formulaire ne crée pas de clé et ne change pas le fournisseur actif. Ne colle aucune clé ici."));
 const save = mk("button", "Enregistrer le brouillon", "primary");
 save.type = "submit";
 const reply = mk("p");
 reply.setAttribute("role", "status");
 form.onsubmit = async event => {
  event.preventDefault();
  save.disabled = true;
  reply.textContent = "Enregistrement…";
  try {
   const res = await send("PUT", {
    organization: org.value.trim(),
    project: project.value.trim(),
    expiry: expiry.value
   });
   if (res.status === 422) {
    reply.textContent = "Vérifie les identifiants : org-… et proj_…";
    return;
   }
   if (!res.ok) throw Error();
   const result = await res.json();
   if (!m.isConnected) return;
   paintKey(result.keyPresent);
   reply.textContent = "Brouillon enregistré. Aucune clé créée.";
  } catch {
   if (m.isConnected) reply.textContent = "Enregistrement impossible. Réessaie.";
  } finally {
   save.disabled = false;
  }
 };
 form.append(save, reply);
 out.append(form);
}

const linkRole = [ "demandeur", "prestataire" ].includes(requestedSpace) ? requestedSpace : null;

let targeted = false, directDemo = false, radarIntroPlayed = false, browserDictationChoice = null, astraSelected = false;

const key = "kk-v3-recette-v1" + (scenario === "inscription" ? "-inscription" : guestScenario ? "-invite" : fullDemo ? "-demo" : "");

browserDictationChoice = get(key + "-voice-mode", null);

let a = guestScenario ? null : get(key, null), muted = get(key + "-muted", false), simple = true, role = "demandeur", turn = 0, page = 1, radius = get(key + "-radius", 60), query = "", runSearch = false;

{
 let garder = false;
 try {
  const nav = performance.getEntriesByType?.("navigation")?.[0]?.type;
  const ref = document.referrer || "";
  garder = sessionStorage.getItem("kk-skip-radar") === "1" || nav !== "reload" && ref.startsWith(location.origin) && /\/(radar|espace)\.html/.test(ref) && !!sessionStorage.getItem("kk-compte");
 } catch {}
 if (!garder && !guestScenario) {
  a = null;
  try {
   localStorage.removeItem(key);
   sessionStorage.removeItem("kk-compte");
   for (const k of Object.keys(localStorage)) if (/^sb-.*-auth-token/.test(k)) localStorage.removeItem(k);
  } catch {}
 }
}

let modeConfigured = !!get(key + "-mode-v7", null), pref = preferences(get(key + "-mode-v7", get(key + "-mode-v6", null)) || {
 lang: /^(bm|bam)(-|$)/i.test(navigator.language) ? "bm" : guestScenario ? "bm" : "fr",
 mode: "vocal"
}), handsFree = false, replayArmed = false, frConsent = false, bmConsent = false;

const LANGUAGES = [ [ "fr", "Français", "Fr" ], [ "en", "English", "En" ], [ "bm", "Bamanankan", "Bm" ] ];

const L = (fr, bm, en) => pref.lang === "bm" ? bm || fr : pref.lang === "en" ? en || fr : fr;

function routeEntryRole(r) {
 if (a || scenario === "inscription" || guestScenario) return accessRole(r);
 directDemo = true;
 if (!modeConfigured) pref = {
  ...pref,
  mode: "vocal"
 };
 {
  const kl = get("kk-lang", null);
  if ([ "fr", "bm", "en" ].includes(kl) && kl !== pref.lang) {
   pref = {
    ...pref,
    lang: kl
   };
  }
 }
 a = previewAccount(r);
 runSearch = false;
 dashboard();
}

function newProfile() {
 const meeting = readMapInvite(location.hash);
 if (meeting) {
  history.replaceState(null, "", location.pathname + location.search);
  return showMeetingMap(meeting);
 }
 if (linkRole && !targeted && !guestScenario) {
  targeted = true;
  return routeEntryRole(linkRole);
 }
 return a || guestScenario ? dashboard() : choose();
}

async function directory(action, data = {}, signal) {
 let response;
 try {
  response = await fetch("/api/radar", {
   method: "POST",
   headers: {
    "Content-Type": "application/json"
   },
   body: JSON.stringify({
    action: action,
    ...data
   }),
   keepalive: action === "presence",
   signal: signal ?? AbortSignal.timeout(8e3)
  });
 } catch {
  throw Error("Réseau indisponible. Vérifiez la connexion et relancez la recherche.");
 }
 if (!response.ok) throw Error(response.status === 401 ? "Connectez-vous à l’aperçu privé." : "Annuaire indisponible. Vérifiez la connexion et réessayez.");
 return response.json();
}

async function notificationsApi(action, data = {}) {
 let r;
 try {
  r = await fetch("/api/notifications", {
   method: "POST",
   headers: {
    "Content-Type": "application/json"
   },
   body: JSON.stringify({
    action: action,
    ...data
   }),
   signal: AbortSignal.timeout(8e3)
  });
 } catch {
  throw Error("Impossible de joindre le service. Vérifiez la connexion.");
 }
 const reply = await r.json().catch(() => ({}));
 if (!r.ok) throw Error(reply.error ?? "Service de demandes indisponible.");
 return reply;
}

const openedFromDemand = new URLSearchParams(location.search).get("demandes") === "1";

let demandLinkPending = openedFromDemand;

function providerPresence() {
 let enabled = true;
 const ping = () => {
  if (enabled && !document.hidden) void directory("presence", {
   visible: true
  }).catch(() => {});
 };
 const away = () => void directory("presence", {
  visible: false
 }).catch(() => {});
 const visibility = () => {
  if (document.hidden) away(); else ping();
 };
 ping();
 const timer = setInterval(ping, 25e3);
 addEventListener("pagehide", away);
 document.addEventListener("visibilitychange", visibility);
 const previous = leaveScreen;
 leaveScreen = () => {
  enabled = false;
  clearInterval(timer);
  removeEventListener("pagehide", away);
  document.removeEventListener("visibilitychange", visibility);
  previous();
  setTimeout(() => {
   if (a?.active !== "prestataire" || !document.querySelector(".provider-nav")) void directory("presence", {
    visible: false
   }).catch(() => {});
  }, 0);
 };
}

function mountDemandList(section, side) {
 const label = mk("h2", side === "prestataire" ? "Demandes reçues" : "Mes demandes"), body = mk("div"), status = mk("p", "Chargement des demandes…");
 status.setAttribute("role", "status");
 section.append(label, status, body);
 const stamp = turn;
 const load = async () => {
  try {
   const {requests: requests} = await notificationsApi("list");
   if (!section.isConnected || stamp !== turn) return;
   const rows = requestHistory(requests, side);
   status.textContent = rows.length ? "" : "Aucune demande pour le moment.";
   body.replaceChildren(...rows.map(row => {
    const item = mk("article", null, "real-request");
    const label = {
     pending: "En attente",
     accepted: "Acceptée",
     declined: "Refusée"
    }[row.state];
    const name = side === "prestataire" ? "Demande de contact" : row.alias ?? "Prestataire";
    item.append(mk("strong", name), mk("p", label + " · " + new Intl.DateTimeFormat("fr", {
     dateStyle: "short",
     timeStyle: "short"
    }).format(row.created)));
    if (side === "prestataire" && row.state === "pending") for (const [state, action] of [ [ "accepted", "Accepter" ], [ "declined", "Refuser" ] ]) item.append(btn(action, async () => {
     for (const b of item.querySelectorAll("button")) b.disabled = true;
     try {
      await notificationsApi("respond", {
       id: row.id,
       state: state
      });
      await load();
     } catch (e) {
      if (item.isConnected) {
       status.textContent = e.message;
       for (const b of item.querySelectorAll("button")) b.disabled = false;
      }
     }
    }));
    return item;
   }));
  } catch (e) {
   if (section.isConnected && stamp === turn) status.textContent = e.message;
  }
 };
 section.append(btn("Actualiser les demandes", load));
 queueMicrotask(load);
}

function showRealDemands() {
 panel.close();
 return menuRequests("requests");
}

function notificationPanel() {
 if (!realDirectory) {
  popup("Notifications sur cet appareil", [ mk("p", "Les alertes de la démo restent dans KonKonKon. Pour tester une notification hors de l’application, quitte la démo et utilise l’aperçu privé.") ]);
  return;
 }
 const supported = "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
 const status = mk("p", supported ? "Vérification des notifications…" : "Notifications indisponibles ici. Sur iPhone, ouvrez KonKonKon depuis son icône sur l’écran d’accueil.");
 status.setAttribute("role", "status");
 const help = mk("p", "Recevez une alerte pour une demande ou une réponse, même si l’application est fermée. Le contenu détaillé reste dans KonKonKon.");
 let config = null;
 async function workerReady() {
  let id;
  try {
   return await Promise.race([ navigator.serviceWorker.ready, new Promise((_, reject) => {
    id = setTimeout(() => reject(Error("Le service de notifications ne s’est pas initialisé.")), 7500);
   }) ]);
  } finally {
   clearTimeout(id);
  }
 }
 function paint() {
  if (!supported) return;
  if (!config?.enabled) {
   status.textContent = "L’envoi en arrière-plan n’est pas disponible sur cet aperçu.";
   return;
  }
  const grant = Notification.permission;
  status.textContent = grant === "denied" ? "Notifications bloquées : autorisez-les dans les réglages du site ou de l’appareil." : config.subscribed && grant === "granted" ? "Notifications activées sur cet appareil." : "Notifications non activées sur cet appareil.";
  allow.disabled = grant === "denied";
  disable.disabled = !config.subscribed;
  test.disabled = !config.subscribed || grant !== "granted";
 }
 async function read() {
  try {
   config = await notificationsApi("config");
   if (config.enabled && config.subscribed && Notification.permission === "granted") {
    const local = await (await workerReady()).pushManager.getSubscription();
    config.subscribed = Boolean(local);
   }
   if (panel.contains(status)) paint();
  } catch (e) {
   if (panel.contains(status)) status.textContent = e.message;
  }
 }
 const allow = btn("Autoriser les notifications", async () => {
  allow.disabled = true;
  try {
   const grant = await Notification.requestPermission();
   if (grant !== "granted") {
    paint();
    return;
   }
   const registration = await workerReady();
   const appKey = Uint8Array.from(atob(config.publicKey.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
   const existing = await registration.pushManager.getSubscription();
   const active = existing ?? await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: appKey
   });
   const {endpoint: endpoint, keys: keys} = active.toJSON();
   try {
    await notificationsApi("subscribe", {
     endpoint: endpoint,
     auth: keys.auth,
     p256dh: keys.p256dh
    });
   } catch (e) {
    if (!existing) await active.unsubscribe().catch(() => {});
    throw e;
   }
   config.subscribed = true;
   paint();
  } catch (e) {
   status.textContent = e.message;
   allow.disabled = Notification.permission === "denied";
  }
 }, "primary");
 const disable = btn("Désactiver les notifications", async () => {
  disable.disabled = true;
  try {
   await notificationsApi("unsubscribe");
   const current = await (await workerReady()).pushManager.getSubscription();
   await (current?.unsubscribe());
   config.subscribed = false;
   paint();
  } catch (e) {
   status.textContent = e.message;
   disable.disabled = false;
  }
 });
 const test = btn("Envoyer une notification de test", async () => {
  test.disabled = true;
  try {
   await notificationsApi("check");
   status.textContent = "Le service du navigateur a accepté la notification de test. Vérifiez le volet de notifications.";
  } catch (e) {
   status.textContent = e.message;
  } finally {
   test.disabled = false;
  }
 });
 allow.disabled = disable.disabled = test.disabled = true;
 popup("Notifications", [ help, status, allow, disable, test ]);
 mountRouteGuide(panel, "notifications");
 if (supported) void read();
}

let doorOpened = false, playing, lastPlayed, unread = false, providerSection = openedFromDemand ? "demandes" : "accueil";

let volume = get(key + "-volume", .5), radarVolume = get(key + "-radar-volume", 1), iconVolume = get(key + "-icon-volume", volume);

const interfaceSound = créerSon(), sweepSound = radarAudio({
 onEvent: (kind, id) => {
  const g = document.querySelector(".gauge.searching");
  if (g) {
   g.dataset.sound = id;
   g.dataset.soundHistory = ((g.dataset.soundHistory || "") + " " + id).trim();
  }
  document.dispatchEvent(new CustomEvent("kk:radar-sonore", {
   detail: {
    kind: kind,
    id: id
   }
  }));
 }
});

let radarRunning = false;

function syncSound() {
 interfaceSound.réglerVolume(muted ? 0 : iconVolume);
 sweepSound.settings(radarVolume, muted);
 if (playing) {
  playing.volume = volume;
  if (muted) playing.pause();
 }
}

const iconEffects = {
 initialiser: () => {
  if (!muted && !radarRunning) interfaceSound.initialiser();
 },
 jouer: n => {
  if (!muted && !radarRunning && (!playing || playing.paused)) interfaceSound.jouer(n);
 }
};

let bogolanPrefs = bogolanPreferences(get(key + "-bogolan-v1", {
 haptics: get(key + "-vibration", true)
}));

const bogolan = installBogolanInteractionEngine({
 son: iconEffects,
 settings: () => bogolanPrefs,
 announce: (label, b) => {
  if (!label || radarRunning || document.hidden || window.speechSynthesis?.speaking || playing && !playing.paused) return;
  if (mount.querySelector(".voice-trigger[aria-pressed=true],.dictation-card.active,.kk-composer")) return;
  const lang = pref.lang === "bm" ? window.speechSynthesis?.getVoices().find(v => /^(bm|bam)(-|$)/i.test(v.lang))?.lang : pref.lang === "en" ? "en-US" : "fr-FR";
  if (lang) void speech(label, lang, .6, true);
 }
});

syncSound();

let theme = get(key + "-theme", "jour");

const store = x => {
 a = x;
 if (!guestScenario && !directDemo) write(key, x);
};

const info = t => notice.textContent = t;

let leaveScreen = () => {};

const show = (title, desc) => {
 leaveScreen();
 leaveScreen = () => {};
 turn++;
 playing?.pause();
 window.speechSynthesis?.cancel();
 delete document.documentElement.dataset.entry;
 mount.replaceChildren();
 let m = mk("article", null, "card");
 m.append(mk("h1", title));
 if (desc) m.append(mk("p", desc));
 mount.append(m);
 return m;
};

const guard = fn => {
 try {
  return fn();
 } catch (e) {
  info(e.message);
 }
};

const themeSet = () => {
 document.documentElement.dataset.theme = theme;
 $("#theme").setAttribute("aria-label", theme === "jour" ? "Mode nuit" : "Mode jour");
 $("#theme").title = $("#theme").getAttribute("aria-label");
 $("#theme").setAttribute("aria-pressed", String(theme === "nuit"));
 write(key + "-theme", theme);
};

themeSet();

$("#theme").onclick = () => {
 theme = theme === "jour" ? "nuit" : "jour";
 themeSet();
 guideBambara(theme === "nuit" ? "uiNight" : "uiDay");
};

const file = id => registry.assets[id] ? "./assets/" + id + ".webp" : "";

function board(p) {
 const el = mk("div", null, "sheet"), [w, h] = p.size;
 el.style.aspectRatio = w + "/" + h;
 el.style.backgroundColor = p.bg?.color ?? "#f6f4eb";
 const bg = file(p.bg?.image);
 if (bg) {
  el.style.backgroundImage = "url(" + bg + ")";
  el.style.backgroundSize = "100% 100%";
 }
 for (const item of p.layers) {
  const e = mk("div", null, "layer"), [x, y, bw, bh, rot, o] = item.b;
  for (const [k, v] of Object.entries({
   left: x / w * 100 + "%",
   top: y / h * 100 + "%",
   width: bw / w * 100 + "%",
   height: bh / h * 100 + "%",
   transform: "rotate(" + rot + "deg)",
   opacity: o
  })) e.style[k] = v;
  if (item.t === "text") {
   for (const r of item.r) {
    let span = mk("span", r.s);
    Object.assign(span.style, {
     fontSize: r.z / w * 100 + "cqw",
     fontWeight: r.w,
     fontStyle: r.i,
     color: r.c,
     lineHeight: String(r.h),
     letterSpacing: r.l + "em",
     textDecoration: r.d
    });
    e.style.textAlign = r.a;
    e.append(span);
   }
  } else if (item.image && file(item.image)) {
   let img = new Image;
   img.src = file(item.image);
   img.alt = item.alt || "";
   img.decoding = "async";
   if (item.crop) {
    let [x2, y2, w2, h2] = item.crop;
    Object.assign(img.style, {
     position: "absolute",
     left: x2 / bw * 100 + "%",
     top: y2 / bh * 100 + "%",
     width: w2 / bw * 100 + "%",
     height: h2 / bh * 100 + "%"
    });
    e.style.overflow = "hidden";
   }
   e.append(img);
  } else if (item.t === "shape") {
   let svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
   svg.setAttribute("viewBox", item.v.join(" "));
   svg.setAttribute("aria-hidden", "true");
   for (const z of item.p) {
    let path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", z.d);
    path.setAttribute("fill", z.f);
    path.setAttribute("stroke", z.c);
    path.setAttribute("stroke-width", z.w);
    svg.append(path);
   }
   e.append(svg);
  } else if (item.color) e.style.backgroundColor = item.color;
  el.append(e);
 }
 return el;
}

const titles = registry.pages.map((p, i) => String(i + 1).padStart(3, "0") + " · " + p.title);

function gallery(n = page) {
 page = Math.min(310, Math.max(1, Number(n) || 1));
 const p = registry.pages[page - 1];
 const m = show("Maquettes de référence", "310 écrans du Canva V3. Cette galerie sert à consulter le design. Pour essayer les actions câblées, ouvre « Parcours de test ».");
 let controls = mk("div", null, "row"), select = mk("select"), device = mk("select");
 select.setAttribute("aria-label", "Écran");
 titles.forEach((x, i) => select.append(new Option(x, i + 1, i + 1 === page, i + 1 === page)));
 select.onchange = () => goPage(Number(select.value));
 device.setAttribute("aria-label", "Appareil");
 for (const [v, l] of [ [ "390px", "Téléphone" ], [ "820px", "Tablette" ], [ "1280px", "Ordinateur" ] ]) device.append(new Option(l, v));
 device.value = get(key + "-device", "390px");
 const search = mk("input");
 search.type = "search";
 search.placeholder = "Rechercher un écran";
 search.setAttribute("aria-label", "Rechercher un écran");
 search.oninput = () => {
  let q = search.value.toLowerCase();
  select.replaceChildren(...titles.flatMap((x, i) => x.toLowerCase().includes(q) ? [ new Option(x, i + 1, false, i + 1 === page) ] : []));
  if (!select.options.length) select.append(new Option("Aucun écran trouvé", ""));
 };
 search.onkeydown = e => {
  if (e.key === "Enter" && select.value) goPage(Number(select.value));
 };
 const type = mk("select");
 type.setAttribute("aria-label", "Format");
 type.append(new Option("Site web", "web"), new Option("Aperçu PWA", "pwa"));
 type.value = get(key + "-format", "web");
 type.onchange = () => {
  write(key + "-format", type.value);
  info(type.value === "pwa" ? "Aperçu PWA. L’installation dépend de ton navigateur." : "Site web.");
 };
 controls.append(search, select, device, type);
 const title = mk("h2", titles[page - 1], "screen-title");
 let stage = mk("div", null, "stage");
 stage.style.setProperty("--width", device.value);
 device.onchange = () => {
  stage.style.setProperty("--width", device.value);
  write(key + "-device", device.value);
 };
 stage.append(board(p));
 let nav = mk("div", null, "pager");
 let back = btn("Précédent", () => goPage(page - 1)), next = btn("Suivant", () => goPage(page + 1));
 back.disabled = page === 1;
 next.disabled = page === 310;
 nav.append(back, next);
 m.append(controls, title, nav, stage);
}

function goPage(n) {
 location.hash = "ecran-" + n;
}

const photo = (id, cls) => {
 const img = new Image;
 img.src = file(id) || "./assets/" + id;
 img.alt = "";
 if (cls) img.className = cls;
 return img;
};

const iconButton = (text, id, fn, cls) => {
 const b = btn("", fn, cls);
 b.title = text;
 b.setAttribute("aria-label", text);
 b.append(photo(id));
 return b;
};

function labelledIconButton(label, action, icon, classes = "") {
 const b = btn("", action, ("icon-label " + classes).trim());
 b.append(photo(icon), mk("span", label));
 return b;
}

const bam = {
 micGpsReady: "I ka yɔrɔ sɔrɔla. Mikoro sɔnna.",
 gpsFound: "I ka yɔrɔ sɔrɔla. Sɔn mikoro ma yan.",
 gpsService: "I ka yɔrɔ sɔrɔla. I bɛ baara dɔ min ɲini?",
 followEmpty: "Baarakɛla si ma sɔrɔ. I bɛ fɛ ka ɲinini janɲa bonya wa? Janɲa kura fɔ kilomɛtɛrɛ la, walima baara wɛrɛ tɔgɔ fɔ mankan kɔ.",
 followRadius: "Janɲa joli? Janɲa kura fɔ kilomɛtɛrɛ la mankan kɔ.",
 followQuiet: "N ma kuma mɛn. I ka ɲinini janɲa ma yɛlɛma.",
 uiMenu: "Nin ye kɛcogo sugandili yɔrɔ ye. Labɛnw digi ka kan walima kɛcogo yɛlɛma.",
 uiSettings: "Kan digi ka kan yɛlɛma. Kɛcogo digi ka kuma walima ka sɛbɛn sugandi.",
 uiLanguage: "I ka kan sugandi. Faransikan, angilɛkan walima bamanankan digi.",
 uiMode: "Kumacogo digi ni i bɛ fɛ ka kuma. Sɛbɛncogo digi ni i bɛ fɛ ka sɛbɛn.",
 uiAlerts: "I ka kibaruya bɛ yan. Kibaruya digi ka a lajɛ.",
 uiNight: "Su cogo labɛnna.",
 uiDay: "Tile cogo labɛnna.",
 uiMic: "Mikoro taamasiyɛn digi ka sɔn. I ka kan tɛ marala yan.",
 gpsAsk: "Ka baarakɛla sɔrɔ, GPS taamasiyɛn digi ka sɔn. O kɔ, i bɛ se ka ɲinini janɲa fɔ.",
 handsFreeAsk: "Ni mankan bɔra, i bɛ baara min ɲini, o fɔ. Ni n faamuna, ɲinini bɛ daminɛ a yɛrɛ ma.",
 voiceReadySend: "I ka kuma labɛnna. Taamasiyɛn digi ka a ci.",
 handsFreeQuiet: "N ma kuma mɛn. Ni i bɛ fɛ ka segi ka kuma, kuma tuguni sugandi.",
 gpsReady: "I ka yɔrɔ sɔrɔla. I bolo to mikoro taamasiyɛn kan. Ni mankan bɔra, kuma. I bolo bɔ ni i kuma banna.",
 holdEmpty: "Baarakɛla si ma sɔrɔ. Ka ɲini tuguni, i bolo to mikoro kan, ka kuma.",
 holdSearch: "I bolo to butɔni Kuma kan. Ni mankan bɔra, kuma. I bolo bɔ ni i kuma banna.",
 retryJob: "N ma faamu. I bɛ baara dɔ min ɲini? A fɔ tuguni.",
 acceptedJob: "Aywa, n faamuna.",
 guide: "Mikoro taamasiyɛn digi, ka baara min i bɛ ɲini, o fɔ. Ni baara tɔgɔ faamuna, ɲinini bɛ daminɛ a yɛrɛ ma. Ni a ma faamu, baara taamasiyɛn sugandi.",
 provider: "I bɛ se ka i ka baaraw ni i ka waati labɛn.",
 found: "I ka ɲinini banna. Baara kɛla dɔ sugandi.",
 none: "Nin baara kɛla si ma sɔrɔ i ka ɲinini yɔrɔ la.",
 contact: "Digi walasa ka kuma a fɛ.",
 all: "Baaraw bɛɛ",
 plomberie: "Ji sira labɛn",
 electricite: "Kuran baara",
 livraison: "Minɛncili. Ka minɛn ci mɔgɔ ma.",
 maconnerie: "So jɔli",
 informatique: "Ɔridinatɛri baara",
 transport: "Mɔgɔ ni fɛn boli",
 mecanique: "Mobili labɛn",
 menuiserie: "Yiri baara",
 voiceHelp: "I ka kan lase. Mikoro digi ka kuma. I ka kuma lamɛn sani i ka a ci.",
 voiceReady: "I ka kuma lamɛn. Ni a ka ɲi, a ci.",
 voiceSaved: "I ka kan mara nin masin in kɔnɔ.",
 sample: "I ni ce. N bɛ baara kɛla dɔ ɲini. I bɛ se ka n dɛmɛ wa?",
 guest: "Ni i bɛ fɛ ka baara kɛla dɔ sɔrɔ, i tɔgɔ sɛbɛn fɔlɔ. Tɔgɔ sɛbɛnni butɔni digi.",
 confirmJob: "Baara taamasiyɛn digi siɲɛ fila. O kɔ, ɲinini taamasiyɛn digi.",
 confirmedJob: "I ka baara sugandira. Sisan ɲinini taamasiyɛn digi.",
 plumberConfirm: "Ji sira labɛn taamasiyɛn digi siɲɛ fila. O kɔ, ɲinini taamasiyɛn digi.",
 hold: "Ka baara tɔgɔ lamɛn, i bolo to a taamasiyɛn kan.",
 setRadius: "I ka ɲinini yɔrɔ janɲa sugandi, o kɔ ɲinini taamasiyɛn digi.",
 voiceUnknown: "Baara tɔgɔ ma faamu. A fɔ tuguni, walima a taamasiyɛn sugandi.",
 voiceUnavailable: "Kan mɛnni tɛ se ka kɛ yan. Baara taamasiyɛn dɔ sugandi.",
 fixtureNear: "Plombier",
 fixtureZero: "So jɔli",
 fixtureFar: "Minɛncili",
 professionAsk: "I ka baara tɔgɔ fɔ.",
 mode: "I bɛ se ka kuma, walima ka sɛbɛn. Kan ni cogo sugandi.",
 roleChoice: "Ni i bɛ baara dɔ ɲini, ɲinikɛla sugandi. Ni i bɛ baara kɛ, baarakɛla sugandi.",
 register: "Nin ye kɔrɔbɔli ye. I ka tɔgɔ dɔ sɛbɛn ka taa ɲɛ.",
 searchAsk: "I bɛ baara dɔ min ɲini? Baara tɔgɔ, a gɛlɛya ani janɲa fɔ.",
 invalidRadius: "Janɲa fɔ tuguni. A ka kɛ kilomɛtɛrɛ zero ka taa kɛmɛ fila.",
 searchPlumb: "Aywa, i makɔnɔ dɔɔni. N bɛ plombier dɔ ɲini ye.",
 searchWait: "I sabali. Radar bɛ baara kɛlaw ɲini i ka ɲinini yɔrɔ la.",
 resultsGuide: "I ka ɲinini banna. Baara kɛla dɔ sugandi.",
 navAsk: "I ka ne fɔ i bɛ fɛ ka mun kɛ.",
 inviteGuide: "Baarakɛla ka sɔn fɔlɔ sani aw ka kuma ɲɔgɔn fɛ.",
 inboxGuide: "Ni ɲinini nana, i bɛ se ka sɔn walima ka ban.",
 sentGuide: "I ka ɲinini cira. Baarakɛla ka sɔn fɔlɔ.",
 shareGuide: "Aw bɛ se ka bɛn ɲɔgɔn na sigida dɔ la. I ka yɔrɔ sugandi ni i sɔnna.",
 serviceGuide: "Ni aw bɛnna baara la, aw bɛ se ka baara daminɛ. Ni a banna, ɲinikɛla ka a tiɲɛ fɔ.",
 serviceClosed: "Baara banna. A ka kɛnɛ.",
 profileGuide: "Ni i bɛ fɛ ka kuma baarakɛla nin fɛ, ɲinini ci a ma.",
 asrPlombier: "N bɛ ji sira labɛnna dɔ ɲini."
};

const speak = (id, fr, en) => {
 if (muted) return Promise.resolve();
 if (pref.lang !== "bm") {
  lastPlayed = [ id, fr, en ];
  playing?.pause();
  const english = pref.lang === "en" ? en || guideEn[id] : null;
  return english ? speech(english, "en-US") : speech(fr || guideFr[id] || "");
 }
 lastPlayed = [ id, fr ];
 playing?.pause();
 const audio = new Audio("./assets/bam/" + (id === "resultsGuide" ? "found" : id) + ".mp3");
 playing = audio;
 audio.volume = volume;
 const fallback = () => {
  if (playing !== audio) return;
  const v = window.speechSynthesis?.getVoices().find(v => /^(bm|bam)(-|$)/i.test(v.lang));
  if (v) {
   speechSynthesis.cancel();
   const u = new SpeechSynthesisUtterance(bam[id]);
   u.voice = v;
   u.lang = v.lang;
   speechSynthesis.speak(u);
  } else info("Audio bambara indisponible sur cet appareil. Les icônes restent utilisables.");
 };
 return new Promise(resolve => {
  let done = false;
  const end = () => {
   if (!done) {
    done = true;
    clearTimeout(timer);
    resolve();
   }
  };
  const timer = setTimeout(end, 12500);
  audio.addEventListener("ended", end, {
   once: true
  });
  audio.addEventListener("pause", end, {
   once: true
  });
  audio.play().catch(() => {
   fallback();
   end();
  });
 });
};

let enteringWithGreeting = false;

const guideBambara = id => {
 if (!enteringWithGreeting && pref.lang === "bm" && simple && doorOpened && !document.hidden && !muted) void speak(id);
};

let popupGuideStop = null;

function mountRouteGuide(root, id, {auto: auto = true, lang: lang = pref.lang, textOnly: textOnly = false} = {}) {
 const choices = ROUTE_TIPS[id];
 if (!choices || lang === "bm") return;
 const paragraph = choices[lang === "en" ? 1 : 0], key = "route-guide:" + id;
 const box = mk("div", null, "route-guide");
 box.dataset.routeGuide = id;
 const read = () => {
  if (document.hidden || !box.isConnected || root === panel && !panel.open) return;
  void speak(key, choices[0], choices[1]);
 };
 const stop = () => {
  if (lastPlayed?.[0] === key) {
   playing?.pause();
   window.speechSynthesis?.cancel();
  }
 };
 const tip = mk("p", paragraph);
 box.append(tip);
 if (!textOnly) {
  const replay = btn(lang === "en" ? "Listen to the instructions" : "Écouter la consigne", read, "route-guide-replay");
  replay.dataset.silence = "";
  box.append(replay);
 }
 root.append(box);
 if (root === panel) popupGuideStop = stop; else {
  const prior = leaveScreen;
  leaveScreen = () => {
   stop();
   prior();
  };
 }
 if (auto && !enteringWithGreeting) read();
}

function showMeetingMap(invite = null) {
 const page = show(L("Carte de rendez-vous", "Bɛnyɔrɔ ja", "Meeting map"));
 page.classList.add("meeting-page");
 mountMeetingMap(page, {
  invite: invite,
  role: a?.active ?? linkRole ?? "demandeur",
  onCleanup: fn => {
   leaveScreen = fn;
  },
  back: () => newProfile(),
  L: L
 });
 mountRouteGuide(page, invite ? "meetingInvite" : "meeting");
}

const exchange = createExchange({
 getAccount: () => a,
 show: show,
 photo: photo,
 back: dashboard,
 openMeetingMap: () => showMeetingMap(),
 setCleanup: fn => {
  leaveScreen = fn;
 },
 speak: speak,
 isSimple: () => simple,
 L: L,
 onInvite: ringInvite,
 voiceShortcuts: voiceShortcuts
});

const guideFr = {
 clarifyJob: "Plusieurs métiers pourraient convenir. Peux-tu préciser ton problème ou me dire quel métier tu veux rechercher ?",
 micGpsReady: "Position autorisée.",
 gpsFound: "Position retrouvée. Cliquez sur l’icône micro pour autoriser la reconnaissance vocale.",
 gpsService: "Position reçue. Quel service recherchez-vous ?",
 followEmpty: "Je n’ai trouvé aucun prestataire. Veux-tu chercher plus loin ? Après le bip, dis le nouveau rayon en kilomètres, ou le nom d’un autre métier.",
 followRadius: "À combien de kilomètres veux-tu chercher ? Dis-moi la distance après le bip.",
 followQuiet: "Je n’ai rien entendu. Je n’ai pas changé le rayon.",
 gpsAsk: "Cliquez sur l’icône GPS et autorisez votre position.",
 handsFreeAsk: "Après le bip, dis le métier que tu cherches. Si je comprends, le radar démarre tout seul.",
 voiceReadySend: "Ton vocal est prêt. Appuie sur la flèche pour l’envoyer.",
 handsFreeQuiet: "Je n’ai rien entendu. Tu peux choisir Parler à nouveau.",
 gpsReady: "Position obtenue. Maintiens le micro enfoncé. Parle après le signal, puis relâche pour lancer la recherche.",
 holdEmpty: "Aucun prestataire trouvé. Maintiens le micro pour une nouvelle recherche.",
 holdSearch: "Maintiens Parler, parle après le bip, puis relâche pour lancer la reconnaissance.",
 retryJob: "Je n’ai pas compris le métier. Redis-moi le service que tu cherches.",
 acceptedJob: "D’accord, j’ai compris.",
 professionAsk: "Dis le nom de ton métier.",
 navAsk: "Dis-moi ce que tu veux faire.",
 mode: "Choisis le mode et la langue.",
 roleChoice: "Si tu cherches un service, choisis Demandeur. Si tu proposes un service, choisis Prestataire.",
 register: "Ceci est un test. Saisis un pseudo inventé pour continuer.",
 guide: "Dis le métier que tu cherches. Si je le comprends, le radar démarre tout seul.",
 searchAsk: "Quel service cherches-tu ? Tu peux aussi dire ton problème et le rayon en kilomètres.",
 invalidRadius: "Je n’ai pas compris le rayon. Donne une distance de zéro à deux cents kilomètres.",
 searchPlumb: "Un instant, je cherche un plombier dans le rayon choisi.",
 searchWait: "Un instant. Le radar cherche dans le rayon choisi. Veuillez patienter.",
 resultsGuide: "Voici les prestataires trouvés dans le rayon que tu as sélectionné. Veuillez cliquer sur le prestataire que vous voulez.",
 found: "Choisis un prestataire.",
 none: "Aucun prestataire dans ce rayon.",
 guest: "Inscris-toi d’abord pour trouver un prestataire.",
 provider: "Tu peux régler ta disponibilité et retrouver tes invitations.",
 voiceUnknown: "Je n’ai pas compris le métier. Réessaie ou choisis son icône.",
 voiceUnavailable: "Micro indisponible. Tu peux choisir une icône.",
 contact: "Choisis Contacter pour envoyer une invitation.",
 profileGuide: "Tu peux envoyer une invitation à ce prestataire en cliquant sur « Contacter le prestataire ».",
 inviteGuide: "Le prestataire doit accepter avant le premier échange.",
 sentGuide: "Invitation envoyée en test. Attends la réponse.",
 inboxGuide: "Tu peux accepter ou refuser une invitation.",
 voiceHelp: "Touche le micro pour enregistrer un message vocal. Réécoute-le avant de l’envoyer.",
 shareGuide: "Tu peux choisir un point de rencontre puis confirmer son partage.",
 serviceGuide: "Quand vous êtes d’accord, propose le service. Le prestataire le démarre puis le marque terminé. Le demandeur confirme la clôture.",
 serviceClosed: "Le service est clôturé.",
 setRadius: "Règle le rayon avec le curseur.",
 confirmJob: "Confirme le métier puis touche la loupe.",
 plumberConfirm: "Confirme plomberie puis touche la loupe.",
 confirmedJob: "Métier sélectionné. Touche la loupe."
};

const guideEn = {
 roleChoice: "Choose Seeker to find a service, or Provider to offer one.",
 register: "Enter a made-up username to continue. This is a test account.",
 inviteGuide: "The provider must accept before you can exchange messages.",
 sentGuide: "Test invitation sent. Wait for the reply.",
 inboxGuide: "You can accept or decline an invitation.",
 voiceHelp: "Tap the microphone to record a voice message. Listen to it before sending.",
 shareGuide: "Choose a meeting point, then confirm if you want to share it.",
 serviceGuide: "Once you agree, propose the service. The provider starts it and marks it complete. The seeker confirms completion.",
 serviceClosed: "The service is closed.",
 micGpsReady: "Location allowed.",
 gpsFound: "Location found. Tap the microphone icon to allow voice recognition.",
 gpsService: "Location received. What service are you looking for?",
 followEmpty: "No provider found. Would you like to search farther? After the beep, say a distance in kilometers or name another service.",
 followRadius: "How many kilometers should I search? Say the distance after the beep.",
 followQuiet: "I did not hear a reply. I kept the same radius.",
 gpsAsk: "Turn on your location with the GPS button so I can search nearby.",
 handsFreeAsk: "After the beep, say the service you need. If I understand, the radar starts automatically.",
 handsFreeQuiet: "I did not hear a clear request. Choose Speak again to retry.",
 holdEmpty: "No provider was found in this area. You can try another search.",
 none: "No provider was found in this area.",
 searchAsk: "What service are you looking for?",
 holdSearch: "Hold Speak, talk after the beep, then release to start recognition.",
 retryJob: "I did not understand the service. Please say it again.",
 acceptedJob: "Okay, I am starting the search.",
 searchWait: "I am looking for nearby providers.",
 invalidRadius: "Please give one distance between zero and two hundred kilometers.",
 resultsGuide: "Here are the providers found within your selected radius. Please click on the provider you want.",
 voiceUnavailable: "Voice recognition is unavailable right now. Please try again.",
 uiMic: "Choose Allow microphone. Recording is off while you grant access."
};

const serviceEnglish = ENGLISH_TRADES;

const speech = (s, lang = "fr-FR", level = volume, independent = false) => new Promise(resolve => {
 if (muted && !independent || !s || !("speechSynthesis" in window)) return resolve();
 speechSynthesis.cancel();
 const u = new SpeechSynthesisUtterance(s);
 u.lang = lang;
 u.volume = level;
 let t = setTimeout(resolve, 12e3);
 u.onend = u.onerror = () => {
  clearTimeout(t);
  resolve();
 };
 speechSynthesis.speak(u);
});

function providerBadge() {
 const count = exchange.notices().filter(x => x.unread).length, bell = $("#notifications");
 bell.classList.toggle("unread", count > 0);
 bell.dataset.count = count > 0 ? String(count) : "";
 bell.setAttribute("aria-label", L("Notifications", "Kibaruya") + (count ? " (" + count + ")" : ""));
}

function ringInvite(item, count) {
 providerBadge();
 if (a?.active !== "prestataire" || !item) return;
 const area = document.querySelector(".provider-alert-slot");
 if (!area) return;
 const banner = mk("div", null, "provider-pulse");
 banner.setAttribute("role", "status");
 banner.append(photo("lot-02-2-notifications.svg"), mk("span", count === 1 ? item.text : L(count + " demandeurs t’ont choisi", count + " Ɲinikɛlaw ye i sugandi")), btn(L("Voir", "A lajɛ"), () => showMenuNotifications()));
 area.replaceChildren(banner);
 if (!muted) interfaceSound.jouer("alerte");
 const timer = setTimeout(() => {
  banner.remove();
 }, 6200);
 const prior = leaveScreen;
 leaveScreen = () => {
  clearTimeout(timer);
  prior();
 };
}

function showProvider(tab = "accueil") {
 providerSection = tab;
 return dashboard();
}

function welcomeMode(back = newProfile, selectedRole = null) {
 const m = show("", "");
 m.classList.add("mode-panel", "language-first");
 if (selectedRole) m.prepend(mk("p", selectedRole === "prestataire" ? L("Espace Prestataire", "Baarakɛla ka yɔrɔ") : L("Espace Demandeur", "Ɲinikɛla ka yɔrɔ"), "eyebrow"));
 const label = mk("label"), languageText = mk("strong"), lang = mk("select");
 let draft = {
  ...pref
 };
 lang.append(...LANGUAGES.map(([id, label]) => new Option(label, id)));
 lang.value = draft.lang;
 const next = btn("", () => {
  pref = preferences({
   ...draft,
   mode: "vocal"
  });
  handsFree = false;
  replayArmed = false;
  modeConfigured = true;
  write(key + "-mode-v7", pref);
  write(key + "-simple", simple);
  document.documentElement.lang = pref.lang;
  refreshPreferences();
  back();
 }, "primary mode-next");
 m.currentPreferences = () => draft;
 m.updatePreferences = pick => {
  draft = {
   ...draft,
   ...pick
  };
  lang.value = draft.lang;
  refresh();
 };
 function refresh() {
  const bm = draft.lang === "bm", en = draft.lang === "en";
  paintLanguage(draft.lang);
  m.querySelector("h1").textContent = bm ? "Kan sugandi" : en ? "Choose your language" : "Choisis d’abord ta langue";
  languageText.textContent = bm ? "Kan" : en ? "Language" : "Langue";
  next.textContent = bm ? "Taa ɲɛ" : en ? "Continue" : "Continuer";
 }
 lang.onchange = () => {
  draft.lang = lang.value;
  refresh();
 };
 label.append(languageText, lang);
 m.append(label, next);
 if (selectedRole) m.append(btn(L("Changer d’espace", "Yɔrɔ yɛlɛma"), choose));
 refresh();
 mountRouteGuide(m, "language", {
  lang: draft.lang
 });
}

function homeAfterDoor() {
 return newProfile();
}

document.documentElement.lang = pref.lang;

function start() {
 {
  const iv = /^#inv-([0-9a-f]{6,32})-s(\d{1,3})$/.exec(location.hash || "");
  if (iv) {
   const par = iv[2] === "999";
   const sv = par ? "Parrainage" : (window.KK_SERVICES || [])[+iv[2]] || "";
   try {
    sessionStorage.setItem("kk-invite", JSON.stringify({
     code: iv[1],
     service: sv,
     parrainage: par
    }));
   } catch {}
   doorOpened = true;
   return auth(par ? window.KK_APP === "prestataire" ? "prestataire" : "demandeur" : "prestataire", "signup");
  }
 }
 if (doorOpened) return homeAfterDoor();
 info("");
 const m = show(L("Porte KonKonKon", "KonKonKon ka da", "KonKonKon door"));
 document.documentElement.dataset.entry = "door";
 m.classList.add("entry-door");
 m.querySelector("h1").classList.add("kk-visually-hidden");
 const s = mk("div", null, "door");
 const vista = mk("div", null, "door-vista");
 const inside = mk("div", null, "door-interior");
 inside.hidden = true;
 inside.setAttribute("aria-hidden", "true");
 const shelf = mk("div", null, "door-services");
 inside.append(mk("p", L("Les métiers près de chez vous", "Baaraw i surun fɛ", "Services near you"), "door-interior-title"), shelf);
 const services = Object.entries(SERVICE_ICONS);
 for (const [index, [job, asset]] of services.entries()) {
  const tile = mk("div", null, "door-service-tile"), icon = photo(asset, "door-service");
  tile.style.setProperty("--entry-delay", `${index * 28}ms`);
  const name = L(CATEGORIES[job]?.name ?? job, bam[job] ?? null, ENGLISH_TRADES[job] ?? null);
  tile.append(icon, mk("span", name));
  shelf.append(tile);
 }
 vista.append(inside);
 const leaf = mk("div", null, "door-leaf");
 leaf.innerHTML = '<svg viewBox="0 0 200 290" preserveAspectRatio="none" aria-hidden="true" style="width:100%;height:100%;display:block"><rect width="200" height="290" fill="#3b2412"/><rect x="2.0" y="2" width="38" height="286" fill="#432913"/><rect x="41.2" y="2" width="38" height="286" fill="#4a2e16"/><rect x="80.4" y="2" width="38" height="286" fill="#432913"/><rect x="119.60000000000001" y="2" width="38" height="286" fill="#4a2e16"/><rect x="158.8" y="2" width="38" height="286" fill="#432913"/><rect x="4" y="34" width="192" height="11" fill="#8f7440"/><rect x="4" y="232" width="192" height="11" fill="#8f7440"/><circle cx="16" cy="16" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="37" cy="16" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="58" cy="16" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="79" cy="16" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="100" cy="16" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="121" cy="16" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="142" cy="16" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="163" cy="16" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="16" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="16" cy="62" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="40" cy="62" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="64" cy="62" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="88" cy="62" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="112" cy="62" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="136" cy="62" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="160" cy="62" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="62" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="16" cy="86" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="40" cy="86" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="64" cy="86" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="88" cy="86" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="112" cy="86" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="136" cy="86" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="160" cy="86" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="86" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="16" cy="110" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="40" cy="110" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="64" cy="110" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="88" cy="110" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="112" cy="110" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="136" cy="110" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="160" cy="110" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="110" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="16" cy="134" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="40" cy="134" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="64" cy="134" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="88" cy="134" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="112" cy="134" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="136" cy="134" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="160" cy="134" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="134" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="16" cy="158" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="40" cy="158" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="64" cy="158" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="88" cy="158" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="112" cy="158" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="136" cy="158" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="160" cy="158" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="158" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="16" cy="182" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="40" cy="182" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="64" cy="182" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="88" cy="182" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="112" cy="182" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="136" cy="182" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="160" cy="182" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="182" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="16" cy="206" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="40" cy="206" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="64" cy="206" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="88" cy="206" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="112" cy="206" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="136" cy="206" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="160" cy="206" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="206" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="16" cy="258" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="37" cy="258" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="58" cy="258" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="79" cy="258" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="100" cy="258" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="121" cy="258" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="142" cy="258" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="163" cy="258" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="258" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="16" cy="279" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="37" cy="279" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="58" cy="279" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="79" cy="279" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="100" cy="279" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="121" cy="279" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="142" cy="279" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="163" cy="279" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><circle cx="184" cy="279" r="2.1" fill="#d9c08a" stroke="#6b4f22" stroke-width=".6"/><rect x="86" y="136" width="28" height="40" rx="3" fill="#a88a4e" stroke="#6b4f22"/><circle cx="100" cy="146" r="6" fill="#8f7440"/><circle cx="100" cy="162" r="13" fill="none" stroke="#c9a85a" stroke-width="3.6"/><circle cx="100" cy="162" r="13" fill="none" stroke="#6b4f22" stroke-width=".8"/></svg>';
 vista.append(leaf);
 s.append(vista);
 const instruction = mk("p", L("Toque 3 fois sur le heurtoir pour entrer.", "Da ja gosi siɲɛ saba ka don.", "Knock three times on the knocker to enter."), "door-instruction");
 instruction.id = "door-instruction";
 const cover = btn("", hit, "overlay");
 cover.dataset.silence = "";
 cover.setAttribute("aria-label", L("Porte KonKonKon", "KonKonKon ka da", "KonKonKon door"));
 cover.setAttribute("aria-describedby", instruction.id);
 s.append(cover);
 const knocks = mk("span", null, "door-knock-meter");
 knocks.hidden = true;
 knocks.setAttribute("aria-hidden", "true");
 const indicators = Array.from({
  length: 3
 }, () => mk("i"));
 knocks.append(...indicators);
 vista.append(knocks);
 const status = mk("p", null, "kk-visually-hidden");
 status.setAttribute("aria-live", "polite");
 const play = src => {
  return Promise.resolve();
  if (muted) return Promise.resolve();
  if (window.kkPlay && src === "V01.mp3") {
   return window.kkPlay("V01.mp3", Math.max(volume, .8)).then(d => new Promise(r => setTimeout(r, Math.min(1350, (d || .9) * 1e3))));
  }
  const sound = new Audio("./assets/" + src);
  sound.volume = volume;
  return new Promise(resolve => {
   const done = () => {
    clearTimeout(limit);
    resolve();
   };
   const limit = setTimeout(() => {
    sound.pause();
    done();
   }, 1350);
   sound.addEventListener("ended", done, {
    once: true
   });
   sound.play().catch(done);
  });
 };
 const cachedKnocks = KNOCKS.map(file => {
  const x = new Audio("./assets/porte/" + file);
  x.preload = "auto";
  return x;
 });
 const hitSequence = createKnockSequence({
  play: file => {
   return;
   if (muted) {
    info(L("Le son est coupé : active-le dans Paramètres.", null, "Sound is off: turn it on in Settings."));
    return;
   }
   if (window.kkPlay) {
    void window.kkPlay(file, Math.max(volume, .9));
    return;
   }
   const sound = cachedKnocks[KNOCKS.indexOf(file)];
   sound.volume = volume;
   sound.play().catch(() => {});
  },
  onKnock: n => {
   if (!matchMedia("(prefers-reduced-motion: reduce)").matches && bogolanPrefs.haptics) {
    try {
     navigator.vibrate?.(28);
    } catch {}
   }
   s.dataset.coup = String(n);
   status.textContent = L("Coup ", "Da gosi ") + n + "/3";
   knocks.hidden = false;
   indicators.forEach((dot, index) => dot.classList.toggle("is-counted", index < n));
   s.classList.remove("hit");
   void s.offsetWidth;
   s.classList.add("hit");
   document.dispatchEvent(new CustomEvent("kk:porte-coup", {
    detail: {
     n: n,
     file: KNOCKS[n - 1]
    }
   }));
  },
  onOpen: () => {
   cover.disabled = true;
   const token = turn;
   setTimeout(() => {
    if (token !== turn) return;
    inside.hidden = false;
    knocks.hidden = true;
    leaf.classList.add("open");
    instruction.hidden = true;
    status.textContent = L("La porte s’ouvre.", "Da bɛ dayɛlɛ.");
   }, 260);
   setTimeout(() => {
    if (token !== turn) return;
    void finishDoorEntry({
     play: play,
     stillAtDoor: () => token === turn,
     enter: () => {
      doorOpened = true;
      enteringWithGreeting = true;
      try {
       homeAfterDoor();
      } finally {
       enteringWithGreeting = false;
      }
     },
     announce: () => {
      const lang = pref.lang;
      if (muted || document.hidden) return;
      if (lang === "bm") {
       const voice = window.speechSynthesis?.getVoices().find(v => /^(bm|bam)(-|$)/i.test(v.lang));
       if (voice) void speech(DOOR_GREETING.bm, voice.lang); else void speech(DOOR_GREETING.fr);
       return;
      }
      void speak("door-greeting", DOOR_GREETING.fr, DOOR_GREETING.en);
     }
    });
   }, 2150);
  }
 });
 function hit() {
  hitSequence();
 }
 m.append(s, instruction, status);
}

function accessRole(r) {
 if (!a) return welcomeMode(() => setup(r), r);
 if (a.active === r) return dashboard();
 if (r === "prestataire" && !a.verifiedProvider) {
  if (a.dossier?.status === "en_attente") {
   info("Le dossier prestataire de test est en attente.");
   return dashboard();
  }
  return migration();
 }
 const prest = r === "prestataire", m = show(prest ? L("Ouvrir l’espace Prestataire", "Baarakɛla ka yɔrɔ") : L("Ouvrir l’espace Demandeur", "Ɲinikɛla ka yɔrɔ"), L("Ton compte reste le même. Un seul rôle peut être actif à la fois.", "I ka tɔgɔ tɛ yɛlɛma."));
 m.append(btn(L("Confirmer le changement de rôle", "Yɔrɔ yɛlɛma"), () => guard(() => {
  store(switchRole(a, r));
  runSearch = false;
  dashboard();
 }), "primary"), btn(L("Garder mon espace actuel", "I ka yɔrɔ mara"), dashboard));
 mountRouteGuide(m, "switchRole");
}

function voiceShortcuts(root, actions, cue = "navAsk") {
 if (!simple || !Object.keys(actions).length) return;
 const bar = mk("div", null, "handsfree"), feedback = mk("span", null, "voice-indicator");
 feedback.setAttribute("role", "status");
 let current = null, ticket = 0, stamp = turn;
 const stop = btn(L("Terminer la commande", "Kumalɛnni dabila"), () => {
  if (current) {
   current.finish();
   stop.hidden = true;
  }
 });
 stop.hidden = true;
 const mic = iconButton(L("Donner une commande vocale", "Mikoro digi ka kuma"), "MAHdoQt-Xl4", null, "voice-trigger");
 mic.dataset.silence = "";
 const confirm = mk("div");
 bindMicroGesture(mic, () => {
  if (current) return;
  popup(L("Autoriser le micro pour cette commande", "Mikoro dayɛlɛ"), [ mk("p", L(pref.lang !== "bm" ? "Le navigateur peut traiter la voix en dehors de cet appareil." : "Ta voix reste sur cet appareil.", "I ka kan tɛ bɔ nin masin in kɔnɔ.")), btn(L("Autoriser et parler", "Sɔn ka kuma"), () => {
   panel.close();
   const id = ++ticket;
   confirm.replaceChildren();
   feedback.textContent = L("Demande du micro…", "Mikoro makɔnɔ…");
   mic.disabled = true;
   stop.hidden = false;
   const end = () => {
    if (ticket === id) {
     current = null;
     stop.hidden = true;
     mic.disabled = false;
    }
   };
   current = captureCommand({
    lang: pref.lang,
    living: () => turn === stamp && ticket === id,
    onCue: async () => {
     await speak(cue);
     if (ticket === id) feedback.textContent = L("Parle maintenant", "Kuma sisan");
    },
    onError: () => {
     feedback.textContent = L("Commande non reconnue. Utilise les boutons ou réessaie.", "Kuma ma faamu. Butɔni digi walima a fɔ tuguni.");
     end();
    },
    onText: words => {
     const action = vocalAction(words, Object.keys(actions));
     end();
     if (!action) {
      feedback.textContent = L("Commande non reconnue. Réessaie avec une action de cet écran.", "Kuma ma faamu. A fɔ tuguni.");
      return;
     }
     const spec = actions[action];
     feedback.textContent = spec.label;
     if (!spec.confirm) {
      spec.run();
      return;
     }
     confirm.replaceChildren(btn(L("Confirmer : ", "A tiɲɛ fɔ : ") + spec.label, () => {
      if (turn !== stamp) return;
      confirm.replaceChildren();
      spec.run();
     }, "primary"), btn(L("Annuler", "A dabila"), () => confirm.replaceChildren()));
    }
   });
   void current.start();
  }) ]);
 });
 const cancel = () => {
  ticket++;
  current?.stop();
  current = null;
  stop.hidden = true;
  mic.disabled = false;
 };
 const prev = leaveScreen;
 leaveScreen = () => {
  prev();
  cancel();
  document.removeEventListener("visibilitychange", hidden);
 };
 const hidden = () => {
  if (document.hidden) cancel();
 };
 document.addEventListener("visibilitychange", hidden);
 bar.append(mic, stop, feedback, confirm);
 root.append(bar);
}

function choose() {
 const m = show(L("Quel est votre rôle ?", "I bɛ baara ɲini wa?", "What is your role?"), "");
 document.documentElement.dataset.entry = "welcome";
 m.classList.add("choice", "welcome-only");
 m.querySelector("h1")?.classList.add("kk-visually-hidden");
 const logo = mk("div", null, "welcome-logo");
 const wm = mk("strong", null, "welcome-word");
 wm.append(mk("span", "Kon", "w1"), mk("span", "Kon", "w2"), mk("span", "Kon", "w1"));
 logo.append(wm);
 m.prepend(logo);
 const row = mk("div", null, "role-grid");
 for (const [label, subtitle, id, r] of [ [ "Demandeur", "Je recherche un service ou un prestataire.", "MAHdkCRi_nY", "demandeur" ], [ "Prestataire", "Je propose un service ou une expertise.", "MAHdkDQiPoU", "prestataire" ] ].filter(x => !APP_ROLE || x[3] === APP_ROLE)) {
  const b = btn("", () => r === "prestataire" ? auth(r) : micStep(r), "role-tile");
  b.append(photo(id), mk("strong", L(label, r === "demandeur" ? "Ɲinikɛla" : "Baarakɛla")), mk("span", L(subtitle, r === "demandeur" ? "N bɛ baara ɲini." : "N bɛ baara kɛ.")));
  row.append(b);
 }
 if (window.KK_APP === "client" || window.KK_APP === "prestataire") {
  const cl = window.KK_APP === "client", r = cl ? "demandeur" : "prestataire";
  const box = mk("div", null, "app-intro");
  {
   const h = m.querySelector("h1");
   if (h) h.textContent = cl ? L("Appli demandeur", null, "Requester app") : L("Appli prestataire", null, "Provider app");
  }
  box.append(mk("p", cl ? L("Vous êtes sur l’appli demandeur.", "I bɛ ɲinikɛlaw ka appli kan.", "You are on the requester app.") : L("Vous êtes sur l’appli prestataire.", "I bɛ baarakɛlaw ka appli kan.", "You are on the provider app."), "app-intro-where"));
  if (cl) box.append(mk("h2", L("Quel service recherchez-vous ?", "Baara jumɛn bɛ i mago la ?", "Which service are you looking for?"), "app-intro-ask"));
  box.append(btn(cl ? L("Commencer", "Daminɛ", "Start") : L("Se connecter", "Don", "Sign in"), () => cl ? micStep(r) : auth(r), "primary account-btn app-intro-go"));
  m.append(box);
 } else m.append(row);
 {
  const code = {
   fr: "Fr",
   en: "En",
   bm: "Bm"
  }[pref.lang] || "Fr";
  const ic = btn("", () => openLangPop(), "entry-lang-btn");
  ic.setAttribute("aria-label", L("Changer de langue", "Kan yɛlɛma", "Change language"));
  ic.setAttribute("aria-haspopup", "dialog");
  ic.append(mk("span", code, "entry-lang-code"));
  m.prepend(ic);
 }
}

function openLangPop() {
 document.querySelector(".entry-lang-pop")?.remove();
 const ov = mk("div", null, "entry-lang-pop");
 ov.setAttribute("role", "dialog");
 ov.setAttribute("aria-modal", "true");
 ov.setAttribute("aria-label", L("Langue", "Kan", "Language"));
 const box = mk("div", null, "entry-lang-box");
 const x = btn("✕", () => {
  void window.kkSon?.("close");
  ov.remove();
 }, "entry-lang-x");
 x.setAttribute("aria-label", L("Fermer", "Datugu", "Close"));
 const word = mk("p", "", "entry-lang-word");
 word.setAttribute("role", "status");
 box.append(x, mk("strong", L("Langue", "Kan", "Language"), "entry-lang-title"));
 for (const [code, c, label, hello] of [ [ "fr", "Fr", "Français", "Bienvenue" ], [ "bm", "Bm", "Bamanankan", "Aw bisimila" ], [ "en", "En", "English", "Welcome" ] ]) {
  const b = btn("", () => {
   pref = preferences({
    ...pref,
    lang: code,
    mode: "vocal"
   });
   modeConfigured = true;
   write(key + "-mode-v7", pref);
   write("kk-lang", code);
   document.documentElement.lang = code;
   try {
    refreshPreferences();
   } catch {}
   word.textContent = hello;
   box.querySelectorAll(".entry-lang-c").forEach(x => {
    const k = x.parentElement;
    const on = x.textContent === c;
    k.classList.toggle("primary", on);
    k.setAttribute("aria-pressed", String(on));
   });
   try {
    if (code !== "bm" && window.speechSynthesis && window.SpeechSynthesisUtterance) {
     speechSynthesis.cancel();
     const u = new SpeechSynthesisUtterance(hello);
     u.lang = code === "en" ? "en-US" : "fr-FR";
     speechSynthesis.speak(u);
    }
   } catch {}
   setTimeout(() => {
    ov.remove();
    choose();
   }, 1100);
  }, code === pref.lang ? "primary" : "");
  b.append(mk("b", c, "entry-lang-c"), mk("span", label));
  b.setAttribute("aria-pressed", String(code === pref.lang));
  box.append(b);
 }
 box.append(word);
 ov.append(box);
 ov.addEventListener("click", e => {
  if (e.target === ov) ov.remove();
 });
 document.body.append(ov);
 void window.kkSon?.("open");
}

function micStep(r) {
 return auth(r);
 let st0 = null;
 try {
  st0 = sessionStorage.getItem("kk-mic");
 } catch {}
 if (st0) return auth(r);
 const m = show(L("Autoriser le micro", null, "Allow the microphone"), L("Dans KonKonKon, tu peux chercher juste en parlant : dis par exemple « un plombier » et l’application trouve le métier.", null, "In KonKonKon you can search just by speaking: say for example “a plumber”."));
 document.documentElement.dataset.entry = "welcome";
 m.classList.add("welcome-only");
 const msg = mk("p", null, "auth-msg");
 msg.setAttribute("role", "status");
 const save = v => {
  try {
   sessionStorage.setItem("kk-mic", v);
  } catch {}
 };
 const ok = btn(L("Autoriser le micro", null, "Allow the microphone"), async () => {
  ok.disabled = true;
  msg.textContent = L("Demande d’autorisation…", null, "Asking for permission…");
  let d = null;
  try {
   d = await Promise.race([ window.claude?.use?.("dictation"), new Promise(x => setTimeout(() => x(null), 6e3)) ]);
  } catch {}
  if (!d) {
   save("indispo");
   msg.textContent = L("Le micro n’est pas disponible dans cette vue. Tu pourras écrire le service.", null, "The microphone is not available here. You can type the service.");
   setTimeout(() => auth(r), 1800);
   return;
  }
  try {
   await d.start();
   save("ok");
   void window.kkSon?.("on");
   msg.textContent = L("Micro autorisé.", null, "Microphone allowed.");
   setTimeout(() => {
    d.stop().catch(() => {});
   }, 500);
   setTimeout(() => auth(r), 900);
  } catch (e) {
   save("refuse");
   msg.textContent = L("Micro refusé. Tu pourras écrire le service, et l’autoriser plus tard dans les réglages du navigateur.", null, "Microphone refused. You can type the service.");
   setTimeout(() => auth(r), 2200);
  }
 }, "primary account-btn");
 const later = btn(L("Plus tard", null, "Later"), () => {
  save("plus-tard");
  auth(r);
 }, "secondary auth-switch");
 m.append(ok, msg, later);
}

const AUTHK = "kk-auth-v1";

const APP_ROLE = window.KK_APP === "client" ? "demandeur" : window.KK_APP === "prestataire" ? "prestataire" : null;

const wrongApp = role => APP_ROLE && role && role !== APP_ROLE ? role === "prestataire" ? L("Ce compte est un compte prestataire : ouvre l’appli KonKonKon Prestataire.", null, "This is a provider account: open the KonKonKon Provider app.") : L("Ce compte est un compte demandeur : ouvre l’appli KonKonKon Client.", null, "This is a requester account: open the KonKonKon Client app.") : "";

const saveCompte = c => {
 try {
  sessionStorage.setItem("kk-compte", JSON.stringify({
   id: c.id,
   nom: c.nom_utilisateur,
   role: c.role
  }));
 } catch {}
};

const authDb = () => get(AUTHK, {});

const testUser = n => {
 n = n.toLowerCase();
 let m = /^presta(\d{1,3})$/.exec(n);
 if (m) {
  const i = +m[1];
  return i >= 1 && i <= 300 ? {
   u: "presta" + i,
   r: "prestataire",
   pw: "1234"
  } : null;
 }
 m = /^sidi(\d{1,2})$/.exec(n);
 if (m) {
  const i = +m[1];
  return i >= 1 && i <= 10 ? {
   u: "Sidi" + i,
   r: "demandeur",
   pw: "1234"
  } : null;
 }
 m = /^demandeur(\d{1,2})$/.exec(n);
 if (m) {
  const i = +m[1];
  return i >= 1 && i <= 20 ? {
   u: "demandeur" + i,
   r: "demandeur"
  } : null;
 }
 return null;
};

function seedAuth() {
 const db = authDb();
 let ch = false;
 for (const k of Object.keys(db)) if (db[k] && db[k].test) {
  delete db[k];
  ch = true;
 }
 if (ch) write(AUTHK, db);
}

async function hashPw(u, pw) {
 try {
  const d = await crypto.subtle.digest("SHA-256", (new TextEncoder).encode(u.toLowerCase() + "|" + pw));
  return [ ...new Uint8Array(d) ].map(x => x.toString(16).padStart(2, "0")).join("");
 } catch {
  return "x" + pw.length;
 }
}

void seedAuth();

function enterAs(pseudo, r, isNew) {
 try {
  sessionStorage.removeItem("kk-essais-connexion");
 } catch {}
 void window.kkSon?.(isNew ? "signup" : "login");
 directDemo = false;
 role = r;
 const acc = !isNew && r === "prestataire" ? {
  ...previewAccount("prestataire"),
  pseudo: pseudo
 } : account(pseudo, r);
 store(acc);
 r === "prestataire" && isNew ? migration() : dashboard();
}

function googleBtn(r, msg) {
 const g = btn("", () => {
  msg.textContent = L("Simulation : la vraie connexion Google sera branchée dans l’application. Ici, un compte Google fictif est utilisé.", null, "Simulation: real Google sign-in will be added in the app. A made-up Google account is used here.");
  msg.classList.add("sim-note");
  setTimeout(() => enterAs("google-demo", r, !authDb()["google-demo"]), 1400);
 }, "google-btn");
 const gi = mk("span", "G", "g-mark");
 g.append(gi, mk("span", L("Continuer avec Google", null, "Continue with Google")), mk("small", L("(simulé)", null, "(simulated)")));
 return g;
}

function authFields(f) {
 const l1 = mk("label", L("Nom d’utilisateur (pseudo)", null, "Username (nickname)"));
 const u = mk("input");
 u.required = true;
 u.autocomplete = "username";
 u.pattern = "[a-zA-Z0-9_.-]{3,24}";
 u.placeholder = "awa-demo";
 l1.append(u);
 const l2 = mk("label", L("Mot de passe", null, "Password"));
 const pw = mk("input");
 pw.type = "password";
 pw.required = true;
 pw.autocomplete = "current-password";
 const pwrow = mk("span", null, "pw-row");
 const eye = mk("button", null, "pw-eye");
 eye.type = "button";
 const eyeSet = on => {
  pw.type = on ? "text" : "password";
  eye.setAttribute("aria-pressed", String(on));
  eye.setAttribute("aria-label", on ? L("Cacher le mot de passe", null, "Hide password") : L("Voir le mot de passe", null, "Show password"));
  eye.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>' + (on ? "" : '<path d="M4 4l16 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>') + "</svg>";
 };
 eyeSet(false);
 eye.onclick = () => eyeSet(pw.type === "password");
 pwrow.append(pw, eye);
 l2.append(pwrow);
 f.append(l1, l2);
 return [ u, pw ];
}

function auth(r, mode = "login", flash = "", keep = "") {
 const signup = mode === "signup", who = r === "prestataire" ? L("Prestataire", null, "Provider") : L("Demandeur", null, "Requester");
 const m = show(signup ? L("Créer un compte", null, "Create an account") + " · " + who : L("Se connecter", null, "Sign in") + " · " + who, L("Aperçu : comptes de test gardés seulement sur ce téléphone.", null, "Preview: test accounts are kept on this phone only."));
 document.documentElement.dataset.entry = "welcome";
 m.classList.add("welcome-only");
 const msg = mk("p", null, "auth-msg");
 msg.setAttribute("role", "status");
 const f = mk("form", null, "stack auth-big");
 const [u, pw] = authFields(f);
 if (keep) u.value = keep;
 const ESS = "kk-essais-connexion", essais = () => +(sessionStorage.getItem(ESS) || 0);
 const doute = signup || essais() >= 2;
 let invite = null;
 try {
  invite = JSON.parse(sessionStorage.getItem("kk-invite") || "null");
 } catch {}
 if (signup && invite) m.insertBefore(mk("p", invite.parrainage ? L("Un ami t’invite sur KonKonKon : crée ton compte.", null, "A friend invited you to KonKonKon: create your account.") : L("Invitation reçue pour le service : ", null, "Invitation for the service: ") + invite.service, "auth-hint"), f);
 if (signup) pw.minLength = 6;
 let pw2 = null;
 if (signup) {
  pw.autocomplete = "new-password";
  const l3 = mk("label", L("Confirmer le mot de passe", null, "Confirm password"));
  pw2 = mk("input");
  pw2.type = "password";
  pw2.required = true;
  pw2.autocomplete = "new-password";
  l3.append(pw2);
  f.append(l3);
 }
 const x1 = 2 + Math.floor(Math.random() * 8), x2 = 1 + Math.floor(Math.random() * 9);
 const cap = mk("fieldset", null, "captcha");
 cap.append(mk("legend", L("Vérification anti-robot (maquette)", null, "Anti-robot check (mockup)")));
 const l4 = mk("label", L("Combien font ", null, "What is ") + x1 + " + " + x2 + " ?");
 const ci = mk("input");
 ci.required = true;
 ci.inputMode = "numeric";
 ci.autocomplete = "off";
 l4.append(ci);
 const nb = mk("label", null, "captcha-box");
 const cb = mk("input");
 cb.type = "checkbox";
 cb.required = true;
 nb.append(cb, mk("span", L("Je ne suis pas un robot", null, "I am not a robot")));
 cap.append(l4, nb);
 if (doute) f.append(cap); else {
  ci.required = false;
  cb.required = false;
 }
 const sb = mk("button", signup ? L("Créer mon compte", null, "Create my account") : L("Se connecter", null, "Sign in"), "primary");
 sb.type = "submit";
 f.append(sb, msg);
 if (flash) msg.textContent = flash;
 f.onsubmit = async e => {
  e.preventDefault();
  const name = u.value.trim(), db = authDb(), k = name.toLowerCase();
  if (!signup) try {
   sessionStorage.setItem(ESS, String(essais() + 1));
  } catch {}
  if (doute && (+ci.value.trim() !== x1 + x2 || !cb.checked)) {
   void window.kkSon?.("err");
   msg.textContent = L("Vérification anti-robot incorrecte. Réessaie.", null, "Anti-robot check failed. Try again.");
   return auth(r, mode, msg.textContent, name);
  }
  const kdb = window.kkDb;
  let offline = false;
  if (kdb) {
   sb.disabled = true;
   msg.textContent = L("Connexion à la base…", null, "Contacting the database…");
   try {
    if (signup) {
     if (pw.value !== pw2.value) {
      sb.disabled = false;
      msg.textContent = L("Les deux mots de passe ne sont pas pareils.", null, "The two passwords do not match.");
      return;
     }
     const rows = await kdb.signup(name, pw.value, r);
     if (rows[0]) {
      saveCompte(rows[0]);
      if (invite && invite.parrainage && /^[0-9a-f]{6,32}$/.test(invite.code || "")) try {
       await kdb.sql("select public.enregistrer_parrainage('" + invite.code + "')");
      } catch {}
      guard(() => enterAs(rows[0].nom_utilisateur, rows[0].role, true));
      return;
     }
    } else {
     const rows = await kdb.login(name, pw.value);
     if (rows[0] && wrongApp(rows[0].role)) {
      try {
       await (kdb.logout?.());
      } catch {}
      try {
       await (window.kkDb?.logout?.());
      } catch {}
      sb.disabled = false;
      void window.kkSon?.("err");
      msg.textContent = wrongApp(rows[0].role);
      return;
     }
     if (rows[0]) {
      saveCompte(rows[0]);
      guard(() => enterAs(rows[0].nom_utilisateur, rows[0].role, false));
      return;
     }
     sb.disabled = false;
     void window.kkSon?.("err");
     msg.textContent = L("Nom d’utilisateur ou mot de passe incorrect.", null, "Wrong username or password.");
     return;
    }
   } catch (x) {
    sb.disabled = false;
    if (!x.offline) {
     void window.kkSon?.("err");
     msg.textContent = signup ? L("Inscription refusée : ce nom est peut-être déjà pris, ou trop court (3 lettres, mot de passe 4 au moins).", null, "Sign-up refused: name taken or too short.") : L("La base a refusé la demande. Réessaie.", null, "The database refused. Try again.");
     return;
    }
    offline = true;
   }
   sb.disabled = false;
  }
  if (offline) info(L("Base Supabase injoignable ici : compte de test local utilisé.", null, "Supabase unreachable here: local test account used."));
  if (signup) {
   if (db[k] || testUser(name)) {
    msg.textContent = L("Ce nom d’utilisateur existe déjà. Connecte-toi.", null, "This username already exists. Sign in.");
    return;
   }
   if (pw.value !== pw2.value) {
    msg.textContent = L("Les deux mots de passe ne sont pas pareils.", null, "The two passwords do not match.");
    return;
   }
   db[k] = {
    u: name,
    h: await hashPw(name, pw.value),
    r: r
   };
   write(AUTHK, db);
   guard(() => enterAs(name, r, true));
   return;
  }
  const tu = testUser(name);
  if (!db[k] && tu && wrongApp(tu.r)) {
   void window.kkSon?.("err");
   msg.textContent = wrongApp(tu.r);
   return;
  }
  if (!db[k] && tu) {
   if (pw.value === (tu.pw || tu.u)) {
    guard(() => enterAs(tu.u, tu.r, false));
    return;
   }
   void window.kkSon?.("err");
   msg.textContent = L("Mot de passe incorrect.", null, "Wrong password.");
   return;
  }
  if (!db[k]) {
   void window.kkSon?.("err");
   msg.textContent = L("Aucun compte avec ce nom d’utilisateur. Crée un compte.", null, "No account with this username. Create one.");
   return;
  }
  if (db[k].h !== await hashPw(name, pw.value)) {
   void window.kkSon?.("err");
   msg.textContent = L("Mot de passe incorrect.", null, "Wrong password.");
   return;
  }
  guard(() => enterAs(db[k].u, db[k].r || r, false));
 };
 if (signup) {
  const lq = mk("label", L("Ton quartier", null, "Your neighbourhood"));
  const qi = mk("input");
  qi.required = true;
  qi.autocomplete = "address-level3";
  qi.placeholder = "Faladié";
  qi.maxLength = 40;
  lq.append(qi);
  f.insertBefore(lq, cap);
  const l1 = u.closest("label"), l2 = pw.closest("label"), l3 = pw2.closest("label");
  const steps = [ [ l1 ], [ l2, l3 ], [ lq, cap ] ];
  const Q = [ L("Quel pseudo veux-tu ?", null, "Which username do you want?"), L("Choisis un mot de passe (6 signes au moins).", null, "Choose a password (6 characters or more)."), L("Dans quel quartier habites-tu ?", null, "Which neighbourhood do you live in?") ];
  const lab = mk("p", null, "su-step");
  const bar = mk("div", null, "su-bar");
  const fill = mk("i");
  bar.append(fill);
  f.prepend(lab, bar);
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = mk("button", null, "su-mic");
  mic.type = "button";
  mic.append(photo("mode-vocal-bogolan.svg"), mk("span", L("Maintiens pour répondre", null, "Hold to answer")));
  const said = mk("p", null, "su-said");
  said.setAttribute("role", "status");
  const nav = mk("div", null, "su-nav");
  const prev = mk("button", L("Retour", null, "Back"), "secondary");
  prev.type = "button";
  const next = mk("button", L("Suivant", null, "Next"), "primary");
  next.type = "button";
  nav.append(prev, next);
  f.insertBefore(mic, sb);
  f.insertBefore(said, sb);
  f.insertBefore(nav, sb);
  let step = 0, dic = null;
  const paint = () => {
   steps.forEach((g, i) => g.forEach(x => {
    x.hidden = i !== step;
   }));
   lab.textContent = L("Étape ", null, "Step ") + (step + 1) + L(" sur 3 · ", null, " of 3 · ") + Q[step];
   fill.style.width = (step + 1) / 3 * 100 + "%";
   prev.hidden = step === 0;
   next.hidden = step === 2;
   sb.hidden = step !== 2;
   said.textContent = "";
   msg.textContent = "";
  };
  const ok = () => {
   if (step === 0 && !/^[a-zA-Z0-9_.-]{3,24}$/.test(u.value.trim())) {
    msg.textContent = L("Le pseudo doit avoir 3 à 24 lettres ou chiffres, sans espace.", null, "Username: 3 to 24 letters or digits, no spaces.");
    return false;
   }
   if (step === 1 && pw.value.length < 6) {
    msg.textContent = L("Le mot de passe doit avoir 6 signes au moins.", null, "Password must have 6 characters or more.");
    return false;
   }
   if (step === 1 && pw.value !== pw2.value) {
    msg.textContent = L("Les deux mots de passe ne sont pas pareils.", null, "The two passwords do not match.");
    return false;
   }
   return true;
  };
  next.onclick = () => {
   if (ok()) {
    step++;
    paint();
    try {
     steps[step][0].querySelector("input")?.focus();
    } catch {}
   }
  };
  prev.onclick = () => {
   if (step > 0) {
    step--;
    paint();
   }
  };
  const clean = t => step === 0 ? t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "").replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 24) : step === 1 ? t.replace(/\s+/g, "") : t.trim().slice(0, 40);
  const start = e => {
   e?.preventDefault?.();
   if (!R) {
    said.textContent = L("La dictée n’est pas disponible sur ce téléphone : écris la réponse.", null, "Dictation is not available on this phone: type the answer.");
    return;
   }
   if (dic) return;
   dic = makeBrowserDictation(R, {
    language: pref.lang === "en" ? "en-US" : "fr-FR",
    onStart: () => {
     mic.classList.add("on");
     said.textContent = L("Je t’écoute…", null, "I’m listening…");
    },
    onText: t => {
     mic.classList.remove("on");
     dic = null;
     const v = clean(t);
     (step === 0 ? [ u ] : step === 1 ? [ pw, pw2 ] : [ qi ]).forEach(x => x.value = v);
     said.textContent = step === 1 ? L("Mot de passe dicté, caché. Touche l’œil pour le vérifier.", null, "Password dictated, hidden. Tap the eye to check it.") : L("Compris : ", null, "Got it: ") + v;
    },
    onError: () => {
     mic.classList.remove("on");
     dic = null;
     said.textContent = L("Je n’ai pas entendu. Réessaie ou écris la réponse.", null, "I didn’t hear you. Try again or type the answer.");
    }
   });
   dic.start();
  };
  const stop = () => {
   dic?.stop();
  };
  mic.addEventListener("pointerdown", start);
  [ "pointerup", "pointerleave", "pointercancel" ].forEach(k => mic.addEventListener(k, stop));
  mic.addEventListener("keydown", e => {
   if ((e.key === " " || e.key === "Enter") && !e.repeat) start(e);
  });
  mic.addEventListener("keyup", e => {
   if (e.key === " " || e.key === "Enter") stop();
  });
  const go0 = f.onsubmit;
  f.onsubmit = e => {
   if (step < 2) {
    e.preventDefault();
    next.click();
    return;
   }
   try {
    localStorage.setItem("kk-quartier", qi.value.trim());
   } catch {}
   return go0(e);
  };
  paint();
 }
 {
  const go = f.onsubmit;
  f.onsubmit = async e => {
   await go(e);
   if (!signup && !doute && f.isConnected && essais() >= 2) auth(r, mode, (msg.textContent ? msg.textContent + " " : "") + L("Par sécurité, une petite vérification anti-robot est ajoutée.", null, "For safety, a small anti-robot check is added."), u.value.trim());
  };
 }
 if (!signup) f.append(mk("p", L("Comptes de test, mot de passe 1234 : demandeurs Sidi1 à Sidi10, prestataires presta1 à presta300.", null, "Test accounts, password 1234: requesters Sidi1–Sidi10, providers presta1–presta300."), "auth-hint"));
 m.append(f, btn(signup ? L("J’ai déjà un compte : se connecter", null, "I have an account: sign in") : L("Créer un compte", null, "Create an account"), () => auth(r, signup ? "login" : "signup"), "secondary auth-switch"), btn(L("Retour", null, "Back"), () => choose(), "auth-back"));
}

function setup(r) {
 role = r;
 const m = show(r === "prestataire" ? L("Créer un compte test · Prestataire", "Baarakɛla ka kɔrɔbɔli tɔgɔ sɛbɛn") : L("Créer un compte test · Demandeur", "Ɲinikɛla ka kɔrɔbɔli tɔgɔ sɛbɛn"), L("Utilise un pseudo inventé. Le prototype n’enregistre ni mot de passe ni document.", "Nin ye kɔrɔbɔli ye. I ka tɔgɔ dɔ sɛbɛn."));
 const f = mk("form", null, "stack"), label = mk("label", L("Pseudo fictif", "Kɔrɔbɔli tɔgɔ"));
 const input = mk("input");
 input.required = true;
 input.pattern = "[a-zA-Z0-9_.-]{3,24}";
 input.placeholder = "awa-demo";
 label.append(input);
 let b = mk("button", L("Continuer", "Taa ɲɛ"), "primary");
 b.type = "submit";
 f.append(label, b);
 f.onsubmit = e => {
  e.preventDefault();
  guard(() => {
   if (a) throw Error("Un compte de test est déjà actif.");
   store(account(input.value, role));
   role === "prestataire" ? migration() : dashboard();
  });
 };
 m.append(f, btn("Retour", guestScenario ? dashboard : choose));
 if (simple) {
  if (pref.lang === "bm") m.append(btn("Lamɛn", () => speak("register"))); else mountRouteGuide(m, "registration");
  m.append(btn(L("Créer le compte de test sans saisir de texte", "Kɔrɔbɔli tɔgɔ ta"), () => {
   input.value = "koroboli-demo";
   f.requestSubmit();
  }));
 }
 if (guestScenario) m.append(btn("Utiliser le pseudo fictif visiteur-bamako", () => {
  input.value = "visiteur-bamako";
  input.focus();
 }));
}

function jobDictation(root, onResult) {
 const mic = iconButton(L("Dicter mon métier", "N ka baara tɔgɔ fɔ"), "MAHdoQt-Xl4", null, "voice-trigger");
 mic.dataset.silence = "";
 let active = null, token = turn;
 const status = mk("p", null, "voice-indicator");
 status.setAttribute("role", "status");
 const finish = btn(L("Terminer la dictée", "Kuma dabila"), () => active?.finish());
 finish.hidden = true;
 function reset() {
  mic.disabled = false;
  finish.hidden = true;
  active = null;
 }
 bindMicroGesture(mic, () => {
  if (active) return;
  popup(L("Micro · métier", "Mikoro · baara"), [ mk("p", L(pref.lang !== "bm" ? "La voix peut être traitée par le service du navigateur." : "Le bambara est reconnu dans cet appareil.", "I ka kan tɛ bɔ nin masin in kɔnɔ.")), btn(L("Autoriser et dicter", "Sɔn ka kuma"), () => {
   panel.close();
   mic.disabled = true;
   finish.hidden = false;
   active = captureCommand({
    lang: pref.lang,
    living: () => token === turn,
    onCue: async () => {
     await speak("professionAsk");
     status.textContent = L("Dis ton métier", "I ka baara tɔgɔ fɔ");
    },
    onText: words => {
     reset();
     const r = spokenSearch(words, {
      infer: false
     });
     const name = r.kind === "one" && r.id === "autre" ? r.custom : spokenProfession(words);
     if (!name && r.kind !== "one") {
      status.textContent = L("Métier non identifié. Réessaie ou saisis-le.", "Baara tɔgɔ ma faamu.");
      return;
     }
     onResult(r, name);
     status.textContent = L("Métier proposé. Vérifie-le avant de continuer.", "I ka baara tɔgɔ lajɛ.");
    },
    onError: () => {
     reset();
     status.textContent = L("Impossible de dicter ici. Saisis ton métier.", "Baara tɔgɔ sɛbɛn.");
    }
   });
   void active.start();
  }) ]);
 });
 const before = leaveScreen;
 leaveScreen = () => {
  before();
  active?.stop();
 };
 root.append(mic, finish, status);
}

function migration() {
 const m = show("Passer à Prestataire", "Démonstration du dossier : ne joins aucune vraie pièce. Tu restes Demandeur tant que le dossier n’est pas approuvé.");
 const f = mk("form", null, "stack"), type = mk("select");
 type.append(new Option("Particulier / artisan individuel", "individu"), new Option("Entreprise · KYB requis", "entreprise"));
 type.name = "type";
 const field = (label, n) => {
  const e = mk("label", label), i = mk("input");
  i.name = n;
  i.required = true;
  e.append(i);
  return e;
 };
 const cb = (label, n) => {
  const e = mk("label", null, "check"), i = mk("input");
  i.type = "checkbox";
  i.name = n;
  e.append(i, document.createTextNode(label));
  return e;
 };
 const kyc = cb("Simuler un justificatif KYC complet", "kyc"), kyb = cb("Simuler les justificatifs KYB requis", "kyb");
 kyb.hidden = true;
 type.onchange = () => {
  kyb.hidden = type.value !== "entreprise";
  if (kyb.hidden) f.elements.kyb.checked = false;
 };
 const lt = mk("label", "Type de prestataire");
 lt.append(type);
 const c = mk("select");
 c.name = "category";
 c.required = true;
 c.append(new Option("Choisir dans la liste", ""));
 for (const [id, entry] of Object.entries(CATEGORIES)) c.append(new Option(entry.name, id));
 const lc = mk("label", L("Métier ou catégorie", "Baara sugu"));
 lc.append(c);
 const find = mk("label", L("Rechercher ou saisir ton métier", "I ka baara tɔgɔ sɛbɛn"));
 const findField = mk("input");
 findField.maxLength = 70;
 findField.placeholder = L("Ex. couturière, photographe", "Misali : couturière");
 find.append(findField);
 const options = mk("datalist");
 options.id = "kk-jobs-catalog";
 findField.setAttribute("list", options.id);
 for (const def of Object.values(CATEGORIES)) if (def.name !== "Autre") options.append(new Option(def.name, def.name));
 const sub = mk("select");
 sub.name = "subcategory";
 const ls = mk("label", "Sous-catégorie (facultative)");
 ls.append(sub);
 const custom = field("Préciser le métier", "custom");
 const ct = custom.querySelector("input");
 ct.maxLength = 70;
 const update = () => {
  const items = CATEGORIES[c.value]?.subs || [];
  sub.replaceChildren(new Option("Sans sous-catégorie", ""), ...items.map(x => new Option(x, x)));
  sub.disabled = ls.hidden = !items.length;
  const other = c.value === "autre";
  custom.hidden = ct.disabled = !other;
  ct.required = other;
  if (!other) ct.value = "";
 };
 c.onchange = update;
 update();
 const resolveJob = (value, result) => {
  const v = String(value || "").trim();
  if (!v && result?.kind !== "one") return;
  const hit = result?.kind === "one" && Object.hasOwn(CATEGORIES, result.id) ? result.id : Object.keys(CATEGORIES).find(id => CATEGORIES[id].name.toLocaleLowerCase() === v.toLocaleLowerCase()) || "autre";
  c.value = hit;
  update();
  if (hit === "autre") ct.value = result?.custom || v;
  findField.value = hit === "autre" ? ct.value : CATEGORIES[hit].name;
 };
 findField.addEventListener("change", () => resolveJob(findField.value));
 findField.addEventListener("input", () => {
  if (!findField.value) {
   c.value = "";
   update();
  }
 });
 findField.addEventListener("keydown", e => {
  if (e.key === "Enter") {
   e.preventDefault();
   resolveJob(findField.value);
  }
 });
 const voiceEntry = mk("div", null, "handsfree");
 jobDictation(voiceEntry, (r, name) => resolveJob(name, r));
 const send = mk("button", "Soumettre le dossier de test", "primary");
 send.type = "submit";
 f.append(lt, find, options, voiceEntry, lc, ls, custom, field("Zone de service", "zone"), kyc, kyb);
 const demo = btn("Remplir avec des données fictives", () => {
  type.value = "individu";
  type.onchange();
  c.value = "plomberie";
  findField.value = CATEGORIES.plomberie.name;
  update();
  f.elements.zone.value = "Bamako (démo)";
  f.elements.kyc.checked = true;
 });
 f.append(demo, send);
 f.onsubmit = e => {
  e.preventDefault();
  guard(() => {
   const d = new FormData(f);
   store(requestProvider(a, {
    type: d.get("type"),
    category: d.get("category"),
    subcategory: d.get("subcategory") || "",
    custom: d.get("custom") || "",
    zone: d.get("zone"),
    kyc: d.has("kyc"),
    kyb: d.has("kyb")
   }));
   info("Dossier de test en attente. Le rôle actif reste Demandeur.");
   dashboard();
  });
 };
 m.append(f, btn("Retour à mon espace", dashboard));
 mountRouteGuide(m, "migration");
}

const services = [ [ "Plomberie", "lot-66-1-plomberie" ], [ "Électricité", "lot-66-2-electricite" ], [ "Livraison et envoi de colis", "lot-55-1-livreur" ], [ "Maçonnerie", "lot-68-1-maconnerie" ], [ "Informatique", "lot-72-1-informatique" ], [ "Transport", "lot-50-1-transport" ], [ "Mécanique", "lot-67-1-mecanique-auto" ], [ "Menuiserie", "lot-67-2-menuiserie" ] ];

function providerDashboard(m) {
 m.classList.add("provider-screen");
 m.querySelector("h1").textContent = L("Espace Prestataire", "Baarakɛla ka yɔrɔ");
 m.querySelector("h1+p").textContent = L("Tes demandes, tes notifications et ta disponibilité.", "I ka ɲininiw, i ka kibaruya ni waati.");
 {
  const rb = btn(L("Mes rencontres (carte et messages)", null, "My meetings (map and messages)"), () => {
   location.href = "../prestataire/prestataire/espace.html#rencontres";
  }, "primary account-btn");
  m.querySelector("h1+p").after(rb);
 }
 const slot = mk("div", null, "provider-alert-slot");
 const links = mk("nav", null, "provider-nav");
 links.setAttribute("aria-label", L("Menu Prestataire", "Baarakɛla ka kɛcogo"));
 const sections = [ [ "accueil", L("Accueil", "Daminɛ") ], [ "demandes", L("Demandes", "Ɲininiw") ], [ "notifications", L("Notifications", "Kibaruya") ] ];
 const entries = exchange.notices();
 const unseen = entries.filter(x => x.unread).length;
 for (const [id, label] of sections) {
  if (realDirectory && id === "notifications") continue;
  const button = btn(label + (id === "notifications" && unseen ? " · " + unseen : ""), () => id === "notifications" ? showMenuNotifications() : showProvider(id));
  button.setAttribute("aria-current", providerSection === id ? "page" : "false");
  links.append(button);
 }
 m.append(slot, links);
 if (realDirectory) providerPresence();
 mountRouteGuide(m, providerSection === "accueil" ? realDirectory ? "provider" : "providerDemo" : providerSection === "demandes" ? "inbox" : "testNotifications");
 const isUp = get(key + "-available", false);
 if (providerSection === "accueil") {
  const card = mk("section", null, "provider-availability");
  card.append(mk("h2", L("Ma disponibilité", "N ka waati")), mk("p", isUp ? L("Disponible pour les demandes", "N bɛ se ka baara kɛ") : L("Indisponible pour le moment", "N tɛ se ka baara kɛ sisan"), isUp ? "available-on" : "available-off"), btn(isUp ? L("Me rendre indisponible", "N tɛ se ka baara kɛ") : L("Me rendre disponible", "N bɛ se ka baara kɛ"), () => {
   write(key + "-available", !isUp);
   showProvider();
  }));
  const next = mk("section", null, "provider-summary");
  next.append(mk("h2", L("Demandes en attente", "Ɲininiw makɔnɔ")), mk("p", String(entries.filter(x => x.pending).length), "provider-number"), btn(L("Ouvrir mes demandes", "N ka ɲininiw lajɛ"), () => showProvider("demandes"), "primary"));
  if (realDirectory) {
   mountDirectoryPublisher(m);
   next.replaceChildren();
   mountDemandList(next, "prestataire");
   next.classList.add("provider-demand-preview");
   m.append(next);
  } else m.append(card, next);
 } else if (providerSection === "demandes") {
  if (realDirectory) mountDemandList(m, "prestataire"); else exchange.inbox(m);
 } else {
  const section = mk("section", null, "provider-notifications");
  section.append(mk("h2", L("Mes notifications", "N ka kibaruya")));
  if (!entries.length) section.append(mk("p", L("Aucune notification pour le moment.", "Kibaruya si tɛ yen.")));
  for (const n of entries) {
   const item = mk("div", null, "provider-notification" + (n.unread ? " new" : ""));
   item.append(photo("lot-02-2-notifications.svg"), mk("p", n.text));
   if (n.pending) item.append(btn(L("Ouvrir la demande", "Ɲinini lajɛ"), () => showProvider("demandes")));
   section.append(item);
  }
  m.append(section);
  exchange.markRead();
 }
 if (simple && pref.lang === "bm") m.append(btn("Lamɛn", () => speak("inboxGuide")));
 guideBambara(providerSection === "notifications" ? "uiAlerts" : providerSection === "demandes" ? "inboxGuide" : "provider");
 const tests = mk("details");
 tests.append(mk("summary", "Outils de recette · Prestataire"), btn("Simuler une nouvelle invitation", () => {
  exchange.seedNotice();
  showProvider("accueil");
 }));
 if (!realDirectory || recipeTools) m.append(tests);
 providerBadge();
 if (providerSection !== "notifications") exchange.playPending();
 const refresh = event => {
  if (event.key === "kk-v3-invitations-v1" && a?.active === "prestataire") {
   providerBadge();
   exchange.playPending();
  }
 };
 addEventListener("storage", refresh);
 const prior = leaveScreen;
 leaveScreen = () => {
  prior();
  removeEventListener("storage", refresh);
 };
 voiceShortcuts(m, {
  accueil: {
   label: L("Accueil", "Daminɛ"),
   run: () => showProvider()
  },
  notifications: {
   label: L("Mes notifications", "Kibaruya"),
   run: () => showProvider("notifications")
  },
  demandes: {
   label: L("Mes demandes", "Ɲininiw"),
   run: () => showProvider("demandes")
  },
  disponible: {
   label: L("Me rendre disponible", "N bɛ se ka baara kɛ"),
   confirm: true,
   run: () => {
    write(key + "-available", true);
    showProvider();
   }
  },
  indisponible: {
   label: L("Me rendre indisponible", "N tɛ se ka baara kɛ"),
   confirm: true,
   run: () => {
    write(key + "-available", false);
    showProvider();
   }
  }
 }, "inboxGuide");
 mountAssistantHero(m, () => m.querySelector(".handsfree .voice-trigger")?.click());
}

function mountDirectoryPublisher(m) {
 const section = mk("section", null, "provider-availability"), title = mk("h2", "Visibilité sur le radar privé");
 const help = mk("p", "Faites apparaître votre activité pendant 20 minutes dans cet aperçu privé. Les autres testeurs voient votre alias, votre métier, votre présentation et une zone approximative. N’y mettez pas de numéro, d’adresse ni de lien.");
 const alias = mk("input");
 alias.placeholder = "Alias public dans l’aperçu";
 alias.setAttribute("aria-label", alias.placeholder);
 alias.maxLength = 30;
 const job = mk("select");
 job.setAttribute("aria-label", "Métier partagé");
 for (const [id, label] of Object.entries(DIRECTORY_TRADES)) {
  const option = mk("option", L(label, bam[id], serviceEnglish[id]));
  option.value = id;
  job.append(option);
 }
 job.value = a?.dossier?.category && a.dossier.category !== "autre" ? a.dossier.category : "plomberie";
 const fields = mk("div", null, "profile-editor");
 const bio = mk("textarea");
 bio.id = "directory-presentation";
 bio.maxLength = 700;
 bio.rows = 3;
 const jobs = mk("textarea");
 jobs.id = "directory-services";
 jobs.maxLength = 540;
 jobs.rows = 4;
 const bioLabel = mk("label", L("Présentation", null, "About you"));
 bioLabel.htmlFor = bio.id;
 const jobsLabel = mk("label", L("Services proposés (un par ligne)", null, "Services offered (one per line)"));
 jobsLabel.htmlFor = jobs.id;
 const examples = () => {
  const example = EXAMPLE_SERVICES[job.value] ?? [];
  bio.placeholder = L("Décrivez votre activité en quelques phrases.", null, "Describe your work in a few sentences.");
  jobs.placeholder = example.join("\n");
 };
 job.addEventListener("change", examples);
 examples();
 fields.append(bioLabel, bio, jobsLabel, jobs);
 function content() {
  const summary = bio.value.trim(), services = jobs.value.split(/\r?\n|,|;/).map(line => line.trim()).filter(Boolean);
  if (summary.length < 10) {
   state.textContent = "Décrivez votre activité en au moins 10 caractères.";
   bio.focus();
   return null;
  }
  if (!services.length || services.length > 8 || services.some(x => x.length < 2 || x.length > 65)) {
   state.textContent = "Indiquez de 1 à 8 services, de 2 à 65 caractères chacun.";
   jobs.focus();
   return null;
  }
  return {
   summary: summary,
   services: services
  };
 }
 const state = mk("p", "Vérification de la visibilité…");
 state.setAttribute("role", "status");
 const stamp = turn, active = () => stamp === turn;
 const share = btn("Autoriser le GPS et apparaître", () => {
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .’'-]{1,29}$/u.test(alias.value.trim())) {
   state.textContent = "Saisissez un alias de 2 à 30 caractères, sans numéro.";
   alias.focus();
   return;
  }
  const entered = content();
  if (!entered) return;
  if (!navigator.geolocation) {
   state.textContent = "GPS indisponible sur cet appareil.";
   return;
  }
  share.disabled = off.disabled = true;
  state.textContent = "Autorisez la position si votre navigateur vous le demande.";
  navigator.geolocation.getCurrentPosition(async fix => {
   if (!active()) return;
   try {
    await directory("publish", {
     alias: alias.value.trim(),
     category: job.value,
     share: true,
     ...entered,
     lat: Math.round(fix.coords.latitude * 200) / 200,
     lon: Math.round(fix.coords.longitude * 200) / 200
    });
    if (active()) state.textContent = "Votre activité est visible pendant 20 minutes.";
   } catch (e) {
    if (active()) state.textContent = e.message;
   } finally {
    if (active()) share.disabled = off.disabled = false;
   }
  }, () => {
   if (active()) {
    share.disabled = off.disabled = false;
    state.textContent = "Position indisponible ou refusée. Votre réglage de visibilité n’a pas changé.";
   }
  }, {
   timeout: 1e4,
   maximumAge: 0
  });
 }, "primary");
 const off = btn("Retirer ma visibilité", async () => {
  share.disabled = off.disabled = true;
  try {
   await directory("stop");
   if (active()) state.textContent = "Votre activité ne figure plus dans le radar.";
  } catch (e) {
   if (active()) state.textContent = e.message;
  } finally {
   if (active()) share.disabled = off.disabled = false;
  }
 });
 const save = btn("Enregistrer ma présentation", async () => {
  const entered = content();
  if (!entered) return;
  save.disabled = true;
  try {
   await directory("save_profile", entered);
   if (active()) state.textContent = "Présentation et services enregistrés.";
  } catch (e) {
   if (active()) state.textContent = e.message;
  } finally {
   if (active()) save.disabled = false;
  }
 });
 section.append(title, help, alias, job, fields, save, share, off, state);
 m.append(section);
 mountRouteGuide(section, "profileEdit", {
  auto: false
 });
 share.disabled = off.disabled = true;
 void directory("status").then(data => {
  if (active()) {
   state.textContent = data.active ? "Votre activité est actuellement visible." : "Votre activité n’est pas visible.";
   if (data.profile) {
    if (!bio.value) bio.value = data.profile.summary;
    if (!jobs.value) jobs.value = data.profile.services.join("\n");
   }
  }
 }).catch(e => {
  if (active()) state.textContent = e.message;
 }).finally(() => {
  if (active()) share.disabled = off.disabled = false;
 });
}

function dashboard(profileReturn) {
 if (!a && !guestScenario) return start();
 const guest = !a, demandeur = guest || a.active === "demandeur", m = show(demandeur ? "Radar · Demandeur" : "Demandes reçues · Prestataire", guest ? "Visiteur · aucun compte KonKonKon actif" : a.pseudo + " · un seul rôle actif");
 if (!demandeur) {
  {
   let skip = false;
   try {
    skip = sessionStorage.getItem("kk-skip-radar") === "1";
    sessionStorage.removeItem("kk-skip-radar");
   } catch {}
   if (!skip && !guest) {
    location.href = window.KK_APP === "prestataire" ? "./prestataire/espace.html#rencontres" : "../prestataire/prestataire/espace.html#rencontres";
    return;
   }
  }
  return providerDashboard(m);
 }
 {
  let skip = false;
  try {
   skip = sessionStorage.getItem("kk-skip-radar") === "1";
   sessionStorage.removeItem("kk-skip-radar");
  } catch {}
  if (!skip) {
   location.href = window.KK_APP === "client" ? "./client/radar.html" : "./radar.html";
   return;
  }
 }
 if (realDirectory && demandLinkPending && !guest) {
  demandLinkPending = false;
  const stamp = turn;
  queueMicrotask(() => {
   if (turn === stamp) showRealDemands();
  });
 }
 providerBadge();
 if (simple && !guest) {
  m.classList.add("voice-radar");
 }
 const bar = mk("div", null, "row role-actions");
 if (!guest && demandeur && !a.verifiedProvider && a.dossier?.status !== "en_attente") bar.append(btn("Demander le passage à Prestataire", migration));
 if (a?.dossier?.status === "en_attente") {
  const d = mk("details");
  d.append(mk("summary", "Dossier en attente · commandes de recette"), mk("p", "Ces commandes simulent une décision séparée. Aucun dossier réel n’est approuvé."));
  d.append(btn("Simuler une approbation", () => guard(() => {
   store(reviewDemo(a, true));
   info("Approbation fictive enregistrée. Tu peux maintenant changer de rôle.");
   dashboard();
  })), btn("Simuler une demande de correction", () => guard(() => {
   store(reviewDemo(a, false));
   info("Dossier à corriger. Aucun changement de rôle.");
   dashboard();
  })));
  if (!simple || recipeTools) m.append(d);
 }
 if (a?.verifiedProvider) bar.append(btn(demandeur ? "Basculer vers Prestataire" : "Revenir à Demandeur", () => guard(() => {
  store(switchRole(a, demandeur ? "prestataire" : "demandeur"));
  runSearch = false;
  dashboard();
 })));
 if (bar.childElementCount) m.append(bar);
 m.classList.add("radar-screen");
 if (fullDemo) m.querySelector("h1+p").classList.add("demo-caption");
 const intro = mk("div", null, "radar-first-intro"), introText = mk("div");
 const radarHeading = m.querySelector("h1");
 radarHeading.textContent = L("Radar d’abord", "Baara kɛla ɲini surun fɛ", "Radar first");
 const provenance = m.querySelector("h1+p");
 introText.append(radarHeading, mk("p", L("Trouvez rapidement un prestataire autour de vous.", null, "Find a provider near you.")));
 intro.append(photo("gps-bogolan.svg", "radar-first-emblem"), introText);
 m.prepend(intro);
 provenance.classList.add("radar-source");
 provenance.textContent = guest ? "Visiteur fictif : aucun compte KonKonKon. Prépare une recherche, puis essaie de la lancer." : realDirectory ? "Annuaire privé · position et distances approximatives." : fullDemo ? "Démonstration · " + DEMO_PROVIDERS.length + " profils fictifs · " + Object.keys(DIRECTORY_TRADES).length + " métiers dans le catalogue." : "Démonstration · profils fictifs.";
 const resultArea = mk("div", null, "radar-area"), g = mk("div", null, "gauge");
 g.setAttribute("role", "group");
 g.setAttribute("aria-label", L("Radar et points détectés", "Radar ni baarakɛlaw"));
 const rings = mk("div", null, "radar-grid");
 rings.setAttribute("aria-hidden", "true");
 function updateScale(value) {
  rings.replaceChildren(...radarRings(value).map(t => {
   const ring = mk("div", null, "ring");
   ring.style.width = t.percent + "%";
   const marker = mk("span", distanceLabel(t.km), "ring-cap");
   marker.hidden = true;
   ring.append(marker);
   return ring;
  }));
 }
 updateScale(radius);
 g.append(rings);
 const beam = mk("div", null, "beam"), points = mk("div", null, "radar-points"), front = mk("div", null, "scan-front");
 const searchTarget = mk("p", null, "search-target");
 searchTarget.setAttribute("role", "status");
 searchTarget.hidden = true;
 const spokenReply = mk("p", null, "radar-spoken-reply");
 spokenReply.hidden = true;
 const progress = mk("p", null, "scan-progress");
 progress.hidden = true;
 progress.setAttribute("aria-hidden", "true");
 const displayKm = new Intl.NumberFormat("fr", {
  maximumFractionDigits: 1
 });
 function paintFront(km, previous = null) {
  const edge = radius > 0 ? 43 * Math.max(0, Math.min(1, km / radius)) : 0;
  g.style.setProperty("--scan-edge", edge.toFixed(4) + "%");
  g.dataset.scannedKm = km.toFixed(3);
  const step = Math.max(0, Math.floor(km + 1e-7));
  if (step !== previous || !progress.textContent) progress.textContent = "Balayage : " + displayKm.format(step) + " / " + displayKm.format(radius) + " km";
  return step;
 }
 for (const letter of [ "N", "E", "S", "O" ]) g.append(mk("span", letter, "cardinal " + letter.toLowerCase()));
 g.append(beam, front, points);
 resultArea.append(g, progress, searchTarget, spokenReply);
 const f = mk("form", null, "radar-controls"), q = mk("input");
 q.type = "search";
 q.value = query;
 q.placeholder = L("Je cherche un service", "N bɛ baara dɔ ɲini", "I’m looking for a service");
 q.setAttribute("aria-label", L("Métier ou nom du prestataire", "Baara walima baarakɛla tɔgɔ", "Trade or provider name"));
 const distance = mk("label", null, "distance"), cap = mk("span", L("Rayon : ", "Ɲinini janɲa : ") + radius + " km"), range = mk("input");
 range.type = "range";
 range.min = 0;
 range.max = 200;
 range.value = radius;
 range.oninput = () => {
  cap.textContent = L("Rayon : ", "Ɲinini janɲa : ") + range.value + " km";
  write(key + "-radius", Number(range.value));
 };
 distance.append(cap, range);
 range.step = 1;
 range.setAttribute("aria-label", L("Rayon de recherche en kilomètres", "Ɲinini janɲa (kilomɛtɛrɛ)", "Search radius in kilometres"));
 const limits = mk("span", null, "limits");
 limits.append(mk("span", "0 km"), mk("span", "200 km"));
 distance.append(limits);
 const line = mk("div", null, "query-row");
 const s = mk("p", null, "live");
 s.setAttribute("aria-live", "polite");
 const list = mk("div", null, "result-list");
 list.tabIndex = 0;
 list.setAttribute("role", "region");
 list.setAttribute("aria-label", "Prestataires détectés");
 const drawer = mk("section", null, "radar-results");
 drawer.hidden = true;
 list.id = "kk-radar-results";
 const drawerCount = mk("span"), drawerIcon = photo("MAHdouQHgr4"), drawerChevron = mk("span", null, "radar-results-chevron");
 drawerChevron.setAttribute("aria-hidden", "true");
 const resultToggle = btn(null, () => {
  const open = resultToggle.getAttribute("aria-expanded") !== "true";
  resultToggle.setAttribute("aria-expanded", String(open));
  list.hidden = !open;
 }, "radar-results-toggle");
 resultToggle.setAttribute("aria-controls", list.id);
 resultToggle.setAttribute("aria-expanded", "true");
 resultToggle.append(drawerIcon, drawerCount, drawerChevron);
 drawer.append(resultToggle, list);
 function refreshDrawer(reset = false) {
  const count = list.querySelectorAll(".result-card").length;
  drawer.hidden = !list.childElementCount;
  drawerCount.textContent = L("Prestataires trouvés", null, "Providers found") + " (" + count + ")";
  if (reset) {
   list.hidden = false;
   resultToggle.setAttribute("aria-expanded", "true");
  }
 }
 function resetResults() {
  points.replaceChildren();
  list.replaceChildren();
  refreshDrawer(true);
 }
 const iconFor = p => TRADE_ICONS[p.category ?? resolveRadarService(p.service)?.id] ?? (p.service === "plomberie" ? "MAHdoUh70T4" : p.service === "électricité" ? "lot-66-2-electricite.svg" : p.service === "livraison" ? "lot-55-1-livreur.svg" : "MAHdkDQiPoU");
 const detail = p => distanceLabel(p.km) + " · " + direction(p.n);
 let choicesFound = [];
 function addResult(p) {
  const pos = radarPoint(p.km, p.n, radius);
  if (!pos) return;
  const point = btn("", () => profile(p), "point");
  point.style.left = pos.x + "%";
  point.style.top = pos.y + "%";
  point.dataset.distanceKm = p.km.toFixed(4);
  point.dataset.bearing = p.n.toFixed(2);
  point.setAttribute("aria-label", p.name + ", " + p.service + ", " + detail(p));
  point.title = p.name + " · " + detail(p);
  point.dataset.provider = p.id;
  point.classList.toggle("pin-south", pos.y > 75);
  point.classList.toggle("pin-west", pos.x < 16);
  point.classList.toggle("pin-east", pos.x > 84);
  const bubble = mk("span", null, "radar-pin");
  bubble.append(photo(iconFor(p), "marker-service"));
  const pinDistance = mk("span", distanceLabel(p.km), "pin-distance");
  pinDistance.setAttribute("aria-hidden", "true");
  point.append(bubble, pinDistance);
  points.append(point);
  const card = btn("", () => profile(p), "result-card");
  const body = mk("span", null, "result-body"), title = mk("strong", p.name), serv = mk("span", null, "result-service");
  serv.append(photo(iconFor(p)), document.createTextNode(p.service));
  body.append(title, serv);
  if (simple) {
   const number = list.querySelectorAll(".result-card").length + 1;
   title.prepend(mk("span", number + " · ", "result-index"));
  }
  const meta = mk("span", null, "result-meta");
  const location = mk("span", distanceLabel(p.km), "distance-tag");
  location.prepend(photo("gps-bogolan.svg"));
  location.title = detail(p);
  const availability = mk("span", p.real ? p.online ? L("En ligne", null, "Online") : L("Hors ligne", null, "Offline") : L("Disponible", null, "Available"), "result-availability");
  availability.dataset.available = String(!p.real || !!p.online);
  meta.append(location, availability);
  card.append(photo(p.portrait || iconFor(p), "avatar"), body, meta);
  list.append(card);
  refreshDrawer();
 }
 function populate(people) {
  choicesFound = people;
  points.replaceChildren();
  list.replaceChildren();
  people.forEach(addResult);
  finish(people);
 }
 function finish(people) {
  s.textContent = people.length ? L(people.length + " profil" + (people.length !== 1 ? "s" : "") + (realDirectory && radarData === "normal" ? " dans l’annuaire" : " de test"), "Baarakɛla " + people.length) + " · " + radius + " km" : L(query ? "Aucun prestataire trouvé pour le service choisi dans ce rayon." : "Aucun prestataire trouvé dans ce rayon.", bam.none);
  if (!people.length && !simple) {
   list.append(mk("p", "Essaie un autre métier ou élargis le rayon."));
  }
  refreshDrawer();
 }
 let serial = 0, anim = 0, choiceId = null, confirmed = false, proposeVoice, prepareFixture, voiceNeed = null, voiceRequest = "", voiceInferred = false;
 function renderProviderDescription(container, data) {
  const intro = mk("h2", L("Présentation", null, "About"));
  container.replaceChildren(intro, mk("p", data?.summary || L("Le prestataire n’a pas encore ajouté de présentation.", null, "This provider hasn’t added a description yet.")));
  if (data?.services?.length) {
   const list = mk("ul");
   for (const item of data.services) list.append(mk("li", item));
   container.append(mk("h3", L("Services proposés", null, "Services offered")), list);
  }
  if (Number.isFinite(data?.updatedAt) && data.updatedAt > 0) {
   const stamp = mk("small", (pref.lang === "en" ? "Updated: " : "Mise à jour : ") + new Intl.DateTimeFormat(pref.lang === "en" ? "en" : "fr", {
    dateStyle: "short",
    timeStyle: "short"
   }).format(data.updatedAt));
   container.append(stamp);
  }
 }
 const inviteGuideEn = "You can send this provider an invitation by clicking “Contact the provider”.";
 function providerInvitationGuide(contact) {
  const tip = mk("p", L(guideFr.profileGuide, bam.profileGuide, inviteGuideEn), "profile-invitation-guide");
  tip.id = "kk-profile-invitation";
  contact.setAttribute("aria-describedby", tip.id);
  const say = () => speak("profileGuide", guideFr.profileGuide, inviteGuideEn);
  const replay = labelledIconButton(L("Écouter cette étape", "Lamɛn", "Listen to this step"), say, "menu-ecouter.svg");
  replay.dataset.silence = "";
  const stop = () => {
   if (lastPlayed?.[0] === "profileGuide") {
    playing?.pause();
    window.speechSynthesis?.cancel();
   }
  };
  const prior = leaveScreen;
  leaveScreen = () => {
   stop();
   prior();
  };
  return {
   tip: tip,
   say: say,
   replay: replay,
   stop: stop
  };
 }
 function profile(p) {
  const x = show(p.name);
  x.classList.add("profile-card");
  const head = mk("div", null, "profile-head"), label = mk("div", null, "profile-title");
  label.append(x.firstElementChild);
  const role = mk("p", null, "profile-trade");
  role.append(photo(iconFor(p)), mk("span", p.service));
  label.append(role);
  head.append(photo(p.portrait || "menu-profil.svg", "avatar"), label);
  const stats = mk("div", null, "profile-stats");
  const available = mk("span", p.real ? p.online ? L("En ligne", null, "Online") : L("Hors ligne", null, "Offline") : L("Disponible", null, "Available"), "status-pill");
  available.dataset.available = String(!p.real || p.online);
  const loc = mk("span", null, "status-pill profile-distance");
  loc.append(photo("gps-bogolan.svg"), mk("span", detail(p)));
  stats.append(available, loc);
  if (!p.real) stats.append(mk("span", L("Profil fictif", "Kɔrɔbɔli", "Demo profile"), "status-pill profile-demo"));
  const contact = labelledIconButton(L("Contacter le prestataire", "Ɲinini ci a ma", "Contact the provider"), () => {
   invitation.stop();
   if (!p.real) {
    exchange.open(p);
    return;
   }
   const status = mk("p", "La demande sera envoyée sans message ni numéro. Le prestataire pourra l’accepter ou la refuser.");
   status.setAttribute("role", "status");
   const send = btn("Envoyer la demande", async () => {
    send.disabled = true;
    try {
     await notificationsApi("request", {
      provider: p.id
     });
     if (panel.contains(status)) status.textContent = "Demande enregistrée. Vous pouvez la suivre dans Mes demandes.";
     contact.disabled = true;
    } catch (e) {
     if (panel.contains(status)) {
      status.textContent = e.message;
      send.disabled = false;
     }
    }
   }, "primary");
   popup("Demande de contact", [ status, send ]);
   mountRouteGuide(panel, "contact");
  }, "menu-invitation.svg", "primary");
  const invitation = providerInvitationGuide(contact);
  const details = mk("section", null, "professional-profile"), actions = mk("div", null, "profile-actions"), secondary = mk("div", null, "profile-secondary");
  const demoResults = p.real ? null : choicesFound.slice();
  secondary.append(favoriteControl(p), invitation.replay);
  if (p.real) secondary.append(labelledIconButton("Mes demandes", showRealDemands, "menu-demandes.svg"));
  secondary.append(labelledIconButton(p.real ? L("Retour au radar", null, "Back to radar") : L("Retour aux résultats", "Kɔsegin", "Back to results"), () => dashboard(demoResults ? {
   demoResults: demoResults,
   focusId: p.id
  } : undefined), "menu-deconnexion.svg"));
  actions.append(contact, invitation.tip, secondary);
  x.append(head, stats, details, actions);
  if (!p.real) {
   renderProviderDescription(details, {
    summary: p.description,
    services: EXAMPLE_SERVICES[p.category ?? resolveRadarService(p.service)?.id] ?? []
   });
   const signature = SIGNATURES[p.id];
   if (signature) {
    const audio = mk("details", null, "profile-signature");
    audio.append(mk("summary", L("Signature sonore", null, "Sound signature")), mk("p", signature.id + " · " + signature.label));
    x.append(audio);
   }
   void invitation.say();
   return;
  }
  const load = async () => {
   contact.disabled = true;
   invitation.tip.hidden = invitation.replay.hidden = true;
   details.replaceChildren(mk("p", L("Chargement de la présentation…", null, "Loading profile…")));
   try {
    const data = await directory("profile", {
     provider: p.id
    });
    if (!x.isConnected) return;
    renderProviderDescription(details, data.profile);
    contact.disabled = false;
    invitation.tip.hidden = invitation.replay.hidden = false;
    void invitation.say();
   } catch (e) {
    if (x.isConnected) details.replaceChildren(mk("p", e.message), btn(L("Réessayer", null, "Try again"), load));
   }
  };
  void load();
 }
 let request = null, liveTimer = null, lastVoiceSearch = null;
 let sweepCleanup = () => {}, locationFix = null, stopGps = null, gpsEpoch = 0, pendingVoice = false, radarData = "normal", permission = null;
 const gpsReady = () => !document.hidden && (fullDemo || locationFix !== null);
 function clearRadar() {
  request?.abort();
  request = null;
  clearTimeout(liveTimer);
  sweepCleanup();
  runSearch = false;
  choicesFound = [];
  resetResults();
  searchTarget.hidden = true;
  searchTarget.textContent = "";
  spokenReply.hidden = true;
  spokenReply.textContent = "";
  progress.hidden = true;
  progress.textContent = "";
  delete g.dataset.scannedKm;
  g.style.removeProperty("--scan-edge");
  delete g.dataset.sound;
  delete g.dataset.soundHistory;
  delete beam.dataset.angle;
  beam.style.removeProperty("transform");
  rings.querySelectorAll(".ring-cap").forEach(marker => marker.hidden = true);
 }
 function requireGps(fromVoice = false) {
  if (useGps.hidden) {
   useGps.hidden = false;
   info("GPS réaffiché pour autoriser la recherche.");
  }
  if (useGps.dataset.state === "off" || useGps.dataset.state === "needed") showGps("needed", L("Touchez l’icône GPS pour ouvrir la demande d’autorisation du navigateur.", "GPS taamasiyɛn digi walasa ka i ka yɔrɔ sɔrɔ.", "Tap GPS to open the browser permission request."));
  useGps.focus({
   preventScroll: true
  });
  if (fromVoice) voiceState.textContent = L("Active le GPS pour chercher autour de toi.", "GPS taamasiyɛn digi ka i ka yɔrɔ sɔrɔ.");
  if (simple || fromVoice) void speak("gpsAsk");
 }
 let followBudget = 0;
 async function search(fromVoice = false, live = false, follow = false) {
  if (!follow) followBudget = live ? 2 : 0;
  if (!fromVoice) {
   voiceNeed = null;
   voiceRequest = "";
   voiceInferred = false;
  }
  spokenReply.hidden = true;
  spokenReply.textContent = "";
  if (guest) {
   resetResults();
   s.textContent = L("Inscris-toi d’abord pour trouver un prestataire.", "I tɔgɔ sɛbɛn fɔlɔ.");
   list.append(btn("Créer un compte fictif", () => setup("demandeur"), "primary"), btn("Écouter en bambara", () => speak("guest")));
   refreshDrawer();
   speak("guest");
   return;
  }
  if (!gpsReady()) {
   pendingVoice = fromVoice;
   requireGps(fromVoice);
   return;
  }
  pendingVoice = false;
  query = q.value.trim();
  radius = Number(range.value);
  updateScale(radius);
  write(key + "-radius", radius);
  runSearch = true;
  choicesFound = [];
  request?.abort();
  clearTimeout(liveTimer);
  sweepCleanup();
  playing?.pause();
  const token = turn, thisSearch = ++serial, valid = () => turn === token && thisSearch === serial && gpsReady();
  const real = realDirectory && radarData === "normal";
  const category = query ? fromVoice && Object.hasOwn(DIRECTORY_TRADES, choiceId) ? choiceId : resolveRadarService(query)?.id ?? "autre" : null;
  const label = category ? DIRECTORY_TRADES[category] ?? query : L("Tous les métiers", "Baaraw bɛɛ", "All services");
  searchTarget.textContent = (fromVoice ? category === "autre" ? L("Demande entendue : ", null, "Request heard: ") : L("Service reconnu : ", "Baara sugandilen : ", "Service recognized: ") : "") + label + " · " + distanceLabel(radius);
  searchTarget.hidden = false;
  async function liveRead() {
   if (category === "autre" || category && !Object.hasOwn(DIRECTORY_TRADES, category)) return [];
   const controller = new AbortController;
   request = controller;
   try {
    const data = await directory("search", {
     lat: Math.round(locationFix.lat * 200) / 200,
     lon: Math.round(locationFix.lon * 200) / 200,
     category: category,
     radius: radius
    }, AbortSignal.any([ controller.signal, AbortSignal.timeout(8e3) ]));
    return data.results.map(p => ({
     ...p,
     service: DIRECTORY_TRADES[p.category],
     description: (p.online ? "En ligne" : "Hors ligne") + " · Position approximative",
     real: true
    }));
   } finally {
    if (request === controller) request = null;
   }
  }
  function refresh(previous, offline = false) {
   if (!real || !valid()) return;
   liveTimer = setTimeout(async () => {
    if (!valid()) return;
    if (activeSpeech || held || listening || panel.open) {
     refresh(previous);
     return;
    }
    try {
     const rows = await liveRead();
     if (!valid()) return;
     const signature = JSON.stringify(rows);
     if (signature !== previous && !list.contains(document.activeElement) && !points.contains(document.activeElement)) {
      populate(rows);
      refresh(signature);
     } else {
      if (offline) finish(choicesFound);
      refresh(previous);
     }
    } catch {
     if (valid()) {
      s.textContent = "Actualisation interrompue : vérifiez votre connexion. Les derniers résultats restent affichés.";
      refresh(previous, true);
     }
    }
   }, 12e3);
  }
  resetResults();
  let r;
  try {
   if (real) s.textContent = "Recherche dans l’annuaire privé…";
   r = real ? await liveRead() : fullDemo && radarData === "normal" ? searchDemo(demoZone, category, radius) : findProviders(a, query, radius, locationFix ?? BAMAKO, radarData === "demo" ? "normal" : radarData).filter(p => matchNeed(p, voiceNeed));
  } catch (e) {
   if (valid()) {
    runSearch = false;
    s.textContent = e.message;
    closeDialogue();
    if (live) retryVoice.hidden = false;
   }
   return;
  }
  if (!valid()) return;
  guard(() => {
   radarRunning = true;
   syncSound();
   const reply = fromVoice ? frenchSearchReply({
    category: category,
    query: query,
    utterance: voiceRequest,
    inferred: voiceInferred
   }) : "";
   if (reply && pref.lang === "fr") {
    spokenReply.textContent = reply;
    spokenReply.hidden = false;
   }
   const narration = fromVoice ? pref.lang !== "bm" ? speak("acceptedJob", reply, "Okay. I am looking for " + (serviceEnglish[matchJob(query).id] || query || "all services") + " within " + radius + " kilometers.") : speak(matchJob(query).id === "plomberie" ? "searchPlumb" : "acceptedJob").then(() => {
    if (turn === token && thisSearch === serial && gpsReady() && matchJob(query).id !== "plomberie") return speak("searchWait");
   }) : Promise.resolve();
   let cancelled = false;
   void sweepSound.prepare().catch(() => {});
   points.replaceChildren();
   list.replaceChildren();
   delete g.dataset.sound;
   delete g.dataset.soundHistory;
   g.classList.add("searching");
   g.classList.toggle("awaiting-guide", fromVoice && simple);
   s.textContent = L("Balayage en cours…", "Radar bɛ ɲinini la…");
   const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
   const progressive = radarData !== "echelle";
   const stages = progressive ? progressiveSweep(r, radius, {
    reduced: reduced
   }) : sweepPlan(r, {
    reduced: reduced
   }), total = stages.at(-1).end;
   g.classList.toggle("expanding", progressive);
   if (progressive) {
    progress.hidden = false;
    paintFront(0);
   }
   let start = performance.now(), current = 0, entered = -1;
   sweepCleanup = () => {
    cancelled = true;
    cancelAnimationFrame(anim);
    radarRunning = false;
    sweepSound.stop();
    g.classList.remove("searching", "detecting", "awaiting-guide", "expanding");
    g.querySelector(".detected")?.classList.remove("detected");
    delete g.dataset.phase;
   };
   function enter(index) {
    const step = stages[index];
    entered = index;
    g.dataset.phase = step.kind;
    if (step.kind === "move") {
     g.classList.remove("detecting");
     g.querySelector(".detected")?.classList.remove("detected");
     sweepSound.stopSignature();
     sweepSound.resumeBed();
     s.textContent = L("Balayage en cours…", "Radar bɛ ɲinini la…");
     return;
    }
    g.classList.add("detecting");
    beam.style.transform = "rotate(" + step.angle + "deg)";
    beam.dataset.angle = String(step.profile.n);
    addResult(step.profile);
    g.querySelector('[data-provider="' + step.profile.id + '"]')?.classList.add("detected");
    s.textContent = "Détecté : " + step.profile.name + " · " + detail(step.profile) + (step.signature ? " · " + step.signature.id : "");
    sweepSound.playSignature(step.signature);
    document.dispatchEvent(new CustomEvent("kk:radar-detection", {
     detail: {
      provider: step.profile.id,
      bearing: step.profile.n,
      signature: step.signature?.id
     }
    }));
   }
   let previous = 0, virtual = 0, lastTick = null;
   const marks = [ ...rings.querySelectorAll(".ring-cap") ];
   let revealed = 0;
   function frame(now) {
    if (token !== turn || thisSearch !== serial || !radarRunning) return;
    const elapsed = now - start, dt = elapsed - previous;
    previous = elapsed;
    virtual += Math.min(dt, 75);
    if (!progressive) while (revealed < marks.length && virtual >= total * (revealed + 1) / (marks.length + 1)) {
     marks[revealed++].hidden = false;
    }
    while (current < stages.length - 1 && virtual >= stages[current].end) {
     current++;
     if (stages[current].kind === "detect") {
      virtual = stages[current].start;
      break;
     }
    }
    const step = stages[current];
    if (progressive) {
     const position = scanPosition(step, virtual);
     lastTick = paintFront(position.km, lastTick);
     const thresholds = radarRings(radius);
     while (revealed < marks.length && position.km + 1e-7 >= thresholds[revealed].km) marks[revealed++].hidden = false;
     if (step.kind === "move") {
      beam.style.transform = "rotate(" + position.angle + "deg)";
      beam.dataset.angle = String(position.angle % 360);
     }
    } else if (step.kind === "move") {
     const ratio = Math.max(0, Math.min(1, (virtual - step.start) / Math.max(1, step.end - step.start)));
     const angle = step.from + (step.to - step.from) * ratio;
     beam.style.transform = "rotate(" + angle + "deg)";
     beam.dataset.angle = String(angle % 360);
    }
    if (entered !== current) enter(current);
    if (virtual < total) {
     anim = requestAnimationFrame(frame);
     return;
    }
    if (progressive) {
     paintFront(radius, lastTick);
     progress.textContent = "Balayage terminé : " + displayKm.format(radius) + " km";
    }
    sweepCleanup();
    populate(r);
    refresh(JSON.stringify(r));
    if (!r.length && live) {
     if (!queueFollowUp({
      id: choiceId,
      custom: choiceId === "autre" ? query : undefined,
      need: voiceNeed
     }, "followEmpty")) {
      closeDialogue();
      if (simple) retryVoice.hidden = false;
      void speak("none");
     }
     return;
    }
    if (r.length && live) {
     if (!continueDialogue("resultsGuide")) {
      closeDialogue();
      void speak("resultsGuide");
     }
     return;
    }
    if (simple) void speak(r.length ? "resultsGuide" : "none").then(() => {
     if (r.length && token === turn && serial === thisSearch && handsFree && !document.hidden) startListening("result");
    });
   }
   void narration.then(() => {
    if (!cancelled && turn === token && serial === thisSearch) {
     g.classList.remove("awaiting-guide");
     start = performance.now();
     anim = requestAnimationFrame(frame);
    }
   });
  });
 }
 const submit = mk("button", null, "search-trigger");
 submit.type = "submit";
 submit.dataset.silence = "";
 submit.setAttribute("aria-expanded", "false");
 submit.setAttribute("aria-controls", "kk-service-picker");
 submit.title = L("Choisir un métier", "Baara sugandi", "Choose a service");
 submit.setAttribute("aria-label", submit.title);
 submit.append(photo("MAHdkCRi_nY"));
 const voiceName = active => active ? L("Couper le micro", "Mikoro datugu", "Turn off microphone") : L("Activer le micro", "Mikoro dayɛlɛ", "Turn on microphone");
 let voiceContext = "service", activeSpeech = null, micRetries = 0, dialogueTurns = 0, browserMicChecked = false;
 const voice = iconButton(voiceName(false), "MAHdoQt-Xl4", toggleSearchMic, "voice-trigger");
 const voicePrivacy = mk("small", L("La dictée du navigateur peut traiter l’audio en ligne. Le traitement local se choisit dans les paramètres.", null, "Browser dictation may process audio online. On-device recognition is available in settings."), "kk-visually-hidden");
 voicePrivacy.id = "kk-voice-privacy";
 voice.setAttribute("aria-describedby", voicePrivacy.id);
 voice.dataset.silence = "";
 setSearchMic(false);
 let holdToTalk = null, suppressMicClickUntil = 0;
 voice.style.touchAction = "manipulation";
 voice.onclick = () => {
  if (performance.now() < suppressMicClickUntil) return;
  toggleSearchMic();
 };
 voice.addEventListener("pointerdown", event => {
  if (event.button !== 0 || !event.isPrimary || !gpsReady() || browserDraft || activeSpeech || held || listening || radarRunning || pref.lang === "bm" || astraSelected || browserDictationChoice !== "browser") return;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return;
  const gesture = {
   id: event.pointerId,
   started: false
  };
  holdToTalk = gesture;
  gesture.timer = setTimeout(() => {
   if (holdToTalk !== gesture || !gpsReady()) return;
   beginSearchDialogue();
   gesture.started = !!activeSpeech;
  }, 250);
  try {
   voice.setPointerCapture(event.pointerId);
  } catch {}
 });
 const releaseTalk = event => {
  const gesture = holdToTalk;
  if (!gesture || gesture.id !== event.pointerId) return;
  holdToTalk = null;
  clearTimeout(gesture.timer);
  if (!gesture.started) return;
  suppressMicClickUntil = performance.now() + 500;
  if (event.type === "pointercancel") {
   activeSpeech?.abort();
   activeSpeech = null;
   cancelPendingMic();
   return;
  }
  if (browserDraft) {
   browserDraft.released = true;
   if (browserDraft.finalWhileHeld) {
    commitBrowserDraft(browserDraft);
    return;
   }
  }
  activeSpeech?.stop();
 };
 voice.addEventListener("pointerup", releaseTalk);
 voice.addEventListener("pointercancel", releaseTalk);
 function setSearchMic(active) {
  const armed = active || dialogueTurns > 0;
  voice.setAttribute("aria-pressed", String(armed));
  voice.title = voiceName(armed);
  voice.setAttribute("aria-label", voice.title);
 }
 function toggleSearchMic() {
  if (held || listening || activeSpeech || browserDraft || voice.getAttribute("aria-pressed") === "true") {
   followBudget = 0;
   micRetries = 0;
   if (activeSpeech) {
    const rec = activeSpeech;
    activeSpeech = null;
    try {
     rec.abort();
    } catch {}
   }
   cancelPendingMic();
   retryVoice.hidden = true;
   return;
  }
  if (guest) {
   search(true);
   return;
  }
  if (!gpsReady()) {
   setSearchMic(false);
   requireGps(true);
   return;
  }
  if (radarRunning) {
   info(L("Attends la fin du balayage.", "Radar ka ɲinini laban makɔnɔ.", "Wait for the current sweep to finish."));
   return;
  }
  beginSearchDialogue();
 }
 function beginSearchDialogue() {
  if (!gpsReady() || document.hidden || panel.open) return;
  hushGpsGuide();
  dialogueTurns = 3;
  followBudget = 0;
  voiceTranscript.textContent = "";
  setSearchMic(true);
  armLevelMeter();
  if (!muted) interfaceSound.initialiser();
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (astraSelected || pref.lang === "bm" || !Recognition || browserDictationChoice === "local") {
   void readyVoiceAfterGps(gpsEpoch);
   return;
  }
  browserDictationChoice = "browser";
  if (browserMicChecked) beginBrowserVoice(Recognition); else void authorizeBrowserVoice(Recognition);
 }
 const micGpsNotice = () => fullDemo ? L("Point fictif sélectionné. Micro autorisé.", null, "Fictional starting point selected. Microphone allowed.") : L(guideFr.micGpsReady, bam.micGpsReady, guideEn.micGpsReady);
 async function announceMicGps(valid) {
  voiceState.textContent = micGpsNotice();
  if (muted || pref.lang === "bm") return;
  let timer;
  try {
   await Promise.race([ speak("micGpsReady", fullDemo ? micGpsNotice() : undefined, fullDemo ? "Fictional starting point selected. Microphone allowed." : undefined), new Promise(resolve => {
    timer = setTimeout(() => {
     if (valid() && lastPlayed?.[0] === "micGpsReady") window.speechSynthesis?.cancel();
     resolve();
    }, 3500);
   }) ]);
  } finally {
   clearTimeout(timer);
  }
 }
 async function authorizeBrowserVoice(Recognition) {
  if (!gpsReady() || listening) return;
  const ticket = ++micTicket, stamp = turn;
  const valid = () => ticket === micTicket && stamp === turn && gpsReady();
  listening = true;
  voiceState.textContent = L("Autorisation du micro…", "Mikoro sɔnni…", "Requesting microphone permission…");
  try {
   const {stream: stream} = await openMicrophone();
   stream.getTracks().forEach(track => track.stop());
   if (!valid()) return;
   browserMicChecked = true;
   await announceMicGps(valid);
   if (!valid()) return;
   listening = false;
   beginBrowserVoice(Recognition);
  } catch (error) {
   if (!valid()) return;
   listening = false;
   if (microphoneIssue(error) === "unsupported" || error?.name === "NotSupportedError") {
    beginBrowserVoice(Recognition);
    return;
   }
   resetBrowserPermission(error);
  }
 }
 function resetBrowserPermission(error) {
  browserMicChecked = false;
  closeDialogue();
  voiceState.textContent = micErrorMessage(error);
  retryVoice.hidden = false;
 }
 function beginBrowserVoice(Recognition, continuation = null, prefix = "", afterBeep = false) {
  if (!gpsReady() || held || listening || activeSpeech || radarRunning || panel.open) return;
  voiceContext = "service";
  armLevelMeter();
  const stamp = turn, epoch = gpsEpoch, ticket = ++micTicket;
  const current = () => turn === stamp && gpsEpoch === epoch && ticket === micTicket && gpsReady();
  const draft = {
   Recognition: Recognition,
   continuation: continuation,
   text: prefix,
   paused: false,
   current: current
  };
  browserDraft = draft;
  paintBrowserDraft(draft);
  retryVoice.hidden = true;
  localVoice.hidden = true;
  setSearchMic(true);
  voiceState.textContent = L("Connexion à la dictée…", null, "Connecting to dictation…");
  const join = words => [ prefix, words ].filter(Boolean).join(" ").slice(0, 350);
  const fail = reason => {
   if (!current()) return;
   if ([ "not-allowed", "service-not-allowed", "audio-capture" ].includes(reason)) browserMicChecked = false;
   const kept = draft.text;
   if (kept && draft.released && reason === "no-speech") {
    commitBrowserDraft(draft);
    return;
   }
   activeSpeech = null;
   clearBrowserDraft();
   closeDialogue();
   if (kept && reason === "no-speech") {
    draft.text = kept;
    draft.paused = true;
    browserDraft = draft;
    paintBrowserDraft(draft);
    voiceState.textContent = "Dictée en pause. Vous pouvez relire ou lancer la recherche.";
    return;
   }
   const messages = {
    "not-allowed": "Le navigateur n’a pas autorisé le micro. Vérifiez ses permissions.",
    "service-not-allowed": "La dictée du navigateur est bloquée ici.",
    network: "Le service de dictée ne répond pas.",
    "audio-capture": "Le micro est indisponible ou utilisé par une autre application.",
    "no-speech": "Je n’ai pas entendu de demande."
   };
   voiceState.textContent = L(messages[reason] || "La dictée a été interrompue.", null, reason === "no-speech" ? "I did not hear a request." : "Browser dictation stopped. Try again or use on-device speech.");
   retryVoice.hidden = false;
   localVoice.hidden = false;
  };
  try {
   activeSpeech = makeBrowserDictation(Recognition, {
    language: pref.lang === "en" ? "en-US" : "fr-FR",
    onStart: () => {
     if (current()) {
      voiceState.textContent = browserMicChecked ? L("Je vous écoute.", null, "I’m listening.") : micGpsNotice();
      if (!afterBeep) cueMic("microOuvert");
      void startBrowserMeter(draft);
     }
    },
    onError: fail,
    onPartial: words => {
     if (current()) {
      draft.text = join(words);
      paintBrowserDraft(draft);
     }
    },
    onText: words => {
     if (!current()) return;
     draft.text = join(words);
     if (holdToTalk?.started) {
      activeSpeech = null;
      draft.finalWhileHeld = true;
      stopBrowserMeter(true);
      paintBrowserDraft(draft);
      voiceState.textContent = "Relâchez le micro pour rechercher.";
      return;
     }
     commitBrowserDraft(draft);
    }
   });
   activeSpeech.start();
  } catch {
   fail("unavailable");
  }
 }
 function commitBrowserDraft(draft) {
  if (browserDraft !== draft || !gpsReady() || !draft.text.trim()) return;
  const words = draft.text.trim(), continuation = draft.continuation;
  const rec = activeSpeech;
  activeSpeech = null;
  rec?.abort();
  clearBrowserDraft();
  setSearchMic(false);
  voiceState.textContent = "";
  cueMic("microFerme");
  voiceTranscript.textContent = L("J’ai entendu : ", null, "I heard: ") + "« " + words + " ».";
  if (continuation) {
   const next = followUpSearch([ words ], spokenSearch(words), continuation);
   if (next.kind === "stop") {
    closeDialogue();
    info("Recherche arrêtée. Rayon inchangé.");
    return;
   }
   if (next.kind === "ask-radius") {
    if (!queueFollowUp(continuation, "followRadius")) void speak("followRadius");
    return;
   }
   if (next.kind === "one") {
    receiveWords(words, true, next, true);
    return;
   }
  }
  receiveWords(words, true);
 }
 function receiveWords(words, live = false, parsed = null, follow = false) {
  if (live && lastVoiceSearch && !parsed && spokenSearch(words).kind !== "one") {
   const update = followUpSearch([ words ], spokenSearch(words), lastVoiceSearch);
   if (update.kind === "one") {
    parsed = update;
    follow = true;
    voiceContext = "service";
   }
  }
  if (voiceContext === "result" && [ "one", "ambiguous", "radius" ].includes((parsed ?? spokenSearch(words)).kind)) voiceContext = "service";
  if (voiceContext === "result") {
   const i = command(words, "result");
   if (i !== null && choicesFound[i]) {
    profile(choicesFound[i]);
    return;
   }
   info(L(guideFr.resultsGuide, bam.resultsGuide, guideEn.resultsGuide));
   void speak("resultsGuide");
   return;
  }
  pendingVoice = false;
  if (!picker.hidden) {
   const selected = resolveRadarService(words, parsed);
   if (selected) {
    selectRadarService(selected, true);
    closeServicePicker();
   } else if ((parsed ?? spokenSearch(words)).id === "all") closeServicePicker(); else {
    pickerStatus.textContent = L("Métier non identifié. Tu peux toucher un métier dans la liste.", "Baara tɔgɔ ma faamu. Baara dɔ digi.", "Service not identified. You can tap a service in the list.");
    askAgain("retryJob", live);
    return;
   }
  }
  if (simple) {
   proposeVoice(words, true, false, live, parsed, follow);
   return;
  }
  const result = parsed ?? spokenSearch(words);
  if (result.kind === "one") {
   if (result.radius !== null) {
    range.value = result.radius;
    cap.textContent = L("Rayon : ", "Ɲinini janɲa : ") + range.value + " km";
   }
   voiceRequest = words;
   voiceInferred = !!result.inferred;
   choiceId = result.id;
   q.value = result.id === "all" ? "" : result.custom || DIRECTORY_TRADES[result.id] || "";
   voiceNeed = result.need;
   search(true, live, follow);
  } else if (result.kind === "radius") {
   info(L("Indique un seul rayon entre 0 et 200 km.", bam.invalidRadius));
   void speak("invalidRadius");
  } else {
   info(L(result.kind === "ambiguous" ? "Plusieurs métiers entendus. Précise lequel tu veux." : "Métier non reconnu. Réessaie ou utilise la saisie.", "Baara tɔgɔ ma faamu. A fɔ tuguni."));
  }
 }
 function startListening(context, ask = false) {
  if (held || listening || radarRunning || activeSpeech || document.hidden) return;
  if (!guest && simple && context === "service" && !gpsReady()) {
   requireGps(true);
   return;
  }
  if (guest && context === "service") {
   search(true);
   return;
  }
  voiceContext = context;
  void sweepSound.prepare().catch(() => {});
  if (pref.lang === "bm") {
   if (!bmConsent) {
    popup("Mikoro", [ mk("p", "I sɔnna, mikoro bɛ baara kɛ. I ka kan tɛ bɔ nin masin in kɔnɔ."), btn("Mikoro dayɛlɛ · Autoriser le micro", () => {
     panel.close();
     bmConsent = true;
     void listenBambara(ask);
    }) ]);
   } else void listenBambara(ask);
   return;
  }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) {
   info("La dictée française n’est pas disponible sur ce navigateur. Tu peux utiliser les icônes.");
   return;
  }
  const open = () => {
   const stamp = turn, rec = new R;
   activeSpeech = rec;
   rec.lang = "fr-FR";
   rec.interimResults = false;
   rec.continuous = false;
   const previous = leaveScreen;
   let timer;
   leaveScreen = () => {
    previous();
    clearTimeout(timer);
    try {
     rec.abort();
    } catch {}
   };
   playing?.pause();
   window.speechSynthesis?.cancel();
   const done = () => {
    clearTimeout(timer);
    if (activeSpeech === rec) {
     activeSpeech = null;
     voiceState.textContent = "";
     stopVoice.hidden = true;
    }
   };
   rec.onresult = e => {
    if (activeSpeech !== rec) return;
    done();
    if (turn === stamp) receiveWords(e.results[0][0].transcript, true);
   };
   rec.onerror = e => {
    if (activeSpeech !== rec) return;
    done();
    if (turn !== stamp || e.error === "aborted") return;
    if (simple && context === "service" && e.error === "no-speech") return askAgain("retryJob", true);
    info("Dictée interrompue ou micro indisponible.");
   };
   rec.onend = done;
   try {
    rec.start();
    voiceState.textContent = "Micro actif · parle maintenant";
    stopVoice.hidden = false;
    timer = setTimeout(() => {
     try {
      rec.stop();
     } catch {}
    }, 12500);
   } catch (e) {
    done();
    info(e.message);
   }
  };
  const begin = async () => {
   if (!ask) {
    open();
    return;
   }
   const stamp = turn;
   const ticket = ++micTicket;
   listening = true;
   if (!navigator.mediaDevices?.getUserMedia) {
    listening = false;
    info("Micro indisponible sur ce navigateur.");
    return;
   }
   try {
    const stream = await navigator.mediaDevices.getUserMedia({
     audio: true
    });
    stream.getTracks().forEach(t => t.stop());
    if (turn !== stamp || ticket !== micTicket || document.hidden) return;
    stopVoice.hidden = false;
    voiceState.textContent = guideFr.searchAsk;
    await speak("searchAsk");
    if (stamp === turn && ticket === micTicket && !document.hidden) {
     listening = false;
     open();
    }
   } catch {
    frConsent = false;
    if (turn === stamp && ticket === micTicket) {
     unlock();
     info("Micro refusé ou indisponible.");
    }
   }
  };
  if (frConsent) {
   begin();
   return;
  }
  popup("Dictée en français", [ mk("p", "La reconnaissance de ton navigateur peut traiter ta voix hors de cet appareil. Sans accord, le micro reste fermé."), btn("Autoriser la dictée pour cette session", () => {
   panel.close();
   frConsent = true;
   if (handsFree) voiceTools.querySelector("button")?.setAttribute("aria-pressed", "true");
   begin();
  }) ]);
 }
 f.onsubmit = e => {
  e.preventDefault();
  openServicePicker();
 };
 const queryBox = mk("div", null, "radar-query");
 queryBox.append(q, submit);
 line.append(queryBox);
 f.append(line, distance);
 range.addEventListener("focus", () => {
  if (simple) speak("setRadius");
 });
 const gpsStatus = mk("small", null, "gps-status kk-visually-hidden");
 gpsStatus.setAttribute("role", "status");
 const gpsLabel = L("Activer la localisation GPS", "GPS dayɛlɛ");
 const useGps = iconButton(gpsLabel, "gps-bogolan.svg", toggleGps, "gps-toggle");
 useGps.dataset.silence = "";
 useGps.setAttribute("aria-pressed", "false");
 useGps.setAttribute("aria-describedby", "kk-gps-status");
 gpsStatus.id = "kk-gps-status";
 function showGps(state, message) {
  useGps.dataset.state = state;
  useGps.setAttribute("aria-pressed", String(state === "ready" || state === "waiting"));
  useGps.title = state === "ready" || state === "waiting" ? L("Désactiver la localisation GPS", "GPS datugu") : gpsLabel;
  useGps.setAttribute("aria-label", useGps.title);
  gpsStatus.textContent = message;
  gpsStatus.classList.toggle("kk-visually-hidden", state === "off");
 }
 function hushGpsGuide() {
  if (lastPlayed?.[0] === "gpsFound") {
   playing?.pause();
   window.speechSynthesis?.cancel();
  }
  if (useGps.dataset.state === "ready") showGps("ready", L("Position retrouvée.", "I ka yɔrɔ sɔrɔla.", "Location found."));
 }
 const inactive = L("Position requise pour rechercher", "I ka yɔrɔ ka sɔrɔ fɔlɔ");
 function endGps(message = inactive, erasePending = true, state = "off") {
  ++gpsEpoch;
  stopGps?.();
  stopGps = null;
  permission?.removeEventListener("change", permissionChanged);
  permission = null;
  if (erasePending) pendingVoice = false;
  locationFix = null;
  retryVoice.hidden = true;
  localVoice.hidden = true;
  voiceTranscript.textContent = "";
  micRetries = 0;
  if (activeSpeech) {
   const rec = activeSpeech;
   activeSpeech = null;
   try {
    rec.abort();
   } catch {}
  }
  cancelPendingMic();
  clearRadar();
  s.textContent = "";
  showGps(state, message);
 }
 function permissionChanged() {
  if (permission?.state === "denied") endGps(L("Position refusée. Si la fenêtre ne s’ouvre plus, autorisez la localisation dans les réglages de ce site, puis retouchez l’icône GPS.", "GPS ma sɔn.", "Location was denied. Allow it in your browser’s site settings, then tap GPS again."), false, "blocked");
 }
 function toggleGps() {
  if (stopGps) {
   endGps();
   return;
  }
  if (!navigator.geolocation) {
   endGps(L("Localisation indisponible sur cet appareil.", "GPS tɛ se ka baara kɛ yan."), false, "blocked");
   return;
  }
  showGps("waiting", L("Si le téléphone affiche une demande, choisissez vous-même « Autoriser ».", "I ka yɔrɔ makɔnɔ…", "If your phone prompts you, choose Allow yourself."));
  const epoch = ++gpsEpoch, valid = () => epoch === gpsEpoch && !document.hidden;
  const stop = gpsSubscription(navigator.geolocation, {
   allowed: valid,
   onPosition: fix => {
    if (!valid() || Math.abs(fix.lat) > 90 || Math.abs(fix.lon) > 180 || fix.accuracy < 0) return;
    const first = !locationFix;
    locationFix = fix;
    if (!first) return;
    showGps("ready", L(guideFr.gpsFound, bam.gpsFound, guideEn.gpsFound));
    if (voice.hidden) voice.hidden = false;
    if (!runSearch) s.textContent = "";
    if (pref.lang !== "bm") void speak("gpsFound").then(() => {
     if (valid() && pendingVoice) search(true);
    }); else if (pendingVoice) search(true);
   },
   onError: error => {
    if (!valid()) return;
    endGps(error.code === 1 ? L("Position refusée. Si la fenêtre ne s’ouvre plus, autorisez la localisation dans les réglages de ce site, puis retouchez l’icône GPS.", "GPS ma sɔn.", "Location was denied. Allow it in your browser’s site settings, then tap GPS again.") : L("Position introuvable. Vérifie le GPS puis réessaie.", "I ka yɔrɔ ma sɔrɔ. Segi ka kɛ."), false, "blocked");
   }
  });
  if (!valid()) {
   stop();
   return;
  }
  stopGps = stop;
  navigator.permissions?.query({
   name: "geolocation"
  }).then(p => {
   if (!valid()) return;
   permission = p;
   p.addEventListener("change", permissionChanged);
   permissionChanged();
  }).catch(() => {});
 }
 async function readyVoiceAfterGps(epoch) {
  const screen = turn, ticket = ++micTicket;
  const valid = () => turn === screen && gpsEpoch === epoch && ticket === micTicket && gpsReady() && !held && !radarRunning;
  if (!valid()) return;
  listening = true;
  voiceState.textContent = L("Autorisation du micro…", "Mikoro sɔnni…", "Requesting microphone permission…");
  try {
   const input = await openMicrophone();
   if (!valid() || panel.open) {
    input.stream.getTracks().forEach(t => t.stop());
    if (valid()) closeDialogue();
    return;
   }
   bmConsent = frConsent = true;
   listening = false;
   if (!muted) interfaceSound.initialiser();
   armLevelMeter();
   beginHeld(false, true, input, null, "micGpsReady");
  } catch (error) {
   if (valid()) {
    listening = false;
    resetBrowserPermission(error);
   }
  } finally {
   if (valid() && !held) listening = false;
  }
 }
 function queueFollowUp(previous, guide) {
  if (!previous.id || followBudget <= 0) return false;
  followBudget--;
  return continueDialogue(guide, previous);
 }
 let bipController = null;
 const bipReprise = new Audio(RESUME_BEEP_URL);
 bipReprise.preload = "auto";
 function closeDialogue() {
  bipController?.abort();
  bipController = null;
  dialogueTurns = 0;
  setSearchMic(false);
 }
 function continueDialogue(guide, previous = null) {
  if (dialogueTurns <= 0 || !gpsReady() || !micAuthorized() && !(pref.lang !== "bm" && browserDictationChoice === "browser") || panel.open || held || radarRunning) return false;
  const stamp = turn, epoch = gpsEpoch, searchId = serial, ticket = micTicket;
  dialogueTurns--;
  setSearchMic(true);
  voiceState.textContent = L("Dis un autre métier ou un nouveau rayon.", "Baara wɛrɛ tɔgɔ fɔ walima janɲa kura fɔ.", "Say another service or a new distance.");
  const valid = () => turn === stamp && gpsEpoch === epoch && serial === searchId && ticket === micTicket;
  const canListen = () => valid() && gpsReady() && !held && !listening && !radarRunning && !panel.open;
  void speak(guide).then(async () => {
   if (!canListen()) {
    if (valid() && !held) closeDialogue();
    return;
   }
   const dedicated = shouldBeepBeforeListening(guide);
   if (dedicated && !muted && volume > 0) {
    bipController?.abort();
    const controller = new AbortController;
    bipController = controller;
    await playResumeBeep(bipReprise, {
     volume: volume,
     signal: controller.signal
    });
    if (bipController === controller) bipController = null;
   }
   if (!canListen()) {
    if (valid() && !held) closeDialogue();
    return;
   }
   const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
   if (!astraSelected && pref.lang !== "bm" && browserDictationChoice === "browser" && Recognition) beginBrowserVoice(Recognition, previous, "", dedicated); else beginHeld(false, true, null, previous, null, dedicated);
  });
  return true;
 }
 function pauseGps() {
  if (document.hidden) endGps();
 }
 document.addEventListener("visibilitychange", pauseGps);
 window.addEventListener("pagehide", endRadarLocation);
 function endRadarLocation() {
  endGps();
  document.removeEventListener("visibilitychange", pauseGps);
  window.removeEventListener("pagehide", endRadarLocation);
 }
 showGps("off", inactive);
 line.append(useGps, voice);
 f.append(gpsStatus, voicePrivacy);
 if (fullDemo) {
  useGps.hidden = true;
  useGps.disabled = true;
  const zoneLabel = mk("label", "Point de départ fictif", "demo-zone");
  const zone = mk("select");
  zone.setAttribute("aria-label", "Zone de démonstration");
  const hint = mk("small");
  hint.setAttribute("role", "status");
  for (const entry of DEMO_ZONES) {
   const option = mk("option", entry.label);
   option.value = entry.id;
   zone.append(option);
  }
  zone.value = demoZone;
  hint.textContent = DEMO_ZONES.find(z => z.id === demoZone).hint;
  zone.onchange = () => {
   demoZone = zone.value;
   radarData = "normal";
   cancelPendingMic();
   clearRadar();
   s.textContent = "";
   hint.textContent = DEMO_ZONES.find(z => z.id === demoZone).hint;
  };
  zoneLabel.append(zone, hint);
  f.append(zoneLabel);
 }
 const picker = mk("section", null, "service-picker");
 picker.id = "kk-service-picker";
 picker.hidden = true;
 picker.setAttribute("aria-labelledby", "kk-service-picker-title");
 const heading = mk("h2", L("Choisir un métier", "Baara sugandi", "Choose a service"));
 heading.id = "kk-service-picker-title";
 heading.tabIndex = -1;
 const pickerStatus = mk("p", null, "service-pick-status");
 pickerStatus.setAttribute("role", "status");
 const pickerFilter = mk("input");
 pickerFilter.type = "search";
 pickerFilter.placeholder = L("Filtrer les métiers", "Baara tɔgɔ ɲini", "Filter services");
 pickerFilter.setAttribute("aria-label", pickerFilter.placeholder);
 const pickerGrid = mk("div", null, "service-picker-grid");
 const other = mk("input");
 other.type = "text";
 other.maxLength = 70;
 other.placeholder = L("Ex. : réparateur de vélos", "Baara tɔgɔ sɛbɛn", "E.g. bicycle repair");
 other.setAttribute("aria-label", L("Préciser un autre métier", "Baara wɛrɛ tɔgɔ", "Enter another service"));
 other.hidden = true;
 const launch = btn(L("Lancer la recherche", "Ɲinini daminɛ", "Start search"), () => {
  const term = picked?.id === "autre" ? other.value.trim() : picked?.query;
  if (!term && picked?.id !== "all") {
   pickerStatus.textContent = L("Choisis ou précise un métier.", "Baara dɔ sugandi.", "Choose or enter a service.");
   return;
  }
  if (!gpsReady()) {
   pickerStatus.textContent = L("Active le GPS avec l’icône à côté du champ de recherche.", "GPS taamasiyɛn digi.", "Use the GPS icon next to the search field.");
   requireGps();
   return;
  }
  q.value = term ?? "";
  radarData = "normal";
  followBudget = 0;
  cancelPendingMic();
  retryVoice.hidden = true;
  closeServicePicker();
  search();
 }, "primary service-picker-launch");
 let picked = null, spokenIcon = null, spokenIconAt = -Infinity;
 function renderRadarChoices() {
  const make = entry => {
   const button = btn("", () => selectRadarService(entry), "service-pick");
   button.dataset.service = entry.id;
   button.setAttribute("aria-pressed", String(picked?.id === entry.id));
   if (entry.icon) button.append(photo(entry.icon));
   button.append(mk("span", L(entry.label, bam[entry.id], serviceEnglish[entry.id])));
   return button;
  };
  pickerGrid.replaceChildren(...fullDemo ? [ make({
   id: "all",
   label: "Tous les métiers",
   query: ""
  }) ] : [], ...radarOptions(pickerFilter.value).map(make), make({
   id: "autre",
   label: L("Autre métier", "Baara wɛrɛ", "Other service")
  }));
 }
 function selectRadarService(entry, spoken = false) {
  picked = entry;
  other.hidden = entry.id !== "autre";
  if (entry.id === "autre") other.value = entry.query ?? "";
  if (spoken) {
   pickerFilter.value = "";
   renderRadarChoices();
  }
  for (const item of pickerGrid.children) item.setAttribute("aria-pressed", String(item.dataset.service === entry.id));
  pickerStatus.textContent = entry.id === "autre" && !entry.query ? L("Indique ton métier.", "Baara tɔgɔ fɔ.", "Enter your service.") : L("Métier sélectionné : ", "Baara sugandilen : ", "Selected service: ") + L(entry.label, bam[entry.id], serviceEnglish[entry.id]);
  if (entry.id === "autre" && !spoken) other.focus();
  if (!spoken && pref.lang === "en" && !muted && iconVolume > 0 && !activeSpeech && !listening && !held && !radarRunning) {
   const now = performance.now();
   if (spokenIcon !== entry.id || now - spokenIconAt > 650) {
    spokenIcon = entry.id;
    spokenIconAt = now;
    void speech(serviceEnglish[entry.id] || entry.label, "en-US", iconVolume);
   }
  }
 }
 function openServicePicker() {
  if (!picker.hidden) {
   heading.focus({
    preventScroll: true
   });
   return;
  }
  picker.hidden = false;
  submit.setAttribute("aria-expanded", "true");
  pickerFilter.value = "";
  renderRadarChoices();
  if (q.value.trim() && q.value.trim() !== picked?.query) {
   const typed = resolveRadarService(q.value);
   if (typed) selectRadarService(typed);
  }
  heading.focus({
   preventScroll: true
  });
  picker.scrollIntoView({
   block: "nearest"
  });
 }
 function closeServicePicker() {
  picker.hidden = true;
  submit.setAttribute("aria-expanded", "false");
 }
 pickerFilter.oninput = renderRadarChoices;
 picker.addEventListener("keydown", e => {
  if (e.key === "Escape") {
   closeServicePicker();
   submit.focus();
  }
 });
 picker.append(heading, mk("p", L("Choisis un métier ou dicte-le au micro. Règle le rayon ci-dessus, puis lance la recherche.", "Baara dɔ sugandi walima a tɔgɔ fɔ mikoro la.", "Choose a service or say it into the microphone. Set the radius above and start the search.")), pickerFilter, pickerGrid, other, pickerStatus, launch, btn(L("Fermer la liste", "Datugu", "Close the list"), () => {
  closeServicePicker();
  submit.focus();
 }, "service-picker-close"));
 function askAgain(key, live) {
  if (live && continueDialogue(key)) return;
  if (live) closeDialogue();
  void speak(key);
 }
 if (simple) {
  const simpleBar = mk("section", null, "simple-guide voice-search-guide");
  const selected = mk("p", L("Dis le service, ton problème et le rayon souhaité.", "Baara tɔgɔ, a gɛlɛya ani janɲa fɔ."), "simple-selection");
  selected.setAttribute("aria-live", "polite");
  simpleBar.append(selected, btn(L("Écouter le guide", "Lamɛn"), () => speak("searchAsk")), btn(L("Réécouter", "Lamɛn tuguni"), () => lastPlayed ? speak(...lastPlayed) : speak("searchAsk")));
  proposeVoice = (words, auto = true, keepScenario = false, live = false, parsed = null, follow = false) => {
   pendingVoice = false;
   const result = parsed ?? spokenSearch(words);
   if (result.kind !== "one") {
    confirmed = false;
    choiceId = null;
    q.value = "";
    voiceNeed = null;
    voiceRequest = "";
    voiceInferred = false;
    selected.textContent = result.kind === "radius" ? L("Dis un seul rayon entre 0 et 200 km.", bam.invalidRadius) : L(result.kind === "ambiguous" ? "Plusieurs métiers pourraient convenir. Précise ton problème ou le métier que tu veux rechercher." : "Je n’ai pas identifié le service. Reformule ta demande.", bam.voiceUnknown);
    clearRadar();
    s.textContent = selected.textContent;
    s.dataset.dialogue = "reformuler";
    askAgain(result.kind === "radius" ? "invalidRadius" : result.kind === "ambiguous" && pref.lang === "fr" ? "clarifyJob" : "retryJob", live);
    return;
   }
   if (!keepScenario) radarData = "normal";
   if (live) lastVoiceSearch = result;
   if (result.radius !== null) range.value = result.radius;
   cap.textContent = L("Rayon : ", "Ɲinini janɲa : ") + range.value + " km";
   voiceRequest = words;
   voiceInferred = !!result.inferred;
   choiceId = result.id;
   confirmed = true;
   voiceNeed = result.need;
   q.value = result.id === "all" ? "" : result.custom || DIRECTORY_TRADES[result.id] || "";
   const known = needLabels[result.need];
   selected.textContent = (result.id === "all" ? L("Tous les services", "Baaraw bɛɛ") : result.custom || L(DIRECTORY_TRADES[result.id], bam[result.id])) + (known ? " · " + L(...known) : "") + " · " + range.value + " km";
   s.dataset.dialogue = "compris";
   if (auto) search(true, live, follow);
  };
  prepareFixture = fixture => {
   radarData = "demo";
   range.value = fixture.radius;
   proposeVoice({
    plomberie: "plombier",
    maconnerie: "so jɔli",
    livraison: "minɛncili"
   }[fixture.job] + " " + fixture.radius + " km", true, true);
  };
  if (!guest) {
   simpleBar.classList.add("kk-visually-hidden");
   simpleBar.replaceChildren(selected);
  }
  m.append(simpleBar);
 }
 let listening = false, listenCap, voiceTimer, vadCleanup = () => {}, micTicket = 0, permissionStream = null, astraRequest = null;
 const voiceState = mk("span", null, "voice-indicator");
 voiceState.setAttribute("role", "status");
 const voiceTranscript = mk("p", null, "voice-transcript");
 voiceTranscript.setAttribute("aria-live", "polite");
 const browserCard = mk("div", null, "dictation-card");
 const meterStatus = mk("small", null, "meter-status");
 meterStatus.setAttribute("role", "status");
 const browserControls = mk("div", null, "dictation-controls");
 browserControls.hidden = true;
 const browserWave = mk("div", null, "mic-waveform dictation-wave");
 browserWave.setAttribute("aria-hidden", "true");
 const liveBars = Array.from({
  length: 26
 }, () => {
  const bar = mk("i");
  browserWave.append(bar);
  return bar;
 });
 let browserDraft = null, stopBrowserLevel = null;
 const abortDraft = btn("×", () => {
  const rec = activeSpeech;
  activeSpeech = null;
  rec?.abort();
  cancelPendingMic();
  voiceTranscript.textContent = "";
 }, "micro-circle");
 abortDraft.setAttribute("aria-label", "Annuler la dictée");
 const pauseDraft = btn("■", () => {
  const draft = browserDraft;
  if (!draft) return;
  if (draft.paused) {
   beginBrowserVoice(draft.Recognition, draft.continuation, draft.text);
   return;
  }
  const rec = activeSpeech;
  activeSpeech = null;
  rec?.abort();
  ++micTicket;
  stopBrowserMeter(true);
  draft.paused = true;
  voiceState.textContent = "Dictée en pause. Vous pouvez reprendre ou lancer la recherche.";
  paintBrowserDraft(draft);
 }, "micro-circle");
 const sendDraft = btn("↑", () => {
  if (browserDraft) commitBrowserDraft(browserDraft);
 }, "primary micro-send micro-circle");
 sendDraft.setAttribute("aria-label", "Envoyer la dictée et rechercher");
 for (const b of [ abortDraft, pauseDraft, sendDraft ]) b.dataset.silence = "";
 browserControls.append(abortDraft, browserWave, pauseDraft, sendDraft);
 browserCard.append(voiceTranscript, browserControls, meterStatus);
 function paintBrowserDraft(draft) {
  browserControls.hidden = !draft;
  browserCard.classList.toggle("active", !!draft);
  if (!draft) {
   meterStatus.textContent = "";
   return;
  }
  voiceTranscript.textContent = draft.text ? "En cours : « " + draft.text + " »" : "";
  pauseDraft.textContent = draft.paused ? "▶" : "■";
  pauseDraft.setAttribute("aria-label", draft.paused ? "Reprendre la dictée" : "Mettre la dictée en pause");
  sendDraft.disabled = !draft.text.trim();
 }
 function stopBrowserMeter(freeze = false) {
  stopBrowserLevel?.();
  stopBrowserLevel = null;
  if (!freeze) for (const bar of liveBars) bar.style.setProperty("--peak", ".10");
  meterStatus.textContent = "";
 }
 function clearBrowserDraft() {
  browserDraft = null;
  stopBrowserMeter();
  paintBrowserDraft(null);
 }
 async function startBrowserMeter(draft) {
  let stream;
  const valid = () => browserDraft === draft && !draft.paused && draft.current();
  try {
   if (androidSpeech(navigator) || /iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    if (valid()) {
     browserWave.classList.add("level-unavailable");
     meterStatus.textContent = "La dictée du navigateur garde le micro sur cet appareil.";
    }
    return;
   }
   browserWave.classList.remove("level-unavailable");
   if (!levelContext || !navigator.mediaDevices?.getUserMedia) throw Error();
   stream = await navigator.mediaDevices.getUserMedia({
    audio: {
     echoCancellation: {
      ideal: true
     },
     noiseSuppression: {
      ideal: true
     },
     autoGainControl: false
    }
   });
   if (!valid()) {
    stream.getTracks().forEach(track => track.stop());
    return;
   }
   if (levelContext.state === "suspended") await levelContext.resume();
   if (!valid()) {
    stream.getTracks().forEach(track => track.stop());
    return;
   }
   const levels = liveBars.map(() => .1);
   const disconnect = attachLevelMeter(levelContext, stream, level => {
    if (!valid()) return;
    levels.shift();
    levels.push(level);
    liveBars.forEach((bar, i) => bar.style.setProperty("--peak", levels[i].toFixed(2)));
   });
   stopBrowserLevel = () => {
    try {
     disconnect();
    } finally {
     stream.getTracks().forEach(track => track.stop());
    }
   };
   for (const track of stream.getAudioTracks()) track.addEventListener("ended", () => {
    if (valid()) {
     stopBrowserMeter();
     meterStatus.textContent = "Niveau du micro indisponible. La dictée peut continuer.";
    }
   }, {
    once: true
   });
  } catch {
   stream?.getTracks().forEach(track => track.stop());
   if (valid()) meterStatus.textContent = "Niveau du micro indisponible sur ce navigateur. La dictée peut continuer.";
  }
 }
 const localVoice = btn(L("Essayer sur cet appareil", null, "Try on this device"), () => {
  astraSelected = false;
  browserDictationChoice = "local";
  localVoice.hidden = true;
  toggleSearchMic();
 });
 localVoice.hidden = true;
 const waveform = mk("div", null, "mic-waveform");
 waveform.hidden = true;
 waveform.setAttribute("aria-hidden", "true");
 const bars = Array.from({
  length: 19
 }, () => {
  const bar = mk("i");
  waveform.append(bar);
  return bar;
 });
 let levelContext = null;
 const resetBars = () => bars.forEach(bar => bar.style.setProperty("--peak", ".1"));
 function armLevelMeter() {
  try {
   const Context = window.AudioContext || window.webkitAudioContext;
   if (!Context) return;
   if (!levelContext || levelContext.state === "closed") levelContext = new Context;
   if (levelContext.state === "suspended") void levelContext.resume().catch(() => {});
  } catch {}
 }
 function startMeter(h, stream) {
  if (!levelContext) return;
  const levels = bars.map(() => .1);
  try {
   h.stopMeter = attachLevelMeter(levelContext, stream, (level, rms) => {
    if (held !== h || !h.ready || h.released || h.paused) return;
    levels.shift();
    levels.push(level);
    bars.forEach((bar, i) => bar.style.setProperty("--peak", levels[i].toFixed(2)));
    if (h.automatic && h.detect) {
     const outcome = h.detect(performance.now() - h.startedAt, rms);
     if (outcome === "submit") releaseHeld(); else if (outcome === "timeout") {
      closeDialogue();
      cancelHeld();
      retryVoice.hidden = false;
      info(L("Rien entendu.", "N ma kuma mɛn."));
      void speak(h.continuation ? "followQuiet" : "handsFreeQuiet");
     }
    }
   });
  } catch {}
 }
 function endMeter(h) {
  h.stopMeter?.();
  h.stopMeter = null;
  waveform.hidden = true;
  resetBars();
 }
 const stopVoice = btn(L("Fermer le micro", "Mikoro datugu"), () => {
  micRetries = 0;
  const rec = activeSpeech;
  activeSpeech = null;
  if (rec) {
   try {
    rec.abort();
   } catch {}
  }
  cancelPendingMic();
 }, "primary");
 stopVoice.hidden = true;
 const voiceTools = mk("div", null, "handsfree");
 if (simple && recipeTools) {
  const auto = btn(L(handsFree ? "Micro automatique : activé" : "Activer le micro guidé", handsFree ? "Mikoro dayɛlɛ" : "Mikoro labɛn"), () => {
   if (handsFree) {
    handsFree = false;
    replayArmed = false;
    auto.setAttribute("aria-pressed", "false");
    auto.textContent = L("Activer le micro guidé", "Mikoro labɛn");
    if (!stopVoice.hidden) stopVoice.click();
    return;
   }
   handsFree = true;
   replayArmed = true;
   startListening("service", true);
   if (handsFree) {
    auto.setAttribute("aria-pressed", "true");
    auto.textContent = L("Désactiver le micro guidé", "Mikoro datugu");
   }
  });
  auto.setAttribute("aria-pressed", String(handsFree));
  voiceTools.append(auto, btn(L("Choisir un résultat à la voix", "Nimɔrɔ fɔ ka sugandi"), () => {
   if (!choicesFound.length) {
    info(L("Aucun résultat à choisir.", "Baarakɛla si ma sɔrɔ."));
    return;
   }
   startListening("result");
  }));
 }
 if (fullDemo && recipeTools) {
  const voiceExample = mk("details", null, "voice-phrase-fixture");
  const testLine = mk("div", null, "row");
  const phrase = mk("input");
  phrase.maxLength = 140;
  phrase.id = "voice-phrase-fixture";
  const phraseLabel = mk("label", "Phrase de test sans micro");
  phraseLabel.htmlFor = phrase.id;
  testLine.append(phraseLabel, phrase, btn("Tester la réponse vocale", () => {
   if (!phrase.value.trim()) return;
   voiceContext = "service";
   receiveWords(phrase.value.trim());
  }));
  voiceExample.append(mk("summary", "Tester une phrase de recherche"), testLine);
  voiceTools.append(voiceExample);
 }
 const retryVoice = btn(L("Parler à nouveau", "Kuma tuguni", "Speak again"), () => {
  voice.focus({
   preventScroll: true
  });
  toggleSearchMic();
 });
 retryVoice.hidden = true;
 const manualTools = mk("div", null, "micro-actions");
 manualTools.hidden = true;
 const cancelManual = btn("×", cancelHeld, "micro-circle");
 cancelManual.setAttribute("aria-label", L("Annuler le vocal", "Kuma dabila"));
 const pauseVoice = btn("▪", togglePause, "micro-circle");
 function setPauseLabel(paused) {
  pauseVoice.textContent = paused ? "▶" : "▪";
  pauseVoice.title = L(paused ? "Reprendre" : "Pause", paused ? "Segi ka kuma" : "A dabɔ dɔɔni");
  pauseVoice.setAttribute("aria-label", pauseVoice.title);
 }
 setPauseLabel(false);
 const sendVoice = btn("↑", releaseHeld, "primary micro-send micro-circle");
 sendVoice.setAttribute("aria-label", L("Envoyer et rechercher", "A ci ka ɲini"));
 sendVoice.title = sendVoice.getAttribute("aria-label");
 const voiceDraftLabel = mk("span", L("Vocal prêt", "Kuma labɛnna"), "voice-draft-label");
 voiceDraftLabel.hidden = true;
 manualTools.append(cancelManual, waveform, voiceDraftLabel, pauseVoice, sendVoice);
 voiceTools.append(voiceState, browserCard, manualTools, retryVoice, localVoice);
 let held = null;
 function holdHint() {
  if (!guest && !micAuthorized() && !panel.open && !radarRunning) {
   showMicAccess(holdHint);
   return;
  }
  if (!guest && !gpsReady()) {
   requireGps(true);
   return;
  }
  voiceState.textContent = simple ? L("Maintiens Parler, puis relâche pour analyser.", "I bolo to Kuma kan, o kɔ a bɔ.", "Hold Speak, then release to recognize.") : L("Touche le micro ou maintiens-le pour dicter.", "Mikoro digi ka kuma, walima i bolo to a kan.");
  if (!radarRunning && !held && !listening && !activeSpeech) void speak("holdSearch");
 }
 function cueMic(name) {
  if (!muted) interfaceSound.jouer(name);
 }
 function tapRecord() {
  if (held?.manual) {
   if (!held.ready) cancelHeld(); else if (!held.released) togglePause();
   return;
  }
  beginHeld(true);
 }
 function togglePause() {
  const h = held;
  if (!h?.manual || !h.ready || h.released || h.atLimit || !h.capture) return;
  if (h.paused) {
   if (!h.capture.resume()) return;
   h.paused = false;
   h.stream?.getAudioTracks().forEach(t => t.enabled = true);
   setPauseLabel(false);
   cueMic("microOuvert");
   voiceState.textContent = L("Parle, puis envoie avec la flèche.", "Kuma, o kɔ a ci.");
  } else {
   if (!h.capture.pause()) return;
   h.paused = true;
   h.stream?.getAudioTracks().forEach(t => t.enabled = false);
   resetBars();
   setPauseLabel(true);
   cueMic("microFerme");
   voiceState.textContent = L("En pause. Reprends ou envoie avec la flèche.", "A dabɔra. Segi ka kuma walima a ci.");
  }
 }
 function clearHeld(h) {
  if (held !== h) return false;
  held = null;
  clearTimeout(h.limit);
  endMeter(h);
  h.stream?.getTracks().forEach(t => t.stop());
  setSearchMic(false);
  stopVoice.hidden = true;
  manualTools.hidden = true;
  voiceDraftLabel.hidden = true;
  voiceState.textContent = "";
  return true;
 }
 function cancelHeld() {
  const h = held;
  if (!h) return;
  h.capture?.cancel();
  clearHeld(h);
  if (h.automatic && simple && gpsReady()) retryVoice.hidden = false;
 }
 function prepareVoiceDraft(h) {
  if (held !== h || h.released || h.finishing || !h.ready) return;
  h.finishing = true;
  h.atLimit = true;
  clearTimeout(h.limit);
  endMeter(h);
  setSearchMic(false);
  stopVoice.hidden = true;
  h.capture.stop();
  cueMic("microFerme");
 }
 function showVoiceDraft(h, clip) {
  h.draft = clip;
  manualTools.classList.remove("mic-hold");
  manualTools.classList.add("mic-ready");
  manualTools.hidden = false;
  voiceDraftLabel.hidden = false;
  voiceState.textContent = L("Vocal prêt. Recherche automatique, ou appuie sur ↑.", "Kuma labɛnna. Ɲinini bɛ daminɛ a yɛrɛ ma.", "Voice ready. Searching automatically, or press ↑ to send now.");
  h.limit = setTimeout(() => {
   if (held === h && gpsReady()) releaseHeld();
  }, 1500);
 }
 function releaseHeld() {
  const h = held;
  if (!h || h.released) return;
  if (!h.ready) {
   cancelHeld();
   holdHint();
   return;
  }
  h.released = true;
  endMeter(h);
  setSearchMic(false);
  manualTools.hidden = true;
  voiceState.textContent = L("Analyse de la demande…", "Ɲinini bɛ lajɛla…");
  if (h.draft) {
   submitClip(h, h.draft);
   return;
  }
  if (!h.atLimit) h.capture.stop();
  cueMic("microFerme");
 }
 function submitClip(h, clip) {
  if (!h.released || !gpsReady() || h.turn !== turn || !clearHeld(h)) return;
  listening = true;
  void evaluateSpoken(clip, h.turn, false, h.language, h.continuation, h.usesAstra);
 }
 function beginHeld(manual = false, automatic = false, granted = null, continuation = null, cue = "gpsService", afterBeep = false) {
  if (held || listening || activeSpeech || radarRunning || document.hidden || panel.open) {
   granted?.stream.getTracks().forEach(t => t.stop());
   return;
  }
  if (guest) {
   granted?.stream.getTracks().forEach(t => t.stop());
   search(true);
   return;
  }
  if (!micAuthorized()) {
   granted?.stream.getTracks().forEach(t => t.stop());
   showMicAccess(holdHint);
   return;
  }
  if (!gpsReady()) {
   granted?.stream.getTracks().forEach(t => t.stop());
   requireGps(true);
   return;
  }
  const language = pref.lang;
  micRetries = 0;
  voiceContext = "service";
  retryVoice.hidden = true;
  void sweepSound.prepare().catch(() => {});
  playing?.pause();
  window.speechSynthesis?.cancel();
  armLevelMeter();
  const h = {
   turn: turn,
   manual: manual,
   automatic: automatic,
   language: language,
   continuation: continuation,
   usesAstra: astraSelected,
   ready: false,
   released: false,
   paused: false
  };
  held = h;
  setSearchMic(true);
  if (automatic) stopVoice.hidden = false;
  voiceState.textContent = L("Ouverture du micro…", "Mikoro bɛ dayɛlɛla…");
  const maxManual = () => {
   if (held !== h || h.released) return;
   if (h.automatic) {
    if (h.ready) releaseHeld(); else cancelHeld();
    return;
   }
   if (!h.ready) {
    cancelHeld();
    return;
   }
   h.atLimit = true;
   endMeter(h);
   pauseVoice.disabled = true;
   voiceState.textContent = h.manual ? L("Limite atteinte. Envoie avec la flèche ou annule.", "A sera dan na. A ci walima a dabila.") : L("Limite atteinte. Relâche pour rechercher.", "A sera dan na. I bolo bɔ mikoro kan.");
   h.capture.stop();
   cueMic("microFerme");
  };
  h.limit = setTimeout(maxManual, 2e4);
  const current = () => held === h && h.turn === turn && gpsReady();
  const fail = error => {
   if (!current()) return;
   cancelHeld();
   const issue = microphoneIssue(error);
   if (issue === "denied" || issue === "context") {
    if (language === "bm") bmConsent = false; else frConsent = false;
    if (continuation) {
     info(micErrorMessage(error));
     return;
    }
    showMicAccess(automatic ? input => beginHeld(false, true, input) : holdHint, error, automatic);
   } else info(micErrorMessage(error));
  };
  if (!window.MediaRecorder) {
   granted?.stream.getTracks().forEach(t => t.stop());
   fail({
    name: "NotSupportedError"
   });
   return;
  }
  void (granted ? Promise.resolve(granted) : openMicrophone()).then(async ({stream: stream, track: track}) => {
   if (!current()) {
    stream.getTracks().forEach(t => t.stop());
    return;
   }
   h.stream = stream;
   track.addEventListener("ended", () => {
    if (current() && !h.released) fail({
     name: "NotReadableError"
    });
   }, {
    once: true
   });
   if (automatic) {
    if (!continuation && cue === "micGpsReady") await announceMicGps(current); else if (!continuation && cue) await speak(cue);
    if (!current()) return;
    clearTimeout(h.limit);
    h.limit = setTimeout(maxManual, 12e3);
    h.detect = handsFreeUtterance();
    h.startedAt = performance.now();
   }
   startMeter(h, stream);
   h.capture = capture(stream, clip => {
    if (!current()) return;
    if (h.atLimit && !h.released) {
     if (h.automatic) showVoiceDraft(h, clip); else h.draft = clip;
     return;
    }
    submitClip(h, clip);
   }, () => {
    if (current()) {
     cancelHeld();
     info(L("Vocal vide. Réessaie après le premier bip.", "Kuma ma mɛn. A fɔ tuguni."));
    }
   });
   h.ready = true;
   waveform.hidden = !h.stopMeter;
   resetBars();
   setSearchMic(true);
   stopVoice.hidden = manual;
   manualTools.classList.remove("mic-ready");
   manualTools.classList.toggle("mic-hold", !manual);
   manualTools.hidden = false;
   voiceDraftLabel.hidden = true;
   pauseVoice.disabled = false;
   setPauseLabel(false);
   voiceState.textContent = automatic ? L("Je t’écoute. Dis le service que tu cherches.", "Kuma. I bɛ baara min ɲini, o fɔ.", "Listening. Say the service you need.") : manual ? L("Parle, puis envoie avec la flèche.", "Kuma, o kɔ a ci.") : L("Parle, puis relâche le micro.", "Kuma, o kɔ i bolo bɔ mikoro kan.");
   if (!afterBeep) cueMic("microOuvert");
  }).catch(fail);
 }
 async function evaluateSpoken(clip, token, isExample = false, language = "bm", continuation = null, astraAuthorized = false) {
  info(isExample ? "Analyse locale de l’extrait fictif…" : "Analyse du métier dans ce navigateur…");
  const ticket = micTicket;
  try {
   const valid = () => turn === token && ticket === micTicket;
   const samples = await voicePcm(clip);
   if (!valid()) return;
   const whisper = requested => () => recognizeWhisperPcm(samples, {
    language: requested,
    onPhase: event => {
     if (!valid()) return;
     if (event.phase === "loading") info(L("Chargement du modèle vocal : ", "Kuma fɛn bɛ don. ", "Loading the speech model: ") + event.progress + " %");
     if (event.phase === "transcribing") info(L("Analyse locale de ta demande…", "Ɲinini bɛ lajɛla…", "Recognizing your request on this device…"));
    }
   });
   const bambara = () => recognizeBmPcm(samples, {
    trim: !isExample
   });
   const mixed = !isExample && (language === "fr" || language === "bm");
   const useAstra = !isExample && astraAuthorized && astraSelected;
   const remote = async () => {
    const controller = new AbortController;
    astraRequest = controller;
    info(L("Astra analyse la demande…", "Astra bɛ kuma lajɛla…", "Astra is recognizing the request…"));
    try {
     return {
      text: await recognizeAstra(samples, controller.signal),
      intent: null
     };
    } finally {
     if (astraRequest === controller) astraRequest = null;
    }
   };
   const decoded = useAstra ? await remote() : mixed ? await detectBilingualSearch({
    primary: language === "bm" ? bambara : whisper("fr"),
    secondary: language === "bm" ? whisper("fr") : bambara,
    valid: valid
   }) : {
    text: await transcribeSearchClip({
     primary: language === "bm" ? bambara : whisper(language),
     valid: valid
    }),
    intent: null
   };
   if (!valid() || !decoded) return;
   const transcript = decoded.text;
   if (!transcript.trim()) {
    if (!isExample) closeDialogue();
    if (simple && gpsReady()) retryVoice.hidden = false;
    info(L("Vocal trop court ou non reconnu.", "Kuma ma mɛn. A fɔ tuguni."));
    void speak(simple ? "handsFreeQuiet" : "holdSearch");
    return;
   }
   if (continuation) {
    const next = followUpSearch(decoded.readings ?? [ transcript ], decoded.intent ?? spokenSearch(transcript), continuation);
    if (next.kind === "stop") {
     closeDialogue();
     info(L("Recherche arrêtée. Rayon inchangé.", "Ɲinini dabilala. Janɲa ma yɛlɛma.", "Search stopped. The radius was not changed."));
     return;
    }
    if (next.kind === "ask-radius") {
     if (!queueFollowUp(continuation, "followRadius")) void speak("followRadius");
     return;
    }
    receiveWords(transcript, true, next, true);
    return;
   }
   info(isExample ? "Extrait fictif analysé sur cet appareil." : useAstra ? "Voix transcrite avec Astra." : "Voix analysée sur cet appareil.");
   if (!isExample) voiceTranscript.textContent = "J’ai entendu : « " + transcript + " ».";
   receiveWords(transcript, !isExample, decoded.intent);
   if (simple && !isExample && s.dataset.dialogue === "reformuler" && gpsReady()) retryVoice.hidden = false;
  } catch (e) {
   if (turn === token && ticket === micTicket) {
    closeDialogue();
    info(language === "fr" ? "La voix a été enregistrée, mais le moteur de dictée n’a pas pu la lire. Vérifie la connexion et réessaie." : L("Impossible d’analyser le vocal. Réessaie.", "Kuma lajɛli ma kɛ. A fɔ tuguni."));
    if (simple && gpsReady()) retryVoice.hidden = false;
    void speak("voiceUnavailable");
   }
  } finally {
   if (ticket === micTicket) listening = false;
  }
 }
 function unlock() {
  listening = false;
  listenCap = null;
  clearTimeout(voiceTimer);
  vadCleanup();
  vadCleanup = () => {};
  voice.hidden = false;
  stopVoice.hidden = true;
  voiceState.textContent = "";
 }
 function cancelPendingMic() {
  if (holdToTalk) {
   clearTimeout(holdToTalk.timer);
   holdToTalk = null;
  }
  clearBrowserDraft();
  astraRequest?.abort();
  astraRequest = null;
  closeDialogue();
  cancelHeld();
  setSearchMic(false);
  micTicket++;
  permissionStream?.getTracks().forEach(t => t.stop());
  permissionStream = null;
  listenCap?.cancel();
  playing?.pause();
  window.speechSynthesis?.cancel();
  unlock();
 }
 async function listenBambara(ask = false) {
  if (listening) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
   info("Micro indisponible ici. Choisis une icône ou un exemple fictif.");
   speak("voiceUnavailable");
   return;
  }
  const token = turn, ticket = ++micTicket;
  listening = true;
  playing?.pause();
  const former = leaveScreen;
  leaveScreen = () => {
   former();
   cancelPendingMic();
  };
  try {
   const stream = await navigator.mediaDevices.getUserMedia({
    audio: true
   });
   if (turn !== token || ticket !== micTicket || document.hidden) {
    stream.getTracks().forEach(t => t.stop());
    if (turn === token && ticket === micTicket) unlock();
    return;
   }
   permissionStream = stream;
   stopVoice.hidden = false;
   if (ask) {
    voiceState.textContent = bam.searchAsk;
    await speak("searchAsk");
   }
   if (turn !== token || ticket !== micTicket || document.hidden) {
    stream.getTracks().forEach(t => t.stop());
    if (turn === token && ticket === micTicket) unlock();
    return;
   }
   const tracks = stream.getAudioTracks();
   if (!tracks.length) throw Error("Le micro n’est pas disponible.");
   listenCap = capture(stream, clip => {
    unlock();
    listening = true;
    if (turn === token) void evaluateSpoken(clip, token);
   }, () => {
    unlock();
    if (turn === token) {
     askAgain("retryJob", true);
    }
   });
   permissionStream = null;
   voice.hidden = true;
   stopVoice.hidden = false;
   voiceState.textContent = L("Micro actif · parle maintenant", "Mikoro dayɛlɛla. Kuma.");
   try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext, ctx = new AudioCtx, analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    await ctx.resume();
    if (turn !== token || !listenCap) {
     void ctx.close();
     return;
    }
    const data = new Float32Array(1024), reached = endpoint(), start = performance.now();
    const timer = setInterval(() => {
     analyser.getFloatTimeDomainData(data);
     const rms = Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / data.length);
     if (reached(performance.now() - start, rms)) listenCap?.stop();
    }, 80);
    vadCleanup = () => {
     clearInterval(timer);
     ctx.close().catch(() => {});
    };
   } catch {}
   voiceTimer = setTimeout(() => listenCap?.stop(), 12500);
  } catch {
   if (token === turn && ticket === micTicket) {
    bmConsent = false;
    cancelPendingMic();
    info(L("Micro refusé ou indisponible. Les icônes restent accessibles.", bam.voiceUnavailable));
    speak("voiceUnavailable");
   }
  }
 }
 const recipes = mk("details");
 recipes.append(mk("summary", "Outils de recette · données fictives"));
 for (const fixture of fixtures) {
  recipes.append(btn(fixture.title, () => {
   if (simple) return prepareFixture(fixture);
   radarData = "normal";
   range.value = fixture.radius;
   cap.textContent = "Rayon : " + fixture.radius + " km";
   q.value = CATEGORIES[fixture.job].name;
   info("Scénario fictif chargé. Lance la recherche.");
  }));
 }
 recipes.append(btn("Tester l’échelle · 1 km nord, 2 km est, 5 km sud", () => {
  radarData = "echelle";
  range.value = "5";
  cap.textContent = L("Rayon : ", "Ɲinini janɲa : ") + "5 km";
  if (simple) proposeVoice("plombier 5 km", true, true); else {
   q.value = "Plomberie";
   search();
  }
 }));
 if (simple) recipes.append(btn("Analyser un extrait vocal bambara fictif", async () => {
  if (listening) return;
  const token = turn;
  listening = true;
  void sweepSound.prepare().catch(() => {});
  try {
   const data = await fetch("./assets/bam/asrPlombier.mp3");
   if (!data.ok) throw Error("Extrait de démonstration indisponible.");
   const clip = await data.blob();
   if (turn === token) {
    voiceContext = "service";
    await evaluateSpoken(clip, token, true);
   }
  } catch (e) {
   listening = false;
   if (turn === token) info(e.message);
  }
 }), btn("Simuler une demande incomprise", () => proposeVoice("je cherche j’ai une fuite dans la cuisine")), btn("Écouter l’exemple « plombier »", () => {
  speak("fixtureNear");
 }), btn("Simuler la phrase : plombier pour une fuite à 5 km", () => proposeVoice("je cherche un plombier pour réparer une fuite dans un rayon de cinq kilomètres")), btn("Simuler « couturière à 5 km »", () => proposeVoice("je cherche une couturière à cinq kilomètres")));
 const prior = leaveScreen;
 leaveScreen = () => {
  endRadarLocation();
  prior();
 };
 mountAssistantHero(m, () => {
  if (!gpsReady()) {
   requireGps(true);
   useGps.scrollIntoView({
    block: "nearest"
   });
   return;
  }
  toggleSearchMic();
  voice.scrollIntoView({
   block: "nearest"
  });
 });
 m.append(resultArea, f, voiceTools, picker, s, drawer);
 if (!realDirectory && Array.isArray(profileReturn?.demoResults) && profileReturn.demoResults.length) {
  populate(profileReturn.demoResults);
  [ ...points.querySelectorAll("button") ].find(button => button.dataset.provider === profileReturn.focusId)?.focus();
 }
 if (!simple || guest || recipeTools || !realDirectory) m.append(recipes);
 if (simple && !guest && !fullDemo && !radarIntroPlayed && !enteringWithGreeting) {
  const stamp = turn;
  queueMicrotask(() => {
   if (stamp === turn && !document.hidden && !gpsReady()) {
    radarIntroPlayed = true;
    void speak("gpsAsk");
   }
  });
 }
 runSearch = false;
 const dismissMic = () => {
  if (document.hidden) {
   playing?.pause();
   window.speechSynthesis?.cancel();
   if (activeSpeech) {
    try {
     activeSpeech.abort();
    } catch {}
   }
   if (listening || listenCap || held) cancelPendingMic();
  }
 };
 document.addEventListener("visibilitychange", dismissMic);
 const safe = leaveScreen;
 leaveScreen = () => {
  safe();
  if (levelContext) {
   void levelContext.close().catch(() => {});
   levelContext = null;
  }
  document.removeEventListener("visibilitychange", dismissMic);
 };
}

const panel = $("#panel");

panel.addEventListener("close", () => {
 if (!panel.open) {
  popupGuideStop?.();
  popupGuideStop = null;
 }
});

function popup(title, content) {
 popupGuideStop?.();
 popupGuideStop = null;
 panel.replaceChildren(mk("h2", title));
 panel.firstChild.id = "panel-title";
 const close = content.some(x => x.classList?.contains("menu-board")) ? labelledIconButton(L("Fermer", "Datugu", "Close"), () => panel.close(), "menu-fermer.svg", "menu-close") : btn(L("Fermer", "Datugu", "Close"), () => panel.close());
 if (!content.some(x => x.classList?.contains("menu-board"))) {
  close.classList.add("panel-x");
  close.textContent = "✕";
  close.setAttribute("aria-label", L("Fermer", "Datugu", "Close"));
  panel.append(close, ...content);
 } else panel.append(...content, close);
 if (!panel.open) panel.showModal();
}

const micAuthorized = () => pref.lang === "bm" ? bmConsent : frConsent;

function micErrorMessage(error) {
 const issue = microphoneIssue(error);
 return {
  context: L("Le navigateur intégré bloque le micro. Ouvre ce lien dans Chrome ou Safari, puis touche Autoriser le micro.", "Mikoro tɛ se ka baara kɛ yan. A dayɛlɛ Chrome kɔnɔ."),
  denied: L("Micro bloqué. Autorise-le dans les permissions du site ou de l’application, puis réessaie.", "Mikoro ma sɔn. Sɔn a ma ka segi ka kɛ."),
  missing: L("Aucun micro détecté sur cet appareil.", "Mikoro si ma sɔrɔ."),
  busy: L("Micro indisponible. Ferme l’autre application qui l’utilise, puis réessaie.", "Mikoro tɛ se ka baara kɛ sisan."),
  network: L("La dictée française ne répond pas. Vérifie la connexion et réessaie.", "Jɛɲɔgɔnya lajɛ ka segi ka kɛ."),
  unsupported: L("La dictée n’est pas prise en charge dans ce navigateur. Essaie Chrome ou Safari.", "Mikoro tɛ se ka baara kɛ yan. A dayɛlɛ Chrome kɔnɔ."),
  unavailable: L("Impossible d’ouvrir le micro. Réessaie dans Chrome ou Safari.", "Mikoro ma dayɛlɛ. Segi ka kɛ.")
 }[issue];
}

function showMicAccess(after, initialError, keepStream = false) {
 const title = L("Autoriser le micro", "Mikoro dayɛlɛ");
 const status = mk("p", initialError ? micErrorMessage(initialError) : L("Autorise le micro sur ce site. Rien n’est enregistré à cette étape.", "Sɔn mikoro ma yan. Kan tɛ marala."));
 status.setAttribute("role", "status");
 const note = mk("p", astraSelected ? "Si tu choisis de parler, le vocal sera envoyé à OpenAI pour transcription." : L("Ta recherche vocale est analysée sur ton appareil. Au premier usage en français ou en anglais, le modèle vocal doit se télécharger.", "Ni i bɛ bamanankan fɔ, i ka kan tɛ bɔ nin masin in kɔnɔ."));
 const allow = btn(title, async () => {
  const lang = pref.lang, stamp = turn;
  allow.disabled = true;
  try {
   const input = await openMicrophone(), {stream: stream} = input;
   const same = stamp === turn && panel.open && panel.contains(allow);
   if (!same || !keepStream) stream.getTracks().forEach(t => t.stop());
   if (!same) return;
   bmConsent = frConsent = true;
   status.textContent = L("Micro autorisé. Aucune écoute en cours.", "Mikoro sɔnna. Kan tɛ mɛnna.");
   if (after) {
    panel.close();
    after(keepStream ? input : undefined);
   }
  } catch (error) {
   if (stamp === turn && panel.contains(allow)) status.textContent = micErrorMessage(error);
  } finally {
   allow.disabled = false;
  }
 }, "primary");
 popup(title, [ status, note, allow ]);
 guideBambara("uiMic");
}

const dismiss = fn => () => {
 panel.close();
 fn();
};

function paintLanguage(lang) {
 const [, label, code] = LANGUAGES.find(([id]) => id === lang) ?? LANGUAGES[0];
 const badge = $("#languageBadge");
 badge.textContent = code;
 badge.title = L("Changer de langue", "Kan yɛlɛma", "Change language") + " : " + label;
 badge.setAttribute("aria-label", badge.title);
 document.documentElement.lang = lang;
}

function refreshPreferences() {
 paintLanguage(pref.lang);
}

function applyQuick(next) {
 const modePanel = mount.querySelector(".mode-panel");
 if (modePanel) {
  modePanel.updatePreferences(next);
  return;
 }
 pref = preferences({
  ...pref,
  ...next,
  mode: "vocal"
 });
 handsFree = false;
 replayArmed = false;
 write(key + "-mode-v7", pref);
 write(key + "-simple", simple);
 refreshPreferences();
 if (location.hash) return route();
 if (mount.querySelector(".kk-chat,.profile-card") || mount.querySelector("form.stack")) {
  info(L("Préférence appliquée aux consignes. Les libellés se mettent à jour à l’écran suivant.", "I ka kɛcogo yɛlɛmara."));
  return;
 }
 if (doorOpened && a) return dashboard();
 return start();
}

function selectLanguage() {
 const draft = mount.querySelector(".mode-panel")?.currentPreferences?.() ?? pref;
 const items = LANGUAGES.map(([lang, title, code]) => {
  const b = btn(code + " · " + title, dismiss(() => {
   if (draft.lang !== lang) applyQuick({
    lang: lang
   });
  }));
  b.setAttribute("aria-pressed", String(lang === draft.lang));
  return b;
 });
 if (draft.lang === "en") items.push(mk("p", "Voice search supports English. Some non-voice screens still use French."));
 popup(L("Langue", "Kan", "Language"), items);
 guideBambara("uiLanguage");
}

async function showAstraSettings(onEnabled) {
 const stamp = turn;
 const state = mk("p", "Vérification de l’accès à Astra…");
 state.setAttribute("role", "status");
 const docs = mk("a", "Essayer Astra dans le Playground");
 docs.href = "https://platform.openai.com/playground";
 docs.target = "_blank";
 docs.rel = "noopener noreferrer";
 const pre = [ state, docs ];
 if (astraSelected) pre.push(btn("Désactiver Astra", () => {
  astraSelected = false;
  panel.close();
 }));
 popup(L("GPT‑6.3 Astra", null, "GPT‑6.3 Astra"), pre);
 let available = false;
 try {
  available = await astraAvailable();
 } catch {}
 if (stamp !== turn || !panel.open || !panel.contains(state)) return;
 if (!available) {
  state.textContent = "Astra n’est pas activé dans KonKonKon. Un projet API OpenAI et une clé configurée sur le serveur sont nécessaires. La recherche par métier reste disponible.";
  return;
 }
 state.textContent = "Ton prochain vocal sera envoyé à OpenAI pour le transcrire, sans envoyer ta position GPS. KonKonKon ne garde pas l’enregistrement. La recherche reste soumise au métier choisi et au rayon.";
 state.after(btn("Autoriser Astra pour cette session", () => {
  astraSelected = true;
  panel.close();
  onEnabled?.();
 }, "primary"));
}

function soundPanel() {
 const desc = mk("p", "Le balayage et les signaux du radar ont leur propre volume. Les clics et les sons des icônes se règlent séparément.");
 function slider(name, getValue, setValue) {
  const label = mk("label", name + " : " + Math.round(getValue() * 100) + " %", "sound-volume-control");
  const input = mk("input");
  input.type = "range";
  input.min = 0;
  input.max = 100;
  input.value = Math.round(getValue() * 100);
  input.setAttribute("aria-label", name);
  input.oninput = () => {
   setValue(Number(input.value) / 100);
   label.firstChild.nodeValue = name + " : " + input.value + " %";
   syncSound();
  };
  label.append(input);
  return label;
 }
 const radar = slider(L("Volume du radar", null, "Radar volume"), () => radarVolume, value => {
  radarVolume = value;
  write(key + "-radar-volume", value);
 });
 const icons = slider(L("Volume des icônes", null, "Icon volume"), () => iconVolume, value => {
  iconVolume = value;
  write(key + "-icon-volume", value);
 });
 const other = slider(L("Volume des autres sons", null, "Other sound volume"), () => volume, value => {
  volume = value;
  write(key + "-volume", value);
 });
 const toggle = btn(muted ? "Activer le son" : "Couper le son", () => {
  muted = !muted;
  write(key + "-muted", muted);
  toggle.textContent = muted ? "Activer le son" : "Couper le son";
  syncSound();
 });
 toggle.dataset.silence = "";
 const radarSample = btn("Écouter le radar", () => {
  if (muted || !radarVolume) {
   feedback.textContent = "Activez le son et montez le volume du radar pour écouter.";
   return;
  }
  const clip = new Audio("./assets/sons/" + SWEEP.file);
  clip.volume = radarVolume;
  clip.play().catch(() => {
   feedback.textContent = "Lecture indisponible.";
  });
  radarSample.disabled = true;
  const stop = () => {
   clearTimeout(id);
   clip.pause();
   radarSample.disabled = false;
   panel.removeEventListener("close", stop);
  };
  const id = setTimeout(stop, 2e3);
  panel.addEventListener("close", stop, {
   once: true
  });
 });
 const examples = mk("section", null, "gesture-preview");
 const feedback = mk("p");
 feedback.setAttribute("role", "status");
 const audible = () => !muted && iconVolume > 0;
 const samples = [ [ "clic", L("Toucher", null, "Tap") ], [ "double", L("Double-clic", null, "Double-tap") ], [ "triple", L("Triple-clic", null, "Triple-tap") ], [ "maintien", L("Appui maintenu", null, "Press and hold") ] ];
 const sample = ([id, label]) => {
  const b = btn(L("Écouter : ", null, "Play: ") + label, () => {
   if (!audible()) {
    feedback.textContent = L("Activez le son et montez le volume des icônes pour écouter.", null, "Turn on sound and raise the icon volume.");
    return;
   }
   const played = interfaceSound.jouer(id);
   feedback.textContent = played ? L("Son : ", null, "Sound: ") + label : L("Aperçu sonore indisponible.", null, "Sound preview unavailable.");
  });
  b.dataset.silence = "";
  return b;
 };
 const pad = btn(L("Essayer les gestes ici", null, "Try gestures here"), () => {
  feedback.textContent = audible() ? L("Les gestes changent le son, pas le bouton.", null, "Gestures change the sound, not the button.") : L("Le son des icônes est coupé.", null, "Icon sound is off.");
 }, "gesture-pad");
 const gestureTitles = Object.fromEntries(samples);
 function showGesture(event) {
  const label = gestureTitles[event.detail];
  if (label && panel.contains(pad)) feedback.textContent = L("Geste détecté : ", null, "Gesture detected: ") + label;
 }
 pad.addEventListener("pointerdown", () => {
  document.removeEventListener("kk:effet-sonore", showGesture);
  document.addEventListener("kk:effet-sonore", showGesture);
  panel.addEventListener("close", () => document.removeEventListener("kk:effet-sonore", showGesture), {
   once: true
  });
 }, {
  once: true
 });
 examples.append(mk("h3", L("Aperçu des gestes", null, "Gesture preview")), ...samples.map(sample), pad, feedback);
 radarSample.dataset.silence = "";
 popup(L("Sons et volume", null, "Sounds and volume"), [ desc, radar, radarSample, icons, examples, other, toggle ]);
 mountRouteGuide(panel, "sounds", {
  auto: false
 });
}

function speechSettings() {
 const note = mk("p", "Selon le navigateur, la dictée peut traiter l’audio en ligne. Le traitement sur cet appareil n’envoie pas le vocal à un service de reconnaissance.");
 const status = mk("p", browserDictationChoice === "local" ? "Mode actuel : sur cet appareil." : "Mode actuel : dictée du navigateur si disponible.");
 status.setAttribute("role", "status");
 function chooseMode(mode) {
  astraSelected = false;
  browserDictationChoice = mode;
  write(key + "-voice-mode", mode);
  status.textContent = mode === "local" ? "Mode choisi : sur cet appareil." : "Mode choisi : dictée du navigateur si disponible.";
 }
 popup("Mode de dictée", [ note, status, btn("Dictée du navigateur", () => chooseMode("browser")), btn("Sur cet appareil", () => chooseMode("local")) ]);
 mountRouteGuide(panel, "dictation");
}

function applyReadableMenu() {
 document.documentElement.dataset.readableMenu = get(key + "-readable-menu", false) ? "on" : "off";
}

applyReadableMenu();

function bogolanToggles({includeSounds: includeSounds = false} = {}) {
 const b = mk("div", null, "bogolan-settings");
 const options = {
  motion: "Animations",
  haptics: "Vibrations",
  voice: "Prononcer le nom à l’appui maintenu"
 };
 if (includeSounds) {
  const l = mk("label"), sound = mk("input");
  sound.type = "checkbox";
  sound.checked = !muted;
  sound.onchange = () => {
   muted = !sound.checked;
   write(key + "-muted", muted);
   syncSound();
  };
  l.append(sound, document.createTextNode("Sons Bogolan"));
  b.append(l);
 }
 for (const [id, label] of Object.entries(options)) {
  const wrap = mk("label"), input = mk("input");
  input.type = "checkbox";
  input.checked = bogolanPrefs[id];
  input.onchange = () => {
   bogolanPrefs = {
    ...bogolanPrefs,
    [id]: input.checked
   };
   write(key + "-bogolan-v1", bogolanPrefs);
   bogolan.refresh();
  };
  wrap.append(input, document.createTextNode(label));
  b.append(wrap);
 }
 return b;
}

function bogolanSettingsPanel() {
 popup("Interactions Bogolan", [ mk("p", "Les vibrations et la prononciation se règlent séparément. La réduction des animations de l’appareil reste prioritaire."), bogolanToggles(), btn("Sons et volume", soundPanel), btn("Ouvrir la démo des interactions", dismiss(() => {
  location.hash = "bogolan-interactions";
 })), btn("Retour aux paramètres", settings) ]);
}

function showBogolanDemo() {
 const m = show("Bogolan Interaction Engine", "Démo sans action réelle. Essaie le survol, un toucher, deux ou trois clics, ou un appui maintenu.");
 m.classList.add("bogolan-demo");
 const panelName = mk("p", "Onglet Demandeur actif.");
 panelName.setAttribute("role", "status");
 const tabs = mk("div", null, "bogolan-tabs");
 tabs.setAttribute("role", "tablist");
 tabs.setAttribute("aria-label", "Exemples Demandeur et Prestataire");
 const tabButtons = [];
 const active = index => {
  tabButtons.forEach((b, i) => {
   b.setAttribute("aria-selected", String(i === index));
   b.tabIndex = i === index ? 0 : -1;
  });
  tabView.setAttribute("aria-labelledby", tabButtons[index].id);
  panelName.textContent = "Onglet " + tabButtons[index].textContent + " actif.";
 };
 [ "Demandeur", "Prestataire" ].forEach((t, index) => {
  const b = btn(t, () => active(index));
  b.setAttribute("role", "tab");
  b.id = "bogolan-tab-" + index;
  b.setAttribute("aria-controls", "bogolan-tab-view");
  b.onkeydown = e => {
   const i = {
    ArrowLeft: 1 - index,
    ArrowRight: 1 - index,
    Home: 0,
    End: 1
   }[e.key];
   if (i !== undefined) {
    e.preventDefault();
    active(i);
    tabButtons[i].focus();
   }
  };
  tabs.append(b);
  tabButtons.push(b);
 });
 const tabView = mk("div");
 tabView.id = "bogolan-tab-view";
 tabView.setAttribute("role", "tabpanel");
 tabView.append(panelName);
 active(0);
 const controls = mk("div", null, "bogolan-demo-controls"), result = mk("p", "0 action exécutée."), signal = mk("p", "Aucun effet détecté.");
 result.setAttribute("role", "status");
 signal.setAttribute("role", "status");
 let n = 0;
 for (const [name, id] of [ [ "Plomberie", "lot-66-1-plomberie.svg" ], [ "Électricité", "lot-66-2-electricite.svg" ], [ "Notifications", "lot-02-2-notifications.svg" ] ]) {
  const b = btn(name, () => {
   n++;
   result.textContent = n + " action" + (n > 1 ? "s" : "") + " exécutée" + (n > 1 ? "s" : "") + ".";
  }, "bogolan-demo-icon");
  b.prepend(photo(id));
  controls.append(b);
 }
 const watcher = new MutationObserver(records => {
  for (const item of records) {
   const g = item.target.dataset.kkGeste;
   if (g) signal.textContent = "Geste : " + ({
    clic: "clic",
    double: "double-clic",
    triple: "triple-clic",
    maintien: "appui maintenu"
   }[g] ?? g) + ".";
  }
 });
 watcher.observe(controls, {
  attributes: true,
  subtree: true,
  attributeFilter: [ "data-kk-geste" ]
 });
 const prev = leaveScreen;
 leaveScreen = () => {
  watcher.disconnect();
  prev();
 };
 const titles = [ "Agrandissement au survol", "Relief 3D", "Halo", "Rebond au clic", "Ondulation au toucher", "Double pulsation", "Triple pulsation", "Appui maintenu", "Vibration haptique", "Sons Bogolan", "Prononciation du nom", "Indicateur d’onglet", "Transition de page", "Mode jour et nuit", "Réglages indépendants" ];
 const list = mk("ol", null, "bogolan-effects-list");
 for (const t of titles) list.append(mk("li", t));
 const nav = mk("div", null, "bogolan-demo-nav");
 nav.append(btn("Basculer jour / nuit", () => $("#theme").click()), btn("Sons et volume", soundPanel), btn("Tester la transition", () => showBogolanDemo()), btn("Revenir à KonKonKon", () => {
  location.hash = "";
 }));
 m.append(controls, result, signal, tabs, tabView, bogolanToggles(), nav, mk("h2", "Les 15 effets"), list);
}

function settings() {
 const admin = btn("Configuration IA · Admin", showAssistantAdmin);
 admin.hidden = true;
 popup(L("Paramètres", "Labɛnw", "Settings"), [ admin, btn(L("Langue", "Kan", "Language"), selectLanguage), btn(L("Devise", null, "Currency"), currencySettings), btn(L("Confidentialité et autorisations", null, "Privacy and permissions"), privacySettings), btn(L("Sons et volume", null, "Sounds and volume"), soundPanel), btn("Interactions Bogolan", bogolanSettingsPanel), btn("Notifications", notificationPanel), btn("Mode de dictée", speechSettings), btn("Assistant vocal · GPT‑6.3 Astra", () => void showAstraSettings()), btn(L("Autorisation du micro", "Mikoro sɔnni", "Microphone permission"), () => showMicAccess()) ]);
 void checkAssistantAdmin(admin);
 guideBambara("uiSettings");
 mountRouteGuide(panel, "settings");
}

$("#languageBadge").onclick = selectLanguage;

refreshPreferences();

function roleHome() {
 return a?.active === "prestataire" ? showProvider() : dashboard();
}

const listTitles = {
 en_attente: "En attente",
 acceptee: "Acceptée",
 refusee: "Refusée",
 pending: "En attente",
 accepted: "Acceptée",
 declined: "Refusée"
};

function menuPage(title, description) {
 panel.close();
 const m = show(title, description);
 m.classList.add("menu-screen");
 const nav = mk("div", null, "menu-actions");
 nav.append(btn("Retour au menu", menuMain), btn("Retour à l’accueil", roleHome));
 m.append(nav);
 return m;
}

function routeRow(parent, title, caption, action = null) {
 const e = mk("article", null, "menu-list-row");
 e.append(mk("strong", title), mk("p", caption));
 if (action) e.append(btn(action[0], action[1]));
 parent.append(e);
 return e;
}

const demandLabels = {
 all: "Toutes",
 pending: "En attente",
 accepted: "Acceptées",
 declined: "Refusées"
};

const demandBadges = {
 pending: "En attente",
 accepted: "Acceptée",
 declined: "Refusée"
};

const dateOf = at => Number.isFinite(at) ? new Intl.DateTimeFormat("fr", {
 dateStyle: "medium",
 timeStyle: "short"
}).format(at) : "";

function tidyCentre(m) {
 m.classList.add("kk-centre");
 const nav = m.querySelector(".menu-actions");
 nav.replaceChildren(labelledIconButton("Retour au menu", menuMain, "menu-deconnexion.svg"), labelledIconButton("Retour à l’accueil", roleHome, "menu-services.svg"));
}

function centreFilters(root, defs, choose) {
 const group = mk("div", null, "kk-centre-filters");
 group.setAttribute("role", "group");
 group.setAttribute("aria-label", "Filtres");
 for (const [id, label] of defs) {
  const button = btn(label, () => choose(id));
  button.dataset.filter = id;
  button.setAttribute("aria-pressed", String(id === "all"));
  group.append(button);
 }
 root.append(group);
 return group;
}

function centreEmpty(icon, title, hint) {
 const empty = mk("div", null, "kk-centre-empty");
 empty.append(photo(icon), mk("strong", title), mk("p", hint));
 return empty;
}

function renderRequests(mode, root, rows) {
 const messages = mode === "messages";
 if (messages) {
  root.replaceChildren();
  if (!rows.length) root.append(mk("p", "Aucune conversation ouverte. Il faut d’abord une invitation acceptée."));
  for (const row of rows) routeRow(root, row.name, [ listTitles[row.status], dateOf(row.at) ].filter(Boolean).join(" · "), row.open ? [ "Ouvrir la conversation", row.open ] : null);
  return;
 }
 root.replaceChildren();
 const counts = demandCounts(rows), target = mk("section", null, "kk-centre-list");
 target.setAttribute("aria-label", "Demandes affichées");
 target.setAttribute("aria-live", "polite");
 const filters = centreFilters(root, Object.entries(demandLabels).map(([id, label]) => [ id, label + " · " + counts[id] ]), render);
 root.append(target);
 function render(id = "all") {
  for (const b of filters.children) b.setAttribute("aria-pressed", String(b.dataset.filter === id));
  target.replaceChildren();
  const shown = visibleDemands(rows, id);
  if (!shown.length) {
   target.append(centreEmpty("menu-demandes.svg", id === "all" ? "Aucune demande pour l’instant" : "Aucune demande dans ce filtre", id === "all" ? "Tes invitations apparaîtront ici." : "Choisis un autre filtre pour retrouver tes demandes."));
   return;
  }
  for (const row of shown) {
   const kind = demandState(row.status), card = mk("article", null, "kk-centre-row"), main = mk("div", null, "kk-centre-row-main");
   const badge = mk("span", demandBadges[kind], "kk-centre-badge");
   badge.dataset.state = kind;
   const head = mk("div", null, "kk-centre-row-title");
   head.append(mk("strong", row.name), badge);
   main.append(head, mk("p", dateOf(row.at)));
   card.append(photo("menu-profil.svg"), main);
   if (row.open && kind === "accepted") main.append(labelledIconButton("Ouvrir la conversation", row.open, "menu-messages.svg")); else if (row.details) main.append(labelledIconButton("Voir l’invitation", row.details, "menu-invitation.svg"));
   target.append(card);
  }
 }
 render();
}

function menuRequests(mode = "requests") {
 if (!a) return roleHome();
 const side = a.active, provider = side === "prestataire";
 if (mode === "requests" && provider) return showProvider("demandes");
 const titles = {
  requests: "Mes demandes",
  history: "Historique des demandes",
  messages: "Messagerie et appels"
 };
 const desc = mode === "messages" ? realDirectory ? "Les invitations sont actives dans l’aperçu privé. Les messages et les appels entre comptes ne sont pas encore connectés." : "Essai local : les messages et les appels ne sont transmis à personne." : realDirectory ? "Suivi de tes invitations dans cet espace." : "Invitations fictives conservées sur cet appareil.";
 const m = menuPage(titles[mode], desc), out = mk("div", null, "kk-centre-content");
 if (mode !== "messages") tidyCentre(m);
 m.append(out);
 if (mode === "requests") m.append(labelledIconButton("Ouvrir le radar", dashboard, "menu-radar.svg", "primary kk-centre-footer"));
 if (!realDirectory) {
  renderRequests(mode, out, exchange.conversations({
   acceptedOnly: mode === "messages"
  }));
  return;
 }
 if (mode === "messages") {
  m.append(btn(provider ? "Demandes reçues" : "Mes demandes", () => menuRequests("requests"), "primary"));
  return;
 }
 const owner = a.id, status = mk("p", null, "kk-centre-status");
 status.setAttribute("role", "status");
 m.insertBefore(status, out);
 const refresh = labelledIconButton("Actualiser", load, "menu-historique.svg", "kk-centre-refresh");
 m.insertBefore(refresh, status);
 async function load() {
  if (!m.isConnected || a?.id !== owner || a?.active !== side) return;
  refresh.disabled = true;
  status.textContent = "Chargement des demandes…";
  try {
   const {requests: requests} = await notificationsApi("list");
   if (!m.isConnected || a?.id !== owner || a?.active !== side) return;
   status.textContent = "";
   renderRequests(mode, out, requestHistory(requests, side).map(x => ({
    name: provider ? "Demande de contact" : x.alias || "Prestataire",
    at: x.created,
    status: x.state
   })));
  } catch (e) {
   if (m.isConnected) status.textContent = e.message;
  } finally {
   if (m.isConnected) refresh.disabled = false;
  }
 }
 void load();
}

function showMenuNotifications() {
 if (!a) {
  popup("Notifications", [ mk("p", "Ouvre un espace pour voir ses notifications.") ]);
  return;
 }
 const owner = a.id, side = a.active, provider = side === "prestataire";
 const m = menuPage("Notifications", realDirectory ? "Invitations et réponses liées à cet espace." : "Alertes fictives, enregistrées uniquement sur cet appareil.");
 tidyCentre(m);
 const marker = key + "-alertes-lues-" + owner + ":" + side;
 const out = mk("section", null, "kk-centre-list");
 out.setAttribute("aria-live", "polite");
 out.setAttribute("aria-label", "Notifications affichées");
 let items = [], active = "all";
 const status = mk("p", null, "kk-centre-status");
 status.setAttribute("role", "status");
 const filters = centreFilters(m, [ [ "all", "Toutes" ], [ "new", "Non lues" ] ], id => {
  active = id;
  draw();
 });
 const prefs = labelledIconButton("Paramètres des notifications", notificationPanel, "menu-parametres.svg", "kk-centre-footer");
 const mark = labelledIconButton("Tout marquer comme lu", markAll, "menu-favoris.svg");
 mark.hidden = true;
 const refresh = labelledIconButton("Actualiser", load, "menu-historique.svg");
 const bar = mk("div", null, "kk-centre-toolbar");
 bar.append(refresh, mark);
 m.insertBefore(bar, filters);
 m.append(status, out, prefs);
 const current = () => m.isConnected && a?.id === owner && a?.active === side;
 const readLocal = () => {
  const read = get(marker, []);
  return Array.isArray(read) ? read : [];
 };
 function draw() {
  const count = items.filter(x => x.unread).length;
  filters.children[0].textContent = "Toutes · " + items.length;
  filters.children[1].textContent = "Non lues · " + count;
  for (const b of filters.children) b.setAttribute("aria-pressed", String(b.dataset.filter === active));
  mark.hidden = count === 0;
  if (!realDirectory) providerBadge(); else if (count && current()) {
   const bell = $("#notifications");
   bell.classList.add("unread");
   bell.dataset.count = String(count);
   bell.setAttribute("aria-label", "Notifications (" + count + ")");
  } else if (current()) providerBadge();
  out.replaceChildren();
  const shown = items.filter(x => active === "all" || x.unread);
  if (!shown.length) {
   out.append(centreEmpty("lot-02-2-notifications.svg", active === "new" ? "Tu es à jour" : "Aucune notification pour l’instant", active === "new" ? "Aucune alerte non lue." : "Les invitations et les réponses apparaîtront ici."));
   return;
  }
  for (const item of shown) {
   const row = mk("article", null, "kk-centre-row"), main = mk("div", null, "kk-centre-row-main"), head = mk("div", null, "kk-centre-row-title");
   const badge = mk("span", item.unread ? "Non lue" : "Lue", "kk-centre-badge");
   badge.dataset.state = item.unread ? "pending" : "accepted";
   head.append(mk("strong", item.title), badge);
   main.append(head);
   if (item.detail) main.append(mk("p", item.detail));
   if (item.at) main.append(mk("p", dateOf(item.at)));
   main.append(labelledIconButton(provider ? "Voir les demandes reçues" : "Voir mes demandes", () => menuRequests("requests"), "menu-demandes.svg"));
   row.append(photo("lot-02-2-notifications.svg"), main);
   out.append(row);
  }
 }
 function markAll() {
  if (!current()) return;
  if (realDirectory) {
   const stamps = readAlertStamps(readLocal(), items.map(x => x.stamp));
   write(marker, stamps);
   const seen = new Set(readLocal());
   items = items.map(x => ({
    ...x,
    unread: !seen.has(x.stamp)
   }));
   status.textContent = items.some(x => x.unread) ? "Le navigateur n’a pas enregistré toutes les alertes lues." : "Alertes marquées comme lues sur cet appareil.";
  } else {
   try {
    exchange.markRead();
    void load();
    status.textContent = "Toutes les alertes de test sont lues.";
   } catch {
    status.textContent = "Le navigateur n’a pas enregistré les alertes lues.";
   }
  }
  draw();
 }
 async function load() {
  if (!current()) return;
  if (!realDirectory) {
   items = exchange.notices().map(n => ({
    title: n.text,
    unread: n.unread,
    at: n.at
   }));
   draw();
   return;
  }
  refresh.disabled = true;
  status.textContent = "Chargement des notifications…";
  try {
   const {requests: requests} = await notificationsApi("list");
   if (!current()) return;
   const seen = new Set(readLocal());
   items = requestHistory(requests, side).filter(r => provider ? r.state === "pending" : r.state !== "pending").map(x => {
    const stamp = alertStamp(x);
    return {
     stamp: stamp,
     title: provider ? "Nouvelle invitation" : x.state === "accepted" ? "Invitation acceptée" : "Invitation refusée",
     detail: provider ? "Voir la demande et choisir une réponse." : x.alias || "Prestataire",
     at: x.created,
     unread: !!stamp && !seen.has(stamp)
    };
   }).sort((a, b) => b.at - a.at);
   status.textContent = "";
   draw();
  } catch (e) {
   if (current()) status.textContent = e.message;
  } finally {
   if (current()) refresh.disabled = false;
  }
 }
 if (!realDirectory) {
  const refreshOnStorage = e => {
   if (e.key === "kk-v3-invitations-v1") void load();
  };
  addEventListener("storage", refreshOnStorage);
  const prev = leaveScreen;
  leaveScreen = () => {
   removeEventListener("storage", refreshOnStorage);
   prev();
  };
 }
 void load();
}

const savedKey = () => key + "-favoris-" + a?.id;

function favoriteControl(p) {
 const b = btn(null, () => {
  if (a?.active !== "demandeur") return;
  write(savedKey(), updateFavorite(get(savedKey(), []), p));
  paint();
 });
 function paint() {
  const on = get(savedKey(), []).some(x => x.id === p.id);
  b.classList.add("icon-label");
  b.replaceChildren(photo("menu-favoris.svg"), mk("span", on ? "Retirer des favoris" : "Ajouter aux favoris"));
  b.setAttribute("aria-pressed", String(on));
 }
 paint();
 return b;
}

function showFavorites() {
 if (a?.active !== "demandeur") return roleHome();
 const m = menuPage("Favoris", "Retrouve un métier sans conserver la position du prestataire.");
 const rows = get(savedKey(), []);
 if (!rows.length) m.append(mk("p", "Aucun favori. Ouvre un profil depuis le radar pour l’ajouter."));
 for (const row of rows) {
  const item = routeRow(m, row.name, row.service, [ "Rechercher ce métier", () => {
   query = DIRECTORY_TRADES[row.category] || row.service;
   dashboard();
   mount.querySelector('input[type="search"]')?.focus();
  } ]);
  item.append(btn("Retirer", () => {
   write(savedKey(), updateFavorite(get(savedKey(), []), row));
   showFavorites();
  }));
 }
}

function currencySettings() {
 const status = mk("p");
 status.setAttribute("role", "status");
 const select = mk("select");
 select.setAttribute("aria-label", "Devise d’affichage");
 for (const [id, label] of Object.entries(CURRENCIES)) select.append(new Option(label, id));
 select.value = get(key + "-currency", "XOF");
 popup("Devise", [ mk("p", "Cette préférence ne change pas le solde K-coin et ne convertit aucun montant."), select, btn("Enregistrer la devise", () => {
  write(key + "-currency", select.value);
  status.textContent = "Devise enregistrée : " + CURRENCIES[select.value] + ".";
 }, "primary"), status, btn("Retour aux paramètres", settings) ]);
}

function privacySettings() {
 const tfa = mk("label", null, "tfa-row");
 const tcb = mk("input");
 tcb.type = "checkbox";
 tcb.checked = !!get(key + "-2fa", false);
 const tst = mk("small", tcb.checked ? "Activée (simulation)" : "Désactivée");
 tcb.onchange = () => {
  write(key + "-2fa", tcb.checked);
  tst.textContent = tcb.checked ? "Activée (simulation)" : "Désactivée";
 };
 tfa.append(tcb, mk("strong", "Authentification à deux facteurs"), tst);
 popup("Sécurité", [ tfa, mk("p", "Maquette : bientôt disponible. Le code de vérification sera branché dans l’application."), mk("p", "Le GPS et le micro s’activent uniquement avec ton accord. L’icône GPS du radar demande l’autorisation au navigateur. Tu peux la retirer dans les réglages du site."), mk("p", "Sur la carte de rendez-vous, le partage est séparé et peut être arrêté à tout moment."), btn("Vérifier l’autorisation du micro", () => showMicAccess()), btn("Régler les notifications", notificationPanel), btn("Retour aux paramètres", settings) ]);
}

function showWallet() {
 const m = menuPage("Portefeuille K-coin", realDirectory ? "Le service de solde et de paiement n’est pas connecté à cet aperçu. Aucun débit ni transfert possible." : "Exemple fictif. Aucun paiement ni retrait possible.");
 if (!realDirectory) {
  const value = mk("section", null, "wallet-demo");
  value.append(mk("h2", "Solde de démonstration"), mk("strong", "12 K-coin"));
  m.append(value);
  const hist = mk("details");
  hist.append(mk("summary", "Voir l’historique de démonstration"));
  routeRow(hist, "Crédit de départ", "+12 K-coin · Exemple fictif");
  m.append(hist);
 }
 m.append(btn("Devise d’affichage", currencySettings));
}

function showAccountMenu() {
 const provider = a?.active === "prestataire";
 const m = menuPage("Accès et compte", provider ? "Espace Prestataire" : "Espace Demandeur");
 if (a) m.append(mk("p", "Pseudo de cet aperçu : " + a.pseudo));
 m.append(btn(provider ? "Gérer mon activité et ma visibilité" : "Demander l’accès Prestataire", provider ? () => showProvider() : () => accessRole("prestataire")), btn("Confidentialité et autorisations", privacySettings), btn("Changer d’espace", choose), mk("p", "La connexion à l’aperçu privé est gérée par ton compte ChatGPT."));
}

function showHelp() {
 const m = menuPage("Aide et assistance", "Retrouve les étapes à suivre sans quitter KonKonKon.");
 const entries = [ [ "Activer le GPS", "Touche l’icône GPS, puis autorise l’accès à ta position dans la fenêtre du navigateur. La démo utilise une position fictive." ], [ "Chercher au radar", "Touche la loupe, choisis un métier et règle le rayon. Lance la recherche puis ouvre un point du radar ou une fiche." ], [ "Utiliser le micro", "Touche l’icône du micro, puis accepte l’autorisation si le navigateur te la demande. Tu peux aussi écrire dans le champ." ], [ "Répondre à une demande", "Dans l’espace Prestataire, ouvre les demandes reçues puis accepte ou refuse une invitation." ] ];
 for (const [title, body] of entries) {
  const section = mk("details");
  section.append(mk("summary", title), mk("p", body));
  m.append(section);
 }
 m.append(btn("Ouvrir les paramètres", settings));
}

function openLocalisation() {
 const provider = a?.active === "prestataire";
 const page = menuPage("Localisation", provider ? "Consulte tes réglages GPS et accède à ta visibilité professionnelle." : "Vérifie ton GPS et règle le rayon utilisé pour tes recherches.");
 page.classList.add("kk-location");
 const hero = mk("div", null, "kk-location-banner");
 const intro = mk("div");
 intro.append(mk("strong", provider ? "Espace Prestataire" : "Espace Demandeur"), mk("span", fullDemo ? "Démonstration, sans GPS réel" : "Aucun partage depuis cette page"));
 hero.append(photo("gps-bogolan.svg"), intro);
 page.append(hero);
 const gpsCard = mk("section", null, "kk-location-section");
 const state = mk("p", null, "kk-location-status");
 state.setAttribute("role", "status");
 const options = mk("div", null, "kk-location-controls");
 const economy = mk("input");
 economy.type = "checkbox";
 const economyLabel = mk("label", null, "kk-location-option");
 economyLabel.append(economy, mk("span", "Économie de batterie"));
 const finder = labelledIconButton(fullDemo ? "Simuler ma position" : "Vérifier ma position", () => start(false), "gps-bogolan.svg", "primary");
 const live = labelledIconButton(fullDemo ? "Simuler le suivi local" : "Suivre ma position sur cet écran", () => start(true), "menu-radar.svg");
 const stop = labelledIconButton("Arrêter le suivi", () => controller.stop(), "menu-fermer.svg");
 const info = mk("p", fullDemo ? "Le point est fictif. Aucun accès au GPS de ton appareil." : "Seule la précision est affichée sur cet appareil. Le suivi s’arrête si tu quittes cet écran.");
 function paint({state: tag, live: live = false, accuracy: accuracy, message: message}) {
  state.dataset.state = tag;
  const text = {
   off: "GPS non utilisé sur cet écran.",
   pending: fullDemo ? "Simulation en cours…" : "En attente de ta position…",
   ready: fullDemo ? "Position fictive obtenue · précision ± " + accuracy + " m." : "Position obtenue · précision ± " + accuracy + " m.",
   error: message
  };
  state.textContent = text[tag];
  stop.hidden = !live;
 }
 const controller = fullDemo ? {
  start({live: live, denied: denied} = {}) {
   paint(denied ? {
    state: "error",
    message: locationError(1)
   } : {
    state: "ready",
    live: live,
    accuracy: 25
   });
  },
  stop() {
   paint({
    state: "off"
   });
  }
 } : privateLocationCheck(navigator.geolocation, paint, () => page.isConnected && !document.hidden);
 function start(follow) {
  controller.start({
   live: follow,
   economy: economy.checked
  });
 }
 options.append(finder, live, stop);
 if (fullDemo) options.append(btn("Simuler un refus GPS", () => controller.start({
  denied: true
 })));
 gpsCard.append(mk("h2", "Ma position"), state, options);
 if (!fullDemo) gpsCard.append(economyLabel);
 gpsCard.append(info);
 page.append(gpsCard);
 paint({
  state: "off"
 });
 const stopHidden = () => {
  if (document.hidden) controller.stop();
 };
 document.addEventListener("visibilitychange", stopHidden);
 const prior = leaveScreen;
 leaveScreen = () => {
  controller.stop(false);
  document.removeEventListener("visibilitychange", stopHidden);
  prior();
 };
 const roleCard = mk("section", null, "kk-location-section");
 page.append(roleCard);
 if (provider) {
  roleCard.append(mk("h2", "Visibilité professionnelle"), mk("p", "Tes réglages de visibilité restent distincts de cette vérification GPS. Le prestataire n’a pas de radar de recherche."), labelledIconButton("Gérer ma visibilité", () => showProvider(), "menu-profil.svg"));
 } else {
  const saved = locationRadius(get(key + "-radius", radius)), range = mk("input");
  range.type = "range";
  range.min = 0;
  range.max = 200;
  range.step = 1;
  range.value = saved;
  range.id = "location-radius";
  const label = mk("label", "Rayon de recherche");
  label.htmlFor = range.id;
  const amount = mk("output", saved + " km");
  amount.setAttribute("for", range.id);
  const row = mk("div", null, "kk-location-range");
  row.append(label, amount, range);
  const changed = mk("p", null, "kk-location-saved");
  changed.setAttribute("role", "status");
  range.oninput = () => {
   amount.textContent = locationRadius(range.value) + " km";
   changed.textContent = "";
  };
  roleCard.append(mk("h2", "Rayon du radar"), row, btn("Enregistrer le rayon", () => {
   const value = locationRadius(range.value);
   write(key + "-radius", value);
   radius = value;
   runSearch = false;
   changed.textContent = get(key + "-radius", null) === value ? "Rayon enregistré. Aucune recherche lancée." : "Rayon appliqué à cette session uniquement.";
  }), changed, labelledIconButton("Ouvrir le radar", () => dashboard(), "menu-radar.svg"));
 }
 const sharing = mk("section", null, "kk-location-section");
 sharing.append(mk("h2", "Rendez-vous et partage"), mk("p", "Le partage de position se règle séparément dans la carte de rendez-vous. Cette page ne partage rien."), labelledIconButton("Ouvrir la carte de rendez-vous", () => showMeetingMap(), "menu-rendezvous.svg"));
 page.append(sharing);
}

function simpleMenuPanel() {
 const box = mk("div", null, "bogolan-settings"), label = mk("label"), check = mk("input");
 check.type = "checkbox";
 check.checked = get(key + "-readable-menu", false);
 check.onchange = () => {
  write(key + "-readable-menu", check.checked);
  applyReadableMenu();
 };
 label.append(check, document.createTextNode("Agrandir les icônes et les libellés"));
 box.append(label);
 popup("Mode simple", [ mk("p", "Des raccourcis plus grands, sans séparer la recherche écrite et la recherche vocale."), box, btn("Retour au menu", menuMain) ]);
}

function identityMenu() {
 if (!a) return roleHome();
 const provider = a.active === "prestataire", status = a.dossier?.status;
 const m = menuPage("Vérification KYC / KYB", provider ? "Suivi de la vérification Prestataire." : "Suivi de la vérification Demandeur.");
 m.append(mk("p", !realDirectory || directDemo ? "Cet aperçu ne collecte pas de pièce d’identité. Les états de vérification sont des exemples." : "Les justificatifs d’identité ne sont pas collectés dans cet aperçu."));
 if (provider || status) routeRow(m, "Dossier Prestataire", {
  approuve: "Approuvé en recette",
  en_attente: "En attente",
  a_corriger: "À corriger"
 }[status] || "Aucun dossier");
 if (!provider && !a.verifiedProvider) m.append(btn("Ouvrir le parcours d’accès Prestataire", () => accessRole("prestataire")));
}

function supportMenu() {
 const m = menuPage("Support", "Prépare une demande sans communiquer de numéro, de document ni de clé.");
 const id = key + "-support-brouillon-" + a?.id;
 const l = mk("label", "Décris ton problème"), input = mk("textarea");
 input.rows = 4;
 input.maxLength = 600;
 input.value = get(id, "");
 l.append(input);
 const s = mk("p");
 s.setAttribute("role", "status");
 const b = btn("Enregistrer sur cet appareil", () => {
  const brief = input.value.trim();
  if (!brief) {
   s.textContent = "Écris d’abord un court message.";
   input.focus();
   return;
  }
  write(id, brief);
  s.textContent = get(id, "") === brief ? "Brouillon enregistré sur cet appareil. Aucun message envoyé." : "Le navigateur n’a pas enregistré le brouillon.";
 }, "primary");
 m.append(l, b, s, btn("Lire l’aide", showHelp));
}

function menuNotes(section) {
 const content = {
  referral: [ "Parrainage", "Aucun code de parrainage actif ni récompense versée dans cet aperçu." ],
  terms: [ "Conditions", "L’aperçu sert aux essais. N’y dépose ni document d’identité ni donnée bancaire. Les conditions de lancement ne sont pas publiées ici." ],
  about: [ "À propos", "KonKonKon rapproche les demandeurs et les prestataires par métier et distance. La démo utilise des profils fictifs." ]
 };
 const [title, msg] = content[section];
 menuPage(title, msg);
}

function serviceMenu() {
 const m = menuPage(a?.active === "prestataire" ? "Mes prestations" : "Mes services", "Retrouve les demandes et les échanges qui précèdent une prestation.");
 m.append(btn(a?.active === "prestataire" ? "Demandes reçues" : "Mes demandes", () => menuRequests("requests"), "primary"), btn("Conversations acceptées", () => menuRequests("messages")), btn("Historique des demandes", () => menuRequests("history")));
}

function callsMenu() {
 const m = menuPage("Appels", realDirectory ? "Les appels en direct ne sont pas encore raccordés." : "Démo locale · Aucun numéro, micro ni caméra utilisés.");
 m.classList.add("calls-page");
 if (realDirectory) {
  m.append(labelledIconButton("Ouvrir la messagerie", () => menuRequests("messages"), "menu-messages.svg", "primary"));
  return;
 }
 const identity = () => a?.id && a?.active ? a.id + ":" + a.active : "";
 const owner = identity(), storage = key + "-appels-recette-" + owner;
 if (!owner) return backHomeCalls(m);
 const getContacts = () => identity() === owner ? exchange.conversations({
  acceptedOnly: true
 }) : [];
 const screen = mk("section", null, "kk-call-screen");
 screen.hidden = true;
 const history = mk("section", null, "kk-call-list");
 history.setAttribute("aria-live", "polite");
 const controls = mk("div", null, "kk-call-filters");
 const search = mk("input");
 search.type = "search";
 search.placeholder = "Rechercher un contact";
 search.setAttribute("aria-label", search.placeholder);
 const select = mk("select");
 select.setAttribute("aria-label", "Filtrer le type d’appel");
 for (const [v, t] of [ [ "tous", "Tous les appels" ], [ "entrant", "Entrants" ], [ "sortant", "Sortants" ], [ "manque", "Manqués" ], [ "refuse", "Refusés" ], [ "echoue", "Échoués" ] ]) select.append(new Option(t, v));
 const period = mk("select");
 period.setAttribute("aria-label", "Filtrer la période");
 for (const [v, t] of [ [ "0", "Toute période" ], [ "7", "7 derniers jours" ], [ "30", "30 derniers jours" ] ]) period.append(new Option(t, v));
 controls.append(search, select, period);
 search.oninput = select.onchange = period.onchange = renderHistory;
 const status = mk("p", null, "kk-call-feedback");
 status.setAttribute("role", "status");
 const missed = mk("strong");
 missed.setAttribute("aria-live", "polite");
 const tile = mk("div", null, "kk-call-toolbar");
 tile.append(labelledIconButton("Tester un appel entrant", () => openCall({
  name: "Awa Démo",
  id: null
 }, "entrant"), "menu-telephone.svg", "primary"), labelledIconButton("Ouvrir la messagerie", () => menuRequests("messages"), "menu-messages.svg"));
 const contacts = mk("details", null, "kk-call-contacts");
 contacts.append(mk("summary", "Appeler un contact autorisé"));
 const list = mk("div", null, "kk-call-chips");
 contacts.append(list);
 for (const c of getContacts()) list.append(labelledIconButton(c.name, () => openCall(c, "sortant"), "menu-profil.svg"));
 if (!list.children.length) list.append(mk("p", "Les contacts apparaissent après acceptation de l’invitation."));
 const formatter = new Intl.DateTimeFormat("fr", {
  dateStyle: "short",
  timeStyle: "short"
 });
 const ownRows = () => {
  const v = get(storage, []);
  return Array.isArray(v) ? v : [];
 };
 function renderHistory() {
  const rows = [ ...ownRows(), ...getContacts().flatMap(c => c.calls.map(at => ({
   at: at,
   id: c.id,
   name: c.name,
   kind: "audio",
   direction: "sortant",
   result: "termine"
  }))) ];
  missed.textContent = rows.filter(x => x.result === "manque").length + " appel(s) manqué(s)";
  const filtered = callList(rows, {
   filter: select.value,
   search: search.value,
   since: period.value === "0" ? 0 : Date.now() - Number(period.value) * 864e5
  });
  history.replaceChildren();
  for (const row of filtered) {
   const detail = mk("p", (row.direction === "entrant" ? "Entrant" : "Sortant") + " · " + (row.kind === "video" ? "Vidéo" : "Audio") + " · " + (CALL_STATES[row.result] ?? "Simulé") + " · " + formatter.format(row.at) + (row.duration === null || row.duration === undefined ? "" : " · " + row.duration + " s"));
   const contact = getContacts().find(c => c.id === row.id);
   const content = mk("div", null, "kk-call-row");
   content.append(photo("menu-telephone.svg"), mk("div"));
   content.lastElementChild.append(mk("strong", row.name), detail);
   if (contact) content.lastElementChild.append(labelledIconButton("Rappeler en démo", () => openCall(contact, "sortant"), "menu-telephone.svg"), labelledIconButton("Conversation", contact.open, "menu-messages.svg"));
   history.append(content);
  }
  if (!history.children.length) history.append(mk("p", rows.length ? "Aucun appel ne correspond aux filtres." : "Aucun appel de démonstration."));
 }
 let model = null, target = null, timer = null;
 const stopTimer = () => {
  clearInterval(timer);
  timer = null;
 };
 const prev = leaveScreen;
 leaveScreen = () => {
  stopTimer();
  prev();
 };
 function openCall(contact, direction) {
  if (identity() !== owner || model && model.phase !== "fini") return;
  if (direction === "sortant" && !getContacts().some(c => c.id === contact.id)) return;
  target = contact;
  const choice = mk("select");
  choice.setAttribute("aria-label", "Mode d’appel de test");
  choice.append(new Option("Audio", "audio"), new Option("Vidéo simulée", "video"));
  function start() {
   if (identity() !== owner || direction === "sortant" && !getContacts().some(c => c.id === contact.id)) return;
   model = beginCall({
    direction: direction,
    kind: choice.value,
    at: Date.now()
   });
   paintCall();
  }
  if (direction === "entrant") {
   start();
   return;
  }
  screen.replaceChildren(mk("h2", "Confirmer l’appel de test"), mk("p", contact.name + " · aucun appel réel"), choice, labelledIconButton("Lancer la simulation", start, "menu-telephone.svg", "primary"), btn("Annuler", () => {
   screen.hidden = true;
   screen.replaceChildren();
  }));
  screen.hidden = false;
  screen.querySelector("select")?.focus();
 }
 function paintCall() {
  stopTimer();
  screen.hidden = false;
  const active = model.phase === "actif", inbound = model.phase === "entrant";
  const title = mk("h2", active ? "Appel simulé en cours" : inbound ? "Appel entrant de test" : "Appel sortant de test");
  const duration = mk("output", null, "kk-call-duration");
  screen.replaceChildren(title, mk("p", target.name + " · " + (model.kind === "video" ? "Vidéo sans caméra" : "Audio sans microphone")));
  const step = on => {
   if (identity() !== owner) return;
   const next = nextCall(model, on, Date.now());
   if (next === model) return;
   model = next;
   if (next.phase === "fini") {
    stopTimer();
    write(storage, [ ...ownRows(), {
     id: target.id,
     name: target.name,
     direction: next.direction,
     kind: next.kind,
     at: next.at,
     result: next.result,
     duration: next.duration
    } ].slice(-100));
    screen.replaceChildren();
    screen.hidden = true;
    renderHistory();
    status.textContent = "Appel de test : " + CALL_STATES[next.result] + ".";
    return;
   }
   paintCall();
  };
  const action = (text, id, icon, cls) => labelledIconButton(text, () => step(id), icon, cls);
  if (active) {
   const tick = () => {
    duration.textContent = Math.floor(Math.max(0, Date.now() - model.started) / 1e3) + " s";
   };
   tick();
   timer = setInterval(tick, 250);
   const mute = action(model.mute ? "Réactiver le micro simulé" : "Couper le micro simulé", "couper", "mode-vocal-bogolan.svg");
   mute.setAttribute("aria-pressed", String(model.mute));
   screen.append(duration, mute, action("Raccrocher", "raccrocher", "menu-fermer.svg", "primary"));
  } else if (inbound) screen.append(action("Décrocher", "accepter", "menu-telephone.svg", "primary"), action("Refuser", "refuser", "menu-fermer.svg"), btn("Simuler un appel manqué", () => step("manquer"))); else screen.append(action("Simuler le décrochage", "accepter", "menu-telephone.svg", "primary"), btn("Simuler une absence", () => step("manquer")), btn("Simuler un échec", () => step("echouer")), action("Annuler l’appel", "annuler", "menu-fermer.svg"));
  const first = screen.querySelector("button");
  first?.focus();
 }
 m.append(tile, screen, status, contacts, missed, controls, history);
 renderHistory();
}

function backHomeCalls(m) {
 m.append(btn("Retour au radar", dashboard));
}

function reviewsMenu() {
 const provider = a?.active === "prestataire", role = provider ? "prestataire" : "demandeur";
 const m = menuPage("Avis et notes", realDirectory ? "Les avis publics ne sont pas encore raccordés." : "Démonstration locale. Aucun avis n’est publié en ligne.");
 tidyCentre(m);
 m.classList.add("kk-reviews");
 const go = () => menuRequests("requests");
 if (realDirectory || !a) {
  m.append(centreEmpty("menu-avis.svg", "Pas encore d’avis publics", "Rien n’est publié depuis cet aperçu."), labelledIconButton(provider ? "Voir les demandes reçues" : "Voir mes demandes", go, "menu-demandes.svg", "primary"));
  return;
 }
 const owner = a.id, keyReviews = key + "-avis-recette-v2-" + owner;
 const entries = () => exchange.conversations({
  acceptedOnly: true
 }).filter(eligibleReview);
 const saved = () => {
  const v = get(keyReviews, {});
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
 };
 const ownSpace = () => m.isConnected && a?.id === owner && a?.active === role;
 const summary = mk("p", null, "kk-review-summary");
 summary.setAttribute("role", "status");
 const tabs = centreFilters(m, [ [ "all", "À évaluer" ], [ "given", "Avis donnés" ], [ "received", "Avis reçus" ] ], kind => {
  current = kind;
  draw();
 });
 m.insertBefore(summary, tabs);
 const rows = mk("section", null, "kk-centre-list");
 rows.setAttribute("aria-live", "polite");
 m.append(rows);
 const legacy = get(key + "-notes-" + owner, {});
 const oldNotes = !provider ? entries().filter(row => Object.hasOwn(legacy, row.id) && /^[1-5]$/.test(String(legacy[row.id]))) : [];
 if (oldNotes.length) {
  const archives = mk("details");
  archives.append(mk("summary", "Anciennes notes de test"));
  for (const row of oldNotes) archives.append(mk("p", row.name + " · " + legacy[row.id] + " / 5"));
  m.append(archives);
 }
 let current = "all", editing = null;
 if (fullDemo && recipeTools) {
  const tools = mk("details");
  tools.append(mk("summary", "Outils de recette · Avis"), btn("Ajouter une prestation fictive clôturée", () => {
   if (!ownSpace()) return;
   exchange.seedReviewCase();
   current = "all";
   editing = null;
   draw();
  }));
  m.append(tools);
 }
 const stars = score => "★★★★★".slice(0, score) + "☆☆☆☆☆".slice(0, 5 - score);
 function draw() {
  if (!ownSpace()) return;
  const data = saved(), views = entries().map(row => ({
   row: row,
   ...reviewView(data, row, role)
  }));
  const groups = {
   all: views.filter(r => !r.own),
   given: views.filter(r => r.own),
   received: views.filter(r => r.received)
  };
  const names = {
   all: "À évaluer",
   given: "Avis donnés",
   received: "Avis reçus"
  };
  for (const b of tabs.children) {
   b.textContent = names[b.dataset.filter] + " · " + groups[b.dataset.filter].length;
   b.setAttribute("aria-pressed", String(b.dataset.filter === current));
  }
  const rated = ratingSummary(groups.received.map(x => x.received));
  summary.textContent = rated.count ? "Moyenne des avis reçus en démo : " + new Intl.NumberFormat("fr", {
   maximumFractionDigits: 1
  }).format(rated.average) + " / 5." : "Aucun avis reçu pour l’instant.";
  rows.replaceChildren();
  if (editing && current === "all") {
   const match = groups.all.find(x => x.row.id === editing);
   if (match) {
    edit(match.row);
    return;
   }
   editing = null;
  }
  if (!groups[current].length) {
   const texts = {
    all: [ "Aucune prestation à évaluer", "Un avis devient possible après la clôture d’une prestation." ],
    given: [ "Aucun avis déposé", "Tes avis de test apparaîtront ici après confirmation." ],
    received: [ "Aucun avis consultable", "Dans la démo, les avis s’affichent aux deux parties lorsque chacune a déposé le sien." ]
   };
   rows.append(centreEmpty("menu-avis.svg", ...texts[current]));
   return;
  }
  for (const {row: row, own: own, received: received} of groups[current]) {
   const card = mk("article", null, "kk-centre-row"), main = mk("div", null, "kk-centre-row-main");
   card.append(photo("menu-avis.svg"), main);
   rows.append(card);
   if (current === "all") {
    main.append(mk("strong", row.name), mk("p", "Prestation clôturée · Démo"), labelledIconButton("Évaluer la prestation", () => {
     editing = row.id;
     draw();
     rows.querySelector("input")?.focus();
    }, "menu-avis.svg", "primary"));
    continue;
   }
   const item = current === "given" ? own : received;
   main.append(mk("strong", current === "received" && item.anonymous ? "Avis anonyme" : row.name), mk("p", item.score + " / 5 · " + dateOf(item.at)));
   const graphic = mk("span", stars(item.score), "kk-review-stars");
   graphic.setAttribute("aria-hidden", "true");
   main.append(graphic);
   if (item.comment) main.append(mk("p", item.comment, "kk-review-comment"));
   if (current === "given") main.append(mk("p", received ? "Avis des deux parties disponibles dans la démo." : "Enregistré · En attente de l’avis de l’autre partie."));
  }
 }
 function edit(row) {
  const box = mk("article", null, "kk-review-edit"), title = mk("h2", "Évaluer " + row.name);
  const form = mk("form"), scale = mk("fieldset");
  scale.append(mk("legend", "Note générale de 1 à 5"));
  for (let n = 1; n <= 5; n++) {
   const label = mk("label"), radio = mk("input");
   radio.type = "radio";
   radio.name = "score";
   radio.value = n;
   radio.required = true;
   radio.setAttribute("aria-label", n + " sur 5");
   label.append(radio, mk("span", String(n)));
   scale.append(label);
  }
  const label = mk("label", "Commentaire facultatif"), comment = mk("textarea");
  comment.maxLength = 400;
  comment.rows = 3;
  label.append(comment);
  const identity = mk("label", null, "kk-review-anon"), anon = mk("input");
  anon.type = "checkbox";
  anon.checked = true;
  identity.append(anon, mk("span", "Masquer mon pseudo dans l’avis reçu"));
  const note = mk("p", "Ne saisis ni numéro, ni adresse, ni autre donnée personnelle.");
  const status = mk("p", null, "kk-centre-status");
  status.setAttribute("role", "status");
  const preview = mk("section", null, "kk-review-preview");
  preview.hidden = true;
  const submit = mk("button", "Prévisualiser", "primary");
  submit.type = "submit";
  const cancel = btn("Annuler", () => {
   editing = null;
   draw();
  });
  form.append(scale, label, identity, note, submit, cancel);
  const invalidate = () => {
   preview.hidden = true;
   preview.replaceChildren();
   status.textContent = "";
  };
  form.addEventListener("input", invalidate);
  form.onsubmit = e => {
   e.preventDefault();
   if (!ownSpace() || editing !== row.id) return;
   try {
    const data = compileReview({
     score: form.elements.score.value,
     comment: comment.value,
     anonymous: anon.checked
    });
    preview.hidden = false;
    preview.replaceChildren(mk("h3", "Aperçu de ton avis"), mk("p", data.score + " / 5 · " + (data.anonymous ? "Anonyme" : "Pseudo visible dans la démo")), mk("p", data.comment || "Sans commentaire"), btn("Confirmer l’avis de test", () => {
     if (!ownSpace() || editing !== row.id) return;
     try {
      const live = entries().find(r => r.id === row.id);
      const next = submitDemoReview(saved(), live, role, data);
      write(keyReviews, next);
      if (!reviewView(saved(), live, role).own) throw Error("Le navigateur n’a pas pu enregistrer l’avis.");
      editing = null;
      current = "given";
      draw();
      summary.textContent = "Avis de test enregistré sur cet appareil.";
     } catch (err) {
      status.textContent = err.message;
     }
    }, "primary"));
   } catch (err) {
    status.textContent = err.message;
   }
  };
  box.append(title, form, preview, status);
  rows.append(box);
 }
 draw();
}

function leaveSpace() {
 popup("Quitter mon espace", [ mk("p", "Cette action ferme ton espace KonKonKon sur cet appareil, sans supprimer tes dossiers ni déconnecter ChatGPT."), btn("Confirmer la déconnexion", dismiss(() => {
  store(null);
  directDemo = false;
  targeted = true;
  doorOpened = false;
  assistantMode = false;
  start();
 }), "primary"), btn("Retour au menu", menuMain) ]);
}

function menuMain() {
 const provider = a?.active === "prestataire" && doorOpened, signed = !!a && doorOpened;
 const switchDemo = () => {
  const next = new URL(location.href);
  next.hash = "";
  next.searchParams.set("espace", provider ? "prestataire" : "demandeur");
  if (fullDemo) next.searchParams.delete("recette"); else next.searchParams.set("recette", "demo");
  location.assign(next.href);
 };
 const routes = {
  mic: [ "Micro", dismiss(() => assistantFocus(true)), "mode-vocal-bogolan.svg" ],
  assistant: [ "Assistant vocal", dismiss(() => assistantFocus(true)), "mode-vocal-bogolan.svg" ],
  requests: [ provider ? "Demandes reçues" : "Mes demandes", dismiss(() => menuRequests("requests")), "menu-demandes.svg" ],
  notifications: [ "Notifications", showMenuNotifications, "lot-02-2-notifications.svg" ],
  messages: [ "Messagerie et appels", dismiss(() => menuRequests("messages")), "menu-messages.svg" ],
  history: [ "Historique", dismiss(() => menuRequests("history")), "menu-historique.svg" ],
  map: [ "Rendez-vous", dismiss(() => showMeetingMap()), "menu-rendezvous.svg" ],
  favorites: [ "Favoris", dismiss(showFavorites), "menu-favoris.svg" ],
  wallet: [ "Portefeuille K-coin", dismiss(showWallet), "menu-portefeuille.svg" ],
  account: [ "Accès et compte", dismiss(showAccountMenu), "menu-profil.svg" ],
  settings: [ L("Paramètres", "Labɛnw", "Settings"), settings, "menu-parametres.svg" ],
  help: [ "Aide", dismiss(showHelp), "menu-aide.svg" ],
  spaces: [ "Changer d’espace", dismiss(choose), "menu-roles.svg" ],
  gallery: [ "310 maquettes Canva", dismiss(() => goPage(page)), "menu-maquettes.svg" ],
  scenario: [ fullDemo ? "Quitter la démo" : "Tester la démo", switchDemo, fullDemo ? "menu-deconnexion.svg" : "menu-radar.svg" ],
  services: [ provider ? "Mes prestations" : "Mes services", dismiss(serviceMenu), "menu-services.svg" ],
  calls: [ "Appels", dismiss(callsMenu), "menu-telephone.svg" ],
  location: [ "Localisation", openLocalisation, "gps-bogolan.svg" ],
  reviews: [ "Avis et notes", dismiss(reviewsMenu), "menu-avis.svg" ],
  identity: [ "Vérification KYC / KYB", dismiss(identityMenu), "lot-89-2-securite.svg" ],
  referral: [ "Parrainage", dismiss(() => menuNotes("referral")), "menu-parrainage.svg" ],
  privacy: [ "Confidentialité", privacySettings, "menu-confidentialite.svg" ],
  security: [ "Sécurité", privacySettings, "menu-securite.svg" ],
  language: [ "Langue", selectLanguage, "langue-bogolan.svg" ],
  currency: [ "Devise", currencySettings, "menu-kcoin.svg" ],
  simple: [ "Mode simple", simpleMenuPanel, "menu-services.svg" ],
  theme: [ "Jour / Nuit", () => {
   $("#theme").click();
   menuMain();
  }, theme === "jour" ? "menu-nuit.svg" : "menu-jour.svg" ],
  sounds: [ "Sons et animations", () => popup("Sons et animations", [ bogolanToggles({
   includeSounds: true
  }), btn("Régler les volumes", soundPanel), btn("Retour au menu", menuMain) ]), "menu-parametres.svg" ],
  support: [ "Support", dismiss(supportMenu), "menu-support.svg" ],
  terms: [ "Conditions", dismiss(() => menuNotes("terms")), "menu-conditions.svg" ],
  about: [ "À propos", dismiss(() => menuNotes("about")), "menu-aide.svg" ],
  logout: [ "Déconnexion", leaveSpace, "menu-deconnexion.svg" ]
 };
 const labels = signed ? [ "Accès rapides", "Mes services", "Mon compte", "Personnalisation", "Assistance", "Aperçu et maquettes" ] : [ "Parcours de test" ];
 const board = mk("div", null, "menu-board");
 if (signed) {
  const monCompte = btn("", dismiss(showAccountMenu), "menu-account-banner");
  const title = mk("span");
  title.append(mk("strong", "Mon compte"), mk("small", (provider ? "Espace Prestataire" : "Espace Demandeur") + (realDirectory ? "" : " · Démonstration")));
  monCompte.append(photo("menu-profil.svg"), title);
  board.append(monCompte);
 }
 for (const [index, ids] of videoMenuGroups(provider ? "prestataire" : "demandeur", {
  signed: signed
 }).entries()) {
  const nav = mk("nav", null, "menu-grid-group");
  nav.setAttribute("aria-label", labels[index]);
  nav.append(mk("h3", labels[index]));
  const grid = mk("div", null, "menu-tile-grid");
  for (const id of ids) {
   const [title, action, icon] = routes[id];
   const b = btn("", action, "menu-tile");
   b.append(photo(icon), mk("span", title));
   grid.append(b);
  }
  nav.append(grid);
  board.append(nav);
 }
 if (signed && directDemo) board.append(labelledIconButton("Essayer l’inscription", dismiss(() => {
  const active = a.active;
  a = null;
  directDemo = false;
  welcomeMode(() => setup(active), active);
 }), "menu-inscription.svg", "menu-row-action"));
 if (signed) {
  const toggleBox = mk("section", null, "menu-inline-toggles");
  toggleBox.append(mk("h3", "Préférences d’interaction"), bogolanToggles({
   includeSounds: true
  }));
  board.append(toggleBox);
  board.append(labelledIconButton(provider ? "Retour à l’accueil" : "Retour au radar", dismiss(() => assistantFocus(false)), provider ? "menu-services.svg" : "menu-radar.svg", "primary menu-return"));
 }
 popup(provider ? "Menu Prestataire" : L("Menu KonKonKon", "KonKonKon ka kɛcogo", "KonKonKon menu"), [ board ]);
 guideBambara("uiMenu");
 mountRouteGuide(panel, "menu", {
  auto: false
 });
}

$("#navmenu").onclick = menuMain;

$("#notifications").onclick = () => {
 $("#notifications").classList.remove("unread");
 showMenuNotifications();
};

$("#flow").onclick = () => {
 if (location.hash) location.hash = ""; else if (doorOpened && a) dashboard(); else start();
};

function route() {
 if (location.hash === "#assistant-admin") return void showAssistantAdmin();
 if (location.hash === "#bogolan-interactions") return showBogolanDemo();
 const m = location.hash.match(/^#ecran-(\d{1,3})$/);
 if (m) gallery(Number(m[1])); else start();
}

addEventListener("hashchange", route);

route();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});