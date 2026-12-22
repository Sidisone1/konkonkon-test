(function() {
 const IMG_MAX = 3 * 1024 * 1024, VID_MAX = 10 * 1024 * 1024, W = 720, H = 1280;
 const db = () => new Promise((ok, ko) => {
  try {
   const r = indexedDB.open("kk-campagnes", 1);
   r.onupgradeneeded = () => r.result.createObjectStore("c", {
    keyPath: "id"
   });
   r.onsuccess = () => ok(r.result);
   r.onerror = () => ko(r.error);
  } catch (e) {
   ko(e);
  }
 });
 const all = async () => {
  const d = await db();
  return new Promise(ok => {
   const q = d.transaction("c").objectStore("c").getAll();
   q.onsuccess = () => ok(q.result || []);
   q.onerror = () => ok([]);
  });
 };
 const put = async c => {
  const d = await db();
  return new Promise((ok, ko) => {
   const t = d.transaction("c", "readwrite");
   t.objectStore("c").put(c);
   t.oncomplete = () => ok();
   t.onerror = () => ko(t.error);
  });
 };
 const del = async id => {
  const d = await db();
  return new Promise(ok => {
   const t = d.transaction("c", "readwrite");
   t.objectStore("c").delete(id);
   t.oncomplete = () => ok();
   t.onerror = () => ok();
  });
 };
 const remote = async () => {
  try {
   if (!window.kkSb) return [];
   const cl = await window.kkSb();
   const r = await cl.from("campagnes").select("id,auteur_id,titre,type,objet,texte,media_chemin,media_type,debut,fin,zone,km,arretee").order("created_at", {
    ascending: false
   }).limit(50);
   if (r.error || !r.data) return [];
   const out = [];
   for (const x of r.data) {
    let url = null;
    try {
     const su = await cl.storage.from("campagnes").createSignedUrl(x.media_chemin, 3600);
     url = su && su.data && su.data.signedUrl;
    } catch (e) {}
    if (!url) continue;
    out.push({
     id: x.id,
     dbid: x.id,
     remote: true,
     titre: x.titre,
     type: x.type,
     objet: x.objet,
     texte: x.texte,
     kind: x.media_type,
     url: url,
     debut: x.debut,
     fin: x.fin,
     zone: x.zone,
     km: x.km,
     stop: x.arretee
    });
   }
   return out;
  } catch (e) {
   return [];
  }
 };
 const allPlus = async () => {
  const L = await all().catch(() => []);
  const R = await remote();
  return L.concat(R.filter(r => !L.some(l => l.dbid === r.id)));
 };
 const active = c => {
  const n = (new Date).toISOString().slice(0, 10);
  return !c.stop && (!c.debut || c.debut <= n) && (!c.fin || c.fin >= n);
 };
 const mo = n => (n / 1048576).toFixed(1).replace(".", ",") + " Mo";
 async function fitImage(file) {
  const url = URL.createObjectURL(file);
  const im = await new Promise((ok, ko) => {
   const i = new Image;
   i.onload = () => ok(i);
   i.onerror = ko;
   i.src = url;
  });
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d");
  const r = Math.max(W / im.naturalWidth, H / im.naturalHeight);
  const w = im.naturalWidth * r, h = im.naturalHeight * r;
  g.fillStyle = "#0f3d2e";
  g.fillRect(0, 0, W, H);
  g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  URL.revokeObjectURL(url);
  for (const q of [ .9, .8, .7, .6, .5, .4 ]) {
   const b = await new Promise(ok => cv.toBlob(ok, "image/jpeg", q));
   if (b && b.size <= IMG_MAX) return b;
  }
  throw new Error("trop lourde");
 }
 async function fitVideo(file, onp) {
  const url = URL.createObjectURL(file);
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.src = url;
  await new Promise((ok, ko) => {
   v.onloadedmetadata = ok;
   v.onerror = ko;
  });
  const dur = v.duration || 0;
  if (!(dur > 0) || !window.MediaRecorder) throw new Error(window.MediaRecorder ? "durée inconnue" : "compression vidéo impossible sur ce téléphone");
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d");
  const st = cv.captureStream(30);
  const bps = Math.max(25e4, Math.min(25e5, Math.floor(VID_MAX * 8 * .85 / dur) - 64e3));
  const type = [ "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4" ].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  const rec = new MediaRecorder(st, {
   mimeType: type || undefined,
   videoBitsPerSecond: bps
  });
  const ch = [];
  rec.ondataavailable = e => {
   if (e.data && e.data.size) ch.push(e.data);
  };
  const draw = () => {
   const r = Math.max(W / v.videoWidth, H / v.videoHeight);
   const w = v.videoWidth * r, h = v.videoHeight * r;
   g.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
   onp && onp(v.currentTime / dur);
   if (!v.ended && !v.paused) requestAnimationFrame(draw);
  };
  rec.start(500);
  await v.play();
  draw();
  await new Promise(ok => v.onended = ok);
  rec.stop();
  await new Promise(ok => rec.onstop = ok);
  URL.revokeObjectURL(url);
  const b = new Blob(ch, {
   type: type.split(";")[0] || "video/webm"
  });
  if (b.size > VID_MAX) throw new Error("encore trop lourde (" + mo(b.size) + ") : choisis une vidéo plus courte");
  return b;
 }
 const media = (c, full) => {
  if (!c.blob && !c.url) return null;
  const u = c.url || URL.createObjectURL(c.blob);
  if (c.kind === "video") {
   const v = document.createElement("video");
   v.src = u;
   v.playsInline = true;
   v.controls = !full;
   v.muted = !!full;
   if (full) {
    v.autoplay = true;
   }
   v.style.cssText = "width:100%;max-height:" + (full ? "70vh" : "40vh") + ";border-radius:14px;background:#000;object-fit:cover";
   return v;
  }
  const i = document.createElement("img");
  i.src = u;
  i.alt = c.titre || "";
  i.style.cssText = "width:100%;max-height:" + (full ? "70vh" : "40vh") + ";object-fit:cover;border-radius:14px";
  return i;
 };
 window.kkCampPanel = async function(p, T) {
  const {el: el, bt: bt} = T;
  const box = el("div", null, "display:grid;gap:10px");
  p.append(box);
  const list = async () => {
   box.replaceChildren();
   const nb = bt("+ Nouvelle campagne", form, true);
   nb.className = "cnew";
   nb.style.cssText = "min-height:58px;border-radius:16px;background:#1f8f4e;color:#fff;font-size:18px;font-weight:900";
   box.append(nb);
   const L = (await all().catch(() => [])).sort((a, b) => (b.cree || "").localeCompare(a.cree || ""));
   if (!L.length) box.append(el("p", "Aucune campagne. Touche « Nouvelle campagne ».", "margin:0"));
   L.forEach(c => {
    const d = el("div", null, "background:#fff;border:1px solid var(--line);border-radius:16px;padding:10px;display:grid;gap:4px");
    d.className = "ccamp";
    const n = (new Date).toISOString().slice(0, 10);
    const left = c.fin ? Math.max(0, Math.ceil((new Date(c.fin) - new Date(n)) / 864e5) + 1) : null;
    d.append(el("b", c.titre || "Campagne", "font-size:16px"), el("small", [ c.objet, c.zone, c.km ? c.km + " km" : "", left != null ? left + " jour" + (left > 1 ? "s" : "") + " restant" + (left > 1 ? "s" : "") : "", (c.budget || 0) + " K-Coins" ].filter(Boolean).join(" · "), "color:var(--sub)"), el("em", active(c) ? "● En cours" : "● " + (c.stop ? "Arrêtée" : "Pas en cours"), "font-style:normal;font-weight:800;color:" + (active(c) ? "#1f8f4e" : "#c0392b")), el("small", (c.vues || 0) + " vue(s) complète(s) sur ce téléphone", "color:var(--sub)"));
    const r = el("div", null, "display:flex;gap:6px");
    r.append(bt("Voir", () => show(c)), bt(c.stop ? "Relancer" : "Arrêter", async () => {
     c.stop = !c.stop;
     await put(c);
     list();
    }), bt("Supprimer", async () => {
     await del(c.id);
     list();
    }));
    d.append(r);
    box.append(d);
   });
   box.append(el("p", "Le prix d’une campagne n’est pas encore fixé au cahier des charges : rien n’est débité (mode test). Les campagnes publiées partent aussi dans la base, pour que tout le monde les voie.", "font-size:12px;color:var(--sub);margin:0"));
  };
  function form() {
   box.replaceChildren();
   const f = el("form", null, "display:grid;gap:8px");
   f.className = "cform";
   const L = (l, x, h) => {
    const b = el("label", l, "display:grid;gap:3px;font-weight:700");
    x.style.cssText = "font:inherit;font-weight:400;padding:10px;border:1.5px solid #d6e3d9;border-radius:12px;min-height:46px;box-sizing:border-box;width:100%";
    b.append(x);
    if (h) b.append(el("small", h, "font-weight:400;color:var(--sub)"));
    f.append(b);
    return x;
   };
   const ti = L("Titre de la campagne", el("input"));
   ti.maxLength = 60;
   ti.required = true;
   ti.placeholder = "Ex. Plomberie rapide à Faladié";
   ti.name = "titre";
   const ty = L("Tu fais la promotion de", el("select"));
   [ [ "service", "Un service" ], [ "produit", "Un produit" ] ].forEach(([v, t]) => ty.append(new Option(t, v)));
   ty.name = "type";
   const sv = L("Service ou produit", el("input"));
   sv.setAttribute("list", "kkcsv");
   sv.maxLength = 60;
   sv.required = true;
   sv.name = "objet";
   const dl = document.createElement("datalist");
   dl.id = "kkcsv";
   (T.SERV || []).forEach(x => dl.append(new Option(x)));
   f.append(dl);
   const tx = L("Texte (court)", el("textarea"), "200 signes au plus. Pas de lien.");
   tx.maxLength = 200;
   tx.rows = 3;
   tx.name = "texte";
   const fi = L("Image ou vidéo", el("input"), "Image 3 Mo au plus, vidéo 10 Mo au plus. L’appli la cadre et la compresse toute seule.");
   fi.type = "file";
   fi.accept = "image/*,video/*";
   fi.name = "media";
   const pv = el("div", null, "display:grid;gap:4px");
   const ms = el("small", "", "color:var(--sub)");
   ms.setAttribute("role", "status");
   f.append(pv, ms);
   const today = (new Date).toISOString().slice(0, 10);
   const d1 = L("Début", el("input"));
   d1.type = "date";
   d1.value = today;
   d1.min = today;
   d1.name = "debut";
   const d2 = L("Fin", el("input"));
   d2.type = "date";
   const t7 = new Date(Date.now() + 6 * 864e5).toISOString().slice(0, 10);
   d2.value = t7;
   d2.min = today;
   d2.name = "fin";
   const zq = L("Quartier", el("select"));
   (T.QUART || []).forEach(q => zq.append(new Option(q[0], q[0])));
   zq.name = "zone";
   const km = L("Rayon autour du quartier (km)", el("input"));
   km.type = "number";
   km.min = 1;
   km.max = 50;
   km.value = 5;
   km.name = "km";
   const bu = L("Budget (K-Coins, mode test)", el("input"), "Prix d’une campagne pas encore fixé : rien n’est débité.");
   bu.type = "number";
   bu.min = 0;
   bu.value = 10;
   bu.name = "budget";
   let blob = null, kind = null;
   fi.onchange = async () => {
    const x = fi.files && fi.files[0];
    blob = null;
    kind = null;
    pv.replaceChildren();
    if (!x) return;
    const vid = /^video\//.test(x.type);
    ms.textContent = vid ? "Cadrage et compression de la vidéo… (elle est lue en entier, ça prend sa durée)" : "Cadrage de l’image…";
    try {
     blob = vid ? await fitVideo(x, r => {
      ms.textContent = "Compression de la vidéo : " + Math.round(r * 100) + " %";
     }) : await fitImage(x);
     kind = vid ? "video" : "image";
     ms.textContent = (vid ? "Vidéo" : "Image") + " prête : " + mo(blob.size) + " (cadrée en 9:16).";
     const tmp = {
      blob: blob,
      kind: kind
     };
     pv.append(media(tmp));
    } catch (e) {
     ms.textContent = "Impossible : " + (e && e.message || "fichier non lu") + ".";
     fi.value = "";
    }
   };
   const nolink = t => !/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|ml|fr|io|app|link)\b)/i.test(t);
   const go = bt("Publier la campagne", () => {}, true);
   go.type = "submit";
   go.style.cssText = "min-height:56px;border-radius:16px;background:#1f8f4e;color:#fff;font-size:18px;font-weight:900";
   f.append(go, bt("Annuler", list));
   f.onsubmit = async e => {
    e.preventDefault();
    if (!ti.value.trim() || !sv.value.trim()) {
     ms.textContent = "Mets un titre et le service ou le produit.";
     return;
    }
    if (![ ti.value, sv.value, tx.value ].every(nolink)) {
     ms.textContent = "Pas de lien dans la campagne.";
     return;
    }
    if (!blob) {
     ms.textContent = "Ajoute une image ou une vidéo.";
     return;
    }
    if (d2.value < d1.value) {
     ms.textContent = "La date de fin est avant le début.";
     return;
    }
    const m = T.me && T.me();
    const c = {
     id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
     titre: ti.value.trim(),
     type: ty.value,
     objet: sv.value.trim(),
     texte: tx.value.trim(),
     kind: kind,
     blob: blob,
     debut: d1.value,
     fin: d2.value,
     zone: zq.value,
     km: +km.value || 5,
     budget: Math.max(0, +bu.value | 0),
     auteur: m ? m.nom : "",
     cree: (new Date).toISOString(),
     vues: 0
    };
    try {
     await put(c);
     T.notif && T.notif("Campagne « " + c.titre + " » publiée (test)");
     list();
    } catch (x) {
     ms.textContent = "Le téléphone n’a pas pu garder la campagne (mémoire pleine ?).";
     return;
    }
    try {
     const me0 = kkMeId();
     if (me0 && window.kkSb) {
      const cl = await window.kkSb();
      const path = me0 + "/" + c.id + (c.kind === "video" ? ".webm" : ".jpg");
      const up = await cl.storage.from("campagnes").upload(path, c.blob, {
       contentType: c.blob.type || (c.kind === "video" ? "video/webm" : "image/jpeg"),
       upsert: false
      });
      if (!up.error) {
       const r = await cl.from("campagnes").insert({
        auteur_id: me0,
        titre: c.titre,
        type: c.type,
        objet: c.objet,
        texte: c.texte || null,
        media_chemin: path,
        media_type: c.kind,
        debut: c.debut,
        fin: c.fin,
        zone: c.zone || null,
        km: c.km,
        budget_k: c.budget
       }).select("id").single();
       if (!r.error && r.data) {
        c.dbid = r.data.id;
        await put(c);
       }
      }
     }
    } catch (x) {}
   };
   box.append(f);
  }
  list();
 };
 const ov = document.createElement("div");
 ov.id = "kkcamp";
 ov.hidden = true;
 ov.setAttribute("role", "dialog");
 ov.setAttribute("aria-label", "Campagne");
 document.body.append(ov);
 function show(c, onEnd) {
  ov.replaceChildren();
  const bx = document.createElement("div");
  bx.className = "bx";
  const x = document.createElement("button");
  x.type = "button";
  x.className = "kx";
  x.textContent = "✕ Fermer";
  x.onclick = () => {
   ov.hidden = true;
   ov.replaceChildren();
  };
  const tag = document.createElement("small");
  tag.textContent = "Campagne" + (c.auteur ? " · " + c.auteur : "");
  const t = document.createElement("b");
  t.textContent = c.titre || "";
  const o = document.createElement("span");
  o.textContent = [ c.objet, c.zone ].filter(Boolean).join(" · ");
  const tx = document.createElement("p");
  tx.textContent = c.texte || "";
  const md = media(c, true);
  bx.append(x, tag);
  if (md) bx.append(md);
  bx.append(t, o, tx);
  ov.append(bx);
  ov.hidden = false;
  const done = () => {
   onEnd && onEnd(c);
  };
  if (md && md.tagName === "VIDEO") {
   md.onended = done;
   md.play && md.play().catch(() => {});
  } else setTimeout(() => {
   if (!ov.hidden) done();
  }, 5e3);
 }
 window.kkCampShow = show;
 const pts = c => {
  const V = (() => {
   try {
    return JSON.parse(localStorage.getItem("kk-camp-vues") || "{}");
   } catch (e) {
    return {};
   }
  })();
  if (V[c.id]) return false;
  V[c.id] = Date.now();
  try {
   localStorage.setItem("kk-camp-vues", JSON.stringify(V));
  } catch (e) {}
  c.vues = (c.vues || 0) + 1;
  if (!c.remote) put(c).catch(() => {});
  const me0 = kkMeId();
  if (me0 && c.dbid) kkBase(cl => cl.from("campagnes_vues").insert({
   campagne_id: c.dbid,
   compte_id: me0
  }));
  return true;
 };
 window.kkCampFeed = async function(p0, T) {
  const {el: el, bt: bt} = T;
  const p = el("div", null, "display:grid;gap:10px");
  p0.append(p);
  const L = (await allPlus()).filter(active);
  const V = (() => {
   try {
    return JSON.parse(localStorage.getItem("kk-camp-vues") || "{}");
   } catch (e) {
    return {};
   }
  })();
  p.append(el("p", "Regarde les campagnes jusqu’au bout pour gagner des points (une fois par campagne). Barème des points pas encore fixé : 0 point pour l’instant.", "font-size:13px;margin:0"));
  const n = Object.keys(V).length;
  p.append(el("b", "Campagnes regardées jusqu’au bout : " + n + " · points : 0", "display:block"));
  if (!L.length) {
   p.append(el("p", "Aucune campagne en cours pour l’instant."));
   return;
  }
  L.forEach(c => {
   const d = el("div", null, "background:#fff;border:1px solid var(--line);border-radius:16px;padding:10px;display:grid;gap:6px");
   d.className = "cfil";
   const md = media(c, false);
   if (md) {
    md.style.maxHeight = "34vh";
    d.append(md);
    if (md.tagName === "VIDEO") md.onended = () => {
     if (pts(c)) {
      st.textContent = "✓ Regardée jusqu’au bout";
     }
    };
   }
   d.append(el("b", c.titre || "", ""), el("small", [ c.objet, c.zone, c.auteur ].filter(Boolean).join(" · "), "color:var(--sub)"));
   if (c.texte) d.append(el("span", c.texte));
   const st = el("em", V[c.id] ? "✓ Regardée jusqu’au bout" : "", "font-style:normal;font-weight:800;color:#1f8f4e");
   d.append(st, bt("Plein écran", () => show(c, x => {
    if (pts(x)) st.textContent = "✓ Regardée jusqu’au bout";
   })));
   p.append(d);
  });
 };
 setTimeout(async () => {
  try {
   if (sessionStorage.getItem("kk-camp-vu")) return;
   const L = (await allPlus()).filter(active);
   if (!L.length) return;
   sessionStorage.setItem("kk-camp-vu", "1");
   const c = L[Math.floor(Math.random() * L.length)];
   show(c, x => pts(x));
  } catch (e) {}
 }, 2500);
})();