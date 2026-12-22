import { matchJob } from "./recherche-vocale.mjs";

const clean = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ɛ", "e").replaceAll("ɔ", "o").replace(/[^\p{L}\p{N}.,-]+/gu, " ").trim();

const bruts = [ "zero", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize" ];

const tens = {
 20: "vingt",
 30: "trente",
 40: "quarante",
 50: "cinquante",
 60: "soixante"
};

function french(n) {
 if (n < 17) return bruts[n];
 if (n < 20) return "dix " + bruts[n - 10];
 if (n >= 100) {
  const d = Math.floor(n / 100), rest = n % 100;
  return (d === 1 ? "cent" : bruts[d] + " cent" + (rest ? "" : "s")) + (rest ? " " + french(rest) : "");
 }
 if (n >= 80) return "quatre vingt" + (n === 80 ? "s" : " " + french(n - 80));
 if (n >= 70) return "soixante" + (n === 71 ? " et " : " ") + french(n - 60);
 const mod = n % 10;
 return tens[n - mod] + (mod === 0 ? "" : mod === 1 ? " et un" : " " + bruts[mod]);
}

const bambara = [ "fu", "kelen", "fila", "saba", "naani", "duuru", "wooro", "wolonfila", "seegin", "kononton" ];

function bam(n) {
 if (n < 10) return bambara[n];
 if (n >= 100) {
  const d = Math.floor(n / 100), rest = n % 100;
  return "keme" + (d === 1 ? "" : " " + bambara[d]) + (rest ? " ni " + bam(rest) : "");
 }
 if (n < 20) return "tan" + (n === 10 ? "" : " ni " + bambara[n - 10]);
 return "bi " + bambara[Math.floor(n / 10)] + (n % 10 ? " ni " + bambara[n % 10] : "");
}

const englishBase = [ "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen" ];

const englishTens = [ "", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety" ];

function english(n) {
 if (n < 20) return englishBase[n];
 if (n < 100) return englishTens[Math.floor(n / 10)] + (n % 10 ? " " + englishBase[n % 10] : "");
 return english(Math.floor(n / 100)) + " hundred" + (n % 100 ? " " + english(n % 100) : "");
}

const names = new Map;

for (let n = 0; n < 1e3; n++) for (const label of [ french(n), bam(n), english(n), english(n).replace("hundred ", "hundred and ") ]) names.set(label, n);

for (let d = 2; d < 10; d++) names.set(bruts[d] + " cent", d * 100);

names.set("mille", 1e3);

names.set("une", 1);

names.set("quatre vingt", 80);

names.set("deux cent", 200);

const unit = "(?:km|kilomet(?:er|re)s?|kilometerew?|kilometerow?|kilometeriw?)";

function radiusFrom(s) {
 if (/\b\d+(?:[.,]\d+)? (?:a|ou|to|or) \d+(?:[.,]\d+)? (?:km|kilomet(?:er|re)s?)\b/u.test(s)) return {
  bad: true
 };
 const hits = [ ...s.matchAll(new RegExp("(?:^| )" + unit + "(?= |$)", "g")) ];
 if (!hits.length) return /\b(rayon|janɲa)\b/u.test(s) && /\b(?:m|metres?)\b/i.test(s) ? {
  bad: true
 } : null;
 const unique = new Set;
 let misses = 0;
 for (const h of hits) {
  const before = s.slice(0, h.index).trim(), after = s.slice(h.index + h[0].length).trim();
  const parse = n => Number(n.replace(",", "."));
  const numeric = before.match(/(?:^| )(?:moins |minus |negative |− ?)?(-?\d+(?:[.,]\d+)?)$/);
  if (numeric) {
   if (/moins|minus|negative/.test(numeric[0])) return {
    bad: true
   };
   unique.add(parse(numeric[1]));
   continue;
  }
  const candid = before.replace(/[-]+/g, " ").split(" ");
  const rev = after.match(/^(-?\d+(?:[.,]\d+)?)(?= |$)/);
  if (rev) {
   unique.add(parse(rev[1]));
   continue;
  }
  const split = before.replaceAll("-", " ").match(/^(.*) (?:to|or|ou) (.+)$/);
  if (split && names.has(split[2])) {
   const lhs = split[1].split(" ");
   if (lhs.some((_, i) => names.has(lhs.slice(i).join(" ")))) return {
    bad: true
   };
  }
  let hit = false;
  for (let i = Math.max(0, candid.length - 8); i < candid.length; i++) {
   const part = candid.slice(i).join(" ");
   if (names.has(part)) {
    if (/\b(?:moins|minus|negative)$/.test(candid.slice(0, i).join(" "))) return {
     bad: true
    };
    unique.add(names.get(part));
    hit = true;
    break;
   }
  }
  if (!hit) {
   const parts = after.replaceAll("-", " ").split(" ");
   for (let n = Math.min(8, parts.length); n > 0; n--) {
    const part = parts.slice(0, n).join(" ");
    if (names.has(part)) {
     unique.add(names.get(part));
     hit = true;
     break;
    }
   }
  }
  if (!hit) misses++;
 }
 const km = [ ...unique ][0];
 return unique.size !== 1 || misses || !Number.isFinite(km) || km < 0 || km > 200 ? {
  bad: true
 } : {
  km: km
 };
}

const needs = {
 plomberie: [ [ "fuite", /\b(fuit|fuite|fuites|coule|leak|leaking|ji b[oɔ]ra)\b/u ], [ "debouchage", /\b(bouche|bouchee|deboucher|debouchage|blocked|clogged)\b/u ], [ "installation", /\b(install(e|er|ation)|poser)\b/u ] ],
 electricite: [ [ "installation", /\b(install(e|er|ation)|poser)\b/u ], [ "diagnostic", /\b(panne|disjoncteur|diagnostic)\b/u ] ],
 livraison: [ [ "colis", /\b(colis|minencili|minɛn cili)\b/u ] ]
};

export function spokenProfession(raw, {plain: plain = true} = {}) {
 const input = String(raw ?? "").slice(0, 180).trim().normalize("NFC");
 const french = input.match(/^(?:(?:je cherche|j['’]ai besoin (?:d['’]|de )|je voudrais|je suis|mon métier est)\s*)?(?:(?:un|une)\s+)?(.+)$/iu);
 const local = input.match(/^n\s+b[ɛe]\s+(.{2,80}?)\s+d[ɔo]\s+ɲini(?=\s|$)/iu);
 const explicit = !!local || /^(?:je cherche|j['’]ai besoin|je voudrais|je suis|mon métier)/iu.test(input);
 if (!explicit && !plain) return null;
 let label = (local?.[1] ?? french?.[1] ?? "").split(/\s+(?:pour|dans|à|afin|parce|autour|sur|depuis)\s+|[,.;!?]|\s+\d/u)[0].trim();
 label = label.replace(/^(?:un|une)\s+/iu, "");
 if (/^(?:j['’]ai|il y a|ma|mon|mes|ca|ce|c['’]est)\s/iu.test(label)) return null;
 if (!label || label.length > 54 || !/^\p{L}[\p{L}\p{M}’' -]+$/u.test(label) || label.split(/\s+/).length > 4) return null;
 if (/\b(?:pas|aide|aucun|cherche|besoin|bonjour|adresse|rayon|kilometre|problem\w*)\b/u.test(clean(label))) return null;
 return label;
}

const searchText = raw => clean(String(raw ?? "").replaceAll("−", "-")).replace(/(?<!\d)[,.]|[,.](?!\d)/g, " ").replace(/(\d)(km\b)/g, "$1 $2").replace(/ +/g, " ").trim();

export const rejectsSearch = raw => /\b(?:je ne cherche pas|je cherche pas|ne cherche pas|ne cherche surtout pas|aucun besoin|ne lance pas|ne recherche pas|ne trouve pas|je ne veux pas|n te|do not|don t|dont want|not looking for|no need for)\b/u.test(clean(raw));

const issueRules = [ [ "plomberie", "fuite", /\b(?:fuites? d eau|l eau (?:fuit|coule)|(?:robinet|tuyau|chasse d eau) (?:fuit|fuient|coule|coulent))\b/u ], [ "plomberie", "debouchage", /\b(?:evier|lavabo|canalisation|toilettes?|wc) (?:est |sont )?bouch(?:e|ee|es|ees)\b/u ], [ "electricite", "diagnostic", /\b(?:panne electrique|disjoncteur (?:saute|disjoncte)|(?:prise|interrupteur) (?:ne marche plus|ne fonctionne plus|est en panne))\b/u ], [ "informatique", null, /\b(?:ordinateur|pc) (?:ne demarre plus|ne s allume plus|est en panne|ne fonctionne plus)\b/u ], [ "serrurerie", null, /\b(?:serrure (?:est )?(?:bloquee|cassee|coincee)|cle (?:cassee|coincee) dans la serrure)\b/u ], [ "climatisation", null, /\b(?:climatiseur|climatisation|clim) (?:ne refroidit plus|ne marche plus|ne fonctionne plus|est en panne)\b/u ] ];

function issueIntent(text) {
 if (/\b(?:fuite (?:de|du) gaz|odeur de gaz|prise en feu|incendie)\b/u.test(text)) return {
  kind: "ambiguous"
 };
 if (!/^(?:j ai |il y a |chez moi |mon |ma |mes |le |la |les |l eau |une? |des |fuites? |panne |robinet |evier |serrure |prise |ordinateur |disjoncteur |climatiseur )/u.test(text)) return null;
 if (/\b(?:pas (?:de |d )|aucune? |plus de |sans |reparee?|resolu(?:e)?)\b/u.test(text) && issueRules.some(([, , pattern]) => pattern.test(text))) return {
  kind: "none"
 };
 const found = issueRules.filter(([, , pattern]) => pattern.test(text));
 const ids = new Set(found.map(([id]) => id));
 if (ids.size > 1) return {
  kind: "ambiguous"
 };
 if (ids.size !== 1) return null;
 const needs = new Set(found.map(([, need]) => need));
 return {
  kind: "one",
  id: found[0][0],
  need: needs.size === 1 ? found[0][1] : null,
  inferred: true
 };
}

export function spokenSearch(raw, {infer: infer = true} = {}) {
 const original = String(raw ?? "").slice(0, 500);
 const text = searchText(original);
 if (!text || rejectsSearch(text)) return {
  kind: "none"
 };
 const radius = radiusFrom(text);
 if (radius?.bad) return {
  kind: "radius"
 };
 if (/^(?:je cherche|je voudrais) (?:j ai|il y a|j aimerais) (?:une?|des) (?:fuites?|problemes?|pannes?)\b/u.test(text)) return {
  kind: "none"
 };
 const inferred = infer ? issueIntent(text) : null;
 if (inferred) return inferred.kind === "one" ? {
  ...inferred,
  radius: radius?.km ?? null
 } : inferred;
 if (/^(?:j ai|il y a|j aimerais) (?:une?|des) (?:fuites?|problemes?|pannes?)\b/u.test(text)) return {
  kind: "none"
 };
 const lead = original.split(/\s(?:pour|parce que|afin de|to fix|to repair|to install|because)\s/iu)[0];
 const primary = matchJob(lead);
 const job = primary.kind === "none" ? matchJob(original) : primary;
 if (job.kind === "none") {
  const custom = spokenProfession(original, {
   plain: /^(?:couturi[eè]r[ee]?|photographes?)(?:\s|$)/iu.test(original.trim())
  });
  return custom ? {
   kind: "one",
   id: "autre",
   custom: custom,
   radius: radius?.km ?? null,
   need: null
  } : job;
 }
 if (job.kind !== "one") return job;
 const matches = (needs[job.id] ?? []).filter(([, rx]) => rx.test(text)).map(([id]) => id);
 return {
  kind: "one",
  id: job.id,
  radius: radius?.km ?? null,
  need: matches.length === 1 ? matches[0] : null
 };
}

export const needLabels = {
 fuite: [ "Réparation de fuite", "Ji bɔyɔrɔ labɛn" ],
 debouchage: [ "Débouchage", "Ji sira labɛn" ],
 installation: [ "Installation", "Fɛn sigili" ],
 diagnostic: [ "Diagnostic", "Fili ɲinini" ],
 colis: [ "Envoi de colis", "Minɛncili" ]
};

export function matchNeed(profile, id) {
 const signatures = {
  fuite: /fuit/i,
  debouchage: /bouch/i,
  installation: /install/i,
  diagnostic: /diagnostic/i,
  colis: /colis/i
 };
 return !id || !!signatures[id]?.test(profile.description);
}

export async function transcribeSearchClip({primary: primary, alternate: alternate, valid: valid = () => true}) {
 let text = "", error;
 try {
  text = String(await primary() ?? "").trim();
 } catch (e) {
  error = e;
 }
 if (!valid()) return "";
 if (!alternate || rejectsSearch(text) || spokenSearch(text).kind !== "none") {
  if (error) throw error;
  return text;
 }
 try {
  const second = String(await alternate() ?? "").trim();
  if (!valid()) return "";
  if (second && spokenSearch(second).kind !== "none" && !rejectsSearch(second)) return second;
  if (error && !text) throw error;
  return text || second;
 } catch (e) {
  if (!valid()) return "";
  if (text) return text;
  throw error || e;
 }
}

export function reconcileBilingualSearch(primary, secondary) {
 if (rejectsSearch(primary) || rejectsSearch(secondary)) return {
  kind: "none"
 };
 const a = spokenSearch(primary), b = spokenSearch(secondary);
 if (a.kind === "ambiguous" || b.kind === "ambiguous") return {
  kind: "ambiguous"
 };
 if (a.kind === "radius" || b.kind === "radius") return {
  kind: "radius"
 };
 if (a.kind !== "one" && b.kind !== "one") return {
  kind: "none"
 };
 if (a.kind === "one" && b.kind === "one" && a.id !== b.id) {
  if (a.id === "autre") return b;
  if (b.id === "autre") return a;
  return {
   kind: "ambiguous"
  };
 }
 if (a.kind === "one" && b.kind === "one" && a.id === "autre" && clean(a.custom) !== clean(b.custom)) return {
  kind: "ambiguous"
 };
 const chosen = a.kind === "one" ? a : b;
 const radiusA = a.kind === "one" ? a.radius : radiusFrom(searchText(primary))?.km ?? null;
 const radiusB = b.kind === "one" ? b.radius : radiusFrom(searchText(secondary))?.km ?? null;
 if (radiusA !== null && radiusB !== null && radiusA !== radiusB) return {
  kind: "radius"
 };
 if (a.need && b.need && a.need !== b.need) return {
  kind: "ambiguous"
 };
 return {
  ...chosen,
  radius: radiusA ?? radiusB ?? null,
  need: a.need ?? b.need ?? null
 };
}

export async function detectBilingualSearch({primary: primary, secondary: secondary, valid: valid = () => true}) {
 let first = "", second = "", failure, successes = 0;
 try {
  first = String(await primary() ?? "").trim();
  successes++;
 } catch (error) {
  failure = error;
 }
 if (!valid()) return null;
 if (!rejectsSearch(first)) {
  try {
   second = String(await secondary() ?? "").trim();
   successes++;
  } catch (error) {
   failure ??= error;
  }
 }
 if (!valid()) return null;
 if (!successes && failure) throw failure;
 return {
  text: first || second,
  readings: [ first, second ],
  intent: reconcileBilingualSearch(first, second)
 };
}

export function followUpSearch(readings, ordinary, previous) {
 const texts = (readings ?? []).map(searchText).filter(Boolean);
 if (texts.some(s => rejectsSearch(s) || /^(?:non|no|ayi|annule|arrete|stop)[.! ]*$/.test(s))) return {
  kind: "stop"
 };
 if (ordinary?.kind === "one" || ordinary?.kind === "radius" || ordinary?.kind === "ambiguous") return ordinary;
 const distances = new Set;
 let asksForDistance = false;
 for (const t of texts) {
  const change = /^(?:oui|yes|ok|aywa|augmente\w*|agrandis\w*|elargi\w*|essai\w*|mets?|passe|change|plus loin|un peu plus loin|farther|further|increase|extend|widen|try|set|janɲa bonya|janɲa fara)(?: |$)/.test(t);
  const short = t.replace(/^(?:a |jusqu a |within |at |dans un rayon de )/, "").replace(/(?: s il vous plait| s il te plait| please)$/, "");
  const tail = short.match(new RegExp("^(.+) " + unit + "$", "u"))?.[1];
  const head = short.match(new RegExp("^" + unit + " (.+)$", "u"))?.[1];
  const numericPhrase = (tail ?? head ?? "").replace(/^(?:moins|minus|negative) /, "").replaceAll("-", " ").trim();
  const plain = names.has(numericPhrase) || /^[+-]?\d+(?:[.,]\d+)?$/.test(numericPhrase) || /^[-+]?\d+(?:[.,]\d+)?$/.test(tail ?? head ?? "");
  if (!change && !plain) continue;
  const found = radiusFrom(t);
  if (found?.bad) {
   if (change && !/[0-9]/.test(t) && !t.split(" ").some(word => names.has(word))) asksForDistance = true; else return {
    kind: "radius"
   };
  } else if (found) distances.add(found.km); else if (change) asksForDistance = true;
 }
 if (distances.size > 1) return {
  kind: "radius"
 };
 if (distances.size === 1 && previous?.id) {
  return {
   kind: "one",
   id: previous.id,
   custom: previous.custom,
   radius: [ ...distances ][0],
   need: previous.need ?? null,
   ...previous.inferred ? {
    inferred: true
   } : {}
  };
 }
 return asksForDistance ? {
  kind: "ask-radius"
 } : {
  kind: "none"
 };
}