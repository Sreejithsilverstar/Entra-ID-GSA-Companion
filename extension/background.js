import {graphUrl,normalizeUrl,categoryResult,graphError,GUID} from './core.js';
const SESSION='gsaSession';
const ready=Promise.all([chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'}),chrome.storage.session.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'})]);
let inFlight=false, nextLookup=0;
function openSettings(){return chrome.tabs.create({url:chrome.runtime.getURL('panel.html')});}
chrome.action.onClicked.addListener(()=>{openSettings().catch(()=>{});});
export function portalSender(sender){
  if(sender.id!==chrome.runtime.id||sender.frameId!==0||!sender.tab||!sender.url)return false;
  try{return new URL(sender.url).origin==='https://entra.microsoft.com';}catch{return false;}
}
async function getSession(){
  await ready;
  const s=(await chrome.storage.session.get(SESSION))[SESSION];
  if(!s||typeof s.token!=='string'||!GUID.test(s.tenantId||'')||!Number.isFinite(s.expiresAt)||s.expiresAt<=Date.now()+60000)return null;
  return s;
}
export async function handlePortal(message){
  if(message.type==='GSA_OPEN_SETTINGS'){await openSettings();return {ok:true};}
  if(message.type==='GSA_STATUS'){const s=await getSession();return {ok:true,connected:!!s,tenantId:s?.tenantId||'',expiresAt:s?.expiresAt||0,tenantName:typeof s?.tenantName==='string'?s.tenantName.slice(0,256):'',initialDomain:typeof s?.initialDomain==='string'?s.initialDomain.slice(0,256):''};}
  if(message.type!=='GSA_LOOKUP')return {ok:false,error:'Unsupported operation.'};
  if(typeof message.url!=='string'||typeof message.tenantId!=='string')return {ok:false,error:'Invalid request.'};
  if(inFlight||Date.now()<nextLookup)return {ok:false,error:'Please wait before retrying.'};
  inFlight=true;
  try{
    const s=await getSession();
    if(!s||s.tenantId!==message.tenantId)return {ok:false,error:'Session expired or tenant changed. Reopen the checker.'};
    const target=normalizeUrl(message.url);
    nextLookup=Date.now()+1000;
    const res=await fetch(graphUrl(target),{method:'GET',headers:{Authorization:'Bearer '+s.token,Accept:'application/json'},credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!res.ok){
      if(res.status===429){const retry=res.headers.get('Retry-After');nextLookup=Date.now()+Math.max(1,/^\d+$/.test(retry||'')?Number(retry):30)*1000;}
      if(res.status===401){const current=await getSession();if(current?.token===s.token)await chrome.storage.session.remove(SESSION);}
      return {ok:false,error:graphError(res.status,res.headers.get('Retry-After'))};
    }
    const result=categoryResult(await res.json());
    const current=await getSession();
    if(current?.token!==s.token||current?.tenantId!==s.tenantId)return {ok:false,error:'Session changed; result discarded.'};
    return {ok:true,result:{url:target,...result,retrievedAt:new Date().toISOString()}};
  }catch(e){return {ok:false,error:e instanceof Error?e.message:'Lookup failed.'};}
  finally{inFlight=false;}
}
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  if(!portalSender(sender)||!['GSA_OPEN_SETTINGS','GSA_STATUS','GSA_LOOKUP'].includes(message?.type))return;
  handlePortal(message).then(sendResponse,()=>sendResponse({ok:false,error:'Extension unavailable. Reload or reconnect.'}));
  return true;
});
