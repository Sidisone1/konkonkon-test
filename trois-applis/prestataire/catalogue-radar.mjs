import { spokenSearch } from "./intention-vocale.mjs";

import { RADAR_SERVICES } from "./metiers-annuaire.mjs";

export { SERVICE_ICONS, RADAR_SERVICES } from "./metiers-annuaire.mjs";

const normalized = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function radarOptions(text = "") {
 const key = normalized(text);
 return RADAR_SERVICES.filter(s => !key || [ s.label, ...s.words || [] ].some(n => normalized(n).includes(key)));
}

export function resolveRadarService(words, parsed = null) {
 const result = parsed ?? spokenSearch(words);
 if (result.kind !== "one" || result.id === "all") return null;
 if (result.id === "autre") return result.custom ? {
  id: "autre",
  label: result.custom,
  query: result.custom
 } : null;
 return RADAR_SERVICES.find(s => s.id === result.id) ?? null;
}