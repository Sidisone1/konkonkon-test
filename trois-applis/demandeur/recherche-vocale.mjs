import { ENGLISH_TRADES } from "./fiches-metiers.mjs";

import { RADAR_SERVICES } from "./metiers-annuaire.mjs";

const words = {
 plomberie: [ "plumber", "plumbers", "plumbing", "pipe repair", "plombier", "plombiers", "plomberie", "plonbier", "plonbié", "plom bier", "plon bi ye", "ji sira", "jisira", "ji ira", "ji ir a", "ji ara bana", "ji sira laben", "plonbiye", "plonbie", "plɔnbiyɛ", "plɔnbie", "plonbieri", "ji sira labɛnbaga", "tuyau" ],
 electricite: [ "electrician", "electricians", "electrical repair", "electricien", "electricienne", "electriciens", "electriciennes", "electricite", "installateur electrique", "kuran", "courant" ],
 livraison: [ "delivery", "courier", "couriers", "parcel delivery", "delivery driver", "livraison", "livreur", "livreurs", "livreuse", "livreuses", "colis", "minɛncili", "minɛn cili" ],
 maconnerie: [ "mason", "masons", "bricklayer", "bricklayers", "masonry", "macon", "macons", "maconne", "maconnes", "maconnerie", "so jɔli", "so jɔla", "so jɔbaga" ],
 informatique: [ "computer technician", "it technician", "computer repair", "computer support", "informatique", "informaticien", "informaticienne", "technicien informatique", "technicienne informatique", "maintenance informatique", "maintenance ordinateur", "support informatique", "aide informatique", "depannage informatique", "depannage ordinateur", "reparation ordinateur", "ordinateurs", "ordinateur", "assistance informatique", "informaticiens", "informaticiennes", "oridinatɛri", "ɔridinatɛri" ],
 transport: [ "transportation", "taxi", "taxi driver", "transport", "chauffeur", "chauffeurs", "conducteur", "conductrice", "mɔgɔ ni fɛn boli" ],
 mecanique: [ "mechanic", "mechanics", "auto repair", "car repair", "mecanicien", "mecaniciens", "mecanicienne", "mecanique", "garagiste", "maintenance automobile", "maintenance auto", "mobili labɛn" ],
 menuiserie: [ "carpenter", "carpenters", "carpentry", "joiner", "menuisier", "menuisiers", "menuisiere", "menuiserie", "yiri baara" ],
 agriculture: [ "farmer", "farmers", "agriculteur", "agricultrice", "agriculture", "sɛnɛ" ],
 cuisine: [ "cook", "chef", "catering", "cuisinier", "cuisiniere", "cuisine", "traiteur", "dumuni" ],
 coiffure: [ "hairdresser", "barber", "hair stylist", "coiffeur", "coiffure", "coiffeuse", "kun sigi" ],
 commerce: [ "shopkeeper", "retailer", "merchant", "commercant", "commerce", "vendeur", "feere" ],
 all: [ "all services", "any service", "tous les services", "tous les métiers", "toutes les catégories", "baaraw bɛɛ" ]
};

const normalize = s => String(s || "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const otherAliases = {
 couture: [ "couturières", "couturiers", "retouches couture" ],
 reseaux: [ "technicienne réseau", "technicien en réseau", "maintenance réseau", "maintenance de réseau", "dépannage réseau", "réseaux informatiques", "réseau informatique", "installation wifi", "wifi", "connexion internet", "networking" ],
 jardinage: [ "jardinière", "jardiniers", "gardening" ],
 telephone: [ "réparatrice de téléphone", "téléphones mobiles", "réparation téléphone", "réparer mon téléphone", "réparation de smartphones" ],
 demenagement: [ "déménageurs", "moving service" ],
 photographie: [ "photographes" ],
 videographie: [ "vidéographes", "vidéaste", "vidéastes" ],
 securite: [ "vigile", "vigiles" ],
 comptabilite: [ "comptables" ],
 evenementiel: [ "organisatrice événement", "organisation événement" ],
 maconnerie: [ "travaux de maçonnerie" ]
};

const byId = new Map(RADAR_SERVICES.map(entry => [ entry.id, entry ]));

