import {createTestClient} from '../backend/test-client.mjs';
import {createController} from './controller.mjs';
import {renderHeader,renderNav,renderView} from './views.mjs';
const client=createTestClient('prestataire');
const main=document.querySelector('#main'), nav=document.querySelector('#nav'), status=document.querySelector('#status'), header=document.querySelector('#header-tools');
const app=createController(client,render);
let previousScreen=null;
function render(s){
 const focused=document.activeElement,focusId=focused?.id,focusAction=focused?.dataset?.action;
 const nextScreen=s.account?s.screen:'login',changed=previousScreen!==null&&previousScreen!==nextScreen;
 previousScreen=nextScreen;
 header.innerHTML=renderHeader(s,document.documentElement.dataset.theme==='night');
 status.textContent=s.status;status.dataset.tone=s.statusTone;main.setAttribute('aria-busy',String(s.busy));
 nav.hidden=!s.account;nav.innerHTML=renderNav(s);
 main.innerHTML=renderView(s);
 if(changed){main.focus({preventScroll:true});return;}
 if(focusId){const next=document.getElementById(focusId);if(next&&!next.disabled)next.focus({preventScroll:true});}
 else if(focusAction){for(const next of document.querySelectorAll('[data-action]')){if(next.dataset.action===focusAction&&!next.disabled){next.focus({preventScroll:true});break;}}}
}
function setTheme(value){document.documentElement.dataset.theme=value==='night'?'night':'day';try{localStorage.setItem('kkk-pro-theme',document.documentElement.dataset.theme);}catch{}app.init();}
try{const stored=localStorage.getItem('kkk-pro-theme');if(stored==='day'||stored==='night')document.documentElement.dataset.theme=stored;else if(matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.dataset.theme='night';}catch{}
document.addEventListener('click',event=>{
 const control=event.target.closest('[data-action]');if(!control)return;
 const [action,...rest]=control.dataset.action.split(':'),value=rest.join(':');
 if(action==='theme'){setTheme(document.documentElement.dataset.theme==='night'?'day':'night');return;}
 if(action==='logout'){void app.logout();return;}
 if(action==='refresh')void app.refresh();
 else if(action==='nav')void app.navigate(value);
 else if(action==='filter')app.filter(value);
 else if(action==='open')void app.openEncounter(value);
 else if(action==='back')void app.back();
 else if(action==='availability'&&['true','false'].includes(value)){void app.updateAvailability(value==='true');}
 else if(action==='close'&&['annulee','terminee'].includes(value)){
  if(window.confirm(value==='annulee'?'Annuler cette demande fictive sur la base de test ?':'Terminer cette demande fictive sur la base de test ?'))void app.close(value);
 }
});
document.addEventListener('submit',event=>{if(!['login-form','message-form','delay-form'].includes(event.target.id))return;event.preventDefault();const fields=new FormData(event.target);if(event.target.id==='login-form')void app.login(fields.get('pseudo'),fields.get('code'));else if(event.target.id==='delay-form'){const v=fields.get('delay');if(typeof v==='string'&&/^\d{1,2}$/.test(v))void app.updateDelay(Number(v));}else void app.send(fields.get('text'));});
document.addEventListener('input',event=>{if(event.target.id==='message')app.setDraft(event.target.value);});
const timer=window.setInterval(()=>app.checkSession(),5000);
document.addEventListener('visibilitychange',()=>app.checkSession());
window.addEventListener('pagehide',()=>window.clearInterval(timer),{once:true});
app.init();
