const professions = Object.freeze({
 electricite: "un électricien",
 plomberie: "un plombier",
 maconnerie: "un maçon",
 livraison: "un livreur",
 informatique: "un technicien informatique",
 menuiserie: "un menuisier",
 coiffure: "un coiffeur",
 serrurerie: "un serrurier",
 climatisation: "un technicien en climatisation",
 mecanique: "un mécanicien",
 cuisine: "un cuisinier",
 transport: "un service de transport",
 agriculture: "un prestataire agricole",
 commerce: "un commerçant"
});

const literal = /^\s*(?:je cherche|cherche[ -]moi|trouve[ -]moi)\s+(un|une|des)\s+([\p{L}\p{M}’' -]{2,54})(?=$|[,.!?;]|\s+(?:à|dans|pour|autour|afin)\s)/iu;

const normalize = s => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

export function frenchSearchReply({category: category, query: query = "", utterance: utterance = "", inferred: inferred = false} = {}) {
 if (!category) return "D’accord, je cherche tous les services pour toi dans le rayon que tu as sélectionné.";
 const hit = utterance.match(literal);
 let target;
 if (category === "autre") {
  const clean = String(query).trim();
  if (!/^[\p{L}\p{M}’' -]{2,54}$/u.test(clean)) return "D’accord, je vérifie ta demande dans le rayon que tu as sélectionné.";
  const spoken = hit?.[2]?.trim();
  target = spoken && normalize(spoken) === normalize(clean) ? hit[1].toLowerCase() + " " + clean : "« " + clean + " »";
 } else {
  const spoken = hit?.[2]?.trim();
  const noun = normalize(spoken);
  const people = category === "electricite" ? /^(electricien|electricienne|electriciens|electriciennes)$/ : category === "plomberie" ? /^(plombier|plombiere|plombiers|plombieres)$/ : category === "maconnerie" ? /^(macon|maconne|macons|maconnes)$/ : null;
  target = people?.test(noun) ? hit[1].toLowerCase() + " " + spoken.toLowerCase() : professions[category] || "un prestataire pour « " + query + " »";
 }
 if (inferred) return "D’accord, un instant, je te trouve " + target + ".";
 if (category === "electricite" && /^\s*(?:cherche|trouve)[ -]moi\b/iu.test(utterance)) return "Je te trouve " + target + " tout de suite.";
 return "D’accord, je cherche " + target + " pour toi dans le rayon que tu as sélectionné.";
}