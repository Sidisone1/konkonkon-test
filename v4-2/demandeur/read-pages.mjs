import {esc,dateLabel} from './helpers.mjs';

export const readFeatures=Object.freeze({
 services:Object.freeze({title:'Catalogue de services',method:'services',cap:'servicesRead',note:'Référentiel de services de la base de test · 500 entrées au maximum.'}),
 ratings:Object.freeze({title:'Avis enregistrés',method:'ratingsFor',cap:'ratingsRead',note:'Avis de cette demande · 100 derniers au maximum. Lecture seule : un nouvel avis ne peut pas être déposé ici.'}),
 appointments:Object.freeze({title:'Rendez-vous enregistrés',method:'appointmentsFor',cap:'appointmentsRead',note:'Rendez-vous de cette demande · 100 derniers au maximum. Lecture seule : création, confirmation, modification et annulation non reliées.'}),
 reports:Object.freeze({title:'Mes signalements',method:'reportsFor',cap:'reportsRead',note:'Vos signalements liés à cette demande · 100 derniers au maximum. Lecture seule : envoi et traitement non reliés.'})
});
export function hasReadFeature(client,key){
 const feature=Object.hasOwn(readFeatures,key)?readFeatures[key]:null;
 return !!feature&&client?.capabilities?.()[feature.cap]===true&&typeof client[feature.method]==='function';
}
export const delayLabel=n=>Number.isInteger(n)&&n>=1&&n<=60?'Délai indiqué : '+n+' min':'Délai non renseigné';
const card=s=>'<section class="card">'+s+'</section>';
const optional=(label,text)=>typeof text==='string'&&text.trim()?'<p><strong>'+esc(label)+' :</strong> '+esc(text)+'</p>':'';
const dateText=d=>dateLabel(d);
const status=s=>'<p><strong>Statut enregistré :</strong> '+(typeof s==='string'&&s.trim()?'<span class="badge neutral">'+esc(s)+'</span>':'Non renseigné')+'</p>';
function rowHtml(key,row){
 switch(key){
  case 'services':
   return card('<h3>'+esc(row.nom)+'</h3>'+'<button type="button" class="wide" data-act="service:'+esc(row.id)+'">Rechercher ce service</button>');
  case 'ratings':
   return card('<h3>'+(Number.isInteger(row.note)&&row.note>=1&&row.note<=5?'<span class="badge gold">★ '+esc(row.note)+' / 5</span>':'Note non disponible')+'</h3><p><strong>Enregistré le :</strong> '+esc(dateText(row.cree_le))+'</p>'+(Array.isArray(row.mots)&&row.mots.length?'<ul class="record-list">'+row.mots.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul>':''));
  case 'appointments':
   return card('<h3>'+esc(dateText(row.debut))+'</h3>'+status(row.statut)+'<p class="muted">Enregistré le '+esc(dateText(row.created_at))+'</p>');
  case 'reports':
   return card('<h3>Signalement enregistré</h3>'+status(row.statut)+optional('Raison',row.raison)+optional('Motif',row.motif)+optional('Texte',row.texte)+'<p class="muted">Enregistré le '+esc(dateText(row.cree_le))+'</p>'+(row.traite_le?'<p class="muted">Date de traitement enregistrée : '+esc(dateText(row.traite_le))+'</p>':''));
  default:return '';
 }
}
const empties={services:'Aucun service dans le référentiel.',ratings:'Aucun avis enregistré pour cette demande.',appointments:'Aucun rendez-vous enregistré pour cette demande.',reports:'Aucun signalement enregistré par votre compte pour cette demande.'};
/* No inferred transitions and no mutation controls. Explicit unavailable/loading/error states
   must never appear equivalent to a successful empty response. */
export function readPanel(key,{state='idle',rows=[],displayLimit=30}={}){
 if(!Object.hasOwn(readFeatures,key))return '';
 const f=readFeatures[key];
 const intro='<p class="muted">'+esc(f.note)+'</p>';
 if(state==='unsupported')return intro+'<p class="notice">Lecture non reliée dans cette version.</p>';
 if(state==='loading')return intro+'<p class="notice">Chargement des données de la base…</p>';
 if(state!=='ready'||!Array.isArray(rows))return intro+'<p class="notice" role="alert">Données non chargées. Actualisez avant de poursuivre.</p>';
 if(!rows.length)return intro+'<p class="empty">'+esc(empties[key])+'</p>';
 const shown=key==='services'?rows.slice(0,displayLimit):rows;
 return intro+'<p class="muted">'+esc(rows.length)+' élément(s) chargé(s)</p>'+shown.map(row=>rowHtml(key,row)).join('')+(shown.length<rows.length?'<button type="button" class="wide" data-act="more-services">Voir plus de services</button>':'');
}
