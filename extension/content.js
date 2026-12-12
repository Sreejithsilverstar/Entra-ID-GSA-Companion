// Inline UI only. No token, credential, cookie or portal session access.
(()=>{
  const ID='gsa-companion-launcher';
  let pending=false,host=null,panelHost=null,launcher=null,drawer=null,refreshStatus=null,closeDrawer=null,routeAtOpen='';
  const route=()=>{try{return decodeURIComponent(location.pathname+location.hash);}catch{return location.pathname+location.hash;}};
  const isGsa=()=>/global[-_ ]?secure[-_ ]?access|network[-_ ]?access|globalaccess|internetaccess|privateaccess/i.test(route());
  const send=message=>chrome.runtime.sendMessage(message);
  const css=`:host{all:initial;color-scheme:light dark;--bg:#fff;--ink:#242424;--muted:#605e5c;--line:#d1d1d1;--blue:#0078d4;--soft:#faf9f8;font:14px/1.45 "Segoe UI",Arial,sans-serif}*{box-sizing:border-box}button{font:600 13px "Segoe UI",Arial,sans-serif;border:1px solid #0078d4;border-radius:2px;background:#0078d4;color:#fff;padding:9px 12px;cursor:pointer}button:disabled{opacity:.5;cursor:not-allowed}button:focus-visible,input:focus-visible{outline:3px solid #609fea;outline-offset:2px}button.secondary{background:var(--bg);color:var(--ink);border-color:var(--line)}.command-launcher{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;background:transparent;color:var(--ink);border:0;font-weight:400;padding:7px 10px}.command-launcher::before{content:'⌕';font-size:20px;line-height:1;color:var(--blue)}.command-launcher:hover{background:var(--soft)}.nav-launcher{background:transparent;color:var(--ink);border:0;text-align:left;font-weight:400;width:100%;padding:8px 10px}.nav-launcher:hover{background:var(--soft);color:var(--ink)}.drawer{position:fixed;right:24px;bottom:24px;width:min(480px,calc(100vw - 48px));max-height:calc(100vh - 90px);overflow:auto;z-index:2147483646;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:2px;box-shadow:0 4px 16px #0003;padding:20px;text-align:left}header{display:flex;align-items:center;justify-content:space-between;gap:12px}h2{font-size:20px;margin:3px 0 12px}p{margin:8px 0;overflow-wrap:anywhere}.caption{font-size:11px;color:var(--muted)}.tenant-info{font-size:12px;color:var(--ink);margin:8px 0 12px}.tenant-info p{margin:4px 0;overflow-wrap:anywhere}.tenant-status{color:#107c10;font-weight:600}.tenant-id{user-select:text}@media(prefers-color-scheme:dark){.tenant-status{color:#6ccb76}}label{display:block;font-weight:600;margin:16px 0 5px}input{width:100%;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:2px;padding:10px;margin-bottom:10px}.result{padding:14px;border:1px solid var(--line);border-radius:2px;background:var(--soft);margin-top:14px;overflow-wrap:anywhere}.category{font-size:24px;font-weight:600}.status{font-size:12px;min-height:16px}.actions{display:flex;gap:8px;flex-wrap:wrap}.close{font-size:18px;padding:3px 10px}[hidden]{display:none!important}@media(prefers-color-scheme:dark){:host{--bg:#202020;--ink:#f5f5f5;--muted:#c8c6c4;--line:#605e5c;--soft:#292929}}`;
  const labelOf=el=>(el.getAttribute('aria-label')||el.textContent||'').trim().replace(/\s+/g,' ');
  const visible=el=>{const r=el.getBoundingClientRect();const st=getComputedStyle(el);return r.width>0&&r.height>0&&st.visibility!=='hidden'&&st.display!=='none';};
  function commandAnchor(){
    const headings=[...document.querySelectorAll('h1,h2,[role="heading"]')];
    if(!headings.some(el=>visible(el)&&/^web (content )?filtering polic(y|ies)(\s*\(v[12]\))?$/i.test(labelOf(el))))return null;
    const commands=[...document.querySelectorAll('button,a,[role="button"],[role="menuitem"]')].filter(el=>visible(el)&&!el.closest('nav,[role="navigation"]'));
    const creates=commands.filter(el=>/^create policy$/i.test(labelOf(el)));
    const refreshes=commands.filter(el=>/^refresh$/i.test(labelOf(el)));
    for(const create of creates){for(let group=create.parentElement,depth=0;group&&depth<5;group=group.parentElement,depth++){
      if(['BODY','HTML','UL','OL','TABLE','TR','FORM'].includes(group.tagName))break;
      const r=group.getBoundingClientRect();if(r.height>100||r.height<1||r.width<1)continue;
      const refresh=refreshes.find(el=>group.contains(el)&&Math.abs(el.getBoundingClientRect().top-create.getBoundingClientRect().top)<24);if(!refresh)continue;
      const feedback=commands.find(el=>group.contains(el)&&/^got feedback\??$/i.test(labelOf(el)));
      let anchor=feedback||refresh;while(anchor.parentElement&&anchor.parentElement!==group)anchor=anchor.parentElement;
      if(anchor.parentElement===group&&group.clientWidth>=group.scrollWidth&&r.width>=430)return anchor;
    }}return null;
  }
  function placeLauncher(){
    const anchor=commandAnchor();
    if(anchor){launcher.className='command-launcher';host.style.cssText='display:inline-flex;align-items:center;flex:0 0 auto;vertical-align:middle;margin:0 4px;';if(anchor.nextElementSibling!==host)anchor.insertAdjacentElement('afterend',host);return;}
    const nav=Array.from(document.querySelectorAll('nav a,[role="navigation"] a,[role="navigation"] [role="link"],nav [role="menuitem"],[role="menuitem"]')).find(el=>visible(el)&&/^(web (content )?filtering polic(y|ies))$/i.test(labelOf(el)));
    if(nav?.parentElement&&!['UL','OL','TABLE','TR'].includes(nav.parentElement.tagName)){launcher.className='nav-launcher';host.style.cssText='display:block;margin:0 8px;';if(nav.nextElementSibling!==host)nav.insertAdjacentElement('afterend',host);return;}
    launcher.className='';host.style.cssText='position:fixed;right:24px;bottom:24px;z-index:2147483645;';if(host.parentElement!==document.body)document.body.append(host);
  }
  function update(){pending=false;if(!isGsa()){closeDrawer?.();host?.remove();panelHost?.remove();host=null;panelHost=null;launcher=null;drawer=null;refreshStatus=null;closeDrawer=null;return;}if(host){if(routeAtOpen&&routeAtOpen!==route()&&drawer&&!drawer.hidden){closeDrawer?.();}if(!panelHost.isConnected)document.body.append(panelHost);placeLauncher();return;}
    host=document.createElement('div');host.id=ID;const root=host.attachShadow({mode:'closed'});const style=document.createElement('style');style.textContent=css;
    // Static, local markup only. All dynamic data uses textContent.
    const button=document.createElement('button');launcher=button;button.type='button';button.textContent='URL Category Checker';button.title='GSA Companion — independent browser extension';button.setAttribute('aria-expanded','false');
    drawer=document.createElement('section');drawer.className='drawer';drawer.hidden=true;drawer.setAttribute('role','region');drawer.setAttribute('aria-label','GSA Companion URL Category Checker');
    drawer.innerHTML=`<header><span class="caption">Global Secure Access</span><button class="secondary close" type="button" aria-label="Close checker">×</button></header><h2>URL Category Checker</h2><div class="tenant-info"><p class="connection" role="status">Checking session…</p><div class="tenant-fields" hidden><p><strong>Tenant name:</strong> <span class="tenant-name"></span></p><p><strong>Initial domain:</strong> <span class="tenant-domain"></span></p><p><strong>Tenant ID:</strong> <span class="tenant-id"></span></p></div></div><div class="actions"><button type="button" class="secondary settings">Sign in</button></div><form><label>Public website URL<input type="text" maxlength="2048" placeholder="msn.com/en-us/sports" autocomplete="off" spellcheck="false"></label><p class="caption">Use public URLs only. Verify the connected tenant matches the portal. Do not submit sensitive paths or query strings.</p><button type="submit" class="lookup" disabled>Check category</button></form><p class="status" role="status" aria-live="polite"></p><div class="result" hidden><div class="caption">Web category</div><div class="category"></div><p class="checked caption"></p><p class="group"></p><p class="time caption"></p></div><p class="caption">Community extension (preview). Category lookup only; does not evaluate policies.</p>`;
    const $=s=>drawerLocal.querySelector(s), drawerLocal=drawer;
    let tenant='',busy=false,seq=0;
    const reset=()=>{$('.result').hidden=true;$('.status').textContent='';};
    async function refresh(){try{const r=await send({type:'GSA_STATUS'});if(!r?.ok)throw Error('Unavailable');const previous=tenant;tenant=r.connected?r.tenantId:'';$('.connection').textContent=tenant?'Connected':'Not connected. Select Sign in.';$('.connection').classList.toggle('tenant-status',!!tenant);$('.tenant-fields').hidden=!tenant;$('.tenant-name').textContent=tenant?(r.tenantName||'Not available — reconnect with User.Read'):'';$('.tenant-domain').textContent=tenant?(r.initialDomain||'Not available'):'';$('.tenant-id').textContent=tenant;$('.settings').textContent=tenant?'Connection settings':'Sign in';if(previous!==tenant){seq++;reset();}$('.lookup').disabled=busy||!tenant;}catch{tenant='';seq++;reset();$('.settings').textContent='Sign in';$('.connection').classList.remove('tenant-status');$('.tenant-fields').hidden=true;$('.tenant-name').textContent='';$('.tenant-domain').textContent='';$('.tenant-id').textContent='';$('.connection').textContent='Extension unavailable. Reload the Entra page.';$('.lookup').disabled=true;}}
    refreshStatus=refresh;
    function close(){drawerLocal.hidden=true;button.setAttribute('aria-expanded','false');routeAtOpen='';seq++;reset();button.focus();}
    closeDrawer=close;
    button.addEventListener('click',async e=>{if(!e.isTrusted)return;if(!drawerLocal.hidden){close();return;}drawerLocal.hidden=false;routeAtOpen=route();button.setAttribute('aria-expanded','true');await refresh();$('input').focus();});
    $('.close').addEventListener('click',e=>{if(e.isTrusted)close();});
    drawerLocal.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'){e.stopPropagation();close();}});
    $('.settings').addEventListener('click',async e=>{if(!e.isTrusted)return;try{await send({type:'GSA_OPEN_SETTINGS'});}catch{$('.status').textContent='Open the extension toolbar icon instead.';}});
    $('form').addEventListener('submit',async e=>{e.preventDefault();if(!e.isTrusted||busy||!tenant||drawerLocal.hidden)return;const requestTenant=tenant, n=++seq;busy=true;$('.lookup').disabled=true;reset();$('.status').textContent='Checking Microsoft Graph…';try{const r=await send({type:'GSA_LOOKUP',url:$('input').value,tenantId:requestTenant});if(n!==seq||drawerLocal.hidden)return;if(!r?.ok)throw Error(r?.error||'Lookup unavailable.');const x=r.result;$('.category').textContent=x.category;$('.checked').textContent=x.url;$('.group').textContent='Category group: '+(x.group||'Not returned');$('.time').textContent='Retrieved: '+x.retrievedAt;$('.result').hidden=false;$('.status').textContent='';}catch(err){if(n===seq&&!drawerLocal.hidden)$('.status').textContent=err.message;}finally{busy=false;$('.lookup').disabled=!tenant;}});
    root.append(style,button);
    // Keep the drawer outside the portal command bar so its overflow/stacking cannot clip the checker.
    panelHost=document.createElement('div');panelHost.id='gsa-companion-drawer';
    const panelRoot=panelHost.attachShadow({mode:'closed'});const panelStyle=document.createElement('style');panelStyle.textContent=css;
    panelRoot.append(panelStyle,drawerLocal);document.body.append(panelHost);
    placeLauncher();
  }
  function schedule(){if(!pending){pending=true;setTimeout(update,200);}}
  new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
  addEventListener('hashchange',schedule);addEventListener('popstate',schedule);addEventListener('resize',schedule);addEventListener('focus',()=>{if(drawer&&!drawer.hidden)refreshStatus?.();});
  setInterval(()=>{if(drawer&&!drawer.hidden)refreshStatus?.();},20000);update();
})();
