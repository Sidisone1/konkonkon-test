(function() {
 const $ = i => document.getElementById(i);
 const mk = (tg, c, tx) => {
  const e = document.createElement(tg);
  if (c) e.className = c;
  if (tx != null) e.textContent = tx;
  return e;
 };
 const fic = document.querySelector("#fiche nav.sheet");
 if (fic) {
  const fst = mk("div", "fst");
  const pid = fic.querySelector(".pid");
  if (pid) pid.after(fst);
  const fill = () => {
   const pr = window.KK_FPR;
   if (!pr) return;
   fst.replaceChildren();
   const c = (v, l) => {
    const s = mk("span");
    s.append(mk("b", null, v), document.createTextNode(l));
    fst.append(s);
   };
   c((+pr.d || 0).toFixed(1).replace(".", ",") + " km", "distance");
   c(pr.note ? "◆ " + String(pr.note).replace(".", ",") : "—", "note");
   c($("fdl") && $("fdl").textContent || "—", "pour répondre");
  };
  document.addEventListener("kk:fiche", () => setTimeout(fill, 20));
  const fc = $("fchoose");
  if (fc && fc.lastChild && fc.lastChild.nodeType === 3) fc.lastChild.textContent = "Envoyer la demande";
  const lab = {
   fchat2: "Écrire",
   fcall: "Appeler",
   fvid: "Vidéo",
   fmap: "Itinéraire"
  };
  const order = [ "fchat2", "fcall", "fvid", "fmap" ];
  const acts = fic.querySelector(".acts");
  if (acts) order.forEach(id => {
   const b = $(id);
   if (!b) return;
   acts.append(b);
   if (b.lastChild && b.lastChild.nodeType === 3) b.lastChild.textContent = lab[id];
  });
 }
 const rdv = $("rdv"), rw = $("rwait");
 if (!rdv || !rw || window.KK_PRESTA) return;
 const trk = mk("div", "trk");
 trk.hidden = true;
 const eta = mk("div", "eta");
 const e1 = mk("span"), e2 = mk("span");
 e2.style.textAlign = "right";
 eta.append(e1, e2);
 const stp = mk("div", "stp");
 const S = [ "Acceptée", "En route", "Arrivé", "Terminé" ].map(x => {
  const s = mk("span", null, x);
  stp.append(s);
  return s;
 });
 const fin = mk("button", "fin", "Service terminé : noter le prestataire");
 fin.type = "button";
 trk.append(eta, stp, fin);
 rw.after(trk);
 let stage = 0, opened = false, curName = "";
 const km = () => {
  const m = /([\d,.]+)\s*(km|m)\b/.exec(($("rdist") || {}).textContent || "");
  if (!m) return null;
  const v = parseFloat(m[1].replace(",", "."));
  return m[2] === "m" ? v / 1e3 : v;
 };
 const paint = () => {
  const acc = rw.classList.contains("ok") || /a accepté/.test(($("rwt") || {}).textContent || "");
  if (rdv.hidden || !acc) {
   trk.hidden = true;
   opened = false;
   return;
  }
  curName = ($("rname") || {}).textContent || "le prestataire";
  trk.hidden = false;
  const d = km();
  if (stage < 1) stage = 1;
  if ((d != null && d < .15 || /Je suis arrivé/.test(($("rlog") || {}).textContent || "")) && stage < 2) stage = 2;
  const min = d == null ? null : Math.max(1, Math.ceil(d / 20 * 60));
  e1.replaceChildren(mk("small", null, stage >= 2 ? curName + " est" : curName + " arrive dans"), mk("b", null, stage >= 2 ? "arrivé" : min == null ? "…" : min + " min"));
  e2.replaceChildren(mk("small", null, "distance"), mk("b", null, d == null ? "–" : d < 1 ? Math.round(d * 1e3) + " m" : d.toFixed(1).replace(".", ",") + " km"));
  e2.lastChild.style.fontSize = "16px";
  S.forEach((s, i) => s.classList.toggle("ok", i <= stage));
  if (!opened) {
   opened = true;
   const mi = $("rmapin");
   if (mi && $("rmap") && $("rmap").hidden) try {
    mi.click();
   } catch (e) {}
  }
 };
 setInterval(paint, 1e3);
 new MutationObserver(paint).observe(rw, {
  attributes: true,
  childList: true,
  subtree: true,
  characterData: true
 });
 const ov = mk("div");
 ov.id = "kknote";
 ov.hidden = true;
 ov.setAttribute("role", "dialog");
 ov.setAttribute("aria-label", "Noter le service");
 const bx = mk("div", "bx");
 ov.append(bx);
 document.body.append(ov);
 const open = () => {
  let n = 0;
  const sel = new Set;
  bx.replaceChildren();
  bx.append(mk("b", null, "Comment s’est passé le service ?"), mk("small", null, curName));
  const st = mk("div", "st");
  const SB = [ 1, 2, 3, 4, 5 ].map(i => {
   const b = mk("button", null, "★");
   b.type = "button";
   b.setAttribute("aria-label", i + " étoile" + (i > 1 ? "s" : ""));
   b.onclick = () => {
    n = i;
    SB.forEach((x, k) => x.classList.toggle("on", k < i));
   };
   st.append(b);
   return b;
  });
  const ch = mk("div", "ch");
  [ "À l’heure", "Bon travail", "Poli", "Prix correct", "Propre" ].forEach(w => {
   const b = mk("button", null, w);
   b.type = "button";
   b.onclick = () => {
    b.classList.toggle("on");
    sel.has(w) ? sel.delete(w) : sel.add(w);
   };
   ch.append(b);
  });
  const vo = mk("button", "vo");
  vo.type = "button";
  const im = mk("img");
  im.src = "./assets/mode-vocal-bogolan.svg";
  im.alt = "";
  vo.append(im, document.createTextNode("Maintiens pour un avis vocal"));
  let rec = false;
  vo.addEventListener("pointerdown", e => {
   e.preventDefault();
   if (!rec && $("rrec")) {
    rec = true;
    vo.lastChild.textContent = "Je t’écoute… relâche pour envoyer";
    $("rrec").click();
   }
  });
  const stop = () => {
   if (rec) {
    rec = false;
    vo.lastChild.textContent = "Avis vocal envoyé";
    $("rrec").click();
   }
  };
  addEventListener("pointerup", stop);
  addEventListener("pointercancel", stop);
  const msg = mk("p");
  msg.setAttribute("role", "status");
  msg.style.margin = "0";
  const go = mk("button", "go", "Envoyer la note");
  go.type = "button";
  go.onclick = () => {
   if (!n) {
    msg.textContent = "Touche les étoiles pour noter.";
    return;
   }
   const txt = "⭐ Note : " + n + "/5" + (sel.size ? " · " + [ ...sel ].join(", ") : "");
   try {
    const A = JSON.parse(localStorage.getItem("kk-avis") || "[]");
    A.unshift({
     nom: curName,
     n: n,
     mots: [ ...sel ],
     h: (new Date).toISOString()
    });
    localStorage.setItem("kk-avis", JSON.stringify(A.slice(0, 100)));
   } catch (e) {}
   try {
    const R0 = window.kkGetR && kkGetR();
    const me0 = kkMeId();
    if (R0 && me0 && kkUuid(R0.id) && R0.oid) kkBase(c => c.from("avis").insert({
     rencontre_id: R0.id,
     auteur_id: me0,
     prestataire_id: +R0.oid,
     note: n,
     mots: [ ...sel ]
    }));
   } catch (e) {}
   const tx = $("rtxt"), g = $("rgo");
   if (tx && g) {
    tx.value = txt;
    g.click();
   }
   stage = 3;
   paint();
   ov.hidden = true;
  };
  const sk = mk("button", "skip", "Passer");
  sk.type = "button";
  sk.onclick = () => {
   ov.hidden = true;
  };
  bx.append(st, ch, vo, go, msg, sk);
  ov.hidden = false;
 };
 fin.onclick = open;
})();