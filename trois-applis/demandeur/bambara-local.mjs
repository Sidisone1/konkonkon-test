import { voicePcm } from "./francais-local.mjs";

import { trimSpeechEdges } from "./niveau-micro.mjs";

let worker, pending;

function session() {
 if (!worker) {
  worker = new Worker(new URL("./bambara-worker.mjs", import.meta.url), {
   type: "module"
  });
  worker.onmessage = ({data: data}) => {
   if (!pending) return;
   const target = pending;
   pending = null;
   clearTimeout(target.timer);
   data.error ? target.reject(Error(data.error)) : target.resolve(data.text);
  };
  worker.onerror = () => {
   const target = pending;
   pending = null;
   if (target) {
    clearTimeout(target.timer);
    target.reject(Error("Le modèle audio local ne démarre pas sur cet appareil."));
   }
   worker?.terminate();
   worker = null;
  };
 }
 return worker;
}

export async function recognizeBm(clip, {trim: trim = false} = {}) {
 return recognizeBmPcm(await voicePcm(clip), {
  trim: trim
 });
}

export async function recognizeBmPcm(samples, {trim: trim = false} = {}) {
 if (!globalThis.Worker) throw Error("Reconnaissance locale indisponible.");
 let mono = samples.slice(0, 16e3 * 10);
 if (trim) mono = trimSpeechEdges(mono);
 if (!mono.length) return "";
 if (pending) throw Error("Une analyse est déjà en cours.");
 return new Promise((resolve, reject) => {
  try {
   const w = session(), timer = setTimeout(() => {
    pending = null;
    worker?.terminate();
    worker = null;
    reject(Error("Le modèle met trop de temps à répondre."));
   }, 6e4);
   pending = {
    resolve: resolve,
    reject: reject,
    timer: timer
   };
   w.postMessage(mono.buffer, [ mono.buffer ]);
  } catch (e) {
   reject(e);
  }
 });
}