(function() {
 var EX = {
  Appeler: "Wele",
  "Vidéo": "Ja weleli",
  Message: "Cikan",
  "Itinéraire": "Sira",
  Horlogerie: "Mɔntɛrɛ dilanni",
  "Cours particuliers": "Kalan kɛrɛnkɛrɛnnen",
  Informatique: "Ɔridinatɛri baara",
  "Électricité": "Kuran baara",
  Climatisation: "Klimatizɛri dilanni",
  Blanchisserie: "Finiko",
  Serrurerie: "Sɛrirye / Kɔnɔnajɛ dilanni",
  Soudure: "Sudɛri",
  Gardiennage: "Kɔlɔsili / Gardiyɛn",
  Plomberie: "Plonbiye",
  "Ménage": "So saniyali",
  "Mécanique auto": "Mobili dilanni",
  "Vétérinaire": "Bagan dɔgɔtɔrɔ",
  Livraison: "Livrezɔn / Fɛnw lase",
  "Cuisine à domicile": "Tobili so kɔnɔ",
  "Moto-taxi": "Moto taksi",
  Couture: "Karali",
  Tapisserie: "Tapisri",
  "Pâtisserie": "Gato dilanni",
  Carrelage: "Karo dali",
  Peinture: "Pɛntiri / Kulɛri",
  Coiffure: "Kunsigi dilanni",
  "Traduction bambara": "Bamanankan bayɛlɛmani",
  Jardinage: "Nakɔ baara",
  Photographie: "Foto ta",
  "Réparation de panneaux solaires": "Tile kuran fɛnw dilanni",
  "Réparation téléphone": "Telefɔni dilanni",
  Menuiserie: "Minisiye / Jiri baara",
  "Maçonnerie": "Masɔn baara",
  Rechercher: "Ɲini",
  Envoyer: "Ci",
  Annuler: "A dabila",
  Accepter: "Sɔn",
  Refuser: "Ban",
  Fermer: "A datugu",
  Retour: "Kɔsegin",
  Oui: "Ɔwɔ",
  Non: "Ayi",
  Enregistrer: "A mara",
  "Se connecter": "Don",
  "Créer un compte": "Jatebɔsɛbɛn dilan",
  Pseudo: "Tɔgɔ",
  "Mot de passe": "Gundokan",
  Demandeur: "Ɲinibaga",
  Prestataire: "Baarakɛla",
  "Envoyer une demande": "Ɲinini ci",
  "Discuter avec le prestataire": "Baro kɛ ni baarakɛla ye",
  "Choisir ce prestataire": "Nin baarakɛla sugandi",
  "Ajouter aux favoris": "A fara diyaninw kan",
  "Choisir un autre prestataire": "Baarakɛla wɛrɛ sugandi",
  "Continuer à attendre": "Makɔnɔni to a la",
  "Fermer la demande": "Ɲinini datugu",
  "Annuler la demande": "Ɲinini dabila",
  "Écrire en attendant": "Sɛbɛn ka makɔnɔ",
  "Appel audio": "Weleli",
  "Appel vidéo": "Ja weleli",
  "Répondre": "Jaabi",
  Raccrocher: "A datugu",
  "Y aller avec Google Maps": "Taa Google Maps fɛ",
  "Carte dans l’appli": "Karti appli kɔnɔ",
  "Demander sa position": "A yɔrɔ ɲininka",
  "Message vocal": "Kumakan cikan",
  "Écris un message…": "Cikan sɛbɛn…",
  "Passer en bambara": "Bamanankan sugandi",
  Menu: "Menu",
  Radar: "Radar",
  "Mes demandes": "N ka ɲininiw",
  "Demandes reçues": "Ɲinini nanenw",
  Messages: "Cikanw",
  Notifications: "Kibaruyaw",
  "Rendez-vous": "Ɲɔgɔn ye",
  Services: "Baaraw",
  "Mes prestations": "N ka baaraw",
  Localisation: "Yɔrɔ",
  Profil: "N yɛrɛ",
  Historique: "Tariku",
  "Portefeuille K-Coin": "K-Coin wari bɔrɔ",
  "Mes campagnes": "N ka kampaɲiw",
  Favoris: "Diyaninw",
  "Avis et notes": "Hakilinaw ni jate",
  Parrainage: "Mɔgɔ wɛrɛ wele",
  "Vérification KYC": "Mɔgɔya sɛgɛsɛgɛli",
  "Délai d’attente": "Makɔnɔwaati",
  "Zone d’intervention": "Baarakɛyɔrɔ",
  "Paramètres et sons": "Labɛnw ni mankanw",
  "Jour / Nuit": "Tile / Su",
  "Sécurité": "Lakana",
  Autorisations: "Yamarumaw",
  Devise: "Wari suguya",
  "Mode simple": "Cogo nɔgɔman",
  "Changer d’espace": "Yɔrɔ falen",
  "Déconnexion": "Bɔ",
  Aide: "Dɛmɛ",
  Support: "Dɛmɛbaga",
  Conditions: "Sariyaw",
  "Confidentialité": "Gundo marali",
  "À propos": "KonKonKon ko",
  "Mon compte": "N ka konti",
  "Espace Demandeur": "Ɲinibaga yɔrɔ",
  "Espace Prestataire": "Baarakɛla yɔrɔ",
  "Accès rapides": "Sira teliw",
  "Paramètres": "Labɛnw",
  Assistance: "Dɛmɛ",
  "← Retour au menu": "← Kɔsegin menu la",
  "Son du radar": "Radar mankan",
  "▶ Tester le son du radar": "▶ Radar mankan lamɛn",
  "Mes rencontres": "N ka ɲɔgɔnyew",
  "Veuillez choisir un service": "Aw ye baara dɔ sugandi",
  "Définissez d’abord votre position : touchez le GPS.": "I ka yɔrɔ jira fɔlɔ : GPS digi.",
  "Aucun prestataire trouvé dans ce rayon.": "Baarakɛla si ma sɔrɔ nin janya kɔnɔ.",
  "Prestataires trouvés": "Baarakɛlaw sɔrɔla",
  Disponible: "A bɛ yen",
  "Demande envoyée": "Ɲinini cira",
  "Il a 10 minutes pour accepter": "Miniti 10 b'a bolo ka sɔn",
  restantes: "tora",
  "Nouvelle demande": "Ɲinini kura",
  "Demande acceptée": "Ɲinini sɔnna",
  "a refusé la demande.": "banna ɲinini ma.",
  "n’a pas répondu": "ma jaabi",
  "Que veux-tu faire ?": "I b'a fɛ ka mun kɛ ?",
  "Appel terminé.": "Weleli banna.",
  "Appel manqué.": "Weleli tɛmɛna.",
  "Les vocaux sont conservés pour la sécurité.": "Kumakan cikanw bɛ mara lakana kama.",
  "Envoyé.": "A cira.",
  "J’écoute…": "N bɛ i lamɛn…",
  Recherche: "Ɲinini",
  "Répond en": "A bɛ jaabi",
  maximum: "kɔnɔ",
  " min maximum": " miniti kɔnɔ",
  "Délai du prestataire": "Baarakɛla ka makɔnɔwaati",
  "À la fin, tu choisis la suite.": "Ni a banna, i bɛ nin kɔfɛ ko sugandi.",
  "Le délai est passé.": "Waati tɛmɛna.",
  Rayon: "Janya",
  "En attente de": "Makɔnɔni :"
 }, PA = [ [ "Définissez d’abord votre position : touchez le GPS.", "I ka yɔrɔ jira fɔlɔ : GPS digi." ], [ "Les vocaux sont conservés pour la sécurité.", "Kumakan cikanw bɛ mara lakana kama." ], [ "Aucun prestataire trouvé dans ce rayon.", "Baarakɛla si ma sɔrɔ nin janya kɔnɔ." ], [ "Réparation de panneaux solaires", "Tile kuran fɛnw dilanni" ], [ "À la fin, tu choisis la suite.", "Ni a banna, i bɛ nin kɔfɛ ko sugandi." ], [ "Il a 10 minutes pour accepter", "Miniti 10 b'a bolo ka sɔn" ], [ "Veuillez choisir un service", "Aw ye baara dɔ sugandi" ], [ "Prestataires trouvés", "Baarakɛlaw sɔrɔla" ], [ "a refusé la demande.", "banna ɲinini ma." ], [ "Délai du prestataire", "Baarakɛla ka makɔnɔwaati" ], [ "Réparation téléphone", "Telefɔni dilanni" ], [ "Que veux-tu faire ?", "I b'a fɛ ka mun kɛ ?" ], [ "Le délai est passé.", "Waati tɛmɛna." ], [ "Cours particuliers", "Kalan kɛrɛnkɛrɛnnen" ], [ "Cuisine à domicile", "Tobili so kɔnɔ" ], [ "Traduction bambara", "Bamanankan bayɛlɛmani" ], [ "Nouvelle demande", "Ɲinini kura" ], [ "Demande acceptée", "Ɲinini sɔnna" ], [ "Demande envoyée", "Ɲinini cira" ], [ "n’a pas répondu", "ma jaabi" ], [ "Appel terminé.", "Weleli banna." ], [ "Mécanique auto", "Mobili dilanni" ], [ "Appel manqué.", "Weleli tɛmɛna." ], [ "En attente de", "Makɔnɔni :" ], [ "Climatisation", "Klimatizɛri dilanni" ], [ "Blanchisserie", "Finiko" ], [ " min maximum", " miniti kɔnɔ" ], [ "Informatique", "Ɔridinatɛri baara" ], [ "Photographie", "Foto ta" ], [ "Électricité", "Kuran baara" ], [ "Gardiennage", "Kɔlɔsili / Gardiyɛn" ], [ "Vétérinaire", "Bagan dɔgɔtɔrɔ" ], [ "Disponible", "A bɛ yen" ], [ "Horlogerie", "Mɔntɛrɛ dilanni" ], [ "Serrurerie", "Sɛrirye / Kɔnɔnajɛ dilanni" ], [ "Tapisserie", "Tapisri" ], [ "Pâtisserie", "Gato dilanni" ], [ "Menuiserie", "Minisiye / Jiri baara" ], [ "Maçonnerie", "Masɔn baara" ], [ "restantes", "tora" ], [ "J’écoute…", "N bɛ i lamɛn…" ], [ "Recherche", "Ɲinini" ], [ "Répond en", "A bɛ jaabi" ], [ "Plomberie", "Plonbiye" ], [ "Livraison", "Livrezɔn / Fɛnw lase" ], [ "Moto-taxi", "Moto taksi" ], [ "Carrelage", "Karo dali" ], [ "Jardinage", "Nakɔ baara" ], [ "Peinture", "Pɛntiri / Kulɛri" ], [ "Coiffure", "Kunsigi dilanni" ], [ "Envoyé.", "A cira." ], [ "Soudure", "Sudɛri" ], [ "Couture", "Karali" ], [ "Ménage", "So saniyali" ], [ "Rayon", "Janya" ] ];
 var ORIG = new WeakMap, ATTR = new WeakMap, busy = false;
 function skip(n) {
  var e = n.nodeType === 1 ? n : n.parentElement;
  return !e || !!e.closest("#rlog,#q,#rtxt,script,style,textarea,.nobm");
 }
 function tr(t) {
  var k = t.trim();
  if (!k) return null;
  if (EX[k]) return t.replace(k, EX[k]);
  var o = t, ch = false;
  for (var i = 0; i < PA.length; i++) {
   if (o.indexOf(PA[i][0]) >= 0) {
    o = o.split(PA[i][0]).join(PA[i][1]);
    ch = true;
   }
  }
  return ch ? o : null;
 }
 function on() {
  return document.documentElement.lang === "bm";
 }
 function walk(root) {
  if (busy) return;
  busy = true;
  try {
   var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
   while (n = w.nextNode()) {
    if (skip(n)) continue;
    var src = ORIG.has(n) && ORIG.get(n).out === n.nodeValue ? ORIG.get(n).src : n.nodeValue;
    if (on()) {
     var r = tr(src);
     if (r != null && r !== n.nodeValue) {
      ORIG.set(n, {
       src: src,
       out: r
      });
      n.nodeValue = r;
     }
    } else if (ORIG.has(n) && ORIG.get(n).out === n.nodeValue) {
     n.nodeValue = ORIG.get(n).src;
     ORIG.delete(n);
    }
   }
   var els = (root.querySelectorAll ? root : document).querySelectorAll("[placeholder],[aria-label]");
   els.forEach(function(e) {
    if (skip(e)) return;
    [ "placeholder", "aria-label" ].forEach(function(a) {
     var v = e.getAttribute(a);
     if (v == null) return;
     var m = ATTR.get(e) || {};
     if (on()) {
      var base = m[a] && m[a].out === v ? m[a].src : v;
      var r = tr(base);
      if (r != null && r !== v) {
       m[a] = {
        src: base,
        out: r
       };
       ATTR.set(e, m);
       e.setAttribute(a, r);
      }
     } else if (m[a] && m[a].out === v) {
      e.setAttribute(a, m[a].src);
      delete m[a];
     }
    });
   });
  } finally {
   busy = false;
  }
 }
 var mo = new MutationObserver(function(ms) {
  if (busy) return;
  if (ms.some(function(m) {
   return m.type === "attributes" && m.target === document.documentElement;
  })) {
   walk(document.body);
   return;
  }
  if (!on()) return;
  ms.forEach(function(m) {
   if (m.type === "childList") m.addedNodes.forEach(function(x) {
    if (x.nodeType === 1 || x.nodeType === 3) walk(x.nodeType === 3 ? x.parentNode || document.body : x);
   }); else if (m.type === "characterData" && m.target.parentNode) walk(m.target.parentNode);
  });
 });
 function start() {
  mo.observe(document.documentElement, {
   attributes: true,
   attributeFilter: [ "lang" ]
  });
  mo.observe(document.body, {
   childList: true,
   subtree: true,
   characterData: true
  });
  walk(document.body);
 }
 if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
 window.kkBm = {
  tr: tr,
  walk: walk
 };
})();