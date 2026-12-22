import { RADAR_SERVICES, IT_TRADE_IDS } from "./metiers-annuaire.mjs";

export const DEMO_ZONES = Object.freeze([ Object.freeze({
 id: "centre",
 label: "Bamako · zone fictive",
 hint: "Repères de contrôle à 1, 2 et 3 km."
}), Object.freeze({
 id: "vide-nord",
 label: "Zone fictive Nord · vide à 5 km",
 hint: "Aucun métier dans les 5 premiers kilomètres. Les profils commencent à 8 km."
}), Object.freeze({
 id: "vide-sud",
 label: "Zone fictive Sud · vide à 5 km",
 hint: "Aucun métier dans les 5 premiers kilomètres. Les profils commencent à 11 km."
}) ]);

const portraits = [ "MAHdocmE35Y", "MAHdoQo_1PM", "MAHdocsdIgA" ];

const names = [ "Awa", "Moussa", "Mariama", "Seydou", "Hawa", "Oumar", "Fatou", "Amadou", "Aïssata", "Boubacar", "Aminata", "Issa" ];

const trades = new Map(RADAR_SERVICES.map(service => [ service.id, service ]));

const make = (i, category, zone, km, n, id = "simulation-" + String(i).padStart(3, "0")) => Object.freeze({
 id: id,
 category: category,
 zone: zone,
 km: km,
 n: n,
 service: trades.get(category).label,
 name: names[(i - 1) % names.length] + " Démo " + String(i).padStart(3, "0"),
 portrait: portraits[(i - 1) % portraits.length],
 description: i <= 3 ? "Dépannage de fuites · profil fictif" : "Profil fictif · " + trades.get(category).label,
 real: false
});

const seeds = [ make(1, "plomberie", "centre", 1, 0, "repere-nord"), make(2, "plomberie", "centre", 2, 90, "repere-est"), make(3, "plomberie", "centre", 3, 180, "repere-sud") ];

export const DEMO_PROVIDERS = Object.freeze([ ...seeds, ...Array.from({
 length: 97
}, (_, i) => {
 const category = RADAR_SERVICES[i % RADAR_SERVICES.length].id, index = i + 4;
 if (index >= 91 && index <= 95) return make(index, category, "vide-nord", 8 + (index - 91) * 3.2, i * 137.508 % 360);
 if (index >= 96) return make(index, category, "vide-sud", 11 + (index - 96) * 3.9, i * 137.508 % 360);
 const km = i < RADAR_SERVICES.length && category !== "plomberie" ? 3.1 + i * .04 : 6 + i * 173 % 1835 / 10;
 return make(index, category, "centre", km, i * 137.508 % 360);
}) ]);

export function searchDemo(zone, category, radius) {
 if (!DEMO_ZONES.some(z => z.id === zone) || !Number.isFinite(radius) || radius < 0 || radius > 200) return [];
 return DEMO_PROVIDERS.filter(p => p.zone === zone && (!category || category === p.category || category === "informatique" && IT_TRADE_IDS.includes(p.category)) && p.km <= radius).sort((a, b) => a.km - b.km || a.n - b.n);
}