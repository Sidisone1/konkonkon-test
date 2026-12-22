import { gpsSubscription } from "./geometrie-radar.mjs";

import { measure } from "./modele.mjs";

const ROOT = "/api/carte", WORLD = 256, DEG = Math.PI / 180, MAX_MERCATOR = 85.051129;

const cut = (n, a, b) => Math.min(b, Math.max(a, n));

const HEX = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => x.toString(16).padStart(2, "0")).join("");

const enc = new TextEncoder, dec = new TextDecoder;

const b64 = bytes => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");

const raw = value => Uint8Array.from(atob(value.replaceAll("-", "+").replaceAll("_", "/")), x => x.charCodeAt(0));

const readKey = secret => crypto.subtle.importKey("raw", raw(secret), "AES-GCM", false, [ "encrypt", "decrypt" ]);

const context = (room, role) => enc.encode("KonKonKon-carte-v1:" + room + ":" + role);

export function readMapInvite(hash) {
 const m = String(hash).match(/^#carte=([a-f0-9]{32})\.([a-f0-9]{48})\.([A-Za-z0-9_-]{43})$/);
 return m ? {
  id: m[1],
  invite: m[2],
  key: m[3]
 } : null;
}

export function validPoint(p) {
 return !!p && [ p.lat, p.lon, p.accuracy ].every(Number.isFinite) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 && p.accuracy >= 0 && p.accuracy <= 1e5;
}

export async function protectFix(secret, room, role, point) {
 if (!validPoint(point)) throw Error("Position invalide.");
 const iv = crypto.getRandomValues(new Uint8Array(12)), key = await readKey(secret);
 const data = enc.encode(JSON.stringify([ point.lat, point.lon, Math.round(point.accuracy) ]));
 return b64(iv) + "." + b64(new Uint8Array(await crypto.subtle.encrypt({
  name: "AES-GCM",
  iv: iv,
  additionalData: context(room, role)
 }, key, data)));
}

export async function openFix(secret, room, role, ciphertext) {
 try {
  const [iv, body] = ciphertext.split("."), key = await readKey(secret);
  const [lat, lon, accuracy] = JSON.parse(dec.decode(await crypto.subtle.decrypt({
   name: "AES-GCM",
   iv: raw(iv),
   additionalData: context(room, role)
  }, key, raw(body))));
  const fix = {
   lat: lat,
   lon: lon,
   accuracy: accuracy
  };
  return validPoint(fix) ? fix : null;
 } catch {
  return null;
 }
}

const project = ({lat: lat, lon: lon}, z) => {
 const sin = Math.sin(cut(lat, -MAX_MERCATOR, MAX_MERCATOR) * DEG), size = WORLD * 2 ** z;
 return {
  x: (lon + 180) / 360 * size,
  y: (.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size
 };
};

export function mapFrame(points, width = 380, height = 280) {
 const valid = points.filter(validPoint);
 if (!valid.length) return null;
 const [a, b = a] = valid;
 for (let z = 17; z >= 1; z--) {
  const m = project(a, z), n = project(b, z), world = WORLD * 2 ** z;
  if (n.x - m.x > world / 2) n.x -= world;
  if (m.x - n.x > world / 2) n.x += world;
  if (z > 1 && (Math.abs(m.x - n.x) > width - 92 || Math.abs(m.y - n.y) > height - 88)) continue;
  const left = (m.x + n.x - width) / 2, top = (m.y + n.y - height) / 2;
  return {
   z: z,
   left: left,
   top: top,
   width: width,
   height: height,
   coords: [ m, n ].map(p => ({
    x: p.x - left,
    y: p.y - top
   }))
  };
 }
 return null;
}

const node = (tag, text, cls) => {
 const n = document.createElement(tag);
 if (text != null) n.textContent = text;
 if (cls) n.className = cls;
 return n;
};

const button = (text, fn, cls) => {
 const b = node("button", text, cls);
 b.type = "button";
 b.onclick = fn;
 return b;
};

async function api(action, data = {}) {
 const r = await fetch(ROOT, {
  method: "POST",
  credentials: "same-origin",
  cache: "no-store",
  headers: {
   "content-type": "application/json"
  },
  body: JSON.stringify({
   action: action,
   ...data
  }),
  keepalive: action === "close"
 });
 const payload = await r.json().catch(() => ({}));
 if (!r.ok) throw Object.assign(new Error(payload.error || "Serveur de carte indisponible."), {
  code: r.status
 });
 return payload;
}

export function mountMeetingMap(root, {role: role = "demandeur", invite: invite = null, onCleanup: onCleanup = () => {}, back: back = () => {}, L: L = fr => fr} = {}) {
 let active = true, session = null, stopWatch = null, clock = null, fix = null, peer = null, tiles = false;
 let waiting = false, sharing = false, requested = false, pulling = false, lastPing = 0, lastFresh = 0;
 let userJoined = false, peerAccepted = false, paired = false, errorText = "";
 const visuals = new Map;
 const status = node("p", null, "kk-map-status");
 status.setAttribute("role", "status");
 const heading = root.querySelector("h1");
 if (heading) heading.textContent = L("Carte de rendez-vous", "Bɛnyɔrɔ ja", "Meeting map");
 const board = node("div", null, "kk-map-board");
 board.setAttribute("role", "group");
 board.setAttribute("aria-label", "Positions du rendez-vous");
 const basemap = node("div", null, "kk-map-tiles"), overlay = node("div", null, "kk-map-overlay");
 board.append(basemap, overlay);
 const legend = node("div", null, "kk-map-legend"), controls = node("div", null, "kk-map-actions");
 const attr = node("a", "© OpenStreetMap contributors", "kk-map-attribution");
 attr.href = "https://www.openstreetmap.org/copyright";
 attr.target = "_blank";
 attr.rel = "noopener noreferrer";
 attr.hidden = true;
 board.append(attr);
 const note = node("p", "Les positions restent cachées tant que vous n’avez pas accepté tous les deux. Ouvrez cette carte au premier plan.", "kk-map-note");
 const roomInfo = node("section", null, "kk-map-invite"), info = node("p", null, "kk-map-message");
 info.setAttribute("role", "status");
 const tileToggle = button("Afficher les rues", () => {
  tiles = !tiles;
  visuals.clear();
  basemap.replaceChildren();
  tileToggle.textContent = tiles ? "Masquer les rues" : "Afficher les rues";
  tileToggle.setAttribute("aria-pressed", String(tiles));
  draw();
 });
 tileToggle.title = "Le fond de carte transmet la zone affichée et ton adresse IP à OpenStreetMap.";
 const stop = button("Arrêter le partage", () => void close(), "kk-map-stop");
 stop.hidden = true;
 const accept = button("Accepter le partage GPS", () => void consent(), "primary");
 accept.hidden = true;
 const go = button(invite ? "Rejoindre la carte" : "Créer un lien de rendez-vous", () => void connect(), "primary");
 const returnBtn = button("Retour", () => {
  dispose();
  back();
 });
 controls.append(go, accept, stop, returnBtn);
 const tilesHelp = node("small", "Optionnel : afficher les rues demande des images à OpenStreetMap, qui reçoit la zone affichée et ton adresse IP.");
 root.append(note, status, roomInfo, board, legend, controls, tileToggle, tilesHelp, info);
 function draw() {
  if (!active) return;
  const ps = [ fix, peer ].filter(validPoint), width = Math.max(260, board.clientWidth || 380), height = board.clientHeight || 280;
  const frame = mapFrame(ps, width, height);
  overlay.replaceChildren();
  attr.hidden = !tiles || !frame;
  if (!frame) {
   for (const img of visuals.values()) img.remove();
   visuals.clear();
   overlay.append(node("p", "Aucune position partagée.", "kk-map-placeholder"));
  } else {
   if (tiles) paintTiles(frame); else if (visuals.size) {
    visuals.clear();
    basemap.replaceChildren();
   }
   let i = 0;
   for (const [point, self] of [ [ fix, true ], [ peer, false ] ]) {
    if (!validPoint(point)) continue;
    const n = frame.coords[i++];
    const dot = node("div", self ? "Moi" : "Partenaire", "kk-map-pin " + (self ? "self" : "peer"));
    dot.style.left = n.x + "px";
    dot.style.top = n.y + "px";
    dot.title = (self ? "Ma position" : "Position du partenaire") + " · ±" + Math.round(point.accuracy) + " m";
    overlay.append(dot);
   }
  }
  legend.textContent = fix && peer ? "Distance à vol d’oiseau : " + formatDistance(measure(fix, peer).km) + " · Précision : ±" + Math.round(Math.max(fix.accuracy, peer.accuracy)) + " m" : fix ? "Ta position est visible sur la carte. En attente de l’autre position." : "";
  status.textContent = errorText || (session ? paired ? fix && peer ? "Les deux positions sont actives." : "Accord mutuel. En attente des positions…" : sharing ? "Tu as accepté. En attente de l’autre personne." : peerAccepted ? "Ton partenaire a accepté. À toi d’autoriser le partage." : userJoined ? "Votre carte est ouverte. Acceptez tous les deux." : "En attente de ton partenaire." : "Crée ou rejoins une carte privée.");
 }
 function paintTiles(f) {
  const wanted = new Set, size = 2 ** f.z;
  for (let x = Math.floor(f.left / 256); x <= Math.floor((f.left + f.width) / 256); x++) {
   for (let y = Math.floor(f.top / 256); y <= Math.floor((f.top + f.height) / 256); y++) {
    if (y < 0 || y >= size) continue;
    const k = [ f.z, x, y ].join("/");
    wanted.add(k);
    let img = visuals.get(k);
    if (!img) {
     img = node("img");
     img.alt = "";
     img.decoding = "async";
     img.width = 256;
     img.height = 256;
     img.src = "https://tile.openstreetmap.org/" + f.z + "/" + (x % size + size) % size + "/" + y + ".png";
     visuals.set(k, img);
     basemap.append(img);
    }
    img.style.left = x * 256 - f.left + "px";
    img.style.top = y * 256 - f.top + "px";
   }
  }
  for (const [key, img] of visuals) if (!wanted.has(key)) {
   visuals.delete(key);
   img.remove();
  }
 }
 const credentials = () => ({
  id: session.id,
  token: session.token
 });
 async function connect() {
  if (waiting || !active) return;
  waiting = true;
  go.disabled = true;
  errorText = "";
  info.textContent = "";
  try {
   if (!globalThis.crypto?.subtle) throw Error("Ouvre cette carte dans un navigateur sécurisé.");
   if (invite) {
    const proof = HEX(24);
    const joined = await api("join", {
     id: invite.id,
     token: invite.invite,
     proof: proof
    });
    session = {
     ...joined,
     token: proof,
     key: invite.key
    };
   } else {
    const created = await api("create", {
     role: role
    });
    session = {
     ...created,
     key: b64(crypto.getRandomValues(new Uint8Array(32)))
    };
   }
   if (!active) {
    if (session) void api("close", credentials()).catch(() => {});
    return;
   }
   stop.hidden = false;
   go.hidden = true;
   accept.hidden = false;
   if (!invite) {
    const link = new URL(location.pathname, location.origin);
    link.hash = "carte=" + session.id + "." + session.invite + "." + session.key;
    const label = node("label", "Lien privé à transmettre au partenaire");
    const box = node("input");
    box.value = link.href;
    box.readOnly = true;
    label.append(box);
    const copy = button("Copier le lien", async () => {
     try {
      await navigator.clipboard.writeText(box.value);
      info.textContent = "Lien copié.";
     } catch {
      box.select();
      info.textContent = "Copie le lien sélectionné.";
     }
    });
    roomInfo.append(label, copy, node("small", "Ce lien est valable 20 minutes, pour une seule autre personne. Ne le publie pas."));
   } else roomInfo.append(node("p", "Carte rejointe comme " + session.role + "."));
   clock = setInterval(poll, 3e3);
   void poll();
  } catch (e) {
   errorText = e.message;
   draw();
  } finally {
   waiting = false;
   go.disabled = false;
  }
 }
 async function consent() {
  if (!session || waiting || sharing || !active) return;
  if (!navigator.geolocation) {
   errorText = "La localisation GPS est indisponible sur cet appareil.";
   draw();
   return;
  }
  waiting = true;
  accept.disabled = true;
  errorText = "";
  try {
   await api("accept", credentials());
   if (!active) return;
   sharing = true;
   accept.hidden = true;
   void poll();
  } catch (e) {
   errorText = e.message;
  } finally {
   waiting = false;
   accept.disabled = false;
   draw();
  }
 }
 function readGps() {
  if (stopWatch || !paired || !active || document.hidden) return;
  stopWatch = gpsSubscription(navigator.geolocation, {
   allowed: () => active && paired,
   onPosition: p => {
    if (document.hidden || !validPoint(p)) return;
    lastFresh = Date.now();
    fix = p;
    errorText = "";
    draw();
    void publish();
   },
   onError: e => {
    if (e.code === 1) {
     errorText = "Localisation refusée. Le partage est fermé.";
     void close(false);
    } else {
     fix = null;
     draw();
    }
   }
  });
 }
 async function publish() {
  if (!active || !paired || !session || !validPoint(fix) || Date.now() - lastPing < 2400 || Date.now() - lastFresh > 15e3) return;
  const keep = session;
  lastPing = Date.now();
  try {
   const payload = await protectFix(keep.key, keep.id, keep.role, fix);
   if (!active || session !== keep || !paired || document.hidden) return;
   await api("fix", {
    id: keep.id,
    token: keep.token,
    payload: payload
   });
  } catch (e) {
   if (active && session === keep) {
    errorText = e.message;
    draw();
   }
  }
 }
 function refreshStationary() {
  if (requested || !paired || !active || !stopWatch || Date.now() - lastFresh < 5500) return;
  requested = true;
  navigator.geolocation.getCurrentPosition(({coords: coords}) => {
   requested = false;
   if (!active || !paired || document.hidden) return;
   const p = {
    lat: coords.latitude,
    lon: coords.longitude,
    accuracy: coords.accuracy
   };
   if (validPoint(p)) {
    fix = p;
    lastFresh = Date.now();
    void publish();
    draw();
   }
  }, () => {
   requested = false;
   if (Date.now() - lastFresh > 15e3) {
    fix = null;
    draw();
   }
  }, {
   enableHighAccuracy: true,
   maximumAge: 4e3,
   timeout: 8e3
  });
 }
 async function poll() {
  if (!active || !session || pulling || document.hidden) return;
  pulling = true;
  const keep = session;
  try {
   const next = await api("state", credentials());
   if (!active || session !== keep) return;
   userJoined = next.joined;
   peerAccepted = next.peerOn;
   sharing = next.selfOn;
   paired = next.both;
   errorText = "";
   if (paired) {
    readGps();
    refreshStationary();
    void publish();
   }
   const other = keep.role === "demandeur" ? "prestataire" : "demandeur";
   const point = next.peerPayload ? await openFix(keep.key, keep.id, other, next.peerPayload) : null;
   if (!active || session !== keep) return;
   peer = point;
   draw();
  } catch (e) {
   if (!active || session !== keep) return;
   peer = null;
   errorText = e.message;
   draw();
   if (e.code === 410 || e.code === 401) void close(false);
  } finally {
   pulling = false;
  }
 }
 function stopLocal() {
  clearInterval(clock);
  clock = null;
  stopWatch?.();
  stopWatch = null;
  fix = null;
  peer = null;
  paired = false;
  sharing = false;
  userJoined = false;
  peerAccepted = false;
  visuals.clear();
  basemap.replaceChildren();
  roomInfo.replaceChildren();
  stop.hidden = true;
  accept.hidden = true;
 }
 async function close(announce = true) {
  const old = session;
  session = null;
  stopLocal();
  go.hidden = !!invite;
  if (announce) errorText = "Partage arrêté. Les positions ne sont plus affichées.";
  draw();
  if (old) await api("close", {
   id: old.id,
   token: old.token
  }).catch(() => {});
 }
 function dispose() {
  if (!active) return;
  void close(false);
  active = false;
  removeEventListener("pagehide", dispose);
  document.removeEventListener("visibilitychange", visibility);
  resize?.disconnect();
 }
 function visibility() {
  if (document.hidden) {
   if (session && sharing && (fix || peer)) void close();
  } else if (session) void poll();
 }
 const resize = globalThis.ResizeObserver ? new ResizeObserver(draw) : null;
 resize?.observe(board);
 addEventListener("pagehide", dispose, {
  once: true
 });
 document.addEventListener("visibilitychange", visibility);
 onCleanup(dispose);
 draw();
}

function formatDistance(km) {
 return km < 1 ? Math.round(km * 1e3) + " m" : new Intl.NumberFormat("fr", {
  maximumFractionDigits: 1
 }).format(km) + " km";
}