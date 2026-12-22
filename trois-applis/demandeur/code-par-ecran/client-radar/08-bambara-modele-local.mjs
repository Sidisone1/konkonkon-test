import { recognizeBm, recognizeBmPcm } from "../../bambara-local.mjs";

let chk = null;

window.kkBmModel = {
 warm() {
  const n = new Float32Array(16e3);
  for (let i = 0; i < n.length; i++) n[i] = (Math.random() - .5) * .02;
  return recognizeBmPcm(n);
 },
 check() {
  if (window.claude && window.claude.use) return Promise.resolve(false);
  return chk ??= fetch("./assets/asr/quartz-bm-w8.onnx", {
   method: "HEAD"
  }).then(r => r.ok).catch(() => false);
 },
 recognize: recognizeBm
};