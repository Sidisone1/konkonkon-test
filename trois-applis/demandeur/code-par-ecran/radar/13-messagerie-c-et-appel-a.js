(function() {
 const $ = i => document.getElementById(i);
 const en = () => typeof lang !== "undefined" && lang === "en";
 function gesture(btn, label) {
  if (!btn) return;
  const fn = btn.onclick;
  if (!fn) return;
  btn.onclick = e => {
   if (e && e.detail === 0) fn.call(btn, e);
  };
  let t0 = 0, y0 = 0, raf = 0, done = false;
  const fire = () => {
   if (done) return;
   done = true;
   cancel();
   fn.call(btn);
  };
  const cancel = () => {
   cancelAnimationFrame(raf);
   btn.classList.remove("hold");
   btn.style.removeProperty("--p");
   btn.style.transform = "";
  };
  const tick = () => {
   const p = Math.min(1, (performance.now() - t0) / 900);
   btn.style.setProperty("--p", Math.round(p * 100) + "%");
   if (p >= 1) fire(); else raf = requestAnimationFrame(tick);
  };
  btn.addEventListener("pointerdown", e => {
   done = false;
   t0 = performance.now();
   y0 = e.clientY;
   btn.classList.add("hold");
   try {
    btn.setPointerCapture(e.pointerId);
   } catch (x) {}
   raf = requestAnimationFrame(tick);
  });
  btn.addEventListener("pointermove", e => {
   if (done || !btn.classList.contains("hold")) return;
   const dy = Math.max(0, Math.min(96, y0 - e.clientY));
   btn.style.transform = "translateY(" + -dy + "px)";
   if (dy >= 90) fire();
  });
  [ "pointerup", "pointercancel" ].forEach(t => btn.addEventListener(t, () => {
   btn.style.transform = "";
   if (!done) cancel();
  }));
  const w = document.createElement("span");
  w.className = "cgest";
  btn.before(w);
  const up = document.createElement("span");
  up.className = "up";
  up.textContent = "↑";
  const l = document.createElement("span");
  l.textContent = label;
  const s = document.createElement("small");
  s.textContent = "maintenir ou glisser ↑";
  const rail = document.createElement("span");
  rail.className = "rail";
  const ar = document.createElement("span");
  ar.className = "ar";
  ar.textContent = "↑";
  rail.append(ar, btn);
  w.append(up, rail, l, s);
 }
 gesture($("cacc"), "Prendre");
 gesture($("cdec"), "Raccrocher");
 gesture($("chang"), "Raccrocher");
})();