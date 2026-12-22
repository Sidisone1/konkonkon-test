(function() {
 var K = {
  open: "T094-clic-souris.mp3",
  close: "T093-signal-numerique.mp3",
  on: "T012-interrupteur.mp3",
  off: "T045-contacteur.mp3",
  del: "T104-tampon.mp3",
  notif: "FP007.mp3",
  login: "C07-acces-securise.mp3",
  signup: "C20-bienvenue-konkonkon.mp3",
  err: "T148-tonalite-profonde.mp3"
 };
 window.kkSon = function(k) {
  if (window.kkPlay && K[k]) return window.kkPlay(K[k], 1);
  return Promise.resolve(0);
 };
 var muted = function() {
  try {
   for (var i = 0; i < localStorage.length; i++) {
    var k = localStorage.key(i);
    if (/-muted$/.test(k) && localStorage.getItem(k) === "true") return true;
   }
  } catch (e) {}
  return false;
 };
 function txt(el) {
  return ((el.getAttribute("aria-label") || "") + " " + (el.textContent || "")).trim();
 }
 document.addEventListener("click", function(e) {
  var t = e.target.closest && e.target.closest("button,a,[role=button]");
  if (!t || t.disabled || muted()) return;
  var x = txt(t), k = null;
  if (t.id === "notifications" || /^Notifications?$/i.test(x)) k = "notif"; else if (t.id === "navmenu" || /^Menu$/i.test(x)) k = "open"; else if (/supprimer|retirer|effacer|delete|remove/i.test(x)) k = "del"; else if (/^(fermer|close|×|✕|retour aux paramètres|annuler)/i.test(x) || t.classList.contains("close")) k = "close";
  if (k) {
   t.setAttribute("data-silence", "");
   window.kkSon(k);
  }
 }, true);
 document.addEventListener("change", function(e) {
  var t = e.target;
  if (!t || muted()) return;
  if (t.type === "checkbox" || t.getAttribute && t.getAttribute("role") === "switch") {
   window.kkSon(t.checked ? "on" : "off");
  }
 }, true);
 document.addEventListener("toggle", function(e) {
  var t = e.target;
  if (t && t.tagName === "DETAILS" && !muted()) window.kkSon(t.open ? "open" : "close");
 }, true);
})();