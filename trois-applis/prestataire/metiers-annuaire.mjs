import { CATEGORIES } from "./modele.mjs";

export const SERVICE_ICONS = Object.freeze({
 livraison: "lot-55-1-livreur.svg",
 plomberie: "lot-66-1-plomberie.svg",
 maconnerie: "lot-68-1-maconnerie.svg",
 cuisine: "lot-76-1-restauration.svg",
 mecanique: "lot-67-1-mecanique-auto.svg",
 informatique: "lot-72-1-informatique.svg",
 transport: "lot-50-1-transport.svg",
 agriculture: "lot-86-1-agriculture.svg",
 coiffure: "lot-69-1-coiffure.svg",
 menuiserie: "lot-67-2-menuiserie.svg",
 electricite: "lot-66-2-electricite.svg",
 commerce: "lot-88-1-commerce.svg"
});

const EXTRA_ICONS = Object.freeze({
 peinture: "lot-68-2-peinture.svg",
 couture: "lot-69-2-couture.svg",
 menage: "lot-70-1-menage.svg",
 jardinage: "lot-70-2-jardinage.svg",
 climatisation: "lot-71-1-climatisation.svg",
 refrigeration: "lot-71-2-refrigeration.svg",
 telephone: "lot-72-2-telephone.svg",
 reseaux: "lot-73-1-reseaux.svg",
 solaire: "lot-73-2-solaire.svg",
 soudure: "lot-74-1-soudure.svg",
 serrurerie: "lot-74-2-serrurerie.svg",
 demenagement: "lot-75-1-demenagement.svg",
 blanchisserie: "lot-75-2-blanchisserie.svg",
 restauration: "lot-76-1-restauration.svg",
 patisserie: "lot-76-2-patisserie.svg",
 photographie: "lot-77-1-photographie.svg",
 videographie: "lot-77-2-videographie.svg",
 evenementiel: "lot-78-1-evenementiel.svg",
 decoration: "lot-78-2-decoration.svg",
 formation: "lot-79-1-formation.svg",
 traduction: "lot-79-2-traduction.svg",
 comptabilite: "lot-80-1-comptabilite.svg",
 juridique: "lot-80-2-juridique.svg",
 elevage: "lot-86-2-elevage.svg",
 immobilier: "lot-87-1-immobilier.svg",
 location: "lot-87-2-location.svg",
 "vente-ambulante": "lot-88-2-vente-ambulante.svg",
 gardiennage: "lot-89-1-gardiennage.svg",
 securite: "lot-89-2-securite.svg",
 architecture: "lot-90-1-architecture.svg",
 topographie: "lot-90-2-topographie.svg"
});

export const TRADE_ICONS = Object.freeze({
 ...SERVICE_ICONS,
 ...EXTRA_ICONS
});

const extra = [ [ "peinture", "Peinture", "peintre|painter" ], [ "couture", "Couture", "couturier|couturière|tailor|seamstress" ], [ "menage", "Ménage", "nettoyage|cleaner|cleaning" ], [ "jardinage", "Jardinage", "jardinier|gardener" ], [ "climatisation", "Climatisation", "climatiseur|air conditioning|hvac" ], [ "refrigeration", "Réfrigération", "frigoriste|refrigeration" ], [ "telephone", "Réparation de téléphone", "réparateur de téléphone|réparer un téléphone|phone repair" ], [ "reseaux", "Réseaux et Internet", "installation internet|technicien réseau|network technician|installateur wifi" ], [ "solaire", "Énergie solaire", "panneau solaire|installateur solaire|solar installer" ], [ "soudure", "Soudure", "soudeur|welder" ], [ "serrurerie", "Serrurerie", "serrurier|locksmith" ], [ "demenagement", "Déménagement", "déménageur|mover" ], [ "blanchisserie", "Blanchisserie", "pressing|lessive|laundry" ], [ "restauration", "Restauration", "restaurant|restaurateur|restaurant food" ], [ "patisserie", "Pâtisserie", "pâtissier|baker|pastry" ], [ "photographie", "Photographie", "photographe|photographer" ], [ "videographie", "Vidéographie", "vidéographe|videographer" ], [ "evenementiel", "Événementiel", "organisateur événement|event planner" ], [ "decoration", "Décoration", "décorateur|decorator" ], [ "formation", "Formation", "formateur|trainer" ], [ "traduction", "Traduction", "traducteur|translator" ], [ "comptabilite", "Comptabilité", "comptable|accountant" ], [ "juridique", "Conseil juridique", "juriste|avocat|lawyer" ], [ "elevage", "Élevage", "éleveur|livestock" ], [ "immobilier", "Immobilier", "agent immobilier|real estate agent" ], [ "location", "Location", "louer|location de chaises|rental|rent" ], [ "vente-ambulante", "Vente ambulante", "vendeur ambulant|street vendor" ], [ "gardiennage", "Gardiennage", "gardien|caretaker" ], [ "securite", "Sécurité privée", "agent de sécurité|security guard" ], [ "architecture", "Architecture", "architecte|architect" ], [ "topographie", "Topographie", "topographe|géomètre|surveyor" ] ];

export const RADAR_SERVICES = Object.freeze([ ...Object.entries(SERVICE_ICONS).map(([id, icon]) => ({
 id: id,
 icon: icon,
 label: CATEGORIES[id].name,
 query: CATEGORIES[id].name
})), ...extra.map(([id, label, words]) => ({
 id: id,
 label: label,
 query: label,
 icon: TRADE_ICONS[id],
 words: words.split("|")
})) ]);

export const DIRECTORY_TRADES = Object.freeze(Object.fromEntries(RADAR_SERVICES.map(({id: id, label: label}) => [ id, label ])));

export const IT_TRADE_IDS = Object.freeze([ "informatique", "reseaux", "telephone" ]);