(function() {
 const $ = i => document.getElementById(i);
 const SV = {
  msg: '<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21l3-4M8 10h8"/>',
  rad: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>'
 };
 const BG = {
  msg: "menu-messages",
  rad: "menu-radar",
  clock: "menu-historique",
  x: "menu-fermer",
  out: "menu-deconnexion"
 };
 const T = [ [ "rchat", "msg", "Écrire", "Write" ], [ "rother", "rad", "Autre", "Other" ], [ "rcont", "clock", "Attendre", "Wait" ], [ "rcancel", "x", "Annuler", "Cancel" ], [ "rclose", "out", "Fermer", "Close" ] ];
 const box = id => {
  const b = $(id);
  if (!b) return null;
  return b;
 };
 const wrapTiles = ids => {
  const first = box(ids[0]);
  if (!first) return;
  const g = document.createElement("div");
  g.className = "tiles";
  first.before(g);
  ids.forEach(i => {
   const b = box(i);
   if (b) g.append(b);
  });
 };
 const rc = $("rcount");
 if (rc) {
  const bar = document.createElement("div");
  bar.className = "cact";
  T.forEach(([id]) => {
   const b = $(id);
   if (b) bar.append(b);
  });
  rc.append(bar);
  const ph = () => {
   const end = !$("rcend").hidden;
   $("rcancel").hidden = end;
   $("rclose").hidden = !end;
   if (!end) $("rcont").hidden = false;
  };
  ph();
  new MutationObserver(ph).observe($("rcend"), {
   attributes: true,
   attributeFilter: [ "hidden" ]
  });
  const tt = document.querySelector("#rcwait .t");
  if (tt) {
   const b = $("rcd");
   if (b && b.nextSibling && b.nextSibling.nodeType === 3) b.nextSibling.textContent = " min";
  }
 }
 const paintT = () => {
  const en = typeof lang !== "undefined" && lang === "en";
  T.forEach(([id, ic, fr, enl]) => {
   const b = $(id);
   if (!b) return;
   b.replaceChildren();
   const s = document.createElement("span");
   s.textContent = en ? enl : fr;
   const im = document.createElement("img");
   im.src = "./assets/" + BG[ic] + ".svg";
   im.alt = "";
   b.append(im, s);
   b.setAttribute("aria-label", s.textContent);
  });
 };
 const EN = {
  Rechercher: "Search",
  "Résultats à proximité": "Nearby results",
  "Radar directionnel": "Directional radar",
  "Rayon de recherche": "Search radius",
  Accueil: "Home",
  Carte: "Map",
  Menu: "Menu",
  Profil: "Profile",
  Demandes: "Requests",
  Voir: "View",
  Disponible: "Available",
  "Demandes du jour": "Requests today",
  "Solde K-Coins": "K-Coin balance",
  "Nouvelle demande": "New request",
  Refuser: "Decline",
  Accepter: "Accept"
 };
 const FR = {};
 for (const k in EN) FR[EN[k]] = k;
 const relabel = () => {
  const en = typeof lang !== "undefined" && lang === "en";
  const D = en ? EN : FR;
  document.querySelectorAll(".cgo,.ccard .ctit,.crl>span:first-child,.sheet h2>span:first-child,.voir,.cnav button,.pnum span,.dcard button,.dcard .dtit").forEach(el => {
   for (const n of el.childNodes) {
    if (n.nodeType === 3) {
     const t = n.textContent.trim();
     if (D[t]) n.textContent = n.textContent.replace(t, D[t]);
    }
   }
  });
  const q = $("q");
  if (q && window.KK_APP === "client") q.placeholder = en ? "I am looking for a provider" : "Je cherche un prestataire";
  paintT();
 };
 relabel();
 const lb = $("lang");
 if (lb) new MutationObserver(relabel).observe(lb, {
  childList: true,
  characterData: true,
  subtree: true
 });
 const L = $("list");
 if (L) new MutationObserver(() => {
  if (typeof lang !== "undefined" && lang === "en") relabel();
 }).observe(L, {
  childList: true
 });
})();