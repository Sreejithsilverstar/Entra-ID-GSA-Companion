export const SCOPE = 'https://graph.microsoft.com/NetworkAccess.Read.All';
export const TENANT_SCOPE = 'https://graph.microsoft.com/User.Read';
export const ORGANIZATION_URL = 'https://graph.microsoft.com/v1.0/organization?$select=id,displayName,verifiedDomains';
export function requestedScopes(config) { return SCOPE + (config.includeTenantDetails ? ' ' + TENANT_SCOPE : ''); }
export function organizationDetails(data, tenantId) {
  const org=Array.isArray(data?.value)&&data.value.length===1?data.value[0]:null;
  if(!org||typeof org.id!=='string'||org.id.toLowerCase()!==tenantId.toLowerCase()) throw new Error('Organization does not match the connected tenant.');
  const domain=Array.isArray(org.verifiedDomains)?org.verifiedDomains.find(d=>d?.isInitial===true&&typeof d.name==='string'&&/^[a-z0-9][a-z0-9-]*\.onmicrosoft\.com$/i.test(d.name)):null;
  return {tenantName:typeof org.displayName==='string'?org.displayName.trim().slice(0,256):'',initialDomain:domain?domain.name.toLowerCase():''};
}
export async function loadTenantDetails(token, tenantId, fetcher=fetch) {
  const res=await fetcher(ORGANIZATION_URL,{method:'GET',headers:{Authorization:'Bearer '+token,Accept:'application/json'},credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw new Error('Tenant details unavailable.');
  return organizationDetails(await res.json(),tenantId);
}
export const GRAPH_PATH = "/beta/networkaccess/connectivity/getWebCategoryByUrl(url='@url')";
export const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function settings(tenant, client) {
  const tenantId = String(tenant || '').trim().toLowerCase();
  const clientId = String(client || '').trim().toLowerCase();
  if (!GUID.test(tenantId) || !GUID.test(clientId)) throw new Error('Enter valid tenant and application (client) GUIDs.');
  return {tenantId, clientId};
}
export function normalizeUrl(value) {
  const raw = String(value || '').trim();
  if (!raw || raw.length > 2048 || /[\s\u0000-\u001f\u007f\\]/u.test(raw)) throw new Error('Enter a public HTTP(S) URL or domain, up to 2,048 characters, without spaces.');
  const explicit = /^https?:\/\//i.test(raw);
  if (!explicit && /^[a-z][a-z0-9+.-]*:/i.test(raw)) throw new Error('Only HTTP and HTTPS URLs are allowed.');
  let parsed;
  try { parsed = new URL(explicit ? raw : 'https://' + raw); } catch { throw new Error('Invalid URL.'); }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.port || !host.includes('.') || /^\d+(?:\.\d+){3}$/.test(host) || host.includes(':') || /\.(local|localhost|internal|lan|home|test|invalid|example|onion)$/.test(host) || !host.split('.').every(x => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(x))) throw new Error('Use a public DNS hostname without credentials, IP literals, internal suffixes or custom ports.');
  if (raw.includes('?') || raw.includes('#')) throw new Error('Remove query strings and fragments before lookup to avoid sending sensitive values.');
  // Graph examples use host/path. Preserve case and encoded characters in the path.
  return host + (parsed.pathname === '/' ? '' : parsed.pathname);
}
export function graphUrl(input) {
  const url = new URL('https://graph.microsoft.com' + GRAPH_PATH);
  url.searchParams.set('@url', normalizeUrl(input));
  return url.toString();
}
export function base64url(bytes) { return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
export function randomValue() { return base64url(crypto.getRandomValues(new Uint8Array(32))); }
export async function pkce() { const verifier = randomValue(); return {verifier, challenge: base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))}; }
export function authorizeUrl(config, redirect, state, challenge) {
  const {tenantId, clientId} = settings(config.tenantId, config.clientId);
  const url = new URL(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize`);
  url.search = new URLSearchParams({client_id:clientId, response_type:'code', response_mode:'query', redirect_uri:redirect, scope:requestedScopes(config), state, code_challenge:challenge, code_challenge_method:'S256', prompt:'select_account'});
  return url.toString();
}
export function authCode(callback, redirect, state) {
  const actual = new URL(callback), expected = new URL(redirect);
  if (actual.origin !== expected.origin || actual.pathname !== expected.pathname || actual.hash || actual.searchParams.getAll('state').length !== 1 || actual.searchParams.get('state') !== state) throw new Error('Sign-in callback or state did not match. Sign in again.');
  if (actual.searchParams.has('error')) throw new Error('Microsoft sign-in was denied or consent is missing. Check Entra sign-in logs.');
  if (actual.searchParams.getAll('code').length !== 1 || !actual.searchParams.get('code')) throw new Error('No authorization code returned.');
  return actual.searchParams.get('code');
}
export function tokenRequest(config, redirect, code, verifier) {
  const {tenantId, clientId} = settings(config.tenantId, config.clientId);
  return {url:`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, body:new URLSearchParams({client_id:clientId, grant_type:'authorization_code', code, redirect_uri:redirect, code_verifier:verifier, scope:requestedScopes(config)})};
}
export function acceptToken(data, now=Date.now()) {
  const scopes = String(data.scope || '').split(/\s+/).map(x=>x.replace(/^https:\/\/graph\.microsoft\.com\//i,''));
  if (typeof data.access_token !== 'string' || !data.access_token || !/^bearer$/i.test(data.token_type || '') || !scopes.includes('NetworkAccess.Read.All') || !Number.isFinite(Number(data.expires_in)) || Number(data.expires_in) <= 60) throw new Error('Microsoft did not return a usable delegated token for the required scope.');
  return {token:data.access_token, expiresAt: now + Math.min(Number(data.expires_in), 86400)*1000};
}
export function categoryResult(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || typeof data.displayName !== 'string' || !data.displayName.trim()) throw new Error('Unexpected Graph response. The preview API may have changed.');
  const safe = x => typeof x === 'string' ? x.slice(0,256) : '';
  return {category:safe(data.displayName), name:safe(data.name), group:safe(data.group)};
}
export function graphError(status, retry) {
  if (status === 401) return 'Session expired or additional authentication is required. Disconnect and connect again.';
  if (status === 403) return 'Access denied. Check admin consent, active Global Secure Access Administrator role, tenant, licensing and Conditional Access.';
  if (status === 429) return `Microsoft Graph throttled this request. Try again ${/^\d+$/.test(retry || '') ? 'after '+retry+' seconds' : 'later'}.`;
  if (status === 404) return 'Lookup endpoint or category not found. Check the current beta API documentation.';
  return `Microsoft Graph request failed (HTTP ${status}).`;
}
