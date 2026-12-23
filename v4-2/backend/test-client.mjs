import {TEST_API,PUBLIC_KEY} from './config.mjs';
const ranges={demandeur:/^sidi(?:[1-9]|10)$/i,prestataire:/^presta(?:[1-9]|[1-9]\d|[12]\d\d|300)$/i};
const query=o=>new URLSearchParams(o).toString();
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
const requireId=id=>{if(!validId(id))throw Error('Référence de rencontre invalide.');return id;};
const profileFields='compte_id,nom_affiche,metier,quartier,note,disponible,est_test,delai_min';
const normalise=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const filterKeys=new Set(['query','metier','quartier','disponible']);
function filtersFor(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input)||![Object.prototype,null].includes(Object.getPrototypeOf(input)))throw Error('Filtres de recherche invalides.');
 const result={};
 for(const [key,value] of Object.entries(input)){
  if(!filterKeys.has(key))throw Error('Filtre de recherche non autorisé.');
  if(key==='disponible'){if(typeof value!=='boolean')throw Error('Disponibilité invalide.');result[key]=value;continue;}
  if(typeof value!=='string'||value.length>120)throw Error('Texte de recherche invalide.');
  result[key]=normalise(value);
 }
 return result;
}
function publicProfile(row){
 if(!row||row.est_test!==true||!Number.isSafeInteger(row.compte_id)||row.compte_id<=0||typeof row.disponible!=='boolean'||!['nom_affiche','metier','quartier'].every(k=>row[k]===null||typeof row[k]==='string')||!(row.note===null||typeof row.note==='string'||Number.isFinite(row.note)))throw Error('Profil de prestataire test non conforme.');
 const {compte_id,nom_affiche,metier,quartier,note,disponible,delai_min}=row;
 if(delai_min!==null&&(!Number.isInteger(delai_min)||delai_min<1||delai_min>60))throw Error('Délai prestataire non conforme.');
 return {compte_id,nom_affiche,metier,quartier,note,disponible,delai_min};
}
function matchingProfile(row,filters){
 const combined=normalise([row.nom_affiche,row.metier,row.quartier].filter(x=>x!==null).join(' '));
 return (!filters.query||filters.query.split(' ').every(word=>combined.includes(word)))&&(!filters.metier||normalise(row.metier)===filters.metier)&&(!filters.quartier||normalise(row.quartier).includes(filters.quartier))&&(!Object.hasOwn(filters,'disponible')||row.disponible===filters.disponible);
}

