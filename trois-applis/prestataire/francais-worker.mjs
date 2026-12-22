const RUNTIME = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js";

const MODEL = "Xenova/whisper-tiny";

const REVISION = "5332fcc35e32a33b86612b9a57a89be7906102b1";

let setup;

function load() {
 if (!setup) setup = (async () => {
  const {pipeline: pipeline, env: env} = await (import(RUNTIME));
  env.allowLocalModels = false;
  env.backends.onnx.wasm.numThreads = 1;
  env.backends.onnx.wasm.proxy = false;
  return pipeline("automatic-speech-recognition", MODEL, {
   revision: REVISION,
   device: "wasm",
   dtype: "q8",
   progress_callback: event => {
    if (event.status === "progress" && Number.isFinite(event.progress)) self.postMessage({
     phase: "loading",
     file: event.file,
     progress: Math.round(event.progress)
    });
   }
  });
 })().catch(error => {
  setup = null;
  throw error;
 });
 return setup;
}

self.onmessage = async ({data: data}) => {
 try {
  const transcribe = await load();
  self.postMessage({
   phase: "transcribing"
  });
  const {pcm: pcm, language: language} = data;
  const {text: text} = await transcribe(new Float32Array(pcm), {
   language: language === "en" ? "english" : "french",
   task: "transcribe",
   return_timestamps: false,
   max_new_tokens: 64
  });
  self.postMessage({
   text: String(text || "").trim()
  });
 } catch (e) {
  self.postMessage({
   error: String(e?.message || e)
  });
 }
};