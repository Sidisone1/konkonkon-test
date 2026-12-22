import { demoMovement, gpsSubscription } from "./geometrie-radar.mjs";

import { serviceStep, meetingPoints } from "./parcours-vocal.mjs";

import { capture, readClips, saveClip } from "./vocaux.mjs";

export function transition(previous, action, actor, profile) {
 const same = previous?.requester === actor?.id;
 if (action === "invite" && actor?.role === "demandeur" && profile?.id && (!previous || same && previous.status === "refusee")) return {
  requester: actor.id,
  requesterName: actor.name,
  provider: profile.id,
  providerName: profile.name,
  status: "en_attente",
  messages: [],
  invitedAt: Date.now()
 };
 if (previous?.status === "en_attente" && actor?.role === "prestataire" && actor.id === previous.requester && actor.fixture === previous.provider && [ "accept", "refuse" ].includes(action)) return {
  ...previous,
  status: action === "accept" ? "acceptee" : "refusee"
 };
 throw Error("Cette action n’est pas disponible.");
}

export function canChat(e, actor) {
 return e?.status === "acceptee" && (actor?.role === "demandeur" && e.requester === actor.id || actor?.role === "prestataire" && e.requester === actor.id && e.provider === actor.fixture);
}

const el = (tag, text, cls) => {
 const n = document.createElement(tag);
 if (text) n.textContent = text;
 if (cls) n.className = cls;
 return n;
};

const button = (text, fn, cls) => {
 const b = el("button", text, cls);
 b.type = "button";
 b.onclick = fn;
 return b;
};

const iconAction = (label, fn, icon, photo, cls = "") => {
 const b = button("", fn, ("kk-icon-action " + cls).trim());
 b.append(photo(icon), el("span", label));
 return b;
};

