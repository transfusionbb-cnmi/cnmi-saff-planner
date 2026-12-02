
/* Original source: patch-v455-physician-phone-popup.js */
try {
/* CNMI Staff Planner V455
 * Physician Consult contact popup
 * - Physician name in Dashboard > แพทย์ Consult is clickable/tappable.
 * - Popup shows physician full name and phone from staff_profiles.phone/contact_phone.
 * - On phones, shows a tel: button so the device can call immediately.
 * - On desktop, offers Copy phone number.
 * No SQL required: reuses the existing staff profile phone field.
 */
(function(){
  'use strict';
  const VERSION='V455_PHYSICIAN_PHONE_POPUP';
  if(window.__CNMI_V455_PHYSICIAN_PHONE_POPUP__)return;
  window.__CNMI_V455_PHYSICIAN_PHONE_POPUP__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(v==null?'':String(v)):String(v==null?'':v);}catch(_){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function normDate(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function selectedDate(){
    try{
      const d=normDate(S()?.dashboardDateV443);
      if(d)return d;
      if(typeof todayStr==='function')return normDate(todayStr());
    }catch(_){ }
    const x=new Date(),p=n=>String(n).padStart(2,'0');
    return `${x.getFullYear()}-${p(x.getMonth()+1)}-${p(x.getDate())}`;
  }
  function person(id){return (S().staff||[]).find(p=>String(p?.id)===String(id||''))||null;}
  function shortName(p){return p?(p.nickname||p.full_name||p.email||'-'):'-';}
  function fullName(p){return p?(p.full_name||p.nickname||p.email||'-'):'-';}
  function rawPhone(p){return String(p?.phone||p?.contact_phone||'').trim();}
  function phoneForTel(raw){
    let s=String(raw||'').trim();
    if(!s)return '';
    const hasPlus=s.startsWith('+');
    s=s.replace(/\D/g,'');
    return s?(hasPlus?`+${s}`:s):'';
  }
  function phoneDisplay(raw){
    const original=String(raw||'').trim();
    if(!original)return '';
    const digits=original.replace(/\D/g,'');
    if(/^0\d{9}$/.test(digits))return `${digits.slice(0,3)}-${digits.slice(3,6)}-${digits.slice(6)}`;
    if(/^0\d{8}$/.test(digits))return `${digits.slice(0,2)}-${digits.slice(2,5)}-${digits.slice(5)}`;
    if(/^66\d{9}$/.test(digits))return `+66 ${digits.slice(2,4)}-${digits.slice(4,7)}-${digits.slice(7)}`;
    return original;
  }
  function currentModel(){
    try{
      const api=window.cnmiPhysicianConsultV452;
      return api&&typeof api.baseForDate==='function'?api.baseForDate(selectedDate()):null;
    }catch(_){return null;}
  }
  function rowAssignments(){
    const m=currentModel();
    if(!m)return [];
    if(m.weekday){
      return [
        {id:m.donor,time:'08:00–16:00',site:'Donor'},
        {id:m.bb,time:'08:00–16:00',site:'Blood Bank'},
        {id:m.combined,time:'16:00–08:00',site:'Donor & BB'}
      ];
    }
    return [{id:m.combined,time:'ตลอดวัน',site:'Donor & BB'}];
  }
  function decorate(html){
    if(!html||!String(html).includes('v452-physician-card'))return html;
    try{
      const tpl=document.createElement('template');
      tpl.innerHTML=String(html);
      const card=tpl.content.querySelector('[data-v452-physician-card]');
      if(!card)return html;
      const rows=[...card.querySelectorAll('.v452-dashboard-table tbody tr')];
      const assignments=rowAssignments();
      rows.forEach((tr,index)=>{
        const a=assignments[index];
        const pill=tr.querySelector('.v452-doctor-pill');
        if(!pill||!a?.id)return;
        const p=person(a.id);
        const btn=document.createElement('button');
        btn.type='button';
        btn.className='v452-doctor-pill v455-doctor-contact-btn';
        btn.setAttribute('data-v455-doctor-id',String(a.id));
        btn.setAttribute('data-v455-site',a.site||'');
        btn.setAttribute('data-v455-time',a.time||'');
        btn.setAttribute('aria-label',`ดูเบอร์โทร ${shortName(p)}`);
        btn.title='แตะเพื่อดูเบอร์โทรแพทย์';
        btn.textContent=p?shortName(p):pill.textContent;
        pill.replaceWith(btn);
      });
      const holder=document.createElement('div');
      holder.appendChild(tpl.content.cloneNode(true));
      return holder.innerHTML;
    }catch(err){console.warn('[V455] decorate physician card',err);return html;}
  }

  function copyText(text){
    if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(text);
    return new Promise((resolve,reject)=>{
      try{
        const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
        const ok=document.execCommand('copy');ta.remove();ok?resolve():reject(new Error('copy failed'));
      }catch(e){reject(e);}
    });
  }
  function notify(msg){try{if(typeof toast==='function')return toast(msg);}catch(_){ } try{if(typeof showToast==='function')return showToast(msg);}catch(_){ } console.info('[V455]',msg);}
  function openDoctor(id,site,time){
    const p=person(id);if(!p)return notify('ไม่พบข้อมูลแพทย์');
    const raw=rawPhone(p),display=phoneDisplay(raw),tel=phoneForTel(raw);
    const phoneBlock=raw?`
      <div class="v455-contact-row"><span>เบอร์โทร</span><b class="v455-phone-number">${esc(display)}</b></div>
      <div class="v455-contact-actions">
        ${tel?`<a class="primary-btn v455-call-mobile" href="tel:${esc(tel)}">☎ โทรออก ${esc(display)}</a>`:''}
        <button class="soft-btn v455-copy-phone" type="button" data-v455-copy-phone="${esc(raw)}">คัดลอกเบอร์โทร</button>
      </div>`:`
      <div class="v455-no-phone">ยังไม่มีเบอร์โทรในข้อมูลผู้ใช้งาน</div>
      <div class="hint v455-no-phone-hint">Admin สามารถกรอกได้ที่ ข้อมูลผู้ใช้งาน → เลือกแพทย์ → เบอร์โทร</div>`;
    const html=`<div class="v455-doctor-popup">
      <div class="v455-doctor-icon">☎</div>
      <h2>${esc(shortName(p))}</h2>
      <div class="v455-full-name">${esc(fullName(p))}</div>
      ${(site||time)?`<div class="v455-consult-meta">${site?`<span><small>จุด Consult</small><b>${esc(site)}</b></span>`:''}${time?`<span><small>เวลา</small><b>${esc(time)}</b></span>`:''}</div>`:''}
      ${phoneBlock}
    </div>`;
    try{
      if(typeof showModal==='function')showModal(html,{small:true});
      else if(window.showModal)window.showModal(html,{small:true});
    }catch(err){console.warn('[V455] show modal',err);}
  }

  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV455(){return decorate(previousDashboard.apply(this,arguments));};
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  document.addEventListener('click',e=>{
    const b=e.target?.closest?.('[data-v455-doctor-id]');
    if(b){
      e.preventDefault();e.stopPropagation();
      openDoctor(b.getAttribute('data-v455-doctor-id'),b.getAttribute('data-v455-site')||'',b.getAttribute('data-v455-time')||'');
      return;
    }
    const copy=e.target?.closest?.('[data-v455-copy-phone]');
    if(copy){
      e.preventDefault();
      const raw=copy.getAttribute('data-v455-copy-phone')||'';
      copyText(raw).then(()=>notify('คัดลอกเบอร์โทรแล้ว')).catch(()=>notify('คัดลอกเบอร์โทรไม่สำเร็จ'));
    }
  },true);

  const style=document.createElement('style');
  style.id='cnmi-v455-physician-phone-popup-style';
  style.textContent=`
    .v455-doctor-contact-btn{appearance:none;-webkit-appearance:none;font:inherit;cursor:pointer;line-height:1.1;transition:transform .12s ease,box-shadow .12s ease}
    .v455-doctor-contact-btn:hover{box-shadow:0 0 0 3px rgba(74,157,214,.12)}
    .v455-doctor-contact-btn:active{transform:scale(.97)}
    .v455-doctor-contact-btn:focus-visible{outline:2px solid #4a9dd6;outline-offset:2px}
    .v455-doctor-popup{text-align:center;padding:2px 2px 4px}.v455-doctor-icon{width:50px;height:50px;margin:0 auto 8px;border-radius:50%;display:grid;place-items:center;background:#e8f5ff;color:#1672ad;font-size:22px;font-weight:900}.v455-doctor-popup h2{margin:0 0 3px}.v455-full-name{color:#657b8e;font-weight:700;margin-bottom:14px}.v455-consult-meta{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 12px;text-align:left}.v455-consult-meta span,.v455-contact-row{border:1px solid #e2ebf3;background:#f8fbfd;border-radius:12px;padding:10px 12px}.v455-consult-meta small,.v455-contact-row span{display:block;color:#7a8fa2;font-size:11px;margin-bottom:3px}.v455-consult-meta b{display:block;color:#263c50}.v455-contact-row{text-align:left;margin-bottom:10px}.v455-phone-number{display:block;color:#1d6d9e;font-size:22px;letter-spacing:.3px}.v455-contact-actions{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.v455-contact-actions .primary-btn,.v455-contact-actions .soft-btn{min-height:42px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}.v455-call-mobile{display:none!important}.v455-no-phone{padding:12px;border-radius:12px;background:#fff7e8;color:#97610c;font-weight:850}.v455-no-phone-hint{margin-top:7px;line-height:1.45}
    @media(max-width:820px){.v455-doctor-contact-btn{min-height:32px}.v455-call-mobile{display:inline-flex!important;flex:1 1 100%;font-size:16px}.v455-copy-phone{flex:1 1 100%}.v455-phone-number{font-size:24px}.v455-consult-meta{grid-template-columns:1fr 1fr}}
  `;
  document.head.appendChild(style);

  window.cnmiPhysicianPhoneV455={version:VERSION,openDoctor,decorate,phoneDisplay};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v455-physician-phone-popup.js", error); }
;

/* Original source: patch-v456-physician-consult-mobile-cards.js */
try {
/* CNMI Staff Planner V456
 * Physician Consult mobile readability fix
 * - Desktop keeps the 3-column table.
 * - Mobile replaces the squeezed/hidden table columns with compact cards.
 * - Each mobile physician name remains tappable and uses the V455 phone popup/tel: behavior.
 * No SQL required.
 */
(function(){
  'use strict';
  const VERSION='V456_PHYSICIAN_CONSULT_MOBILE_CARDS';
  if(window.__CNMI_V456_PHYSICIAN_CONSULT_MOBILE_CARDS__)return;
  window.__CNMI_V456_PHYSICIAN_CONSULT_MOBILE_CARDS__=true;

  function decorate(html){
    if(!html||!String(html).includes('data-v452-physician-card'))return html;
    try{
      const tpl=document.createElement('template');
      tpl.innerHTML=String(html);
      const card=tpl.content.querySelector('[data-v452-physician-card]');
      if(!card||card.querySelector('.v456-mobile-consult-list'))return html;
      const tbody=card.querySelector('.v452-dashboard-table tbody');
      if(!tbody)return html;

      const list=document.createElement('div');
      list.className='v456-mobile-consult-list';
      [...tbody.querySelectorAll('tr')].forEach((tr)=>{
        const cells=[...tr.children];
        if(cells.length<3)return;
        const time=(cells[0].textContent||'').trim();
        const site=(cells[1].textContent||'').trim();
        const doctorCell=cells[2];
        const row=document.createElement('div');
        row.className='v456-mobile-consult-row';

        const top=document.createElement('div');
        top.className='v456-mobile-consult-top';
        const siteEl=document.createElement('strong');
        siteEl.className='v456-mobile-consult-site';
        siteEl.textContent=site||'Consult';
        const timeEl=document.createElement('span');
        timeEl.className='v456-mobile-consult-time';
        timeEl.textContent=time||'-';
        top.append(siteEl,timeEl);

        const bottom=document.createElement('div');
        bottom.className='v456-mobile-consult-doctor';
        const label=document.createElement('span');
        label.className='v456-mobile-doctor-label';
        label.textContent='แพทย์';
        bottom.appendChild(label);

        const sourceButton=doctorCell.querySelector('[data-v455-doctor-id]');
        if(sourceButton){
          const button=sourceButton.cloneNode(true);
          button.classList.add('v456-mobile-doctor-button');
          bottom.appendChild(button);
        }else{
          const sourceFallback=doctorCell.querySelector('.v452-not-set')||doctorCell.firstElementChild;
          const fallback=document.createElement('span');
          fallback.className='v452-not-set v456-mobile-not-set';
          fallback.textContent=(sourceFallback?.textContent||doctorCell.textContent||'ยังไม่กำหนด').trim();
          bottom.appendChild(fallback);
        }

        row.append(top,bottom);
        list.appendChild(row);
      });

      const wrap=card.querySelector('.v452-dashboard-table-wrap');
      if(wrap)wrap.insertAdjacentElement('afterend',list);
      else card.appendChild(list);

      const holder=document.createElement('div');
      holder.appendChild(tpl.content.cloneNode(true));
      return holder.innerHTML;
    }catch(err){
      console.warn('[V456] decorate physician mobile cards',err);
      return html;
    }
  }

  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV456(){return decorate(previousDashboard.apply(this,arguments));};
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  const style=document.createElement('style');
  style.id='cnmi-v456-physician-consult-mobile-style';
  style.textContent=`
    .v456-mobile-consult-list{display:none}
    @media(max-width:760px){
      .v452-physician-card .v452-dashboard-table-wrap{display:none!important}
      .v456-mobile-consult-list{display:grid!important;gap:9px;margin-top:10px}
      .v456-mobile-consult-row{display:grid;gap:9px;padding:12px 13px;border:1px solid #e1eaf2;border-radius:14px;background:#fbfdff;min-width:0}
      .v456-mobile-consult-top{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}
      .v456-mobile-consult-site{font-size:15px;line-height:1.25;color:#263d52;min-width:0;overflow-wrap:anywhere}
      .v456-mobile-consult-time{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;padding:5px 8px;border-radius:999px;background:#eef5fb;color:#607c93;font-size:11px;font-weight:800;white-space:nowrap}
      .v456-mobile-consult-doctor{display:flex;align-items:center;gap:9px;min-width:0;padding-top:8px;border-top:1px solid #edf2f6}
      .v456-mobile-doctor-label{flex:0 0 auto;font-size:11px;font-weight:800;color:#7a8fa2}
      .v456-mobile-doctor-button{display:inline-flex!important;visibility:visible!important;opacity:1!important;max-width:100%;min-height:38px!important;padding:7px 12px!important;font-size:14px!important;white-space:normal!important;text-align:left!important;overflow-wrap:anywhere}
      .v456-mobile-not-set{font-size:13px;font-weight:800}
      .v452-physician-card .v452-card-head{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:10px!important;flex-wrap:wrap}
      .v452-physician-card .v452-card-meta{justify-content:flex-start!important}
    }
    @media(max-width:390px){
      .v456-mobile-consult-top{align-items:flex-start;flex-direction:column;gap:6px}
      .v456-mobile-consult-time{align-self:flex-start}
    }
  `;
  document.head.appendChild(style);

  window.cnmiPhysicianMobileV456={version:VERSION,decorate};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v456-physician-consult-mobile-cards.js", error); }
;

/* Original source: patch-v457-hr-status-leave-only-calendar.js */
try {
/* CNMI Staff Planner V457
 * HR workflow badge belongs to leave requests only.
 * Prevent V453/V454 HR badges from appearing on activities, training, meetings,
 * outings, holidays, roster duties, or other non-leave calendar events.
 * Display-only. No Supabase schema/query/write changes.
 */
(function(){
  'use strict';
  const VERSION='V457_HR_STATUS_LEAVE_ONLY_CALENDAR';
  if(window.__CNMI_V457_HR_STATUS_LEAVE_ONLY_CALENDAR__)return;
  window.__CNMI_V457_HR_STATUS_LEAVE_ONLY_CALENDAR__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function rowType(row){
    try{return typeof leaveDisplayType==='function'?String(leaveDisplayType(row)||'').trim():String(row?.type||row?.leave_type||'').split(':::')[0].trim();}
    catch(_){return String(row?.type||row?.leave_type||'').split(':::')[0].trim();}
  }
  function isRealLeaveEvent(e){
    if(!e||!e.raw)return false;
    const rows=Array.isArray(S().leaves)?S().leaves:[];
    /* collectCalendarEvents keeps the original leave object in e.raw. */
    let found=rows.includes(e.raw);
    if(!found&&e.raw?.id!=null){
      const id=String(e.raw.id);
      found=rows.some(r=>String(r?.id??'')===id && String(r?.staff_id??'')===String(e.raw?.staff_id??''));
    }
    if(!found)return false;
    return rowType(e.raw)!=='ไม่รับเวร';
  }
  function stripHrPills(html){
    const text=String(html||'');
    if(!/v45[34]-.*hr-pill|v445-hr-pill/.test(text))return text;
    try{
      const tpl=document.createElement('template');
      tpl.innerHTML=text;
      tpl.content.querySelectorAll('.v453-calendar-hr-pill,.v454-calendar-hr-pill,.v453-hr-pill.v445-hr-pill,.v454-hr-pill.v445-hr-pill').forEach(n=>n.remove());
      const holder=document.createElement('div');
      holder.appendChild(tpl.content.cloneNode(true));
      return holder.innerHTML.replace(/^\s*<br\s*\/?>(?=\s*$)/i,'');
    }catch(_){
      return text
        .replace(/<br\s*\/?>\s*<span[^>]*class=["'][^"']*(?:v453-calendar-hr-pill|v454-calendar-hr-pill)[^"']*["'][^>]*>.*?<\/span>/gis,'')
        .replace(/<span[^>]*class=["'][^"']*(?:v453-calendar-hr-pill|v454-calendar-hr-pill)[^"']*["'][^>]*>.*?<\/span>/gis,'');
    }
  }

  const previousDetail=window.calendarEventDetail||(typeof calendarEventDetail==='function'?calendarEventDetail:null);
  if(typeof previousDetail==='function'&&!previousDetail.__v457Wrapped){
    const wrapped=function calendarEventDetailV457(e){
      const html=previousDetail.apply(this,arguments);
      return isRealLeaveEvent(e)?html:stripHrPills(html);
    };
    wrapped.__v457Wrapped=true;
    try{window.calendarEventDetail=calendarEventDetail=wrapped;}catch(_){window.calendarEventDetail=wrapped;}
  }

  /* Also clean metadata injected by V453/V454 on non-leave events so future UI
     code cannot accidentally treat activities/duties as HR-tracked leave. */
  const previousCollect=window.collectCalendarEvents||(typeof collectCalendarEvents==='function'?collectCalendarEvents:null);
  if(typeof previousCollect==='function'&&!previousCollect.__v457Wrapped){
    const wrapped=function collectCalendarEventsV457(){
      const events=previousCollect.apply(this,arguments)||[];
      return events.map(e=>{
        if(isRealLeaveEvent(e))return e;
        if(!('hrStatusV453' in e)&&!('hrStatusV454' in e))return e;
        const clean={...e};
        delete clean.hrStatusV453;
        delete clean.hrStatusV454;
        return clean;
      });
    };
    wrapped.__v457Wrapped=true;
    try{window.collectCalendarEvents=collectCalendarEvents=wrapped;}catch(_){window.collectCalendarEvents=wrapped;}
  }

  window.cnmiHrStatusLeaveOnlyV457={version:VERSION,isRealLeaveEvent};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v457-hr-status-leave-only-calendar.js", error); }
;

/* Original source: patch-v459-hr-status-real-leave-only-final.js */
try {
/* CNMI Staff Planner V459
 * Final calendar HR-status guard.
 * HR workflow belongs ONLY to real leave records in state.leaves.
 * Never show HR status on roster duties, activities, training, meetings,
 * outings, holidays, standards, CODE events, or "ไม่รับเวร".
 * Display-only; no Supabase schema/query/write changes.
 */
(function(){
  'use strict';
  const VERSION='V459_HR_STATUS_REAL_LEAVE_ONLY_FINAL';
  if(window.__CNMI_V459_HR_STATUS_REAL_LEAVE_ONLY_FINAL__)return;
  window.__CNMI_V459_HR_STATUS_REAL_LEAVE_ONLY_FINAL__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}

  function isRealLeaveEvent(e){
    if(!e || !e.raw) return false;
    const type=String(e.type||'').trim();
    if(!type.startsWith('leave-')) return false;
    /* "ไม่รับเวร" is emitted as noduty, but keep an explicit guard. */
    if(type==='noduty') return false;

    const rows=Array.isArray(S().leaves)?S().leaves:[];
    if(rows.includes(e.raw)) return true;
    if(e.raw?.id==null) return false;
    const id=String(e.raw.id);
    const staffId=String(e.raw?.staff_id??'');
    return rows.some(r=>String(r?.id??'')===id && String(r?.staff_id??'')===staffId);
  }

  const HR_TEXTS=new Set([
    '✓ ตรวจสอบ HR แล้ว','✓ ตรวจ HR แล้ว','รอตรวจสอบ HR','ยังไม่ลง HR','รอเอกสาร HR','HR ยกเลิก'
  ]);

  function stripHrMarkup(html){
    const source=String(html||'');
    if(!/HR|hr-|v45[34]/i.test(source)) return source;
    try{
      const tpl=document.createElement('template');
      tpl.innerHTML=source;
      tpl.content.querySelectorAll(
        '.v453-calendar-hr-pill,.v454-calendar-hr-pill,.v453-hr-pill,.v454-hr-pill,.hr-checked-badge'
      ).forEach(n=>n.remove());
      tpl.content.querySelectorAll('span,button,div').forEach(n=>{
        const text=String(n.textContent||'').replace(/\s+/g,' ').trim();
        if(HR_TEXTS.has(text) && /badge|pill|hr/i.test(String(n.className||''))) n.remove();
      });
      const holder=document.createElement('div');
      holder.appendChild(tpl.content.cloneNode(true));
      return holder.innerHTML
        .replace(/(?:<br\s*\/?>(?:\s|&nbsp;)*){2,}/gi,'<br>')
        .replace(/^\s*<br\s*\/?>/i,'');
    }catch(_){
      return source
        .replace(/<br\s*\/?>\s*<span[^>]*class=["'][^"']*(?:v453|v454|hr-checked)[^"']*["'][^>]*>.*?<\/span>/gis,'')
        .replace(/<span[^>]*class=["'][^"']*(?:v453|v454|hr-checked)[^"']*["'][^>]*>.*?<\/span>/gis,'');
    }
  }

  /* Clean metadata first so downstream renderers cannot interpret a non-leave
     event as an HR-tracked row. */
  const previousCollect=window.collectCalendarEvents||(typeof collectCalendarEvents==='function'?collectCalendarEvents:null);
  if(typeof previousCollect==='function'&&!previousCollect.__v459Wrapped){
    const wrapped=function collectCalendarEventsV459(){
      const events=previousCollect.apply(this,arguments)||[];
      return events.map(e=>{
        if(isRealLeaveEvent(e)) return e;
        if(!e || typeof e!=='object') return e;
        const clean={...e,hrChecked:false};
        delete clean.hrStatusV453;
        delete clean.hrStatusV454;
        return clean;
      });
    };
    wrapped.__v459Wrapped=true;
    try{window.collectCalendarEvents=collectCalendarEvents=wrapped;}catch(_){window.collectCalendarEvents=wrapped;}
  }

  /* Day/week views call calendarEventDetail directly. */
  const previousDetail=window.calendarEventDetail||(typeof calendarEventDetail==='function'?calendarEventDetail:null);
  if(typeof previousDetail==='function'&&!previousDetail.__v459Wrapped){
    const wrapped=function calendarEventDetailV459(e){
      const html=String(previousDetail.apply(this,arguments)||'');
      return isRealLeaveEvent(e)?html:stripHrMarkup(html);
    };
    wrapped.__v459Wrapped=true;
    try{window.calendarEventDetail=calendarEventDetail=wrapped;}catch(_){window.calendarEventDetail=wrapped;}
  }

  /* Modal rows are sanitized again at the final HTML boundary. This makes the
     fix independent of older patch wrapping order. */
  const previousModalRow=window.renderCalendarModalRow||(typeof renderCalendarModalRow==='function'?renderCalendarModalRow:null);
  if(typeof previousModalRow==='function'&&!previousModalRow.__v459Wrapped){
    const wrapped=function renderCalendarModalRowV459(e){
      const html=String(previousModalRow.apply(this,arguments)||'');
      return isRealLeaveEvent(e)?html:stripHrMarkup(html);
    };
    wrapped.__v459Wrapped=true;
    try{window.renderCalendarModalRow=renderCalendarModalRow=wrapped;}catch(_){window.renderCalendarModalRow=wrapped;}
  }

  window.cnmiHrStatusRealLeaveOnlyV459={version:VERSION,isRealLeaveEvent,stripHrMarkup};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v459-hr-status-real-leave-only-final.js", error); }
;

/* Original source: patch-v460-offday-consult-helper-admin-alerts.js */
try {
/* CNMI Staff Planner V460
 * Off-day dashboard clarity + 24h physician consult + helper names + Admin action center.
 *
 * 1) Saturday/Sunday/public holiday:
 *    - Hide leave count from Dashboard summary.
 *    - Show only "ไม่รับเวร" in the leave/no-duty section.
 *    - Holiday manpower no longer displays/subtracts normal leave; it uses roster + helper signups.
 *    - Show helper names directly on Dashboard.
 * 2) Physician Consult:
 *    - Off-day uses one Donor & BB physician for 24 hours (from on-call range / daily override).
 *    - Physician name remains tappable for V455 phone popup.
 * 3) Admin action center:
 *    - Global pending items on Dashboard without manually switching month menus.
 *    - Trade confirmed waiting Admin, OT pending, leave cancellation, profile changes,
 *      donor-helper cancellations, and HR follow-up.
 *    - Tapping an item opens the correct page/month when applicable.
 *
 * No SQL/schema changes required.
 */
(function(){
  'use strict';
  const VERSION='V491_ADMIN_PENDING_FRESH_MANUAL_ONLY';
  if(window.__CNMI_V460_OFFDAY_CONSULT_HELPER_ADMIN_ALERTS__)return;
  window.__CNMI_V460_OFFDAY_CONSULT_HELPER_ADMIN_ALERTS__=true;

  const pendingCache={status:'idle',error:'',loadedAt:0,categories:[],promise:null};

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function DB(){try{if(typeof sb!=='undefined'&&sb?.from)return sb;}catch(_){} return window.supabaseClient||window.sb||null;}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(v==null?'':String(v)):String(v??'');}catch(_){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function norm(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function selectedDate(){try{return norm(window.cnmiDashboardDateV443?.selectedDate?.())||norm(S().dashboardDateV443)||norm(todayStr());}catch(_){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}}
  function isWeekendSafe(date){try{return typeof isWeekend==='function'?!!isWeekend(date):[0,6].includes(new Date(`${date}T12:00:00`).getDay());}catch(_){return false;}}
  function isHolidaySafe(date){try{return typeof isHolidayDate==='function'?!!isHolidayDate(date):false;}catch(_){return false;}}
  function isOffDay(date){try{return window.cnmiDashboardHolidayManpowerV440?.isOffDay?.(date)??(isWeekendSafe(date)||isHolidaySafe(date));}catch(_){return isWeekendSafe(date)||isHolidaySafe(date);}}
  function actualAdmin(){try{return typeof window.isActualAdminV167==='function'?!!window.isActualAdminV167():(typeof isAdmin==='function'&&!!isAdmin());}catch(_){return String(S()?.profile?.role||'').toLowerCase()==='admin';}}
  function adminMode(){try{return typeof isAdmin==='function'&&!!isAdmin();}catch(_){return actualAdmin();}}
  function forceAdminView(){
    if(!actualAdmin())return;
    try{
      const st=S(),id=st?.session?.user?.id||st?.profile?.user_id||st?.profile?.id||st?.profile?.email||'guest';
      st.viewAsMode='admin';
      window.localStorage?.setItem?.(`cnmi_view_as_mode_${id}`,'admin');
    }catch(_){ }
  }
  function staffById(id){return (S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||null;}
  function staffName(id){const p=staffById(id);return p?(p.nickname||p.full_name||p.email||'-'):'-';}
  function thaiDate(date){try{return typeof formatThaiDate==='function'?formatThaiDate(date):date;}catch(_){return date;}}
  function monthOf(date){return norm(date).slice(0,7);}
  function monthEnd(key){const m=/^(\d{4})-(\d{2})$/.exec(String(key||''));if(!m)return'';return `${key}-${String(new Date(Number(m[1]),Number(m[2]),0).getDate()).padStart(2,'0')}`;}
  function addMonths(key,delta){const m=/^(\d{4})-(\d{2})$/.exec(String(key||''));if(!m)return key;const d=new Date(Number(m[1]),Number(m[2])-1+delta,1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;}
  function thaiDateTime(v){try{return typeof formatThaiDateTime==='function'?formatThaiDateTime(v):String(v||'');}catch(_){return String(v||'');}}
  function mergeRows(key,rows){
    const st=S(),cur=Array.isArray(st[key])?st[key]:[],map=new Map();
    [...cur,...(rows||[])].forEach(r=>{if(r?.id!=null)map.set(String(r.id),r);});
    st[key]=[...map.values()];
  }

  function groupOf(staff){
    const type=String(staff?.staff_type||'').trim(),role=String(staff?.role||'').trim(),text=`${type} ${role}`;
    if(window.cnmiPersonTypeV516?.isPhysician?.(staff) ?? /^(แพทย์|physician|doctor)$/i.test(type))return 'แพทย์';
    if(type==='เคิก'||/clerk|ธุรการ/i.test(text))return 'เคิก';
    return 'MT';
  }
  function rosterGroupCounts(ids){
    const out={MT:0,'เคิก':0,'แพทย์':0};
    (ids||[]).forEach(id=>{const g=groupOf(staffById(id));out[g]=(out[g]||0)+1;});
    return out;
  }
  function helperName(row){
    if(row?.internal_staff_id){const p=staffById(row.internal_staff_id);if(p)return p.nickname||p.full_name||row.helper_name||'-';}
    return String(row?.helper_name||'-').trim()||'-';
  }
  function helperUnit(row){
    if(row?.internal_staff_id)return 'ในหน่วย';
    const unit=String(row?.unit_name||'').trim();
    return unit&&unit!=='หน่วยเวชศาสตร์บริการโลหิต'?unit:'นอกหน่วย';
  }
  function helperNamesHtml(h){
    if(!h?.loaded){
      if(h?.loading)return '<span class="v460-helper-loading">กำลังโหลดรายชื่อ…</span>';
      if(h?.error)return '<span class="v460-helper-error">โหลดรายชื่อไม่สำเร็จ</span>';
      return '<span class="v460-helper-loading">กำลังตรวจรายชื่อ…</span>';
    }
    if(!h.rows?.length)return '<span class="v460-helper-empty">ยังไม่มีผู้ลงชื่อมาช่วย</span>';
    return `<div class="v460-helper-names">${h.rows.map(r=>`<span class="v460-helper-name"><b>${esc(helperName(r))}</b><small>${esc(helperUnit(r))}</small></span>`).join('')}</div>`;
  }

  function rebuildOffdayManpower(root,date){
    const card=root.querySelector?.('[data-v440-holiday-manpower]');
    const api=window.cnmiDashboardHolidayManpowerV440;
    if(!card||!api?.offDayManpower)return;
    const m=api.offDayManpower(date),h=m.helpers||{};
    const scheduled=[...(m.scheduled||[])],groups=rosterGroupCounts(scheduled);
    const helperCount=h.loaded?Number(h.total||0):null;
    const total=scheduled.length+(helperCount==null?0:helperCount);
    const totalText=helperCount==null?`${scheduled.length}+…`:String(total);
    const holidayText=(()=>{try{const d=new Date(`${date}T12:00:00`),w=d.toLocaleDateString('th-TH',{weekday:'long'});return isHolidaySafe(date)?`${w} • ${holidayName(date)||'วันหยุดนักขัตฤกษ์'}`:w;}catch(_){return 'วันหยุด';}})();
    card.classList.add('v460-offday-manpower');
    card.innerHTML=`
      <div class="v440-title-row">
        <div class="v433-manpower-title">กำลังคนตามเวร <small>${esc(holidayText)}</small></div>
        <div class="v440-pills">${h.loaded?`<span class="v440-helper-pill">มาช่วย ${helperCount}</span>`:'<span class="v440-helper-pill muted">มาช่วย …</span>'}</div>
      </div>
      <div class="v440-main-count"><strong>${esc(totalText)}</strong><span>คน</span><small>รวมตารางเวร + คนมาช่วย</small></div>
      <div class="v440-breakdown v460-offday-breakdown">
        <div><span>จัดเวร</span><b>${scheduled.length}</b><small>คน</small></div>
        <div><span>คนมาช่วย</span><b>${helperCount==null?'…':helperCount}</b><small>คน</small></div>
        <div><span>รวม</span><b>${esc(totalText)}</b><small>คน</small></div>
      </div>
      <div class="v440-detail-lines v460-offday-detail">
        <div><b>เวร</b><span>MT ${groups.MT||0} • เคิก ${groups['เคิก']||0} • แพทย์ ${groups['แพทย์']||0}</span></div>
        <div class="v460-helper-detail"><b>คนมาช่วย</b>${helperNamesHtml(h)}</div>
      </div>
      <div class="v440-note">นับคนไม่ซ้ำจากตารางเวร + ผู้ลงชื่อมาช่วย • ไม่รับเวรแสดงแยกด้านล่าง</div>`;
  }

  function noDutyRows(date){
    const effective=r=>{try{return typeof isLeaveEffective==='function'?!!isLeaveEffective(r):!['cancelled','ยกเลิก'].includes(String(r?.status||'').toLowerCase());}catch(_){return true;}};
    const overlap=r=>{try{return typeof overlapsDate==='function'?!!overlapsDate(r,date):(norm(r?.start_date)<=date&&norm(r?.end_date||r?.start_date)>=date);}catch(_){return false;}};
    return (S().leaves||[]).filter(r=>effective(r)&&overlap(r)&&String(r?.type||r?.leave_type||'').split(':::')[0].trim()==='ไม่รับเวร')
      .sort((a,b)=>String(a?.created_at||'').localeCompare(String(b?.created_at||'')));
  }
  function rebuildNoDutyOnly(root,date){
    const sections=[...root.querySelectorAll?.('.card')||[]];
    const card=sections.find(c=>/ลา\s*\/\s*ไม่รับเวร|ไม่รับเวร/.test(String(c.querySelector?.('.section-title h3')?.textContent||'').trim())&&c.querySelector('.section-title'));
    if(!card)return;
    const title=card.querySelector('.section-title h3');if(title)title.textContent='ไม่รับเวร';
    [...card.children].forEach(ch=>{if(!ch.classList?.contains('section-title'))ch.remove();});
    const rows=noDutyRows(date);
    if(!rows.length){card.insertAdjacentHTML('beforeend','<div class="empty-state">ไม่มีคนไม่รับเวรในวันที่เลือก</div>');return;}
    const list=document.createElement('div');list.className='v460-no-duty-list';
    rows.forEach((r,i)=>{
      const seq=Number(r?.no_duty_sequence||r?.leave_sequence||0)||i+1;
      const item=document.createElement('div');item.className='v460-no-duty-row';
      item.innerHTML=`<span class="v460-no-duty-name">${esc(staffName(r.staff_id))}</span><span class="v460-no-duty-seq">ลำดับไม่รับเวร ${seq}</span><span class="v460-no-duty-badge">ไม่รับเวร</span>`;
      list.appendChild(item);
    });
    card.appendChild(list);
  }
  function hideOffdayLeaveStat(root){
    const stats=root.querySelector?.('.v401-dashboard-stats');if(!stats)return;
    const card=[...stats.querySelectorAll(':scope > .stat-card')].find(c=>/^คนลา(?:วันนี้)?$/.test(String(c.querySelector('.label')?.textContent||'').trim()));
    if(card)card.remove();
    stats.classList.add('v460-offday-stats');
  }

  function doctorButton(id,site,time){
    if(!id)return '<span class="v452-not-set">ยังไม่กำหนด</span>';
    return `<button type="button" class="v452-doctor-pill v455-doctor-contact-btn" data-v455-doctor-id="${esc(id)}" data-v455-site="${esc(site)}" data-v455-time="${esc(time)}" aria-label="ดูเบอร์โทร ${esc(staffName(id))}" title="แตะเพื่อดูเบอร์โทรแพทย์">${esc(staffName(id))}</button>`;
  }
  function rebuildOffdayPhysician(root,date){
    if(!isOffDay(date))return;
    const card=root.querySelector?.('[data-v452-physician-card]'),api=window.cnmiPhysicianConsultV452;
    if(!card||!api?.baseForDate||!api?.cache?.loaded)return;
    const m=api.baseForDate(date),id=m?.combined||null,time='24 ชม.',site='Donor & BB';
    const ready=card.querySelector('.v452-ready');
    if(ready){ready.textContent=`พร้อม ${id?1:0}/1`;ready.classList.toggle('is-complete',!!id);}
    const tbody=card.querySelector('.v452-dashboard-table tbody');
    if(tbody)tbody.innerHTML=`<tr><td>${esc(time)}</td><td><b>${esc(site)}</b></td><td>${doctorButton(id,site,time)}</td></tr>`;
    let list=card.querySelector('.v456-mobile-consult-list');
    if(!list){list=document.createElement('div');list.className='v456-mobile-consult-list';card.appendChild(list);}
    list.innerHTML=`<div class="v456-mobile-consult-row"><div class="v456-mobile-consult-top"><strong class="v456-mobile-consult-site">${esc(site)}</strong><span class="v456-mobile-consult-time">${esc(time)}</span></div><div class="v456-mobile-consult-doctor"><span class="v456-mobile-doctor-label">แพทย์</span>${id?doctorButton(id,site,time).replace('v455-doctor-contact-btn"','v455-doctor-contact-btn v456-mobile-doctor-button"'):'<span class="v452-not-set v456-mobile-not-set">ยังไม่กำหนด</span>'}</div></div>`;
  }

  function tradeSnapshot(note,key){const m=String(note||'').match(new RegExp(`\\[${key}=([^\\]]+)\\]`,'i'));if(!m?.[1])return'';try{return decodeURIComponent(m[1]);}catch(_){return m[1];}}
  function profilePendingRows(){return (S().profileChangeRequests||[]).filter(r=>['pending','รออนุมัติ','รอตรวจ','รอตรวจสอบ',''].includes(String(r?.status||'pending').trim().toLowerCase()));}
  function safeRows(res){return res&&!res.error?(res.data||[]):[];}
  function parseRpcPayload(data){if(!data)return{};if(typeof data==='string'){try{return JSON.parse(data)||{};}catch(_){return{};}}return data||{};}
  function currentMonthBangkok(){try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit'}).formatToParts(new Date()),m=Object.fromEntries(p.map(x=>[x.type,x.value]));return `${m.year}-${m.month}`;}catch(_){return monthOf(selectedDate());}}

  async function loadHelperCancelRequests(db){
    const months=Array.from({length:4},(_,i)=>addMonths(currentMonthBangkok(),i));
    const rows=[];
    for(const month of months){
      try{
        const res=await db.rpc('get_donor_helper_month_internal_v327',{p_month:month});
        if(res?.error)continue;
        const payload=parseRpcPayload(res.data),items=Array.isArray(payload?.rows)?payload.rows:[];
        items.filter(r=>String(r?.status||'').toLowerCase()==='cancel_requested').forEach(r=>rows.push({...r,_v460_month:month}));
      }catch(_){ }
    }
    const seen=new Set();return rows.filter(r=>{const k=String(r?.id||'');if(!k||seen.has(k))return false;seen.add(k);return true;});
  }

  async function loadAdminPending(force=false){
    if(!actualAdmin())return [];
    if(pendingCache.status==='loading'&&!force)return pendingCache.promise;
    if(pendingCache.status==='loaded'&&!force)return pendingCache.categories;
    const db=DB();if(!db)return[];
    pendingCache.status='loading';pendingCache.error='';
    const promise=(async()=>{
      try{
        const [tradesRes,otRes,leaveRes,profileRes,hrRes,helperCancels]=await Promise.all([
          db.from('roster_trade_requests').select('*').eq('status','confirmed').order('created_at',{ascending:false}).limit(200),
          db.from('ot_requests').select('*').in('status',['รออนุมัติ','pending']).order('work_date',{ascending:true}).limit(200),
          db.from('leave_requests').select('*').in('status',['รออนุมัติยกเลิก','cancel_requested','pending_cancel','pending_cancellation']).order('start_date',{ascending:true}).limit(200),
          db.from('profile_change_requests').select('*').order('created_at',{ascending:false}).limit(200),
          db.from('hr_checks').select('*').order('updated_at',{ascending:false}).limit(1000),
          loadHelperCancelRequests(db)
        ]);
        const trades=safeRows(tradesRes),ots=safeRows(otRes),leaveCancels=safeRows(leaveRes),hrRows=safeRows(hrRes);
        let profileRows=safeRows(profileRes);
        if(!profileRows.length&&profileRes?.error){
          const sid=S()?.profile?.id||null,email=S()?.profile?.email||S()?.session?.user?.email||null,uid=S()?.session?.user?.id||null;
          for(const fn of ['list_profile_change_requests_v57','list_profile_change_requests_v56','list_profile_change_requests_v52']){
            try{const q=await db.rpc(fn,{p_staff_id:sid,p_user_email:email,p_user_id:uid,p_is_admin:true});if(!q?.error&&Array.isArray(q?.data)&&q.data.length){profileRows=q.data;break;}}catch(_){ }
          }
        }
        if(profileRows.length)S().profileChangeRequests=profileRows;
        // V491: replace the HR snapshot even when the server returns zero rows.
        // Keeping an old non-empty state here was the main reason completed HR items
        // could reappear after reopening the Dashboard.
        S().hrChecks=hrRows;
        const assignmentIds=[...new Set(trades.map(r=>String(r?.from_assignment_id||'')).filter(Boolean))];
        let assignments=[];
        if(assignmentIds.length){
          for(let i=0;i<assignmentIds.length;i+=80){
            const q=await db.from('roster_assignments').select('id,duty_date,duty_code,staff_id').in('id',assignmentIds.slice(i,i+80));
            if(!q.error)assignments.push(...(q.data||[]));
          }
        }
        mergeRows('tradeRequests',trades);mergeRows('otRequests',ots);mergeRows('leaves',leaveCancels);mergeRows('rosterAssignments',assignments);
        const amap=new Map(assignments.map(a=>[String(a.id),a]));
        const tradeItems=trades.map(r=>{
          const a=amap.get(String(r.from_assignment_id||''))||{};
          const date=norm(a.duty_date)||norm(tradeSnapshot(r.note,'SELL_DATE'));
          const duty=a.duty_code||tradeSnapshot(r.note,'SELL_DUTY')||'เวร';
          return {id:r.id,page:'tradeRequests',month:monthOf(date),date,title:`${staffName(r.requester_id)} → ${staffName(r.receiver_id)}`,detail:`${date?thaiDate(date):'ไม่พบวันที่'} · ${duty}`};
        });
        const otItems=ots.map(r=>({id:r.id,page:'ot',month:monthOf(r.work_date),date:norm(r.work_date),title:staffName(r.staff_id),detail:`${thaiDate(norm(r.work_date))} · ${String(r.reason||'OT').trim()||'OT'}`}));
        const leaveItems=leaveCancels.map(r=>({id:r.id,page:'leave',month:monthOf(r.start_date),date:norm(r.start_date),title:staffName(r.staff_id),detail:`${String(r.type||r.leave_type||'ลา').split(':::')[0]} · ${thaiDate(norm(r.start_date))}${norm(r.end_date)&&norm(r.end_date)!==norm(r.start_date)?`–${thaiDate(norm(r.end_date))}`:''}`}));
        const profileItems=(profileRows.length?profileRows:profilePendingRows()).filter(r=>['pending','รออนุมัติ','รอตรวจ','รอตรวจสอบ',''].includes(String(r?.status||'pending').trim().toLowerCase())).map(r=>{const who=staffById(r.staff_id);return{id:r.id,page:'profileRequests',month:'',date:norm(r.created_at),title:who?(who.nickname||who.full_name||'-'):String(r.staff_nickname||r.staff_full_name||r.staff_email||'เจ้าหน้าที่'),detail:`ขอแก้ ${String(r.field_name||'ข้อมูลส่วนตัว')} · ${thaiDateTime(r.created_at)}`};});
        const helperItems=(helperCancels||[]).map(r=>({id:r.id,page:'donorHelpers',month:r._v460_month||monthOf(r.work_date),date:norm(r.work_date),title:helperName(r),detail:`${thaiDate(norm(r.work_date))} · ขอยกเลิกมาช่วย`}));
        let hrItems=[];
        try{
          // V491: build Admin HR work directly from the fresh hr_checks query.
          // Only rows that Staff already confirmed in HC iService are Admin work.
          const pendingHr=hrRows.filter(h=>{
            const st=String(h?.status||'').trim();
            return !!h?.hr_reported_date && st!=='ตรวจสอบแล้ว' && st!=='ยกเลิก';
          });
          const leaveIds=[...new Set(pendingHr.map(h=>String(h?.leave_request_id||'')).filter(Boolean))];
          let hrLeaves=[];
          for(let i=0;i<leaveIds.length;i+=80){
            const q=await db.from('leave_requests').select('*').in('id',leaveIds.slice(i,i+80));
            if(!q?.error)hrLeaves.push(...(q.data||[]));
          }
          const lmap=new Map(hrLeaves.map(r=>[String(r?.id||''),r]));
          // Update only the fetched HR-related leave rows in app state so the HR page
          // and Dashboard agree after a manual refresh.
          if(hrLeaves.length)mergeRows('leaves',hrLeaves);
          hrItems=pendingHr.map(h=>{
            const r=lmap.get(String(h?.leave_request_id||''));
            if(!r)return null;
            const type=String(r.type||r.leave_type||'ลา').split(':::')[0];
            return {id:r.id,page:'hr',month:monthOf(r.start_date),date:norm(r.start_date),title:staffName(r.staff_id),detail:`${type} · น้องแจ้งแล้ว · รอตรวจสอบ HR`};
          }).filter(Boolean);
        }catch(err){console.warn('[V491] fresh HR pending',err);}
        pendingCache.categories=[
          {key:'trade',label:'ขายเวร รอ Admin บันทึก',tone:'purple',items:tradeItems},
          {key:'ot',label:'OT รออนุมัติ',tone:'blue',items:otItems},
          {key:'leaveCancel',label:'ยกเลิกลา รออนุมัติ',tone:'orange',items:leaveItems},
          {key:'profile',label:'แก้ไขข้อมูลส่วนตัว',tone:'teal',items:profileItems},
          {key:'helper',label:'ยกเลิกคนมาช่วย',tone:'red',items:helperItems},
          {key:'hr',label:'ตรวจ HR',tone:'gray',items:hrItems}
        ].filter(c=>c.items.length);
        pendingCache.status='loaded';pendingCache.loadedAt=Date.now();
        return pendingCache.categories;
      }catch(err){
        pendingCache.status='error';pendingCache.error=String(err?.message||err||'โหลดรายการไม่สำเร็จ');console.warn('[V460] pending center',err);return[];
      }finally{
        pendingCache.promise=null;
        try{if(String(S().page||'')==='dashboard'&&typeof renderPage==='function')renderPage();}catch(_){ }
      }
    })();
    pendingCache.promise=promise;return promise;
  }

  function adminPendingPanel(){
    if(!actualAdmin())return'';
    if(pendingCache.status==='idle')return `<section class="card v460-admin-pending" data-v460-admin-pending><div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p>กด ↻ เมื่อต้องการตรวจรายการล่าสุดจาก Supabase</p></div><div class="v460-admin-head-actions"><span class="v460-admin-total is-loading">—</span><button type="button" class="v460-refresh-icon" data-v460-refresh-pending title="ตรวจรายการล่าสุด">↻</button></div></div></section>`;
    if(pendingCache.status==='loading')return `<section class="card v460-admin-pending" data-v460-admin-pending><div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p>กำลังรวมรายการจากทุกเดือน</p></div><span class="v460-admin-total is-loading">…</span></div></section>`;
    if(pendingCache.status==='error')return `<section class="card v460-admin-pending" data-v460-admin-pending><div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p class="v460-admin-error">${esc(pendingCache.error)}</p></div><button type="button" class="ghost-btn" data-v460-refresh-pending>ลองใหม่</button></div></section>`;
    const cats=pendingCache.categories||[],total=cats.reduce((n,c)=>n+c.items.length,0);
    if(!total)return `<section class="card v460-admin-pending is-clear" data-v460-admin-pending><div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p>ตอนนี้ไม่มีรายการค้างที่ต้องกดอนุมัติหรือบันทึก</p></div><div class="v460-admin-head-actions"><span class="v460-admin-total is-clear">0</span><button type="button" class="v460-refresh-icon" data-v460-refresh-pending title="รีเฟรช">↻</button></div></div></section>`;
    return `<section class="card v460-admin-pending" data-v460-admin-pending>
      <div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p>รวมทุกเดือนแล้ว ไม่ต้องไล่เปลี่ยนเดือนทีละเมนู</p></div><div class="v460-admin-head-actions"><span class="v460-admin-total">${total}</span><button type="button" class="v460-refresh-icon" data-v460-refresh-pending title="รีเฟรช">↻</button></div></div>
      <div class="v460-admin-categories">${cats.map(c=>`<div class="v460-admin-category tone-${esc(c.tone)}"><div class="v460-admin-category-head"><b>${esc(c.label)}</b><span>${c.items.length}</span></div><div class="v460-admin-items">${c.items.slice(0,6).map(item=>`<button type="button" class="v460-admin-item" data-v460-open-page="${esc(item.page)}" data-v460-open-month="${esc(item.month||'')}" data-v460-open-date="${esc(item.date||'')}"><span><b>${esc(item.title)}</b><small>${esc(item.detail)}</small></span><em>เปิด ›</em></button>`).join('')}${c.items.length>6?`<div class="v460-admin-more">และอีก ${c.items.length-6} รายการ</div>`:''}</div></div>`).join('')}</div>
    </section>`;
  }

  function injectAdminPending(root){
    if(!actualAdmin()||root.querySelector('[data-v460-admin-pending]'))return;
    const html=adminPendingPanel();if(!html)return;
    const t=document.createElement('template');t.innerHTML=html.trim();
    const nav=root.querySelector('[data-v443-dashboard-date-nav]');
    if(nav)nav.insertAdjacentElement('afterend',t.content.firstElementChild);
    else root.insertBefore(t.content.firstElementChild,root.firstChild);
  }

  function mutateDashboard(html){
    try{
      const date=selectedDate(),tpl=document.createElement('template');tpl.innerHTML=String(html||'');const root=tpl.content;
      if(isOffDay(date)){
        hideOffdayLeaveStat(root);
        rebuildOffdayManpower(root,date);
        rebuildNoDutyOnly(root,date);
        rebuildOffdayPhysician(root,date);
      }
      injectAdminPending(root);
      const out=document.createElement('div');out.appendChild(root.cloneNode(true));return out.innerHTML;
    }catch(err){console.warn('[V460] dashboard mutation',err);return html;}
  }

  const oldDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof oldDashboard==='function'){
    const wrapped=function renderDashboardV460(){return mutateDashboard(oldDashboard.apply(this,arguments));};
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  function openPendingTarget(button){
    const st=S(),page=button.getAttribute('data-v460-open-page')||'dashboard',month=button.getAttribute('data-v460-open-month')||'',date=button.getAttribute('data-v460-open-date')||'';
    forceAdminView();
    if(page==='tradeRequests'&&month){st.monthKey=month;st.tradeFilterStaff='';}
    if(page==='ot'&&month){st.otApprovalStatusFilter='รออนุมัติ';st.otApprovalStartDate=`${month}-01`;st.otApprovalEndDate=monthEnd(month);}
    if(page==='donorHelpers'&&month){st.donorHelperMonthV327=month;st.donorHelperLoadedMonthV327='';st.donorHelperErrorV327='';}
    if(page==='hr'&&month){st.hrFilterMonth=month;}
    if(page==='leave'&&month){try{st.leaveFilterMonth=month;}catch(_){ }}
    st.page=page;
    try{if(typeof renderPage==='function')renderPage();}catch(_){ }
    if(page==='donorHelpers'&&month){try{window.cnmiDonorHelperV327?.loadMonth?.(month,{force:true});}catch(_){ }}
    if(date){setTimeout(()=>{try{document.querySelector(`[data-date="${CSS.escape(date)}"]`)?.scrollIntoView({block:'center'});}catch(_){ }},120);}
  }

  document.addEventListener('click',e=>{
    const refresh=e.target?.closest?.('[data-v460-refresh-pending]');
    if(refresh){
      e.preventDefault();e.stopPropagation();
      pendingCache.status='idle';pendingCache.error='';pendingCache.categories=[];pendingCache.loadedAt=0;
      try{if(typeof renderPage==='function')renderPage();}catch(_){}
      loadAdminPending(true);
      return;
    }
    const open=e.target?.closest?.('[data-v460-open-page]');
    if(open){e.preventDefault();e.stopPropagation();openPendingTarget(open);}
  },true);

  const style=document.createElement('style');style.id='cnmi-v460-style';style.textContent=`
    .v401-dashboard-stats.v460-offday-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
    .v460-helper-detail{align-items:flex-start!important}.v460-helper-names{display:flex;gap:5px;flex-wrap:wrap;min-width:0}.v460-helper-name{display:inline-flex;align-items:center;gap:4px;padding:4px 7px;border:1px solid #cfe3f0;background:#f2f9fd;border-radius:999px;color:#285a79;line-height:1.15}.v460-helper-name b{min-width:0!important;font-size:10px}.v460-helper-name small{font-size:8px!important;color:#71899a!important}.v460-helper-loading,.v460-helper-empty{color:#7b8fa2}.v460-helper-error{color:#b45309}
    .v460-no-duty-list{display:grid;gap:8px}.v460-no-duty-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:10px 12px;border:1px solid #e1e9f1;border-radius:12px;background:#fbfdff}.v460-no-duty-name{font-weight:900;color:#263d52;font-size:14px}.v460-no-duty-seq,.v460-no-duty-badge{display:inline-flex;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:850}.v460-no-duty-seq{border:1px solid #c8d9e6;color:#537087;background:#fff}.v460-no-duty-badge{background:#eef1f4;color:#4d5d6b}
    .v460-admin-pending{margin:0 0 14px;border:1px solid #f2d5a8;background:linear-gradient(180deg,#fffdf8,#fff);box-shadow:0 6px 18px rgba(99,72,29,.05)}.v460-admin-pending.is-clear{border-color:#cde8d6;background:linear-gradient(180deg,#fbfffc,#fff)}.v460-admin-pending-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.v460-admin-pending-head h3{margin:0;color:#2b4052;font-size:17px}.v460-admin-pending-head p{margin:4px 0 0;color:#718397;font-size:11px}.v460-admin-head-actions{display:flex;align-items:center;gap:6px}.v460-admin-total{display:grid;place-items:center;min-width:36px;height:36px;padding:0 9px;border-radius:999px;background:#fff0d8;color:#a45a00;font-size:17px;font-weight:950;border:1px solid #ffd49a}.v460-admin-total.is-clear{background:#eaf8ef;border-color:#bee5ca;color:#197342}.v460-admin-total.is-loading{color:#73899b;background:#f2f6f9;border-color:#dce6ed}.v460-refresh-icon{width:32px;height:32px;border:1px solid #dae5ed;border-radius:50%;background:#fff;color:#57758b;font:inherit;font-weight:900;cursor:pointer}.v460-admin-error{color:#b42318!important}.v460-admin-categories{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:12px}.v460-admin-category{border:1px solid #e3eaf0;border-radius:13px;overflow:hidden;background:#fff}.v460-admin-category-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;background:#f8fafc}.v460-admin-category-head b{font-size:12px;color:#344d61}.v460-admin-category-head span{min-width:24px;height:24px;padding:0 6px;border-radius:999px;display:grid;place-items:center;font-size:10px;font-weight:900;background:#eef3f7;color:#5c7285}.v460-admin-items{display:grid}.v460-admin-item{appearance:none;border:0;border-top:1px solid #edf1f4;background:#fff;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;padding:9px 10px;cursor:pointer;color:inherit;font:inherit}.v460-admin-item:hover{background:#f8fbfd}.v460-admin-item>span{display:grid;gap:2px;min-width:0}.v460-admin-item b{font-size:11px;color:#294257;overflow-wrap:anywhere}.v460-admin-item small{font-size:9px;color:#778a9b;line-height:1.35}.v460-admin-item em{font-size:9px;font-style:normal;font-weight:850;color:#2677a8;white-space:nowrap}.v460-admin-more{padding:7px 10px;border-top:1px solid #edf1f4;color:#7c8f9e;font-size:9px}.tone-purple .v460-admin-category-head{background:#faf7ff}.tone-purple .v460-admin-category-head span{background:#eee6ff;color:#6541a5}.tone-blue .v460-admin-category-head{background:#f2f9ff}.tone-blue .v460-admin-category-head span{background:#e2f2ff;color:#2472a5}.tone-orange .v460-admin-category-head{background:#fff8ef}.tone-orange .v460-admin-category-head span{background:#ffedd5;color:#a85a00}.tone-teal .v460-admin-category-head{background:#f1fbf9}.tone-teal .v460-admin-category-head span{background:#dff5ef;color:#267562}.tone-red .v460-admin-category-head{background:#fff6f5}.tone-red .v460-admin-category-head span{background:#ffe4e1;color:#b33e32}
    @media(max-width:820px){.v401-dashboard-stats.v460-offday-stats{grid-template-columns:1fr}.v460-helper-name{padding:5px 8px}.v460-helper-name b{font-size:12px}.v460-helper-name small{font-size:9px!important}.v460-no-duty-row{padding:11px 12px}.v460-no-duty-name{font-size:16px}.v460-no-duty-seq,.v460-no-duty-badge{font-size:11px;padding:4px 8px}.v460-admin-pending{margin-bottom:13px}.v460-admin-pending-head h3{font-size:18px}.v460-admin-pending-head p{font-size:12px;line-height:1.4}.v460-admin-categories{grid-template-columns:1fr;gap:8px}.v460-admin-category-head{padding:10px 11px}.v460-admin-category-head b{font-size:14px}.v460-admin-item{padding:11px}.v460-admin-item b{font-size:13px}.v460-admin-item small{font-size:11px}.v460-admin-item em{font-size:11px}.v460-admin-more{font-size:11px}.v460-offday-detail{font-size:12px!important}}
  `;document.head.appendChild(style);

  window.cnmiV460={version:VERSION,pendingCache,loadAdminPending,mutateDashboard};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v460-offday-consult-helper-admin-alerts.js", error); }
;

/* Original source: patch-v461-dashboard-no-duty-detail-click.js */
try {
/* CNMI Staff Planner V461
 * Restore no-duty detail interaction on the V460 off-day Dashboard card.
 * - Entire "ไม่รับเวร" row is tappable/clickable.
 * - Reuses V436 original submission-time popup (leave_requests.created_at).
 * - Keyboard Enter/Space supported.
 * Display-only. No SQL/schema/write changes.
 */
(function(){
  'use strict';
  const VERSION='V461_DASHBOARD_NO_DUTY_DETAIL_CLICK';
  if(window.__CNMI_V461_DASHBOARD_NO_DUTY_DETAIL_CLICK__)return;
  window.__CNMI_V461_DASHBOARD_NO_DUTY_DETAIL_CLICK__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function norm(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function selectedDate(){
    try{return norm(window.cnmiDashboardDateV443?.selectedDate?.())||norm(S().dashboardDateV443)||norm(typeof todayStr==='function'?todayStr():'');}
    catch(_){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  }
  function staffLabel(id){
    const p=(S().staff||[]).find(x=>String(x?.id||'')===String(id||''));
    return String(p?.nickname||p?.full_name||p?.email||'').trim();
  }
  function thaiDate(date){try{return typeof formatThaiDate==='function'?String(formatThaiDate(date)||date):date;}catch(_){return date;}}
  function submittedText(row){try{return String(window.cnmiNoDutySequenceV436?.submittedDateTime?.(row)||'').trim();}catch(_){return '';}}

  function decorate(html){
    try{
      const api=window.cnmiNoDutySequenceV436;
      if(!api?.sequenceForDate)return html;
      const date=selectedDate();
      const seq=api.sequenceForDate(date)||[];
      if(!seq.length)return html;

      const tpl=document.createElement('template');tpl.innerHTML=String(html||'');
      const rows=[...tpl.content.querySelectorAll('.v460-no-duty-row')];
      if(!rows.length)return html;

      const unused=seq.slice();
      rows.forEach((el,index)=>{
        const displayed=String(el.querySelector('.v460-no-duty-name')?.textContent||'').trim();
        let hitIndex=unused.findIndex(x=>staffLabel(x.staff_id)===displayed);
        if(hitIndex<0&&unused[index])hitIndex=index;
        if(hitIndex<0)return;
        const hit=unused.splice(hitIndex,1)[0];
        const rank=Number(hit?.rank)||index+1;
        const staffId=String(hit?.staff_id||hit?.row?.staff_id||'');
        if(!staffId)return;

        // V436's existing capture listener opens the authoritative popup when
        // any ancestor has data-v436-no-duty-rank/date/staff.
        el.dataset.v436NoDutyRank=String(rank);
        el.dataset.v436Date=date;
        el.dataset.v436Staff=staffId;
        el.dataset.v461NoDutyDetail='true';
        el.setAttribute('role','button');
        el.setAttribute('tabindex','0');
        const submitted=submittedText(hit.row);
        const aria=`ดูรายละเอียดไม่รับเวร ลำดับ ${rank} วันที่ ${thaiDate(date)}${submitted?` บันทึกครั้งแรก ${submitted}`:''}`;
        el.setAttribute('aria-label',aria);
        el.setAttribute('title','แตะดูวันที่และเวลาที่ลงไม่รับเวร');

        const seqBadge=el.querySelector('.v460-no-duty-seq');
        if(seqBadge){
          seqBadge.classList.add('v461-no-duty-detail-hint');
          seqBadge.setAttribute('aria-hidden','true');
        }
      });

      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));return holder.innerHTML;
    }catch(err){console.warn(`[${VERSION}] dashboard decoration skipped`,err);return html;}
  }

  const oldDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof oldDashboard==='function'){
    const wrapped=function renderDashboardV461(){return decorate(oldDashboard.apply(this,arguments));};
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  document.addEventListener('keydown',event=>{
    if(event.key!=='Enter'&&event.key!==' ')return;
    const row=event.target?.closest?.('[data-v461-no-duty-detail]');
    if(!row)return;
    event.preventDefault();
    row.click();
  },true);

  const style=document.createElement('style');style.id='cnmi-v461-dashboard-no-duty-detail-click';style.textContent=`
    .v460-no-duty-row[data-v461-no-duty-detail]{cursor:pointer;touch-action:manipulation;transition:background .12s ease,border-color .12s ease,box-shadow .12s ease}
    .v460-no-duty-row[data-v461-no-duty-detail]:hover{background:#f5f9fc;border-color:#cbdce8}
    .v460-no-duty-row[data-v461-no-duty-detail]:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(80,130,165,.18)}
    .v460-no-duty-row[data-v461-no-duty-detail] .v461-no-duty-detail-hint::after{content:'  • แตะดูเวลา';font-weight:800;color:#71879a}
    @media(max-width:820px){.v460-no-duty-row[data-v461-no-duty-detail]{min-height:50px}.v460-no-duty-row[data-v461-no-duty-detail] .v461-no-duty-detail-hint::after{content:'  • แตะดู'}}
  `;document.head.appendChild(style);

  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v461-dashboard-no-duty-detail-click.js", error); }
;

/* Original source: patch-v462-physician-month-staff-lifecycle.js */
try {
/* CNMI Staff Planner V462
 * Physician monthly visibility + staff lifecycle dates + historical schedule preservation.
 *
 * 1) ตารางเวรประจำเดือน: shows a compact Physician Consult summary with tappable doctor names.
 * 2) Staff lifecycle:
 *    - employment_start_date: first employment/use date.
 *    - employment_end_date: last day the account may be used and staff is eligible for future schedules.
 *    - daily_position_start_date: first day counted as regular staff for daytime positions.
 * 3) Historical safety:
 *    - Existing roster/daily-position assignments remain visible after a staff member becomes inactive
 *      or transitions from trainee -> regular.
 *    - Future months exclude staff outside their employment range.
 * 4) Account access automatically stops after employment_end_date (Asia/Bangkok).
 * Requires SQL_V462_STAFF_LIFECYCLE.sql once.
 */
(function(){
  'use strict';
  const VERSION='V462_PHYSICIAN_MONTH_STAFF_LIFECYCLE';
  if(window.__CNMI_V462_PHYSICIAN_MONTH_STAFF_LIFECYCLE__)return;
  window.__CNMI_V462_PHYSICIAN_MONTH_STAFF_LIFECYCLE__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function DB(){try{if(typeof sb!=='undefined'&&sb?.from)return sb;}catch(_){} return window.supabaseClient||window.sb||null;}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(v==null?'':String(v)):String(v??'');}catch(_){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function norm(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function pad(n){return String(n).padStart(2,'0');}
  function bangkokToday(){
    try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),m=Object.fromEntries(p.map(x=>[x.type,x.value]));return `${m.year}-${m.month}-${m.day}`;}
    catch(_){const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
  }
  function monthBounds(key){const m=/^(\d{4})-(\d{2})$/.exec(String(key||''));if(!m)return null;const y=Number(m[1]),mo=Number(m[2]),last=new Date(y,mo,0).getDate();return {key:String(key),first:`${key}-01`,last:`${key}-${pad(last)}`};}
  function monthDates(key){const b=monthBounds(key);if(!b)return[];return Array.from({length:Number(b.last.slice(8))},(_,i)=>`${key}-${pad(i+1)}`);}
  function thaiDate(date){try{return typeof formatThaiDate==='function'?formatThaiDate(date):new Date(`${date}T12:00:00`).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'});}catch(_){return date;}}
  function thaiMonth(key){try{const [y,m]=String(key).split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('th-TH',{month:'long',year:'numeric'});}catch(_){return key;}}
  function isWeekendSafe(date){try{return typeof isWeekend==='function'?!!isWeekend(date):[0,6].includes(new Date(`${date}T12:00:00`).getDay());}catch(_){return false;}}
  function isHolidaySafe(date){try{return typeof isHolidayDate==='function'?!!isHolidayDate(date):false;}catch(_){return false;}}
  function staffById(id){return (S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||null;}
  function staffName(id){const p=staffById(id);return p?(p.nickname||p.full_name||p.email||'-'):'-';}
  function explicitFalse(v){return v===false||['false','0','no','off','ปิด'].includes(String(v??'').trim().toLowerCase());}
  function activeNow(p){if(!p)return false;const raw=Object.prototype.hasOwnProperty.call(p,'active')?p.active:p.is_active;return !explicitFalse(raw)&&raw!=null;}
  function actualAdmin(){try{return typeof window.isActualAdminV167==='function'?!!window.isActualAdminV167():(typeof isAdmin==='function'&&!!isAdmin());}catch(_){return String(S()?.profile?.role||'').toLowerCase()==='admin';}}
  function employmentStart(p){return norm(p?.employment_start_date||p?.start_date||'');}
  function employmentEnd(p){return norm(p?.employment_end_date||'');}
  function dailyPositionStart(p){return norm(p?.daily_position_start_date||'');}
  function employmentOn(p,date){const d=norm(date),start=employmentStart(p),end=employmentEnd(p);if(!d)return true;if(start&&d<start)return false;if(end&&d>end)return false;return true;}
  function employmentOverlapsMonth(p,key){const b=monthBounds(key);if(!b)return true;const start=employmentStart(p),end=employmentEnd(p);return (!start||start<=b.last)&&(!end||end>=b.first);}
  function dailyPositionOn(p,date){const d=norm(date),start=dailyPositionStart(p);return employmentOn(p,d)&&(!start||!d||d>=start);}
  function isRosterBase(p){if(!p||String(p?.staff_type||'').trim()==='แพทย์'||p?.maternity_status)return false;const v=p?.roster_enabled??p?.duty_enabled??p?.can_roster??p?.is_roster_enabled??p?.schedule_enabled??p?.is_schedule_enabled??p?.['สถานะจัดเวร'];return !explicitFalse(v);}
  function order(rows){try{return typeof orderedStaff==='function'?orderedStaff(rows):rows;}catch(_){return rows;}}
  function monthAssignments(key){try{return typeof getAssignmentsForMonth==='function'?(getAssignmentsForMonth(key)||[]):((S().rosterAssignments||[]).filter(r=>norm(r?.duty_date).startsWith(key)));}catch(_){return (S().rosterAssignments||[]).filter(r=>norm(r?.duty_date).startsWith(key));}}
  function assignmentStaffIds(key){return new Set(monthAssignments(key).map(r=>String(r?.staff_id||'')).filter(Boolean));}
  function rosterStaffForMonth(key){
    const ids=assignmentStaffIds(key),rows=(S().staff||[]).filter(p=>{
      if(!p?.id||String(p?.staff_type||'').trim()==='แพทย์'||p?.maternity_status)return false;
      if(ids.has(String(p.id)))return true; // saved history must stay visible
      if(!isRosterBase(p)||!employmentOverlapsMonth(p,key))return false;
      if(activeNow(p))return true;
      // Planned leaver may be inactive today but should remain visible in their historical employment month.
      return !!employmentEnd(p);
    });
    return order(rows);
  }
  function scheduleMonthKey(){return String(S().monthKey||new Date().toISOString().slice(0,7)).slice(0,7);}
  function selectedDashboardDate(){try{return norm(window.cnmiDashboardDateV443?.selectedDate?.())||norm(S().dashboardDateV443)||bangkokToday();}catch(_){return bangkokToday();}}

  function assignGlobal(name,value){try{window[name]=value;}catch(_){}try{(0,eval)(`${name}=window[${JSON.stringify(name)}]`);}catch(_){} }

  // Preserve monthly roster history instead of filtering assignments by today's Active status.
  assignGlobal('scheduleStaffList',function scheduleStaffListV462(){return rosterStaffForMonth(scheduleMonthKey());});
  assignGlobal('scheduleAssignmentsForMonth',function scheduleAssignmentsForMonthV462(key=scheduleMonthKey()){
    return monthAssignments(key).filter(r=>norm(r?.duty_date).startsWith(key));
  });

  // Date-aware daytime candidate pool. Saved rows are rendered separately by V275 and are never deleted here.
  const previousDailyWorking=window.dailyWorkingStaff||(typeof dailyWorkingStaff==='function'?dailyWorkingStaff:null);
  if(typeof previousDailyWorking==='function')assignGlobal('dailyWorkingStaff',function dailyWorkingStaffV462(date){return (previousDailyWorking(date)||[]).filter(p=>dailyPositionOn(p,date));});
  const previousCandidate=window.positionCandidateOk||(typeof positionCandidateOk==='function'?positionCandidateOk:null);
  if(typeof previousCandidate==='function')assignGlobal('positionCandidateOk',function positionCandidateOkV462(staff,row,date){return dailyPositionOn(staff,date)&&previousCandidate(staff,row,date);});

  function doctorButton(id,site,time){
    if(!id)return '<span class="v452-not-set">ยังไม่กำหนด</span>';
    return `<button type="button" class="v452-doctor-pill v455-doctor-contact-btn v462-month-doctor" data-v455-doctor-id="${esc(id)}" data-v455-site="${esc(site)}" data-v455-time="${esc(time)}" title="แตะเพื่อดูเบอร์โทรแพทย์">${esc(staffName(id))}</button>`;
  }
  function compressOnCall(key){
    const api=window.cnmiPhysicianConsultV452;if(!api?.baseForDate)return[];
    const dates=monthDates(key),out=[];let cur=null;
    dates.forEach(date=>{
      const id=api.baseForDate(date)?.combined||'';
      if(cur&&String(cur.id)===String(id)){cur.end=date;return;}
      if(cur)out.push(cur);cur={start:date,end:date,id};
    });
    if(cur)out.push(cur);return out;
  }
  function weekdayBase(key){
    const api=window.cnmiPhysicianConsultV452;if(!api?.baseForDate)return {donor:'',bb:'',exceptions:[]};
    const weekdays=monthDates(key).filter(d=>!isWeekendSafe(d)&&!isHolidaySafe(d));if(!weekdays.length)return {donor:'',bb:'',exceptions:[]};
    const models=weekdays.map(d=>({date:d,m:api.baseForDate(d)}));
    const freq=new Map();models.forEach(x=>{const k=`${x.m?.donor||''}|${x.m?.bb||''}`;freq.set(k,(freq.get(k)||0)+1);});
    const base=[...freq.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0]||'|';const [donor,bb]=base.split('|');
    const exceptions=models.filter(x=>String(x.m?.donor||'')!==String(donor)||String(x.m?.bb||'')!==String(bb));
    return {donor,bb,exceptions};
  }
  function physicianMonthCard(key){
    const api=window.cnmiPhysicianConsultV452;
    if(!api)return '';
    if(!api.cache?.loaded){api.ensureLoaded?.();return `<section class="card v462-physician-month-card" data-v462-physician-month><div class="section-title"><div><h3>แพทย์ Consult · ${esc(thaiMonth(key))}</h3><p class="hint">กำลังโหลดตารางแพทย์…</p></div></div></section>`;}
    if(api.cache?.unavailable)return '';
    const day=weekdayBase(key),oncall=compressOnCall(key),exceptions=day.exceptions||[];
    return `<section class="card v462-physician-month-card" data-v462-physician-month>
      <div class="section-title"><div><h3>แพทย์ Consult · ${esc(thaiMonth(key))}</h3><p class="hint">ชื่อแพทย์กดดูเบอร์โทรได้ • วันธรรมดา 16:00–08:00 / เสาร์–อาทิตย์–นักขัตฤกษ์ 24 ชม.</p></div>${actualAdmin()?'<button type="button" class="ghost-btn" data-page="physicianConsult">จัดการตาราง</button>':''}</div>
      <div class="v462-physician-month-grid">
        <div class="v462-physician-block"><b>ในเวลา จ.–ศ. 08:00–16:00</b><div><span>Donor</span>${doctorButton(day.donor,'Donor','08:00–16:00')}</div><div><span>Blood Bank</span>${doctorButton(day.bb,'Blood Bank','08:00–16:00')}</div></div>
        <div class="v462-physician-block"><b>On-call / วันหยุด</b>${oncall.length?oncall.map(r=>`<div class="v462-oncall-row"><span>${esc(r.start===r.end?thaiDate(r.start):`${thaiDate(r.start)} – ${thaiDate(r.end)}`)}</span>${doctorButton(r.id,'Donor & BB','วันธรรมดา 16:00–08:00 / วันหยุด 24 ชม.')}</div>`).join(''):'<div class="v462-empty-line">ยังไม่กำหนดแพทย์ On-call</div>'}</div>
      </div>
      ${exceptions.length?`<div class="v462-physician-exceptions"><b>แก้เฉพาะวัน</b>${exceptions.map(x=>`<span>${esc(thaiDate(x.date))}: Donor ${esc(staffName(x.m?.donor))} · BB ${esc(staffName(x.m?.bb))}</span>`).join('')}</div>`:''}
    </section>`;
  }

  // Staff monthly schedule page: physician summary appears before the roster table.
  const previousMonthly=window.renderMonthlySchedulePage||(typeof renderMonthlySchedulePage==='function'?renderMonthlySchedulePage:null);
  if(typeof previousMonthly==='function'){
    const wrapped=function renderMonthlySchedulePageV462(){const key=scheduleMonthKey();const card=physicianMonthCard(key);return `${card}${previousMonthly.apply(this,arguments)}`;};
    assignGlobal('renderMonthlySchedulePage',wrapped);
  }

  function injectPhysicianIntoAdminScheduler(){
    if(String(S().page||'')!=='scheduler')return;
    const root=document.getElementById('pageContent');if(!root||root.querySelector('[data-v462-physician-month]'))return;
    const key=scheduleMonthKey(),html=physicianMonthCard(key);if(!html)return;
    const t=document.createElement('template');t.innerHTML=html.trim();const page=root.querySelector('.v275-page')||root;page.insertBefore(t.content.firstElementChild,page.firstChild);
  }

  // Decorate Users page with lifecycle explanation/status. Fields themselves are emitted by V396 (updated in V462 package).
  const previousUsers=window.renderUsersPage||(typeof renderUsersPage==='function'?renderUsersPage:null);
  if(typeof previousUsers==='function'){
    const wrapped=function renderUsersPageV462(){
      let html=String(previousUsers.apply(this,arguments)||'');
      try{
        const p=(S().staff||[]).find(x=>String(x?.id||'')===String(S().usersStaffId||''));
        const end=employmentEnd(p),dp=dailyPositionStart(p),status=[];
        if(end)status.push(`ใช้งานถึง ${thaiDate(end)}`);if(dp)status.push(`เริ่มตัวจริง ${thaiDate(dp)}`);
        const note=`<div class="v462-lifecycle-help"><b>ช่วงการใช้งาน</b><span>กรณีลาออก ไม่ต้องปิด Active ล่วงหน้า: ใส่ “ใช้งานถึงวันที่” ระบบจะให้เข้าแอปได้ถึงวันนั้น และหยุดนำชื่อไปจัดตารางหลังวันสิ้นสุดโดยอัตโนมัติ</span>${status.length?`<em>${esc(status.join(' • '))}</em>`:''}</div>`;
        html=html.replace('<div class="admin-user-form">',`${note}<div class="admin-user-form">`);
      }catch(_){ }
      return html;
    };
    assignGlobal('renderUsersPage',wrapped);
  }

  // Final Auth-aware create flow: keep V161 account creation, then save lifecycle dates by email.
  const previousSaveNew=window.saveNewStaff||(typeof saveNewStaff==='function'?saveNewStaff:null);
  if(typeof previousSaveNew==='function'){
    const wrapped=async function saveNewStaffV462(form){
      const fd=new FormData(form),email=String(fd.get('email')||'').trim().toLowerCase(),dates={employment_start_date:norm(fd.get('employment_start_date'))||null,employment_end_date:norm(fd.get('employment_end_date'))||null,daily_position_start_date:norm(fd.get('daily_position_start_date'))||null};
      const existedBefore=(S().staff||[]).some(p=>String(p?.email||'').trim().toLowerCase()===email);
      await previousSaveNew(form);
      if(!email||existedBefore||!Object.values(dates).some(Boolean))return;
      const created=(S().staff||[]).find(p=>String(p?.email||'').trim().toLowerCase()===email);if(!created?.id)return;
      const db=DB();if(!db)return;
      try{const q=await db.from('staff_profiles').update(dates).eq('id',created.id);if(q.error)throw q.error;try{await loadAllData();renderPage();}catch(_){ }}catch(err){console.warn('[V462] save new staff lifecycle',err);try{showToast(`สร้างบัญชีแล้ว แต่บันทึกช่วงวันที่ไม่สำเร็จ: ${err.message||err}`);}catch(_){ }}
    };
    assignGlobal('saveNewStaff',wrapped);
  }

  function accessExpired(p,date=bangkokToday()){const end=employmentEnd(p);return !!end&&date>end;}
  async function enforceAccess(){
    const p=S().profile;if(!p||!accessExpired(p))return false;
    try{if(typeof clearCachedAppSession==='function')clearCachedAppSession();}catch(_){ }
    try{await DB()?.auth?.signOut?.();}catch(_){ }
    try{document.getElementById('appView')?.classList.add('hidden');document.getElementById('authView')?.classList.remove('hidden');}catch(_){ }
    try{showToast(`สิทธิ์ใช้งานสิ้นสุดวันที่ ${thaiDate(employmentEnd(p))} กรุณาติดต่อ Admin`);}catch(_){ }
    return true;
  }
  const previousEnter=window.enterApp||(typeof enterApp==='function'?enterApp:null);
  if(typeof previousEnter==='function'){
    const wrapped=async function enterAppV462(){
      try{if(typeof loadProfile==='function')await loadProfile();}catch(_){ }
      if(await enforceAccess())return;
      return previousEnter.apply(this,arguments);
    };
    assignGlobal('enterApp',wrapped);
  }
  window.addEventListener('focus',()=>{enforceAccess();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)enforceAccess();});
  setInterval(()=>{if(S().profile)enforceAccess();},60000);

  // Life-cycle aware weekday manpower so a leaver is not counted after their end date.
  function groupOf(p){if(window.cnmiPersonTypeV516?.group)return window.cnmiPersonTypeV516.group(p);const t=`${p?.staff_type||''} ${p?.role||''}`;if(/^(แพทย์|physician|doctor)$/i.test(String(p?.staff_type||'').trim()))return 'แพทย์';if(String(p?.staff_type||'').trim()==='เคิก'||/clerk|ธุรการ/i.test(t))return 'เคิก';return 'MT';}
  function actualLeave(row){try{if(typeof isLeaveEffective==='function'&&!isLeaveEffective(row))return false;}catch(_){ }const t=String(row?.type||row?.leave_type||'').split(':::')[0].trim();return !!t&&t!=='ไม่รับเวร';}
  function overlap(row,date){return norm(row?.start_date)<=date&&norm(row?.end_date||row?.start_date)>=date;}
  function period(row){const x=String(row?.leave_period||row?.period||'เต็มวัน').toLowerCase();if(/ครึ่งเช้า|morning/.test(x))return'morning';if(/ครึ่งบ่าย|afternoon/.test(x))return'afternoon';return'full';}
  function manpower(date){
    const staff=(S().staff||[]).filter(p=>activeNow(p)&&employmentOn(p,date)),byId=new Set(staff.map(p=>String(p.id))),am=new Set(),pm=new Set();
    (S().leaves||[]).forEach(r=>{const id=String(r?.staff_id||'');if(!byId.has(id)||!actualLeave(r)||!overlap(r,date))return;const k=period(r);if(k==='full'||k==='morning')am.add(id);if(k==='full'||k==='afternoon')pm.add(id);});
    const groups=['MT','เคิก','แพทย์'],total=Object.fromEntries(groups.map(g=>[g,0])),morning=Object.fromEntries(groups.map(g=>[g,0])),afternoon=Object.fromEntries(groups.map(g=>[g,0]));
    staff.forEach(p=>{const id=String(p.id),g=groupOf(p);total[g]++;if(!am.has(id))morning[g]++;if(!pm.has(id))afternoon[g]++;});const sum=o=>groups.reduce((n,g)=>n+(o[g]||0),0);return{total,morning,afternoon,morningCount:sum(morning),afternoonCount:sum(afternoon)};
  }
  function updateManpowerCard(root,date){
    if(isWeekendSafe(date)||isHolidaySafe(date))return;const card=root.querySelector?.('[data-v433-manpower]');if(!card)return;const m=manpower(date),groups=['MT','เคิก','แพทย์'];
    const totals=card.querySelectorAll('.v433-period-totals strong');if(totals[0])totals[0].textContent=m.morningCount;if(totals[1])totals[1].textContent=m.afternoonCount;
    const lines=[...card.querySelectorAll('.v433-type-line')];[['เช้า',m.morning],['บ่าย',m.afternoon]].forEach(([label,c],i)=>{if(!lines[i])return;lines[i].innerHTML=`<b>${label}</b>${groups.map(g=>`<span>${g==='เคิก'?'เคิก':g} <strong>${c[g]||0}</strong>/${m.total[g]||0}</span>`).join('')}`;});
  }
  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV462(){let html=String(previousDashboard.apply(this,arguments)||'');try{const tpl=document.createElement('template');tpl.innerHTML=html;updateManpowerCard(tpl.content,selectedDashboardDate());const h=document.createElement('div');h.appendChild(tpl.content.cloneNode(true));html=h.innerHTML;}catch(e){console.warn('[V462] dashboard lifecycle',e);}return html;};
    assignGlobal('renderDashboard',wrapped);
  }

  // Final render wrapper: add physician card to Admin manual scheduler after V275 replaces page content.
  const previousRender=window.renderPage||(typeof renderPage==='function'?renderPage:null);
  if(typeof previousRender==='function'){
    const wrapped=function renderPageV462(){const ret=previousRender.apply(this,arguments);try{if(String(S().page||'')==='scheduler'){window.cnmiPhysicianConsultV452?.ensureLoaded?.();injectPhysicianIntoAdminScheduler();}}catch(_){ }return ret;};
    assignGlobal('renderPage',wrapped);
  }

  document.addEventListener('change',e=>{
    if(!e.target?.matches?.('[data-field="employment_start_date"],[data-field="employment_end_date"],[data-field="daily_position_start_date"]'))return;
    const card=e.target.closest('[data-staff-row]');if(!card)return;
    const start=norm(card.querySelector('[data-field="employment_start_date"]')?.value),end=norm(card.querySelector('[data-field="employment_end_date"]')?.value),dp=norm(card.querySelector('[data-field="daily_position_start_date"]')?.value);
    if(start&&end&&end<start){try{showToast('วันสิ้นสุดการใช้งานต้องไม่ก่อนวันเริ่มงาน');}catch(_){ }e.target.value='';}
    if(dp&&end&&dp>end){try{showToast('วันเริ่มเป็นตัวจริงต้องไม่หลังวันสิ้นสุดการใช้งาน');}catch(_){ }e.target.value='';}
  },true);

  const style=document.createElement('style');style.id='cnmi-v462-style';style.textContent=`
    .v462-physician-month-card{margin-bottom:14px}.v462-physician-month-card .section-title{align-items:flex-start}.v462-physician-month-grid{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:10px}.v462-physician-block{border:1px solid #e1eaf1;border-radius:13px;padding:11px;background:#fbfdff;display:grid;gap:8px}.v462-physician-block>b{color:#334f67}.v462-physician-block>div,.v462-oncall-row{display:flex;align-items:center;justify-content:space-between;gap:9px}.v462-physician-block>div>span,.v462-oncall-row>span{font-size:11px;color:#71879a}.v462-month-doctor{white-space:nowrap}.v462-empty-line{color:#8ca0b0!important;justify-content:flex-start!important}.v462-physician-exceptions{margin-top:9px;padding:9px 11px;border-radius:11px;background:#fff8e9;display:flex;gap:7px;flex-wrap:wrap;font-size:10px;color:#80622e}.v462-physician-exceptions>b{color:#76520e}.v462-lifecycle-help{margin:0 0 12px;padding:11px 12px;border-radius:12px;background:#eef8ff;border:1px solid #cfe6f6;display:grid;gap:4px;color:#496b83}.v462-lifecycle-help b{color:#245b7d}.v462-lifecycle-help span{font-size:11px;line-height:1.45}.v462-lifecycle-help em{font-size:10px;font-style:normal;font-weight:850;color:#1c7250}.v462-lifecycle-off{background:#f7f9fb!important}.v462-lifecycle-cell{display:block;color:#9aa9b5;font-size:9px;line-height:1.2;text-align:center;padding:4px}.v462-preserved-note{display:block;margin-top:4px;color:#a16a17!important;font-size:8px!important;line-height:1.25}.admin-user-form label small.hint{display:block;font-size:9px;line-height:1.3;color:#7c8e9d;font-weight:500;margin-top:3px}
    @media(max-width:820px){.v462-physician-month-grid{grid-template-columns:1fr}.v462-physician-block{padding:12px}.v462-physician-block>b{font-size:14px}.v462-physician-block>div>span,.v462-oncall-row>span{font-size:12px}.v462-lifecycle-help span{font-size:12px}.v462-lifecycle-help em{font-size:11px}.v462-lifecycle-cell{font-size:10px}.v462-preserved-note{font-size:9px!important}}
  `;document.head.appendChild(style);

  // Warm consult cache for schedule pages; rerender once names are ready.
  setTimeout(()=>{try{window.cnmiPhysicianConsultV452?.ensureLoaded?.().then(()=>{if(['schedule','scheduler'].includes(String(S().page||''))&&typeof renderPage==='function')renderPage();});}catch(_){ }},900);

  window.cnmiStaffLifecycleV462={version:VERSION,bangkokToday,employmentOn,employmentOverlapsMonth,dailyPositionOn,rosterStaffForMonth,physicianMonthCard,enforceAccess};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v462-physician-month-staff-lifecycle.js", error); }
;

/* Original source: patch-v463-dashboard-offday-physician-only.js */
try {
/* CNMI Staff Planner V463
 * Dashboard physician consult visibility on off-days + remove physician summary from monthly roster pages.
 *
 * 1) Dashboard:
 *    - Weekdays remain unchanged (Donor / Blood Bank / On-call).
 *    - Saturday / Sunday / public holiday always gets a Physician Consult card.
 *    - Off-day card shows one Donor & BB physician for 24 hours from the existing on-call schedule.
 *    - Physician name remains tappable for V455 phone popup; mobile uses V456-style card.
 * 2) Monthly roster pages:
 *    - Remove V462 physician monthly summary from both Staff monthly roster and Admin scheduler.
 *
 * No SQL/schema changes required.
 */
(function(){
  'use strict';
  const VERSION='V463_DASHBOARD_OFFDAY_PHYSICIAN_ONLY';
  if(window.__CNMI_V463_DASHBOARD_OFFDAY_PHYSICIAN_ONLY__)return;
  window.__CNMI_V463_DASHBOARD_OFFDAY_PHYSICIAN_ONLY__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(v==null?'':String(v)):String(v??'');}catch(_){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function norm(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function selectedDate(){
    try{return norm(window.cnmiDashboardDateV443?.selectedDate?.())||norm(S().dashboardDateV443)||norm(todayStr());}
    catch(_){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  }
  function isWeekendSafe(date){try{return typeof isWeekend==='function'?!!isWeekend(date):[0,6].includes(new Date(`${date}T12:00:00`).getDay());}catch(_){return false;}}
  function isHolidaySafe(date){try{return typeof isHolidayDate==='function'?!!isHolidayDate(date):false;}catch(_){return false;}}
  function isOffDay(date){return isWeekendSafe(date)||isHolidaySafe(date);}
  function thaiDate(date){try{return typeof formatThaiDate==='function'?formatThaiDate(date):date;}catch(_){return date;}}
  function staffById(id){return (S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||null;}
  function staffName(id){const p=staffById(id);return p?(p.nickname||p.full_name||p.email||'-'):'-';}
  function versionText(m){
    const vals=[];
    for(const v of [m?.override?.version_label,m?.callBase?.version_label]){
      const s=String(v||'').trim();if(s&&!vals.includes(s))vals.push(s);
    }
    return vals.join(' · ');
  }
  function doctorButton(id,site,time){
    if(!id)return '<span class="v452-not-set">ยังไม่กำหนด</span>';
    return `<button type="button" class="v452-doctor-pill v455-doctor-contact-btn" data-v455-doctor-id="${esc(id)}" data-v455-site="${esc(site)}" data-v455-time="${esc(time)}" aria-label="ดูเบอร์โทร ${esc(staffName(id))}" title="แตะเพื่อดูเบอร์โทรแพทย์">${esc(staffName(id))}</button>`;
  }
  function loadingCard(date){
    return `<div class="card v452-physician-card" data-v452-physician-card><div class="section-title"><h3>แพทย์ Consult</h3><span>${esc(thaiDate(date))}</span></div><div class="v452-loading">กำลังโหลดตารางแพทย์…</div></div>`;
  }
  function offdayCard(date){
    const api=window.cnmiPhysicianConsultV452;
    if(!api||api.cache?.unavailable)return '';
    if(!api.cache?.loaded){try{api.ensureLoaded?.();}catch(_){}return loadingCard(date);}
    const m=api.baseForDate?.(date)||{};
    const id=m?.combined||null,site='Donor & BB',time='24 ชม.',version=versionText(m);
    const btn=doctorButton(id,site,time);
    return `<div class="card v452-physician-card v463-offday-physician" data-v452-physician-card data-v463-offday-physician>
      <div class="section-title v452-card-head"><div><h3>แพทย์ Consult</h3><span>${esc(thaiDate(date))}</span></div><div class="v452-card-meta"><span class="v452-ready ${id?'is-complete':''}">พร้อม ${id?1:0}/1</span>${version?`<span class="v452-version">${esc(version)}</span>`:''}</div></div>
      <div class="v452-dashboard-table-wrap"><table class="v452-dashboard-table"><thead><tr><th>เวลา</th><th>จุด Consult</th><th>แพทย์</th></tr></thead><tbody><tr><td>${esc(time)}</td><td><b>${esc(site)}</b></td><td>${btn}</td></tr></tbody></table></div>
      <div class="v456-mobile-consult-list"><div class="v456-mobile-consult-row"><div class="v456-mobile-consult-top"><strong class="v456-mobile-consult-site">${esc(site)}</strong><span class="v456-mobile-consult-time">${esc(time)}</span></div><div class="v456-mobile-consult-doctor"><span class="v456-mobile-doctor-label">แพทย์</span>${id?btn.replace('v455-doctor-contact-btn"','v455-doctor-contact-btn v456-mobile-doctor-button"'):'<span class="v452-not-set v456-mobile-not-set">ยังไม่กำหนด</span>'}</div></div></div>
      ${m?.override?`<div class="v452-override-note">มีการแก้เฉพาะวันนี้${m.override.note?` · ${esc(m.override.note)}`:''}</div>`:''}
    </div>`;
  }
  function insertOffdayPhysician(html){
    const date=selectedDate();
    if(!isOffDay(date))return html;
    try{
      const tpl=document.createElement('template');tpl.innerHTML=String(html||'');
      if(tpl.content.querySelector('[data-v452-physician-card]'))return html;
      const cardHtml=offdayCard(date);if(!cardHtml)return html;
      const t=document.createElement('template');t.innerHTML=cardHtml.trim();const card=t.content.firstElementChild;if(!card)return html;
      const manpower=tpl.content.querySelector('[data-v440-holiday-manpower]');
      if(manpower?.parentNode)manpower.parentNode.insertBefore(card,manpower.nextSibling);
      else{
        const cards=[...tpl.content.querySelectorAll('.card')];
        const roster=cards.find(c=>/^(เวรวันนี้|เวร)$/.test(String(c.querySelector('.section-title h3')?.textContent||'').trim()));
        if(roster?.parentNode)roster.parentNode.insertBefore(card,roster);
        else{
          const content=tpl.content.firstElementChild||tpl.content;
          content.appendChild(card);
        }
      }
      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));return holder.innerHTML;
    }catch(err){console.warn('[V463] off-day physician insert',err);return html;}
  }
  function stripMonthlyPhysician(html){
    if(!String(html||'').includes('v462-physician-month-card'))return html;
    try{
      const tpl=document.createElement('template');tpl.innerHTML=String(html||'');
      tpl.content.querySelectorAll('[data-v462-physician-month],.v462-physician-month-card').forEach(x=>x.remove());
      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));return holder.innerHTML;
    }catch(_){return html;}
  }

  // Dashboard: V452 originally inserts before daytime positions; off-days have no daytime-position card.
  // This final wrapper guarantees the physician card still exists on those days.
  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV463(){return insertOffdayPhysician(previousDashboard.apply(this,arguments));};
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  // Staff monthly roster page: keep roster only.
  const previousMonthly=window.renderMonthlySchedulePage||(typeof renderMonthlySchedulePage==='function'?renderMonthlySchedulePage:null);
  if(typeof previousMonthly==='function'){
    const wrapped=function renderMonthlySchedulePageV463(){return stripMonthlyPhysician(previousMonthly.apply(this,arguments));};
    try{window.renderMonthlySchedulePage=renderMonthlySchedulePage=wrapped;}catch(_){window.renderMonthlySchedulePage=wrapped;}
  }

  // Admin monthly scheduler: V462 may inject into the live DOM after rendering; remove it after the chain returns.
  const previousRender=window.renderPage||(typeof renderPage==='function'?renderPage:null);
  if(typeof previousRender==='function'){
    const wrapped=function renderPageV463(){
      const ret=previousRender.apply(this,arguments);
      try{
        if(['schedule','scheduler'].includes(String(S().page||''))){
          const root=document.getElementById('pageContent');
          root?.querySelectorAll?.('[data-v462-physician-month],.v462-physician-month-card')?.forEach?.(x=>x.remove());
        }
      }catch(_){ }
      return ret;
    };
    try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}
  }

  // Fallback in case an older asynchronous V462 callback inserts the monthly card after a page render.
  const observer=window.cnmiPerf.observe("patch-v463-dashboard-offday-physician-only.js",()=>{
    try{
      if(!['schedule','scheduler'].includes(String(S().page||'')))return;
      document.getElementById('pageContent')?.querySelectorAll?.('[data-v462-physician-month],.v462-physician-month-card')?.forEach?.(x=>x.remove());
    }catch(_){ }
  });
  try{observer.observe(document.documentElement,{childList:true,subtree:true});}catch(_){ }

  const style=document.createElement('style');style.id='cnmi-v463-style';style.textContent=`
    .v462-physician-month-card,[data-v462-physician-month]{display:none!important}
    .v463-offday-physician{margin-top:14px;margin-bottom:14px}
  `;document.head.appendChild(style);

  window.cnmiV463={version:VERSION,offdayCard,stripMonthlyPhysician};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v463-dashboard-offday-physician-only.js", error); }
;

/* Original source: patch-v464-admin-pending-auto-refresh-role-hint.js */
try {
/* CNMI Staff Planner V490 compatibility replacement for V464
 * - Removes the 60-second Admin pending auto-refresh and all focus/visibility auto-refresh.
 * - Admin pending still loads normally when Dashboard is rendered by V460.
 * - Admin can refresh only by pressing the existing ↻ button.
 * - Keeps the useful Users-page Role / daytime-position lifecycle hints from V464.
 * No SQL required.
 */
(function(){
  'use strict';
  const VERSION='V490_ADMIN_PENDING_MANUAL_REFRESH_ONLY';
  if(window.__CNMI_V464_ADMIN_PENDING_AUTO_REFRESH_ROLE_HINT__)return;
  window.__CNMI_V464_ADMIN_PENDING_AUTO_REFRESH_ROLE_HINT__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function actualAdmin(){
    try{return typeof window.isActualAdminV167==='function'?!!window.isActualAdminV167():(typeof isAdmin==='function'&&!!isAdmin());}
    catch(_){return String(S()?.profile?.role||'').toLowerCase()==='admin';}
  }
  function onDashboard(){return String(S()?.page||'')==='dashboard';}
  function api(){return window.cnmiV460||null;}

  // Exposed for compatibility only. This function is never called automatically.
  async function refreshPending(reason='manual',force=true){
    const a=api();
    if(!actualAdmin()||!onDashboard()||!a?.loadAdminPending)return [];
    if(a.pendingCache?.status==='loading')return [];
    try{return await a.loadAdminPending(!!force);}
    catch(err){console.warn('[V490] pending manual refresh',reason,err);return [];}
  }

  // Clarify account Role vs daytime-position lifecycle in Admin > Users.
  const previousUsers=window.renderUsersPage||(typeof renderUsersPage==='function'?renderUsersPage:null);
  if(typeof previousUsers==='function'){
    const wrapped=function renderUsersPageV490(){
      let html=String(previousUsers.apply(this,arguments)||'');
      try{
        html=html.replace(/(<label>Role\s*<select\s+data-field="role"[\s\S]*?<\/select>)(<\/label>)/i,
          '$1<small class="hint v464-role-hint">เจ้าหน้าที่ทั่วไปให้ใช้ <b>staff</b> เสมอ • Role เป็นสิทธิ์เข้าใช้งาน ไม่ใช่สถานะน้องใหม่/ตัวจริง</small>$2');
        html=html.replace(/(<label>สถานะตำแหน่งรายวัน\s*<select\s+data-field="position_training_status"[\s\S]*?<\/select>)(<\/label>)/i,
          '$1<small class="hint v464-role-hint">ถ้ากำหนด “เริ่มเป็นตัวจริง/จัดตำแหน่งกลางวัน” แล้ว ให้เลือก <b>ใช้งานปกติ</b> ได้เลย ระบบจะเริ่มนับตั้งแต่วันที่กำหนดเอง</small>$2');
      }catch(_){ }
      return html;
    };
    try{window.renderUsersPage=renderUsersPage=wrapped;}catch(_){window.renderUsersPage=wrapped;}
  }

  // Make the pending panel explicitly manual so Admin knows the ↻ button is the refresh control.
  function decoratePendingPanel(){
    if(!actualAdmin()||!onDashboard())return;
    const panel=document.querySelector('[data-v460-admin-pending]');
    if(!panel)return;
    panel.querySelectorAll('[data-v464-auto-note]').forEach(el=>el.remove());
    const p=panel.querySelector('.v460-admin-pending-head p');
    if(p&&!p.querySelector('[data-v490-manual-note]')){
      const note=document.createElement('span');
      note.setAttribute('data-v490-manual-note','');
      note.className='v490-manual-note';
      note.textContent=' • กด ↻ เมื่อต้องการอัปเดต';
      p.appendChild(note);
    }
  }
  const mo=window.cnmiPerf.observe("patch-v464-admin-pending-auto-refresh-role-hint.js",()=>decoratePendingPanel());
  try{mo.observe(document.getElementById('pageContent')||document.body,{childList:true,subtree:true});}catch(_){ }
  setTimeout(decoratePendingPanel,300);

  const style=document.createElement('style');style.id='cnmi-v490-admin-manual-style';style.textContent=`
    .v464-role-hint{display:block;margin-top:4px;color:#6f8190!important;font-size:9px!important;line-height:1.35!important;font-weight:500!important}.v464-role-hint b{color:#245d80}.v490-manual-note{color:#667f91;font-weight:750}
    @media(max-width:820px){.v464-role-hint{font-size:10px!important;line-height:1.4!important}}
  `;document.head.appendChild(style);

  window.cnmiV464={version:VERSION,refreshPending,mode:'manual-only'};
  window.cnmiV490={version:VERSION,refreshPending,mode:'manual-only'};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v464-admin-pending-auto-refresh-role-hint.js", error); }
;

/* Original source: patch-v465-admin-pending-admin-mode-only.js */
try {
/* CNMI Staff Planner V465
 * Admin pending center is visible/active only in effective Admin mode.
 * If an Admin account switches to Staff mode, the panel is hidden and
 * the V464 one-minute auto-refresh does not query pending data.
 * No SQL required.
 */
(function(){
  'use strict';
  const VERSION='V465_ADMIN_PENDING_ADMIN_MODE_ONLY';
  if(window.__CNMI_V465_ADMIN_PENDING_ADMIN_MODE_ONLY__)return;
  window.__CNMI_V465_ADMIN_PENDING_ADMIN_MODE_ONLY__=true;

  function effectiveAdmin(){
    try{return typeof isAdmin==='function' && !!isAdmin();}
    catch(_){
      try{return typeof window.isAdmin==='function' && !!window.isAdmin();}
      catch(__){return false;}
    }
  }

  function stripPanelFromHtml(html){
    if(effectiveAdmin())return html;
    try{
      const t=document.createElement('template');
      t.innerHTML=String(html||'');
      t.content.querySelectorAll('[data-v460-admin-pending]').forEach(el=>el.remove());
      const out=document.createElement('div');
      out.appendChild(t.content.cloneNode(true));
      return out.innerHTML;
    }catch(_){return html;}
  }

  // V460 injects by actual account role. Add a final guard for the current UI mode.
  const prevDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof prevDashboard==='function'){
    const wrapped=function renderDashboardV465(){
      return stripPanelFromHtml(prevDashboard.apply(this,arguments));
    };
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  // V464 timer calls cnmiV460.loadAdminPending dynamically. Block its DB work in Staff mode.
  try{
    const api=window.cnmiV460;
    if(api?.loadAdminPending && !api.__v465Wrapped){
      const original=api.loadAdminPending.bind(api);
      api.loadAdminPending=async function(){
        if(!effectiveAdmin())return [];
        return original.apply(api,arguments);
      };
      api.__v465Wrapped=true;
    }
  }catch(_){ }

  function enforceDom(){
    if(effectiveAdmin())return;
    document.querySelectorAll('[data-v460-admin-pending]').forEach(el=>el.remove());
  }
  const mo=window.cnmiPerf.observe("patch-v465-admin-pending-admin-mode-only.js",enforceDom);
  try{mo.observe(document.getElementById('pageContent')||document.body,{childList:true,subtree:true});}catch(_){ }
  document.addEventListener('click',()=>setTimeout(enforceDom,0),true);
  setTimeout(enforceDom,100);

  window.cnmiV465={version:VERSION,effectiveAdmin};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v465-admin-pending-admin-mode-only.js", error); }
;

/* Original source: patch-v466-ot-weekend-hr-helper-call-dashboard-cue.js */
try {
/* CNMI Staff Planner V466
 * 1) OT extra request: restore authoritative default start time (17:00 on weekend/holiday,
 *    16:00 on normal weekday) and enforce it on submit so staff do not forget.
 * 2) Rename OT reason "มาช่วยออกหน่วย" -> "เตรียมของออกหน่วย/เคลียงานออกหน่วย".
 * 3) Weekday Dashboard leave/no-duty rows show a visible "• แตะดู" cue and the row is tappable.
 * 4) Admin pending center gets HR pending leaves independently from Supabase, only leave dates
 *    not later than Bangkok today (future leave is excluded).
 * 5) Holiday helper names on Dashboard are tappable tel links for both internal/external helpers.
 * No SQL/schema changes required.
 */
(function(){
  'use strict';
  const VERSION='V466_OT_WEEKEND_HR_HELPER_CALL_DASHBOARD_CUE';
  if(window.__CNMI_V466_OT_WEEKEND_HR_HELPER_CALL_DASHBOARD_CUE__)return;
  window.__CNMI_V466_OT_WEEKEND_HR_HELPER_CALL_DASHBOARD_CUE__=true;

  const OLD_OUTING_REASON='มาช่วยออกหน่วย';
  const NEW_OUTING_REASON='เตรียมของออกหน่วย/เคลียงานออกหน่วย';
  const hrSync={loading:false,lastAt:0,lastSignature:'',promise:null};

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function DB(){try{if(typeof sb!=='undefined'&&sb?.from)return sb;}catch(_){}return window.supabaseClient||window.sb||null;}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(v==null?'':String(v)):String(v??'');}catch(_){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function norm(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function effectiveAdmin(){try{return typeof isAdmin==='function'&&!!isAdmin();}catch(_){try{return typeof window.isAdmin==='function'&&!!window.isAdmin();}catch(__){return false;}}}
  function selectedDate(){try{return norm(window.cnmiDashboardDateV443?.selectedDate?.())||norm(S().dashboardDateV443)||norm(typeof todayStr==='function'?todayStr():'');}catch(_){return bangkokToday();}}
  function bangkokToday(){
    try{
      const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
      const m=Object.fromEntries(parts.map(x=>[x.type,x.value]));
      return `${m.year}-${m.month}-${m.day}`;
    }catch(_){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  }
  function isOffDay(date){try{return window.cnmiDashboardHolidayManpowerV440?.isOffDay?.(date)??((typeof isWeekend==='function'&&isWeekend(date))||(typeof isHolidayDate==='function'&&isHolidayDate(date)));}catch(_){return false;}}
  function staffById(id){return (S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||null;}
  function staffNameSafe(id){const p=staffById(id);return String(p?.nickname||p?.full_name||p?.email||'-');}
  function helperDisplayName(row){if(row?.internal_staff_id){const p=staffById(row.internal_staff_id);if(p)return String(p.nickname||p.full_name||p.email||row.helper_name||'-');}return String(row?.helper_name||'-').trim()||'-';}
  function thaiDate(date){try{return typeof formatThaiDate==='function'?String(formatThaiDate(date)||date):date;}catch(_){return date;}}
  function periodLabel(row){
    const raw=String(row?.leave_period||row?.period||'เต็มวัน').trim();
    if(!raw||/^(เต็มวัน|ทั้งวัน|full\s*day)$/i.test(raw))return 'เต็มวัน';
    if(/เช้า|morning/i.test(raw))return 'ครึ่งเช้า';
    if(/บ่าย|afternoon/i.test(raw))return 'ครึ่งบ่าย';
    return raw;
  }
  function typeOf(row){
    try{return typeof leaveDisplayType==='function'?String(leaveDisplayType(row)||'ลา').trim():String(row?.type||row?.leave_type||'ลา').split(':::')[0].trim();}
    catch(_){return String(row?.type||row?.leave_type||'ลา').split(':::')[0].trim();}
  }
  function effectiveLeave(row){
    try{if(typeof isLeaveEffective==='function')return !!isLeaveEffective(row);}catch(_){ }
    const st=String(row?.status||'active').trim().toLowerCase();
    return !['cancelled','canceled','ยกเลิก','rejected','declined','ไม่อนุมัติ'].includes(st);
  }

  /* ---------- OT reason + weekend/holiday default ---------- */
  function installOtReason(){
    let rows=null;
    try{if(typeof OT_REASONS!=='undefined'&&Array.isArray(OT_REASONS))rows=OT_REASONS;}catch(_){ }
    if(!rows&&Array.isArray(window.OT_REASONS))rows=window.OT_REASONS;
    if(!rows)rows=[];
    const oldIndex=rows.findIndex(x=>String(x).trim()===OLD_OUTING_REASON);
    const newIndex=rows.findIndex(x=>String(x).trim()===NEW_OUTING_REASON);
    if(oldIndex>=0){
      if(newIndex>=0&&newIndex!==oldIndex)rows.splice(oldIndex,1);
      else rows.splice(oldIndex,1,NEW_OUTING_REASON);
    }else if(newIndex<0){
      const other=rows.findIndex(x=>String(x).trim()==='อื่นๆ');
      if(other>=0)rows.splice(other,0,NEW_OUTING_REASON);else rows.push(NEW_OUTING_REASON);
    }
    window.OT_REASONS=rows;
  }
  installOtReason();

  function defaultOtStart(date){
    const d=norm(date)||bangkokToday();
    try{if(typeof otStartHourForDate==='function')return `${String(otStartHourForDate(d)).padStart(2,'0')}:00`;}catch(_){ }
    try{const dow=new Date(`${d}T12:00:00`).getDay();return (dow===0||dow===6)?'17:00':'16:00';}catch(_){return '16:00';}
  }
  function tuneOtFormNode(form){
    if(!form||form.dataset?.adminSimple==='1')return;
    const date=form.querySelector('input[name="work_date"]');
    const start=form.querySelector('input[name="start_time"]');
    if(!date||!start)return;
    const expected=defaultOtStart(date.value);
    start.setAttribute('value',expected);
    start.value=expected;
    start.defaultValue=expected;
    const label=start.closest('label');
    if(label&&!label.querySelector('.v466-ot-start-note')){
      const note=document.createElement('small');
      note.className='hint v466-ot-start-note';
      note.textContent='ระบบตั้งอัตโนมัติ: วันธรรมดา 16:00 • เสาร์-อาทิตย์/วันหยุด 17:00';
      label.appendChild(note);
    }
  }
  function decorateOtHtml(html){
    let out=String(html||'').split(OLD_OUTING_REASON).join(NEW_OUTING_REASON);
    try{
      const tpl=document.createElement('template');tpl.innerHTML=out;
      tpl.content.querySelectorAll('#otForm').forEach(tuneOtFormNode);
      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));return holder.innerHTML;
    }catch(_){return out;}
  }
  const previousOtRender=window.renderOtPage||(typeof renderOtPage==='function'?renderOtPage:null);
  if(typeof previousOtRender==='function'){
    const wrapped=function renderOtPageV466(){installOtReason();return decorateOtHtml(previousOtRender.apply(this,arguments));};
    try{window.renderOtPage=renderOtPage=wrapped;}catch(_){window.renderOtPage=wrapped;}
  }
  const previousSaveOt=window.saveOtRequest||(typeof saveOtRequest==='function'?saveOtRequest:null);
  if(typeof previousSaveOt==='function'){
    const wrappedSave=async function saveOtRequestV466(form){
      try{
        if(form?.id==='otForm'&&form?.dataset?.adminSimple!=='1'){
          const date=form.querySelector('input[name="work_date"]');
          const start=form.querySelector('input[name="start_time"]');
          const reason=form.querySelector('[name="reason"]');
          if(start&&date)start.value=defaultOtStart(date.value);
          if(reason&&String(reason.value||'').trim()===OLD_OUTING_REASON)reason.value=NEW_OUTING_REASON;
        }
      }catch(_){ }
      return previousSaveOt.apply(this,arguments);
    };
    try{window.saveOtRequest=saveOtRequest=wrappedSave;}catch(_){window.saveOtRequest=wrappedSave;}
  }

  document.addEventListener('change',event=>{
    const date=event.target?.closest?.('#otForm input[name="work_date"]');
    if(!date)return;
    const form=date.form,start=form?.querySelector('input[name="start_time"]');
    if(form?.dataset?.adminSimple==='1'||!start)return;
    start.value=defaultOtStart(date.value);
  },true);

  /* ---------- Dashboard helpers phone + weekday "แตะดู" ---------- */
  function helperPhone(row){
    let raw=String(row?.phone||'').trim();
    if(!raw&&row?.internal_staff_id){
      const p=staffById(row.internal_staff_id)||{};
      raw=String(p.phone||p.phone_number||p.mobile||p.mobile_phone||'').trim();
    }
    const digits=raw.replace(/\D/g,'');
    return digits.length>=9?digits:'';
  }
  function decorateHelperPhones(root,date){
    const api=window.cnmiDashboardHolidayManpowerV440;
    if(!api?.offDayManpower||!isOffDay(date))return;
    let rows=[];try{rows=api.offDayManpower(date)?.helpers?.rows||[];}catch(_){rows=[];}
    const chips=[...root.querySelectorAll?.('.v460-helper-name')||[]];
    chips.forEach((chip,index)=>{
      const row=rows[index];if(!row)return;
      const phone=helperPhone(row);if(!phone)return;
      const a=document.createElement('a');
      a.className=`${chip.className} v466-helper-call-link`;
      a.href=`tel:${phone}`;
      a.title='แตะเพื่อโทร';
      a.setAttribute('aria-label',`โทรหา ${helperDisplayName(row)}`);
      a.innerHTML=`${chip.innerHTML}<span class="v466-helper-phone-icon" aria-hidden="true">☎</span>`;
      chip.replaceWith(a);
    });
  }
  function decorateWeekdayTapCue(root,date){
    if(isOffDay(date))return;
    const cards=[...root.querySelectorAll?.('.card')||[]];
    const card=cards.find(c=>/ลา\s*\/\s*ไม่รับเวร/.test(String(c.querySelector?.('h3')?.textContent||'')));
    if(!card)return;
    card.querySelectorAll('.v447-leave-rank-button,.v436-no-duty-rank-badge').forEach(btn=>btn.classList.add('v466-dashboard-tap-cue'));
    card.querySelectorAll('.v397-today-item').forEach(item=>{
      const target=item.querySelector('.v447-leave-rank-button,.v436-no-duty-rank-badge');
      if(!target)return;
      item.classList.add('v466-dashboard-detail-row');
      item.setAttribute('role','button');item.setAttribute('tabindex','0');
      item.title='แตะดูวันที่และเวลาที่บันทึกครั้งแรก';
    });
  }

  /* ---------- HR pending category, <= Bangkok today ---------- */
  function mergeRows(key,rows){
    const st=S(),cur=Array.isArray(st[key])?st[key]:[],map=new Map();
    [...cur,...(rows||[])].forEach(r=>{if(r?.id!=null)map.set(String(r.id),r);});
    st[key]=[...map.values()];
  }
  function hrPendingLabel(hr){
    const status=String(hr?.status||'').trim();
    if(status==='รอเอกสาร')return 'รอเอกสาร HR';
    if(status==='รอตรวจสอบ'||hr?.hr_reported_date)return 'รอตรวจสอบ HR';
    return 'ยังไม่ลง HR';
  }
  function hrPendingItems(leaves,hrRows,today){
    const hrMap=new Map();
    (hrRows||[]).forEach(h=>{const id=String(h?.leave_request_id||'');if(id)hrMap.set(id,h);});
    return (leaves||[])
      .filter(r=>effectiveLeave(r)&&typeOf(r)!=='ไม่รับเวร')
      .filter(r=>{const d=norm(r?.start_date);return d&&d<=today;})
      .filter(r=>{const h=hrMap.get(String(r?.id||''));const s=String(h?.status||'').trim();return !['ตรวจสอบแล้ว','ยกเลิก'].includes(s);})
      .sort((a,b)=>norm(a?.start_date).localeCompare(norm(b?.start_date))||String(a?.created_at||'').localeCompare(String(b?.created_at||'')))
      .map(r=>{
        const h=hrMap.get(String(r?.id||''))||null;
        const start=norm(r.start_date),end=norm(r.end_date||r.start_date);
        const dateText=end&&end!==start?`${thaiDate(start)}–${thaiDate(end)}`:thaiDate(start);
        return {id:r.id,page:'hr',month:start.slice(0,7),date:start,title:staffNameSafe(r.staff_id),detail:`${typeOf(r)} · ${periodLabel(r)} · ${dateText} · ${hrPendingLabel(h)}`};
      });
  }
  function signature(items){return (items||[]).map(x=>`${x.id}|${x.detail}`).join('||');}
  function replaceHrCategory(items){
    const api=window.cnmiV460;if(!api?.pendingCache)return false;
    const pc=api.pendingCache,cats=Array.isArray(pc.categories)?pc.categories.filter(c=>c?.key!=='hr'):[];
    if(items.length)cats.push({key:'hr',label:'ตรวจ HR',tone:'gray',items});
    const sig=signature(items);const changed=sig!==hrSync.lastSignature;
    hrSync.lastSignature=sig;pc.categories=cats;pc.status='loaded';pc.loadedAt=Date.now();
    return changed;
  }
  async function syncHrPending(force=false,{rerender=true}={}){
    if(!effectiveAdmin()||String(S().page||'')!=='dashboard'||document.hidden)return [];
    if(hrSync.loading)return hrSync.promise||[];
    if(!force&&Date.now()-hrSync.lastAt<55000)return [];
    /* V460 may still be building the other pending categories. Wait for it so
       our HR category is applied last instead of being overwritten by a late base response. */
    try{
      const pc=window.cnmiV460?.pendingCache;
      for(let i=0;pc?.status==='loading'&&i<80;i++)await new Promise(r=>setTimeout(r,100));
    }catch(_){ }
    const db=DB();if(!db)return[];
    hrSync.loading=true;
    hrSync.promise=(async()=>{
      try{
        const today=bangkokToday();
        const [leaveRes,hrRes]=await Promise.all([
          db.from('leave_requests').select('*').lte('start_date',today).order('start_date',{ascending:true}).limit(600),
          db.from('hr_checks').select('*').order('updated_at',{ascending:false}).limit(1200)
        ]);
        if(leaveRes?.error)throw leaveRes.error;
        if(hrRes?.error)throw hrRes.error;
        const leaves=leaveRes?.data||[],hrs=hrRes?.data||[];
        mergeRows('leaves',leaves);mergeRows('hrChecks',hrs);
        const items=hrPendingItems(leaves,hrs,today);
        const changed=replaceHrCategory(items);
        hrSync.lastAt=Date.now();
        if(changed&&rerender&&effectiveAdmin()&&String(S().page||'')==='dashboard'){
          const y=window.scrollY||0;
          try{if(typeof renderPage==='function')renderPage();}catch(_){ }
          setTimeout(()=>{try{window.scrollTo(0,y);}catch(_){ }},0);
        }
        return items;
      }catch(err){console.warn('[V466] HR pending sync failed',err);return[];}
      finally{hrSync.loading=false;hrSync.promise=null;}
    })();
    return hrSync.promise;
  }

  const api460=window.cnmiV460||null;
  const basePendingLoader=api460?.loadAdminPending?api460.loadAdminPending.bind(api460):null;
  if(api460&&basePendingLoader&&!api460.__v466HrWrapped){
    api460.loadAdminPending=async function loadAdminPendingV466(force=false){
      const out=await basePendingLoader(!!force);
      await syncHrPending(!!force,{rerender:true});
      return api460.pendingCache?.categories||out||[];
    };
    api460.__v466HrWrapped=true;
  }

  function decorateDashboardHtml(html){
    try{
      const date=selectedDate(),tpl=document.createElement('template');tpl.innerHTML=String(html||'');
      decorateWeekdayTapCue(tpl.content,date);
      decorateHelperPhones(tpl.content,date);
      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));
      if(effectiveAdmin()&&String(S().page||'')==='dashboard')setTimeout(()=>syncHrPending(false,{rerender:true}),350);
      return holder.innerHTML;
    }catch(err){console.warn('[V466] dashboard decorate skipped',err);return html;}
  }
  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV466(){return decorateDashboardHtml(previousDashboard.apply(this,arguments));};
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  document.addEventListener('click',event=>{
    const row=event.target?.closest?.('.v466-dashboard-detail-row');
    if(row&&!event.target?.closest?.('button,a,input,select,textarea,label')){
      const btn=row.querySelector('.v447-leave-rank-button,.v436-no-duty-rank-badge');
      if(btn){event.preventDefault();btn.click();return;}
    }
    if(event.target?.closest?.('[data-v460-refresh-pending]'))setTimeout(()=>syncHrPending(true,{rerender:true}),450);
  },true);
  document.addEventListener('keydown',event=>{
    if(!['Enter',' '].includes(event.key))return;
    const row=event.target?.closest?.('.v466-dashboard-detail-row');if(!row)return;
    event.preventDefault();row.querySelector('.v447-leave-rank-button,.v436-no-duty-rank-badge')?.click();
  },true);

  const style=document.createElement('style');style.id='cnmi-v466-style';style.textContent=`
    .v466-ot-start-note{display:block;margin-top:4px;font-size:9px!important;line-height:1.35;color:#6f8190!important;font-weight:600!important}
    .v466-dashboard-detail-row{cursor:pointer;touch-action:manipulation}.v466-dashboard-detail-row:hover{background:#f7fbfe}.v466-dashboard-detail-row:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(54,126,174,.16)}
    .v466-dashboard-tap-cue::after{content:' • แตะดู';color:#71879a;font-weight:800;font-size:.92em}
    .v466-helper-call-link{text-decoration:none!important;cursor:pointer;touch-action:manipulation}.v466-helper-call-link:hover{background:#e8f5fc!important;border-color:#9fcce5!important}.v466-helper-phone-icon{font-size:9px;line-height:1;color:#2477a8;margin-left:1px}.v466-helper-call-link:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(61,139,186,.18)}
    @media(max-width:820px){.v466-ot-start-note{font-size:10px!important}.v466-dashboard-tap-cue::after{font-size:1em}.v466-helper-phone-icon{font-size:11px}}
  `;document.head.appendChild(style);

  window.cnmiV466={version:VERSION,syncHrPending,defaultOtStart,hrSync};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v466-ot-weekend-hr-helper-call-dashboard-cue.js", error); }
;

