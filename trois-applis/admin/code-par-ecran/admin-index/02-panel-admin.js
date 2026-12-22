(function() {
 var SB_URL = "https://xnnumqzocuhtajnpcgev.supabase.co", SB_KEY = "sb_publishable_1W4587XHTuiXn1W_1da_EA_ppYPN6US";
 var c = window.supabase.createClient(SB_URL, SB_KEY, {
  auth: {
   persistSession: false
  }
 });
 var $ = function(i) {
  return document.getElementById(i);
 };
 function td(v) {
  var e = document.createElement("td");
  if (v instanceof Node) e.append(v); else e.textContent = v == null ? "—" : String(v);
  return e;
 }
 function chip(t, k) {
  var s = document.createElement("span");
  s.className = "chip" + (k ? " " + k : "");
  s.textContent = t;
  return s;
 }
 function dt(x) {
  try {
   return new Date(x).toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short"
   });
  } catch (e) {
   return x;
  }
 }
 function err(e) {
  var m = e && e.message || String(e);
  $("amsg").textContent = /réservé|42501|permission/i.test(m) ? "Accès réservé aux administrateurs." : /function .* does not exist|Could not find the function/i.test(m) ? "L’admin n’est pas encore activé dans la base (migration à appliquer)." : "Erreur : " + m;
 }
 async function rpc(n, a) {
  var r = await c.rpc(n, a || {});
  if (r.error) throw r.error;
  return r.data;
 }
 $("login").onsubmit = async function(e) {
  e.preventDefault();
  $("go").disabled = true;
  $("lmsg").textContent = "Connexion…";
  try {
   var r = await c.auth.signInWithPassword({
    email: $("u").value.trim().toLowerCase() + "@konkonkon.test",
    password: "kk-" + $("p").value + "-kon"
   });
   if (r.error) {
    $("lmsg").textContent = "Nom d’utilisateur ou mot de passe incorrect.";
    return;
   }
   try {
    await rpc("admin_tableau");
   } catch (x) {
    await c.auth.signOut();
    var m = x && x.message || "";
    $("lmsg").textContent = /réservé|42501/i.test(m) ? "Ce compte n’est pas administrateur : accès refusé." : /does not exist|Could not find/i.test(m) ? "L’admin n’est pas encore activé dans la base (migration à appliquer)." : "Erreur : " + m;
    return;
   }
   $("lmsg").textContent = "";
   $("login").hidden = true;
   $("app").hidden = false;
   $("out").hidden = false;
   $("p").value = "";
   show("tdb");
  } finally {
   $("go").disabled = false;
  }
 };
 $("out").onclick = async function() {
  await c.auth.signOut();
  location.reload();
 };
 document.querySelectorAll("nav.tabs button").forEach(function(b) {
  b.onclick = function() {
   show(b.dataset.t);
  };
 });
 function show(t) {
  document.querySelectorAll("nav.tabs button").forEach(function(b) {
   b.setAttribute("aria-selected", String(b.dataset.t === t));
  });
  [ "tdb", "cpt", "ren", "sig", "kc" ].forEach(function(x) {
   $(x).hidden = x !== t;
  });
  $("amsg").textContent = "";
  ({
   tdb: loadTdb,
   cpt: loadCpt,
   ren: loadRen,
   sig: loadSig
  }[t] || function() {})();
 }
 var LBL = {
  demandeurs: "Demandeurs",
  prestataires: "Prestataires",
  prestataires_disponibles: "Prestataires disponibles",
  rencontres_ouvertes: "Demandes ouvertes",
  rencontres_24h: "Demandes (24 h)",
  messages_24h: "Messages (24 h)",
  signalements_ouverts: "Signalements ouverts"
 };
 async function loadTdb() {
  try {
   var d = await rpc("admin_tableau");
   var k = $("kpis");
   k.replaceChildren();
   Object.keys(LBL).forEach(function(x) {
    var e = document.createElement("div");
    e.className = "kpi";
    var b = document.createElement("b");
    b.textContent = d[x] == null ? "—" : d[x];
    var s = document.createElement("span");
    s.textContent = LBL[x];
    e.append(b, s);
    k.append(e);
   });
  } catch (e) {
   err(e);
  }
 }
 async function loadCpt() {
  try {
   var rows = await rpc("admin_comptes", {
    p_recherche: $("cq").value.trim() || null,
    p_role: $("cr").value || null
   });
   var tb = $("ctb");
   tb.replaceChildren();
   rows.forEach(function(r) {
    var tr = document.createElement("tr");
    var dis = document.createTextNode("—");
    if (r.role === "prestataire") {
     dis = document.createElement("button");
     dis.type = "button";
     dis.className = "btn sm " + (r.disponible ? "" : "o");
     dis.textContent = r.disponible ? "Oui" : "Non";
     dis.setAttribute("aria-label", (r.disponible ? "Rendre indisponible " : "Rendre disponible ") + r.nom_utilisateur);
     dis.onclick = async function() {
      try {
       await rpc("admin_disponibilite", {
        p_compte: r.id,
        p_dispo: !r.disponible
       });
       loadCpt();
      } catch (e) {
       err(e);
      }
     };
    }
    tr.append(td(r.id), td(r.nom_utilisateur), td(chip(r.role, r.role === "admin" ? "w" : "")), td(r.metier), td(r.quartier), td(dis), td(r.rencontres), td(dt(r.cree_le)));
    tb.append(tr);
   });
  } catch (e) {
   err(e);
  }
 }
 $("cgo").onclick = loadCpt;
 $("cq").onkeydown = function(e) {
  if (e.key === "Enter") loadCpt();
 };
 async function loadRen() {
  try {
   var rows = await rpc("admin_rencontres", {
    p_statut: $("rs").value || null
   });
   var tb = $("rtb");
   tb.replaceChildren();
   rows.forEach(function(r) {
    var tr = document.createElement("tr");
    var act = document.createTextNode("");
    if (r.statut === "ouverte") {
     act = document.createElement("button");
     act.type = "button";
     act.className = "btn sm o";
     act.textContent = "Fermer";
     act.onclick = async function() {
      if (!confirm("Fermer cette demande ?")) return;
      try {
       await rpc("admin_fermer_rencontre", {
        p_id: r.id
       });
       loadRen();
      } catch (e) {
       err(e);
      }
     };
    }
    tr.append(td(dt(r.cree_le)), td(r.demandeur), td(r.prestataire), td(r.metier), td(chip(r.statut, r.statut === "ouverte" ? "w" : "")), td(r.acceptee ? "Oui" : "Non"), td(r.messages), td(act));
    tb.append(tr);
   });
  } catch (e) {
   err(e);
  }
 }
 $("rgo").onclick = loadRen;
 async function loadSig() {
  try {
   var rows = await rpc("admin_signalements");
   var tb = $("stb");
   tb.replaceChildren();
   if (!rows.length) {
    var tr = document.createElement("tr");
    var t = td("Aucun signalement.");
    t.colSpan = 5;
    tr.append(t);
    tb.append(tr);
   }
   rows.forEach(function(r) {
    var tr = document.createElement("tr");
    var a = document.createElement("span");
    if (r.statut === "ouvert") {
     [ [ "traite", "Traité" ], [ "rejete", "Rejeter" ] ].forEach(function(x) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn sm " + (x[0] === "rejete" ? "o" : "");
      b.textContent = x[1];
      b.style.marginRight = "6px";
      b.onclick = async function() {
       try {
        await rpc("admin_traiter_signalement", {
         p_id: r.id,
         p_statut: x[0]
        });
        loadSig();
       } catch (e) {
        err(e);
       }
      };
      a.append(b);
     });
    }
    tr.append(td(dt(r.cree_le)), td(r.auteur), td(r.motif), td(chip(r.statut, r.statut === "ouvert" ? "r" : "")), td(a));
    tb.append(tr);
   });
  } catch (e) {
   err(e);
  }
 }
})();