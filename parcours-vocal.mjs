export function preferences(previous, legacy=false){
 return {mode:previous?.mode==='vocal'?'vocal':previous?.mode==='ecrit'?'ecrit':legacy?'vocal':'ecrit',lang:['fr','en','bm'].includes(previous?.lang)?previous.lang:!previous&&legacy?'bm':'fr'};
}
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function command(phrase,scope){
 const text=norm(phrase).replaceAll('ɔ','o');
 if(scope==='result') {
  const n={
    '1':1,'premier':1,'le premier':1,'premiere':1,'la premiere':1,'folo':1,
    '2':2,'deuxieme':2,'le deuxieme':2,'la deuxieme':2,'filanan':2,
    '3':3,'troisieme':3,'le troisieme':3,'la troisieme':3,'sabanan':3,
    '4':4,'quatrieme':4,'le quatrieme':4,'naaninan':4,
    '5':5,'cinquieme':5,'le cinquieme':5,'duurunan':5
  }[text];
  return Number.isInteger(n)?n-1:null;
 }
 return null;
}
// No uploaded or stored coordinates: only labels for the locally shared test meeting.
export const meetingPoints=['marché','mairie','atelier'];
export function serviceStep(service,action,role,value){
 const old=service??{status:'a_convenir',points:{}};
 if(!['demandeur','prestataire'].includes(role)||old.status==='cloturee')throw Error('Action indisponible.');
 if(action==='point'&&meetingPoints.includes(value))return {...old,points:{...old.points,[role]:value}};
 if(action==='retirer'){const next={...old.points};delete next[role];return {...old,points:next}}
 if(action==='proposer'&&role==='demandeur'&&old.status==='a_convenir')return {...old,status:'proposee'};
 if(action==='accepter'&&role==='prestataire'&&old.status==='proposee')return {...old,status:'en_cours'};
 if(action==='terminer'&&role==='prestataire'&&old.status==='en_cours')return {...old,status:'a_confirmer'};
 if(action==='cloturer'&&role==='demandeur'&&old.status==='a_confirmer')return {...old,status:'cloturee'};
 throw Error('Action indisponible à cette étape.');
}
// After speaking, wait for a short natural pause. Never stop before speech or listen indefinitely.
export function endpoint({threshold=.018,silence=1000,minimum=260,limit=12500}={}){
 let first=-1,last=-1;
 return (ms,rms)=>{
  if(rms>=threshold){if(first<0)first=ms;last=ms;}
  return ms>=limit||first>=0&&last-first>=minimum&&ms-last>=silence;
 };
}

// Hold activates on release (browser permission requires a user gesture).
export function bindMicroGesture(button,activate,{holdMs=550,now=()=>performance.now()}={}){
 let pressed=null,skip=false,expires=0;
 const cancel=()=>{pressed=null};
 button.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false||e.button!==0)return;
  skip=false;pressed={id:e.pointerId,x:e.clientX,y:e.clientY,at:now()};
 });
 button.addEventListener('pointermove',e=>{if(pressed?.id===e.pointerId&&Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>12){cancel();skip=true;expires=now()+800;}});
 button.addEventListener('pointerup',e=>{
  if(pressed?.id!==e.pointerId)return;
  const held=now()-pressed.at>=holdMs;cancel();
  if(held){skip=true;expires=now()+800;activate('hold');}
 });
 for(const type of ['pointercancel','pointerleave'])button.addEventListener(type,cancel);
 button.addEventListener('contextmenu',e=>e.preventDefault());
 button.addEventListener('click',e=>{if(e.detail&&skip&&now()<expires){skip=false;return;}activate(e.detail?'click':'keyboard');});
}

// Reopen only after the spoken prompt, and only while the initiating turn is valid.
export async function resumeAfterEmpty({valid,announce,listen}){
 if(!valid())return false;
 await announce();
 if(!valid())return false;
 listen();
 return true;
}

// A tap never starts capture. Space/Enter can be held as an accessible alternative.
export function bindPushToTalk(button,{start,finish,cancel,hint,prime=()=>{},holdMs=260,timers=globalThis}){
 let press=null;
 const begin=(type,id)=>{
  if(press)return;
  prime();
  const current={type,id,held:false};
  press=current;
  current.timer=timers.setTimeout(()=>{if(press===current){current.held=true;start();}},holdMs);
 };
 const end=(aborted=false)=>{
  if(!press)return;
  const current=press;press=null;timers.clearTimeout(current.timer);
  if(current.held){if(aborted)cancel();else finish();}
  else if(!aborted)hint();
 };
 button.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.isPrimary===false||press)return;
  try{button.setPointerCapture(e.pointerId)}catch{}
  begin('pointer',e.pointerId);
 });
 button.addEventListener('pointerup',e=>{if(press?.type==='pointer'&&press.id===e.pointerId)end();});
 for(const event of ['pointercancel','lostpointercapture'])button.addEventListener(event,e=>{if(press?.type==='pointer'&&press.id===e.pointerId)end(true);});
 const key=e=>e.key===' '||e.key==='Enter';
 button.addEventListener('keydown',e=>{if(key(e)){e.preventDefault();if(!e.repeat)begin('keyboard',e.key);}});
 button.addEventListener('keyup',e=>{if(key(e)){e.preventDefault();if(press?.type==='keyboard'&&press.id===e.key)end();}});
 button.addEventListener('blur',()=>{if(press?.type==='keyboard')end(true);});
 button.addEventListener('contextmenu',e=>e.preventDefault());
 button.addEventListener('click',e=>{e.preventDefault();if(e.detail===0&&!press)hint();});
 return ()=>end(true);
}
