export function barLevel(samples) {
 if (!samples.length) return .1;
 const rms = Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length);
 return Math.max(.1, Math.min(1, .1 + Math.max(0, rms - .012) * 5));
}

export function microphoneIssue(error, env = globalThis) {
 const policy = env.document?.permissionsPolicy ?? env.document?.featurePolicy;
 if (env.isSecureContext === false || policy?.allowsFeature?.("microphone") === false) return "context";
 switch (error?.name) {
 case "NotAllowedError":
 case "PermissionDeniedError":
 case "SecurityError":
 case "not-allowed":
 case "service-not-allowed":
  return "denied";

 case "NotFoundError":
 case "DevicesNotFoundError":
  return "missing";

 case "NotReadableError":
 case "AbortError":
 case "audio-capture":
  return "busy";

 case "network":
  return "network";

 case "NotSupportedError":
  return "unsupported";

 default:
  return "unavailable";
 }
}

export async function openMicrophone(env = globalThis) {
 const media = env.navigator?.mediaDevices;
 if (!media?.getUserMedia) throw Object.assign(new Error("getUserMedia indisponible"), {
  name: "NotSupportedError"
 });
 const stream = await media.getUserMedia({
  audio: {
   echoCancellation: {
    ideal: true
   },
   noiseSuppression: {
    ideal: true
   },
   autoGainControl: {
    ideal: true
   },
   channelCount: {
    ideal: 1
   }
  }
 });
 const track = stream.getAudioTracks().find(t => t.readyState === "live");
 if (!track) {
  stream.getTracks().forEach(t => t.stop());
  throw Object.assign(new Error("Aucune piste audio active"), {
   name: "NotFoundError"
  });
 }
 return {
  stream: stream,
  track: track
 };
}

export function attachLevelMeter(context, stream, onLevel, timers = globalThis) {
 const source = context.createMediaStreamSource(stream);
 const analyser = context.createAnalyser();
 analyser.fftSize = 1024;
 source.connect(analyser);
 const values = new Float32Array(analyser.fftSize);
 let level = .1;
 const timer = timers.setInterval(() => {
  if (context.state !== "running") return;
  analyser.getFloatTimeDomainData(values);
  const next = barLevel(values);
  level += (next - level) * (next > level ? .8 : .45);
  onLevel(level, Math.sqrt(values.reduce((sum, s) => sum + s * s, 0) / values.length));
 }, 64);
 return () => {
  timers.clearInterval(timer);
  source.disconnect();
  analyser.disconnect();
 };
}

export function androidSpeech(navigator = globalThis.navigator) {
 return /android/i.test((navigator?.userAgentData?.platform ?? "") + " " + (navigator?.userAgent ?? ""));
}

export function readSpeechResults(results, previous = "") {
 const next = Array.from(results ?? [], row => String(row?.[0]?.transcript ?? "").trim()).filter(Boolean).join(" ");
 return next || previous;
}

export function startFrenchRecognition(rec, track, android) {
 if (android) {
  rec.start();
  return;
 }
 rec.start(track);
}

export function handsFreeUtterance({quietMs: quietMs = 850, waitMs: waitMs = 8500, threshold: threshold = .009, minFrames: minFrames = 3} = {}) {
 let frames = 0, last = -1;
 const quiet = [];
 return (elapsed, rms) => {
  if (elapsed >= 180) {
   if (frames < minFrames && elapsed < 650 && rms < threshold * 1.6) quiet.push(rms);
   const base = quiet.length ? quiet.reduce((sum, x) => sum + x, 0) / quiet.length : 0;
   const gate = Math.min(threshold * 1.7, Math.max(threshold, base * 1.55));
   if (rms >= gate) {
    frames++;
    last = elapsed;
   }
  }
  if (frames >= minFrames && elapsed - last >= quietMs) return "submit";
  if (frames < minFrames && elapsed >= waitMs) return "timeout";
  return "wait";
 };
}

export function trimSpeechEdges(samples, rate = 16e3, {threshold: threshold = .009, padMs: padMs = 70} = {}) {
 const frame = Math.max(1, Math.round(rate * .02));
 let first = -1, last = -1;
 for (let i = 0; i + frame <= samples.length; i += frame) {
  let energy = 0;
  for (let n = i; n < i + frame; n++) energy += samples[n] * samples[n];
  if (Math.sqrt(energy / frame) < threshold) continue;
  if (first === -1) first = i;
  last = i + frame;
 }
 if (first === -1) return samples;
 const padding = Math.round(rate * padMs / 1e3);
 return samples.slice(Math.max(0, first - padding), Math.min(samples.length, last + padding));
}