(function() {
 var OK = /((^|\/)FP007\.mp3|R003|\/bam\/)/i;
 window.KK_SON_OK = function(n) {
  return OK.test(String(n || ""));
 };
 try {
  var P = window.HTMLMediaElement && HTMLMediaElement.prototype, orig = P && P.play;
  if (orig && !orig.__kk) {
   var f = function() {
    var s = this.currentSrc || this.src || "";
    if (this instanceof HTMLVideoElement || this.srcObject || this.__kkok || OK.test(s)) return orig.apply(this, arguments);
    var el = this;
    setTimeout(function() {
     try {
      el.dispatchEvent(new Event("ended"));
     } catch (e) {}
    }, 0);
    return Promise.resolve();
   };
   f.__kk = 1;
   P.play = f;
  }
 } catch (e) {}
})();