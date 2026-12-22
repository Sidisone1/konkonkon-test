export const RESUME_BEEP_URL = "./assets/sons/bip-reprise-vocale.wav";

export const shouldBeepBeforeListening = key => key === "followEmpty" || key === "followRadius";

export function playResumeBeep(audio, {volume: volume = .5, signal: signal, timeoutMs: timeoutMs = 850} = {}) {
 if (signal?.aborted || !audio || !Number.isFinite(volume) || volume <= 0) return Promise.resolve(false);
 return new Promise(resolve => {
  let finished = false;
  const finish = played => {
   if (finished) return;
   finished = true;
   clearTimeout(timer);
   audio.removeEventListener("ended", ended);
   audio.removeEventListener("error", failed);
   signal?.removeEventListener("abort", failed);
   if (!played) audio.pause();
   resolve(played);
  };
  const ended = () => finish(true), failed = () => finish(false), timer = setTimeout(failed, timeoutMs);
  audio.addEventListener("ended", ended, {
   once: true
  });
  audio.addEventListener("error", failed, {
   once: true
  });
  signal?.addEventListener("abort", failed, {
   once: true
  });
  try {
   audio.volume = Math.min(1, volume);
   audio.currentTime = 0;
   Promise.resolve(audio.play()).catch(failed);
  } catch {
   failed();
  }
 });
}