(function() {
 if (window.KK_APP !== "client") return;
 const $ = i => document.getElementById(i), hd = document.querySelector("header");
 const br = document.createElement("div");
 br.className = "cbrand";
 br.innerHTML = '<span class="ck" aria-hidden="true">K</span><div><b><span class="a">Kon</span><span class="o">Kon</span><span class="a">Kon</span></b><small>Bamako, Mali</small></div>';
 hd.prepend(br);
 const bg = $("burger");
 bg.setAttribute("aria-label", "Menu");
 hd.append(bg);
 const dv = document.createElement("div");
 dv.className = "cdiv";
 dv.setAttribute("aria-hidden", "true");
 hd.after(dv);
 const wrap = $("wrap"), card = document.createElement("section");
 card.className = "ccard";
 card.setAttribute("aria-label", "Radar directionnel");
 wrap.before(card);
 const sp = (c, tx) => {
  const s = document.createElement("span");
  s.className = c;
  s.textContent = tx;
  return s;
 };
 const badge = sp("cbadge", ""), count = sp("ccount", "");
 card.append(sp("ctit", "Radar directionnel"), badge, sp("cnsew n", "N"), sp("cnsew s", "S"), sp("cnsew e", "E"), sp("cnsew o", "O"), wrap, count);
 const ray = document.querySelector(".ray"), ctrl = document.querySelector(".ctrl");
 card.after(ray);
 ray.after(ctrl);
 const crl = document.createElement("div");
 crl.className = "crl";
 const l1 = sp("", "Rayon de recherche"), l2 = sp("", "");
 crl.append(l1, l2);
 ray.prepend(crl);
 const go = document.createElement("button");
 go.type = "button";
 go.className = "cgo";
 go.textContent = "Rechercher";
 go.onclick = () => {
  const f = $("f");
  if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event("submit", {
   cancelable: true
  }));
 };
 ctrl.after(go);
 $("q").placeholder = "Je cherche un prestataire";
 const upd = () => {
  const m = /(\d+)\s*km/.exec($("rl").textContent || "");
  const v = m ? m[1] + " km" : "";
  badge.textContent = v;
  l2.textContent = v;
  const n = /\((\d+)\)/.exec($("ct").textContent || "");
  count.textContent = (n ? n[1] : "0") + " prestataires autour de vous";
 };
 upd();
 new MutationObserver(upd).observe($("rl"), {
  childList: true,
  characterData: true,
  subtree: true
 });
 new MutationObserver(upd).observe($("ct"), {
  childList: true,
  characterData: true,
  subtree: true
 });
 const h2 = document.querySelector(".sheet h2");
 const rt = sp("", "Résultats à proximité");
 h2.prepend(rt);
 $("ct").style.display = "none";
 const ic = {
  acc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9H5z"/><path d="M10 20v-5h4v5"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21l3-4M8 10h8"/></svg>',
  pro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>'
 };
 const nav = document.createElement("nav");
 nav.className = "cnav";
 nav.setAttribute("aria-label", "Navigation");
 const nb = (k, lbl, fn) => {
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = ic[k];
  b.append(document.createTextNode(lbl));
  b.onclick = () => {
   nav.querySelectorAll("button").forEach(x => x.removeAttribute("aria-current"));
   b.setAttribute("aria-current", "page");
   fn();
  };
  return b;
 };
 const home = nb("acc", "Accueil", () => {
  try {
   $("rlist").hidden = true;
  } catch (e) {}
  scrollTo({
   top: 0,
   behavior: "smooth"
  });
 });
 home.setAttribute("aria-current", "page");
 Object.assign(ic, {
  rad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
  not: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  men: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'
 });
 nav.append(home, nb("rad", "Radar", () => {
  try {
   $("rlist").hidden = true;
  } catch (e) {}
  card.scrollIntoView({
   behavior: "smooth",
   block: "start"
  });
 }), nb("not", "Notifications", () => {
  const b = $("bell");
  if (b) b.click();
 }), nb("pro", "Profil", () => menuGo(/profil/i)));
 function menuGo(re) {
  $("burger").click();
  setTimeout(() => {
   const b = [ ...document.querySelectorAll("#menu button") ].find(x => re.test(x.textContent));
   if (b) b.click();
  }, 80);
 }
 document.body.append(nav);
})();