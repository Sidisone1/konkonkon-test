(function() {
 const $ = i => document.getElementById(i);
 const MO = [ "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre" ], JR = [ "dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi" ];
 const p2 = n => String(n).padStart(2, "0");
 const LSg = (k, d) => {
  try {
   const v = localStorage.getItem("kk-" + k);
   return v == null ? d : JSON.parse(v);
  } catch (e) {
   return d;
  }
 }, LSs = (k, v) => {
  try {
   localStorage.setItem("kk-" + k, JSON.stringify(v));
  } catch (e) {}
 };
 const RE = /📅 Rendez-vous (proposé|accepté|refusé) pour \S+ (\d\d)\/(\d\d)\/(\d{4}) à (\d\d)h(\d\d)/;
 const txt = (k, d) => "📅 Rendez-vous " + k + " pour " + JR[d.getDay()] + " " + p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear() + " à " + p2(d.getHours()) + "h" + p2(d.getMinutes());
 const send = t => {
  const a = $("rtxt"), g = $("rgo");
  if (!a || !g) return false;
  a.value = t;
  g.click();
  return true;
 };
 const keepDb = (st, d, R) => {
  const me0 = kkMeId();
  if (!R || !me0 || !kkUuid(R.id)) return;
  if (st === "proposé" && R.iAmD) kkBase(c => c.from("rendez_vous").insert({
   rencontre_id: R.id,
   demandeur_id: me0,
   prestataire_id: +R.oid,
   debut: d.toISOString()
  })); else if (st !== "proposé") kkBase(c => c.from("rendez_vous").update({
   statut: st === "accepté" ? "accepte" : "refuse"
  }).eq("rencontre_id", R.id).eq("debut", d.toISOString()));
 };
 window.kkRdvDb = keepDb;
 const keep = (st, d) => {
  const R = window.kkGetR && kkGetR();
  if (!R) return;
  const L = LSg("rdvs", []);
  const id = (R.id || R.oname) + "@" + d.toISOString();
  const i = L.findIndex(x => x.id === id);
  const e = {
   id: id,
   when: d.toISOString(),
   st: st,
   nom: R.oname,
   rid: R.id,
   oid: R.oid,
   iAmD: R.iAmD,
   pr: R.pr
  };
  if (i < 0) L.push(e); else L[i] = Object.assign(L[i], {
   st: st
  });
  LSs("rdvs", L);
 };
 const top = document.querySelector("#rdv .rtop");
 if (top && !$("rrdvb")) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "rc";
  b.id = "rrdvb";
  b.setAttribute("aria-label", "Prendre rendez-vous");
  b.innerHTML = '<img src="./assets/menu-rendezvous.svg" alt="">';
  const mb = $("rmapb");
  mb ? mb.before(b) : top.append(b);
  b.onclick = () => openPick();
 }
 const ov = document.createElement("div");
 ov.id = "kkrdv";
 ov.hidden = true;
 ov.setAttribute("role", "dialog");
 ov.setAttribute("aria-label", "Prendre rendez-vous");
 document.body.append(ov);
 let vm, sel, hh = null, mm = 0, pm = true;
 function openPick() {
  const n = new Date;
  vm = new Date(n.getFullYear(), n.getMonth(), 1);
  sel = null;
  hh = null;
  mm = 0;
  pm = n.getHours() >= 12;
  draw();
  ov.hidden = false;
 }
 function draw() {
  const L = LSg("rdvs", []).filter(x => x.st !== "refusé");
  const n = new Date;
  n.setHours(0, 0, 0, 0);
  const R0 = window.kkGetR && kkGetR();
  const nom = R0 && R0.oname || "";
  const bx = document.createElement("div");
  bx.className = "bx";
  const hd = document.createElement("div");
  hd.className = "kh";
  const pv = document.createElement("button");
  pv.type = "button";
  pv.textContent = "‹";
  pv.setAttribute("aria-label", "Mois précédent");
  pv.disabled = vm <= new Date(n.getFullYear(), n.getMonth(), 1);
  pv.onclick = () => {
   vm = new Date(vm.getFullYear(), vm.getMonth() - 1, 1);
   draw();
  };
  const nx = document.createElement("button");
  nx.type = "button";
  nx.textContent = "›";
  nx.setAttribute("aria-label", "Mois suivant");
  nx.onclick = () => {
   vm = new Date(vm.getFullYear(), vm.getMonth() + 1, 1);
   draw();
  };
  const t = document.createElement("b");
  t.className = "kmois";
  t.textContent = MO[vm.getMonth()][0].toUpperCase() + MO[vm.getMonth()].slice(1) + " " + vm.getFullYear();
  hd.append(pv, t, nx);
  const g = document.createElement("div");
  g.className = "kcal";
  [ "L", "M", "M", "J", "V", "S", "D" ].forEach(d => {
   const e = document.createElement("b");
   e.textContent = d;
   g.append(e);
  });
  const off = (vm.getDay() + 6) % 7;
  for (let i = 0; i < off; i++) g.append(document.createElement("span"));
  const nd = new Date(vm.getFullYear(), vm.getMonth() + 1, 0).getDate();
  for (let d = 1; d <= nd; d++) {
   const dt = new Date(vm.getFullYear(), vm.getMonth(), d);
   const b = document.createElement("button");
   b.type = "button";
   b.textContent = d;
   b.className = "kday";
   if (dt < n) b.disabled = true;
   if (L.some(x => new Date(x.when).toDateString() === dt.toDateString())) b.classList.add("pris");
   if (dt.getTime() === n.getTime()) b.classList.add("auj");
   if (sel && dt.toDateString() === sel.toDateString()) b.classList.add("on");
   b.onclick = () => {
    sel = dt;
    draw();
   };
   g.append(b);
  }
  const ck = document.createElement("div");
  ck.className = "kclock";
  for (let i = 1; i <= 12; i++) {
   const a = (i * 30 - 90) * Math.PI / 180;
   const b = document.createElement("button");
   b.type = "button";
   b.textContent = i;
   b.className = "kh12" + (hh === i ? " on" : "");
   b.style.left = "calc(50% + " + (Math.cos(a) * 41).toFixed(1) + "% - 18px)";
   b.style.top = "calc(50% + " + (Math.sin(a) * 41).toFixed(1) + "% - 18px)";
   b.onclick = () => {
    hh = i;
    draw();
   };
   ck.append(b);
  }
  const hand = document.createElement("i");
  hand.className = "khand";
  hand.hidden = hh == null;
  if (hh != null) hand.style.transform = "rotate(" + (hh % 12 * 30 - 90) + "deg)";
  const dot = document.createElement("i");
  dot.className = "kdot";
  ck.append(hand, dot);
  const opt = document.createElement("div");
  opt.className = "kopt";
  [ [ 0, "00" ], [ 15, "15" ], [ 30, "30" ], [ 45, "45" ] ].forEach(([v, l]) => {
   const b = document.createElement("button");
   b.type = "button";
   b.textContent = ":" + l;
   b.className = mm === v ? "on" : "";
   b.onclick = () => {
    mm = v;
    draw();
   };
   opt.append(b);
  });
  [ [ "Matin", false ], [ "Après-midi", true ] ].forEach(([l, v]) => {
   const b = document.createElement("button");
   b.type = "button";
   b.textContent = l;
   b.className = "kpm" + (pm === v ? " on" : "");
   b.onclick = () => {
    pm = v;
    draw();
   };
   opt.append(b);
  });
  const when = () => {
   if (!sel || hh == null) return null;
   const d = new Date(sel);
   d.setHours(hh % 12 + (pm ? 12 : 0), mm, 0, 0);
   return d;
  };
  const w = when();
  const sum = document.createElement("p");
  sum.className = "ksum";
  sum.textContent = w ? JR[w.getDay()][0].toUpperCase() + JR[w.getDay()].slice(1) + " " + w.getDate() + " " + MO[w.getMonth()] + " · " + p2(w.getHours()) + "h" + p2(w.getMinutes()) : sel ? "Touche l’heure sur l’horloge" : "Touche un jour sur le calendrier";
  const go = document.createElement("button");
  go.type = "button";
  go.className = "kgo";
  go.textContent = "Envoyer à " + (nom || "le prestataire");
  go.disabled = !w || w < new Date;
  go.onclick = () => {
   const d = when();
   if (!d) return;
   if (send(txt("proposé", d))) {
    keep("proposé", d);
    try {
     keepDb("proposé", d, kkGetR());
    } catch (e) {}
    ov.hidden = true;
   }
  };
  const x = document.createElement("button");
  x.type = "button";
  x.className = "kx";
  x.textContent = "Fermer";
  x.onclick = () => {
   ov.hidden = true;
  };
  const ti = document.createElement("b");
  ti.textContent = "Rendez-vous" + (nom ? " avec " + nom : "");
  bx.append(ti, hd, g, ck, opt, sum, go, x);
  ov.replaceChildren(bx);
 }
 window.kkRdvOpen = openPick;
 const scan = () => {
  const log = $("rlog");
  if (!log) return;
  log.querySelectorAll(".m").forEach(m => {
   if (m.__rdv) return;
   const t = m.textContent || "";
   const g = RE.exec(t);
   if (!g) return;
   m.__rdv = 1;
   const d = new Date(+g[4], +g[3] - 1, +g[2], +g[5], +g[6]);
   if (g[1] === "accepté" || g[1] === "refusé") {
    keep(g[1], d);
    return;
   }
   keep("proposé", d);
   const mine = m.classList.contains("me");
   const L = LSg("rdvs", []);
   const e = L.find(x => x.when === d.toISOString());
   if (mine || e && e.st !== "proposé") return;
   const r = document.createElement("div");
   r.className = "krep";
   const a = document.createElement("button");
   a.type = "button";
   a.textContent = "Accepter";
   a.className = "ok";
   const n = document.createElement("button");
   n.type = "button";
   n.textContent = "Refuser";
   a.onclick = () => {
    if (send(txt("accepté", d))) {
     keep("accepté", d);
     try {
      keepDb("accepté", d, kkGetR());
     } catch (e) {}
     r.remove();
    }
   };
   n.onclick = () => {
    if (send(txt("refusé", d))) {
     keep("refusé", d);
     try {
      keepDb("refusé", d, kkGetR());
     } catch (e) {}
     r.remove();
    }
   };
   r.append(n, a);
   m.append(r);
  });
 };
 const lg = $("rlog");
 if (lg) new MutationObserver(scan).observe(lg, {
  childList: true,
  subtree: true
 });
 const toast = document.createElement("div");
 toast.id = "kkrappel";
 toast.hidden = true;
 document.body.append(toast);
 const remind = () => {
  const L = LSg("rdvs", []);
  const now = Date.now();
  let ch = false;
  L.forEach(x => {
   if (x.st !== "accepté") return;
   const t = new Date(x.when).getTime();
   if (t < now - 36e5) return;
   const same = new Date(x.when).toDateString() === (new Date).toDateString();
   const k = t - now <= 30 * 6e4 ? "r30" : same ? "rj" : null;
   if (!k || x[k]) return;
   x[k] = 1;
   ch = true;
   const d = new Date(x.when);
   toast.replaceChildren();
   const b = document.createElement("b");
   b.textContent = "⏰ Rendez-vous à " + p2(d.getHours()) + "h" + p2(d.getMinutes()) + (same ? " aujourd’hui" : "");
   const s = document.createElement("span");
   s.textContent = "avec " + (x.nom || "");
   const op = call => {
    toast.hidden = true;
    try {
     kkOpenRdv(x.pr || {
      u: x.nom
     }, {
      id: x.rid,
      oid: x.oid,
      acc: true,
      iAmD: x.iAmD !== false
     }, "chat");
     if (call) setTimeout(() => {
      const c = $("raud");
      if (c) c.click();
     }, 400);
    } catch (e) {}
   };
   const w = document.createElement("button");
   w.type = "button";
   w.textContent = "Écrire";
   w.onclick = () => op(false);
   const c = document.createElement("button");
   c.type = "button";
   c.textContent = "Appeler";
   c.className = "ok";
   c.onclick = () => op(true);
   const z = document.createElement("button");
   z.type = "button";
   z.textContent = "✕";
   z.setAttribute("aria-label", "Fermer");
   z.onclick = () => {
    toast.hidden = true;
   };
   const row = document.createElement("div");
   row.append(w, c);
   toast.append(z, b, s, row);
   toast.hidden = false;
   try {
    kkNotif("Rendez-vous à " + p2(d.getHours()) + "h" + p2(d.getMinutes()) + " avec " + (x.nom || ""));
   } catch (e) {}
  });
  if (ch) LSs("rdvs", L);
 };
 setInterval(remind, 3e4);
 setTimeout(remind, 1500);
 window.kkRdvRemind = remind;
})();