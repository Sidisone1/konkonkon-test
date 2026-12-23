import {TEST_API,PUBLIC_KEY} from './config.mjs';
const ranges={demandeur:/^sidi(?:[1-9]|10)$/i,prestataire:/^presta(?:[1-9]|[1-9]\d|[12]\d\d|300)$/i};
const query=o=>new URLSearchParams(o).toString();
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
const requireId=id=>{if(!validId(id))throw Error('Référence de rencontre invalide.');return id;};
const profileFields='compte_id,nom_affiche,metier,quartier,note,disponible,est_test';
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
 const {compte_id,nom_affiche,metier,quartier,note,disponible}=row;
 return {compte_id,nom_affiche,metier,quartier,note,disponible};
}
function matchingProfile(row,filters){
 const combined=normalise([row.nom_affiche,row.metier,row.quartier].filter(x=>x!==null).join(' '));
 return (!filters.query||filters.query.split(' ').every(word=>combined.includes(word)))&&(!filters.metier||normalise(row.metier)===filters.metier)&&(!filters.quartier||normalise(row.quartier).includes(filters.quartier))&&(!Object.hasOwn(filters,'disponible')||row.disponible===filters.disponible);
}

export function createTestClient(role, fetcher=fetch){
 if(typeof role!=='string'||!Object.hasOwn(ranges,role))throw Error('Rôle non autorisé pour la base partagée de test.');
 let session=null,generation=0;
 function currentSession(){if(session&&session.expiresAt<=Date.now()){session=null;generation++;}return session;}
 function capture(){const current=currentSession();if(!current)throw Error('Connexion de test requise.');return {account:current.account,token:current.token,generation};}
 function guard(ctx){const current=currentSession();if(!current||current.token!==ctx.token||ctx.generation!==generation)throw Error('Session modifiée. Reconnectez-vous.');}
 async function call(path,{method='GET',body,token=session?.token,prefer}={}){
  let headers={apikey:PUBLIC_KEY,Accept:'application/json'};if(token)headers.Authorization='Bearer '+token;if(body!==undefined)headers['Content-Type']='application/json';if(prefer)headers.Prefer=prefer;
  let res;try{res=await fetcher(TEST_API+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(20000)});}catch{throw Error('Connexion à la base interrompue. Actualisez avant de réessayer une écriture.');}if(!res.ok){if(res.status===401&&session?.token===token){session=null;generation++;}if(res.status===429)throw Error('Trop de requêtes. Réessayez plus tard.');throw Error('Base de test : opération refusée ou indisponible (HTTP '+res.status+').')};if(res.status===204)return null;try{const text=await res.text();return text.trim()?JSON.parse(text):null;}catch{throw Error('Réponse de la base invalide. Actualisez avant de recommencer.');}
 }
 const db=(table,params,opts)=>call('/rest/v1/'+table+'?'+query(params),opts);
 async function login(pseudo,code){if(currentSession())throw Error('Déconnectez-vous avant de changer de compte.');const attempt=++generation;pseudo=typeof pseudo==='string'?pseudo.trim():'';if(!ranges[role].test(pseudo)||typeof code!=='string'||!code.trim()||code.length>128)throw Error('Utilisez un compte '+role+' de test numéroté.');const email=pseudo.toLowerCase()+'@konkonkon.test';const auth=await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password:'kk-'+code+'-kon'},token:null});if(typeof auth?.access_token!=='string'||auth.user?.email?.toLowerCase()!==email||typeof auth.user?.id!=='string'||attempt!==generation)throw Error('Identité non vérifiée.');const accounts=await db('comptes',{select:'id,nom_utilisateur,role,est_test',auth_id:'eq.'+auth.user.id},{token:auth.access_token});const account=Array.isArray(accounts)&&accounts.length===1?accounts[0]:null;if(!account||account.role!==role||account.est_test!==true||typeof account.nom_utilisateur!=='string'||account.nom_utilisateur.toLowerCase()!==pseudo.toLowerCase()||!Number.isSafeInteger(account.id)||account.id<=0||attempt!==generation)throw Error('Compte de test ou rôle non conforme.');const expiresAt=Number.isFinite(auth.expires_at)?auth.expires_at*1000:Date.now()+Math.min(Number(auth.expires_in)||3600,3600)*1000;if(expiresAt<=Date.now())throw Error('Session expirée.');session={token:auth.access_token,account,expiresAt};return {...account};}
 async function logout(){const token=session?.token;session=null;generation++;if(token)await call('/auth/v1/logout?scope=local',{method:'POST',token});}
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
 async function myProfile(){
  const ctx=capture();if(role!=='prestataire')throw Error('Réservé au prestataire.');
  const rows=await scoped(ctx,'prestataires',{select:profileFields,compte_id:'eq.'+ctx.account.id,est_test:'eq.true',limit:'2'});
  if(!Array.isArray(rows)||rows.length!==1||rows[0]?.compte_id!==ctx.account.id)throw Error('Profil de prestataire de test indisponible.');
  return publicProfile(rows[0]);
 }
 function capabilities(){return Object.freeze({
  search:role==='demandeur',catalogue:role==='demandeur',profileRead:role==='prestataire',
  encounterCreate:role==='demandeur',encountersRead:true,messages:true,close:true,
  availabilityWrite:false,delayWrite:false,acceptance:false,admin:false,payments:false,location:false
 });}
 async function encounters(){const ctx=capture(),me=ctx.account;return scoped(ctx,'rencontres',{select:'id,demandeur_id,prestataire_id,statut,created_at',[role+'_id']:'eq.'+me.id,order:'created_at.desc,id.desc',limit:'50'});}
 async function getFor(ctx,id){requireId(id);const me=ctx.account,r=await scoped(ctx,'rencontres',{select:'id,demandeur_id,prestataire_id,statut,created_at',id:'eq.'+id,[role+'_id']:'eq.'+me.id,limit:'1'});if(!Array.isArray(r)||r.length!==1||r[0][role+'_id']!==me.id||r[0].id!==id)throw Error('Rencontre non accessible.');return r[0]}
 async function getEncounter(id){return getFor(capture(),id);}
 async function createEncounter(providerId){const ctx=capture(),me=ctx.account;if(role!=='demandeur'||!Number.isSafeInteger(Number(providerId))||Number(providerId)<=0||!/^\d+$/.test(String(providerId)))throw Error('Destinataire non autorisé.');const test=await scoped(ctx,'prestataires',{select:'compte_id,disponible',compte_id:'eq.'+Number(providerId),est_test:'eq.true',limit:'1'});if(test.length!==1||test[0].disponible!==true)throw Error('Prestataire de test indisponible.');const prior=await scoped(ctx,'rencontres',{select:'id,statut',demandeur_id:'eq.'+me.id,prestataire_id:'eq.'+Number(providerId),statut:'eq.ouverte',limit:'1'});if(prior.length)throw Error('Une rencontre est déjà ouverte avec ce prestataire.');const r=await scoped(ctx,'rencontres',{select:'id,demandeur_id,prestataire_id,statut'},{method:'POST',body:{demandeur_id:me.id,prestataire_id:Number(providerId)},prefer:'return=representation'});if(r.length!==1)throw Error('Demande non confirmée.');return r[0];}
 async function messagesFor(ctx,id){await getFor(ctx,id);const rows=await scoped(ctx,'messages_vocaux',{select:'id,auteur_id,texte,created_at',rencontre_id:'eq.'+id,order:'created_at.desc,id.desc',limit:'200'});return rows.reverse();}
 async function messages(id){return messagesFor(capture(),id);}
 async function send(id,text){const ctx=capture(),me=ctx.account,r=await getFor(ctx,id);text=typeof text==='string'?text.trim():'';if(r.statut!=='ouverte'||!text||text.length>1000)throw Error('Message non valide ou rencontre fermée.');await scoped(ctx,'messages_vocaux',{}, {method:'POST',body:{rencontre_id:id,auteur_id:me.id,texte:text,chemin_audio:null,duree_s:null},prefer:'return=minimal'});return messagesFor(ctx,id);}
 async function close(id,status){const ctx=capture(),me=ctx.account,r=await getFor(ctx,id);if(!['annulee','terminee'].includes(status)||r.statut!=='ouverte')throw Error('État non autorisé.');const updated=await scoped(ctx,'rencontres',{select:'id,statut',id:'eq.'+id,[role+'_id']:'eq.'+me.id,statut:'eq.ouverte'},{method:'PATCH',body:{statut:status},prefer:'return=representation'});if(updated.length!==1||updated[0].statut!==status)throw Error('Fermeture non confirmée.');return updated[0];}
 return {login,logout,providers,searchProviders,catalogue,myProfile,capabilities,encounters,getEncounter,createEncounter,messages,send,close,account:()=>currentSession()?{...currentSession().account}:null};
}
