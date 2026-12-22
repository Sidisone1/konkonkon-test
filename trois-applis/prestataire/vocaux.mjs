export const MAX_SECONDS = 60;

export const MAX_BYTES = 2 * 1024 * 1024;

export const formats = [ "audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus", "audio/webm" ];

export function checkClip(clip) {
 if (!(clip instanceof Blob) || clip.size === 0 || clip.size > MAX_BYTES || !/^audio\/(?:webm|ogg|mp4|mpeg|wav)(?:;|$)/i.test(clip.type)) throw Error("Vocal vide, trop lourd ou format non pris en charge.");
 return clip;
}

export function capture(stream, onClip, onError, Recorder = MediaRecorder) {
 const mimeType = formats.find(x => Recorder.isTypeSupported?.(x));
 let r;
 try {
  r = new Recorder(stream, {
   ...mimeType ? {
    mimeType: mimeType
   } : {},
   audioBitsPerSecond: 64e3
  });
 } catch (e) {
  stream.getTracks().forEach(t => t.stop());
  throw e;
 }
 let chunks = [], size = 0, timer, cancelled = false;
 const release = () => {
  clearTimeout(timer);
  stream.getTracks().forEach(t => t.stop());
 };
 const stop = () => {
  if (r.state !== "inactive") r.stop();
  clearTimeout(timer);
 };
 const fail = e => {
  if (cancelled) return;
  cancelled = true;
  stop();
  release();
  onError(e);
 };
 r.ondataavailable = e => {
  if (cancelled || !e.data.size) return;
  size += e.data.size;
  if (size > MAX_BYTES) {
   fail(Error("Vocal trop lourd. Réessaie avec un message plus court."));
   return;
  }
  chunks.push(e.data);
 };
 r.onstop = () => {
  release();
  if (cancelled) return;
  try {
   onClip(checkClip(new Blob(chunks, {
    type: r.mimeType || chunks[0]?.type
   })));
  } catch (e) {
   onError(e);
  } finally {
   chunks = [];
  }
 };
 r.onerror = () => fail(Error("Le micro a interrompu l’enregistrement."));
 try {
  r.start(500);
 } catch (e) {
  release();
  throw e;
 }
 timer = setTimeout(stop, MAX_SECONDS * 1e3);
 return {
  stop: stop,
  pause() {
   if (r.state === "recording") {
    r.pause();
    return true;
   }
   return false;
  },
  resume() {
   if (r.state === "paused") {
    r.resume();
    return true;
   }
   return false;
  },
  cancel() {
   cancelled = true;
   stop();
   release();
   chunks = [];
  }
 };
}

const openDb = () => new Promise((resolve, reject) => {
 const rq = indexedDB.open("konkonkon-v3-recette-vocaux", 1);
 rq.onupgradeneeded = () => rq.result.createObjectStore("clips", {
  keyPath: "id"
 }).createIndex("thread", "thread");
 rq.onsuccess = () => resolve(rq.result);
 rq.onerror = rq.onblocked = () => reject(Error("Stockage des vocaux indisponible dans ce navigateur."));
});

async function tx(mode, operation) {
 const db = await openDb();
 try {
  return await new Promise((resolve, reject) => {
   const transaction = db.transaction("clips", mode);
   const request = operation(transaction.objectStore("clips"));
   transaction.oncomplete = () => resolve(request.result);
   transaction.onerror = transaction.onabort = () => reject(Error("Impossible d’enregistrer ou de relire le vocal sur cet appareil."));
  });
 } finally {
  db.close();
 }
}

export const readClips = thread => tx("readonly", s => s.index("thread").getAll(thread)).then(xs => xs.sort((a, b) => a.at - b.at));

export const deleteClip = id => tx("readwrite", s => s.delete(id));

export async function saveClip(thread, clip, sample = false) {
 checkClip(clip);
 const item = {
  id: globalThis.crypto.randomUUID(),
  thread: thread,
  clip: clip,
  sample: sample,
  at: Date.now()
 };
 await tx("readwrite", s => s.add(item));
 return item;
}