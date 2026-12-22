const roles = [ "demandeur", "prestataire" ];

export const otherReviewRole = role => role === "demandeur" ? "prestataire" : role === "prestataire" ? "demandeur" : null;

export function eligibleReview(service) {
 return !!service && typeof service.id === "string" && service.id.length > 0 && service.status === "acceptee" && service.service === "cloturee";
}

export function compileReview({score: score, comment: comment = "", anonymous: anonymous = true} = {}) {
 const note = Number(score), text = String(comment).trim();
 if (!Number.isInteger(note) || note < 1 || note > 5) throw Error("Choisis une note entre 1 et 5.");
 if (text.length > 400) throw Error("Le commentaire ne doit pas dépasser 400 caractères.");
 return {
  score: note,
  comment: text,
  anonymous: anonymous !== false
 };
}

export function submitDemoReview(records, service, role, input, now = Date.now()) {
 if (!eligibleReview(service) || !roles.includes(role)) throw Error("Seule une prestation clôturée peut être évaluée.");
 const old = Object.hasOwn(records, service.id) ? records[service.id] : {};
 if (Object.hasOwn(old, role)) throw Error("Tu as déjà déposé un avis pour cette prestation.");
 return {
  ...records,
  [service.id]: {
   ...old,
   [role]: {
    ...compileReview(input),
    at: now
   }
  }
 };
}

export function reviewView(records, service, role) {
 if (!eligibleReview(service) || !roles.includes(role)) return {
  own: null,
  received: null
 };
 const group = Object.hasOwn(records, service.id) ? records[service.id] : {};
 return {
  own: group[role] ?? null,
  received: group[role] && group[otherReviewRole(role)] || null
 };
}

export function ratingSummary(rows) {
 const values = rows.map(r => r?.score).filter(n => Number.isInteger(n) && n >= 1 && n <= 5);
 return {
  count: values.length,
  average: values.length ? values.reduce((a, b) => a + b, 0) / values.length : null
 };
}