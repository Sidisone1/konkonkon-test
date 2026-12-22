import * as ort from "./assets/asr/ort.wasm.min.mjs";

import { bmFeatures, decodeCTC } from "./bambara-features.mjs";

ort.env.wasm.numThreads = 1;

ort.env.wasm.wasmPaths = new URL("./assets/asr/", import.meta.url).href;

let setup;

self.onmessage = async ({data: data}) => {
 try {
  if (!setup) setup = Promise.all([ fetch(new URL("./assets/asr/quartz-bm.json", import.meta.url)).then(r => {
   if (!r.ok) throw Error("Lexique audio indisponible.");
   return r.json();
  }), ort.InferenceSession.create(new URL("./assets/asr/quartz-bm-w8.onnx", import.meta.url).href, {
   executionProviders: [ "wasm" ]
  }) ]).catch(e => {
   setup = null;
   throw e;
  });
  const [cfg, model] = await setup;
  const {out: out, frames: frames} = bmFeatures(new Float32Array(data), cfg);
  const values = await model.run({
   mel: new ort.Tensor("float32", out, [ 1, 64, frames ])
  });
  const scores = values[model.outputNames[0]];
  self.postMessage({
   text: decodeCTC(scores.data, scores.dims[2], cfg.vocab)
  });
 } catch (e) {
  self.postMessage({
   error: "Analyse vocale indisponible. " + e.message
  });
 }
};