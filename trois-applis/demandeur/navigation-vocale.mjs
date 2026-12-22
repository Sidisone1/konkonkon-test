import { recognizeBm } from "./bambara-local.mjs";

import { capture } from "./vocaux.mjs";

const n = s => String(s || "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[ɛ]/g, "e").replace(/[ɔ]/g, "o").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const lexicon = {
 demandeur: [ "demandeur", "je cherche un service", "n be baara nini", "ninikela" ],
 prestataire: [ "prestataire", "je propose un service", "n be baara ke", "baarakela" ],
 notifications: [ "notifications", "mes notifications", "kibaruya", "n ka kibaruya" ],
 demandes: [ "demandes", "mes demandes", "nininiw", "n ka nininiw" ],
 accueil: [ "accueil", "mon accueil", "daminɛ" ],
 disponible: [ "disponible", "je suis disponible", "n be se ka baara ke" ],
 indisponible: [ "indisponible", "je suis indisponible", "n te se ka baara ke" ],
 ouvrir: [ "ouvrir", "ouvrir la conversation", "kuma daminɛ" ],
 accepter: [ "accepter", "j accepte", "sɔn" ],
 refuser: [ "refuser", "je refuse", "ban" ],
 proposer: [ "proposer la prestation", "baara ninini ci" ],
 demarrer: [ "demarrer la prestation", "baara daminɛ" ],
 terminer: [ "marquer comme terminee", "baara banna" ],
 cloturer: [ "cloturer la prestation", "baara datugu" ]
};

export function vocalAction(utterance, allowed) {
 const text = n(utterance);
 return allowed.find(id => (lexicon[id] ?? []).some(x => n(x) === text)) || null;
}

export function captureCommand({lang: lang, living: living, onText: onText, onError: onError, onCue: onCue}) {
 let live = true, rec = null, stream = null, timer = null, stopCapture = null;
 const active = () => live && living() && !document.hidden;
 const release = () => {
  clearTimeout(timer);
  stream?.getTracks().forEach(t => t.stop());
  stream = null;
 };
 const stop = () => {
  live = false;
  release();
  stopCapture?.cancel();
  try {
   rec?.abort();
  } catch {}
 };
 async function run() {
  try {
   if (!navigator.mediaDevices?.getUserMedia) throw Error("Micro indisponible.");
   const got = await navigator.mediaDevices.getUserMedia({
    audio: true
   });
   if (!active()) {
    got.getTracks().forEach(t => t.stop());
    stop();
    return;
   }
   stream = got;
   if (lang !== "bm") {
    release();
   }
   await onCue();
   if (!active()) {
    stop();
    return;
   }
   if (lang === "bm") {
    stopCapture = capture(stream, async clip => {
     release();
     try {
      const words = await recognizeBm(clip);
      if (active()) onText(words);
     } catch (e) {
      if (active()) onError(e.message);
     } finally {
      stop();
     }
    }, e => {
     if (active()) onError(e.message);
     stop();
    });
    timer = setTimeout(() => stopCapture?.stop(), 5800);
   } else {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) throw Error("Dictée indisponible sur ce navigateur.");
    rec = new Speech;
    rec.lang = "fr-FR";
    rec.interimResults = false;
    rec.continuous = false;
    let heard = false;
    rec.onresult = e => {
     heard = true;
     if (active()) onText(e.results[0][0].transcript);
    };
    rec.onerror = () => {
     heard = true;
     if (active()) onError("Aucune phrase reconnue.");
     stop();
    };
    rec.onend = () => {
     if (!heard && active()) onError("Aucune phrase reconnue.");
     stop();
    };
    rec.start();
    timer = setTimeout(() => {
     try {
      rec.stop();
     } catch {}
    }, 6500);
   }
  } catch (err) {
   if (active()) onError(err.message);
   stop();
  }
 }
 return {
  start: run,
  stop: stop,
  finish: () => {
   try {
    if (stopCapture) stopCapture.stop(); else if (rec) rec.stop(); else stop();
   } catch {
    stop();
   }
  }
 };
}