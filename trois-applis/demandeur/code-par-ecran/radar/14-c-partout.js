(function() {
 const $ = i => document.getElementById(i);
 if (window.KK_APP === "client") {
  const sh = document.querySelector("section.sheet"), h2 = sh && sh.querySelector("h2"), gr = sh && sh.querySelector(".grip");
  if (sh && h2) {
   const tog = v => sh.classList.toggle("up", v);
   let y0 = null;
   [ h2, gr ].forEach(el => {
    if (!el) return;
    el.addEventListener("pointerdown", e => {
     y0 = e.clientY;
    });
    el.addEventListener("pointerup", e => {
     if (y0 == null) return;
     const dy = e.clientY - y0;
     y0 = null;
     if (dy < -25) tog(true); else if (dy > 25) tog(false); else tog(!sh.classList.contains("up"));
    });
   });
   new MutationObserver(() => {
    if (!document.documentElement.classList.contains("kk-res")) tog(false);
   }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: [ "class" ]
   });
  }
  const nav = document.querySelector(".cnav");
  if (nav) {
   const bs = [ ...nav.querySelectorAll("button") ];
   const by = t => bs.find(b => b.textContent.trim() === t);
   const a = by("Accueil"), n = by("Notifications"), r = by("Radar"), p = by("Profil");
   if (a && n && r && p) {
    nav.append(a, n, r, p);
    nav.classList.add("cbig");
    r.classList.add("big");
    r.setAttribute("aria-label", "Radar");
   }
  }
 }
 document.querySelectorAll(".cgest").forEach(w => {
  const b = w.querySelector("button");
  const l = w.children[2];
  if (!b || !l) return;
  l.textContent = b.id === "cacc" ? "Prendre" : "Raccrocher";
 });
})();