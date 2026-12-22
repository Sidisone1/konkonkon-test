(function() {
 const L = document.getElementById("list");
 if (!L) return;
 const w = document.createElement("div");
 w.className = "lwrap";
 L.parentNode.insertBefore(w, L);
 w.append(L);
 const bar = document.createElement("div");
 bar.className = "kkbar";
 bar.setAttribute("aria-hidden", "true");
 const th = document.createElement("i");
 bar.append(th);
 w.append(bar);
 const paint = () => {
  const on = document.documentElement.classList.contains("kk-res") && L.scrollHeight > L.clientHeight + 4;
  bar.hidden = !on;
  if (!on) return;
  const H = bar.clientHeight || L.clientHeight;
  const h = Math.max(28, H * L.clientHeight / L.scrollHeight);
  th.style.height = h + "px";
  th.style.top = (H - h) * L.scrollTop / Math.max(1, L.scrollHeight - L.clientHeight) + "px";
 };
 L.addEventListener("scroll", paint, {
  passive: true
 });
 new MutationObserver(paint).observe(L, {
  childList: true,
  subtree: true
 });
 new MutationObserver(paint).observe(document.documentElement, {
  attributes: true,
  attributeFilter: [ "class" ]
 });
 addEventListener("resize", paint);
 let drag = null;
 const go = e => {
  const r = bar.getBoundingClientRect();
  const f = Math.min(1, Math.max(0, (e.clientY - r.top) / Math.max(1, r.height)));
  L.scrollTop = f * (L.scrollHeight - L.clientHeight);
  paint();
 };
 bar.addEventListener("pointerdown", e => {
  drag = 1;
  try {
   bar.setPointerCapture(e.pointerId);
  } catch (x) {}
  go(e);
 });
 bar.addEventListener("pointermove", e => {
  if (drag) go(e);
 });
 bar.addEventListener("pointerup", () => {
  drag = null;
 });
 window.kkListBar = paint;
 paint();
})();