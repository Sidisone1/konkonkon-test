window.KK_PRESTA = function() {
 try {
  var c = JSON.parse(sessionStorage.getItem("kk-compte") || "null");
  return !!(c && c.role === "prestataire");
 } catch (e) {
  return false;
 }
}();

if (window.KK_PRESTA) document.documentElement.classList.add("presta");