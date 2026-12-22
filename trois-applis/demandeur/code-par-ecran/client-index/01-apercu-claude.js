(function() {
 var D = null;
 function boot() {
  if (!window.claude || !window.claude.use) return false;
  window.claude.use("dictation").then(function(d) {
   if (!d) return;
   D = d;
   d.onPartial(function(x) {
    cur && cur._partial(x.text);
   });
   d.onFinal(function(x) {
    cur && cur._final(x.text);
   });
   d.onState(function(x) {
    cur && cur._state(x.state);
   });
  }).catch(function() {});
  return true;
 }
 if (!boot()) addEventListener("DOMContentLoaded", boot);
 var cur = null;
 function res(t, f) {
  var a = {
   0: {
    transcript: t,
    confidence: .9
   },
   length: 1,
   isFinal: f,
   item: function(i) {
    return this[i];
   }
  };
  return a;
 }
 function R() {
  this.lang = "fr-FR";
  this.interimResults = false;
  this.continuous = false;
  this.maxAlternatives = 1;
  this._l = {};
  this._f = [];
  [ "onresult", "onend", "onerror", "onstart", "onspeechend", "onaudiostart", "onspeechstart", "onsoundstart", "onnomatch", "onaudioend", "onsoundend" ].forEach(function(k) {
   this[k] = null;
  }, this);
 }
 R.prototype.addEventListener = function(t, f) {
  (this._l[t] = this._l[t] || []).push(f);
 };
 R.prototype.removeEventListener = function(t, f) {
  this._l[t] = (this._l[t] || []).filter(function(g) {
   return g !== f;
  });
 };
 R.prototype._emit = function(t, e) {
  e = e || {};
  e.type = t;
  try {
   this["on" + t] && this["on" + t](e);
  } catch (x) {
   console.error(x);
  }
  (this._l[t] || []).slice().forEach(function(f) {
   try {
    f(e);
   } catch (x) {
    console.error(x);
   }
  });
 };
 R.prototype._send = function(list, idx) {
  var r = list.slice();
  r.item = function(i) {
   return this[i];
  };
  this._emit("result", {
   resultIndex: idx,
   results: r
  });
 };
 R.prototype._partial = function(t) {
  if (!this.interimResults || !t) return;
  this._send(this._f.map(function(x) {
   return res(x, true);
  }).concat([ res(t, false) ]), this._f.length);
 };
 R.prototype._final = function(t) {
  if (!t) return;
  this._f.push(t);
  this._send(this._f.map(function(x) {
   return res(x, true);
  }), this._f.length - 1);
  if (!this.continuous) this.stop();
 };
 R.prototype._state = function(s) {
  if (s === "listening" && !this._go) {
   this._go = 1;
   this._emit("start");
   this._emit("audiostart");
   this._emit("speechstart");
  }
  if (s === "idle" && this._go) this._end();
 };
 R.prototype._end = function() {
  if (this._done) return;
  this._done = 1;
  if (cur === this) cur = null;
  this._emit("speechend");
  this._emit("audioend");
  this._emit("end");
 };
 R.prototype.start = function() {
  var self = this;
  if (!D) {
   setTimeout(function() {
    self._emit("error", {
     error: "not-allowed",
     message: "Dictée indisponible ici"
    });
    self._end();
   }, 0);
   return;
  }
  if (cur && cur !== this) cur._end();
  cur = this;
  D.start().catch(function(e) {
   var c = e && (e.code || e.message) || "";
   self._emit("error", {
    error: c === "not_granted" ? "not-allowed" : "aborted",
    message: String(c)
   });
   self._end();
  });
 };
 R.prototype.stop = function() {
  var self = this;
  if (cur !== this) {
   this._end();
   return;
  }
  D.stop().catch(function() {}).then(function() {
   self._end();
  });
 };
 R.prototype.abort = R.prototype.stop;
 window.SpeechRecognition = R;
 window.webkitSpeechRecognition = R;
 var md = navigator.mediaDevices;
 if (md) {
  var orig = md.getUserMedia && md.getUserMedia.bind(md);
  md.getUserMedia = function(c) {
   if (!D) return orig ? orig(c) : Promise.reject(new DOMException("Micro indisponible", "NotAllowedError"));
   try {
    var A = window.AudioContext || window.webkitAudioContext;
    var ac = new A;
    var s = ac.createMediaStreamDestination().stream;
    s.__muet = true;
    return Promise.resolve(s);
   } catch (e) {
    return Promise.reject(e);
   }
  };
 }
 if (window.MediaRecorder) {
  var MR = window.MediaRecorder;
  var W = function(s, o) {
   if (s && s.__muet) throw new DOMException("Enregistrement vocal indisponible dans cet aperçu", "NotSupportedError");
   return new MR(s, o);
  };
  W.isTypeSupported = MR.isTypeSupported ? MR.isTypeSupported.bind(MR) : function() {
   return false;
  };
  W.prototype = MR.prototype;
  window.MediaRecorder = W;
 }
 if (navigator.permissions && navigator.permissions.query) {
  var q = navigator.permissions.query.bind(navigator.permissions);
  navigator.permissions.query = function(d) {
   if (d && d.name === "microphone" && D) return Promise.resolve({
    state: "prompt",
    onchange: null,
    addEventListener: function() {},
    removeEventListener: function() {}
   });
   return q(d);
  };
 }
})();