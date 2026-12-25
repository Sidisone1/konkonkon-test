(function() {
 var seen = {}, first = true, box = null;
 function me() {
  try {
   return JSON.parse(sessionStorage.getItem("kk-compte") || "null");
  } catch (e) {
   return null;
  }
 }
 function alertNew(name, svc) {
  if (!box) {
   box = document.createElement("a");
   box.href = "../prestataire/prestataire/espace.html#rencontres";
   box.style.cssText = "position:fixed;left:12px;right:12px;bottom:16px;z-index:9999;display:block;padding:16px;border-radius:16px;background:#f39a1e;color:#0f2a20;font:800 16px system-ui;text-decoration:none;text-align:center;box-shadow:0 6px 18px #0004;max-width:520px;margin:auto";
   document.body.appendChild(box);
  }
  box.textContent = "📩 Nouvelle demande de " + (name || "un demandeur") + (svc ? " · " + svc : "") + " · Ouvrir";
  box.hidden = false;
  if (window.kkPlay) {
   kkPlay("FP007.mp3", 1);
  }
 }
 async function poll() {
  var m = me();
  if (!m || m.role !== "prestataire" || !window.kkDb) return;
  try {
   var id = +m.id | 0;
   var rows = await kkDb.sql("select r.id,r.demandeur_id,r.prestataire_id,cd.nom_utilisateur dn,cp.nom_utilisateur pn,p.metier,p.quartier,po.latitude,po.longitude from public.rencontres r join public.comptes cd on cd.id=r.demandeur_id join public.comptes cp on cp.id=r.prestataire_id left join public.prestataires p on p.compte_id=r.prestataire_id left join public.positions po on po.compte_id=(case when r.demandeur_id=" + id + " then r.prestataire_id else r.demandeur_id end) where r.statut='ouverte' and (r.demandeur_id=" + id + " or r.prestataire_id=" + id + ") order by r.created_at desc limit 30");
   var nw = rows.filter(function(r) {
    return r.prestataire_id == id && !seen[r.id] && !r.acc;
   });
   rows.forEach(function(r) {
    seen[r.id] = 1;
   });
   if (nw.length) alertNew(nw.length > 1 ? nw.length + " demandeurs" : nw[0].dn, nw.length > 1 ? "" : nw[0].metier);
   first = false;
  } catch (e) {}
 }
 async function live() {
  var m = me();
  if (!m || m.role !== "prestataire" || !window.kkDb || !kkDb.direct || !kkDb.direct()) return;
  try {
   var c = await kkDb.client();
   (await kkDb.session(), c.channel("kk-u-" + m.id, {
    config: {
     private: true,
     broadcast: {
      self: false
     }
    }
   })).on("broadcast", {
    event: "sig"
   }, function(x) {
    var p = x.payload || {};
    if (p.k === "req") {
     seen[p.rid] = 1;
     alertNew(p.fname, p.svc);
    }
   }).subscribe();
  } catch (e) {}
 }
 window.kkWatchTest = {
  alertNew: alertNew,
  poll: poll
 };
 setTimeout(function() {
  poll();
  live();
  setInterval(poll, 15e3);
 }, 2500);
})();