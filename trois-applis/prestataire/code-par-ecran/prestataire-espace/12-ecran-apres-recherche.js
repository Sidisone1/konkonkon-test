(function() {
 if (window.KK_APP !== "client") return;
 const ct = document.getElementById("ct");
 if (!ct) return;
 const h2 = document.querySelector(".sheet h2");
 if (h2) {
  const s = document.createElement("span");
  s.className = "ctri";
  s.textContent = "Trier : distance";
  h2.append(s);
 }
 const upd = () => {
  const n = /\((\d+)\)/.exec(ct.textContent || "");
  document.documentElement.classList.toggle("kk-res", !!(n && +n[1] > 0));
  setTimeout(() => dispatchEvent(new Event("resize")), 380);
 };
 upd();
 new MutationObserver(upd).observe(ct, {
  childList: true,
  characterData: true,
  subtree: true
 });
})();