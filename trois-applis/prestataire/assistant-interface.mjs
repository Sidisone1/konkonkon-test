const normalize = value => String(value ?? "").slice(0, 350).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[.,!?]/g, " ").trim().replace(/\s+/g, " ");

const targets = {
 micro: /\b(?:micro(?:phone)?|microphone button)\b/,
 gps: /\b(?:gps|localisation|position)\b/,
 text: /\b(?:champ (?:de texte|de saisie|de recherche)|barre de recherche|zone de saisie|text field|search field)\b/
};

export const defaultLayout = Object.freeze({
 micro: "visible",
 gps: "visible",
 text: "visible"
});

export function appearance(input) {
 const text = normalize(input);
 if (/^(?:confirme(?:r|z)?|applique(?:r|z)?|valide(?:r|z)?|confirm|apply)$/.test(text)) return {
  kind: "confirm"
 };
 if (/^(?:annule(?:r|z)?|abandonne(?:r|z)?|cancel|undo)$/.test(text)) return {
  kind: "cancel"
 };
 if (/\b(?:ne|pas|sans|not)\b/.test(text)) return null;
 if (/^(?:reinitialise(?:r|z)?|restaure(?:r|z)?) (?:l interface|l affichage|le design)$/.test(text.replace(/[’']/g, " "))) return {
  kind: "preview",
  patch: {
   ...defaultLayout
  }
 };
 const parts = text.split(/\s+(?:puis|ensuite|et)\s+/);
 const changes = {};
 for (const part of parts) {
  const target = Object.entries(targets).filter(([, pattern]) => pattern.test(part)).map(([name]) => name);
  if (target.length !== 1) return null;
  const hide = /^(?:cache|masque|enleve|retire|supprime|hide|remove)\b/.test(part);
  if (hide && target[0] === "text") return null;
  if (!hide && !/^(?:ajoute|montre|affiche|place|mets|deplace|add|show|move)\b/.test(part)) return null;
  const side = part.match(/\ba (?:la )?(gauche|droite)\b|\b(left|right)\b/);
  changes[target[0]] = hide ? "hidden" : side ? [ "gauche", "left" ].includes(side[1] ?? side[2]) ? "left" : "right" : "visible";
 }
 return {
  kind: "preview",
  patch: changes
 };
}

export function safeLayout(input = {}) {
 return Object.fromEntries(Object.keys(defaultLayout).map(key => [ key, (key === "text" ? [ "left", "right", "visible" ] : [ "left", "right", "hidden", "visible" ]).includes(input?.[key]) ? input[key] : "visible" ]));
}