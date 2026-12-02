/* Original source: patch-v520-whole-app-ui-refresh.js */
try {
/* CNMI Staff Planner V520 — Whole App UI/UX Refresh
   UI only. Keeps formal names/data intact; operational pickers can display nickname-first. */
(function(){
  'use strict';
  if(window.__CNMI_V520_UI_REFRESH__) return;
  window.__CNMI_V520_UI_REFRESH__=true;
  const VERSION='V520_WHOLE_APP_UI_REFRESH';

  function stateSafe(){
    try{return window.state || (typeof state!=='undefined'?state:null);}catch(_){return null;}
  }
  function pageName(){return String(stateSafe()?.page||'').trim();}

  function decorateVersion(){if(window.__CNMI_V542_VERSION_OWNER__) return;
    const foot=document.querySelector('.sidebar-foot');
    if(!foot || foot.querySelector('.v520-version-chip')) return;
    const el=document.createElement('span');
    el.className='v520-version-chip';
    el.textContent !== 'v710' && (el.textContent='v710');
    el.title !== 'Staff Planner v710 · Performance & Modular Runtime' && (el.title='Staff Planner v710 · Performance & Modular Runtime');
    const user=foot.querySelector('.user-mini');
    if(user?.nextSibling) foot.insertBefore(el,user.nextSibling); else foot.prepend(el);
  }

  function compactActivityPeople(root=document){
    root.querySelectorAll?.('.v396-participant').forEach(item=>{
      const nick=String(item.querySelector('b')?.textContent||'').trim();
      const full=String(item.querySelector('small')?.textContent||'').trim();
      if(full){
        item.dataset.v520FullName=full;
        item.title=full;
        item.setAttribute('aria-label',nick && nick!==full ? `${nick} — ${full}` : full);
      }
    });
  }

  function exposeFullNamesAccessibly(root=document){
    root.querySelectorAll?.('.staff-color-pill[title]').forEach(el=>{
      if(!el.getAttribute('aria-label')) el.setAttribute('aria-label',el.getAttribute('title')||String(el.textContent||'').trim());
    });
  }

  function apply(root=document){
    document.body.classList.add('v520-ui-refresh');
    document.body.dataset.cnmiPage=pageName();
    decorateVersion();
    compactActivityPeople(root);
    exposeFullNamesAccessibly(root);
  }

  function queue(root=document){
    if(queue.pending) return;
    queue.pending=true;
    requestAnimationFrame(()=>{queue.pending=false;apply(root);});
  }
  queue.pending=false;

  const previousRenderPage=window.renderPage || (typeof renderPage==='function'?renderPage:null);
  if(previousRenderPage){
    const wrapped=function renderPageV520(){
      const result=previousRenderPage.apply(this,arguments);
      queue(document);
      return result;
    };
    try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}
  }

  const start=()=>{
    apply(document);
    const content=document.getElementById('pageContent');
    if(content){
      const observer=window.cnmiPerf.observe("patch-v520-whole-app-ui-refresh.js",mutations=>{
        let changed=false;
        for(const m of mutations){ if((m.addedNodes||[]).length){changed=true;break;} }
        if(changed) queue(content);
      });
      observer.observe(content,{childList:true,subtree:true});
    }
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();

  window.cnmiV520={version:VERSION,apply};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v520-whole-app-ui-refresh.js", error); }
;

/* Original source: patch-v521-mobile-ui-clarity-polish.js */
try {
/* CNMI Staff Planner V521 — Mobile UI clarity polish
   Improves mobile-first readability, trims repeated helper text, and uses placeholders
   for simple text-entry fields where appropriate. No business logic / DB changes. */
(function(){
  'use strict';
  if(window.__CNMI_V521_UI_CLARITY__) return;
  window.__CNMI_V521_UI_CLARITY__=true;
  const VERSION='V521_MOBILE_UI_CLARITY_POLISH';

  function stateSafe(){
    try{return window.state || (typeof state!=='undefined'?state:null);}catch(_){return null;}
  }
  function pageName(){return String(stateSafe()?.page||'').trim();}
  function routeName(){
    const hash=String(location.hash||'');
    const m=hash.match(/^#\/([^?]+)/);
    return m?m[1].trim():'';
  }
  function norm(str){return String(str||'').replace(/[\s*：:]+/g,'').trim();}
  function cleanLabelText(str){
    return String(str||'')
      .replace(/\s*\*+\s*$/,'')
      .replace(/\(ถ้ามี\)/g,'')
      .replace(/\(ถ้ามี\)\s*$/,'')
      .replace(/\s+/g,' ')
      .trim();
  }
  function setDatasets(){
    document.body.classList.add('v521-ui-clarity');
    document.body.dataset.cnmiPage=pageName();
    document.body.dataset.cnmiRoute=routeName();
  }

  function decorateVersion(){if(window.__CNMI_V542_VERSION_OWNER__) return;
    const foot=document.querySelector('.sidebar-foot');
    if(!foot) return;
    const chip=foot.querySelector('.v520-version-chip, .v521-version-chip');
    if(chip){
      chip.classList.add('v521-version-chip');
      chip.textContent !== 'v710' && (chip.textContent='v710');
      chip.title !== 'Staff Planner v710 · Performance & Modular Runtime' && (chip.title='Staff Planner v710 · Performance & Modular Runtime');
      return;
    }
    const el=document.createElement('span');
    el.className='v520-version-chip v521-version-chip';
    el.textContent !== 'v710' && (el.textContent='v710');
    el.title !== 'Staff Planner v710 · Performance & Modular Runtime' && (el.title='Staff Planner v710 · Performance & Modular Runtime');
    foot.prepend(el);
  }

  function findRelatedLabel(input){
    if(!input) return null;
    const wrapped=input.closest('label');
    if(wrapped && !wrapped.classList.contains('v521-ignore-label')){
      const clone=wrapped.cloneNode(true);
      clone.querySelectorAll('input,select,textarea,button').forEach(n=>n.remove());
      const txt=cleanLabelText(clone.textContent||'');
      if(txt && txt.length<=40) return {node:wrapped,text:txt};
    }
    let probe=input.previousElementSibling;
    while(probe){
      const txt=cleanLabelText(probe.textContent||'');
      if(txt && txt.length<=40 && /^(LABEL|DIV|SPAN|P|H4|H5|STRONG)$/i.test(probe.tagName)) return {node:probe,text:txt};
      if(txt) break;
      probe=probe.previousElementSibling;
    }
    const field=input.closest('.field,.form-field,.grid-item,.v518-section-grid>div,.card>div,.toolbar>div');
    if(field){
      const candidate=field.querySelector('label,.field-label,strong,h4,h5');
      if(candidate && candidate!==input){
        const txt=cleanLabelText(candidate.textContent||'');
        if(txt && txt.length<=40) return {node:candidate,text:txt};
      }
    }
    return null;
  }

  function applyPlaceholders(root=document){
    root.querySelectorAll('input[type="text"],input[type="search"],input[type="tel"],input[type="url"],input[type="email"],textarea').forEach(input=>{
      const rel=findRelatedLabel(input);
      if(rel && (!input.placeholder || !input.placeholder.trim())){
        input.placeholder=rel.text;
      }
      if(rel && input.placeholder && norm(input.placeholder)===norm(rel.text)){
        rel.node.classList.add('v521-hide-label-on-mobile');
        input.classList.add('v521-placeholder-driven');
      }
    });
  }

  function compactHelpers(root=document){
    const selectors=['.hint','.muted','small','p'];
    root.querySelectorAll(selectors.join(',')).forEach(el=>{
      if(el.classList.contains('v521-skip-helper')) return;
      const text=String(el.textContent||'').replace(/\s+/g,' ').trim();
      if(!text) return;
      if(text.length>=48 && !el.closest('table,thead,tbody,.modal,.nav-btn,.topbar')){
        el.classList.add('v521-helper-compact');
      }
      if(/เลือกพร้อมกันได้หลายไฟล์/i.test(text)){
        window.cnmiPerf.text(el,'แนบได้หลายไฟล์ และเพิ่มภายหลังได้');
        el.classList.add('v521-helper-short');
      }else if(/ไม่บังคับแนบไฟล์/i.test(text)){
        window.cnmiPerf.text(el,'ไม่บังคับแนบไฟล์');
        el.classList.add('v521-helper-short');
      }else if(/ลิงก์ที่บันทึกจะแสดงเป็นข้อความกดได้/i.test(text)){
        window.cnmiPerf.text(el,'ลิงก์ที่บันทึกสามารถกดเปิดได้');
        el.classList.add('v521-helper-short');
      }
    });
  }

  function decorateButtons(root=document){
    root.querySelectorAll('button,.primary-btn,.ghost-btn,.soft-btn').forEach(btn=>{
      const text=String(btn.textContent||'').replace(/\s+/g,' ').trim();
      if(!text || btn.dataset.v521Decorated) return;
      btn.dataset.v521Decorated='1';
      if(/^ค้นหา$/.test(text)) btn.dataset.v521Icon='search';
      else if(/บันทึก/.test(text)) btn.dataset.v521Icon='save';
      else if(/ล้าง/.test(text)) btn.dataset.v521Icon='clear';
      else if(/รีเฟรช/.test(text)) btn.dataset.v521Icon='refresh';
      else if(/ติดตั้งแอป/.test(text)) btn.dataset.v521Icon='download';
    });
  }

  function markDenseCards(root=document){
    root.querySelectorAll('.card').forEach(card=>{
      const text=String(card.textContent||'').replace(/\s+/g,' ').trim();
      if(text.length>500) card.classList.add('v521-dense-card');
    });
  }

  function apply(root=document){
    setDatasets();
    decorateVersion();
    applyPlaceholders(root);
    compactHelpers(root);
    decorateButtons(root);
    markDenseCards(root);
  }

  let pending=false;
  function queue(root=document){
    if(pending) return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      apply(root);
    });
  }

  const previousRenderPage=window.renderPage || (typeof renderPage==='function'?renderPage:null);
  if(previousRenderPage && !previousRenderPage.__v521Wrapped){
    const wrapped=function renderPageV521(){
      const result=previousRenderPage.apply(this,arguments);
      queue(document);
      return result;
    };
    wrapped.__v521Wrapped=true;
    try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}
  }

  const start=()=>{
    apply(document);
    const content=document.getElementById('pageContent');
    if(content){
      const observer=window.cnmiPerf.observe("patch-v521-mobile-ui-clarity-polish.js",mutations=>{
        let changed=false;
        for(const m of mutations){
          if([...m.addedNodes].some(n=>n.nodeType===1)){changed=true;break;}
        }
        if(changed) queue(content);
      });
      observer.observe(content,{childList:true,subtree:true});
    }
    window.addEventListener('hashchange',()=>queue(document));
  };

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();
  window.cnmiV521={version:VERSION,apply};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v521-mobile-ui-clarity-polish.js", error); }
;

/* Original source: patch-v522-ot-submenu-mobile-navigation.js */
try {
/* CNMI Staff Planner V522 — OT Submenu Mobile Navigation
   Presentation/navigation only. Re-groups the existing V369 OT menu into 3 logical groups
   without changing the existing OT/HR calculation, approval, export, or data flow. */
(function(){
  'use strict';
  if(window.__CNMI_V522_OT_SUBMENU__) return;
  window.__CNMI_V522_OT_SUBMENU__=true;
  const VERSION='V522_OT_SUBMENU_MOBILE_NAVIGATION';

  function S(){
    try{return window.state || (typeof state!=='undefined'?state:{});}catch(_){return {};}
  }
  function isAdminSafe(){
    try{return typeof isAdmin==='function' && isAdmin();}catch(_){return false;}
  }
  function esc(v){
    return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  const STAFF_GROUPS=[
    {id:'duty',title:'เวร',desc:'ติดตาม · ยืนยัน',icon:'clock',items:[
      {id:'staff-track',label:'ติดตามเวร'},
      {id:'staff-confirm',label:'ยืนยันวันอยู่เวร'}
    ]},
    {id:'ot',title:'OT',desc:'ขอเพิ่ม · รายการ',icon:'ot',items:[
      {id:'staff-extra',label:'ขอ OT เพิ่ม'},
      {id:'staff-list',label:'รายการ OT ของฉัน'}
    ]},
    {id:'summary',title:'สรุป',desc:'รายละเอียด · รายเดือน',icon:'chart',items:[
      {id:'staff-details',label:'รายละเอียดเบิก'},
      {id:'staff-summary',label:'สรุปรายเดือน'}
    ]}
  ];

  const ADMIN_GROUPS=[
    {id:'duty',title:'เวรเจ้าหน้าที่',desc:'ยืนยัน · ติดตาม',icon:'clock',items:[
      {id:'admin-duty',label:'ยืนยันวันอยู่เวร'},
      {id:'tracking',label:'ติดตามเจ้าหน้าที่'}
    ]},
    {id:'ot',title:'จัดการ OT',desc:'ขอเพิ่ม · อนุมัติ',icon:'ot',items:[
      {id:'admin-extra',label:'ขอ OT เพิ่ม'},
      {id:'approve',label:'อนุมัติ OT'}
    ]},
    {id:'report',title:'รายงาน / HR',desc:'สรุป · Export',icon:'chart',items:[
      {id:'summary',label:'สรุป OT'},
      {id:'admin-details',label:'รายละเอียดเจ้าหน้าที่'},
      {id:'export',label:'Export HR'},
      {id:'history',label:'ประวัติ Export'}
    ]}
  ];

  function groups(){return isAdminSafe()?ADMIN_GROUPS:STAFF_GROUPS;}
  function groupForItem(itemId){return groups().find(g=>g.items.some(i=>i.id===itemId))||groups()[0];}
  function validGroup(id){return groups().some(g=>g.id===id);}

  function iconSvg(kind){
    const common='width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    if(kind==='clock') return `<svg ${common}><circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5v5l3.5 2"></path></svg>`;
    if(kind==='ot') return `<svg ${common}><path d="M7 3.5v17M17 3.5v17"></path><path d="M19.5 7.5H10.5a3 3 0 0 0 0 6h3a3 3 0 0 1 0 6H4.5"></path></svg>`;
    return `<svg ${common}><path d="M4 19V10"></path><path d="M10 19V5"></path><path d="M16 19v-8"></path><path d="M22 19V3"></path></svg>`;
  }

  function groupTabsHtml(selected){
    return `<div class="v522-group-tabs" role="tablist" aria-label="กลุ่มเมนูเวรและ OT">${groups().map(g=>`<button type="button" class="v522-group-btn ${g.id===selected?'active':''}" data-v522-ot-group="${esc(g.id)}" role="tab" aria-selected="${g.id===selected?'true':'false'}"><span class="v522-group-icon">${iconSvg(g.icon)}</span><span class="v522-group-copy"><b>${esc(g.title)}</b><small>${esc(g.desc)}</small></span></button>`).join('')}</div>`;
  }

  function submenuHtml(group,activeItem){
    return `<div class="v522-submenu" role="tablist" aria-label="เมนูย่อย ${esc(group.title)}">${group.items.map(i=>`<button type="button" class="v522-submenu-btn ${i.id===activeItem?'active':''}" data-v369-ot-menu="${esc(i.id)}" role="tab" aria-selected="${i.id===activeItem?'true':'false'}">${esc(i.label)}</button>`).join('')}</div>`;
  }

  function activeItemFromMenu(menu){
    return String(menu.querySelector('.v369-menu-btn.active,[data-v369-ot-menu][aria-selected="true"]')?.getAttribute('data-v369-ot-menu') || S()?.otMenuV369 || '');
  }

  function updateTopCopy(page){
    const head=page.querySelector('.v369-ot-menu-head');
    if(!head) return;
    const h=head.querySelector('h3');
    if(h) h.textContent=isAdminSafe()?'เวร / OT / HR':'เวร / OT ของฉัน';
    const hint=head.querySelector('.hint');
    if(hint){
      hint.textContent=isAdminSafe()?'เลือกเดือน แล้วเลือกกลุ่มงาน':'เลือกเดือน แล้วเลือกสิ่งที่ต้องการทำ';
      hint.classList.add('v522-top-hint');
    }
    const month=head.querySelector('.v369-month-label');
    if(month){
      for(const node of month.childNodes){
        if(node.nodeType===Node.TEXT_NODE && String(node.nodeValue||'').trim()){
          node.nodeValue='เดือน ';
          break;
        }
      }
    }
  }

  function renderGroupedMenu(page,forcedGroup){
    if(!page) return;
    const menu=page.querySelector('.v369-menu-grid');
    if(!menu) return;
    if(menu.dataset.v522Grouped==='1' && !forcedGroup){
      updateTopCopy(page);
      return;
    }
    const activeItem=activeItemFromMenu(menu);
    const activeGroup=groupForItem(activeItem);
    const stored=String(forcedGroup || S()?.otGroupV522 || '');
    const selected=validGroup(stored)?stored:activeGroup.id;
    const selectedGroup=groups().find(g=>g.id===selected)||activeGroup;
    S().otGroupV522=selectedGroup.id;

    menu.classList.add('v522-grouped-menu');
    menu.dataset.v522Grouped='1';
    menu.innerHTML=groupTabsHtml(selectedGroup.id)+submenuHtml(selectedGroup,activeItem);

    const content=page.querySelector('.v369-ot-content');
    const browsingDifferent=selectedGroup.id!==activeGroup.id;
    if(content){
      content.classList.toggle('v522-await-submenu',browsingDifferent);
      let chooser=page.querySelector('.v522-submenu-chooser');
      if(browsingDifferent){
        if(!chooser){
          chooser=document.createElement('div');
          chooser.className='v522-submenu-chooser';
          content.parentNode.insertBefore(chooser,content);
        }
        chooser.innerHTML=`<span class="v522-chooser-icon">${iconSvg(selectedGroup.icon)}</span><span><b>${esc(selectedGroup.title)}</b><small>เลือกเมนูย่อยด้านบนเพื่อเปิดรายการ</small></span>`;
      }else if(chooser){
        chooser.remove();
      }
    }
    updateTopCopy(page);
  }

  function decorateVersion(){if(window.__CNMI_V542_VERSION_OWNER__) return;
    const chip=document.querySelector('.v521-version-chip,.v520-version-chip');
    if(chip){chip.textContent !== 'v710' && (chip.textContent='v710');chip.title !== 'Staff Planner v710 · Performance & Modular Runtime' && (chip.title='Staff Planner v710 · Performance & Modular Runtime');chip.classList.add('v522-version-chip');}
  }

  function apply(root=document){
    decorateVersion();
    const page=(root.matches?.('.v369-ot-page')?root:root.querySelector?.('.v369-ot-page')) || document.querySelector('.v369-ot-page');
    if(page) renderGroupedMenu(page);
  }

  document.addEventListener('click',function(e){
    const groupBtn=e.target?.closest?.('[data-v522-ot-group]');
    if(groupBtn){
      e.preventDefault();
      e.stopPropagation();
      const id=String(groupBtn.getAttribute('data-v522-ot-group')||'');
      if(!validGroup(id)) return;
      S().otGroupV522=id;
      const page=groupBtn.closest('.v369-ot-page');
      renderGroupedMenu(page,id);
      const submenu=page?.querySelector('.v522-submenu');
      if(submenu && window.matchMedia('(max-width:760px)').matches){
        requestAnimationFrame(()=>submenu.scrollIntoView({block:'nearest',behavior:'smooth'}));
      }
      return;
    }
    const sub=e.target?.closest?.('[data-v369-ot-menu]');
    if(sub){
      const item=String(sub.getAttribute('data-v369-ot-menu')||'');
      const g=groupForItem(item);
      if(g) S().otGroupV522=g.id;
    }
  },true);

  let queued=false;
  function queue(){
    if(queued) return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;apply(document);});
  }

  const start=()=>{
    apply(document);
    const target=document.getElementById('pageContent')||document.body;
    const observer=window.cnmiPerf.observe("patch-v522-ot-submenu-mobile-navigation.js",mutations=>{
      for(const m of mutations){
        if(m.addedNodes?.length){queue();break;}
      }
    });
    observer.observe(target,{childList:true,subtree:true});
    window.addEventListener('hashchange',queue);
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();

  window.cnmiV522={version:VERSION,apply,renderGroupedMenu};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v522-ot-submenu-mobile-navigation.js", error); }
;

/* Original source: patch-v523-sidebar-tree-submenu.js */
try {
/* CNMI Staff Planner V523 — Sidebar Tree Submenu
   Moves OT navigation out of page cards into the sidebar tree. UI/navigation only. */
(function(){
  'use strict';
  if(window.__CNMI_V523_SIDEBAR_SUBMENU__) return;
  window.__CNMI_V523_SIDEBAR_SUBMENU__=true;
  const VERSION='V523_SIDEBAR_TREE_SUBMENU';
  const SIDEBAR_OPEN_KEY='cnmi-sidebar-tree-open-id';
  function getOpenTree(){try{if(window.cnmiV542SidebarOwner?.getOpenTree)return window.cnmiV542SidebarOwner.getOpenTree();return sessionStorage.getItem(SIDEBAR_OPEN_KEY)||'';}catch(_){return '';} }
  function setOpenTree(id){try{if(window.cnmiV542SidebarOwner?.setOpenTree){window.cnmiV542SidebarOwner.setOpenTree(id);return;}if(id)sessionStorage.setItem(SIDEBAR_OPEN_KEY,id);else sessionStorage.removeItem(SIDEBAR_OPEN_KEY);}catch(_){} }
  function announceOpenTree(id){setOpenTree(id);try{window.dispatchEvent(new CustomEvent('cnmi:sidebar-tree-open',{detail:{id}}));}catch(_){} }

  function S(){
    try{return window.state || (typeof state!=='undefined'?state:{});}catch(_){return {};}
  }
  function isAdminSafe(){
    try{return typeof isAdmin==='function' && isAdmin();}catch(_){return false;}
  }
  function esc(v){
    return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  const STAFF_ITEMS=[
    ['staff-track','ติดตามเวรของฉัน','track'],
    ['staff-confirm','ยืนยันวันอยู่เวร','confirm'],
    ['staff-extra','ขอ OT เพิ่ม / ปั่นเลือด','plus'],
    ['staff-list','รายการ OT ของฉัน','list'],
    ['staff-details','รายละเอียดเบิก','detail'],
    ['staff-summary','สรุปรายเดือน','summary']
  ];
  const ADMIN_ITEMS=[
    ['admin-duty','ยืนยันเวรแทนเจ้าหน้าที่','confirm'],
    ['admin-extra','ขอ OT เพิ่มแทนเจ้าหน้าที่','plus'],
    ['tracking','ติดตามเจ้าหน้าที่','track'],
    ['approve','อนุมัติ OT','approve'],
    ['summary','สรุป OT รายเดือน','summary'],
    ['admin-details','รายละเอียด OT เจ้าหน้าที่','detail'],
    ['export','Export HR','export'],
    ['history','ประวัติ Export','history']
  ];
  function items(){return isAdminSafe()?ADMIN_ITEMS:STAFF_ITEMS;}
  function validItem(id){return items().some(([x])=>x===id);}
  function defaultItem(){return isAdminSafe()?'admin-duty':'staff-track';}
  function activeItem(){
    const current=String(S()?.otMenuV369||'');
    return validItem(current)?current:defaultItem();
  }
  function groupFor(id){
    if(isAdminSafe()){
      if(['admin-duty','tracking'].includes(id)) return 'duty';
      if(['admin-extra','approve'].includes(id)) return 'ot';
      return 'report';
    }
    if(['staff-track','staff-confirm'].includes(id)) return 'duty';
    if(['staff-extra','staff-list'].includes(id)) return 'ot';
    return 'summary';
  }
  function icon(kind){
    const attrs='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    const map={
      track:`<svg ${attrs}><circle cx="12" cy="12" r="8"></circle><path d="M12 8v4l3 2"></path></svg>`,
      confirm:`<svg ${attrs}><path d="M5 12.5 9.2 17 19 7"></path></svg>`,
      plus:`<svg ${attrs}><path d="M12 5v14M5 12h14"></path></svg>`,
      list:`<svg ${attrs}><path d="M9 6h10M9 12h10M9 18h10"></path><path d="M5 6h.01M5 12h.01M5 18h.01"></path></svg>`,
      detail:`<svg ${attrs}><rect x="4" y="3.5" width="16" height="17" rx="2"></rect><path d="M8 8h8M8 12h8M8 16h5"></path></svg>`,
      summary:`<svg ${attrs}><path d="M5 19V10M12 19V5M19 19v-7"></path></svg>`,
      approve:`<svg ${attrs}><circle cx="12" cy="12" r="8"></circle><path d="M8.5 12.2 11 14.7 15.8 9.8"></path></svg>`,
      export:`<svg ${attrs}><path d="M12 3v11"></path><path d="m8 10 4 4 4-4"></path><path d="M5 18h14"></path></svg>`,
      history:`<svg ${attrs}><path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"></path><path d="M4 4v4.5h4.5"></path><path d="M12 8v4l2.5 1.5"></path></svg>`
    };
    return map[kind]||map.list;
  }

  function submenuHtml(open){
    const active=activeItem();
    return `<div class="v523-nav-submenu ${open?'open':''}" data-v523-submenu aria-hidden="${open?'false':'true'}">
      ${items().map(([id,label,kind])=>`<button type="button" class="v523-subitem ${id===active && S().page==='ot'?'active':''}" data-v523-ot-item="${esc(id)}" aria-current="${id===active && S().page==='ot'?'page':'false'}"><span class="v523-branch-icon">${icon(kind)}</span><span>${esc(label)}</span></button>`).join('')}
    </div>`;
  }

  function decorateVersion(){if(window.__CNMI_V542_VERSION_OWNER__) return;
    const chip=document.querySelector('.v522-version-chip,.v521-version-chip,.v520-version-chip');
    if(chip){chip.textContent !== 'v710' && (chip.textContent='v710');chip.title !== 'Staff Planner v710 · Performance & Modular Runtime' && (chip.title='Staff Planner v710 · Performance & Modular Runtime');chip.classList.add('v523-version-chip');}
  }

  function installTree(){
    decorateVersion();
    const nav=document.getElementById('mainNav');
    if(!nav) return;
    const otBtn=nav.querySelector('.nav-btn[data-page="ot"]');
    if(!otBtn) return;
    if(otBtn.closest('.v523-nav-tree')){
      refreshTree();
      return;
    }
    const wasOpen = S().page==='ot' || getOpenTree()==='ot';
    const tree=document.createElement('div');
    tree.className='v523-nav-tree';
    tree.dataset.v523Tree='ot';
    tree.innerHTML=`<button type="button" class="nav-btn v523-nav-parent ${S().page==='ot'?'active':''}" data-v523-submenu-toggle="ot" aria-expanded="${wasOpen?'true':'false'}">
      <span class="nav-emoji">⏱️</span><span class="v523-parent-label">ลงชื่ออยู่เวร / ขอ OT เพิ่ม</span><span class="v523-caret" aria-hidden="true">›</span>
    </button>${submenuHtml(wasOpen)}`;
    otBtn.replaceWith(tree);
  }

  function refreshTree(){
    const tree=document.querySelector('.v523-nav-tree');
    if(!tree) return;
    const parent=tree.querySelector('.v523-nav-parent');
    const sub=tree.querySelector('.v523-nav-submenu');
    const openId=getOpenTree();
    const shouldOpen = window.__CNMI_V542_NAV_OWNER__ ? openId==='ot' : (openId ? openId==='ot' : S().page==='ot');
    if(parent){
      parent.classList.toggle('active',S().page==='ot');
      parent.setAttribute('aria-expanded',shouldOpen?'true':'false');
    }
    if(sub){
      sub.classList.toggle('open',shouldOpen);
      sub.setAttribute('aria-hidden',shouldOpen?'false':'true');
      sub.querySelectorAll('[data-v523-ot-item]').forEach(btn=>{
        const active=S().page==='ot' && btn.dataset.v523OtItem===activeItem();
        btn.classList.toggle('active',active);
        btn.setAttribute('aria-current',active?'page':'false');
      });
    }
  }

  function compactOtTopCard(){
    const page=document.querySelector('.v369-ot-page');
    if(!page) return;
    page.classList.add('v523-sidebar-driven');
    const top=page.querySelector('.v369-ot-menu-card');
    if(top) top.classList.add('v523-month-only-card');
    const selected=activeItem();
    const g=groupFor(selected);
    S().otGroupV522=g;
  }

  function apply(){
    if(!window.__CNMI_V542_NAV_OWNER__ && S().page==='ot' && !getOpenTree()) announceOpenTree('ot');
    installTree();
    refreshTree();
    compactOtTopCard();
  }

  const oldRenderNav=window.renderNav || (typeof renderNav==='function'?renderNav:null);
  if(oldRenderNav && !oldRenderNav.__v523Wrapped){
    const wrapped=function renderNavV523(){
      const result=oldRenderNav.apply(this,arguments);
      requestAnimationFrame(apply);
      return result;
    };
    wrapped.__v523Wrapped=true;
    try{window.renderNav=renderNav=wrapped;}catch(_){window.renderNav=wrapped;}
  }

  document.addEventListener('click',function(e){
    const toggle=e.target?.closest?.('[data-v523-submenu-toggle]');
    if(toggle){
      e.preventDefault();
      e.stopPropagation();
      const tree=toggle.closest('.v523-nav-tree');
      const sub=tree?.querySelector('.v523-nav-submenu');
      const open=toggle.getAttribute('aria-expanded')!=='true';
      toggle.setAttribute('aria-expanded',open?'true':'false');
      sub?.classList.toggle('open',open);
      sub?.setAttribute('aria-hidden',open?'false':'true');
      sessionStorage.setItem('cnmi-v523-ot-open',open?'1':'0');
      if(open) announceOpenTree('ot');
      else if(getOpenTree()==='ot') setOpenTree('');
      return;
    }
    const item=e.target?.closest?.('[data-v523-ot-item]');
    if(item){
      e.preventDefault();
      e.stopPropagation();
      const id=String(item.dataset.v523OtItem||'');
      if(!validItem(id)) return;
      S().otMenuV369=id;
      S().otGroupV522=groupFor(id);
      S().page='ot';
      sessionStorage.setItem('cnmi-v523-ot-open','1');
      announceOpenTree('ot');
      const sidebar=document.getElementById('sidebar');
      if(sidebar && window.matchMedia('(max-width:820px)').matches){
        sidebar.classList.remove('open');
        document.body.classList.remove('sidebar-open');
      }
      try{renderPage();}catch(_){try{window.renderPage?.();}catch(__){}}
      return;
    }
  },true);


  window.addEventListener('cnmi:sidebar-tree-open',function(e){
    const id=String(e?.detail?.id||'');
    if(id==='ot') return;
    const tree=document.querySelector('.v523-nav-tree');
    const parent=tree?.querySelector('.v523-nav-parent');
    const sub=tree?.querySelector('.v523-nav-submenu');
    parent?.setAttribute('aria-expanded','false');
    sub?.classList.remove('open');
    sub?.setAttribute('aria-hidden','true');
    try{sessionStorage.setItem('cnmi-v523-ot-open','0');}catch(_){}
  });

  let queued=false;
  function queue(){
    if(queued) return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;apply();});
  }
  const start=()=>{
    apply();
    const nav=document.getElementById('mainNav');
    if(nav){
      window.cnmiPerf.observe("patch-v523-sidebar-tree-submenu.js",muts=>{
        for(const m of muts){if(m.addedNodes?.length){queue();break;}}
      }).observe(nav,{childList:true,subtree:true});
    }
    const content=document.getElementById('pageContent');
    if(content){
      window.cnmiPerf.observe("patch-v523-sidebar-tree-submenu.js",muts=>{
        for(const m of muts){if(m.addedNodes?.length){queue();break;}}
      }).observe(content,{childList:true,subtree:true});
    }
    window.addEventListener('hashchange',queue);
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();

  window.cnmiV523={version:VERSION,apply,installTree};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v523-sidebar-tree-submenu.js", error); }
;

/* Original source: patch-v524-unified-sidebar-tree-navigation.js */
try {
/* CNMI Staff Planner V524 — Unified Sidebar Tree Navigation
 * Extends the V523 sidebar-tree pattern across the app where a screen is really
 * a collection of separate tasks/pages. Filters and data-view controls remain in-page.
 * UI/navigation only. No DB/schema/business-rule changes.
 */
(function(){
  'use strict';
  if(window.__CNMI_V524_UNIFIED_TREE_NAV__) return;
  window.__CNMI_V524_UNIFIED_TREE_NAV__=true;
  const VERSION='V524_UNIFIED_SIDEBAR_TREE_NAVIGATION';
  const SIDEBAR_OPEN_KEY='cnmi-sidebar-tree-open-id';
  function getOpenTree(){try{if(window.cnmiV542SidebarOwner?.getOpenTree)return window.cnmiV542SidebarOwner.getOpenTree();return sessionStorage.getItem(SIDEBAR_OPEN_KEY)||'';}catch(_){return '';} }
  function setOpenTree(id){try{if(window.cnmiV542SidebarOwner?.setOpenTree){window.cnmiV542SidebarOwner.setOpenTree(id);return;}if(id)sessionStorage.setItem(SIDEBAR_OPEN_KEY,id);else sessionStorage.removeItem(SIDEBAR_OPEN_KEY);}catch(_){} }
  function announceOpenTree(id){setOpenTree(id);try{window.dispatchEvent(new CustomEvent('cnmi:sidebar-tree-open',{detail:{id}}));}catch(_){} }

  function S(){
    try{return window.state || (typeof state!=='undefined'?state:{});}catch(_){return window.state||{};}
  }
  function isAdminSafe(){
    try{return typeof isAdmin==='function' && isAdmin();}catch(_){return false;}
  }
  function isPhysicianSafe(){
    const s=S(),p=s?.profile||(s?.staff||[]).find(x=>String(x.id)===String(typeof currentStaffId==='function'?currentStaffId():''));
    if(!p)return false;
    try{if(window.cnmiPersonTypeV516?.isPhysician)return !!window.cnmiPersonTypeV516.isPhysician(p);}catch(_){ }
    return [p.staff_type,p.position,p.role].some(v=>/^(แพทย์|หมอ|physician|doctor)/i.test(String(v||'').trim()));
  }
  function esc(v){
    return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function page(){return String(S()?.page||'');}
  function ssGet(key,fallback=''){
    try{return sessionStorage.getItem(key)||fallback;}catch(_){return fallback;}
  }
  function ssSet(key,value){try{sessionStorage.setItem(key,String(value));}catch(_){}}
  function closeMobileSidebar(){
    if(!window.matchMedia('(max-width:820px)').matches) return;
    const sidebar=document.getElementById('sidebar');
    sidebar?.classList.remove('open');
    document.body.classList.remove('sidebar-open');
  }
  function icon(kind){
    const attrs='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    const map={
      add:`<svg ${attrs}><path d="M12 5v14M5 12h14"></path></svg>`,
      search:`<svg ${attrs}><circle cx="11" cy="11" r="6"></circle><path d="m16 16 4 4"></path></svg>`,
      history:`<svg ${attrs}><path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"></path><path d="M4 4v4.5h4.5"></path><path d="M12 8v4l2.5 1.5"></path></svg>`,
      list:`<svg ${attrs}><path d="M9 6h10M9 12h10M9 18h10"></path><path d="M5 6h.01M5 12h.01M5 18h.01"></path></svg>`,
      calendar:`<svg ${attrs}><rect x="4" y="5" width="16" height="15" rx="2"></rect><path d="M8 3v4M16 3v4M4 9h16"></path></svg>`,
      trade:`<svg ${attrs}><path d="M7 7h10l-2.5-2.5M17 17H7l2.5 2.5"></path><path d="M17 7v4M7 17v-4"></path></svg>`,
      day:`<svg ${attrs}><rect x="4" y="4" width="16" height="16" rx="2"></rect><path d="M8 9h8M8 13h4"></path></svg>`,
      month:`<svg ${attrs}><rect x="3.5" y="5" width="17" height="15" rx="2"></rect><path d="M7 3v4M17 3v4M3.5 9h17M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01"></path></svg>`,
      check:`<svg ${attrs}><path d="M5 12.5 9.2 17 19 7"></path></svg>`,
      pending:`<svg ${attrs}><circle cx="12" cy="12" r="8"></circle><path d="M12 8v4l3 2"></path></svg>`,
      person:`<svg ${attrs}><circle cx="12" cy="8" r="3"></circle><path d="M5.5 19c.8-3.3 3-5 6.5-5s5.7 1.7 6.5 5"></path></svg>`,
      settings:`<svg ${attrs}><circle cx="12" cy="12" r="3"></circle><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1A8 8 0 0 0 15 6l-.3-2.6h-4L10.4 6a8 8 0 0 0-1.5.9l-2.4-1-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.4-1A8 8 0 0 0 10.4 18l.3 2.6h4L15 18a8 8 0 0 0 1.5-.9l2.4 1 2-3.4-2-1.5c.1-.4.1-.7.1-1.2Z"></path></svg>`,
      trainee:`<svg ${attrs}><path d="m3 9 9-5 9 5-9 5-9-5Z"></path><path d="M7 12.5V17c3 2 7 2 10 0v-4.5"></path></svg>`
    };
    return map[kind]||map.list;
  }

  function currentLeaveView(){
    if(S()?.editingLeaveId) return 'form';
    return String(S()?.v524LeaveView||ssGet('cnmi-v524-leave-view','form')||'form');
  }
  function currentActivityView(){
    if(S()?.editingActivityId) return 'create';
    return String(S()?.v524ActivityView||ssGet('cnmi-v524-activity-view','create')||'create');
  }
  function currentInternView(){
    return String(S()?.v524InternView||ssGet('cnmi-v524-intern-view','add')||'add');
  }
  function currentProfileView(){
    return String(S()?.v524ProfileView||ssGet('cnmi-v524-profile-view','profile')||'profile');
  }
  function currentUsersView(){
    return String(S()?.v524UsersView||ssGet('cnmi-v524-users-view','manage')||'manage');
  }
  function currentPhysicianView(){
    return String(S()?.v524PhysicianView||ssGet('cnmi-v524-physician-view','daytime')||'daytime');
  }

  function defs(){
    const admin=isAdminSafe();
    return [
      {
        id:'leave', anchor:'leave', members:['leave'], label:'ลา / ไม่รับเวร', emoji:'🌿',
        active:()=>page()==='leave',
        children:[
          {key:'leave-form',label:'บันทึกลา / ไม่รับเวร',kind:'add',page:'leave',viewKey:'leave',view:'form'},
          {key:'leave-history',label:admin?'รายการลาของทุกคน':'ประวัติการลาของฉัน',kind:'history',page:'leave',viewKey:'leave',view:'history'}
        ]
      },
      {
        id:'profile', anchor:'myProfile', members:['myProfile'], label:'ข้อมูลส่วนตัว', emoji:'👤',
        active:()=>page()==='myProfile',
        children:[
          {key:'profile-main',label:'ข้อมูลและขอแก้ไข',kind:'person',page:'myProfile',viewKey:'profile',view:'profile'},
          {key:'profile-history',label:'คำขอล่าสุดของฉัน',kind:'history',page:'myProfile',viewKey:'profile',view:'requests'}
        ]
      },
      {
        id:'activities', anchor:'activities', members:['activities','myTraining'], label:'กิจกรรม / อบรม', emoji:'🗂️',
        active:()=>['activities','myTraining'].includes(page()),
        children:[
          {key:'activity-create',label:'เพิ่มกิจกรรม',kind:'add',page:'activities',viewKey:'activity',view:'create'},
          {key:'activity-search',label:'ค้นหากิจกรรม',kind:'search',page:'activities',viewKey:'activity',view:'search'},
          {key:'my-training',label:'รายการอบรมของฉัน',kind:'list',page:'myTraining',requiresNav:'myTraining'}
        ]
      },
      {
        id:'roster', anchor:'schedule', members:['schedule','tradeRequests','doctorRosterStaff'], label:'ตารางเวร', emoji:'📋',
        active:()=>['schedule','tradeRequests','doctorRosterStaff'].includes(page()),
        children:[
          {key:'roster-view',label:'ตารางเวรประจำเดือน',kind:'calendar',page:'schedule',requiresNav:'schedule'},
          {key:'roster-trade',label:'คำขอขายเวร (เจ้าหน้าที่)',kind:'trade',page:'tradeRequests',requiresNav:'tradeRequests'},
          {key:'roster-doctor',label:'ตารางเวร(แพทย์)ประจำเดือน',kind:'calendar',page:'doctorRosterStaff'}
        ]
      },
      {
        id:'positions-staff', anchor:'positionMonthView', members:['positionMonthView','positions'], label:'ตำแหน่งกลางวัน', emoji:'🧪',
        active:()=>['positionMonthView','positions'].includes(page()),
        children:[
          {key:'positions-day',label:'รายวัน',kind:'day',page:'positions',requiresNav:'positions'},
          {key:'positions-month',label:'รายเดือน',kind:'month',page:'positionMonthView',requiresNav:'positionMonthView'}
        ]
      },
      {
        id:'hr', anchor:'hr', members:['hr','hrSummary'], label:'ตรวจสอบ HR', emoji:'🧾', adminOnly:true,
        active:()=>['hr','hrSummary'].includes(page()),
        children:[
          {key:'hr-pending',label:'รอตรวจสอบ',kind:'pending',page:'hr',requiresNav:'hr'},
          {key:'hr-done',label:'ตรวจสอบแล้ว',kind:'check',page:'hrSummary',requiresNav:'hrSummary'}
        ]
      },
      {
        id:'positions-admin', anchor:'positionMonth', members:['positionMonth','positionManagement','internManagement'], label:'ตำแหน่งกลางวัน', emoji:'🧩', adminOnly:true,
        active:()=>['positionMonth','positionManagement','internManagement'].includes(page()),
        children:[
          {key:'position-plan',label:'จัดตำแหน่งรายเดือน',kind:'month',page:'positionMonth',requiresNav:'positionMonth'},
          {key:'position-master',label:'จัดการตำแหน่งหลัก',kind:'settings',page:'positionManagement',requiresNav:'positionManagement'},
          // v700: one training workspace. Old /intern?section=mentor/registry/history deep links remain readable.
          {key:'intern-add',label:'ทะเบียนผู้ฝึก',kind:'trainee',page:'internManagement',viewKey:'intern',view:'add',requiresNav:'internManagement'}
        ]
      },
      {
        id:'physician', anchor:'physicianConsult', members:['physicianConsult'], label:'ตารางแพทย์ Consult', emoji:'🩺', adminOnly:!isPhysicianSafe(),
        active:()=>page()==='physicianConsult',
        children:[
          {key:'physician-daytime',label:'ในเวลา จ.–ศ.',kind:'calendar',page:'physicianConsult',viewKey:'physician',view:'daytime'},
          {key:'physician-oncall',label:'นอกเวลา / วันหยุด',kind:'pending',page:'physicianConsult',viewKey:'physician',view:'oncall'},
          {key:'physician-override',label:'แก้เฉพาะวัน',kind:'settings',page:'physicianConsult',viewKey:'physician',view:'override'},
          {key:'physician-list',label:'รายการที่บันทึก',kind:'list',page:'physicianConsult',viewKey:'physician',view:'list'}
        ]
      },
      {
        id:'users', anchor:'users', members:['users'], label:'ผู้ใช้งานและสิทธิ์', emoji:'👥', adminOnly:true,
        active:()=>page()==='users',
        children:[
          {key:'users-manage',label:'จัดการเจ้าหน้าที่',kind:'person',page:'users',viewKey:'users',view:'manage'},
          {key:'users-add',label:'เพิ่มผู้ใช้งานใหม่',kind:'add',page:'users',viewKey:'users',view:'add'}
        ]
      },
      {
        id:'profile-requests', anchor:'profileRequests', members:['profileRequests','profileRequestSummary'], label:'แก้ไขข้อมูล Staff', emoji:'📝', adminOnly:true,
        active:()=>['profileRequests','profileRequestSummary'].includes(page()),
        children:[
          {key:'profile-pending',label:'คำขอรออนุมัติ',kind:'pending',page:'profileRequests',requiresNav:'profileRequests'},
          {key:'profile-history',label:'ประวัติคำขอ',kind:'history',page:'profileRequestSummary',requiresNav:'profileRequestSummary'}
        ]
      }
    ].filter(d=>!d.adminOnly||admin);
  }

  function navHas(id){return !!document.querySelector(`#mainNav .nav-btn[data-page="${CSS.escape(id)}"]`);}
  function childAvailable(child){return !child.requiresNav || navHas(child.requiresNav);}
  function activeChild(def,child){
    if(page()!==child.page) return false;
    if(child.viewKey==='leave') return currentLeaveView()===child.view;
    if(child.viewKey==='activity') return currentActivityView()===child.view;
    if(child.viewKey==='intern') return currentInternView()===child.view;
    if(child.viewKey==='profile') return currentProfileView()===child.view;
    if(child.viewKey==='users') return currentUsersView()===child.view;
    if(child.viewKey==='physician') return currentPhysicianView()===child.view;
    return true;
  }
  function openKey(id){return `cnmi-v524-tree-${id}-open`;}
  function shouldOpen(def){
    const openId=getOpenTree();
    if(window.__CNMI_V542_NAV_OWNER__) return openId===`v524:${def.id}`;
    if(openId) return openId===`v524:${def.id}`;
    const activeDef=defs().find(d=>!!d.active?.());
    return !!activeDef && activeDef.id===def.id;
  }

  function treeHtml(def,children){
    const open=shouldOpen(def);
    return `<button type="button" class="nav-btn v524-nav-parent ${def.active?.()?'active':''}" data-v524-tree-toggle="${esc(def.id)}" aria-expanded="${open?'true':'false'}">
      <span class="nav-emoji">${def.emoji}</span><span class="v524-parent-label">${esc(def.label)}</span><span class="v524-caret" aria-hidden="true">›</span>
    </button>
    <div class="v524-nav-submenu ${open?'open':''}" data-v524-tree-submenu="${esc(def.id)}" aria-hidden="${open?'false':'true'}">
      ${children.map(c=>`<button type="button" class="v524-subitem ${activeChild(def,c)?'active':''}" data-v524-tree-item="${esc(def.id)}" data-v524-child-key="${esc(c.key)}" aria-current="${activeChild(def,c)?'page':'false'}"><span class="v524-branch-icon">${icon(c.kind)}</span><span>${esc(c.label)}</span></button>`).join('')}
    </div>`;
  }

  function installTree(def){
    const nav=document.getElementById('mainNav');
    if(!nav) return;
    let existing=nav.querySelector(`.v524-nav-tree[data-v524-tree="${CSS.escape(def.id)}"]`);
    if(existing){refreshTree(def,existing);return;}
    const buttons=def.members.map(id=>nav.querySelector(`.nav-btn[data-page="${CSS.escape(id)}"]`)).filter(Boolean);
    const anchor=nav.querySelector(`.nav-btn[data-page="${CSS.escape(def.anchor)}"]`)||buttons[0];
    const children=def.children.filter(childAvailable);
    if(!anchor || children.length<2) return;
    const tree=document.createElement('div');
    tree.className='v524-nav-tree';
    tree.dataset.v524Tree=def.id;
    tree.innerHTML=treeHtml(def,children);
    anchor.replaceWith(tree);
    buttons.filter(b=>b!==anchor).forEach(b=>b.remove());
  }

  function refreshTree(def,tree){
    const parent=tree.querySelector('.v524-nav-parent');
    const sub=tree.querySelector('.v524-nav-submenu');
    const open=shouldOpen(def);
    parent?.classList.toggle('active',!!def.active?.());
    parent?.setAttribute('aria-expanded',open?'true':'false');
    sub?.classList.toggle('open',open);
    sub?.setAttribute('aria-hidden',open?'false':'true');
    sub?.querySelectorAll('[data-v524-child-key]').forEach(btn=>{
      const c=def.children.find(x=>x.key===btn.dataset.v524ChildKey);
      const active=!!c&&activeChild(def,c);
      btn.classList.toggle('active',active);
      btn.setAttribute('aria-current',active?'page':'false');
    });
  }

  function decorateVersion(){if(window.__CNMI_V542_VERSION_OWNER__) return;
    const chip=document.querySelector('.v523-version-chip,.v522-version-chip,.v521-version-chip,.v520-version-chip');
    if(chip){chip.textContent !== 'v710' && (chip.textContent='v710');chip.title !== 'Staff Planner v710 · Performance & Modular Runtime' && (chip.title='Staff Planner v710 · Performance & Modular Runtime');chip.classList.add('v524-version-chip');}
  }

  function applyLeaveSubview(){
    if(page()!=='leave') return;
    const form=document.getElementById('leaveForm');
    const formCard=form?.closest('.card');
    const listCard=document.querySelector('#pageContent .leave-list-card');
    if(!formCard||!listCard) return;
    const grid=formCard.parentElement;
    if(!grid) return;
    const view=currentLeaveView();
    S().v524LeaveView=view;
    grid.classList.add('v524-single-view-layout','v524-leave-layout');
    formCard.classList.add('v524-leave-form-panel');
    listCard.classList.add('v524-leave-history-panel');
    formCard.classList.toggle('v524-panel-hidden',view!=='form');
    listCard.classList.toggle('v524-panel-hidden',view!=='history');
    const subtitle=document.getElementById('pageSubtitle');
    if(subtitle) subtitle.textContent=view==='history'?(isAdminSafe()?'รายการลาและไม่รับเวรของทุกคน':'ประวัติลาและไม่รับเวรของฉัน'):'บันทึกหรือแก้ไขรายการลา / ไม่รับเวร';
  }

  function applyActivitySubview(){
    if(page()!=='activities') return;
    const form=document.getElementById('activityForm');
    const formCard=form?.closest('.card');
    const layout=formCard?.parentElement?.classList?.contains('v397-activities-layout')?formCard.parentElement:document.querySelector('#pageContent .v397-activities-layout');
    const listCard=layout?.querySelector('.activity-list-card,.v397-all-activities');
    if(!layout||!formCard||!listCard||formCard===listCard) return;
    const view=currentActivityView();
    S().v524ActivityView=view;
    layout.classList.add('v524-single-view-layout','v524-activity-layout');
    formCard.classList.add('v524-activity-create-panel');
    listCard.classList.add('v524-activity-search-panel');
    formCard.classList.toggle('v524-panel-hidden',view!=='create');
    listCard.classList.toggle('v524-panel-hidden',view!=='search');
    const subtitle=document.getElementById('pageSubtitle');
    if(subtitle) subtitle.textContent=view==='search'?'ค้นหา ดู และแก้ไขกิจกรรมย้อนหลัง':'เพิ่มหรือแก้ไขกิจกรรมหน่วยงาน';
  }

  function applyProfileSubview(){
    if(page()!=='myProfile') return;
    const form=document.getElementById('profileChangeForm');
    const main=form?.closest('.card');
    const root=main?.parentElement;
    if(!root||!main) return;
    const cards=[...root.children].filter(el=>el.classList?.contains('card'));
    const requests=cards.find(card=>card!==main && /คำขอล่าสุดของฉัน/.test(String(card.textContent||'')));
    if(!requests) return;
    const view=currentProfileView();S().v524ProfileView=view;
    root.classList.add('v524-single-view-layout','v524-profile-layout');
    main.classList.add('v524-profile-main-panel');requests.classList.add('v524-profile-requests-panel');
    main.classList.toggle('v524-panel-hidden',view!=='profile');
    requests.classList.toggle('v524-panel-hidden',view!=='requests');
    const subtitle=document.getElementById('pageSubtitle');
    if(subtitle) subtitle.textContent=view==='requests'?'ติดตามคำขอแก้ไขข้อมูลของฉัน':'ดูข้อมูลและส่งคำขอแก้ไข';
  }

  function applyUsersSubview(){
    if(page()!=='users') return;
    const root=document.querySelector('#pageContent .users-page-v49');
    if(!root) return;
    const addPanel=root.querySelector('.v479-new-user-panel');
    const managePanels=[...root.children].filter(el=>el.classList?.contains('card') && el!==addPanel);
    if(!addPanel||!managePanels.length) return;
    const view=currentUsersView();S().v524UsersView=view;
    root.classList.add('v524-users-layout');
    managePanels.forEach(el=>el.classList.toggle('v524-panel-hidden',view!=='manage'));
    addPanel.classList.toggle('v524-panel-hidden',view!=='add');
    if(view==='add'){
      const details=addPanel.querySelector('details.add-user-details');if(details) details.open=true;
    }
    const subtitle=document.getElementById('pageSubtitle');
    if(subtitle) subtitle.textContent=view==='add'?'สร้างบัญชีเจ้าหน้าที่ใหม่':'แก้ไขข้อมูล สิทธิ์ และสถานะเจ้าหน้าที่';
  }

  function applyPhysicianSubview(){
    if(page()!=='physicianConsult') return;
    const root=document.querySelector('#pageContent .v452-admin-page');
    if(!root) return;
    const view=currentPhysicianView();S().v524PhysicianView=view;
    root.classList.add('v524-physician-single-view');
    const day=root.querySelector('#v452DaytimeForm');
    const oncall=root.querySelector('#v452OncallForm');
    const override=root.querySelector('#v452OverrideForm');
    const list=[...root.querySelectorAll(':scope > .card')].find(card=>/รายการที่บันทึกแล้ว/.test(String(card.textContent||'')));
    const panels={daytime:day,oncall,override,list};
    Object.entries(panels).forEach(([key,el])=>el?.classList.toggle('v524-panel-hidden',key!==view));
    const formGrid=root.querySelector('.v452-form-grid');
    if(formGrid){
      formGrid.classList.add('v524-physician-grid');
      formGrid.classList.toggle('v524-grid-hidden',!['daytime','oncall'].includes(view));
    }
    const intro=root.querySelector('.v452-intro');
    if(intro) intro.classList.add('v524-physician-intro');
    const subtitle=document.getElementById('pageSubtitle');
    const labels={daytime:'กำหนดแพทย์ในเวลา จ.–ศ.',oncall:'กำหนดแพทย์นอกเวลา / วันหยุด',override:'แก้ตารางแพทย์เฉพาะวัน',list:'รายการตารางแพทย์ที่บันทึกแล้ว'};
    if(subtitle) subtitle.textContent=labels[view]||'ตารางแพทย์ Consult';
  }

  function applyInternSubview(){
    if(page()!=='internManagement') return;
    const root=document.querySelector('#pageContent .v273-intern-page');
    if(!root) return;
    const view=currentInternView();
    S().v524InternView=view;
    root.classList.add('v524-intern-single-view');
    const cards=[...root.querySelectorAll('.card')];
    const map=[];
    cards.forEach(card=>{
      let key='';
      if(card.querySelector('#v273TraineeDirectoryForm')) key='add';
      else if(card.querySelector('#v273TrainingRangeForm')) key='mentor';
      else {
        const title=String(card.querySelector('h2,h3')?.textContent||'').trim();
        if(/ทะเบียนน้องใหม่|ทะเบียน.*Intern|ทะเบียนผู้ฝึก/i.test(title)) key='registry';
        else if(/ประวัติช่วงพี่เลี้ยง|ประวัติ.*พี่เลี้ยง/i.test(title)) key='history';
      }
      if(key){card.dataset.v524InternPanel=key;map.push([card,key]);}
    });
    map.forEach(([card,key])=>card.classList.toggle('v524-panel-hidden',key!==view));
    [...root.querySelectorAll('.grid.grid-2')].forEach(grid=>{
      const relevant=[...grid.children].filter(el=>el.matches?.('[data-v524-intern-panel]'));
      if(!relevant.length) return;
      const hasActive=relevant.some(el=>!el.classList.contains('v524-panel-hidden'));
      grid.classList.add('v524-intern-grid');
      grid.classList.toggle('v524-grid-hidden',!hasActive);
    });
    const subtitle=document.getElementById('pageSubtitle');
    const labels={add:'เพิ่มรายชื่อผู้ฝึก',mentor:'กำหนดช่วงพี่เลี้ยง',registry:'ทะเบียนน้องใหม่ / Intern',history:'ประวัติช่วงพี่เลี้ยง'};
    if(subtitle) subtitle.textContent=labels[view]||'จัดการน้องใหม่ / Intern';
  }

  function applyPanels(){
    applyLeaveSubview();
    applyProfileSubview();
    applyActivitySubview();
    applyInternSubview();
    applyUsersSubview();
    applyPhysicianSubview();
  }

  function apply(){
    decorateVersion();
    const activeDef=defs().find(d=>!!d.active?.());
    if(!window.__CNMI_V542_NAV_OWNER__ && activeDef && !getOpenTree()) announceOpenTree(`v524:${activeDef.id}`);
    defs().forEach(installTree);
    defs().forEach(def=>{
      const tree=document.querySelector(`.v524-nav-tree[data-v524-tree="${CSS.escape(def.id)}"]`);
      if(tree) refreshTree(def,tree);
    });
    applyPanels();
  }

  function setSubview(child){
    if(child.viewKey==='leave'){
      S().v524LeaveView=child.view;ssSet('cnmi-v524-leave-view',child.view);
    }else if(child.viewKey==='activity'){
      S().v524ActivityView=child.view;ssSet('cnmi-v524-activity-view',child.view);
    }else if(child.viewKey==='intern'){
      S().v524InternView=child.view;ssSet('cnmi-v524-intern-view',child.view);
    }else if(child.viewKey==='profile'){
      S().v524ProfileView=child.view;ssSet('cnmi-v524-profile-view',child.view);
    }else if(child.viewKey==='users'){
      S().v524UsersView=child.view;ssSet('cnmi-v524-users-view',child.view);
    }else if(child.viewKey==='physician'){
      S().v524PhysicianView=child.view;ssSet('cnmi-v524-physician-view',child.view);
    }
  }
  function navigateChild(def,child){
    setSubview(child);
    ssSet(openKey(def.id),'1');
    announceOpenTree(`v524:${def.id}`);
    closeMobileSidebar();
    const same=page()===child.page;
    if(same){
      try{if(typeof renderPage==='function')renderPage();else window.renderPage?.();}catch(_){window.renderPage?.();}
      return;
    }
    if(child.page!=='doctorRosterStaff'){
      try{if(window.cnmiV515?.navigate){window.cnmiV515.navigate(child.page);return;}}catch(_){ }
    }
    S().page=child.page;
    try{if(typeof renderPage==='function')renderPage();else window.renderPage?.();}catch(_){window.renderPage?.();}
  }

  document.addEventListener('click',function(e){
    const toggle=e.target?.closest?.('[data-v524-tree-toggle]');
    if(toggle){
      e.preventDefault();e.stopPropagation();
      const id=String(toggle.dataset.v524TreeToggle||'');
      const tree=toggle.closest('.v524-nav-tree');
      const sub=tree?.querySelector('.v524-nav-submenu');
      const open=toggle.getAttribute('aria-expanded')!=='true';
      toggle.setAttribute('aria-expanded',open?'true':'false');
      sub?.classList.toggle('open',open);
      sub?.setAttribute('aria-hidden',open?'false':'true');
      ssSet(openKey(id),open?'1':'0');
      if(open) announceOpenTree(`v524:${id}`);
      else if(getOpenTree()===`v524:${id}`) setOpenTree('');
      return;
    }
    const item=e.target?.closest?.('[data-v524-child-key]');
    if(item){
      e.preventDefault();e.stopPropagation();
      const def=defs().find(d=>d.id===item.dataset.v524TreeItem);
      const child=def?.children.find(c=>c.key===item.dataset.v524ChildKey);
      if(def&&child) navigateChild(def,child);
    }
  },true);


  window.addEventListener('cnmi:sidebar-tree-open',function(e){
    const openId=String(e?.detail?.id||'');
    defs().forEach(def=>{
      const own=`v524:${def.id}`;
      if(openId===own) return;
      const tree=document.querySelector(`.v524-nav-tree[data-v524-tree="${CSS.escape(def.id)}"]`);
      const parent=tree?.querySelector('.v524-nav-parent');
      const sub=tree?.querySelector('.v524-nav-submenu');
      parent?.setAttribute('aria-expanded','false');
      sub?.classList.remove('open');
      sub?.setAttribute('aria-hidden','true');
      ssSet(openKey(def.id),'0');
    });
  });

  const oldRenderNav=window.renderNav || (typeof renderNav==='function'?renderNav:null);
  if(oldRenderNav && !oldRenderNav.__v524Wrapped){
    const wrapped=function renderNavV524(){
      const out=oldRenderNav.apply(this,arguments);
      requestAnimationFrame(apply);
      return out;
    };
    wrapped.__v524Wrapped=true;
    try{window.renderNav=renderNav=wrapped;}catch(_){window.renderNav=wrapped;}
  }

  const oldRenderPage=window.renderPage || (typeof renderPage==='function'?renderPage:null);
  if(oldRenderPage && !oldRenderPage.__v524Wrapped){
    const wrapped=function renderPageV524(){
      const out=oldRenderPage.apply(this,arguments);
      requestAnimationFrame(apply);
      return out;
    };
    wrapped.__v524Wrapped=true;
    try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}
  }

  let queued=false;
  function queue(){
    if(queued) return;queued=true;
    requestAnimationFrame(()=>{queued=false;apply();});
  }
  const start=()=>{
    apply();
    const nav=document.getElementById('mainNav');
    if(nav)window.cnmiPerf.observe("patch-v524-unified-sidebar-tree-navigation.js",muts=>{for(const m of muts){if(m.addedNodes?.length){queue();break;}}}).observe(nav,{childList:true,subtree:true});
    const content=document.getElementById('pageContent');
    if(content)window.cnmiPerf.observe("patch-v524-unified-sidebar-tree-navigation.js",muts=>{for(const m of muts){if(m.addedNodes?.length){queue();break;}}}).observe(content,{childList:true,subtree:true});
    window.addEventListener('hashchange',queue);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();

  window.cnmiV524={version:VERSION,apply};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v524-unified-sidebar-tree-navigation.js", error); }
;

/* Original source: patch-v525-ot-payday-tracker.js */
try {
/* CNMI Staff Planner V525 — OT Payday Tracker
 * Admin sets the actual salary/payday for each source OT month.
 * All authenticated staff can read it in monthly OT summary.
 * Requires SQL_V525_OT_PAYDAY_SETTINGS.sql once.
 */
(function(){
  'use strict';
  if(window.__CNMI_V525_OT_PAYDAY__) return;
  window.__CNMI_V525_OT_PAYDAY__=true;
  const VERSION='V525_OT_PAYDAY_TRACKER';
  let loadToken=0;
  const cache=new Map();

  function S(){try{return window.state || (typeof state!=='undefined'?state:{});}catch(_){return {};}}
  function DB(){try{if(typeof sb!=='undefined'&&sb?.from)return sb;}catch(_){}return window.supabaseClient||window.sbClient||window.sb||null;}
  function isAdminSafe(){try{return typeof isAdmin==='function'&&isAdmin();}catch(_){return String(S()?.profile?.role||'').toLowerCase()==='admin';}}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function monthKey(){
    const raw=S()?.otMenuMonthV369||S()?.otSourceMonthV241||S()?.otMoneyMonthV241||S()?.myDutyMonthFilter||S()?.monthKey||new Date().toISOString().slice(0,7);
    return /^\d{4}-\d{2}$/.test(String(raw).slice(0,7))?String(raw).slice(0,7):new Date().toISOString().slice(0,7);
  }
  function activeSummary(){
    if(String(S()?.page||'')!=='ot') return false;
    const a=String(S()?.otMenuV369||'');
    return a==='summary'||a==='staff-summary';
  }
  function thaiDate(dateStr,full=false){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr||''))) return '-';
    try{
      const d=new Date(`${dateStr}T12:00:00+07:00`);
      return new Intl.DateTimeFormat('th-TH',{day:'numeric',month:full?'long':'short',year:'numeric'}).format(d);
    }catch(_){return dateStr;}
  }
  function thaiMonthFromDate(dateStr){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr||''))) return '-';
    try{
      const d=new Date(`${dateStr}T12:00:00+07:00`);
      return new Intl.DateTimeFormat('th-TH',{month:'long',year:'numeric'}).format(d);
    }catch(_){return dateStr.slice(0,7);}
  }
  function thaiSourceMonth(key){
    if(!/^\d{4}-\d{2}$/.test(String(key||''))) return key||'-';
    try{
      const d=new Date(`${key}-01T12:00:00+07:00`);
      return new Intl.DateTimeFormat('th-TH',{month:'long',year:'numeric'}).format(d);
    }catch(_){return key;}
  }
  function calendarSvg(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M3 10h18"></path><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"></path></svg>';}

  function panelHtml(){
    const key=monthKey();
    return `<div class="v525-payday-panel" id="v525PaydayPanel" data-v525-month="${esc(key)}">
      <div class="v525-payday-loading"><span class="v525-payday-icon">${calendarSvg()}</span><div><b>วันเงินเดือนเข้า</b><small>กำลังโหลดข้อมูลของ OT เดือน ${esc(thaiSourceMonth(key))}…</small></div></div>
    </div>`;
  }

  function injectPanel(html){
    if(!activeSummary() || String(html||'').includes('id="v525PaydayPanel"')) return html;
    const tpl=document.createElement('template');
    tpl.innerHTML=String(html||'');
    const content=tpl.content;
    const target=content.querySelector('.v241-real-month-section') || content.querySelector('.v369-ot-content .card') || content.querySelector('.v369-ot-content');
    if(!target) return html;
    const wrap=document.createElement('template');
    wrap.innerHTML=panelHtml();
    const node=wrap.content.firstElementChild;
    if(target.classList?.contains('v241-real-month-section')) target.prepend(node);
    else if(target.classList?.contains('card')){
      const sectionTitle=target.querySelector('.section-title');
      if(sectionTitle?.nextSibling) target.insertBefore(node,sectionTitle.nextSibling); else target.prepend(node);
    } else target.prepend(node);
    const holder=document.createElement('div'); holder.appendChild(content.cloneNode(true)); return holder.innerHTML;
  }

  const previousRenderOtPage=window.renderOtPage || (typeof renderOtPage==='function'?renderOtPage:null);
  if(previousRenderOtPage && !previousRenderOtPage.__v525Wrapped){
    const wrapped=function renderOtPageV525(){return injectPanel(String(previousRenderOtPage.apply(this,arguments)||''));};
    wrapped.__v525Wrapped=true;
    try{window.renderOtPage=renderOtPage=wrapped;}catch(_){window.renderOtPage=wrapped;}
  }

  function renderLoaded(panel,row){
    const key=String(panel.dataset.v525Month||monthKey());
    const pay=row?.pay_date||'';
    const admin=isAdminSafe();
    if(pay){
      panel.innerHTML=`<div class="v525-payday-main"><span class="v525-payday-icon">${calendarSvg()}</span><div class="v525-payday-copy"><span class="v525-eyebrow">OT เดือน ${esc(thaiSourceMonth(key))}</span><strong>เงินเข้า ${esc(thaiDate(pay))}</strong><span>เช็กสลิปเดือน <b>${esc(thaiMonthFromDate(pay))}</b></span></div></div>
        ${admin?`<div class="v525-payday-admin"><label><span>แก้วันเงินเข้า</span><input type="date" id="v525PayDateInput" value="${esc(pay)}"></label><button type="button" class="ghost-btn v525-save-payday" data-v525-save-payday>บันทึก</button></div>`:''}`;
    }else{
      panel.innerHTML=`<div class="v525-payday-main"><span class="v525-payday-icon">${calendarSvg()}</span><div class="v525-payday-copy"><span class="v525-eyebrow">OT เดือน ${esc(thaiSourceMonth(key))}</span><strong>ยังไม่ได้กำหนดวันเงินเดือนเข้า</strong><span>${admin?'เลือกวันที่แล้วกดบันทึก':'รอ Admin กำหนดวันเงินเดือนเข้า'}</span></div></div>
        ${admin?`<div class="v525-payday-admin"><label><span>วันเงินเข้า</span><input type="date" id="v525PayDateInput" value=""></label><button type="button" class="primary-btn v525-save-payday" data-v525-save-payday>บันทึก</button></div>`:''}`;
    }
    panel.dataset.v525Hydrated='1';
  }

  function renderError(panel,error){
    const missing=String(error?.code||'')==='42P01'||/ot_payday_settings|does not exist|schema cache/i.test(String(error?.message||''));
    panel.innerHTML=`<div class="v525-payday-main is-warning"><span class="v525-payday-icon">${calendarSvg()}</span><div class="v525-payday-copy"><strong>${missing?'ยังไม่ได้ติดตั้งข้อมูลวันเงินเดือน V525':'โหลดวันเงินเดือนไม่สำเร็จ'}</strong><span>${missing?(isAdminSafe()?'รัน SQL_V525_OT_PAYDAY_SETTINGS.sql ใน Supabase 1 ครั้ง':'กรุณาแจ้ง Admin ให้ติดตั้ง V525'):'ลองรีเฟรชอีกครั้ง'}</span></div></div>`;
    panel.dataset.v525Hydrated='error';
  }

  async function fetchMonth(key,force=false){
    if(!force&&cache.has(key)) return cache.get(key);
    const db=DB(); if(!db?.from) throw new Error('Supabase client unavailable');
    const {data,error}=await db.from('ot_payday_settings').select('source_month,pay_date,updated_at,updated_by').eq('source_month',key).maybeSingle();
    if(error) throw error;
    const row=data||null; cache.set(key,row); return row;
  }

  async function hydrate(force=false){
    const panel=document.getElementById('v525PaydayPanel');
    if(!panel||!activeSummary()) return;
    const key=String(panel.dataset.v525Month||monthKey());
    const token=++loadToken;
    if(!force&&panel.dataset.v525Hydrated==='1') return;
    try{
      const row=await fetchMonth(key,force);
      if(token!==loadToken||!document.body.contains(panel)) return;
      renderLoaded(panel,row);
    }catch(err){if(token===loadToken&&document.body.contains(panel)) renderError(panel,err);}
  }

  async function savePayday(button){
    if(!isAdminSafe()) return;
    const panel=button.closest('#v525PaydayPanel'); if(!panel) return;
    const key=String(panel.dataset.v525Month||monthKey());
    const input=panel.querySelector('#v525PayDateInput');
    const pay=String(input?.value||'');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(pay)){
      try{showToast('กรุณาเลือกวันเงินเดือนเข้า');}catch(_){alert('กรุณาเลือกวันเงินเดือนเข้า');}
      input?.focus(); return;
    }
    const db=DB(); if(!db?.from) return renderError(panel,new Error('Supabase client unavailable'));
    button.disabled=true; button.textContent='กำลังบันทึก…';
    const payload={source_month:key,pay_date:pay,updated_at:new Date().toISOString()};
    const pid=S()?.profile?.id; if(pid) payload.updated_by=pid;
    const {error}=await db.from('ot_payday_settings').upsert(payload,{onConflict:'source_month'});
    if(error){button.disabled=false; renderError(panel,error); return;}
    cache.set(key,{...payload});
    renderLoaded(panel,payload);
    try{showToast(`บันทึกวันเงินเข้า ${thaiDate(pay)} แล้ว`);}catch(_){}
  }

  document.addEventListener('click',e=>{
    const btn=e.target?.closest?.('[data-v525-save-payday]');
    if(btn){e.preventDefault();e.stopPropagation();savePayday(btn);}
  },true);

  document.addEventListener('change',e=>{
    if(e.target?.id==='otMoneyMonthV241'||e.target?.id==='otSourceMonthV241'){
      setTimeout(()=>hydrate(true),100);
    }
  },true);

  function decorateVersion(){if(window.__CNMI_V542_VERSION_OWNER__) return;
    const chip=document.querySelector('.v524-version-chip,.v523-version-chip,.v522-version-chip,.v521-version-chip,.v520-version-chip');
    if(chip){chip.textContent !== 'v710' && (chip.textContent='v710');chip.title !== 'Staff Planner v710 · Performance & Modular Runtime' && (chip.title='Staff Planner v710 · Performance & Modular Runtime');chip.classList.add('v525-version-chip');}
  }
  let queued=false;
  function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;decorateVersion();hydrate(false);});}
  function start(){
    decorateVersion(); hydrate(false);
    const content=document.getElementById('pageContent');
    if(content)window.cnmiPerf.observe("patch-v525-ot-payday-tracker.js",muts=>{for(const m of muts){if(m.addedNodes?.length){queue();break;}}}).observe(content,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.cnmiV525={version:VERSION,hydrate,fetchMonth};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v525-ot-payday-tracker.js", error); }
;
