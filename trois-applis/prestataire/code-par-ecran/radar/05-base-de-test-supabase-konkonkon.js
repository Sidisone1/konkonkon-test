window.KK_SERVICES = [ "Horlogerie", "Cours particuliers", "Informatique", "Électricité", "Climatisation", "Blanchisserie", "Serrurerie", "Soudure", "Gardiennage", "Plomberie", "Ménage", "Mécanique auto", "Vétérinaire", "Livraison", "Cuisine à domicile", "Moto-taxi", "Couture", "Tapisserie", "Pâtisserie", "Carrelage", "Peinture", "Coiffure", "Traduction bambara", "Jardinage", "Photographie", "Réparation de panneaux solaires", "Réparation téléphone", "Menuiserie", "Maçonnerie" ];

window.KK_VIDES = [ "Horlogerie", "Vétérinaire", "Tapisserie", "Traduction bambara", "Réparation de panneaux solaires" ];

window.kkDb = function() {
 var PID = "xnnumqzocuhtajnpcgev", m = null, tried = null, state = "inconnu";
 function q(s) {
  return "'" + String(s).replace(/'/g, "''") + "'";
 }
 function get() {
  if (tried) return tried;
  tried = async function() {
   try {
    var u = window.claude && window.claude.use ? window.claude.use("mcp") : null;
    m = await Promise.race([ u, new Promise(function(r) {
     setTimeout(function() {
      r(null);
     }, 9e3);
    }) ]);
    state = m ? "ok" : "indisponible";
    return m;
   } catch (e) {
    state = "indisponible";
    return null;
   }
  }();
  return tried;
 }
 function parse(p) {
  var t = p;
  if (t && typeof t === "object") {
   if (Array.isArray(t)) return t;
   t = t.result != null ? t.result : t.text != null ? t.text : JSON.stringify(t);
  }
  t = String(t);
  var x = t.match(/<untrusted-data-[^>]*>\s*([\s\S]*?)\s*<\/untrusted-data/);
  var j = x ? x[1] : t;
  var i = j.indexOf("["), k = j.lastIndexOf("]");
  if (i < 0 || k < 0) return [];
  return JSON.parse(j.slice(i, k + 1));
 }
 var SB_URL = "https://xnnumqzocuhtajnpcgev.supabase.co", SB_KEY = "sb_publishable_1W4587XHTuiXn1W_1da_EA_ppYPN6US", sbP = null;
 function inClaude() {
  return !!(window.claude && window.claude.use);
 }
 window.kkSb = function() {
  return sb();
 };
 function sb() {
  if (sbP) return sbP;
  sbP = new Promise(function(ok, ko) {
   if (window.supabase && window.supabase.createClient) return ok(window.supabase.createClient(SB_URL, SB_KEY));
   var s = document.createElement("script");
   s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
   s.onload = function() {
    try {
     ok(window.supabase.createClient(SB_URL, SB_KEY));
    } catch (e) {
     ko(e);
    }
   };
   s.onerror = function() {
    sbP = null;
    var e = new Error("hors ligne");
    e.offline = true;
    ko(e);
   };
   document.head.appendChild(s);
  });
  return sbP;
 }
 function chk(r) {
  if (r.error) {
   var e = new Error(r.error.message || "erreur base");
   e.base = r.error;
   throw e;
  }
  return r.data;
 }
 function nums(t) {
  return (t.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
 }
 function strs(t) {
  var a = [], re = /'((?:[^']|'')*)'/g, m;
  while (m = re.exec(t)) a.push(m[1].replace(/''/g, "'"));
  return a;
 }
 function hm(d) {
  d = new Date(d);
  return String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0");
 }
 function dmhm(d) {
  d = new Date(d);
  return String(d.getUTCDate()).padStart(2, "0") + "/" + String(d.getUTCMonth() + 1).padStart(2, "0") + " " + hm(d);
 }
 function age(d) {
  return Math.max(0, Math.round((Date.now() - new Date(d).getTime()) / 1e3));
 }
 async function noms(c, ids) {
  var o = {};
  ids = ids.filter(function(x) {
   return x != null;
  });
  if (!ids.length) return o;
  var p = chk(await c.from("prestataires").select("compte_id,nom_affiche,metier,quartier").in("compte_id", ids));
  p.forEach(function(r) {
   o[r.compte_id] = {
    nom: r.nom_affiche,
    metier: r.metier,
    quartier: r.quartier
   };
  });
  try {
   var v = await c.from("profils_publics").select("id,nom_utilisateur").in("id", ids);
   (v.data || []).forEach(function(r) {
    o[r.id] = Object.assign(o[r.id] || {}, {
     nom: r.nom_utilisateur
    });
   });
  } catch (e) {}
  ids.forEach(function(i) {
   if (!o[i]) o[i] = {
    nom: "Demandeur " + i
   };
  });
  return o;
 }
 async function authLogin(c, nom, mdp) {
  var r = await c.auth.signInWithPassword({
   email: String(nom).trim().toLowerCase() + "@konkonkon.test",
   password: "kk-" + mdp + "-kon"
  });
  if (r.error) {
   if (/invalid/i.test(r.error.message || "")) return [];
   chk(r);
  }
  try {
   c.realtime.setAuth(r.data.session.access_token);
  } catch (e) {}
  var me = chk(await c.from("comptes").select("id,nom_utilisateur,role").eq("auth_id", r.data.user.id));
  return me;
 }
 async function rest(q) {
  var c = await sb(), t = q.replace(/\s+/g, " "), S = strs(t);
  var m;
  if (/from public\.connexion\(/.test(t)) return await authLogin(c, S[0], S[1]);
  if (/from public\.inscription\(/.test(t)) {
   chk(await c.rpc("inscription", {
    p_nom: S[0],
    p_mdp: S[1],
    p_role: S[2]
   }));
   return await authLogin(c, S[0], S[1]);
  }
  if (/public\.enregistrer_parrainage\(/.test(t)) {
   chk(await c.rpc("enregistrer_parrainage", {
    p_code: S[0]
   }));
   return [];
  }
  if (/public\.creer_invitation\(/.test(t)) {
   m = /creer_invitation\('(?:[^']|'')*',\s*(null|\d+)\)/.exec(t);
   var code = chk(await c.rpc("creer_invitation", {
    p_service: S[0],
    p_compte: m && m[1] !== "null" ? +m[1] : null
   }));
   if (Array.isArray(code)) code = code[0] && (code[0].code || code[0].creer_invitation || Object.values(code[0])[0]);
   return [ {
    code: code
   } ];
  }
  if (/from public\.prestataires p left join public\.comptes/.test(t)) {
   var all = [], f = 0;
   while (true) {
    var part = chk(await c.from("prestataires").select("nom_affiche,metier,latitude,longitude,quartier,note,disponible,compte_id").range(f, f + 999));
    all = all.concat(part);
    if (part.length < 1e3) break;
    f += 1e3;
   }
   var pp = {};
   try {
    var pv = chk(await c.from("profils_publics").select("id,nom_utilisateur").eq("role", "prestataire").range(0, 4999));
    pv.forEach(function(x) {
     pp[x.id] = x.nom_utilisateur;
    });
   } catch (e) {}
   return all.map(function(r) {
    r.nom_utilisateur = pp[r.compte_id] || r.nom_affiche;
    return r;
   });
  }
  if (/from public\.services/.test(t)) return chk(await c.from("services").select("id,nom,message_si_vide").order("id"));
  if (/^insert into public\.positions/.test(t)) {
   m = /values \((\d+),(-?[\d.]+),(-?[\d.]+),(true|false)/.exec(t);
   chk(await c.from("positions").upsert({
    compte_id: +m[1],
    latitude: +m[2],
    longitude: +m[3],
    manuelle: m[4] === "true",
    updated_at: (new Date).toISOString()
   }, {
    onConflict: "compte_id"
   }));
   return [];
  }
  if (/from public\.positions where compte_id=/.test(t)) {
   m = /compte_id=(\d+)/.exec(t);
   return chk(await c.from("positions").select("latitude,longitude,manuelle,updated_at").eq("compte_id", +m[1])).map(function(r) {
    return {
     latitude: r.latitude,
     longitude: r.longitude,
     manuelle: r.manuelle,
     age: age(r.updated_at)
    };
   });
  }
  if (/from public\.messages_vocaux where rencontre_id=/.test(t)) {
   m = /rencontre_id='((?:[^']|'')*)'/.exec(t);
   return chk(await c.from("messages_vocaux").select("id,auteur_id,chemin_audio,texte,duree_s,created_at").eq("rencontre_id", m[1].replace(/''/g, "'")).order("created_at")).map(function(r) {
    r.h = hm(r.created_at);
    return r;
   });
  }
  if (/^insert into public\.messages_vocaux/.test(t)) {
   m = /values \('((?:[^']|'')*)',(\d+),(null|'(?:[^']|'')*'),(null|'(?:[^']|'')*'),(null|[\d.]+)\)/.exec(t);
   var un = function(x) {
    return x === "null" ? null : x.slice(1, -1).replace(/''/g, "'");
   };
   chk(await c.from("messages_vocaux").insert({
    rencontre_id: m[1],
    auteur_id: +m[2],
    chemin_audio: un(m[3]),
    texte: un(m[4]),
    duree_s: m[5] === "null" ? null : +m[5]
   }));
   return [];
  }
  if (/^insert into public\.rencontres/.test(t)) {
   m = /values \((\d+),(\d+)\)/.exec(t);
   return chk(await c.from("rencontres").insert({
    demandeur_id: +m[1],
    prestataire_id: +m[2]
   }).select("id"));
  }
  if (/select count\(\*\) n from public\.rencontres/.test(t)) {
   m = /(demandeur_id|prestataire_id)=(\d+)/.exec(t);
   var rc = await c.from("rencontres").select("id", {
    count: "exact",
    head: true
   }).eq(m[1], +m[2]);
   chk(rc);
   return [ {
    n: rc.count || 0
   } ];
  }
  if (/^select r\.id,r\.demandeur_id,r\.prestataire_id/.test(t)) {
   m = /r\.demandeur_id=(\d+) or/.exec(t);
   var me = +m[1];
   var rs = chk(await c.from("rencontres").select("id,demandeur_id,prestataire_id,created_at").eq("statut", "ouverte").or("demandeur_id.eq." + me + ",prestataire_id.eq." + me).order("created_at", {
    ascending: false
   }).limit(30));
   var ids = [];
   rs.forEach(function(r) {
    ids.push(r.demandeur_id, r.prestataire_id);
   });
   var N = await noms(c, ids);
   var oth = rs.map(function(r) {
    return r.demandeur_id === me ? r.prestataire_id : r.demandeur_id;
   });
   var P = {};
   if (oth.length) chk(await c.from("positions").select("compte_id,latitude,longitude").in("compte_id", oth)).forEach(function(p) {
    P[p.compte_id] = p;
   });
   var AC = {};
   if (rs.length) {
    var mv = chk(await c.from("messages_vocaux").select("rencontre_id,auteur_id,texte").in("rencontre_id", rs.map(function(r) {
     return r.id;
    })).like("texte", "✅%"));
    mv.forEach(function(x) {
     rs.forEach(function(r) {
      if (r.id === x.rencontre_id && x.auteur_id === r.prestataire_id) AC[r.id] = true;
     });
    });
   }
   return rs.map(function(r) {
    var o = r.demandeur_id === me ? r.prestataire_id : r.demandeur_id, pp = N[r.prestataire_id] || {};
    return {
     id: r.id,
     demandeur_id: r.demandeur_id,
     prestataire_id: r.prestataire_id,
     dn: (N[r.demandeur_id] || {}).nom,
     pn: pp.nom,
     metier: pp.metier,
     quartier: pp.quartier,
     latitude: P[o] ? P[o].latitude : null,
     longitude: P[o] ? P[o].longitude : null,
     age: age(r.created_at),
     acc: !!AC[r.id]
    };
   });
  }
  if (/^select r\.statut,/.test(t)) {
   m = /r\.(demandeur_id|prestataire_id)=(\d+)/.exec(t);
   var hs = chk(await c.from("rencontres").select("statut,created_at,demandeur_id,prestataire_id").eq(m[1], +m[2]).order("created_at", {
    ascending: false
   }).limit(30));
   var NN = await noms(c, hs.reduce(function(a, r) {
    a.push(r.demandeur_id, r.prestataire_id);
    return a;
   }, []));
   return hs.map(function(r) {
    var pp = NN[r.prestataire_id] || {};
    return {
     statut: r.statut,
     h: dmhm(r.created_at),
     ca: r.created_at,
     pid: r.prestataire_id,
     did: r.demandeur_id,
     nom_affiche: pp.nom,
     metier: pp.metier || "",
     dn: (NN[r.demandeur_id] || {}).nom
    };
   });
  }
  if (/^select distinct p\.nom_affiche/.test(t)) {
   m = /r\.demandeur_id=(\d+)/.exec(t);
   var ds = chk(await c.from("rencontres").select("prestataire_id").eq("demandeur_id", +m[1]).limit(50));
   var u = [ ...new Set(ds.map(function(r) {
    return r.prestataire_id;
   })) ].slice(0, 10);
   if (!u.length) return [];
   return chk(await c.from("prestataires").select("nom_affiche").in("compte_id", u));
  }
  if (/public\.masquer_vocal\(/.test(t)) {
   m = /masquer_vocal\('((?:[^']|'')*)',(\d+)\)/.exec(t);
   chk(await c.rpc("masquer_vocal", {
    p_vocal: m[1],
    p_compte: +m[2]
   }));
   return [];
  }
  if (/^select statut,extract\(epoch from now\(\)-created_at\)::int age from public\.rencontres where id=/.test(t)) {
   m = /id='((?:[^']|'')*)'/.exec(t);
   return chk(await c.from("rencontres").select("statut,created_at").eq("id", m[1])).map(function(r) {
    return {
     statut: r.statut,
     age: age(r.created_at)
    };
   });
  }
  if (/^update public\.rencontres set statut=/.test(t)) {
   m = /statut='(\w+)' where id='((?:[^']|'')*)'/.exec(t);
   chk(await c.from("rencontres").update({
    statut: m[1]
   }).eq("id", m[2]).eq("statut", "ouverte"));
   return [];
  }
  if (/^select compte_id,delai_min from public\.prestataires where compte_id in/.test(t)) {
   m = /in \(([\d,]+)\)/.exec(t);
   return chk(await c.from("prestataires").select("compte_id,delai_min").in("compte_id", m[1].split(",").map(Number)));
  }
  if (/^select public\.regler_delai\(/.test(t)) {
   m = /regler_delai\((\d+),(\d+)\)/.exec(t);
   var dv = chk(await c.rpc("regler_delai", {
    p_compte: +m[1],
    p_min: +m[2]
   }));
   return [ {
    regler_delai: Array.isArray(dv) ? dv[0] : dv
   } ];
  }
  var e = new Error("requête non prise en charge hors de l’app Claude");
  e.unsupported = true;
  throw e;
 }
 async function sql(query) {
  if (!inClaude()) {
   state = "direct";
   return rest(query);
  }
  var mm = await get();
  if (!mm) {
   var e = new Error("hors ligne");
   e.offline = true;
   throw e;
  }
  var r;
  if (mm.callTool) {
   r = await mm.callTool("Supabase", "execute_sql", {
    project_id: PID,
    query: query
   });
   r = r && r.payload != null ? r.payload : r && r.result && r.result.payload != null ? r.result.payload : r;
  } else {
   var s = await mm.server("Supabase");
   r = await s.execute_sql({
    project_id: PID,
    query: query
   });
  }
  return parse(r);
 }
 return {
  state: function() {
   return state;
  },
  ready: get,
  q: q,
  sql: sql,
  direct: function() {
   return !inClaude();
  },
  client: function() {
   return sb();
  },
  session: async function() {
   if (inClaude()) return true;
   try {
    var c = await sb();
    var r = await c.auth.getSession();
    if (r.data && r.data.session) {
     try {
      c.realtime.setAuth(r.data.session.access_token);
     } catch (e) {}
     return r.data.session;
    }
   } catch (e) {}
   return null;
  },
  logout: async function() {
   if (inClaude()) return;
   try {
    var c = await sb();
    await c.auth.signOut();
   } catch (e) {}
  },
  login: function(n, p) {
   return sql("select * from public.connexion(" + q(n) + "," + q(p) + ")");
  },
  signup: function(n, p, r) {
   return sql("select * from public.inscription(" + q(n) + "," + q(p) + "," + q(r) + ")");
  },
  invite: function(svc, id) {
   return sql("select public.creer_invitation(" + q(svc) + "," + (id == null ? "null" : String(Math.floor(Number(id)) || "null")) + ") as code");
  },
  prestataires: function() {
   return sql("select p.nom_affiche,p.metier,p.latitude,p.longitude,p.quartier,p.note,p.disponible,p.compte_id,c.nom_utilisateur from public.prestataires p left join public.comptes c on c.id=p.compte_id");
  },
  services: function() {
   return sql("select id,nom,message_si_vide from public.services order by id");
  }
 };
}();