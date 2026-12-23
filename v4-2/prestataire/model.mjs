export const NAV_ITEMS=Object.freeze([['home','Accueil','home'],['requests','Demandes','requests'],['messages','Messages','messages'],['profile','Profil','profile']]);
export const FILTERS=Object.freeze([['all','Toutes'],['ouverte','Ouvertes'],['terminee','Terminées'],['annulee','Annulées']]);
export const roleName='prestataire';
export const screenNames=Object.freeze(['login','home','requests','messages','profile','notifications','detail']);
const labels=Object.freeze({ouverte:'Ouverte',terminee:'Terminée',annulee:'Annulée'});
export function statusLabel(stat){return labels[stat]??'État non reconnu';}
export function isOpen(row){return row?.statut==='ouverte';}
export function dateLabel(value){if(typeof value!=='string'||!value)return 'Date non disponible';const date=new Date(value);if(!Number.isFinite(date.getTime()))return 'Date non disponible';return new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Bamako'}).format(date)+' · GMT';}
export function textValue(value,fallback='Non renseigné'){return typeof value==='string'&&value.trim()?value.trim():typeof value==='number'&&Number.isFinite(value)?String(value):fallback;}
export function sanitizeEncounters(rows,id){
 if(!Array.isArray(rows))throw Error('Réponse des demandes non valide.');
 const seen=new Set(),result=[];
 for(const row of rows){
  if(!row||typeof row.id!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(row.id)||row.prestataire_id!==id||!Number.isSafeInteger(row.demandeur_id)||row.demandeur_id<=0||seen.has(row.id))continue;
  seen.add(row.id);
  result.push({id:row.id,demandeur_id:row.demandeur_id,prestataire_id:row.prestataire_id,statut:typeof row.statut==='string'?row.statut:'',created_at:typeof row.created_at==='string'?row.created_at:null});
 }
 return result.sort((a,b)=>(Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0)||b.id.localeCompare(a.id));
}
export function sanitizeMessages(rows){
 if(!Array.isArray(rows))throw Error('Réponse des messages non valide.');
 const seen=new Set();
 return rows.filter(row=>row&&row.id!==undefined&&Number.isSafeInteger(row.auteur_id)&&row.auteur_id>0&&!seen.has(row.id)&&seen.add(row.id))
  .map(row=>({id:String(row.id),auteur_id:row.auteur_id,texte:typeof row.texte==='string'?row.texte:null,created_at:typeof row.created_at==='string'?row.created_at:null}))
  .sort((a,b)=>(Date.parse(a.created_at)||0)-(Date.parse(b.created_at)||0)||a.id.localeCompare(b.id));
}
export function sanitizeProfile(value,id){
 if(!value||value.compte_id!==id)throw Error('Profil personnel non confirmé.');
 return {compte_id:value.compte_id,nom_affiche:textValue(value.nom_affiche),metier:textValue(value.metier),quartier:textValue(value.quartier),
  note:typeof value.note==='number'&&Number.isFinite(value.note)?value.note:typeof value.note==='string'&&value.note.trim()?value.note.trim():null,
  disponible:typeof value.disponible==='boolean'?value.disponible:null,
  delai_min:Number.isInteger(value.delai_min)&&value.delai_min>=1&&value.delai_min<=60?value.delai_min:null};
}
export function displayName(account,profile){return profile&&profile.nom_affiche!=='Non renseigné'?profile.nom_affiche:textValue(account?.nom_utilisateur,'Prestataire');}
export function matchesFilter(row,filter){return filter==='all'||row.statut===filter;}
export function counts(rows){return {all:rows.length,ouverte:rows.filter(isOpen).length,terminee:rows.filter(r=>r.statut==='terminee').length,annulee:rows.filter(r=>r.statut==='annulee').length};}
export function counterpart(row){return Number.isSafeInteger(row?.demandeur_id)?'Demandeur nº '+row.demandeur_id:'Demandeur non identifié';}
export function labelAuthor(message,account){return message.auteur_id===account?.id?'Moi':'Interlocuteur';}
