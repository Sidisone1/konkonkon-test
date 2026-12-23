import {sanitizeEncounters,sanitizeMessages,sanitizeProfile,isOpen,screenNames} from './model.mjs';
const initial=()=>({account:null,profile:null,profileError:null,profileWriteNeedsRefresh:false,capabilities:{delayWrite:false,availabilityWrite:false},encounters:[],selected:null,messages:[],messageError:null,screen:'login',origin:'requests',filter:'all',draft:'',busy:false,status:'',statusTone:'',lastList:null,lastProfile:null,lastMessages:null,writeNeedsRefresh:false});
export function createController(client,onChange=()=>{},now=()=>Date.now()){
 let state=initial(),generation=0;
 const emit=()=>onChange(snapshot());
 const snapshot=()=>structuredClone(state);
 const active=epoch=>epoch===generation;
 function note(message,tone=''){state.status=message;state.statusTone=tone}
 function wipe(message='',tone=''){state=initial();note(message,tone);emit();}
 function checkSession(){const current=client.account();if(state.account&&(!current||current.id!==state.account.id||current.role!=='prestataire'||current.est_test!==true)){generation++;wipe('Session expirée. Reconnecte-toi.','error');return false;}return Boolean(state.account);}
 function assignAccount(account){if(!account||account.role!=='prestataire'||account.est_test!==true||!Number.isSafeInteger(account.id)||account.id<=0)throw Error('Compte prestataire de test non confirmé.');state.account={id:account.id,nom_utilisateur:account.nom_utilisateur,role:account.role,est_test:true};const capabilities=typeof client.capabilities==='function'?client.capabilities():{};state.capabilities={delayWrite:capabilities?.delayWrite===true,availabilityWrite:capabilities?.availabilityWrite===true};}
 function owned(row){return state.encounters.find(item=>item.id===row);}
 function validDetail(row,epoch){if(!active(epoch))return null;const cleaned=sanitizeEncounters([row],state.account.id);if(cleaned.length!==1||cleaned[0].id!==state.selected?.id)throw Error('Demande reçue non confirmée.');return cleaned[0];}
 async function run(label,work,{auth=true,write=false,profileWrite=false}={}){
  if(state.busy||(auth&&!checkSession()))return false;
  const epoch=++generation;state.busy=true;note(label);emit();
  try{const result=await work(epoch);if(!active(epoch))return false;if(auth&&!checkSession())return false;return result!==false;}
  catch(err){if(active(epoch)){if(auth&&!checkSession())return false;if(profileWrite){state.profileWriteNeedsRefresh=true;state.profile=null;state.lastProfile=null;state.profileError='Réglage non confirmé. Actualise le profil avant tout nouvel essai.';}if(write){state.writeNeedsRefresh=true;state.lastMessages=null;state.messageError='Dernier état avant une écriture non confirmée. Actualise avant tout nouvel envoi ou clôture.';}note((write||profileWrite)?'Opération non confirmée. Actualise l’état avant de recommencer. '+(err?.message??''):(err?.message??'Connexion à la base interrompue.'),'error');}return false;}
  finally{if(active(epoch)){state.busy=false;emit();}}
 }
 async function fetchList(epoch){
  try{const rows=await client.encounters();if(!active(epoch))return false;
   state.encounters=sanitizeEncounters(rows,state.account.id);state.lastList=now();return true;
  }catch(err){if(!active(epoch))return false;note('Demandes non actualisées. '+(err?.message??''),'error');return false;}
 }
 async function fetchProfile(epoch){
  if(typeof client.myProfile!=='function'){state.profileError='Lecture du profil non intégrée au bac.';return false;}
  try{const row=await client.myProfile();if(!active(epoch))return false;state.profile=sanitizeProfile(row,state.account.id);state.profileError=null;state.profileWriteNeedsRefresh=false;state.lastProfile=now();return true;}
  catch(err){if(!active(epoch))return false;state.profile=null;state.lastProfile=null;state.profileError='Profil non actualisé : '+(err?.message??'connexion indisponible');return false;}
 }
 async function fetchDetail(epoch){
  if(!state.selected)return false;const id=state.selected.id;
  try{const row=await client.getEncounter(id);if(!active(epoch))return false;
   const confirmed=validDetail(row,epoch);state.selected=confirmed;
   state.encounters=state.encounters.map(item=>item.id===id?confirmed:item);
  }catch(err){if(!active(epoch))return false;state.selected=null;state.messages=[];state.lastMessages=null;state.screen=state.origin;note('Demande non vérifiable dans la base. '+(err?.message??''),'error');return false;}
  try{const messages=await client.messages(id);if(!active(epoch))return false;state.messages=sanitizeMessages(messages);state.lastMessages=now();state.messageError=null;state.writeNeedsRefresh=false;note('Demande et messages actualisés.','success');return true;}
  catch(err){if(!active(epoch))return false;state.messageError='Messages non actualisés : '+(err?.message??'connexion indisponible');note(state.messageError,'error');return false;}
 }
 async function refreshScreen(epoch,screen){
  if(screen==='detail')return fetchDetail(epoch);
  if(screen==='profile'){const ok=await fetchProfile(epoch);if(active(epoch))note(ok?'Profil actualisé.':state.profileError,ok?'success':'error');return ok;}
  if(screen==='home'){const [listOk,profileOk]=await Promise.all([fetchList(epoch),fetchProfile(epoch)]);if(!active(epoch))return false;
   if(listOk&&profileOk)note('Accueil actualisé.','success');else if(listOk)note('Demandes actualisées. '+state.profileError,'error');return listOk&&profileOk;}
  const ok=await fetchList(epoch);if(active(epoch)&&ok)note('Demandes actualisées.','success');return ok;
 }
 async function login(pseudo,code){
  if(state.account)return false;
  return run('Connexion au compte de test…',async epoch=>{
   const account=await client.login(pseudo,code);if(!active(epoch))return false;
   assignAccount(account);state.screen='home';state.encounters=[];state.profile=null;state.selected=null;state.messages=[];state.draft='';emit();
   await refreshScreen(epoch,'home');return true;
  },{auth:false});
 }
 async function logout(){
  generation++;wipe('Session fermée localement.');const epoch=generation;
  try{await client.logout();if(active(epoch))note('Session fermée.','success');}
  catch{if(active(epoch))note('Session fermée localement. Confirmation du serveur indisponible.','error');}
  finally{if(active(epoch))emit();}
 }
 async function navigate(screen){
  if(!screenNames.includes(screen)||screen==='login'||screen==='detail'||!state.account||state.busy)return false;
  return run('Vérification dans la base…',async epoch=>{
   state.screen=screen;state.selected=null;state.messages=[];state.messageError=null;state.lastMessages=null;state.writeNeedsRefresh=false;state.draft='';emit();
   return refreshScreen(epoch,screen);
  });
 }
 async function refresh(){return run('Actualisation…',epoch=>refreshScreen(epoch,state.screen));}
 function filter(value){if(!['all','ouverte','terminee','annulee'].includes(value))return;state.filter=value;emit();}
 async function openEncounter(id){
  if(state.busy||typeof id!=='string'||!owned(id))return false;
  return run('Ouverture de la demande…',async epoch=>{
   const origin=state.screen==='messages'?'messages':state.screen==='notifications'?'notifications':'requests';
   state.origin=origin;state.writeNeedsRefresh=false;state.screen='detail';state.selected=owned(id);state.messages=[];state.messageError=null;state.lastMessages=null;state.writeNeedsRefresh=false;state.draft='';emit();
   return fetchDetail(epoch);
  });
 }
 async function back(){return navigate(state.origin||'requests');}
 function setDraft(text){state.draft=typeof text==='string'?text.slice(0,1000):'';}
 async function send(text){
  if(!state.selected||!isOpen(state.selected)||state.busy||!state.lastMessages||state.messageError||state.writeNeedsRefresh)return false;
  const safe=typeof text==='string'?text.trim():'';
  if(!safe||safe.length>1000){note('Écris un message de 1 à 1 000 caractères.','error');emit();return false;}
  const id=state.selected.id;setDraft(text);
  return run('Envoi du message de test…',async epoch=>{
   const messages=await client.send(id,safe);if(!active(epoch))return false;
   if(state.selected?.id!==id)return false;
   state.messages=sanitizeMessages(messages);state.lastMessages=now();state.messageError=null;state.draft='';note('Message envoyé et liste vérifiée.','success');return true;
  },{write:true});
 }
 async function close(target){
  if(!state.selected||!isOpen(state.selected)||state.busy||state.writeNeedsRefresh||!['annulee','terminee'].includes(target))return false;
  const id=state.selected.id;
  return run('Clôture de la demande de test…',async epoch=>{
   const result=await client.close(id,target);if(!active(epoch))return false;
   if(result?.id!==id||result?.statut!==target)throw Error('État de clôture non confirmé.');
   state.selected={...state.selected,statut:result.statut};state.encounters=state.encounters.map(row=>row.id===id?{...row,statut:result.statut}:row);
   state.draft='';note(target==='annulee'?'Demande annulée : état enregistré.':'Demande terminée : état enregistré.','success');return true;
  },{write:true});
 }

 function canWriteProfile(key){
  return Boolean(state.account&&state.profile&&state.lastProfile&&!state.busy&&!state.profileError&&!state.profileWriteNeedsRefresh&&state.capabilities[key]===true);
 }
 async function updateDelay(value){
  if(!canWriteProfile('delayWrite')||!Number.isInteger(value)||value<1||value>60||state.profile.delai_min===value||typeof client.updateDelay!=='function')return false;
  return run('Enregistrement du délai de test…',async epoch=>{
   const row=await client.updateDelay(value);if(!active(epoch))return false;
   const profile=sanitizeProfile(row,state.account.id);if(profile.delai_min!==value)throw Error('Délai non confirmé par la relecture serveur.');
   state.profile=profile;state.lastProfile=now();state.profileError=null;state.profileWriteNeedsRefresh=false;note('Délai enregistré : '+value+' min.','success');return true;
  },{profileWrite:true});
 }
 async function updateAvailability(value){
  if(!canWriteProfile('availabilityWrite')||typeof value!=='boolean'||state.profile.disponible===null||state.profile.disponible===value||typeof client.updateAvailability!=='function')return false;
  return run('Enregistrement de la disponibilité de test…',async epoch=>{
   const row=await client.updateAvailability(value);if(!active(epoch))return false;
   const profile=sanitizeProfile(row,state.account.id);if(profile.disponible!==value)throw Error('Disponibilité non confirmée par la relecture serveur.');
   state.profile=profile;state.lastProfile=now();state.profileError=null;state.profileWriteNeedsRefresh=false;note(value?'Statut disponible enregistré.':'Statut indisponible enregistré.','success');return true;
  },{profileWrite:true});
 }
 function init(){emit();}
 return {snapshot,init,checkSession,login,logout,navigate,refresh,filter,openEncounter,back,setDraft,send,close,updateDelay,updateAvailability};
}
