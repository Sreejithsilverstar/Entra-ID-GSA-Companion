import {PUBLISHER_CLIENT_ID} from './config.js';
import {settings,pkce,randomValue,authorizeUrl,authCode,tokenRequest,acceptToken,loadTenantDetails} from './core.js';
const $=id=>document.getElementById(id), SESSION='gsaSession';
const redirect=chrome.identity.getRedirectURL('oauth2');
$('redirect').textContent=redirect;
let busy=false, active=null;
function status(message='',kind=''){$('status').textContent=message;$('status').className='status '+kind;}
function render(){const connected=Boolean(active&&active.expiresAt>Date.now()+60000);$('badge').textContent=connected?'Connected':'Disconnected';$('badge').classList.toggle('connected',connected);$('connect').disabled=busy||connected;$('disconnect').disabled=busy||!connected;$('tenant').disabled=busy||connected;$('client').disabled=busy||connected||Boolean(PUBLISHER_CLIENT_ID);$('tenantDetails').disabled=busy||connected;$('connection').textContent=connected?`Connected to ${active.tenantName?active.tenantName+' · ':''}${active.initialDomain?active.initialDomain+' · ':''}${active.tenantId}. Expires ${new Date(active.expiresAt).toLocaleTimeString()}. Return to Entra and open URL Category Checker.`:'Sign in separately to Microsoft. No portal session tokens are read.';}
async function refresh(){const s=(await chrome.storage.session.get(SESSION))[SESSION];active=s&&s.expiresAt>Date.now()+60000?{tenantId:s.tenantId,expiresAt:s.expiresAt,tenantName:s.tenantName||'',initialDomain:s.initialDomain||''}:null;render();}
async function connect(){if(busy||active)return;busy=true;render();status('Opening Microsoft sign-in…');try{
  const config={...settings($('tenant').value,PUBLISHER_CLIENT_ID||$('client').value),includeTenantDetails:$('tenantDetails').checked};
  await chrome.storage.local.set(config);
  const state=randomValue(),{verifier,challenge}=await pkce();
  const callback=await chrome.identity.launchWebAuthFlow({url:authorizeUrl(config,redirect,state,challenge),interactive:true});
  const code=authCode(callback,redirect,state),request=tokenRequest(config,redirect,code,verifier);
  const response=await fetch(request.url,{method:'POST',body:request.body,headers:{'Content-Type':'application/x-www-form-urlencoded'},credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)});
  const data=await response.json();if(!response.ok){const codes=Array.isArray(data?.error_codes)?data.error_codes.filter(Number.isInteger).join(', '):'';throw new Error(`Microsoft token exchange failed${codes?' (AADSTS '+codes+')':''}. Check redirect URI, consent and Conditional Access.`);}
  const token=acceptToken(data);
  let details={tenantName:'',initialDomain:''},detailsFailed=false;
  if(config.includeTenantDetails){
    try{details=await loadTenantDetails(token.token,config.tenantId);}catch{detailsFailed=true;}
  }
  await chrome.storage.session.set({[SESSION]:{...token,tenantId:config.tenantId,...details}});
  await refresh();status(detailsFailed?'Connected. Tenant details unavailable; verify User.Read consent and role. Category lookup remains available.':'Connected. Return to your Entra portal tab.','ok');
}catch(e){status(e instanceof Error?e.message:'Sign-in failed.','error');}finally{busy=false;await refresh();}}
$('connect').addEventListener('click',connect);
$('disconnect').addEventListener('click',async()=>{if(busy)return;await chrome.storage.session.remove(SESSION);await refresh();status('Extension session cleared. Microsoft browser sign-in may remain active.');});
$('copyRedirect').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(redirect);status('Redirect URI copied.','ok');}catch{status('Select and copy the redirect URI manually.','error');}});
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='session'&&changes[SESSION])refresh().catch(()=>{});});
(async()=>{try{await chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});await chrome.storage.session.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});const saved=await chrome.storage.local.get(['tenantId','clientId','includeTenantDetails']);$('tenant').value=saved.tenantId||'';$('client').value=PUBLISHER_CLIENT_ID||saved.clientId||'';$('tenantDetails').checked=saved.includeTenantDetails!==false;await refresh();setInterval(()=>refresh().catch(()=>{}),15000);}catch{status('Extension storage unavailable. Check browser policy.','error');}})();
