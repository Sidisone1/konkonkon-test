export function makeBrowserDictation(Recognition, {language: language = "fr-FR", onStart: onStart = () => {}, onPartial: onPartial, onText: onText, onError: onError, limitMs: limitMs = 12e3}) {
 const rec = new Recognition;
 rec.lang = language;
 rec.interimResults = typeof onPartial === "function";
 rec.continuous = false;
 rec.maxAlternatives = 1;
 let live = false, used = false, timer;
 function finish() {
  if (!live) return false;
  live = false;
  clearTimeout(timer);
  rec.onstart = rec.onresult = rec.onerror = rec.onend = null;
  return true;
 }
 function abortNative() {
  try {
   rec.abort();
  } catch {}
 }
 function fail(reason) {
  if (finish()) {
   abortNative();
   onError(reason);
  }
 }
 rec.onstart = () => {
  if (live) onStart();
 };
 rec.onresult = event => {
  if (!live) return;
  const result = event.results?.[event.resultIndex ?? 0];
  if (!result) return;
  const text = String(result[0]?.transcript ?? "").trim().slice(0, 350);
  if (result.isFinal === false) {
   if (text) onPartial?.(text);
   return;
  }
  if (!text) {
   fail("no-speech");
   return;
  }
  if (finish()) {
   abortNative();
   onText(text);
  }
 };
 rec.onerror = event => fail(event?.error || "unknown");
 rec.onend = () => fail("no-speech");
 return {
  start() {
   if (used) return;
   used = live = true;
   timer = setTimeout(() => fail("no-speech"), limitMs);
   try {
    rec.start();
   } catch (error) {
    fail(error?.name === "NotAllowedError" ? "not-allowed" : "unavailable");
   }
  },
  stop() {
   if (!live) return;
   try {
    rec.stop();
   } catch {
    fail("no-speech");
   }
  },
  abort() {
   if (finish()) abortNative();
  }
 };
}