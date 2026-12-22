(function() {
 if (!window.KK_PRESTA) return;
 const $ = i => document.getElementById(i), hd = document.querySelector("header");
 const br = document.createElement("div");
 br.className = "cbrand";
 br.innerHTML = '<span class="ck" aria-hidden="true">K</span><div><b><span class="a">Kon</span><span class="o">Kon</span><span class="a">Kon</span> Pro</b><small>Bamako, Mali</small></div>';
 hd.prepend(br);
 const bg = $("burger");
 bg.setAttribute("aria-label", "Menu");
 hd.append(bg);
 const dv = document.createElement("div");
 dv.className = "cdiv";
 dv.setAttribute("aria-hidden", "true");
 hd.after(dv);
 const rows = $("rlrows");
 const pnew = document.createElement("div");
 pnew.id = "pnew";
 rows.before(pnew);
 const st = document.createElement("div");
 st.className = "pstats";
 const lab = document.createElement("label");
 lab.className = "pdispo";
 const sw = document.createElement("input");
 sw.type = "checkbox";
 sw.setAttribute("role", "switch");
 let on = true;
 try {
  on = localStorage.getItem("kk-dispo") !== "0";
 } catch (e) {}
 sw.checked = on;
 const tx = document.createElement("span");
 const paintD = () => {
  tx.replaceChildren(document.createTextNode(sw.checked ? "Disponible" : "Indisponible"));
  const sm = document.createElement("small");
  sm.textContent = sw.checked ? "Tu reçois les nouvelles demandes." : "En pause (réglage gardé sur ce téléphone).";
  tx.append(sm);
 };
 paintD();
 sw.onchange = () => {
  try {
   localStorage.setItem("kk-dispo", sw.checked ? "1" : "0");
  } catch (e) {}
  paintD();
  try {
   window.kkSb && window.kkSb().then(c => c.rpc("regler_disponible", {
    p_dispo: sw.checked
   })).catch(() => {});
  } catch (e) {}
 };
 lab.append(tx, sw);
 const nums = document.createElement("div");
 nums.className = "pnums";
 const nb = lbl => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pnum";
  const v = document.createElement("b");
  v.textContent = "…";
  const s = document.createElement("span");
  s.textContent = lbl;
  b.append(v, s);
  return [ b, v ];
 };
 const [bJ, vJ] = nb("Demandes du jour"), [bK, vK] = nb("Solde K-Coins"), [bN, vN] = nb("Ma note");
 nums.append(bJ, bK, bN);
 nums.style.gridTemplateColumns = "repeat(3,minmax(0,1fr))";
 st.append(lab, nums);
 pnew.after(st);
 const menuGo = re => {
  $("burger").click();
  setTimeout(() => {
   const b = [ ...document.querySelectorAll("#menu button") ].find(x => re.test(x.textContent));
   if (b) b.click();
  }, 80);
 };
 bJ.onclick = () => rows.scrollIntoView({
  behavior: "smooth",
  block: "start"
 });
 bK.onclick = () => menuGo(/portefeuille/i);
 bN.onclick = () => menuGo(/avis/i);
 const upd = () => {
  const r = window.KK_ROWS || [];
  vJ.textContent = String(r.filter(x => (+x.age || 0) < 86400).length);
  try {
   vK.textContent = (typeof wallet === "function" ? wallet().solde : 0) + " K";
  } catch (e) {
   vK.textContent = "—";
  }
  try {
   const m = me(), pr = m && PROS.find(z => z.cid == m.id);
   vN.textContent = pr && pr.note != null ? "◆ " + String(pr.note).replace(".", ",") : "—";
  } catch (e) {
   vN.textContent = "—";
  }
 };
 document.addEventListener("kk:rows", upd);
 upd();
 setInterval(upd, 15e3);
 const ic = {
  acc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9H5z"/><path d="M10 20v-5h4v5"/></svg>',
  dem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21l3-4M8 10h8"/></svg>',
  pro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>'
 };
 const nav = document.createElement("nav");
 nav.className = "cnav";
 nav.setAttribute("aria-label", "Navigation");
 const it = (k, l, fn) => {
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = ic[k];
  b.append(document.createTextNode(l));
  b.onclick = () => {
   nav.querySelectorAll("button").forEach(x => x.removeAttribute("aria-current"));
   b.setAttribute("aria-current", "page");
   fn();
  };
  return b;
 };
 const h = it("acc", "Accueil", () => scrollTo({
  top: 0,
  behavior: "smooth"
 }));
 h.setAttribute("aria-current", "page");
 nav.append(h, it("dem", "Demandes", () => rows.scrollIntoView({
  behavior: "smooth",
  block: "start"
 })), it("msg", "Messages", () => menuGo(/^\s*messages/i)), it("pro", "Profil", () => menuGo(/profil/i)));
 document.body.append(nav);
})();