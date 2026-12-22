export const ROLES = Object.freeze([ "demandeur", "prestataire" ]);

const allowed = new Set(ROLES);

export function account(pseudo, requested = "demandeur") {
 const name = pseudo.trim();
 if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(name) || !allowed.has(requested)) throw Error("Pseudo ou rôle invalide.");
 return {
  id: crypto.randomUUID(),
  pseudo: name,
  active: "demandeur",
  verifiedProvider: false,
  dossier: null,
  requested: requested
 };
}

export function previewAccount(role) {
 const client = {
  ...account(role === "demandeur" ? "demandeur-demo" : "prestataire-demo", role),
  id: "kk-demo-" + role
 };
 if (role === "demandeur") return client;
 return switchRole(reviewDemo(requestProvider(client, {
  type: "individu",
  category: "plomberie",
  zone: "Bamako · démo",
  kyc: true
 }), true), role);
}

export const CATEGORIES = Object.freeze({
 plomberie: {
  name: "Plomberie",
  subs: [ "Dépannage de fuites", "Installation sanitaire", "Débouchage" ]
 },
 electricite: {
  name: "Électricité",
  subs: [ "Installation électrique", "Dépannage", "Énergie solaire" ]
 },
 livraison: {
  name: "Livraison et envoi de colis",
  subs: [ "Colis à domicile", "Courses et petits colis", "Livraison spéciale" ]
 },
 maconnerie: {
  name: "Maçonnerie",
  subs: [ "Construction", "Rénovation", "Finitions" ]
 },
 informatique: {
  name: "Informatique",
  subs: [ "Assistance informatique", "Réseaux et Wi-Fi", "Réparation de téléphone" ]
 },
 transport: {
  name: "Transport",
  subs: [ "Transport de personnes", "Déménagement" ]
 },
 mecanique: {
  name: "Mécanique",
  subs: [ "Automobile", "Moto" ]
 },
 menuiserie: {
  name: "Menuiserie",
  subs: [ "Meubles", "Portes et fenêtres" ]
 },
 agriculture: {
  name: "Agriculture",
  subs: [ "Maraîchage", "Culture céréalière" ]
 },
 cuisine: {
  name: "Cuisine",
  subs: [ "Traiteur", "Pâtisserie" ]
 },
 coiffure: {
  name: "Coiffure",
  subs: [ "Tresses", "Coupe" ]
 },
 commerce: {
  name: "Commerce",
  subs: [ "Vente au détail", "Vente en gros" ]
 },
 autre: {
  name: "Autre",
  subs: []
 }
});

export function jobChoice(category, subcategory = "", custom = "") {
 if (!Object.hasOwn(CATEGORIES, category) || typeof subcategory !== "string" || typeof custom !== "string") throw Error("Choisis une catégorie de métier dans la liste.");
 const def = CATEGORIES[category];
 const other = custom.trim();
 if (subcategory && !def.subs.includes(subcategory)) throw Error("Choisis une sous-catégorie de ce métier ou laisse-la vide.");
 if (category === "autre" && (!other || other.length > 70)) throw Error("Précise le métier dans « Autre », en 70 caractères maximum.");
 return {
  category: category,
  subcategory: subcategory,
  metier: category === "autre" ? other : def.name
 };
}

export function requestProvider(a, fields) {
 if (a.active === "prestataire" || a.verifiedProvider) throw Error("Ce compte est déjà habilité.");
 if (a.dossier?.status === "en_attente") throw Error("Un dossier est déjà à l’étude.");
 const {type: type, category: category, subcategory: subcategory, custom: custom, zone: zone, kyc: kyc, kyb: kyb} = fields;
 const job = jobChoice(category, subcategory, custom);
 if (![ "individu", "entreprise" ].includes(type) || !zone?.trim() || kyc !== true || type === "entreprise" && kyb !== true) throw Error("Métier, zone, KYC et KYB si exigé : complète le dossier.");
 return {
  ...a,
  dossier: {
   type: type,
   ...job,
   zone: zone.trim(),
   kyc: true,
   kyb: type === "entreprise",
   status: "en_attente"
  }
 };
}

export function reviewDemo(a, approved) {
 if (a.dossier?.status !== "en_attente") throw Error("Pas de dossier en attente.");
 return {
  ...a,
  verifiedProvider: approved === true,
  dossier: {
   ...a.dossier,
   status: approved === true ? "approuve" : "a_corriger"
  }
 };
}

export function switchRole(a, role) {
 if (!allowed.has(role)) throw Error("Rôle invalide.");
 if (role === "prestataire" && (!a.verifiedProvider || a.dossier?.status !== "approuve" || !a.dossier.kyc || a.dossier.type === "entreprise" && !a.dossier.kyb)) throw Error("Le rôle Prestataire exige un dossier approuvé.");
 return {
  ...a,
  active: role
 };
}

export const BAMAKO = {
 lat: 12.6392,
 lon: -8.0029
};

