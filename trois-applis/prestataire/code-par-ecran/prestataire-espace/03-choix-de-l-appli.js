window.KK_APP = function() {
 try {
  return sessionStorage.getItem("kk-app");
 } catch (e) {
  return null;
 }
}();

window.KK_HOME = window.KK_APP ? "./" + window.KK_APP + "/" : "./index.html";

if (window.KK_APP === "client") {
 document.documentElement.classList.add("client");
 try {
  if (!sessionStorage.getItem("kk-compte") && !(window.claude && window.claude.use)) location.replace(window.KK_HOME);
 } catch (e) {}
}