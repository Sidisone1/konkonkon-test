export function voiceWav(samples){
 const n=Math.min(samples.length,16000*12);
 const bytes=new ArrayBuffer(44+n*2),d=new DataView(bytes);
 d.setUint32(0,0x52494646);d.setUint32(4,bytes.byteLength-8,true);d.setUint32(8,0x57415645);d.setUint32(12,0x666d7420);
 d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,16000,true);d.setUint32(28,32000,true);
 d.setUint16(32,2,true);d.setUint16(34,16,true);d.setUint32(36,0x64617461);d.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(samples[i],1));d.setInt16(44+2*i,Math.round(x*(x<0?32768:32767)),true);}
 return bytes;
}
export async function astraAvailable(){
 const res=await fetch('./api/voix/astra',{cache:'no-store'});
 if(!res.ok)return false;
 return (await res.json()).configured===true;
}
export async function recognizeAstra(samples,signal){
 if(samples.length<3200)return '';
 const result=await fetch('./api/voix/astra',{method:'POST',signal,headers:{'Content-Type':'audio/wav','X-KonKonKon-Consent':'astra-v1'},body:voiceWav(samples)});
 if(!result.ok){const e=new Error('Astra est indisponible.');e.status=result.status;throw e;}
 return (await result.json()).transcript??'';
}
