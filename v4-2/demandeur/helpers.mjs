export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const normalize=v=>String(v??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
export const matches=(list,q)=>{const words=normalize(q).split(/\s+/).filter(Boolean);return list.filter(p=>{const t=normalize([p.nom_affiche,p.metier,p.quartier].join(' '));return words.every(w=>t.includes(w))})};
export const stateLabel=s=>({ouverte:'En cours',terminee:'Terminée',annulee:'Annulée'}[s]??'État non reconnu');
export const dateLabel=d=>{if(d==null||d==='')return 'Date non disponible';const n=new Date(d);return Number.isFinite(n.getTime())?n.toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}):'Date non disponible'};
export const timeLabel=d=>{if(d==null||d==='')return 'Date inconnue';const n=new Date(d).getTime();if(!Number.isFinite(n))return 'Date inconnue';const s=Math.max(0,Math.floor((Date.now()-n)/1000));return s<60?'< 1 min':s<3600?Math.floor(s/60)+' min':s<86400?Math.floor(s/3600)+' h':dateLabel(d)};
export const initials=s=>String(s??'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'?';
