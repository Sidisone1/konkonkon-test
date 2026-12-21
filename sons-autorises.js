/* Règle de Sam (21 déc. 2026, 20:48) : dans toutes les applis, seulement trois sons :
   le radar (R003), la trouvaille d'un prestataire (FP007) et la notification (FP007).
   Tout autre son est coupé ici, quelle que soit la page qui essaie de le jouer.
   Les voix (phrases bambara enregistrées) ne sont pas des sons et restent permises. */
(function(){
 var OK=/((^|\/)FP007\.mp3|R003|\/bam\/)/i;/* les coups de porte FP007-coup-1/2/3 restent muets */
 window.KK_SON_OK=function(n){return OK.test(String(n||''))};
 try{
  var P=window.HTMLMediaElement&&HTMLMediaElement.prototype,orig=P&&P.play;
  if(orig&&!orig.__kk){
   var f=function(){var s=this.currentSrc||this.src||'';
    if(this instanceof HTMLVideoElement||this.srcObject||this.__kkok||OK.test(s))return orig.apply(this,arguments);
    var el=this;setTimeout(function(){try{el.dispatchEvent(new Event('ended'))}catch(e){}},0);return Promise.resolve()};
   f.__kk=1;P.play=f;
  }
 }catch(e){}
})();
