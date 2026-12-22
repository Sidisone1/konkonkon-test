const shared = [ "notifications", "messages", "history", "wallet", "account", "settings", "help" ];

export function menuGroups(role, {signed: signed = false} = {}) {
 if (!signed) return [ [ "navigation", [ "spaces", "settings", "help", "gallery" ] ] ];
 const provider = role === "prestataire";
 return [ [ "navigation", [ provider ? "provider" : "radar", "requests", ...shared.slice(0, 3), "map", ...provider ? [] : [ "favorites" ] ] ], [ "preferences", [ ...shared.slice(3), "spaces" ] ], [ "preview", [ "gallery", "scenario" ] ] ];
}

export function requestHistory(rows, side) {
 return rows.filter(x => Boolean(x.outgoing) === (side === "demandeur") && [ "pending", "accepted", "declined" ].includes(x.state));
}

export const CURRENCIES = Object.freeze({
 XOF: "Franc CFA (XOF)",
 EUR: "Euro (EUR)",
 USD: "Dollar américain (USD)"
});

export function updateFavorite(list, p) {
 if (!p || typeof p.id !== "string" || !p.id || typeof p.name !== "string") return list;
 if (list.some(row => row.id === p.id)) return list.filter(row => row.id !== p.id);
 return [ {
  id: p.id,
  name: p.name.slice(0, 60),
  service: String(p.service ?? "").slice(0, 60),
  category: String(p.category ?? "").slice(0, 40)
 }, ...list ].slice(0, 100);
}

export function videoMenuGroups(role, {signed: signed = false} = {}) {
 if (!signed) return [ [ "settings", "help", "gallery" ] ];
 const provider = role === "prestataire";
 return [ provider ? [ "mic", "messages", "requests", "wallet", "history", "settings" ] : [ "mic", "messages", "favorites", "wallet", "history", "settings" ], [ "map", "services", "calls", "location", "notifications", "reviews", ...provider ? [] : [ "requests" ] ], [ "account", "spaces", "identity", "referral", "privacy", "security" ], [ "language", "currency", "simple", "assistant", "theme", "sounds" ], [ "help", "support", "terms", "about", "logout" ], [ "gallery", "scenario" ] ];
}