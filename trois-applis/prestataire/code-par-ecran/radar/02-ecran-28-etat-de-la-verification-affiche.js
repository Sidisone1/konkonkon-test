function kycEtat() {
 let k = {};
 try {
  k = JSON.parse(localStorage.getItem("kk-kyc2") || "{}") || {};
 } catch (e) {}
 const F = {
  cni: [ "recto", "verso" ],
  passeport: [ "face avec la photo" ],
  permis: [ "face avec la photo" ]
 };
 const docOk = !!(k.doc && F[k.doc] && F[k.doc].every(f => k.faces && k.faces[f]));
 const manque = [];
 if (!docOk) manque.push(k.doc && F[k.doc] ? "photo " + F[k.doc].filter(f => !(k.faces && k.faces[f])).join(" et ") : "pièce d’identité");
 if (!k.selfie) manque.push("selfie");
 if (!k.metier) manque.push("justificatif du métier (facultatif)");
 const anon = !docOk || !k.selfie;
 return {
  label: anon ? "Anonyme" : k.metier ? "Vérifié" : "Vérifié (sans justificatif)",
  col: anon ? "#c0392b" : "#1f8f4e",
  manque: manque,
  anon: anon
 };
}