const indexed = Object.fromEntries([ ...RADAR_SERVICES.map(entry => entry.id), "all" ].map(id => {
 const entry = byId.get(id);
 const aliases = [ entry?.label, entry?.query, ENGLISH_TRADES[id], ...entry?.words ?? [], ...words[id] ?? [], ...otherAliases[id] ?? [] ];
 return [ id, [ ...new Set(aliases.filter(Boolean).map(normalize)) ] ];
}));

function genericIt(value) {
 const ask = value.replace(/^(?:(?:je\s+)?(?:cherche|chercher|recherche|rechercher|trouve(?: moi)?|trouver|voudrais|souhaite|veux|ai besoin(?: d| de)?|j ai besoin(?: d| de)?)\s+)?(?:(?:un|une|le|la|du|de|des)\s+)?(?:service\s+(?:(?:d|de)\s+)?)?/u, "").replace(/\s+(?:a|dans)\s+.*$/u, "").replace(/\s+(?:merci|s il te plait|s il vous plait)$/u, "").trim();
 return /^(?:maintenance|technicien(?:ne)?s?|reseaux?|technicien(?:ne)? de maintenance|service technique)$/u.test(ask);
}

export function matchJob(text) {
 const value = normalize(text);
 const source = " " + value + " ", hits = [];
 for (const [id, aliases] of Object.entries(indexed)) for (const alias of aliases) {
  const term = " " + alias + " ";
  for (let from = 0; ;) {
   const start = source.indexOf(term, from);
   if (start < 0) break;
   hits.push({
    id: id,
    start: start,
    end: start + term.length - 1
   });
   from = start + 1;
  }
 }
 const choices = [ ...new Set(hits.filter(hit => !hits.some(other => other.id !== hit.id && other.start <= hit.start && other.end >= hit.end && (other.start < hit.start || other.end > hit.end))).map(hit => hit.id)) ];
 if (choices.length === 1) return {
  kind: "one",
  id: choices[0]
 };
 if (choices.length) return {
  kind: "ambiguous",
  choices: choices
 };
 return genericIt(value) ? {
  kind: "one",
  id: "informatique"
 } : {
  kind: "none",
  choices: []
 };
}

export const fixtures = Object.freeze([ {
 id: "near",
 title: "Plombiers à 5 km · 2 résultats",
 job: "plomberie",
 radius: 5,
 mode: "fixtureNear"
}, {
 id: "zero",
 title: "Maçons à 5 km · aucun résultat",
 job: "maconnerie",
 radius: 5,
 mode: "fixtureZero"
}, {
 id: "far",
 title: "Colis à 100 km · 1 résultat",
 job: "livraison",
 radius: 100,
 mode: "fixtureFar"
} ]);

export function serviceGestures(el, {choose: choose, confirm: confirm, describe: describe}, delay = 600) {
 let last = 0, confirmedAt = -Infinity, timer, held = false, start = null;
 const clock = () => performance.now();
 const approve = () => {
  const now = clock();
  if (now - confirmedAt < 700) return;
  confirmedAt = now;
  confirm();
 };
 function clear() {
  clearTimeout(timer);
  start = null;
 }
 el.addEventListener("click", e => {
  if (held) {
   held = false;
   last = 0;
   return;
  }
  const now = clock();
  if (last && now - last < 500) {
   last = 0;
   return approve();
  }
  last = e.detail === 0 ? 0 : now;
  choose();
 });
 el.addEventListener("dblclick", e => {
  e.preventDefault();
  if (!held) {
   last = 0;
   approve();
  }
 });
 el.addEventListener("pointerdown", e => {
  if (e.button !== 0) return;
  held = false;
  start = [ e.clientX, e.clientY ];
  timer = setTimeout(() => {
   held = true;
   describe();
  }, delay);
 });
 el.addEventListener("pointermove", e => {
  if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) clear();
 });
 for (const type of [ "pointerup", "pointerleave", "pointercancel" ]) el.addEventListener(type, () => {
  clear();
  if (type === "pointercancel") {
   last = 0;
   held = false;
  }
 });
 el.addEventListener("contextmenu", e => e.preventDefault());
 return clear;
}