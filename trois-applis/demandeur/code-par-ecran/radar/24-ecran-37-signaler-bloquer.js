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
  } catch (e) {}
 };
 window.kkBloque = p => {
  const L = g("bloques", []);
  return !!p && L.some(x => x === p.u || x === p.n || p.cid && x === "#" + p.cid);
 };
 const top = document.querySelector("#rdv .rtop");
 if (top && !$("rsigb")) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "rc";
  b.id = "rsigb";
  b.setAttribute("aria-label", "Signaler ou bloquer");
  b.textContent = "⚑";
  b.style.cssText = "font-size:20px;font-weight:900;color:#c0392b";
  top.append(b);
  b.onclick = () => open();
 }
 const ov = document.createElement("div");
 ov.id = "kksig";
 ov.hidden = true;
 ov.setAttribute("role", "dialog");
 ov.setAttribute("aria-label", "Signaler ou bloquer");
 ov.style.cssText = "position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.45);display:grid;align-items:end";
 document.body.append(ov);
 function open() {
  const R = window.kkGetR && kkGetR();
  const nom = R && R.oname || "cette personne";
  let why = null;
  ov.replaceChildren();
  ov.hidden = false;
  const c = document.createElement("div");
  c.style.cssText = "background:var(--bg,#fbf8f1);border-radius:20px 20px 0 0;padding:16px;display:grid;gap:10px;max-width:520px;margin:0 auto;width:100%;box-sizing:border-box;color:#0f3d2e";
  const h = document.createElement("b");
  h.textContent = "Signaler " + nom;
  h.style.fontSize = "18px";
  const grid = document.createElement("div");
  grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:8px";
  const RS = [ [ "⏰", "Retard" ], [ "😠", "Comportement" ], [ "⚠️", "Arnaque" ], [ "…", "Autre" ] ];
  const paint = () => [ ...grid.children ].forEach(x => {
   const on = x.dataset.r === why;
   x.style.borderColor = on ? "#f39a1e" : "#d6e3d9";
   x.style.background = on ? "#fff3d9" : "#fff";
  });
  RS.forEach(([i, t]) => {
   const b = document.createElement("button");
   b.type = "button";
   b.className = "sigr";
   b.dataset.r = t;
   b.style.cssText = "padding:16px 6px;border-radius:14px;border:2px solid #d6e3d9;background:#fff;font:inherit;font-weight:800;color:#0f3d2e;cursor:pointer;display:grid;gap:4px;justify-items:center";
   b.innerHTML = '<span style="font-size:24px">' + i + "</span>";
   b.append(t);
   b.onclick = () => {
    why = t;
    paint();
   };
   grid.append(b);
  });
  const ta = document.createElement("textarea");
  ta.className = "sigtx";
  ta.rows = 2;
  ta.placeholder = "Explique en quelques mots (facultatif)";
  ta.style.cssText = "border:1.5px solid #d6e3d9;border-radius:12px;padding:10px;font:inherit;width:100%;box-sizing:border-box";
  const mic = document.createElement("button");
  mic.type = "button";
  mic.className = "sigmic";
  mic.textContent = "🎤 Maintiens pour parler";
  mic.style.cssText = "padding:10px;border-radius:12px;border:1px solid #d6e3d9;background:#fff;font:inherit;font-weight:700;color:#0f3d2e";
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  mic.onpointerdown = () => {
   if (!SR) {
    st.textContent = "La dictée n’est pas disponible sur ce téléphone : écris le message.";
    return;
   }
   try {
    rec = new SR;
    rec.lang = lang === "en" ? "en-US" : "fr-FR";
    rec.onresult = e => {
     ta.value = (ta.value ? ta.value + " " : "") + [ ...e.results ].map(r => r[0].transcript).join(" ");
    };
    rec.start();
    mic.textContent = "🎤 Je t’écoute…";
   } catch (e) {}
  };
  mic.onpointerup = mic.onpointerleave = () => {
   try {
    rec && rec.stop();
   } catch (e) {}
   rec = null;
   mic.textContent = "🎤 Maintiens pour parler";
  };
  const st = document.createElement("small");
  st.className = "sigst";
  st.setAttribute("role", "status");
  st.style.color = "#4d6b5f";
  const send = document.createElement("button");
  send.type = "button";
  send.className = "sigsend";
  send.textContent = "Envoyer le signalement";
  send.style.cssText = "padding:14px;border-radius:14px;border:0;background:#1f8f4e;color:#fff;font:inherit;font-weight:800";
  send.onclick = async () => {
   if (!why) {
    st.textContent = "Choisis d’abord une raison.";
    return;
   }
   const e = {
    nom: nom,
    rid: R && R.id,
    oid: R && R.oid,
    raison: why,
    texte: ta.value.trim(),
    le: (new Date).toISOString()
   };
   const L = g("signalements", []);
   L.push(e);
   s("signalements", L);
   let base = false;
   try {
    if (window.kkSb) {
     const cl = await window.kkSb();
     const r = await cl.from("signalements").insert({
      rencontre_id: e.rid || null,
      signale_id: e.oid || null,
      raison: e.raison,
      texte: e.texte || null,
      motif: (e.raison + (e.texte ? " : " + e.texte : "")).slice(0, 500)
     });
     base = !r.error;
    }
   } catch (x) {}
   st.textContent = base ? "Signalement envoyé. Merci." : "Signalement gardé sur ce téléphone. Il partira quand la base sera prête.";
   send.disabled = true;
  };
  const bl = document.createElement("button");
  bl.type = "button";
  bl.className = "sigblock";
  bl.textContent = "Bloquer " + nom;
  bl.style.cssText = "margin-top:8px;padding:14px;border-radius:14px;border:2px solid #c0392b;background:#fff;color:#c0392b;font:inherit;font-weight:900";
  bl.onclick = () => {
   if (bl.dataset.ok !== "1") {
    bl.dataset.ok = "1";
    bl.textContent = "Toucher encore pour bloquer " + nom;
    return;
   }
   const L = g("bloques", []);
   const k = R && R.oid ? "#" + R.oid : nom;
   if (!L.includes(k)) L.push(k);
   if (nom && !L.includes(nom)) L.push(nom);
   s("bloques", L);
   bl.textContent = nom + " est bloqué : il ne paraîtra plus sur ton radar.";
   bl.disabled = true;
  };
  const x = document.createElement("button");
  x.type = "button";
  x.textContent = "Fermer";
  x.className = "sigclose";
  x.style.cssText = "padding:10px;border:0;background:none;font:inherit;font-weight:700;color:#4d6b5f";
  x.onclick = () => {
   ov.hidden = true;
  };
  c.append(h, grid, ta, mic, send, st, bl, x);
  ov.append(c);
 }
 ov.addEventListener("click", e => {
  if (e.target === ov) ov.hidden = true;
 });
})();