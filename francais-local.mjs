let worker,pending;
export function hasSpeechEnergy(samples,rate=16000){
  // Ignore the first 140 ms containing the ready cue and require sustained energy.
  const frame=Math.round(.025*rate), start=Math.round(.14*rate);let active=0;
  for(let i=start;i+frame<=samples.length;i+=frame){
    let sum=0;
    for(let j=i;j<i+frame;j++)sum+=samples[j]*samples[j];
    if(Math.sqrt(sum/frame)>.004&&++active>=7)return true;
  }
  return false;
}
export async function voicePcm(clip){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!Audio)throw Error('Décodage du vocal indisponible.');
 const context=new Audio();let decoded;
 try{decoded=await context.decodeAudioData(await clip.arrayBuffer());}finally{await context.close().catch(()=>{});}
 const rate=16000,length=Math.min(20*rate,Math.floor(decoded.length*rate/decoded.sampleRate));
 if(!length)return new Float32Array(0);
 const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;
 if(Offline){
  const render=new Offline(1,length,rate),source=render.createBufferSource();
  source.buffer=decoded;source.connect(render.destination);source.start();
  return (await render.startRendering()).getChannelData(0).slice();
 }
 const channel=decoded.getChannelData(0),out=new Float32Array(length);
 for(let n=0;n<length;n++)out[n]=channel[Math.min(channel.length-1,Math.floor(n*decoded.sampleRate/rate))];
 return out;
}
function dispose(){worker?.terminate();worker=null;}
export async function recognizeWhisper(clip,{language='fr',onPhase=()=>{}}={}){
 return recognizeWhisperPcm(await voicePcm(clip),{language,onPhase});
}
export async function recognizeWhisperPcm(samples,{language='fr',onPhase=()=>{}}={}){
 if(!hasSpeechEnergy(samples))return '';
 if(pending)throw Error('Analyse locale déjà en cours.');
 return await new Promise((resolve,reject)=>{
  const settle=(fn,value)=>{if(!pending)return;clearTimeout(pending.timer);pending=null;fn(value);};
  const fail=error=>{settle(reject,error);dispose();};
  try{
   worker??=new Worker(new URL('./francais-worker.mjs',import.meta.url),{type:'module'});
   pending={timer:setTimeout(()=>fail(Error('Chargement du modèle trop long. Réessaie avec une connexion stable.')),120000)};
   worker.onmessage=({data})=>{
    if(data.phase){onPhase(data);return;}
    if(data.error)fail(Error(data.error));else settle(resolve,data.text??'');
   };
   worker.onerror=()=>fail(Error('Le moteur de dictée locale ne démarre pas.'));
   const input=samples.slice();worker.postMessage({pcm:input.buffer,language},[input.buffer]);
  }catch(error){if(pending)fail(error);else{dispose();reject(error);}}
 });
}