export function createTestClient(role, fetcher=fetch){
 if(typeof role!=='string'||!Object.hasOwn(ranges,role))throw Error('Rôle non autorisé pour la base partagée de test.');
 let session=null,generation=0,profileWrite=null,profileUncertain=false,profileRevision=0;
 function currentSession(){if(session&&session.expiresAt<=Date.now()){session=null;generation++;}return session;}
 function capture(){const current=currentSession();if(!current)throw Error('Connexion de test requise.');return {account:current.account,token:current.token,generation};}
 function guard(ctx){const current=currentSession();if(!current||current.token!==ctx.token||ctx.generation!==generation)throw Error('Session modifiée. Reconnectez-vous.');}
 async function call(path,{method='GET',body,token=session?.token,prefer}={}){
  let headers={apikey:PUBLIC_KEY,Accept:'application/json'};if(token)headers.Authorization='Bearer '+token;if(body!==undefined)headers['Content-Type']='application/json';if(prefer)headers.Prefer=prefer;
  let res;try{res=await fetcher(TEST_API+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(20000)});}catch{throw Error('Connexion à la base interrompue. Actualisez avant de réessayer une écriture.');}if(!res.ok){if(res.status===401&&session?.token===token){session=null;generation++;}if(res.status===429)throw Error('Trop de requêtes. Réessayez plus tard.');throw Error('Base de test : opération refusée ou indisponible (HTTP '+res.status+').')};if(res.status===204)return null;try{const text=await res.text();return text.trim()?JSON.parse(text):null;}catch{throw Error('Réponse de la base invalide. Actualisez avant de recommencer.');}
 }
 const db=(table,params,opts)=>call('/rest/v1/'+table+'?'+query(params),opts);
 async function login(pseudo,code){if(currentSession())throw Error('Déconnectez-vous avant de changer de compte.');const attempt=++generation;pseudo=typeof pseudo==='string'?pseudo.trim():'';if(!ranges[role].test(pseudo)||typeof code!=='string'||!code.trim()||code.length>128)throw Error('Utilisez un compte '+role+' de test numéroté.');const email=pseudo.toLowerCase()+'@konkonkon.test';const auth=await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password:'kk-'+code+'-kon'},token:null});if(typeof auth?.access_token!=='string'||auth.user?.email?.toLowerCase()!==email||typeof auth.user?.id!=='string'||attempt!==generation)throw Error('Identité non vérifiée.');const accounts=await db('comptes',{select:'id,nom_utilisateur,role,est_test',auth_id:'eq.'+auth.user.id},{token:auth.access_token});const account=Array.isArray(accounts)&&accounts.length===1?accounts[0]:null;if(!account||account.role!==role||account.est_test!==true||typeof account.nom_utilisateur!=='string'||account.nom_utilisateur.toLowerCase()!==pseudo.toLowerCase()||!Number.isSafeInteger(account.id)||account.id<=0||attempt!==generation)throw Error('Compte de test ou rôle non conforme.');const expiresAt=Number.isFinite(auth.expires_at)?auth.expires_at*1000:Date.now()+Math.min(Number(auth.expires_in)||3600,3600)*1000;if(expiresAt<=Date.now())throw Error('Session expirée.');session={token:auth.access_token,account,expiresAt};profileWrite=null;profileUncertain=false;return {...account};}
 async function logout(){const token=session?.token;session=null;generation++;profileWrite=null;profileUncertain=false;if(token)await call('/auth/v1/logout?scope=local',{method:'POST',token});}
 async function scoped(ctx,table,params,opts={}){guard(ctx);const result=await db(table,params,{...opts,token:ctx.token});guard(ctx);return result;}
 async function providers(filters={}){
  const ctx=capture();if(role!=='demandeur')throw Error('Réservé au demandeur.');const f=filtersFor(filters);
  const rows=await scoped(ctx,'prestataires',{select:profileFields,est_test:'eq.true',limit:'300',order:'nom_affiche.asc,compte_id.asc'});
  if(!Array.isArray(rows)||rows.length>300)throw Error('Liste de prestataires de test invalide.');
  return rows.map(publicProfile).filter(row=>matchingProfile(row,f));
 }
 async function searchProviders(filters={}){return providers(filters);}
 async function catalogue(){
  const byTrade=new Map();
  for(const row of await providers()){
   const key=normalise(row.metier);if(!key)continue;
   const item=byTrade.get(key)||{metier:row.metier.trim(),total:0,disponibles:0};
   item.total++;if(row.disponible)item.disponibles++;byTrade.set(key,item);
  }
  return [...byTrade.values()].sort((a,b)=>a.metier.localeCompare(b.metier,'fr',{sensitivity:'base'}));
 }
 async function ownProfile(ctx){
  guard(ctx);if(role!=='prestataire')throw Error('Réservé au prestataire.');
  const rows=await scoped(ctx,'prestataires',{select:profileFields,compte_id:'eq.'+ctx.account.id,est_test:'eq.true',limit:'2'});
  if(!Array.isArray(rows)||rows.length!==1||rows[0]?.compte_id!==ctx.account.id)throw Error('Profil de prestataire de test indisponible.');
  return publicProfile(rows[0]);
 }
 async function myProfile(){
  const ctx=capture();if(profileWrite)throw Error('Une modification du profil est en cours.');
  const revision=profileRevision,p=await ownProfile(ctx);guard(ctx);if(profileWrite||revision!==profileRevision)throw Error('Profil modifié pendant la lecture. Actualisez.');profileUncertain=false;return p;
 }
 async function writeOwnProfile(kind,value){
  const ctx=capture();if(role!=='prestataire')throw Error('Réservé au prestataire.');
  if(kind==='delay'&&(!Number.isInteger(value)||value<1||value>60))throw Error('Délai invalide: entier de 1 à 60 minutes.');
  if(kind==='availability'&&typeof value!=='boolean')throw Error('Disponibilité invalide: booléen requis.');
  if(profileWrite)throw Error('Une modification du profil est en cours.');
  if(profileUncertain)throw Error('État du profil incertain. Actualisez le profil avant une nouvelle modification.');
  const op={};profileWrite=op;profileRevision++;
  try{
   await ownProfile(ctx);guard(ctx);
   const path=kind==='delay'?'regler_delai':'regler_disponible';
   const body=kind==='delay'?{p_compte:ctx.account.id,p_min:value}:{p_dispo:value};
   profileUncertain=true;
   const result=await call('/rest/v1/rpc/'+path,{method:'POST',body,token:ctx.token});guard(ctx);
   if(result!==value)throw Error('Modification non confirmée par la base. Actualisez le profil.');
   const fresh=await ownProfile(ctx);guard(ctx);
   if(fresh[kind==='delay'?'delai_min':'disponible']!==value)throw Error('Valeur relue différente. Actualisez le profil avant une nouvelle modification.');
   profileUncertain=false;return fresh;
  }finally{if(profileWrite===op)profileWrite=null;}
 }
 async function updateDelay(minutes){return writeOwnProfile('delay',minutes);}
 async function updateAvailability(value){return writeOwnProfile('availability',value);}
 const setDelay=updateDelay,setAvailability=updateAvailability;

 function capabilities(){return Object.freeze({
  search:role==='demandeur',catalogue:role==='demandeur',profileRead:role==='prestataire',
  encounterCreate:role==='demandeur',encountersRead:true,messages:true,close:true,
  availabilityWrite:role==='prestataire',delayWrite:role==='prestataire',servicesRead:true,ratingsRead:true,appointmentsRead:true,reportsRead:true,ratingsWrite:false,appointmentsWrite:false,reportsWrite:false,acceptance:false,admin:false,payments:false,location:false
 });}

 const numId=n=>Number.isSafeInteger(n)&&n>0;
 const nullableText=t=>t===null||typeof t==='string';
 const timestamp=t=>typeof t==='string'&&Number.isFinite(Date.parse(t));
 function rowSet(rows,max,label){if(!Array.isArray(rows)||rows.length>max)throw Error(label+' : réponse invalide.');return rows}
 async function services(){
  const ctx=capture(),max=500,rows=await scoped(ctx,'services',{select:'id,nom,message_si_vide',order:'nom.asc,id.asc',limit:String(max)});
  return rowSet(rows,max,'Services').map(r=>{
   if(!r||!numId(r.id)||typeof r.nom!=='string'||!r.nom.trim()||!nullableText(r.message_si_vide))throw Error('Référentiel de service non conforme.');
   return {id:r.id,nom:r.nom,message_si_vide:r.message_si_vide};
  });
 }
 async function ratingsFor(id){
  const ctx=capture(),r=await getFor(ctx,id),max=100;
  const q=role==='demandeur'?{auteur_id:'eq.'+ctx.account.id}:{prestataire_id:'eq.'+ctx.account.id};
  const rows=await scoped(ctx,'avis',{select:'id,rencontre_id,auteur_id,prestataire_id,note,mots,cree_le',rencontre_id:'eq.'+id,...q,limit:String(max),order:'cree_le.desc,id.desc'});
  return rowSet(rows,max,'Avis').map(a=>{
   if(!a||!numId(a.id)||a.rencontre_id!==id||a.auteur_id!==r.demandeur_id||a.prestataire_id!==r.prestataire_id||!Number.isInteger(a.note)||a.note<1||a.note>5||!(a.mots===null||Array.isArray(a.mots)&&a.mots.every(x=>typeof x==='string'))||!timestamp(a.cree_le))throw Error('Avis de test non conforme à la rencontre.');
   return {id:a.id,rencontre_id:a.rencontre_id,auteur_id:a.auteur_id,prestataire_id:a.prestataire_id,note:a.note,mots:a.mots,cree_le:a.cree_le};
  });
 }
 async function appointmentsFor(id){
  const ctx=capture(),r=await getFor(ctx,id),max=100;
  const rows=await scoped(ctx,'rendez_vous',{select:'id,rencontre_id,demandeur_id,prestataire_id,debut,statut,created_at',rencontre_id:'eq.'+id,[role+'_id']:'eq.'+ctx.account.id,limit:String(max),order:'created_at.desc,id.desc'});
  return rowSet(rows,max,'Rendez-vous').map(a=>{
   if(!a||!validId(a.id)||a.rencontre_id!==id||a.demandeur_id!==r.demandeur_id||a.prestataire_id!==r.prestataire_id||!timestamp(a.debut)||typeof a.statut!=='string'||!timestamp(a.created_at))throw Error('Rendez-vous de test non conforme à la rencontre.');
   return {id:a.id,rencontre_id:a.rencontre_id,demandeur_id:a.demandeur_id,prestataire_id:a.prestataire_id,debut:a.debut,statut:a.statut,created_at:a.created_at};
  });
 }
 async function reportsFor(id){
  const ctx=capture(),r=await getFor(ctx,id),max=100;
  const rows=await scoped(ctx,'signalements',{select:'id,rencontre_id,auteur_id,motif,statut,cree_le,traite_le,signale_id,raison,texte',rencontre_id:'eq.'+id,auteur_id:'eq.'+ctx.account.id,limit:String(max),order:'cree_le.desc,id.desc'});
  const otherId=role==='demandeur'?r.prestataire_id:r.demandeur_id;
  return rowSet(rows,max,'Signalements').map(a=>{
   if(!a||!numId(a.id)||a.rencontre_id!==id||a.auteur_id!==ctx.account.id||!(a.signale_id===null||a.signale_id===otherId)||!nullableText(a.motif)||typeof a.statut!=='string'||!timestamp(a.cree_le)||!(a.traite_le===null||timestamp(a.traite_le))||!nullableText(a.raison)||!nullableText(a.texte))throw Error('Signalement de test non conforme à la rencontre.');
   return {id:a.id,rencontre_id:a.rencontre_id,auteur_id:a.auteur_id,motif:a.motif,statut:a.statut,cree_le:a.cree_le,traite_le:a.traite_le,signale_id:a.signale_id,raison:a.raison,texte:a.texte};
  });
 }
 async function encounters(){const ctx=capture(),me=ctx.account;return scoped(ctx,'rencontres',{select:'id,demandeur_id,prestataire_id,statut,created_at',[role+'_id']:'eq.'+me.id,order:'created_at.desc,id.desc',limit:'50'});}
 async function getFor(ctx,id){requireId(id);const me=ctx.account,r=await scoped(ctx,'rencontres',{select:'id,demandeur_id,prestataire_id,statut,created_at',id:'eq.'+id,[role+'_id']:'eq.'+me.id,limit:'1'});if(!Array.isArray(r)||r.length!==1||r[0][role+'_id']!==me.id||r[0].id!==id)throw Error('Rencontre non accessible.');return r[0]}
 async function getEncounter(id){return getFor(capture(),id);}
 async function createEncounter(providerId){const ctx=capture(),me=ctx.account;if(role!=='demandeur'||!Number.isSafeInteger(Number(providerId))||Number(providerId)<=0||!/^\d+$/.test(String(providerId)))throw Error('Destinataire non autorisé.');const test=await scoped(ctx,'prestataires',{select:'compte_id,disponible',compte_id:'eq.'+Number(providerId),est_test:'eq.true',limit:'1'});if(test.length!==1||test[0].disponible!==true)throw Error('Prestataire de test indisponible.');const prior=await scoped(ctx,'rencontres',{select:'id,statut',demandeur_id:'eq.'+me.id,prestataire_id:'eq.'+Number(providerId),statut:'eq.ouverte',limit:'1'});if(prior.length)throw Error('Une rencontre est déjà ouverte avec ce prestataire.');const r=await scoped(ctx,'rencontres',{select:'id,demandeur_id,prestataire_id,statut'},{method:'POST',body:{demandeur_id:me.id,prestataire_id:Number(providerId)},prefer:'return=representation'});if(r.length!==1)throw Error('Demande non confirmée.');return r[0];}
 async function messagesFor(ctx,id){await getFor(ctx,id);const rows=await scoped(ctx,'messages_vocaux',{select:'id,auteur_id,texte,created_at',rencontre_id:'eq.'+id,order:'created_at.desc,id.desc',limit:'200'});return rows.reverse();}
 async function messages(id){return messagesFor(capture(),id);}
 async function send(id,text){const ctx=capture(),me=ctx.account,r=await getFor(ctx,id);text=typeof text==='string'?text.trim():'';if(r.statut!=='ouverte'||!text||text.length>1000)throw Error('Message non valide ou rencontre fermée.');await scoped(ctx,'messages_vocaux',{}, {method:'POST',body:{rencontre_id:id,auteur_id:me.id,texte:text,chemin_audio:null,duree_s:null},prefer:'return=minimal'});return messagesFor(ctx,id);}
 async function close(id,status){const ctx=capture(),me=ctx.account,r=await getFor(ctx,id);if(!['annulee','terminee'].includes(status)||r.statut!=='ouverte')throw Error('État non autorisé.');const updated=await scoped(ctx,'rencontres',{select:'id,statut',id:'eq.'+id,[role+'_id']:'eq.'+me.id,statut:'eq.ouverte'},{method:'PATCH',body:{statut:status},prefer:'return=representation'});if(updated.length!==1||updated[0].statut!==status)throw Error('Fermeture non confirmée.');return updated[0];}
 return {login,logout,providers,searchProviders,catalogue,myProfile,capabilities,updateDelay,updateAvailability,setDelay,setAvailability,services,ratingsFor,appointmentsFor,reportsFor,encounters,getEncounter,createEncounter,messages,send,close,account:()=>currentSession()?{...currentSession().account}:null};
}