export function createExchange({getAccount: getAccount, show: show, photo: photo, back: back, setCleanup: setCleanup, speak: speak, isSimple: isSimple, L: L = fr => fr, onInvite: onInvite = () => {}, voiceShortcuts: voiceShortcuts, openMeetingMap: openMeetingMap}) {
 const key = "kk-v3-invitations-v1";
 const heard = new Set;
 const read = () => {
  try {
   return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
   return {};
  }
 };
 const write = (id, e) => {
  const all = read();
  all[id] = e;
  localStorage.setItem(key, JSON.stringify(all));
 };
 const me = fixture => ({
  id: getAccount()?.id,
  name: getAccount()?.pseudo,
  role: getAccount()?.active,
  fixture: fixture
 });
 const css = el("link");
 css.rel = "stylesheet";
 css.href = "./echange-invitation.css?v=159";
 document.head.append(css);
 function open(p) {
  const actor = me(), id = actor.id + ":" + p.id;
  const e = read()[id];
  if (canChat(e, actor)) return thread(id);
  const pending = e?.status === "en_attente", refused = e?.status === "refusee";
  const m = show(L("Invitation à échanger", "Ɲinini ci", "Contact invitation"));
  m.classList.add("kk-invite-flow");
  const lead = el("div", null, "kk-invite-person"), identity = el("div", null, "kk-invite-identity");
  identity.append(el("strong", p.name), el("span", L("Profil fictif", "Kɔrɔbɔli", "Demo profile")));
  lead.append(photo(p.portrait || "menu-profil.svg"), identity);
  const feedback = el("div", null, "kk-invite-feedback");
  feedback.dataset.state = pending ? "pending" : refused ? "declined" : "ready";
  const state = el("strong", pending ? L("En attente de réponse", "Jaabi makɔnɔ", "Awaiting response") : refused ? L("Invitation refusée", "A banna", "Invitation declined") : L("Prêt à envoyer", "Ɲinini labɛnna", "Ready to send"));
  const body = el("p", pending ? L("Le prestataire doit accepter avant que la messagerie s’ouvre.", "Baarakɛla ka sɔn fɔlɔ.", "Messaging opens only after the provider accepts.") : refused ? L("Le prestataire a refusé cette invitation de test.", "Ɲinini kɔrɔbɔli banna.", "The provider declined this test invitation.") : L("Le prestataire doit accepter avant tout message ou appel.", "Baarakɛla ka sɔn sani aw ka kuma.", "The provider must accept before any message or call."));
  const status = el("p", null, "kk-invite-error");
  status.setAttribute("role", "status");
  feedback.append(photo(pending ? "menu-rendezvous.svg" : refused ? "menu-fermer.svg" : "menu-invitation.svg"), state, body);
  m.append(lead, feedback, status);
  if (pending) m.append(el("p", L("Pour tester la réponse, bascule vers l’espace Prestataire.", "Ka jaabi kɔrɔbɔ, taa baarakɛla ka yɔrɔ la.", "To test a reply, switch to the Provider space."), "kk-invite-hint"));
  const actions = el("div", null, "kk-invite-actions");
  const mainAction = pending ? iconAction(L("Actualiser", "Kura don", "Refresh"), () => open(p), "menu-historique.svg", photo, "primary") : iconAction(refused ? L("Renvoyer une invitation de test", "Ɲinini kɔrɔbɔli ci tuguni", "Send another test invitation") : L("Envoyer une invitation de test", "Kɔrɔbɔli ɲinini ci", "Send a test invitation"), () => {
   try {
    write(id, transition(read()[id], "invite", me(), p));
    open(p);
   } catch (err) {
    status.textContent = err.message;
   }
  }, "menu-invitation.svg", photo, "primary");
  const more = el("div", null, "kk-invite-secondary");
  more.append(iconAction(L("Retour au radar", "Kɔsegin radar kan", "Back to radar"), back, "menu-deconnexion.svg", photo));
  if (isSimple?.()) {
   const cue = pending ? "sentGuide" : "inviteGuide";
   more.append(iconAction(L("Écouter cette étape", "Lamɛn", "Listen to this step"), () => speak(cue), "menu-ecouter.svg", photo));
   void speak(cue);
  }
  actions.append(mainAction, more);
  m.append(actions);
  const refresh = ev => {
   if (ev.key === key) open(p);
  };
  addEventListener("storage", refresh);
  setCleanup(() => removeEventListener("storage", refresh));
 }
 function inbox(m) {
  const section = el("section", null, "kk-inbox");
  section.append(el("h2", L("Invitations reçues", "Ɲinini minnu nana")), el("p", "Recette : tu joues le rôle du profil fictif destinataire pour tester sa réponse."));
  for (const [id, e] of Object.entries(read())) {
   if (e.requester !== getAccount()?.id || getAccount()?.active !== "prestataire") continue;
   const card = el("div", null, "kk-invitation");
   const status = el("p", "De " + e.requesterName + " · Pour " + e.providerName + " · " + (e.status === "acceptee" ? "Acceptée" : e.status === "refusee" ? "Refusée" : "En attente"));
   card.append(status);
   const actor = () => me(e.provider);
   if (e.status === "en_attente") for (const [label, action] of [ [ L("Accepter", "Sɔn"), "accept" ], [ L("Refuser", "Ban"), "refuse" ] ]) card.append(button(label, () => {
    try {
     write(id, transition(read()[id], action, actor()));
     back();
    } catch (err) {
     status.textContent = err.message;
    }
   }));
   if (e.status === "acceptee") card.append(button(L("Ouvrir la conversation", "Kuma daminɛ"), () => thread(id, e.provider)));
   section.append(card);
  }
  if (section.children.length === 2) section.append(el("p", "Aucune invitation de test."));
  m.append(section);
 }
 function thread(id, fixture) {
  const e = read()[id], actor = me(fixture);
  if (!canChat(e, actor)) return back();
  const label = fixture ? e.requesterName : e.providerName;
  const m = show(label);
  m.classList.add("kk-chat");
  const heading = el("div", null, "kk-chat-head"), identity = el("div", null, "kk-chat-identity");
  const goBack = button("", back, "kk-chat-back");
  goBack.setAttribute("aria-label", L("Retour", "Kɔsegin", "Back"));
  goBack.append(photo("menu-deconnexion.svg"));
  identity.append(el("span", L("Conversation", "Ɲɔgɔn fɛ kuma", "Conversation"), "kk-chat-kicker"), m.firstElementChild);
  heading.append(goBack, photo("menu-profil.svg"), identity);
  const status = el("p", null, "kk-chat-status");
  status.setAttribute("role", "status");
  const notice = el("p", L("Démo locale · Aucun message ni appel réel", "Kɔrɔbɔli · Kuma ni weleli tɛ ci", "Local demo · No live messages or calls"), "kk-chat-notice");
  const call = button("", () => {
   const now = read()[id];
   if (canChat(now, me(fixture))) {
    const who = fixture ? "prestataire" : "demandeur";
    write(id, {
     ...now,
     calls: [ ...now.calls ?? [], {
      at: Date.now(),
      who: who
     } ].slice(-30)
    });
    status.textContent = "Appel de test simulé. Aucun appel réel effectué.";
   }
  }, "kk-call");
  call.setAttribute("aria-label", L("Simuler un appel", "Weleli kɔrɔbɔ"));
  call.title = "Appel de test";
  call.append(photo("menu-telephone.svg"));
  heading.append(call);
  m.append(heading, notice);
  const history = el("div", null, "kk-chat-history"), form = el("form", null, "kk-composer"), input = el("textarea"), send = el("button", "Envoyer", "primary");
  history.setAttribute("role", "log");
  history.setAttribute("aria-label", L("Historique de la conversation", "Kumaw kɔrɔw", "Conversation history"));
  history.tabIndex = 0;
  input.placeholder = L("Écrire un message…", "Kuma sɛbɛn…", "Write a message…");
  input.rows = 1;
  input.maxLength = 500;
  input.setAttribute("aria-label", "Message écrit");
  send.type = "submit";
  send.replaceChildren(photo("menu-invitation.svg"));
  send.setAttribute("aria-label", L("Envoyer le message", "Kuma ci", "Send message"));
  send.title = send.getAttribute("aria-label");
  const clips = el("div", null, "kk-draft"), wave = el("div", null, "kk-wave");
  wave.hidden = true;
  wave.setAttribute("aria-hidden", "true");
  const bars = Array.from({
   length: 24
  }, () => el("i"));
  wave.append(...bars);
  let active = true, rec, ctx, raf, request = false, blob, sample = false, urls = [], posting = false, stopGps = null, liveFix = null, gpsNote = "", demoTimer = null, drawMeeting = () => {};
  const guard = () => canChat(read()[id], me(fixture));
  const stopWave = () => {
   cancelAnimationFrame(raf);
   ctx?.close().catch(() => {});
   ctx = null;
   wave.hidden = true;
  };
  const startWave = stream => {
   try {
    const C = window.AudioContext || window.webkitAudioContext;
    ctx = new C;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    void ctx.resume();
    const values = new Float32Array(1024);
    wave.hidden = false;
    let last = 0;
    const tick = now => {
     if (now - last > 55) {
      last = now;
      analyser.getFloatTimeDomainData(values);
      const rms = Math.sqrt(values.reduce((s, v) => s + v * v, 0) / values.length);
      for (let i = 0; i < bars.length - 1; i++) bars[i].style.height = bars[i + 1].style.height;
      bars.at(-1).style.height = Math.min(38, 3 + rms * 138) + "px";
     }
     raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
   } catch {
    stopWave();
   }
  };
  const endGps = () => {
   stopGps?.();
   stopGps = null;
   liveFix = null;
  };
  const endMovement = () => {
   if (demoTimer !== null) {
    clearInterval(demoTimer);
    demoTimer = null;
   }
  };
  const suspendLocation = () => {
   if (document.hidden) {
    endGps();
    endMovement();
    drawMeeting();
   }
  };
  const life = () => {
   active = false;
   rec?.cancel();
   stopWave();
   endGps();
   endMovement();
   urls.forEach(URL.revokeObjectURL);
   removeEventListener("pagehide", life);
   document.removeEventListener("visibilitychange", suspendLocation);
  };
  addEventListener("pagehide", life, {
   once: true
  });
  document.addEventListener("visibilitychange", suspendLocation);
  setCleanup(life);
  const player = (b, label) => {
   const a = el("audio");
   const url = URL.createObjectURL(b);
   urls.push(url);
   a.src = url;
   a.controls = true;
   a.preload = "metadata";
   a.setAttribute("aria-label", label);
   return a;
  };
  const render = async () => {
   const current = read()[id];
   if (!canChat(current, me(fixture))) return;
   let audio = [];
   try {
    audio = await readClips("invitation:" + id);
   } catch {}
   if (!active) return;
   const rows = [ ...current.messages, ...audio.map(x => ({
    ...x,
    role: "vocal"
   })) ].sort((a, b) => a.at - b.at);
   history.replaceChildren(...rows.map(x => {
    const b = el("div", null, "bubble " + x.role);
    b.append(x.role === "vocal" ? el("strong", x.sample ? "Vocal fictif" : "Message vocal") : el("span", (x.role === "prestataire" ? current.providerName : current.requesterName) + " : " + x.text));
    if (x.role === "vocal") b.append(player(x.clip, "Écouter le message vocal"));
    return b;
   }));
   if (!rows.length) {
    const empty = el("div", null, "kk-chat-empty");
    empty.append(photo("menu-messages.svg"), el("strong", L("Invitation acceptée", "Ɲinini sɔnna", "Invitation accepted")), el("span", L("Écris un message ou enregistre un vocal.", "Kuma sɛbɛn walima i ka kan mara.", "Write a message or record a voice note.")));
    history.append(empty);
   }
   history.scrollTop = history.scrollHeight;
  };
  const draft = () => {
   clips.replaceChildren();
   if (!blob) return;
   const sendVoice = button(L("Envoyer le vocal", "Kan ci"), async () => {
    if (!guard() || posting || !blob) return;
    posting = true;
    sendVoice.disabled = true;
    try {
     await saveClip("invitation:" + id, blob, sample);
     if (active) {
      blob = null;
      draft();
      void render();
      status.textContent = "Vocal enregistré sur cet appareil.";
     }
    } catch (err) {
     if (active) status.textContent = err.message;
    } finally {
     posting = false;
     sendVoice.disabled = false;
    }
   }, "primary");
   clips.append(player(blob, "Réécouter le brouillon"), sendVoice, button(L("Supprimer le brouillon", "Kan bɔ"), () => {
    if (!posting) {
     blob = null;
     draft();
    }
   }));
  };
  const mic = button("", async () => {
   if (!guard() || request || posting) return;
   if (rec) {
    rec.stop();
    mic.disabled = true;
    return;
   }
   if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    status.textContent = "Micro indisponible. Tu peux essayer un vocal fictif.";
    return;
   }
   request = true;
   mic.disabled = true;
   try {
    const stream = await navigator.mediaDevices.getUserMedia({
     audio: true
    });
    if (!active || !guard()) {
     stream.getTracks().forEach(t => t.stop());
     return;
    }
    blob = null;
    draft();
    startWave(stream);
    status.textContent = "Enregistrement en cours. Appuie sur le micro pour l’arrêter.";
    const done = () => {
     rec = null;
     stopWave();
     mic.disabled = false;
     mic.setAttribute("aria-pressed", "false");
     mic.setAttribute("aria-label", L("Enregistrer un vocal", "Kan mara"));
    };
    rec = capture(stream, b => {
     done();
     blob = b;
     sample = false;
     draft();
     status.textContent = L("Réécoute le vocal avant de l’envoyer.", "I ka kuma lamɛn sani i ka a ci.");
    }, e => {
     done();
     status.textContent = e.message;
    });
    mic.setAttribute("aria-pressed", "true");
    mic.setAttribute("aria-label", L("Arrêter l’enregistrement", "Kan marali dabila"));
   } catch {
    stopWave();
    status.textContent = "Micro refusé ou indisponible.";
   } finally {
    request = false;
    mic.disabled = false;
   }
  }, "kk-mic");
  mic.setAttribute("aria-label", L("Enregistrer un vocal", "Kan mara"));
  mic.setAttribute("aria-pressed", "false");
  mic.append(photo("mode-vocal-bogolan.svg"));
  form.onsubmit = ev => {
   ev.preventDefault();
   if (!guard()) return;
   const text = input.value.trim();
   if (!text || text.length > 500) return;
   const current = read()[id];
   try {
    write(id, {
     ...current,
     messages: [ ...current.messages, {
      role: actor.role,
      text: text,
      at: Date.now()
     } ].slice(-100)
    });
    input.value = "";
    void render();
   } catch {
    status.textContent = "Stockage local indisponible.";
   }
  };
  form.append(input, mic, send);
  const demo = button(L("Utiliser un vocal fictif", "Kɔrɔbɔli kan ta"), async () => {
   if (!guard() || rec || request || posting) return;
   try {
    const r = await fetch("./assets/bam/sample.mp3");
    if (!r.ok) throw Error();
    const b = await r.arrayBuffer();
    if (active && !rec && !request && !posting) {
     blob = new Blob([ b ], {
      type: "audio/mpeg"
     });
     sample = true;
     draft();
    }
   } catch {
    status.textContent = "Extrait fictif indisponible.";
   }
  });
  const service = el("section", null, "kk-service");
  const closePrompt = el("div");
  const renderService = () => {
   const current = read()[id], model = current?.service || {
    status: "a_convenir",
    points: {}
   };
   if (!guard()) return;
   const captions = {
    a_convenir: L("À convenir", "Aw ka bɛn fɔlɔ"),
    proposee: L("Proposée", "Ɲinini cira"),
    en_cours: L("En cours", "Baara bɛ kɛ"),
    a_confirmer: L("Terminée, à confirmer", "Baara banna, a tiɲɛ fɔ"),
    cloturee: L("Clôturée", "Baara banna")
   };
   const openPoint = service.querySelector("details.kk-meeting")?.open ?? false;
   const h = el("h2", null, "kk-service-title"), state = el("span", captions[model.status], "kk-service-state");
   state.setAttribute("aria-live", "polite");
   h.append(photo("menu-rendezvous.svg"), el("span", L("Prestation et rendez-vous", "Baara ni bɛnkan", "Service and appointment")));
   const strip = el("div", null, "kk-service-head");
   strip.append(h, state);
   service.replaceChildren(strip);
   const apply = (action, value) => {
    if (!guard()) return;
    try {
     const now = read()[id];
     write(id, {
      ...now,
      service: serviceStep(now.service, action, actor.role, value)
     });
     renderService();
     if (isSimple?.() && [ "proposer", "accepter", "terminer", "cloturer" ].includes(action)) void speak(action === "cloturer" ? "serviceClosed" : "serviceGuide");
    } catch (e) {
     status.textContent = e.message;
    }
   };
   if (model.status === "cloturee") {
    endGps();
    endMovement();
    drawMeeting = () => {};
    return;
   }
   const actions = el("div", null, "row");
   if (actor.role === "demandeur" && model.status === "a_convenir") actions.append(button(L("Proposer la prestation", "Baara ɲinini ci"), () => apply("proposer"), "primary"));
   if (actor.role === "prestataire" && model.status === "proposee") actions.append(button(L("Accepter et démarrer", "Sɔn ka baara daminɛ"), () => apply("accepter"), "primary"));
   if (actor.role === "prestataire" && model.status === "en_cours") actions.append(button(L("Marquer comme terminée", "Baara banna"), () => apply("terminer"), "primary"));
   if (actor.role === "demandeur" && model.status === "a_confirmer") actions.append(button(L("Clôturer la prestation", "Baara datugu"), () => {
    closePrompt.replaceChildren(el("p", L("Confirmer la clôture de cette prestation de test ?", "Baara datugu wa?")), button(L("Confirmer la clôture", "A tiɲɛ fɔ"), () => {
     closePrompt.replaceChildren();
     apply("cloturer");
    }), button(L("Revenir", "Kɔsegin"), () => closePrompt.replaceChildren()));
   }, "primary"));
   const byStatus = {
    a_convenir: "proposer",
    proposee: "demarrer",
    en_cours: "terminer",
    a_confirmer: "cloturer"
   };
   const controlled = actions.querySelector("button");
   if (controlled) controlled.dataset.voice = byStatus[model.status];
   if (controlled) service.append(actions, closePrompt);
   if (openMeetingMap) service.append(iconAction(L("Ouvrir la carte privée", "Bɛnyɔrɔ ja dayɛlɛ", "Open the private map"), () => {
    if (guard()) openMeetingMap();
   }, "gps-bogolan.svg", photo, "kk-map-action"));
   const meet = el("details", null, "kk-meeting");
   meet.open = openPoint;
   const summary = el("summary");
   summary.append(photo("gps-bogolan.svg"), el("span", L("Point de rencontre", "Bɛnyɔrɔ", "Meeting point")));
   meet.append(summary, el("p", L("Partage volontaire, uniquement dans cette conversation de test.", "I yɛrɛ bɛ i ka yɔrɔ jira nin kuma in kɔnɔ.")));
   for (const [r, point] of Object.entries(model.points)) meet.append(el("p", (r === "demandeur" ? L("Point du demandeur", "Ɲinikɛla ka yɔrɔ") : L("Point du prestataire", "Baarakɛla ka yɔrɔ")) + " : " + point));
   const select = el("select");
   select.setAttribute("aria-label", L("Point fictif", "Kɔrɔbɔli yɔrɔ"));
   for (const [i, point] of meetingPoints.entries()) {
    const option = el("option", L(point, [ "sugu", "marisi", "baarakɛyɔrɔ" ][i]));
    option.value = point;
    select.append(option);
   }
   meet.append(select, button(L("Partager ce point fictif", "Nin yɔrɔ jira"), () => apply("point", select.value)));
   if (model.points[actor.role]) meet.append(button(L("Retirer mon point", "N ka yɔrɔ bɔ"), () => apply("retirer")));
   const movement = el("section", null, "kk-motion");
   const view = el("div");
   const liveStatus = el("p", "", "kk-visually-hidden");
   liveStatus.id = "kk-meeting-gps-status";
   liveStatus.setAttribute("role", "status");
   const track = button("", () => {
    if (stopGps) {
     endGps();
     gpsNote = "";
     drawMeeting();
     return;
    }
    if (!guard() || !navigator.geolocation) {
     gpsNote = L("GPS indisponible.", "GPS tɛ se ka baara kɛ.");
     drawMeeting();
     return;
    }
    gpsNote = L("En attente d’une position…", "Yɔrɔ makɔnɔ…");
    stopGps = gpsSubscription(navigator.geolocation, {
     allowed: () => active && guard() && !document.hidden && read()[id]?.service?.status !== "cloturee",
     onPosition: fix => {
      liveFix = fix;
      gpsNote = "";
      drawMeeting();
     },
     onError: error => {
      gpsNote = L("Pas de position GPS disponible.", "GPS yɔrɔ ma sɔrɔ.");
      if (error.code === 1) endGps();
      drawMeeting();
     }
    });
    drawMeeting();
   });
   track.classList.add("gps-toggle");
   track.setAttribute("aria-describedby", liveStatus.id);
   const pin = new Image;
   pin.alt = "";
   pin.src = "./assets/gps-bogolan.svg";
   track.append(pin);
   const animate = button("", () => {
    if (demoTimer !== null) {
     endMovement();
     drawMeeting();
     return;
    }
    const started = performance.now();
    const put = () => {
     if (!guard() || !active || document.hidden) {
      endMovement();
      drawMeeting();
      return;
     }
     const sec = (performance.now() - started) / 1e3;
     const demo = demoMovement(sec);
     drawMeeting(demo);
     if (sec >= 20) endMovement();
    };
    demoTimer = setInterval(put, 280);
    put();
   });
   const explanation = el("p", L("Ton GPS reste sur cet appareil.", "I ka GPS bɛ to nin masin in kɔnɔ."), "kk-visually-hidden");
   drawMeeting = demo => {
    track.setAttribute("aria-label", stopGps ? L("Désactiver la localisation GPS", "GPS datugu") : L("Activer la localisation GPS", "GPS dayɛlɛ"));
    track.dataset.state = liveFix ? "ready" : stopGps ? "waiting" : gpsNote ? "blocked" : "off";
    track.setAttribute("aria-pressed", String(!!stopGps));
    animate.textContent = demoTimer !== null ? L("Arrêter la simulation", "Kɔrɔbɔli dabila") : L("Simuler les deux déplacements", "Kɔrɔbɔli kɛ");
    if (demo) {
     const {demandeur: d, prestataire: p} = demo;
     const viz = el("div", null, "kk-meet-map");
     viz.setAttribute("role", "img");
     viz.setAttribute("aria-label", L("Déplacement des deux profils fictifs", "Kɔrɔbɔli yɔrɔ fila"));
     for (const r of [ "demandeur", "prestataire" ]) {
      const dot = el("span", r === "demandeur" ? L("Demandeur", "Ɲinikɛla") : L("Prestataire", "Baarakɛla"), r === actor.role ? "kk-me-point" : "kk-other-point");
      dot.style.left = 20 + demo[r].east * 150 + "%";
      dot.style.top = 85 - demo[r].north * 125 + "%";
      viz.append(dot);
     }
     const meters = Math.round(1e3 * Math.hypot(p.east - d.east, p.north - d.north));
     view.replaceChildren(el("p", L("Simulation · distance entre les deux profils", "Kɔrɔbɔli · a cɛ janɲa") + " : " + meters + " m"), viz);
    } else if (demoTimer === null) view.replaceChildren();
    liveStatus.textContent = liveFix ? L("Position actualisée sur cet appareil · précision ±", "I ka GPS yɔrɔ · ±") + Math.round(liveFix.accuracy) + " m · " + new Date(liveFix.at).toLocaleTimeString() : gpsNote;
   };
   movement.append(explanation, track, liveStatus, animate, view);
   meet.append(movement);
   drawMeeting();
   if (isSimple?.()) meet.append(button(L("Écouter les consignes du rendez-vous", "Lamɛn"), () => speak("shareGuide")));
   service.append(meet);
  };
  const extras = el("details", null, "kk-chat-extras"), extraTitle = el("summary");
  extraTitle.append(photo("menu-aide.svg"), el("span", L("Aide et essais", "Dɛmɛ ni kɔrɔbɔli", "Help and testing")));
  extras.append(extraTitle, demo);
  if (speak && isSimple?.()) extras.append(iconAction(L("Écouter les instructions de messagerie", "Lamɛn"), () => speak("voiceHelp"), "menu-ecouter.svg", photo), iconAction(L("Écouter les étapes de la prestation", "Baara lamɛn"), () => speak("serviceGuide"), "menu-ecouter.svg", photo));
  m.append(history, status, wave, clips, form, service, extras);
  renderService();
  if (voiceShortcuts) {
   const p = service.querySelector("[data-voice]");
   if (p) voiceShortcuts(extras, {
    [p.dataset.voice]: {
     label: p.textContent,
     confirm: p.dataset.voice !== "cloturer",
     run: () => service.querySelector('[data-voice="' + p.dataset.voice + '"]')?.click()
    }
   }, "serviceGuide");
  }
  void render();
  if (isSimple?.()) void speak("voiceHelp");
 }
 const noticeKey = key + "-lus";
 const stamp = (id, e) => id + ":" + e.status + ":" + (e.invitedAt || 0);
 function notices() {
  const who = getAccount();
  if (!who) return [];
  let viewed = [];
  try {
   const saved = JSON.parse(localStorage.getItem(noticeKey + who.id + who.active));
   if (Array.isArray(saved)) viewed = saved;
  } catch {}
  return Object.entries(read()).filter(([, x]) => x.requester === who.id && (who.active === "prestataire" || x.status !== "en_attente")).sort((a, b) => (b[1].invitedAt || 0) - (a[1].invitedAt || 0)).map(([id, x]) => ({
   id: id,
   at: x.invitedAt,
   stamp: stamp(id, x),
   unread: !viewed.includes(stamp(id, x)),
   pending: x.status === "en_attente",
   text: who.active === "prestataire" ? x.status === "en_attente" ? L("Un demandeur t’a choisi", "Ɲinikɛla dɔ ye i sugandi") + " · " + x.requesterName : x.requesterName + " · " + (x.status === "acceptee" ? L("Invitation acceptée", "Sɔnna") : L("Invitation refusée", "Banna")) : x.providerName + " · " + (x.status === "acceptee" ? L("Invitation acceptée", "Sɔnna") : L("Invitation refusée", "Banna"))
  }));
 }
 function markRead() {
  const who = getAccount();
  if (who) localStorage.setItem(noticeKey + who.id + who.active, JSON.stringify(notices().map(x => x.stamp)));
 }
 function playPending() {
  const user = getAccount();
  if (user?.active !== "prestataire" || document.hidden) return;
  const fresh = notices().filter(x => x.pending && x.unread && !heard.has(x.stamp));
  fresh.forEach(x => heard.add(x.stamp));
  if (fresh.length) onInvite(fresh[0], fresh.length);
 }
 function seedNotice() {
  const user = getAccount();
  if (user?.active !== "prestataire") return;
  const p = {
   id: "alerte-demo",
   name: "Profil Prestataire Démo"
  };
  write(user.id + ":" + p.id, transition(null, "invite", {
   role: "demandeur",
   id: user.id,
   name: "Awa Démo"
  }, p));
 }
 function seedReviewCase() {
  const user = getAccount();
  if (!user?.id) return false;
  const p = {
   id: "recette-avis-cloture",
   name: "Awa Démo · Avis"
  };
  const id = user.id + ":" + p.id;
  if (Object.hasOwn(read(), id)) return false;
  const e = transition(null, "invite", {
   role: "demandeur",
   id: user.id,
   name: "Moussa Démo · Avis"
  }, p);
  const accepted = transition(e, "accept", {
   role: "prestataire",
   id: user.id,
   fixture: p.id
  });
  let service;
  for (const [action, role] of [ [ "proposer", "demandeur" ], [ "accepter", "prestataire" ], [ "terminer", "prestataire" ], [ "cloturer", "demandeur" ] ]) service = serviceStep(service, action, role);
  write(id, {
   ...accepted,
   service: service
  });
  return true;
 }
 function conversations({acceptedOnly: acceptedOnly = false} = {}) {
  const user = getAccount();
  if (!user) return [];
  const provider = user.active === "prestataire";
  return Object.entries(read()).filter(([, e]) => e.requester === user.id && (!acceptedOnly || e.status === "acceptee")).sort((a, b) => (b[1].invitedAt ?? 0) - (a[1].invitedAt ?? 0)).map(([id, e]) => ({
   id: id,
   name: provider ? e.requesterName : e.providerName,
   status: e.status,
   at: e.invitedAt,
   service: e.service?.status ?? null,
   calls: (e.calls ?? []).filter(x => x.who === user.active).map(x => x.at),
   details: !provider ? () => open({
    id: e.provider,
    name: e.providerName
   }) : null,
   open: e.status === "acceptee" ? () => thread(id, provider ? e.provider : undefined) : null
  }));
 }
 return {
  open: open,
  inbox: inbox,
  playPending: playPending,
  notices: notices,
  markRead: markRead,
  seedNotice: seedNotice,
  seedReviewCase: seedReviewCase,
  conversations: conversations
 };
}