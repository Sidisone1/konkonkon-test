const CACHE = "konkon-v3-parcours-166";

self.addEventListener("install", e => {
 self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(c => c.addAll([ "./", "./style.css?v=166", "./carte-rencontre.css?v=166", "./gestes-icones.css?v=166", "./guides-parcours.mjs", "./bogolan-interaction-engine.mjs?v=155", "./menu-parcours.mjs?v=158", "./assets/menu-historique.svg", "./assets/menu-demandes.svg", "./assets/menu-ecouter.svg", "./assets/menu-fermer.svg", "./assets/menu-inscription.svg", "./assets/menu-invitation.svg", "./assets/menu-jour.svg", "./assets/menu-maquettes.svg", "./assets/menu-nuit.svg", "./assets/menu-portefeuille.svg", "./assets/menu-radar.svg", "./assets/menu-rendezvous.svg", "./assets/menu-favoris.svg", "./assets/menu-profil.svg", "./assets/menu-parametres.svg", "./assets/menu-aide.svg", "./assets/menu-roles.svg", "./assets/menu-services.svg", "./assets/menu-avis.svg", "./assets/menu-parrainage.svg", "./assets/menu-confidentialite.svg", "./assets/menu-securite.svg", "./assets/menu-messages.svg", "./assets/menu-support.svg", "./assets/menu-telephone.svg", "./assets/menu-conditions.svg", "./assets/menu-deconnexion.svg", "./assets/menu-kcoin.svg", "./echange-invitation.mjs?v=166", "./carte-rencontre.mjs", "./app.mjs?v=166", "./avis-recette.mjs?v=166", "./centre-demandes.mjs?v=165", "./confirmation-recherche.mjs?v=163", "./localisation-centre.mjs?v=161", "./appels-recette.mjs?v=160", "./metiers-annuaire.mjs", "./fiches-metiers.mjs", "./assets/lot-68-2-peinture.svg", "./assets/lot-69-2-couture.svg", "./assets/lot-70-1-menage.svg", "./assets/lot-70-2-jardinage.svg", "./assets/lot-71-1-climatisation.svg", "./assets/lot-71-2-refrigeration.svg", "./assets/lot-72-2-telephone.svg", "./assets/lot-73-1-reseaux.svg", "./assets/lot-73-2-solaire.svg", "./assets/lot-74-1-soudure.svg", "./assets/lot-74-2-serrurerie.svg", "./assets/lot-75-1-demenagement.svg", "./assets/lot-75-2-blanchisserie.svg", "./assets/lot-76-1-restauration.svg", "./assets/lot-76-2-patisserie.svg", "./assets/lot-77-1-photographie.svg", "./assets/lot-77-2-videographie.svg", "./assets/lot-78-1-evenementiel.svg", "./assets/lot-78-2-decoration.svg", "./assets/lot-79-1-formation.svg", "./assets/lot-79-2-traduction.svg", "./assets/lot-80-1-comptabilite.svg", "./assets/lot-80-2-juridique.svg", "./assets/lot-86-2-elevage.svg", "./assets/lot-87-1-immobilier.svg", "./assets/lot-87-2-location.svg", "./assets/lot-88-2-vente-ambulante.svg", "./assets/lot-89-1-gardiennage.svg", "./assets/lot-89-2-securite.svg", "./assets/lot-90-1-architecture.svg", "./assets/lot-90-2-topographie.svg", "./bip-reprise.mjs", "./assets/sons/bip-reprise-vocale.wav", "./astra-vocale.mjs", "./catalogue-radar.mjs", "./dictee-navigateur.mjs", "./intention-vocale.mjs?v=163", "./navigation-vocale.mjs", "./porte-rythme.mjs?v=154", "./assets/langue-bogolan.svg", "./assets/gps-bogolan.svg", "./assets/porte/FP007-coup-1.mp3", "./assets/porte/FP007-coup-2.mp3", "./assets/porte/FP007-coup-3.mp3", "./geometrie-radar.mjs", "./parcours-vocal.mjs", "./niveau-micro.mjs", "./francais-local.mjs", "./francais-worker.mjs", "./assets/mode-vocal-bogolan.svg", "./assets/mode-ecrit-bogolan.svg", "./modele.mjs", "./vocaux.mjs", "./recherche-vocale.mjs", "./radar-sonore.mjs", "./radar-demo.mjs", "./radar-progressif.mjs", "./retours-sonores.mjs", "./bambara-local.mjs", "./bambara-worker.mjs", "./bambara-features.mjs", "./echange-invitation.mjs", "./echange-invitation.css?v=159", "./registre.json", "./manifest.webmanifest" ])));
});

self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("konkon-v3-parcours-") && k !== CACHE).map(k => caches.delete(k))))));

self.addEventListener("fetch", e => {
 if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
 e.respondWith(fetch(e.request).catch(() => caches.open(CACHE).then(c => c.match(e.request).then(hit => hit ?? (e.request.mode === "navigate" ? c.match("./") : undefined)))));
});

self.addEventListener("push", event => {
 let kind;
 try {
  kind = event.data?.json()?.kind;
 } catch {
  return;
 }
 if (![ "request", "response", "check" ].includes(kind)) return;
 const titles = {
  request: "Nouvelle demande de contact",
  response: "Réponse à votre demande",
  check: "Notification de test"
 };
 const body = kind === "check" ? "KonKonKon peut afficher des notifications sur cet appareil." : "Ouvrez KonKonKon pour consulter les détails.";
 event.waitUntil(self.registration.showNotification(titles[kind], {
  body: body,
  tag: "kk-" + kind,
  data: {
   kind: kind
  }
 }));
});

self.addEventListener("notificationclick", event => {
 const kind = event.notification.data?.kind;
 if (![ "request", "response", "check" ].includes(kind)) return;
 event.notification.close();
 const url = new URL("./", self.registration.scope);
 if (kind !== "check") {
  url.searchParams.set("espace", kind === "request" ? "prestataire" : "demandeur");
  url.searchParams.set("demandes", "1");
 }
 event.waitUntil((async () => {
  const list = await clients.matchAll({
   type: "window",
   includeUncontrolled: true
  });
  const existing = list.find(c => new URL(c.url).origin === url.origin);
  if (existing) {
   const dest = await existing.navigate(url.href).catch(() => null);
   if (dest) {
    await dest.focus();
    return;
   }
  }
  await clients.openWindow(url.href);
 })());
});