import {NAV_ITEMS,FILTERS,statusLabel,isOpen,dateLabel,textValue,displayName,matchesFilter,counts,counterpart,labelAuthor} from './model.mjs';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iconPaths={
 home:'<path d="m3 10 9-7 9 7v11H3z"/><path d="M9 21v-7h6v7"/>',
 requests:'<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M9 4V2M15 4V2M8 9h8M8 14h8M8 18h5"/>',
 messages:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-5A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 11h.01M13 11h.01M17 11h.01" stroke-width="3"/>',
 profile:'<path d="M4 21v-3a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v3"/><circle cx="12" cy="6" r="4"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
 moon:'<path d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z"/>',
 reload:'<path d="M20 9a8 8 0 1 0 .2 5M20 3v6h-6"/>',
 arrow:'<path d="m10 6-6 6 6 6M4 12h16"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
 work:'<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4h8v3M3 13h18"/>',
 logout:'<path d="M10 17l5-5-5-5m5 5H3m11-9h7v18h-7"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 send:'<path d="M3 3l18 9-18 9 3-9zM6 12h15"/>'
};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconPaths[name]??'')+'</svg>'}
function button(action,label,{primary=false,iconName='',extra='',disabled=false}={}){return '<button type="button" data-action="'+escape(action)+'" class="button'+(primary?' primary':'')+'"'+(disabled?' disabled':'')+' '+extra+'>'+(iconName?icon(iconName):'')+'<span>'+escape(label)+'</span></button>';}
function chip(label,tone='neutral'){return '<span class="chip chip-'+tone+'">'+escape(label)+'</span>'}
function card(inner,classes=''){return '<section class="card '+classes+'">'+inner+'</section>'}
function busyAttr(s){return s.busy?' disabled':'';}
function shortRef(row){return 'Réf. '+row.id.slice(0,8).toUpperCase();}
function requestCard(row,s,actionName='Voir la demande'){const tone=isOpen(row)?'green':row.statut==='terminee'?'neutral':'amber';return card('<div class="row"><div class="request-title"><h3>'+escape(counterpart(row))+'</h3><span class="muted">'+escape(shortRef(row))+'</span></div>'+chip(statusLabel(row.statut),tone)+'</div><p class="date-line">'+icon('clock')+' <span>'+escape(dateLabel(row.created_at))+'</span></p>'+button('open:'+row.id,actionName,{primary:isOpen(row),iconName:'chevron',disabled:s.busy}),'request-card');}
function fetchStamp(value){return value?'<p class="muted small">Données vérifiées : '+escape(new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Bamako',hour:'2-digit',minute:'2-digit'}).format(new Date(value)))+' GMT.</p>':'<p class="muted small">Aucune lecture confirmée pour cette session.</p>'}
function availability(profile){if(!profile||profile.disponible===null)return chip('Disponibilité non vérifiée','neutral');return chip(profile.disponible?'Disponible':'Indisponible',profile.disponible?'green':'amber');}
function settingsCard(s){
 const p=s.profile,verified=Boolean(p&&s.lastProfile&&!s.profileError&&!s.profileWriteNeedsRefresh),canDelay=verified&&s.capabilities?.delayWrite===true,canAvail=verified&&p.disponible!==null&&s.capabilities?.availabilityWrite===true;
 return card('<h2>Disponibilité et délai de réponse</h2>'+availability(p)+'<p class="muted small">Le délai annoncé ne ferme pas automatiquement tes demandes. Tes conversations restent accessibles.</p>'+
 (canAvail?button('availability:'+String(!p.disponible),p.disponible?'Me rendre indisponible':'Me rendre disponible',{primary:true,disabled:s.busy}):'<p class="muted small">Modification de disponibilité non accessible sans lecture et droit vérifiés.</p>')+
 '<div class="setting-delay"><label for="delay">Délai annoncé</label><p>'+chip(Number.isInteger(p?.delai_min)?String(p.delai_min)+' min':'Délai non vérifié','amber')+'</p>'+
 (canDelay?'<form id="delay-form" class="stack"><input type="number" id="delay" name="delay" min="1" max="60" step="1" required inputmode="numeric" value="'+escape(p.delai_min??'')+'" placeholder="1 à 60 min"'+busyAttr(s)+'><button type="submit" class="button primary"'+busyAttr(s)+'>Enregistrer le délai</button></form>':'<p class="muted small">Modification du délai non accessible sans lecture et droit vérifiés.</p>')+'</div>'+
 (s.profileWriteNeedsRefresh?'<p class="warning">Réglage non confirmé : actualise le profil avant tout nouvel essai.</p>':''));
}
function loginView(s){return '<section class="welcome"><span class="eyebrow">Espace professionnel · Test</span><h1>Bienvenue dans KonKonKon Pro</h1><p>Connecte-toi avec un compte prestataire déjà créé sur la base de test.</p></section>'+card('<form id="login-form" class="stack"><div><label for="pseudo">Pseudo</label><input id="pseudo" name="pseudo" autocomplete="username" placeholder="Presta1" required maxlength="16"'+busyAttr(s)+'></div><div><label for="code">Mot de passe de test</label><input id="code" name="code" type="password" autocomplete="current-password" required maxlength="128"'+busyAttr(s)+'></div><button class="button primary full" type="submit"'+busyAttr(s)+'>Se connecter</button></form>')+'<p class="muted small">Accès réservé aux comptes prestataires fictifs. Inscription, récupération et connexion Google/Apple/Microsoft non intégrées à ce bac.</p>';}
function homeView(s){
 const c=counts(s.encounters),p=s.profile,name=displayName(s.account,p),open=s.encounters.filter(isOpen);
 return '<div class="welcome"><span class="eyebrow">Mon activité</span><h1>Bonjour, '+escape(name)+'</h1><p>'+escape(p?p.quartier:'Localité non vérifiée')+' · profil de test</p></div>'+card('<div class="row">'+availability(p)+button('refresh','Actualiser',{iconName:'reload',disabled:s.busy})+'</div><p class="muted small">'+(p&&p.disponible===true?'Ton statut disponible est enregistré dans la base de test.':p&&p.disponible===false?'Ton statut indisponible est enregistré dans la base de test.':'La disponibilité est en attente d’une lecture confirmée.')+'</p>')+
 (s.profileError?'<p class="warning">'+escape(s.profileError)+'</p>':'')+settingsCard(s)+
 '<div class="section-head"><h2>Mon activité</h2></div><div class="stats-group"><div><strong>'+String(s.lastList?c.ouverte:'—')+'</strong><small>Ouvertes</small></div><div><strong>'+String(s.lastList?c.terminee:'—')+'</strong><small>Terminées</small></div><div><strong>'+escape(p?.note??'—')+'</strong><small>Note</small></div></div>'+fetchStamp(s.lastList)+'<div class="section-head"><h2>Demandes reçues</h2>'+button('nav:requests','Tout voir',{iconName:'chevron',disabled:s.busy})+'</div>'+
 (open.length?open.slice(0,3).map(r=>requestCard(r,s)).join(''):'<p class="empty">'+(s.lastList?'Aucune demande ouverte parmi les demandes visibles.':'Actualise pour vérifier les demandes reçues.')+'</p>');
}
function requestsView(s){
 const c=counts(s.encounters),rows=s.encounters.filter(row=>matchesFilter(row,s.filter));return '<div class="section-head"><div><h1>Mes demandes</h1><p>Demandes reçues et historique.</p></div>'+button('refresh','Actualiser',{iconName:'reload',disabled:s.busy})+'</div>'+fetchStamp(s.lastList)+'<div class="filters" role="group" aria-label="Filtrer les demandes">'+FILTERS.map(([value,label])=>button('filter:'+value,label+(s.lastList?' ('+c[value]+')':''),{extra:'aria-pressed="'+String(s.filter===value)+'"'})).join('')+'</div>'+
 (rows.length?rows.map(r=>requestCard(r,s)).join(''):'<p class="empty">'+(s.lastList?'Aucune demande visible pour ce filtre.':'Les demandes ne sont pas encore confirmées.')+'</p>')+'<p class="muted small">La base historique ne fournit pas de statut séparé « acceptée » ou « nouvelle ». Les libellés ci-dessus reflètent uniquement les états enregistrés.</p>';
}
function messagesView(s){return '<div class="section-head"><div><h1>Messages</h1><p>Conversations liées aux demandes reçues.</p></div>'+button('refresh','Actualiser',{iconName:'reload',disabled:s.busy})+'</div>'+fetchStamp(s.lastList)+(s.encounters.length?s.encounters.map(r=>requestCard(r,s,'Ouvrir la conversation')).join(''):'<p class="empty">'+(s.lastList?'Aucune conversation accessible via les demandes reçues.':'Actualise pour vérifier les conversations.')+'</p>')+'<p class="muted small">Aucun compteur de messages non lus n’est disponible dans le bac actuel.</p>';}
function profileView(s){const p=s.profile;return '<div class="section-head"><div><h1>Mon profil</h1><p>Informations de mon compte de test.</p></div>'+button('refresh','Actualiser',{iconName:'reload',disabled:s.busy})+'</div>'+
 card('<div class="profile-title"><div class="avatar">'+icon('profile')+'</div><div><h2>'+escape(displayName(s.account,p))+'</h2><p class="muted">'+escape(s.account.nom_utilisateur)+'</p></div></div>'+availability(p)+(s.profileError?'<p class="warning">'+escape(s.profileError)+'</p>':'')+fetchStamp(s.lastProfile))+
 card('<h2>Mon activité professionnelle</h2><dl><div><dt>Métier enregistré</dt><dd>'+escape(p?.metier??'Non vérifié')+'</dd></div><div><dt>Quartier</dt><dd>'+escape(p?.quartier??'Non vérifié')+'</dd></div><div><dt>Note</dt><dd>'+escape(p?.note??'Non vérifiée')+'</dd></div></dl><p class="muted small">Le métier reste en lecture seule. L’ajout d’un métier ou la modification des autres éléments du profil nécessite des droits d’écriture vérifiés et n’est pas simulé ici.</p>')+
 settingsCard(s)+card('<h2>Compte</h2>'+button('logout','Se déconnecter',{iconName:'logout',primary:true}));}
function notificationsView(s){const rows=s.encounters.filter(isOpen);return '<div class="section-head"><div><h1>Notifications de demandes</h1><p>Activité vérifiée sur la base de test.</p></div>'+button('refresh','Actualiser',{iconName:'reload',disabled:s.busy})+'</div>'+fetchStamp(s.lastList)+card('<h2>'+(s.lastList?escape(rows.length)+' demande'+(rows.length>1?'s':'')+' ouverte'+(rows.length>1?'s':'')+' visible'+(rows.length>1?'s':''):'Nombre de demandes non vérifié')+'</h2><p>Ce nombre est un décompte des demandes ouvertes reçues, et non un nombre de notifications non lues. L’envoi automatique, les sons et les notifications push ne sont pas raccordés.</p>')+(rows.length?rows.map(r=>requestCard(r,s)).join(''):'<p class="empty">'+(s.lastList?'Aucune demande ouverte visible.':'Actualise pour vérifier les demandes.')+'</p>');}
function detailView(s){const row=s.selected;if(!row)return '<p class="empty">Aucune demande sélectionnée.</p>'+button('back','Retour',{iconName:'arrow'});const open=isOpen(row),verified=Boolean(s.lastMessages);
 return '<div class="section-head">'+button('back','Retour',{iconName:'arrow',disabled:s.busy})+button('refresh','Actualiser',{iconName:'reload',disabled:s.busy})+'</div><h1>Demande reçue</h1>'+card('<div class="row"><div><h2>'+escape(counterpart(row))+'</h2><span class="muted">'+escape(shortRef(row))+'</span></div>'+chip(statusLabel(row.statut),open?'green':'neutral')+'</div><p class="date-line">'+icon('clock')+' <span>'+escape(dateLabel(row.created_at))+'</span></p>'+(open?'<div class="action-group">'+button('close:annulee','Annuler',{disabled:s.busy||s.writeNeedsRefresh})+button('close:terminee','Terminer',{primary:true,disabled:s.busy||s.writeNeedsRefresh})+'</div>':'<p class="muted">Demande fermée. Conversation en lecture seule.</p>'))+'<h2>Messagerie</h2>'+fetchStamp(s.lastMessages)+(s.messageError?'<p class="warning">'+escape(s.messageError)+'</p>':'')+
 '<div class="messages-list">'+(s.messages.length?s.messages.map(m=>'<article class="bubble '+(m.auteur_id===s.account.id?'mine':'other')+'"><span class="bubble-author">'+escape(labelAuthor(m,s.account))+'</span><p>'+escape(m.texte??'Message vocal sans lecture intégrée')+'</p><time>'+escape(dateLabel(m.created_at))+'</time></article>').join(''):'<p class="empty">'+(verified?'Aucun message texte visible.':'Messages en attente de vérification.')+'</p>')+'</div>'+
 (open&&verified&&!s.messageError&&!s.writeNeedsRefresh?card('<form id="message-form" class="stack"><label for="message">Écris un message de test</label><textarea id="message" name="text" maxlength="1000" rows="3" required'+busyAttr(s)+'>'+escape(s.draft)+'</textarea><button type="submit" class="button primary"'+busyAttr(s)+'>'+icon('send')+' Envoyer</button></form>'):'');
}
export function renderHeader(s,dark=false){
 return '<button type="button" class="icon-button" data-action="theme" aria-label="'+(dark?'Passer en mode jour':'Passer en mode nuit')+'" title="'+(dark?'Jour':'Nuit')+'">'+icon(dark?'sun':'moon')+'</button>'+
 (s.account?'<button type="button" class="icon-button bell" data-action="nav:notifications" aria-label="'+(s.lastList?'Demandes ouvertes visibles : '+counts(s.encounters).ouverte:'Demandes ouvertes : nombre non vérifié')+'" title="Notifications de demandes">'+icon('bell')+(s.lastList&&counts(s.encounters).ouverte?'<span class="badge-count">'+counts(s.encounters).ouverte+'</span>':'')+'</button>':'');
}
export function renderNav(s){
 const selectedNav=s.screen==='detail'?(s.origin==='messages'?'messages':'requests'):s.screen;
 return s.account?NAV_ITEMS.map(([screen,label,sym])=>'<button type="button" class="nav-item" data-action="nav:'+screen+'"'+(selectedNav===screen?' aria-current="page"':'')+busyAttr(s)+'>'+icon(sym)+'<span>'+label+'</span></button>').join(''):'';
}
export function renderView(s){
 const builders={login:loginView,home:homeView,requests:requestsView,messages:messagesView,profile:profileView,notifications:notificationsView,detail:detailView};
 return (builders[s.account?s.screen:'login']??loginView)(s);
}
