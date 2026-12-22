const screens = {
 entrant: new Set([ "accepter", "refuser", "manquer" ]),
 sortant: new Set([ "accepter", "annuler", "manquer", "echouer" ]),
 actif: new Set([ "couper", "raccrocher" ])
};

export const CALL_STATES = Object.freeze({
 termine: "Terminé",
 annule: "Annulé",
 refuse: "Refusé",
 manque: "Manqué",
 echoue: "Échoué"
});

export function beginCall({direction: direction, kind: kind = "audio", at: at}) {
 if (![ "entrant", "sortant" ].includes(direction) || ![ "audio", "video" ].includes(kind) || !Number.isFinite(at)) throw new Error("Appel de recette invalide.");
 return {
  phase: direction,
  direction: direction,
  kind: kind,
  at: at,
  mute: false,
  started: null,
  duration: null
 };
}

export function nextCall(c, action, now) {
 if (!Number.isFinite(now) || now < c.at || !screens[c.phase]?.has(action)) return c;
 if (action === "accepter") return {
  ...c,
  phase: "actif",
  started: now
 };
 if (action === "couper") return {
  ...c,
  mute: !c.mute
 };
 const result = {
  raccrocher: "termine",
  annuler: "annule",
  refuser: "refuse",
  manquer: "manque",
  echouer: "echoue"
 }[action];
 return {
  ...c,
  phase: "fini",
  result: result,
  duration: c.started === null ? null : Math.max(0, Math.floor((now - c.started) / 1e3))
 };
}

export function callList(items, {filter: filter = "tous", search: search = "", since: since = 0} = {}) {
 const key = search.trim().toLocaleLowerCase("fr").normalize("NFD").replace(/\p{M}/gu, "");
 return items.filter(x => x.at >= since && (filter === "tous" || filter === x.direction || filter === x.result) && String(x.name).toLocaleLowerCase("fr").normalize("NFD").replace(/\p{M}/gu, "").includes(key)).sort((a, b) => b.at - a.at);
}