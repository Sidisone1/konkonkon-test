(function() {
 if (!window.KK_PRESTA) return;
 const $ = i => document.getElementById(i);
 const rdv = $("rdv"), rw = $("rwait");
 if (!rdv || !rw) return;
 const b = document.createElement("button");
 b.type = "button";
 b.id = "parrive";
 b.className = "parrive";
 b.hidden = true;
 b.textContent = "Je suis arrivé";
 const q = document.querySelector("#rdv .rquick");
 (q || rw).after(b);
 let opened = false, sent = false, cur = "";
 const paint = () => {
  const acc = rw.classList.contains("ok") || /accepté/i.test(($("rwt") || {}).textContent || "") || /✅/.test(($("rlog") || {}).textContent || "");
  const id = ($("rname") || {}).textContent || "";
  if (id !== cur) {
   cur = id;
   opened = false;
   sent = /Je suis arrivé/.test(($("rlog") || {}).textContent || "");
  }
  if (rdv.hidden || !acc) {
   b.hidden = true;
   return;
  }
  b.hidden = false;
  if (!opened) {
   opened = true;
   const mi = $("rmapin");
   if (mi && $("rmap") && $("rmap").hidden) try {
    mi.click();
   } catch (e) {}
  }
  if (sent) {
   b.disabled = true;
   b.textContent = "Arrivée signalée au client ✓";
  } else {
   b.disabled = false;
   b.textContent = "Je suis arrivé";
  }
 };
 b.onclick = () => {
  const t = $("rtxt"), g = $("rgo");
  if (!t || !g) return;
  t.value = "📍 Je suis arrivé.";
  g.click();
  sent = true;
  paint();
 };
 setInterval(paint, 1e3);
 new MutationObserver(paint).observe(rw, {
  attributes: true,
  childList: true,
  subtree: true,
  characterData: true
 });
})();