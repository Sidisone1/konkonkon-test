(function() {
 const $ = i => document.getElementById(i);
 const g = (k, d) => {
  try {
   const v = localStorage.getItem("kk-" + k);
   return v == null ? d : JSON.parse(v);
  } catch (e) {
   return d;
  }
 }, s = (k, v) => {
  try {
   localStorage.setItem("kk-" + k, JSON.stringify(v));
   return true;
  } catch (e) {
   return false;
  }
 };
 const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
 }[c]));
 const TYPES = [ [ 1, "Vitrine menu", "restaurant, cuisine à domicile, pâtisserie" ], [ 2, "Longue page réalisations", "plombier, électricien, maçon, mécanicien…" ], [ 3, "Onglets", "beaucoup de photos et de tarifs" ], [ 4, "Catalogue de modèles", "coiffeur, couturier, décoration" ], [ 5, "Forfaits en cartes", "ménage, blanchisserie, gardiennage" ], [ 6, "Trajet d’abord", "livreur, moto-taxi, déménageur" ], [ 7, "Portfolio mosaïque", "photographe, vidéaste, peintre" ], [ 8, "Avant / après", "coiffure, carrelage, peinture, nettoyage" ], [ 9, "Devis en photo", "mécanicien, réparateur, urgences" ], [ 10, "Agenda et créneaux", "professeur, traducteur, vétérinaire" ] ];
 window.KK_PROF_FAM = [ [ "vit", "Vitrines produits", 4, [ [ 11, "Grande image et grille de 2", "boutiques, mode, cosmétiques" ], [ 12, "Grille serrée de 3 vignettes", "quincaillerie, pièces, beaucoup d’articles" ], [ 13, "Bouton « Ajouter » collé en bas", "vendeur d’un produit phare" ], [ 14, "Rayons en pastilles", "épicerie, pièces auto" ], [ 15, "Carrousels « Nouveautés » et « Meilleures ventes »", "mode, chaussures" ], [ 16, "Liste compacte, prix à droite", "téléphonie, pièces détachées" ], [ 17, "Panier qui glisse sur le côté", "tous les vendeurs" ], [ 18, "Fiche plein écran avec couleurs", "couture, chaussures, pagnes" ], [ 19, "Bannière promo avec compte à rebours", "soldes, fêtes, Tabaski" ], [ 20, "Collections en grandes tuiles", "décoration, meubles" ] ] ], [ "lien", "Page lien unique", 2, [ [ 21, "Boutons empilés", "tous les métiers" ], [ 22, "Profil et offres payantes en cartes", "coachs, formateurs" ], [ 23, "Page d’une seule offre", "une prestation phare" ], [ 24, "Profil, boutique et rendez-vous ensemble", "photographes, coiffeurs" ], [ 25, "Boutons avec image", "artistes, traiteurs" ], [ 26, "Soutien et pourboire", "musiciens, griots, animateurs" ], [ 27, "Questions payantes", "conseillers, comptables" ], [ 28, "Kit média avec chiffres", "influenceurs, animateurs" ], [ 29, "Services « à partir de »", "experts, consultants" ], [ 30, "Fond plein couleur et gros nom", "marques personnelles" ] ] ], [ "soc", "Réseaux sociaux", 7, [ [ 31, "Grille de publications 3 × 3", "beauté, mode, tresses" ], [ 32, "Stories en haut, produits dessous", "vendeurs actifs sur les réseaux" ], [ 33, "Vidéos verticales avec le produit", "démonstrations, cuisine, beauté" ], [ 34, "Catalogue WhatsApp", "tous les vendeurs" ], [ 35, "Fil d’actualité du prestataire", "artisans qui publient leurs travaux" ], [ 36, "Vente en direct", "revendeurs, mode" ], [ 37, "Publications épinglées", "tous" ], [ 38, "Photos à glisser par article", "couture, coiffure" ], [ 39, "Albums à la une", "photographes, événementiel" ], [ 40, "Mur des clients identifiés", "salons, restaurants" ] ] ], [ "serv", "Services et rendez-vous", 10, [ [ 41, "Prestations avec durée et prix", "coiffure, esthétique, barbier" ], [ 42, "« Disponible maintenant »", "dépanneurs, livreurs, ménage" ], [ 43, "Choisir son employé", "salons à plusieurs coiffeurs" ], [ 44, "Réservation en 3 étapes", "tous les services" ], [ 45, "Carte de séances ou abonnement", "sport, cours, coaching" ], [ 46, "File d’attente en direct", "salons, barbiers, garages" ], [ 47, "Prix selon la taille", "coiffure, couture, nettoyage" ], [ 48, "Zone d’intervention sur carte", "ménage, réparations à domicile" ], [ 49, "Atelier avec places restantes", "formations, cours collectifs" ], [ 50, "Petit formulaire avant rendez-vous", "consultants, couturiers" ] ] ], [ "rest", "Restauration", 1, [ [ 51, "Rubriques collées en haut", "restaurants, maquis" ], [ 52, "Plats en grandes photos", "grillades, fast-food" ], [ 53, "Plat du jour en vedette", "cantines, gargotes" ], [ 54, "Livraison à l’heure choisie", "traiteurs, boulangeries" ], [ 55, "Composer son plat", "fast-food, jus, dibiterie" ], [ 56, "Commande groupée", "bureaux, groupes d’amis" ], [ 57, "Suivi de la commande en direct", "livraison de repas" ], [ 58, "Formules et combos", "fast-food, pâtisseries" ], [ 59, "Code QR à table", "restaurants sur place" ], [ 60, "Traiteur selon le nombre de personnes", "traiteurs, mariages, baptêmes" ] ] ], [ "art", "Artisans et chantiers", 2, [ [ 61, "Fiches projet avec coût et durée", "maçons, menuisiers" ], [ 62, "Comparer les devis", "plombiers, électriciens" ], [ 63, "Note, travaux faits et temps de réponse", "tous les artisans" ], [ 64, "Étapes du chantier", "construction, rénovation" ], [ 65, "Badges vérifiés", "artisans" ], [ 66, "Grille de tarifs", "dépannage, électricité" ], [ 67, "Urgence 24 h sur 24", "plombiers, serruriers" ], [ 68, "Questions fréquentes du métier", "tous" ], [ 69, "Travaux par pièce", "carreleurs, peintres" ], [ 70, "Vidéo du patron", "entreprises, ateliers" ] ] ], [ "ann", "Marchés et annonces", 4, [ [ 71, "Annonce à prix négociable", "revendeurs, particuliers" ], [ 72, "Boutique vendeur avec ventes", "commerçants" ], [ 73, "Vente flash à l’heure", "revendeurs" ], [ 74, "Fait main avec son histoire", "bogolan, maroquinerie, bijoux" ], [ 75, "Articles à proximité", "tous" ], [ 76, "Deux articles côte à côte", "électronique, motos" ], [ 77, "Rubriques en liste déroulante", "grandes boutiques" ], [ 78, "Favoris visibles", "mode, décoration" ], [ 79, "Remise en main propre sur carte", "revente" ], [ 80, "Vendeur mis en avant", "prestataires qui paient en K-Coins" ] ] ], [ "num", "Vente simple et numérique", 5, [ [ 81, "Boutique simple avec paiement", "tous les vendeurs" ], [ 82, "Produit numérique avec aperçu", "formateurs, livres, modèles" ], [ 83, "Formation en chapitres", "formations" ], [ 84, "Prix libre", "artistes, créateurs" ], [ 85, "Lot groupé", "tous" ], [ 86, "Lien de paiement unique", "tous les prestataires" ], [ 87, "Affiliés : gagne en partageant", "tous" ], [ 88, "Espace membres", "créateurs, coachs" ], [ 89, "Précommande avec date", "nouvelles collections" ], [ 90, "Frais de livraison affichés avant paiement", "vendeurs d’objets" ] ] ], [ "conf", "Confiance", 2, [ [ 91, "Fiche avec horaires, itinéraire, appel", "commerces, ateliers" ], [ 92, "Avis avec photos des clients", "restaurants, salons" ], [ 93, "Note par critère", "tous" ], [ 94, "Badge « super prestataire »", "les meilleurs prestataires" ], [ 95, "Réponse du prestataire aux avis", "tous" ], [ 96, "Diplômes et certificats", "formateurs, électriciens" ], [ 97, "Ouvert ou fermé en direct", "commerces" ], [ 98, "Garanties avant de commander", "tous" ], [ 99, "Ils nous font confiance", "prestataires pour entreprises" ], [ 100, "Chiffres publics de fiabilité", "livreurs, chauffeurs" ] ] ], [ "mob", "Formats mobiles", 3, [ [ 101, "Profil en stories plein écran", "tous" ], [ 102, "Cartes à glisser", "choix de modèles, coiffures" ], [ 103, "Plusieurs points de vente sur la carte", "commerces à plusieurs adresses" ], [ 104, "Présentation vocale en tête", "prestataires qui écrivent peu" ], [ 105, "Catalogue écouté", "clients qui lisent peu" ], [ 106, "Commande en discutant", "tous" ], [ 107, "Services en plein écran à glisser", "tous" ], [ 108, "Tableau des formules", "abonnements : ménage, Wi-Fi, gardiennage" ], [ 109, "Magazine avec articles", "couture, décoration" ], [ 110, "Photo qui tourne à 360°", "meubles, motos, véhicules" ] ] ] ];
 const BASE = {};
 KK_PROF_FAM.forEach(f => f[3].forEach(t => {
  TYPES.push([ t[0], t[1], t[2], f[1] ]);
  BASE[t[0]] = f[2];
 }));
 window.KK_PROF_TYPES = TYPES;
 window.KK_PROF_BASE = BASE;
 const C = {
  g: "#1f8f4e",
  o: "#f39a1e",
  d: "#0f3d2e",
  l: "#d6e3d9",
  m: "#4d6b5f"
 };
 const sec = t => '<b style="display:block;margin:10px 0 4px;font-size:15px;color:' + C.d + '">' + esc(t) + "</b>";
 const ph = (src, h) => src ? '<img src="' + esc(src) + '" alt="" style="width:100%;height:' + (h || 90) + 'px;object-fit:cover;border-radius:10px;display:block">' : '<span style="display:block;height:' + (h || 90) + 'px;border-radius:10px;background:#eef1ee"></span>';
 const empty = t => '<p class="pvide" style="margin:4px 0;color:' + C.m + ';font-size:14px">' + esc(t) + "</p>";
 const line = it => '<div class="pitem" style="display:flex;justify-content:space-between;gap:8px;background:#fff;border:1px solid ' + C.l + ';border-radius:10px;padding:8px 10px;margin:4px 0"><b>' + esc(it.n) + "</b><b>" + esc(it.p || "sur demande") + "</b></div>";
 const items = (d, t) => d.items && d.items.length ? d.items.map(line).join("") : empty(t || "Pas encore de prestations.");
 const photos = (d, cols, h) => d.photos && d.photos.length ? '<div style="display:grid;grid-template-columns:repeat(' + (cols || 3) + ',1fr);gap:6px">' + d.photos.map(p => ph(p, h || 80)).join("") + "</div>" : empty("Pas encore de photos.");
 const cards = d => d.items && d.items.length ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + d.items.map((it, i) => '<div class="pcardk" style="background:#fff;border:1px solid ' + C.l + ';border-radius:12px;padding:6px;display:grid;gap:4px">' + ph(d.photos && d.photos[i], 70) + '<b style="font-size:14px">' + esc(it.n) + '</b><b style="color:' + C.d + '">' + esc(it.p || "sur demande") + "</b></div>").join("") + "</div>" : empty("Pas encore de modèles.");
 const cats = d => {
  const c = [ ...new Set((d.items || []).map(i => i.c).filter(Boolean)) ];
  return c.length ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">' + c.map((x, i) => '<span style="border-radius:999px;padding:4px 10px;font-weight:700;font-size:13px;' + (i ? "background:#fff;border:1px solid " + C.l : "background:" + C.d + ";color:#fff") + '">' + esc(x) + "</span>").join("") + "</div>" : "";
 };
 const infos = d => '<div style="background:#fff;border:1px solid ' + C.l + ';border-radius:10px;padding:8px 10px">📍 ' + esc(d.quartier || "Quartier non indiqué") + (d.zone ? " · zone " + esc(d.zone) : "") + "<br>🕘 " + esc(d.horaires || "Horaires non indiqués") + "</div>" + (d.bio ? '<p style="margin:6px 0">' + esc(d.bio) + "</p>" : "");
 const hero = d => {
  const h = document.createElement("div");
  h.className = "phero";
  h.style.cssText = "border-radius:16px;overflow:hidden;border:1px solid " + C.l + ";background:radial-gradient(120% 90% at 100% 0,#d8efe0 0,#fff 62%)";
  h.innerHTML = '<div style="height:64px;background:linear-gradient(160deg,' + C.g + "," + C.d + ')"></div><div style="padding:0 12px 10px;margin-top:-26px;display:grid;gap:6px"><span style="display:flex;align-items:flex-end;gap:8px"><span style="width:56px;height:56px;border-radius:50%;background:#fff3d9;border:3px solid #fff;display:grid;place-items:center;flex:none"><img src="./assets/' + esc(d.ic || "menu-services") + '.svg" alt="" style="width:36px;height:36px"></span><b style="font-size:19px;flex:1">' + esc(d.nom) + '</b></span><span style="display:flex;gap:6px;flex-wrap:wrap;font-size:12px;font-weight:700"><span style="background:#e3f2e8;color:' + C.g + ';border-radius:999px;padding:2px 8px">' + esc(d.metier || "") + "</span>" + (d.dist ? '<span style="background:#eef1ee;border-radius:999px;padding:2px 8px">📍 ' + esc(d.dist) + "</span>" : "") + '</span><span style="display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-size:12px;color:' + C.m + '"><span><b style="display:block;font-size:17px;color:' + C.d + '">' + esc(d.note || "—") + '</b>note</span><span><b style="display:block;font-size:17px;color:' + C.d + '">' + esc((d.items || []).length) + '</b>prestations</span><span><b style="display:block;font-size:17px;color:' + C.d + '">' + esc(d.delai ? d.delai + " min" : "—") + '</b>répond</span></span></div><i style="display:block;height:6px;background:repeating-linear-gradient(90deg,#884A1F 0 18px,#fbf8f1 18px 21px,#884A1F 21px 39px,#1f8f4e 39px 44px)"></i>';
  return h;
 };
 const R = {
  1: d => cats(d) + sec("Menu") + (d.items && d.items.length ? d.items.map((it, i) => '<div class="pitem" style="display:flex;gap:8px;align-items:center;background:#fff;border:1px solid ' + C.l + ';border-radius:12px;padding:6px;margin:4px 0"><span style="width:70px;flex:none">' + ph(d.photos && d.photos[i], 44) + '</span><b style="flex:1">' + esc(it.n) + "</b><b>" + esc(it.p || "") + "</b></div>").join("") : empty("Pas encore de plats.")) + sec("Infos") + infos(d),
  2: d => sec("Réalisations") + photos(d) + sec("Prestations et tarifs") + items(d) + sec("Zone et horaires") + infos(d),
  3: null,
  4: d => cats(d) + cards(d) + sec("Infos") + infos(d),
  5: d => sec("Forfaits") + (d.items && d.items.length ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + d.items.map(it => '<div class="pitem" style="background:#e3f2e8;border:1.5px solid ' + C.g + ';border-radius:12px;padding:10px;display:grid;gap:4px"><b>' + esc(it.n) + '</b><b style="font-size:18px">' + esc(it.p || "sur demande") + "</b></div>").join("") + "</div>" : empty("Pas encore de forfaits.")) + sec("Jours et horaires") + infos(d),
  6: d => sec("Trajet") + '<div style="background:#dfe8e2;border-radius:12px;padding:12px">Le départ et l’arrivée se fixent dans la demande ; le prix se calcule selon la distance.</div>' + sec("Tarifs") + items(d, "Tarif au km pas encore indiqué.") + sec("Véhicule et zone") + infos(d),
  7: d => sec("Portfolio") + (d.photos && d.photos.length ? '<div style="display:grid;grid-template-columns:2fr 1fr;gap:6px">' + ph(d.photos[0], 170) + '<div style="display:grid;gap:6px">' + ph(d.photos[1], 82) + ph(d.photos[2], 82) + "</div></div>" + (d.photos.length > 3 ? '<div style="margin-top:6px">' + photos({
   photos: d.photos.slice(3)
  }) + "</div>" : "") : empty("Pas encore de photos.")) + sec("Formules") + items(d) + infos(d),
  8: d => sec("Avant / après") + (d.photos && d.photos.length > 1 ? d.photos.reduce((a, p, i, ar) => i % 2 ? a : a + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0"><span>' + ph(p, 90) + "<small>Avant</small></span><span>" + ph(ar[i + 1], 90) + "<small>Après</small></span></div>", "") : empty("Pas encore de photos avant / après.")) + sec("Tarifs") + items(d) + infos(d),
  9: d => '<div class="pdevis" style="background:#fff3d9;border:1.5px dashed ' + C.o + ';border-radius:14px;padding:12px;text-align:center;display:grid;gap:6px;margin-top:8px"><span style="font-size:30px">📷</span><b>Montre-moi la panne en photo</b><small>Le prestataire te répond avec un prix avant de venir.</small><label style="display:inline-block;justify-self:center;background:' + C.g + ';color:#fff;border-radius:999px;padding:8px 14px;font-weight:800;cursor:pointer">Prendre la photo<input type="file" accept="image/*" capture="environment" class="pdevisin" hidden></label><span class="pdevisok" style="font-size:13px;color:' + C.m + '"></span></div>' + sec("Réalisations") + photos(d) + sec("Tarifs") + items(d) + infos(d),
  10: d => cats(d) + sec("Tarifs") + items(d) + sec("Créneaux") + '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' + [ 1, 2, 3 ].map(k => {
   const t = new Date;
   t.setDate(t.getDate() + k);
   return '<span style="background:#fff;border:1px solid ' + C.l + ';border-radius:10px;padding:8px 0;text-align:center;font-weight:800">' + t.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric"
   }) + "</span>";
  }).join("") + '</div><small style="color:' + C.m + '">On choisit l’heure avec lui dans la conversation (bouton Rendez-vous).</small>' + infos(d)
 };
 function render(d, type) {
  const w = document.createElement("div");
  w.className = "prof prof-t" + type;
  w.dataset.type = type;
  w.style.cssText = "display:grid;gap:4px;color:" + C.d;
  w.append(hero(d));
  const body = document.createElement("div");
  const bt = +type > 10 ? BASE[type] : +type;
  if (bt === 3) {
   const tabs = document.createElement("div");
   tabs.style.cssText = "display:flex;gap:6px;margin:8px 0";
   const P = [ [ "Réalisations", () => photos(d) ], [ "Tarifs", () => items(d) ], [ "Infos", () => infos(d) ] ];
   const box = document.createElement("div");
   P.forEach(([t, f], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ptab";
    b.textContent = t;
    b.style.cssText = "flex:1;padding:8px;border-radius:999px;border:1px solid " + C.l + ";font-weight:800;background:#fff";
    b.onclick = () => {
     [ ...tabs.children ].forEach(x => {
      x.style.background = "#fff";
      x.style.color = C.d;
     });
     b.style.background = C.d;
     b.style.color = "#fff";
     box.innerHTML = f();
    };
    tabs.append(b);
    if (!i) setTimeout(() => b.click());
   });
   body.append(tabs, box);
  } else body.innerHTML = (R[type] || R[BASE[type]] || R[2])(d);
  w.append(body);
  const fi = w.querySelector(".pdevisin");
  if (fi) fi.onchange = () => {
   const ok = w.querySelector(".pdevisok");
   ok.textContent = fi.files && fi.files[0] ? "Photo prête : envoie la demande, puis joins-la dans la conversation." : "";
  };
  return w;
 }
 window.kkProfRender = render;
 const ov = document.createElement("div");
 ov.id = "kkprof";
 ov.hidden = true;
 ov.setAttribute("role", "dialog");
 ov.setAttribute("aria-label", "Profil du prestataire");
 ov.style.cssText = "position:fixed;inset:0;z-index:95;background:var(--bg,#fbf8f1);overflow:auto;padding:12px 12px 90px;box-sizing:border-box";
 document.body.append(ov);
 function show(d, type, own) {
  ov.replaceChildren();
  ov.hidden = false;
  const top = document.createElement("div");
  top.style.cssText = "display:flex;align-items:center;gap:8px;margin-bottom:8px";
  const x = document.createElement("button");
  x.type = "button";
  x.className = "pclose";
  x.textContent = "‹ Retour";
  x.style.cssText = "border:0;background:none;font:inherit;font-weight:800;color:" + C.d;
  x.onclick = () => {
   ov.hidden = true;
  };
  top.append(x, Object.assign(document.createElement("b"), {
   textContent: own ? "Ce que voient les clients" : "Profil complet"
  }));
  ov.append(top, render(d, type));
  const go = document.createElement("button");
  go.type = "button";
  go.className = "pdemande";
  go.textContent = own ? "Fermer l’aperçu" : "Envoyer la demande";
  go.style.cssText = "position:fixed;left:12px;right:12px;bottom:14px;max-width:496px;margin:0 auto;padding:14px;border:0;border-radius:14px;background:" + C.g + ";color:#fff;font:inherit;font-weight:900;font-size:17px";
  go.onclick = () => {
   ov.hidden = true;
   if (!own && $("fchoose")) $("fchoose").click();
  };
  ov.append(go);
 }
 window.kkProfShow = show;
 async function forPr(pr) {
  const m = (() => {
   try {
    return JSON.parse(sessionStorage.getItem("kk-compte") || "null");
   } catch (e) {
    return null;
   }
  })();
  const base = {
   nom: pr.u || pr.n,
   metier: pr.m,
   quartier: pr.q,
   note: pr.note,
   ic: pr.ic,
   dist: pr.d ? (+pr.d).toFixed(1).replace(".", ",") + " km" : "",
   delai: window.delaiOf ? delaiOf(+pr.cid) : null
  };
  if (m && +m.id === +pr.cid) {
   const L = g("profil", {});
   return L.type ? {
    type: L.type,
    d: Object.assign(base, L)
   } : null;
  }
  try {
   if (window.kkSb) {
    const c = await window.kkSb();
    const r = await c.from("prestataires").select("affichage,profil").eq("compte_id", +pr.cid).maybeSingle();
    if (!r.error && r.data && r.data.affichage) return {
     type: +r.data.affichage,
     d: Object.assign(base, r.data.profil || {})
    };
   }
  } catch (e) {}
  return null;
 }
 window.kkProfOpen = async pr => {
  const st = $("fprofst");
  if (st) st.textContent = "";
  const x = await forPr(pr);
  if (!x) {
   if (st) st.textContent = "Ce prestataire n’a pas encore préparé son profil complet.";
   return false;
  }
  show(x.d, x.type, false);
  return true;
 };
 const fd = $("fdelai");
 if (fd && !$("fprof")) {
  const b = document.createElement("button");
  b.type = "button";
  b.id = "fprof";
  b.textContent = "Voir tout le profil";
  b.style.cssText = "width:100%;margin:8px 0 2px;padding:12px;border-radius:14px;border:1.5px solid " + C.g + ";background:#fff;color:" + C.g + ";font:inherit;font-weight:900";
  const st = document.createElement("small");
  st.id = "fprofst";
  st.setAttribute("role", "status");
  st.style.cssText = "display:block;color:" + C.m + ";text-align:center";
  fd.after(b, st);
  b.onclick = () => {
   const pr = window.kkFichePr;
   if (pr) kkProfOpen(pr);
  };
 }
 function resize(file) {
  return new Promise(ok => {
   try {
    const r = new FileReader;
    r.onload = () => {
     const im = new Image;
     im.onload = () => {
      const k = Math.min(1, 640 / Math.max(im.width, im.height));
      const c = document.createElement("canvas");
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      ok(c.toDataURL("image/jpeg", .7));
     };
     im.onerror = () => ok(null);
     im.src = r.result;
    };
    r.onerror = () => ok(null);
    r.readAsDataURL(file);
   } catch (e) {
    ok(null);
   }
  });
 }
 async function sync(L) {
  try {
   if (window.kkSb) {
    const c = await window.kkSb();
    const p = Object.assign({}, L);
    delete p.photos;
    delete p.type;
    const r = await c.rpc("regler_profil", {
     p_affichage: L.type,
     p_profil: p
    });
    return !r.error;
   }
  } catch (e) {}
  return false;
 }
 window.kkProfPanel = function(p, again) {
  const m = (() => {
   try {
    return JSON.parse(sessionStorage.getItem("kk-compte") || "null");
   } catch (e) {
    return null;
   }
  })() || {};
  const L = g("profil", {
   items: [],
   photos: []
  });
  L.items = L.items || [];
  L.photos = L.photos || [];
  const el = (t, txt, css) => {
   const e = document.createElement(t);
   if (txt != null) e.textContent = txt;
   if (css) e.style.cssText = css;
   return e;
  };
  const redo = () => {
   p.replaceChildren();
   kkProfPanel(p);
  };
  if (!L.type || again) {
   p.append(el("b", "Choisis l’affichage de ton profil", "font-size:18px"), el("p", L.type ? "Touche un autre type pour changer." : "Ta fiche complète sera visible par les clients une fois ton choix fait. 110 affichages au choix.", "margin:4px 0;color:" + C.m));
   const tile = (n, t, b) => {
    const k = document.createElement("button");
    k.type = "button";
    k.className = "ptype";
    k.dataset.t = n;
    k.style.cssText = "text-align:left;display:grid;gap:2px;padding:10px;border-radius:14px;border:" + (L.type === n ? "2.5px solid " + C.o : "1px solid " + C.l) + ";background:#fff;font:inherit;color:" + C.d + ";cursor:pointer";
    k.append(el("b", n + ". " + t), el("small", "Pour : " + b, "color:" + C.m));
    k.onclick = () => {
     L.type = n;
     s("profil", L);
     sync(L);
     redo();
    };
    return k;
   };
   const grp = (titre, list, open) => {
    const d = document.createElement("details");
    d.className = "pfam";
    if (open) d.open = true;
    d.style.cssText = "background:#fbf8f1;border:1px solid " + C.l + ";border-radius:14px;padding:6px 8px;margin:6px 0";
    const sm = document.createElement("summary");
    sm.textContent = titre + " (" + list.length + ")";
    sm.style.cssText = "font-weight:900;cursor:pointer;padding:4px 0";
    const gr = el("div", null, "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px");
    gr.className = "ptypes";
    list.forEach(x => gr.append(tile(x[0], x[1], x[2])));
    d.append(sm, gr);
    p.append(d);
   };
   grp("Les 10 de base", TYPES.filter(x => x[0] <= 10), true);
   KK_PROF_FAM.forEach(f => grp(f[1] + " · " + f[3][0][0] + " à " + f[3][9][0], f[3], L.type >= f[3][0][0] && L.type <= f[3][9][0]));
   return;
  }
  const T = TYPES.find(x => x[0] === L.type);
  const head = el("div", null, "display:flex;align-items:center;gap:8px;background:#fff3d9;border:1.5px solid " + C.o + ";border-radius:14px;padding:10px");
  head.className = "pchoisi";
  head.append(el("b", "Ton affichage : " + T[0] + ". " + T[1], "flex:1"));
  const ch = document.createElement("button");
  ch.type = "button";
  ch.className = "pchange";
  ch.textContent = "Changer";
  ch.style.cssText = "border:0;background:" + C.d + ";color:#fff;border-radius:999px;padding:6px 12px;font-weight:800";
  ch.onclick = () => {
   p.replaceChildren();
   kkProfPanel(p, true);
  };
  head.append(ch);
  p.append(head);
  const st = el("small", "", "color:" + C.m);
  st.className = "pst";
  st.setAttribute("role", "status");
  p.append(el("b", "Photos (" + L.photos.length + "/8)", "display:block;margin-top:10px"));
  const pg = el("div", null, "display:grid;grid-template-columns:repeat(4,1fr);gap:6px");
  L.photos.forEach((src, i) => {
   const w = el("span", null, "position:relative");
   const im = document.createElement("img");
   im.src = src;
   im.alt = "";
   im.style.cssText = "width:100%;height:60px;object-fit:cover;border-radius:8px";
   const x = document.createElement("button");
   x.type = "button";
   x.textContent = "✕";
   x.className = "pdelph";
   x.style.cssText = "position:absolute;top:2px;right:2px;border:0;border-radius:50%;width:22px;height:22px;background:#c0392b;color:#fff;font-size:12px";
   x.onclick = () => {
    L.photos.splice(i, 1);
    s("profil", L);
    redo();
   };
   w.append(im, x);
   pg.append(w);
  });
  if (L.photos.length < 8) {
   const lb = el("label", "+ Photo", "display:grid;place-items:center;height:60px;border-radius:8px;border:1.5px dashed " + C.o + ";font-weight:800;cursor:pointer");
   const fi = document.createElement("input");
   fi.type = "file";
   fi.accept = "image/*";
   fi.hidden = true;
   fi.className = "paddph";
   fi.onchange = async () => {
    const f = fi.files && fi.files[0];
    if (!f) return;
    const d = await resize(f);
    if (!d) {
     st.textContent = "Cette photo n’a pas pu être lue.";
     return;
    }
    L.photos.push(d);
    if (!s("profil", L)) {
     L.photos.pop();
     st.textContent = "Plus de place sur ce téléphone pour une autre photo.";
     return;
    }
    redo();
   };
   lb.append(fi);
   pg.append(lb);
  }
  p.append(pg);
  const lab = L.type === 1 ? "Plats" : L.type === 5 ? "Forfaits" : L.type === 4 ? "Modèles" : "Prestations et tarifs";
  p.append(el("b", lab + " (" + L.items.length + ")", "display:block;margin-top:10px"));
  L.items.forEach((it, i) => {
   const r = el("div", null, "display:flex;gap:6px;align-items:center;background:#fff;border:1px solid " + C.l + ";border-radius:10px;padding:6px 8px;margin:4px 0");
   r.className = "pitemed";
   r.append(el("b", it.n, "flex:1"), el("span", it.p || "sur demande"), el("small", it.c || "", "color:" + C.m));
   const x = document.createElement("button");
   x.type = "button";
   x.textContent = "✕";
   x.className = "pdelit";
   x.style.cssText = "border:0;background:none;color:#c0392b;font-weight:900";
   x.onclick = () => {
    L.items.splice(i, 1);
    s("profil", L);
    sync(L);
    redo();
   };
   r.append(x);
   p.append(r);
  });
  const f = el("div", null, "display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:4px;margin-top:4px");
  const iN = el("input");
  iN.placeholder = "Nom";
  iN.className = "pin-n";
  const iP = el("input");
  iP.placeholder = "Prix";
  iP.className = "pin-p";
  const iC = el("input");
  iC.placeholder = "Catégorie";
  iC.className = "pin-c";
  [ iN, iP, iC ].forEach(x => x.style.cssText = "min-width:0;border:1.5px solid " + C.l + ";border-radius:8px;padding:8px;font:inherit");
  const ad = document.createElement("button");
  ad.type = "button";
  ad.textContent = "+";
  ad.className = "paddit";
  ad.style.cssText = "border:0;background:" + C.o + ";color:" + C.d + ";border-radius:8px;padding:0 12px;font-weight:900;font-size:18px";
  ad.onclick = () => {
   if (!iN.value.trim()) {
    st.textContent = "Donne au moins un nom.";
    return;
   }
   L.items.push({
    n: iN.value.trim(),
    p: iP.value.trim(),
    c: iC.value.trim()
   });
   s("profil", L);
   sync(L);
   redo();
  };
  f.append(iN, iP, iC, ad);
  p.append(f);
  p.append(el("b", "Présentation, zone et horaires", "display:block;margin-top:10px"));
  [ [ "bio", "Présente ton travail en une phrase" ], [ "zone", "Zone (ex. 5 km autour de Faladié)" ], [ "horaires", "Horaires (ex. Lun-Sam, 8 h à 18 h)" ] ].forEach(([k, ph]) => {
   const i = el(k === "bio" ? "textarea" : "input");
   i.className = "pin-" + k;
   i.placeholder = ph;
   i.value = L[k] || "";
   i.style.cssText = "width:100%;box-sizing:border-box;border:1.5px solid " + C.l + ";border-radius:8px;padding:8px;font:inherit;margin:3px 0";
   i.onchange = () => {
    L[k] = i.value.trim();
    s("profil", L);
    sync(L).then(ok => {
     st.textContent = ok ? "Enregistré." : "Enregistré sur ce téléphone. Les clients le verront quand la base sera prête.";
    });
   };
   p.append(i);
  });
  const pv = document.createElement("button");
  pv.type = "button";
  pv.className = "pvoir";
  pv.textContent = "Voir comme un client";
  pv.style.cssText = "width:100%;margin-top:10px;padding:12px;border-radius:14px;border:0;background:" + C.g + ";color:#fff;font:inherit;font-weight:900";
  pv.onclick = () => show(Object.assign({
   nom: m.nom || "Moi",
   metier: m.metier || "",
   quartier: localStorage.getItem("kk-quartier") || "",
   ic: "menu-services",
   delai: window.delaiOf && m.id ? delaiOf(+m.id) : null
  }, L), L.type, true);
  p.append(pv, st);
 };
})();