const toRad = x => x * Math.PI / 180, toDeg = x => x * 180 / Math.PI, earth = 6371.0088;

const profiles = [ [ "mariama", "Mariama Démo", "plomberie", .085, 5, "MAHdocmE35Y", "Dépannage de fuites et robinets" ], [ "moussa", "Moussa Démo", "plomberie", 2.6, 95, "MAHdoQo_1PM", "Installation et réparation sanitaire" ], [ "awa", "Awa Démo", "électricité", 1.4, 275, "MAHdocsdIgA", "Diagnostic et installation électrique" ], [ "binta", "Binta Démo", "plomberie", 56, 185, "MAHdocsdIgA", "Débouchage et réseau d’eau" ], [ "seydou", "Seydou Démo", "livraison", 84, 305, "MAHdoQo_1PM", "Transport de colis" ], [ "fanta", "Fanta Démo", "couturière", 3.4, 48, "MAHdocmE35Y", "Retouches et confection textile" ], [ "amadou", "Amadou Démo", "photographe", 4.2, 230, "MAHdoQo_1PM", "Portraits et photographie d’événements" ] ].map(([id, name, service, km, n, portrait, description]) => ({
 id: id,
 name: name,
 service: service,
 portrait: portrait,
 description: description,
 ...destination(BAMAKO, km, n)
}));

function destination(o, km, bearing) {
 const d = km / earth, n = toRad(bearing), a = toRad(o.lat), l = toRad(o.lon);
 const c = Math.asin(Math.sin(a) * Math.cos(d) + Math.cos(a) * Math.sin(d) * Math.cos(n));
 return {
  lat: toDeg(c),
  lon: (toDeg(l + Math.atan2(Math.sin(n) * Math.sin(d) * Math.cos(a), Math.cos(d) - Math.sin(a) * Math.sin(c))) + 540) % 360 - 180
 };
}

export function measure(o, {lat: lat, lon: lon}) {
 const a = toRad(o.lat), b = toRad(lat), c = toRad(lon - o.lon);
 const h = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(c / 2) ** 2;
 return {
  km: 2 * earth * Math.asin(Math.sqrt(Math.min(1, h))),
  n: (toDeg(Math.atan2(Math.sin(c) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(c))) + 360) % 360
 };
}

export function distanceLabel(km) {
 return km < .9995 ? Math.round(km * 1e3) + " m" : new Intl.NumberFormat("fr", {
  maximumFractionDigits: 1
 }).format(km) + " km";
}

export function direction(n) {
 return [ "Nord", "Nord-est", "Est", "Sud-est", "Sud", "Sud-ouest", "Ouest", "Nord-ouest" ][Math.round(n / 45) % 8];
}

const calibrationProfiles = [ [ "repere-nord", "Plombier Nord · Démo", 1, 0, "MAHdocmE35Y", "Repère fictif à 1 km au nord" ], [ "repere-est", "Plombier Est · Démo", 2, 90, "MAHdoQo_1PM", "Repère fictif à 2 km à l’est" ], [ "repere-sud", "Plombier Sud · Démo", 5, 180, "MAHdocsdIgA", "Repère fictif à 5 km au sud" ] ].map(([id, name, km, n, portrait, description]) => ({
 id: id,
 name: name,
 service: "plomberie",
 portrait: portrait,
 description: description,
 ...destination(BAMAKO, km, n)
}));

export function findProviders(a, query, radius, origin = BAMAKO, dataset = "normal") {
 if (a.active !== "demandeur") throw Error("Recherche réservée à l’espace Demandeur.");
 const norm = s => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
 const q = norm(query.trim()), r = Number(radius);
 if (!Number.isFinite(r) || r < 0 || r > 200) throw Error("Précise un rayon de 0 à 200 km.");
 if (!origin || !Number.isFinite(origin.lat) || Math.abs(origin.lat) > 90 || !Number.isFinite(origin.lon) || Math.abs(origin.lon) > 180) throw Error("Position de départ invalide.");
 const match = q.includes("plomb") ? "plomberie" : q.includes("electr") ? "electricite" : q.includes("livr") || q.includes("colis") || q.includes("minɛncili") ? "livraison" : q.startsWith("coutur") ? "couturiere" : q.startsWith("photograph") ? "photographe" : q;
 return (dataset === "echelle" ? calibrationProfiles : profiles).map(({lat: lat, lon: lon, ...p}) => ({
  ...p,
  ...measure(origin, {
   lat: lat,
   lon: lon
  })
 })).filter(p => p.km <= r + 1e-8 && (!q || norm(p.service).includes(match) || norm(p.name).includes(q))).sort((a, b) => a.km - b.km);
}

export function addTestMessage(messages, p, text, author = "demandeur") {
 const clean = text.trim();
 if (!profiles.some(x => x.id === p) || !clean || clean.length > 500 || !ROLES.includes(author)) throw Error("Message de test invalide.");
 return [ ...messages, {
  p: p,
  text: clean,
  author: author
 } ].slice(-100);
}