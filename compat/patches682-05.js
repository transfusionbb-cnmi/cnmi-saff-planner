/* ===== BEGIN patch-v667-employee-enddate-form-filter.js ===== */
try {
/* Staff Planner V667 | Employee end-date aware NEW-entry selection.
 * Does not remove historical leave, OT, published roster, snapshots, or staff profiles.
 * Keeps form options consistent with the employment period while allowing an existing
 * historical activity/leave record to retain an already saved participant.
 */
(function(){
  'use strict';
  if(window.__CNMI_V667_STAFF_ELIGIBILITY__)return;
  window.__CNMI_V667_STAFF_ELIGIBILITY__=true;
  const VERSION='V667_STAFF_END_DATE_SELECTION';
  const selectOriginal=new WeakMap();
  const falseValue=v=>v===false||v===0||/^(false|0|off|no)$/i.test(String(v??'').trim());
  const dateKey=v=>{const d=String(v||'').trim().slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(d)?d:'';};
  const today=()=>{try{const p=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const x=Object.fromEntries(p.map(z=>[z.type,z.value]));return `${x.year}-${x.month}-${x.day}`;}catch(_){return new Date().toISOString().slice(0,10);}};
  function stateSafe(){try{return window.state||(typeof state!=='undefined'?state:{});}catch(_){return {};}}
  function staffRows(){return Array.isArray(stateSafe().staff)?stateSafe().staff:[];}
  function staffById(id){return staffRows().find(p=>String(p?.id||'')===String(id||''))||null;}
  function eligible(person,first,last){
    if(!person)return false;
    if(falseValue(person.is_active)||falseValue(person.active))return false;
    let start=dateKey(first)||today(),end=dateKey(last)||start;
    if(end<start) return false;
    const s=dateKey(person.employment_start_date),e=dateKey(person.employment_end_date);
    return (!s||start>=s)&&(!e||end<=e);
  }
  function formDates(form){
    const find=name=>dateKey(form.querySelector(`[name="${name}"]`)?.value);
    const first=find('start_date')||find('duty_date')||find('work_date')||today();
    const last=find('end_date')||first;
    return {first,last};
  }
  function isHistoricalEdit(form){
    const s=stateSafe();
    return (form.id==='activityForm'&&!!s.editingActivityId)||(form.id==='leaveForm'&&!!s.editingLeaveId);
  }
  function forms(root){
    const ids=['activityForm','leaveForm','attendanceAdminFormV180','otForm','v527ActivityForm'];
    return ids.map(id=>root.querySelector('#'+id)).filter(form=>form&&(
      form.id!=='otForm'||form.querySelector('select[name="staff_id"]')
    ));
  }
  function syncActivityCount(form){
    const wrap=form.querySelector('.v518-participant-wrap');if(!wrap)return;
    const checks=[...wrap.querySelectorAll('input[name="participant_ids"]')],picked=checks.filter(c=>c.checked&&!c.disabled);
    checks.forEach(x=>{x.required=false;try{x.setCustomValidity('');}catch(_){}});
    if(!picked.length){const first=checks.find(c=>!c.disabled);if(first)first.required=true;}
    const counter=wrap.querySelector('.v518-selected-count');if(counter)counter.textContent=`เลือกแล้ว ${picked.length} คน`;
    const chips=wrap.querySelector('.v518-selected-chips');
    if(chips){
      const names=picked.map(c=>({id:c.value,name:c.closest('label')?.querySelector('b')?.textContent||staffById(c.value)?.nickname||'-'}));
      const sig=names.map(x=>x.id).join('|');
      if(chips.dataset.v667Ids!==sig){
        chips.dataset.v667Ids=sig;
        if(!names.length){chips.innerHTML='<span class="v518-no-selection">ยังไม่ได้เลือกผู้เข้าร่วม</span>';}
        else{
          chips.replaceChildren(...names.map(x=>{const btn=document.createElement('button');btn.type='button';btn.className='v518-chip';btn.setAttribute('data-v518-chip-remove',x.id);btn.textContent=x.name+' ×';return btn;}));
        }
      }
    }
  }
  function updateCheckboxes(form,dates){
    let change=false;
    form.querySelectorAll('input[type="checkbox"][value]').forEach(check=>{
      const p=staffById(check.value);if(!p)return;
      const keepHistorical=isHistoricalEdit(form)&&check.checked;
      const ok=eligible(p,dates.first,dates.last)||keepHistorical;
      const label=check.closest('label')||check.parentElement;
      if(label){label.classList.toggle('v667-unavailable-staff',!ok);if(keepHistorical&&!eligible(p,dates.first,dates.last))label.title='รายชื่อในข้อมูลเดิม (พ้นสภาพแล้ว)';}
      if(!ok&&check.checked){check.checked=false;change=true;}
      if(check.disabled===ok)check.disabled=!ok;
    });
    if(form.id==='activityForm')syncActivityCount(form);
    if(form.id==='v527ActivityForm'){
      const el=form.querySelector('#v527SelectedCount');
      if(el)el.textContent=String(form.querySelectorAll('input[name="participants"]:checked:not(:disabled)').length);
    }
    return change;
  }
  function updateSelect(select,dates,edit){
    if(!selectOriginal.has(select))selectOriginal.set(select,[...select.options].map(o=>o.cloneNode(true)));
    const all=selectOriginal.get(select),value=select.value;
    const keep=all.filter(opt=>{
      const p=staffById(opt.value);
      return !p||eligible(p,dates.first,dates.last)||(edit&&opt.value===value);
    });
    if(!keep.some(o=>o.value==='')){const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='เลือกเจ้าหน้าที่';placeholder.disabled=true;keep.unshift(placeholder);}
    const desired=keep.map(o=>String(o.value)).join('|');
    const actual=[...select.options].map(o=>String(o.value)).join('|');
    if(actual===desired)return;
    select.replaceChildren(...keep.map(o=>o.cloneNode(true)));
    if(keep.some(o=>o.value===value))select.value=value;
    else select.value='';
  }
  function apply(){
    const root=document.getElementById('pageContent');if(!root)return;
    const page=String(stateSafe().page||'');
    if(page!=='activities'&&page!=='leave'&&page!=='ot'){
      if(page==='users')updateProfileWarning(root);
      return;
    }
    for(const form of forms(root)){
      const dates=formDates(form),edit=isHistoricalEdit(form);
      form.querySelectorAll('select[name="staff_id"],select[name="owner_id"]').forEach(sel=>updateSelect(sel,dates,edit));
      updateCheckboxes(form,dates);
    }
  }
  function updateProfileWarning(root){
    const row=root.querySelector('[data-staff-row]');if(!row)return;
    const end=dateKey(row.querySelector('[data-field="employment_end_date"]')?.value),active=row.querySelector('[data-field="is_active"]')?.value;
    let note=row.querySelector('.v667-profile-warning');
    if(end&&end<today()&&!falseValue(active)){
      if(!note){note=document.createElement('div');note.className='v667-profile-warning notice soft-notice';row.prepend(note);}
      note.textContent=`สิ้นสุดการใช้งาน ${end} แล้ว แต่ Active ยังเป็น true • เปลี่ยนเป็น false และบันทึกข้อมูล เพื่อปิดสถานะบัญชี (ประวัติย้อนหลังจะยังอยู่)`;
    }else note?.remove();
  }
  function validation(form){
    const d=formDates(form),invalid=[];
    form.querySelectorAll('select[name="staff_id"],select[name="owner_id"]').forEach(sel=>{
      const p=staffById(sel.value);
      if(p&&!eligible(p,d.first,d.last)&&!isHistoricalEdit(form))invalid.push(p.nickname||p.full_name||'เจ้าหน้าที่');
    });
    form.querySelectorAll('input[type="checkbox"][value]:checked').forEach(c=>{
      const p=staffById(c.value);
      if(p&&!eligible(p,d.first,d.last)&&!isHistoricalEdit(form))invalid.push(p.nickname||p.full_name||'เจ้าหน้าที่');
    });
    return [...new Set(invalid)];
  }
  function warn(message){try{if(typeof showToast==='function')return showToast(message,{tone:'error'});}catch(_){ }console.warn('['+VERSION+'] '+message);}
  // Run after normal render. No polling, no Supabase call, no global rewriting of staff rows.
  const previousRender=window.renderPage||(typeof renderPage==='function'?renderPage:null);
  if(typeof previousRender==='function'){
    const wrapped=function renderPageV667(){const result=previousRender.apply(this,arguments);apply();return result;};
    try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}
  }
  document.addEventListener('change',e=>{
    const t=e.target;if(!t)return;
    if(t.closest?.('[data-staff-row]')&&['is_active','employment_end_date'].includes(String(t.dataset.field||''))){updateProfileWarning(document.getElementById('pageContent'));return;}
    const form=t.closest?.('form');if(!form)return;
    if(!['activityForm','leaveForm','attendanceAdminFormV180','otForm','v527ActivityForm'].includes(form.id))return;
    if(['start_date','end_date','duty_date','work_date'].includes(t.name))apply();
  },true);
  document.addEventListener('click',e=>{
    const t=e.target;
    if(t?.closest?.('[data-v518-select-all],[data-v527-select-all],[data-v518-reset-activity]')){
      // Previous handlers run in capture phase; keep the selected pool clean.
      apply();
    }
  },true);
  window.addEventListener('submit',e=>{
    const form=e.target;if(!form||!['activityForm','leaveForm','attendanceAdminFormV180','otForm','v527ActivityForm'].includes(form.id))return;
    const invalid=validation(form);
    if(invalid.length){e.preventDefault();e.stopImmediatePropagation();warn('ไม่สามารถบันทึกให้บุคลากรที่พ้นสภาพ/ไม่อยู่ในช่วงการจ้างงาน: '+invalid.join(', '));}
  },true);
  const css=document.createElement('style');css.id='v667-end-date-form-style';css.textContent='.v667-unavailable-staff{display:none!important}.v667-profile-warning{margin:10px 0;padding:10px 14px;border:1px solid #ebc47d;border-radius:10px;background:#fff8e8;color:#825b16;font-weight:600}';document.head.appendChild(css);
  window.cnmiStaffEligibilityV667={eligible,apply,formDates,today};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
  window.cnmiPerf.bootLog("app-patches-v682.js",'['+VERSION+'] date-aware create-form eligibility enabled');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v667-employee-enddate-form-filter.js failed",__cnmiPatchError); }
/* ===== END patch-v667-employee-enddate-form-filter.js ===== */

/* ===== BEGIN patch-v669-login-identifier-choice.js ===== */
try {
/* Staff Planner v669 — choose Mahidol email local-part or staff Username.
 * UI-only bridge to existing Login submit handling. No Supabase/auth/session rewrite.
 * Email mode shows @mahidol.ac.th visually and temporarily sends the full
 * email to the existing resolveLoginIdentifier handler on submit.
 */
(() => {
  'use strict';
  if (window.CNMI_V669_LOGIN_CHOICE) return;
  window.CNMI_V669_LOGIN_CHOICE = true;

  const DOMAIN = '@mahidol.ac.th';
  const KEY = 'cnmi-login-input-mode-v669';
  const form = document.getElementById('loginForm');
  const input = document.getElementById('loginEmail');
  if (!form || !input) return;

  let mode = 'email';
  let submitRestore = null;
  const $ = (selector, root = form) => root.querySelector(selector);
  const stripDomain = value => String(value || '').trim().replace(/@mahidol\.ac\.th$/i, '');
  const getStoredMode = () => {
    try { return localStorage.getItem(KEY); } catch (_) { return null; }
  };
  const saveMode = value => {
    try { localStorage.setItem(KEY, value); } catch (_) {}
  };

  const label = input.closest('label');
  if (!label || !form.contains(label)) return;
  // The original input remains the login field used by every existing auth hook.
  // Keep it a text input, preserving autofill, password managers and submit handlers.
  const title = document.createElement('span');
  title.className = 'v669-account-title';
  title.textContent = 'บัญชีสำหรับเข้าสู่ระบบ';
  for (const node of Array.from(label.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) node.remove();
  }
  label.insertBefore(title, label.firstChild);
  label.classList.add('v669-identity-label');

  const switcher = document.createElement('div');
  switcher.className = 'v669-login-switch';
  switcher.setAttribute('role', 'group');
  switcher.setAttribute('aria-label', 'เลือกเข้าสู่ระบบด้วย Username หรืออีเมล Mahidol');
  switcher.innerHTML =
    '<button class="v669-mode" data-v669-mode="email" type="button" aria-pressed="false">อีเมล Mahidol</button>' +
    '<button class="v669-mode" data-v669-mode="username" type="button" aria-pressed="false">Username</button>';
  form.insertBefore(switcher, label);

  const wrapper = document.createElement('span');
  wrapper.className = 'v669-input-wrap';
  input.parentNode.insertBefore(wrapper, input);
  wrapper.appendChild(input);
  const suffix = document.createElement('span');
  suffix.className = 'v669-domain';
  suffix.textContent = DOMAIN;
  suffix.setAttribute('aria-hidden', 'true');
  wrapper.appendChild(suffix);

  const hint = document.createElement('span');
  hint.className = 'v669-mode-hint';
  hint.id = 'v669-mode-hint';
  label.appendChild(hint);
  input.setAttribute('aria-describedby', hint.id);

  // Existing email is safely reduced to local-part in email mode; there is no
  // need to remember the person's identity or password in localStorage.
  function updateMode(next, { focus = false } = {}) {
    const previous = mode;
    mode = next === 'username' ? 'username' : 'email';
    form.dataset.v669LoginMode = mode;
    saveMode(mode);
    if (submitRestore) { clearTimeout(submitRestore); submitRestore = null; }
    input.setCustomValidity('');
    if (mode === 'email') input.value = stripDomain(input.value);
    else if (previous === 'email') input.value = stripDomain(input.value);
    suffix.hidden = mode !== 'email';
    input.placeholder = mode === 'email' ? 'เช่น parichat.ink' : 'เช่น 0020305 หรือ gift123';
    input.setAttribute('inputmode', mode === 'email' ? 'email' : 'text');
    input.setAttribute('aria-label', mode === 'email' ? 'ชื่อหน้าอีเมล Mahidol' : 'Username');
    hint.textContent = mode === 'email'
      ? 'กรอกเพียงชื่อหน้า @ หรือวางอีเมล Mahidol เต็มก็ได้'
      : 'กรอก Username ที่ตั้งไว้ในระบบ ไม่ต้องใส่ @mahidol.ac.th';
    switcher.querySelectorAll('[data-v669-mode]').forEach(button => {
      const selected = button.dataset.v669Mode === mode;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    if (focus) input.focus();
  }

  switcher.addEventListener('click', event => {
    const button = event.target.closest('[data-v669-mode]');
    if (button) updateMode(button.dataset.v669Mode, { focus: true });
  });
  input.addEventListener('input', () => {
    if (mode === 'email' && /@mahidol\.ac\.th$/i.test(input.value.trim())) {
      input.value = stripDomain(input.value);
    }
  });
  input.addEventListener('change', () => {
    if (mode === 'email') input.value = stripDomain(input.value);
  });
  input.addEventListener('focus', () => {
    if (mode === 'email' && /@mahidol\.ac\.th$/i.test(input.value.trim())) {
      input.value = stripDomain(input.value);
    }
  });

  // Runs before form-level auth handlers, including any capture-phase handlers.
  // Do not prevent submission or intercept successful login.
  document.addEventListener('submit', event => {
    if (event.target !== form || mode !== 'email') return;
    const local = input.value.trim();
    if (!local) return; // Keep native required-field feedback.
    if (local.includes('@') && !/@mahidol\.ac\.th$/i.test(local)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      input.setCustomValidity('ใช้ได้เฉพาะอีเมล @mahidol.ac.th');
      input.reportValidity();
      return;
    }
    input.setCustomValidity('');
    input.value = /@mahidol\.ac\.th$/i.test(local) ? local : local + DOMAIN;
    if (submitRestore) clearTimeout(submitRestore);
    submitRestore = setTimeout(() => {
      if (mode === 'email') input.value = stripDomain(input.value);
      submitRestore = null;
    }, 0);
  }, true);
  input.addEventListener('input', () => input.setCustomValidity(''));

  // Browser autofill can occur after deferred scripts. Adapt when the field
  // contains a full Mahidol email without clearing an in-progress entry.
  const prefilled = input.value.trim();
  const saved = getStoredMode();
  updateMode(saved === 'username' && !/@/.test(prefilled) ? 'username' : 'email');
  window.cnmiPerf.bootLog("app-patches-v682.js",'[V669_LOGIN_IDENTIFIER_CHOICE] ready; auth pipeline unchanged');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v669-login-identifier-choice.js failed",__cnmiPatchError); }
/* ===== END patch-v669-login-identifier-choice.js ===== */

/* ===== BEGIN patch-v671-activity-sessions-freeze-fix.js ===== */
try {
/* CNMI Staff Planner V671 — fix frozen UI from V654 activity sessions.
 * Backward compatible with existing activity_events (no SQL migration).
 * Session details are versioned metadata in note, not a new DB field.
 * Only explicitly assigned participants are blocked during each session.
 */
(function(){
  'use strict';
  if(window.__CNMI_V654_ACTIVITY_SESSIONS__)return;
  window.__CNMI_V654_ACTIVITY_SESSIONS__=true;
  const MARKER=/\[\[CNMI-ACTIVITY-ROUNDS-V654:([^\]]*)\]\]/i;
  const ALL_MARKERS=/\[\[CNMI-ACTIVITY-ROUNDS-V654:[^\]]*\]\]\s*/gi;
  // Other UI components use the public cleaner to display activity notes.
  const previousClean=window.cnmiCleanActivityNote;
  window.cnmiCleanActivityNote=function(note){
    const clean=typeof previousClean==='function'?previousClean(note):safe(note);
    return String(clean||'').replace(ALL_MARKERS,'').trim();
  };
  const safe=v=>String(v??'');
  const esc=v=>safe(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date=v=>/^\d{4}-\d{2}-\d{2}$/.test(safe(v).slice(0,10))?safe(v).slice(0,10):'';
  const hm=v=>/^\d{2}:\d{2}/.test(safe(v))?safe(v).slice(0,5):'';
  const minutes=v=>{const t=hm(v);if(!t)return null;const [h,m]=t.split(':').map(Number);return h<24&&m<60?h*60+m:null;};
  function stateNow(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function staff(){return (stateNow().staff||[]).filter(p=>p&&p.is_active!==false);}
  function normalizedSessions(row){
    if(!row?.note||!MARKER.test(safe(row.note)))return null;
    const m=safe(row.note).match(MARKER);
    try{
      const parsed=JSON.parse(decodeURIComponent(m[1]));
      if(!parsed||parsed.version!==1||!Array.isArray(parsed.sessions))return [];
      return parsed.sessions.slice(0,30).map(x=>({
        date:date(x.date),start:hm(x.start),end:hm(x.end),
        staff_ids:[...new Set((Array.isArray(x.staff_ids)?x.staff_ids:[]).map(String).filter(Boolean))]
      })).filter(x=>x.date&&minutes(x.start)!==null&&minutes(x.end)!==null&&minutes(x.end)>minutes(x.start));
    }catch(_){return [];}
  }
  function intervalsForPerson(a,id,selectedDate,fallback){
    const sessions=normalizedSessions(a);
    if(sessions===null)return fallback?[fallback]:[];
    return sessions.filter(s=>s.date===selectedDate&&s.staff_ids.includes(String(id)))
      .map(s=>[minutes(s.start),minutes(s.end)]);
  }
  function editingActivity(){
    const s=stateNow(),id=s.editingActivityId;
    return id?(s.activities||[]).find(x=>String(x.id)===String(id)):null;
  }
  function participantList(ids){
    const selected=new Set((ids||[]).map(String));
    return `<div class="v654-members">${staff().map(p=>{
      const name=safe(p.nickname||p.full_name||p.id);
      return `<label class="v654-member"><input type="checkbox" data-v654-member value="${esc(p.id)}" ${selected.has(String(p.id))?'checked':''}><span>${esc(name)}</span></label>`;
    }).join('')}</div>`;
  }
  function rowHtml(s,i){
    const d=s?.date||'',start=s?.start||'09:00',end=s?.end||'11:00';
    return `<article class="v654-round">
      <div class="v654-round-title"><strong>รอบที่ <span data-v654-round-number>${i+1}</span></strong><button type="button" class="ghost-btn" data-v654-remove>ลบรอบ</button></div>
      <div class="v654-time-grid"><label>วันที่ <input data-v654-date type="date" value="${esc(d)}"></label>
      <label>เริ่ม <input data-v654-start type="time" value="${esc(start)}"></label>
      <label>สิ้นสุด <input data-v654-end type="time" value="${esc(end)}"></label></div>
      <details class="v654-member-details" ${i===0?'open':''}><summary>ผู้เข้าร่วมรอบนี้ <b data-v654-count>0 คน</b></summary>${participantList(s?.staff_ids)}</details>
    </article>`;
  }
  function formRows(form){return [...form.querySelectorAll('.v654-round')];}
  function readRows(form){return formRows(form).map(el=>({
    date:date(el.querySelector('[data-v654-date]')?.value),
    start:hm(el.querySelector('[data-v654-start]')?.value),
    end:hm(el.querySelector('[data-v654-end]')?.value),
    staff_ids:[...el.querySelectorAll('[data-v654-member]:checked')].map(el=>String(el.value))
  }));}
  function isEnabled(form){return form?.querySelector('[data-v654-enabled]')?.checked===true;}
  function syncForm(form){
    const root=form?.querySelector('.v654-session-editor');if(!root)return;
    const active=isEnabled(form);root.classList.toggle('v654-active',active);
    root.querySelector('.v654-rounds-panel').hidden=!active;
    form.querySelector('.v518-participant-wrap')?.classList.toggle('v654-hidden-participants',active);
    const rows=readRows(form),names=[...new Set(rows.flatMap(x=>x.staff_ids))];
    const hint=root.querySelector('[data-v654-summary]');
    if(hint)hint.textContent=active?`${rows.length} รอบ • ผู้เข้าร่วมไม่ซ้ำ ${names.length} คน • ระบบคำนวณตามเวลาของแต่ละรอบ`:'ไม่แบ่งรอบ: ใช้รายชื่อและเวลาเดียวกันทั้งกิจกรรม';
    formRows(form).forEach((row,i)=>{
      const number=row.querySelector('[data-v654-round-number]');if(number)number.textContent=String(i+1);
      const count=row.querySelector('[data-v654-count]');if(count)count.textContent=`${row.querySelectorAll('[data-v654-member]:checked').length} คน`;
    });
    if(active){
      // Keep the legacy participants array in sync for FM-CNHR-002 and the activity list.
      form.querySelectorAll('input[name="participant_ids"]').forEach(input=>{
        input.checked=names.includes(String(input.value));input.required=false;input.setCustomValidity?.('');
      });
    }
  }
  function appendRound(form,s){
    const box=form?.querySelector('.v654-round-list');if(!box)return;
    const index=formRows(form).length;
    if(index>=20)return;
    box.insertAdjacentHTML('beforeend',rowHtml(s,index));syncForm(form);
  }
  function buildForm(html){
    if(typeof html!=='string'||!html||!html.includes('activityForm'))return html;
    const tpl=document.createElement('template');tpl.innerHTML=html;
    const form=tpl.content.querySelector('#activityForm');if(!form)return html;
    const originalNote=form.querySelector('textarea[name="note"]');
    if(originalNote)originalNote.textContent=safe(originalNote.value||originalNote.textContent).replace(ALL_MARKERS,'').trim();
    const existing=normalizedSessions(editingActivity());
    const section=document.createElement('section');section.className='v518-form-section v654-session-editor';
    section.innerHTML=`<div class="v518-section-head"><h4>เวลาเข้าร่วมกิจกรรม</h4><span>สำหรับอบรมหลายรอบหรือสลับคนทำงาน</span></div>
      <label class="v654-switch"><input type="checkbox" data-v654-enabled ${existing!==null?'checked':''}><span><b>แบ่งผู้เข้าร่วมเป็นรอบ</b><small>เลือกเวลาและรายชื่อแยกแต่ละรอบ เพื่อให้ Dashboard นับกำลังคนตามจริง</small></span></label>
      <p class="v654-summary" data-v654-summary></p>
      <div class="v654-rounds-panel" ${existing===null?'hidden':''}><div class="v654-round-list">${(existing||[]).map(rowHtml).join('')}</div>
      <button class="ghost-btn v654-add" type="button" data-v654-add>+ เพิ่มรอบ</button></div>`;
    const optional=form.querySelector('.v518-optional-section');
    if(optional)optional.before(section);else form.appendChild(section);
    const wrap=form.querySelector('.v518-participant-wrap');if(wrap&&existing!==null)wrap.classList.add('v654-hidden-participants');
    return tpl.innerHTML;
  }
  function prepare(form,note){
    const clean=safe(note).replace(ALL_MARKERS,'').trim();
    if(!isEnabled(form))return {note:clean,participants:null};
    const rows=readRows(form),startDate=date(form.querySelector('[name="start_date"]')?.value),endDate=date(form.querySelector('[name="end_date"]')?.value);
    const start=minutes(form.querySelector('[name="start_time"]')?.value),end=minutes(form.querySelector('[name="end_time"]')?.value);
    if(!rows.length)return {error:'กรุณาเพิ่มรอบกิจกรรมอย่างน้อย 1 รอบ'};
    if(rows.length>20)return {error:'รองรับไม่เกิน 20 รอบต่อกิจกรรม'};
    const union=new Set(),occupied=new Map();
    for(const [i,r] of rows.entries()){
      if(!r.date||r.date<startDate||r.date>endDate)return {error:`รอบที่ ${i+1}: วันที่ต้องอยู่ภายในช่วงกิจกรรม`};
      const a=minutes(r.start),b=minutes(r.end);
      if(a===null||b===null||b<=a)return {error:`รอบที่ ${i+1}: กรุณาระบุเวลาเริ่มและสิ้นสุดให้ถูกต้อง`};
      if((r.date===startDate&&start!==null&&a<start)||(r.date===endDate&&end!==null&&b>end))return {error:`รอบที่ ${i+1}: เวลาอยู่นอกช่วงกิจกรรมหลัก`};
      if(!r.staff_ids.length)return {error:`รอบที่ ${i+1}: กรุณาเลือกผู้เข้าร่วมอย่างน้อย 1 คน`};
      for(const id of r.staff_ids){
        union.add(id);const key=`${r.date}|${id}`;const seen=occupied.get(key)||[];
        if(seen.some(x=>a<x[1]&&b>x[0]))return {error:`รอบที่ ${i+1}: เจ้าหน้าที่คนเดียวกันมีรอบเวลาซ้อนกัน`};
        seen.push([a,b]);occupied.set(key,seen);
      }
    }
    const data={version:1,sessions:rows};
    const marker=`[[CNMI-ACTIVITY-ROUNDS-V654:${encodeURIComponent(JSON.stringify(data))}]]`;
    return {note:`${clean}${clean?'\n':''}${marker}`,participants:[...union]};
  }
  const prev=window.renderActivitiesPage||(typeof renderActivitiesPage==='function'?renderActivitiesPage:null);
  if(typeof prev==='function'){
    const wrapped=function renderActivitiesPageV654(){return buildForm(String(prev.apply(this,arguments)||''));};
    try{window.renderActivitiesPage=renderActivitiesPage=wrapped;}catch(_){window.renderActivitiesPage=wrapped;}
  }
  document.addEventListener('change',event=>{
    const el=event.target,form=el?.closest?.('#activityForm');if(!form||!form.querySelector('.v654-session-editor'))return;
    if(el.matches('[data-v654-enabled]')){
      if(el.checked&&!formRows(form).length){
        const selected=[...form.querySelectorAll('input[name="participant_ids"]:checked')].map(x=>x.value);
        appendRound(form,{date:date(form.querySelector('[name="start_date"]')?.value),start:hm(form.querySelector('[name="start_time"]')?.value)||'09:00',end:hm(form.querySelector('[name="end_time"]')?.value)||'11:00',staff_ids:selected});
      }
      syncForm(form);
    }else if(el.matches('[data-v654-member],[data-v654-date],[data-v654-start],[data-v654-end]'))syncForm(form);
  });
  document.addEventListener('click',event=>{
    const el=event.target.closest?.('[data-v654-add],[data-v654-remove]');if(!el)return;
    const form=el.closest('#activityForm');if(!form)return;
    event.preventDefault();event.stopPropagation();
    if(el.matches('[data-v654-remove]'))el.closest('.v654-round')?.remove();
    else appendRound(form,{date:date(form.querySelector('[name="start_date"]')?.value),start:'13:00',end:'15:00',staff_ids:[]});
    syncForm(form);
  });
  // Capture before the legacy document-level submit handler. Avoid modifying the
  // production V652/V653 activity save code, so this patch is safe to overlay.
  window.addEventListener('submit',event=>{
    const form=event.target;if(form?.id!=='activityForm'||!form.querySelector('.v654-session-editor'))return;
    const textarea=form.querySelector('textarea[name="note"]');if(!textarea)return;
    const original=textarea.value;
    const draft=prepare(form,original);
    if(draft.error){
      event.preventDefault();event.stopImmediatePropagation();
      try{if(typeof showToast==='function')showToast(draft.error);else alert(draft.error);}catch(_){alert(draft.error);}
      return;
    }
    textarea.value=draft.note;
    if(Array.isArray(draft.participants)){
      const members=new Set(draft.participants.map(String));
      form.querySelectorAll('input[name="participant_ids"]').forEach(el=>{
        el.checked=members.has(String(el.value));el.required=false;el.setCustomValidity?.('');
      });
    }
    // The legacy handler reads FormData synchronously; restore the editor text
    // immediately afterwards, including after a failed network save.
    queueMicrotask(()=>{if(textarea.isConnected)textarea.value=original;});
  },true);

  // Recalculate only the dashboard manpower card against virtual per-session rows.
  // No changes to Supabase, activities stored in state, other dashboard widgets,
  // activity editing, or physician assignments are required.
  function dashboardDate(){
    try{return date(window.cnmiDashboardDateV443?.selectedDate?.())||date(stateNow().dashboardDateV443)||date(typeof todayStr==='function'?todayStr():'');}
    catch(_){return date(stateNow().dashboardDateV443)||new Date().toISOString().slice(0,10);}
  }
  function virtualActivities(rows,day){
    const out=[];
    for(const a of rows||[]){
      const sessions=normalizedSessions(a);
      if(sessions===null){out.push(a);continue;}
      sessions.forEach((r,i)=>{
        if(r.date!==day||!r.staff_ids.length)return;
        out.push({...a,id:`${a.id||''}::v654:${i}`,start_date:r.date,end_date:r.date,
          start_time:r.start,end_time:r.end,participant_ids:r.staff_ids,
          note:safe(a.note).replace(ALL_MARKERS,'').trim()});
      });
    }
    return out;
  }
  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV654(){
      const html=previousDashboard.apply(this,arguments);
      if(typeof html!=='string'||!html.includes('data-v562-manpower'))return html;
      const api=window.cnmiAvailabilityV562;
      if(!api?.manpowerCard)return html;
      const s=stateNow(),day=dashboardDate(),activities=s.activities;
      if(!Array.isArray(activities)||!activities.some(a=>normalizedSessions(a)!==null))return html;
      let newCard='';
      try{
        s.activities=virtualActivities(activities,day);
        newCard=api.manpowerCard(day).replace(/ไม่พร้อม (\d+) คน/g,'ติดกิจกรรมรวม $1 คน');
      }catch(err){console.warn('V654 manpower redraw',err);}
      finally{s.activities=activities;}
      if(!newCard)return html;
      try{
        const tpl=document.createElement('template');tpl.innerHTML=html;
        const old=tpl.content.querySelector('[data-v562-manpower]');if(!old)return html;
        const replacement=document.createElement('template');replacement.innerHTML=newCard;
        old.replaceWith(replacement.content.firstElementChild);
        return tpl.innerHTML;
      }catch(err){console.warn('V654 manpower UI',err);return html;}
    };
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  // Initial member counts are hydrated without rebuilding the main form.
  function versionChip(){document.querySelectorAll('.v520-version-chip,.v542-version-chip').forEach(el=>{if(el.textContent!=='v671')el.textContent !== 'v711' && (el.textContent='v711');if(el.title!=='v671 แก้หน้าแอปค้าง คงระบบกิจกรรมแบ่งรอบ')el.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (el.title='Staff Planner v711 · Performance & Modular Runtime');});}
  // V671 freeze fix: observe only direct page swaps, not the entire app subtree.
  // V654 called versionChip() from a subtree MutationObserver. Updating the chip
  // changed the observed DOM and could enter a mutation feedback loop with
  // older version decorators, keeping the main thread busy indefinitely.
  const mo=window.cnmiPerf.observe("patch-v671-activity-sessions-freeze-fix.js",mutations=>{
    for(const m of mutations)for(const node of m.addedNodes){
      if(node.nodeType!==1)continue;
      const form=node.matches?.('#activityForm')?node:node.querySelector?.('#activityForm');
      if(form?.querySelector('.v654-session-editor'))syncForm(form);
    }
  });
  function start(){
    const root=document.getElementById('pageContent')||document.getElementById('appView')||document.body;
    mo.observe(root,{childList:true,subtree:false});
    const form=document.querySelector('#activityForm');
    if(form)syncForm(form);
    // One-time update only. Never update the version chip from a DOM observer.
    versionChip();
  }
  window.addEventListener('pageshow',versionChip);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.cnmiActivitySessionsV654={version:'654',parse:normalizedSessions,prepare,intervalsForPerson,readRows,virtualActivities};
  const style=document.createElement('style');style.id='v654-activity-style';style.textContent=`
    .v654-session-editor{border:1px solid #cae3f7!important;background:#f8fcff!important;border-radius:15px;padding:14px!important}
    .v654-session-editor .v518-section-head{margin-bottom:10px!important}
    .v654-switch{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:11px;background:white;border:1px solid #d8eaf5;cursor:pointer}
    .v654-switch input{width:18px;height:18px;flex:none}.v654-switch span{display:grid;gap:2px}.v654-switch b{font-size:14px}.v654-switch small{font-size:12px;color:#60798d}
    .v654-summary{font-size:12px;color:#4e7993;margin:7px 2px 5px}.v654-hidden-participants{display:none!important}
    .v654-round-list{display:grid;gap:10px}.v654-round{border:1px solid #d4e7f5;background:#fff;border-radius:12px;padding:11px;min-width:0}
    .v654-round-title{display:flex;align-items:center;justify-content:space-between;gap:9px;margin-bottom:10px}
    .v654-time-grid{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:8px}.v654-time-grid label{font-size:12px;display:grid;gap:5px;min-width:0}
    .v654-time-grid input{width:100%;min-width:0;box-sizing:border-box}.v654-member-details{margin-top:11px;border-top:1px solid #e2edf4;padding-top:9px}
    .v654-member-details summary{font-size:13px;font-weight:700;cursor:pointer}.v654-member-details summary b{color:#1879b4;font-weight:600}
    .v654-members{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px;margin-top:8px}
    .v654-member{display:flex;align-items:center;gap:7px;padding:7px 9px;border:1px solid #dce8ee;border-radius:9px;cursor:pointer;font-size:12px}
    .v654-member:has(input:checked){background:#e8f6ff;border-color:#82c8ee}.v654-member input{margin:0;flex:none}
    .v654-add{margin-top:10px}.v654-rounds-panel[hidden]{display:none!important}
    @media(max-width:600px){.v654-time-grid{grid-template-columns:1fr 1fr}.v654-time-grid label:first-child{grid-column:1/-1}.v654-members{grid-template-columns:repeat(2,minmax(0,1fr))}.v654-session-editor{padding:10px!important}}
  `;document.head.appendChild(style);
  window.cnmiPerf.bootLog("app-patches-v682.js",'[V671_ACTIVITY_SESSIONS_FREEZE_FIX] loaded');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v671-activity-sessions-freeze-fix.js failed",__cnmiPatchError); }
/* ===== END patch-v671-activity-sessions-freeze-fix.js ===== */

/* ===== BEGIN patch-v672-activity-round-participants-ui.js ===== */
try {
/* CNMI Staff Planner v672: make each activity session's participant picker
   match the compact, readable participant picker at the top of the form.
   UI-only patch. v671 handles session data, saving, and manpower calculations.
*/
(function () {
  'use strict';
  if (window.__CNMI_V672_ROUND_MEMBERS_UI__) return;
  window.__CNMI_V672_ROUND_MEMBERS_UI__ = true;

  function formatMemberName(label) {
    const input = label.querySelector('input[data-v654-member]');
    if (!input) return;
    label.classList.add('v396-participant', 'v672-member-option');
    const span = label.querySelector('span');
    if (span && !span.querySelector('b')) {
      const name = span.textContent.trim();
      span.replaceChildren();
      const bold = document.createElement('b');
      bold.textContent = name;
      span.appendChild(bold);
    }
    // Keep the staff ID and name together for search; only the visual layout
    // changes, never checkbox values or the participant/session model.
    const appState = window.state || (typeof state !== 'undefined' ? state : null);
    const staff = Array.isArray(appState?.staff) ? appState.staff : [];
    const person = staff.find(p => String(p?.id) === String(input.value));
    const full = String(person?.full_name || '');
    const nickname = String(person?.nickname || span?.textContent || '');
    label.dataset.v672Search = `${nickname} ${full}`.toLocaleLowerCase();
    if (full) label.title = full;
  }

  function enhanceRound(round) {
    if (!round || round.dataset.v672Enhanced === '1') return;
    const members = round.querySelector('.v654-members');
    if (!members) return;
    round.dataset.v672Enhanced = '1';
    members.classList.add('v672-member-grid');
    members.querySelectorAll('.v654-member').forEach(formatMemberName);
    const toolbar = document.createElement('div');
    toolbar.className = 'v672-member-tools';
    toolbar.innerHTML = `
      <input type="search" data-v672-round-search aria-label="ค้นหาผู้เข้าร่วมในรอบนี้" placeholder="ค้นหาชื่อผู้เข้าร่วม" autocomplete="off">
      <button type="button" class="ghost-btn" data-v672-round-select>เลือกทั้งหมด</button>
      <button type="button" class="ghost-btn" data-v672-round-clear>ล้างทั้งหมด</button>`;
    members.before(toolbar);
  }

  function enhanceAll(scope) {
    if (!scope?.querySelectorAll) return;
    scope.querySelectorAll('.v654-round').forEach(enhanceRound);
  }

  // v671 creates the form from a string; decorate that string instead of
  // observing the live DOM (avoids the earlier MutationObserver freeze).
  const previous = window.renderActivitiesPage ||
    (typeof renderActivitiesPage === 'function' ? renderActivitiesPage : null);
  if (typeof previous === 'function') {
    const wrapped = function renderActivitiesPageV672() {
      const html = previous.apply(this, arguments);
      if (typeof html !== 'string' || !html.includes('v654-round')) return html;
      const template = document.createElement('template');
      template.innerHTML = html;
      enhanceAll(template.content);
      return template.innerHTML;
    };
    try { window.renderActivitiesPage = renderActivitiesPage = wrapped; }
    catch (_) { window.renderActivitiesPage = wrapped; }
  }

  function refreshCount(round) {
    if (!round) return;
    const selected = round.querySelectorAll('input[data-v654-member]:checked').length;
    const count = round.querySelector('[data-v654-count]');
    if (count) count.textContent = `${selected} คน`;
  }

  // Every round has its own search and bulk selection. Never modify people
  // selected in other rounds. 'เลือกทั้งหมด' always means the whole round.
  document.addEventListener('input', function (event) {
    if (!event.target?.matches?.('[data-v672-round-search]')) return;
    const round = event.target.closest('.v654-round');
    if (!round) return;
    const query = event.target.value.trim().toLocaleLowerCase();
    round.querySelectorAll('.v672-member-option').forEach(label => {
      label.hidden = !!query && !(label.dataset.v672Search || label.textContent.toLocaleLowerCase()).includes(query);
    });
  });

  document.addEventListener('click', function (event) {
    const button = event.target?.closest?.('[data-v672-round-select],[data-v672-round-clear]');
    if (!button) return;
    event.preventDefault();
    const round = button.closest('.v654-round');
    if (!round) return;
    const selected = button.hasAttribute('data-v672-round-select');
    const inputs = [...round.querySelectorAll('input[data-v654-member]')];
    inputs.forEach(input => { input.checked = selected; });
    // Trigger v671's existing count and legacy-participant synchronization.
    if (inputs[0]) inputs[0].dispatchEvent(new Event('change', { bubbles: true }));
    refreshCount(round);
  });

  // v671 inserts a round directly in the DOM when enabling sessions or
  // clicking + เพิ่มรอบ. Enhance it after v671's synchronous listener ends.
  document.addEventListener('click', function (event) {
    if (!event.target?.closest?.('[data-v654-add]')) return;
    const form = event.target.closest('#activityForm');
    if (form) queueMicrotask(() => enhanceAll(form));
  });
  document.addEventListener('change', function (event) {
    if (!event.target?.matches?.('[data-v654-enabled]')) return;
    const form = event.target.closest('#activityForm');
    if (form) queueMicrotask(() => enhanceAll(form));
  });

  function versionChipOnce() {
    document.querySelectorAll('.v520-version-chip,.v542-version-chip').forEach(el => {
      if (el.textContent.trim() === 'v671') el.textContent !== 'v711' && (el.textContent='v711');
      if (el.title.includes('v671')) el.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (el.title='Staff Planner v711 · Performance & Modular Runtime');
    });
    enhanceAll(document);
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', versionChipOnce, { once: true });
  else versionChipOnce();
  window.addEventListener('pageshow', versionChipOnce);

  const style = document.createElement('style');
  style.id = 'v672-round-members-style';
  style.textContent = `
    .v654-session-editor .v672-member-tools {display:grid;grid-template-columns:minmax(140px,1fr) auto auto;gap:7px;align-items:center;margin:9px 0 7px;}
    .v654-session-editor .v672-member-tools input[type="search"] {min-width:0;width:100%;height:38px;min-height:38px;padding:6px 10px;box-sizing:border-box;border:1px solid #cfe1ec;border-radius:9px;font-size:13px;}
    .v654-session-editor .v672-member-tools button {min-height:36px!important;padding:6px 10px!important;border:1px solid #d4e5ef;border-radius:9px;font-size:12px!important;white-space:nowrap;}
    .v654-session-editor .v654-members.v672-member-grid {display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:7px;max-height:220px;overflow-y:auto;overflow-x:hidden;padding:2px;margin-top:0;align-content:start;}
    .v654-session-editor .v654-member.v672-member-option {display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:8px!important;width:auto!important;min-width:0!important;min-height:42px!important;margin:0!important;padding:7px 9px!important;box-sizing:border-box!important;border:1px solid #dce6ed;border-radius:10px;background:#fff;overflow:hidden;cursor:pointer;}
    .v654-session-editor .v654-member.v672-member-option[hidden] {display:none!important;}
    .v654-session-editor .v654-member.v672-member-option:has(input:checked) {background:#eef8fd;border-color:#85bedc;box-shadow:inset 0 0 0 1px rgba(93,174,224,.1);}
    .v654-session-editor .v654-member.v672-member-option input[type="checkbox"] {appearance:auto!important;display:block!important;position:static!important;width:18px!important;height:18px!important;min-width:18px!important;max-width:18px!important;min-height:18px!important;max-height:18px!important;flex:0 0 18px!important;padding:0!important;margin:0!important;transform:none!important;zoom:1!important;box-shadow:none!important;accent-color:#4d9fd0;}
    .v654-session-editor .v654-member.v672-member-option span {display:block!important;flex:1 1 auto;min-width:0!important;width:auto!important;margin:0!important;overflow:hidden;}
    .v654-session-editor .v654-member.v672-member-option b {display:block;font-size:13px;font-weight:700;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    @media(max-width:660px) {
      .v654-session-editor .v672-member-tools {grid-template-columns:repeat(2,minmax(0,1fr));}
      .v654-session-editor .v672-member-tools input[type="search"] {grid-column:1/-1;}
      .v654-session-editor .v654-members.v672-member-grid {grid-template-columns:repeat(2,minmax(0,1fr));max-height:230px;gap:6px;}
      .v654-session-editor .v654-member.v672-member-option {padding:7px!important;gap:6px!important;min-height:41px!important;}
      .v654-session-editor .v654-member.v672-member-option b {font-size:12px;}
    }
  `;
  document.head.appendChild(style);
  window.cnmiPerf.bootLog("app-patches-v682.js",'[V672_ACTIVITY_ROUND_PARTICIPANTS_UI] loaded');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v672-activity-round-participants-ui.js failed",__cnmiPatchError); }
/* ===== END patch-v672-activity-round-participants-ui.js ===== */

/* ===== BEGIN patch-v674-audit-staff-mode-view.js ===== */
try {
/* CNMI v676 — Clear shift-sale audit timeline, discreet Staff view, keeps v674 RLS-backed mode isolation.
 * Requires SUPABASE_Run_Once_v673_Audit_Visibility.sql BEFORE deployment.
 * Never infer owner permissions from nickname, client-side role, or localStorage.
 */
(function () {
  'use strict';
  if (window.__CNMI_V674_AUDIT__) return;
  window.__CNMI_V674_AUDIT__ = true;

  const filters = { actor: '', action: '', mode: 'all', search: '' };
  let acl = { ready: false, is_owner: false, user: '', loading: false, error: '' };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const S = () => (typeof state !== 'undefined' ? state : window.state);
  const clean = str => String(str ?? '').trim();
  // The owner's DB identity does not mean they are currently USING Admin mode.
  // Staff view must behave like any other staff account, including details and Excel.
  // Fail closed if the view-mode API is unavailable or inconsistent.
  function canViewAdminAudit() {
    if (!acl.ready || !acl.is_owner) return false;
    try {
      return typeof window.getViewAsModeV167 === 'function'
        && window.getViewAsModeV167() === 'admin'
        && typeof window.isAdmin === 'function'
        && window.isAdmin() === true;
    } catch (_) { return false; }
  }
  const modeOf = a => (a?.cnmi_actor_mode_v673 === 'admin' ? 'admin' : 'staff');
  const actionOf = a => String(a?.action || '').toUpperCase();
  const tableOf = a => String(a?.table_name || '');
  const date = value => { try { return formatThaiDateTime(value); } catch (_) { return clean(value); } };
  const prettyTable = a => { try { return tableLabel(tableOf(a)); } catch (_) { return tableOf(a) || 'ระบบ'; } };
  const labelAction = a => { try { return tradeEventLabel(a) || auditActionLabel(a); } catch (_) { return actionOf(a) || '-'; } };
  const actorName = a => {
    if (!a?.actor_id) return 'ระบบอัตโนมัติ';
    const person = (S()?.staff || []).find(x => String(x?.id) === String(a.actor_id));
    if (!person) return 'เจ้าหน้าที่ (ไม่พบข้อมูลบัญชี)';
    const nick = clean(person.nickname || person.full_name || 'เจ้าหน้าที่');
    const full = clean(person.full_name || '');
    return full && full !== nick ? nick + ' (' + full + ')' : nick;
  };
  const names = { staff_id:'เจ้าหน้าที่', requester_id:'ผู้ขายเวร', receiver_id:'ผู้รับเวร', created_by:'ผู้บันทึกคำขอ', confirmed_at:'เวลายืนยัน', updated_by:'ผู้แก้ไข', duty_date:'วันที่เวร', duty_code:'ประเภทเวร', work_date:'วันที่', start_date:'วันเริ่ม', end_date:'วันสิ้นสุด', start_time:'เวลาเริ่ม', end_time:'เวลาสิ้นสุด', title:'หัวข้อ', nickname:'ชื่อเล่น', full_name:'ชื่อจริง', status:'สถานะ', type:'ประเภท', note:'หมายเหตุ', reason:'เหตุผล', role:'สิทธิ์', position_code:'ตำแหน่ง', is_eligible:'มีสิทธิ์', is_active:'เปิดใช้งาน', staff_type:'ประเภทเจ้าหน้าที่', holiday_date:'วันหยุด', attendance_status:'สถานะการเข้าเวร', trade_type:'ประเภทการขายเวร', amount_to:'จำนวนเงิน', approval_status:'สถานะอนุมัติ' };
  // Never display arbitrary row columns / credentials from old_data and new_data.
  const allowedFields = Object.keys(names);
  const fmt = (key,val) => {
    if (val === undefined || val === null || val === '') return '—';
    if (typeof val === 'boolean') return val ? 'ใช่' : 'ไม่ใช่';
    if (key === 'confirmed_at') return date(val);
    if (key === 'status' && ['pending','confirmed','rejected','completed','cancelled'].includes(String(val))) return tradeStatus(val);
    if (key === 'staff_id' || key === 'requester_id' || key === 'receiver_id' || key === 'updated_by' || key === 'created_by') {
      try { const name = staffNick(val); if (name && name !== '-') return name; } catch (_) {}
      return 'เจ้าหน้าที่';
    }
    if (typeof val === 'object') return '[ข้อมูลหลายรายการ]';
    return String(val).slice(0,160);
  };
  function differences(a) {
    const old = a?.old_data && typeof a.old_data === 'object' ? a.old_data : {};
    const next = a?.new_data && typeof a.new_data === 'object' ? a.new_data : {};
    return allowedFields.filter(key => {
      if (!Object.prototype.hasOwnProperty.call(old,key) && !Object.prototype.hasOwnProperty.call(next,key)) return false;
      const before = old[key], after = next[key];
      if (before === undefined || after === undefined) return false;
      return JSON.stringify(before) !== JSON.stringify(after);
    }).slice(0,7).map(key => ({ field: names[key], before: fmt(key,old[key]), after: fmt(key,next[key]) }));
  }

  // Trade requests have several separate events. Distinguish request, acceptance and
  // final booking by the actual audit row created at each transition (not by
  // today's status, and never infer a confirmation actor from the seller field).
  const isTrade = a => tableOf(a) === 'roster_trade_requests';
  const tradeStatus = v => ({ pending:'รอผู้รับเวรยืนยัน', confirmed:'ยืนยันรับเวรแล้ว', rejected:'ปฏิเสธคำขอ', completed:'บันทึกเวรแล้ว', cancelled:'ยกเลิกคำขอ' })[String(v||'').toLowerCase()] || clean(v) || '—';
  function tradeEventKey(a) {
    if (!isTrade(a)) return actionOf(a);
    const operation = actionOf(a);
    const old = a?.old_data || {}, next = a?.new_data || {};
    if (operation === 'INSERT') return 'TRADE_REQUEST';
    if (operation === 'DELETE') return 'TRADE_DELETE';
    if (operation !== 'UPDATE') return operation;
    if (old.status !== next.status && next.status === 'confirmed') return 'TRADE_CONFIRM';
    if (old.status !== next.status && next.status === 'rejected') return 'TRADE_REJECT';
    if (old.status !== next.status && next.status === 'completed') return 'TRADE_COMPLETE';
    return 'TRADE_EDIT';
  }
  const tradeEventLabel = a => ({
    TRADE_REQUEST:'ส่งคำขอขายเวร',
    TRADE_CONFIRM: String(a?.actor_id || '') === String(a?.new_data?.receiver_id || '') ? 'ผู้รับเวรกดยืนยัน' : 'ยืนยันคำขอขายเวร',
    TRADE_REJECT:'ปฏิเสธคำขอขายเวร',
    TRADE_COMPLETE:'บันทึกขายเวรสำเร็จ',
    TRADE_EDIT:'แก้ไขคำขอขายเวร',
    TRADE_DELETE:'ลบคำขอขายเวร'
  })[tradeEventKey(a)] || '';
  function tradeSummary(a) {
    const n=a?.new_data || {}, o=a?.old_data || {};
    const seller=n.requester_id || o.requester_id;
    const receiver=n.receiver_id || o.receiver_id;
    const fromId=n.from_assignment_id || o.from_assignment_id;
    const duty=(S()?.rosterAssignments || []).find(x=>String(x?.id)===String(fromId));
    let dutyText='';
    if (duty?.duty_date) {
      let dateLabel=clean(duty.duty_date);
      try { dateLabel=formatThaiDate(duty.duty_date); } catch (_) {}
      let code=clean(duty.duty_code);
      try { code=DUTY_LABEL[code] || code; } catch (_) {}
      dutyText=` · เวร ${dateLabel}${code ? ' ('+code+')' : ''}`;
    }
    const action=tradeEventLabel(a);
    const fromName=fmt('requester_id',seller),toName=fmt('receiver_id',receiver);
    const change=(tradeEventKey(a)==='TRADE_CONFIRM' || tradeEventKey(a)==='TRADE_REJECT' || tradeEventKey(a)==='TRADE_COMPLETE')
      ? ` · ${tradeStatus(n.status || o.status)}` : '';
    return `${action}: ${fromName} → ${toName}${dutyText}${change}`;
  }

  function summary(a) {
    const operation = actionOf(a);
    const next = a?.new_data || {}, old = a?.old_data || {};
    if (isTrade(a)) return tradeSummary(a);
    if (tableOf(a) === 'auth') return labelAction(a) + ' ' + (next?.at ? date(next.at) : '');
    const identity = tableOf(a) === 'leave_requests' ? ' ('+fmt('staff_id',next.staff_id || old.staff_id)+')' : '';
    try {
      let text = clean(auditSummary(a));
      if (text && text !== prettyTable(a)) return text + identity;
    } catch (_) {}
    if (operation === 'INSERT') return 'เพิ่มรายการใหม่ใน ' + prettyTable(a) + identity;
    if (operation === 'DELETE') return 'ลบรายการใน ' + prettyTable(a) + identity;
    if (operation === 'UPDATE') return 'แก้ไขรายการใน ' + prettyTable(a) + identity;
    return labelAction(a) + ' — ' + prettyTable(a);
  }
  function rowsVisible() {
    if (!acl.ready) return [];
    let rows = Array.isArray(S()?.auditLogs) ? S().auditLogs : [];
    // Defense in depth: never present private/admin rows in Staff view, even
    // if a previously loaded owner session has both kinds cached in memory.
    const adminView = canViewAdminAudit();
    rows = rows.filter(a => (a?.cnmi_visibility_v673 === 'public' && modeOf(a) === 'staff')
      || (adminView && a?.cnmi_visibility_v673 === 'private'));
    const day = S()?.auditDate;
    if (day) rows = rows.filter(a => {
      try { return toDateInput(new Date(a.created_at)) === day; } catch (_) { return String(a.created_at||'').slice(0,10) === day; }
    });
    return rows;
  }
  function rowsFiltered() {
    return rowsVisible().filter(a => {
      if (filters.actor && String(a.actor_id || '') !== filters.actor) return false;
      if (filters.action && tradeEventKey(a) !== filters.action) return false;
      const visibleMode = canViewAdminAudit() ? filters.mode : 'staff';
      if (visibleMode !== 'all' && modeOf(a) !== visibleMode) return false;
      if (filters.search) {
        const haystack = [actorName(a),prettyTable(a),labelAction(a),summary(a), ...differences(a).map(d=>d.field+' '+d.before+' '+d.after)].join(' ').toLocaleLowerCase();
        if (!haystack.includes(filters.search.toLocaleLowerCase())) return false;
      }
      return true;
    });
  }
  async function loadAcl() {
    const st = S();
    const uid = clean(st?.session?.user?.id || '');
    if (!uid) return;
    if (acl.loading || (acl.user === uid && (acl.ready || acl.error))) return;
    acl = { ready:false,is_owner:false,user:uid,loading:true,error:'' };
    try {
      const client = typeof sb !== 'undefined' ? sb : window.sb;
      const result = await client?.rpc?.('cnmi_audit_access_v673');
      if (result?.error) throw result.error;
      if (result?.data?.ready !== true) throw new Error('ไม่สามารถยืนยันสิทธิ์ Audit Log จากฐานข้อมูล');
      // Require the new DB audit column, even if the RPC exists.
      const check = await client.from('audit_logs').select('id,cnmi_visibility_v673,cnmi_actor_mode_v673').limit(1);
      if (check?.error) throw check.error;
      acl = { ready:true,is_owner:result.data.is_owner === true,user:uid,loading:false,error:'' };
    } catch (err) {
      acl = { ready:false,is_owner:false,user:uid,loading:false,error:clean(err?.message || err) };
    }
    if (S()?.page === 'audit') {
      try { renderPage(); } catch (_) {}
    }
  }
  function checkAcl() {
    const uid = clean(S()?.session?.user?.id || '');
    if (uid && acl.user !== uid) acl = { ready:false,is_owner:false,user:'',loading:false,error:'' };
    if (uid && !acl.ready && !acl.loading && !acl.error) Promise.resolve().then(loadAcl);
    return acl.ready;
  }
  function modeTag(a) {
    if (!canViewAdminAudit()) return '';
    return modeOf(a) === 'admin' ? '<span class="v673-tag private">Admin · ส่วนตัว</span>' : '<span class="v673-tag staff">Staff</span>';
  }
  function diffHtml(a, compact) {
    const diff = differences(a);
    if (!diff.length) return `<span class="v673-muted">${esc(summary(a))}</span>`;
    const take = compact ? diff.slice(0,2) : diff;
    return `<div class="v673-diffs">${take.map(d => `<div><b>${esc(d.field)}:</b> <span class="v673-old">${esc(d.before)}</span> <span class="v673-arrow">→</span> <strong>${esc(d.after)}</strong></div>`).join('')}${compact && diff.length > 2 ? `<small class="v673-muted">และอีก ${diff.length-2} รายการ</small>` : ''}</div>`;
  }
  function rowHtml(a) {
    return `<tr><td><div class="v673-date">${esc(date(a.created_at))}</div></td>
      <td><strong class="v673-actor">${esc(actorName(a))}</strong>${canViewAdminAudit()?`<div>${modeTag(a)}</div>`:''}</td>
      <td><b>${esc(labelAction(a))}</b><div class="v673-muted">${esc(prettyTable(a))}</div></td>
      <td><div>${esc(summary(a))}</div>${diffHtml(a,true)}<button type="button" class="tiny-btn" data-audit-detail="${esc(a.id)}">รายละเอียด</button></td></tr>`;
  }
  function cardHtml(a) { return `<article class="v673-entry"><div class="v673-entry-head"><strong>${esc(actorName(a))}</strong>${modeTag(a)}</div>
    <div class="v673-muted">${esc(date(a.created_at))}</div>
    <div><b>${esc(labelAction(a))}</b> · ${esc(prettyTable(a))}</div>
    <div>${esc(summary(a))}</div>${diffHtml(a,true)}<button type="button" class="tiny-btn" data-audit-detail="${esc(a.id)}">รายละเอียด</button></article>`; }
  function renderNewAuditPage() {
    const ready = checkAcl();
    if (!ready) {
      return `<section class="card v673-audit-page"><h3>ประวัติการใช้งาน (Audit Log)</h3><div class="notice">${acl.error ? 'ยังไม่สามารถยืนยันสิทธิ์ได้ จึงไม่แสดงข้อมูล Audit Log เพื่อความปลอดภัย กรุณาติดตั้ง SQL ของ v673 ใน Supabase ก่อนเปิดใช้งาน' : 'กำลังตรวจสอบสิทธิ์การเข้าถึงข้อมูล Audit Log…'}</div>${acl.error ? `<p class="hint">${esc(acl.error)}</p><button type="button" class="ghost-btn" data-v673-retry>ลองตรวจสอบใหม่</button>` : ''}</section>`;
    }
    const adminView = canViewAdminAudit();
    // Don't carry an old Admin-only filter into Staff view (empty list bug).
    if (!adminView) filters.mode = 'all';
    const source = rowsVisible(), rows = rowsFiltered();
    const actors = [...new Map(source.filter(a=>a.actor_id).map(a=>[String(a.actor_id),actorName(a)])).entries()].sort((a,b)=>a[1].localeCompare(b[1],'th'));
    const opts = (value,label,selected) => `<option value="${esc(value)}" ${selected===value?'selected':''}>${esc(label)}</option>`;
    return `<div class="card v673-audit-page">
      <div class="section-title"><div><h3>ประวัติการใช้งาน · ใครทำอะไร</h3><p class="hint">แสดงผู้ทำ เวลา รายการที่เปลี่ยน และข้อมูลก่อน–หลังแบบอ่านง่าย</p></div><button type="button" class="ghost-btn" data-export-audit-excel>Export Excel</button></div>
      <div class="toolbar audit-toolbar v673-audit-toolbar">
        <label>วันที่ <input type="date" id="auditDateInput" value="${esc(S()?.auditDate || '')}"></label>
        <button type="button" class="soft-btn" data-audit-today>วันนี้</button><button type="button" class="ghost-btn" data-audit-all>แสดงทั้งหมด</button>
      </div>
      <div class="v673-filters">
        <label>ผู้ทำ<select data-v673-filter="actor">${opts('','ทุกคน',filters.actor)}${actors.map(([id,name])=>opts(id,name,filters.actor)).join('')}</select></label>
        <label>เหตุการณ์<select data-v673-filter="action">${opts('','ทุกเหตุการณ์',filters.action)}${[['LOGIN','เข้าสู่ระบบ'],['LOGOUT','ออกจากระบบ'],['TRADE_REQUEST','ส่งคำขอขายเวร'],['TRADE_CONFIRM','ยืนยันรับเวร'],['TRADE_REJECT','ปฏิเสธขายเวร'],['TRADE_COMPLETE','บันทึกขายเวร'],['TRADE_EDIT','แก้ไขคำขอขายเวร'],['TRADE_DELETE','ลบคำขอขายเวร'],['INSERT','เพิ่มข้อมูลอื่น'],['UPDATE','แก้ไขข้อมูลอื่น'],['DELETE','ลบข้อมูลอื่น']].map(v=>opts(v[0],v[1],filters.action)).join('')}</select></label>
        ${adminView ? `<label>โหมด<select data-v673-filter="mode">${opts('all','ทุกโหมด',filters.mode)}${opts('staff','Staff',filters.mode)}${opts('admin','Admin (ส่วนตัว)',filters.mode)}</select></label>` : ''}
        <label>ค้นหา<input type="search" data-v673-filter="search" value="${esc(filters.search)}" placeholder="ค้นหาชื่อ เมนู หรือสิ่งที่แก้"></label>
      </div>
      ${S()?.auditReadErrorV710 ? '<div class="notice">โหลดประวัติจากฐานข้อมูลไม่สำเร็จ · ข้อมูลด้านล่างอาจยังไม่ล่าสุด กรุณาลองรีเฟรชหลัง 45 วินาที</div>' : ''}
      <div class="v673-results"><b>${rows.length}</b> รายการ${source.length > 250 ? ' · หน้าจออาจแสดงข้อมูลล่าสุดเพียงบางส่วน' : ''}</div>
      ${rows.length ? `<div class="v673-audit-table table-wrap"><table><thead><tr><th>วันเวลา</th><th>ใครเป็นผู้ทำ</th><th>ทำอะไร / เมนู</th><th>รายละเอียดสิ่งที่เปลี่ยน</th></tr></thead><tbody>${rows.map(rowHtml).join('')}</tbody></table></div><div class="v673-audit-cards">${rows.map(cardHtml).join('')}</div>` : '<div class="empty-state">ไม่มีประวัติตรงกับตัวกรองที่เลือก</div>'}
    </div>`;
  }
  function showNewDetail(id) {
    const a = rowsVisible().find(x => String(x.id) === String(id));
    if (!a || !acl.ready) return;
    const diff = differences(a);
    const body = `<h2>ประวัติการทำรายการ</h2>
      <div class="v673-detail-fields"><div><b>ผู้ทำ</b><p>${esc(actorName(a))}</p></div><div><b>วันเวลา</b><p>${esc(date(a.created_at))}</p></div>${canViewAdminAudit() ? `<div><b>โหมด</b><p>${modeTag(a)}</p></div>` : ''}<div><b>เหตุการณ์</b><p>${esc(labelAction(a))}</p></div><div><b>เมนู</b><p>${esc(prettyTable(a))}</p></div></div>
      <h3>ทำอะไรไปบ้าง</h3><p>${esc(summary(a))}</p>${diff.length ? `<h3>ข้อมูลที่เปลี่ยน</h3>${diffHtml(a,false)}` : '<p class="hint">รายการนี้ไม่มีค่าก่อน–หลังในช่องข้อมูลที่เปิดให้แสดง</p>'}
      ${canViewAdminAudit() && modeOf(a)==='admin' ? '<p class="hint">รายการ Admin นี้มองเห็นได้เฉพาะเจ้าของ Audit Log ใน Admin mode</p>' : ''}`;
    try { showModal(body,{ large:false }); } catch (_) {}
  }
  function exportNewExcel() {
    if (!acl.ready) return;
    const data = rowsFiltered().map(a => ({ 'วันเวลา':date(a.created_at),'ผู้ทำ':actorName(a),...(canViewAdminAudit()?{'โหมด':modeOf(a)==='admin'?'Admin (ส่วนตัว)':'Staff'}:{}),'การกระทำ':labelAction(a),'เมนู':prettyTable(a),'รายละเอียด':summary(a),'ค่าที่เปลี่ยน':differences(a).map(d=>`${d.field}: ${d.before} → ${d.after}`).join(' | ') }));
    if (!window.XLSX) return;
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(data.length?data:[{'รายการ':'ไม่มีข้อมูล'}]),'Audit');
    XLSX.writeFile(book,`Audit_v676_${(typeof todayStr==='function' ? todayStr() : 'export')}.xlsx`);
  }

  try { window.renderAuditPage = renderAuditPage = renderNewAuditPage; } catch (_) { window.renderAuditPage = renderNewAuditPage; }
  try { window.showAuditDetail = showAuditDetail = showNewDetail; } catch (_) { window.showAuditDetail = showNewDetail; }
  try { window.exportAuditExcel = exportAuditExcel = exportNewExcel; } catch (_) { window.exportAuditExcel = exportNewExcel; }
  try { window.getFilteredAuditLogs = getFilteredAuditLogs = rowsFiltered; } catch (_) { window.getFilteredAuditLogs = rowsFiltered; }
  document.addEventListener('change',e => {
    const input = e.target?.closest?.('[data-v673-filter]');
    if (!input) return;
    const k=input.dataset.v673Filter;
    if (Object.prototype.hasOwnProperty.call(filters,k)) filters[k]=String(input.value||'');
    try { renderPage(); } catch (_) {}
  });
  document.addEventListener('input',e => {
    const input = e.target?.closest?.('[data-v673-filter="search"]');
    if (!input) return;
    filters.search=String(input.value||'');
    // Do not rebuild the whole app on each keypress (input focus and performance).
    const panel = input.closest('.v673-audit-page');
    const rows = rowsFiltered();
    const desktop = panel?.querySelector('.v673-audit-table tbody');
    const mobile = panel?.querySelector('.v673-audit-cards');
    if (desktop) desktop.innerHTML = rows.map(rowHtml).join('');
    if (mobile) mobile.innerHTML = rows.map(cardHtml).join('');
    const count=panel?.querySelector('.v673-results b'); if(count)count.textContent=rows.length;
  });
  document.addEventListener('click',e => {
    const retry=e.target?.closest?.('[data-v673-retry]');
    if (!retry) return;
    e.preventDefault(); e.stopPropagation();
    acl = {ready:false,is_owner:false,user:'',loading:false,error:''};
    try { renderPage(); } catch (_) {}
  },true);

  const style = document.createElement('style');
  style.id='cnmi-v673-audit-css';
  style.textContent = `
    .v673-audit-page{max-width:100%;overflow:hidden}
    .v673-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}.v673-filters label{font-weight:600;font-size:.87rem;color:#35566d}.v673-filters select,.v673-filters input{display:block;width:100%;box-sizing:border-box;margin-top:5px;height:43px;border:1px solid #d5e2e8;border-radius:10px;padding:7px 10px;background:#fff;color:#18364e}
    .v673-results{font-size:.9rem;color:#5a7287;margin:10px 0}.v673-audit-table table{width:100%;table-layout:auto}.v673-audit-table th{white-space:nowrap}.v673-audit-table td{vertical-align:top;padding:12px 10px;line-height:1.6;min-width:100px}.v673-audit-table td:last-child{min-width:280px}.v673-date{white-space:nowrap;font-size:.88rem}.v673-actor{display:block;max-width:230px;overflow-wrap:anywhere}.v673-muted{color:#698093;font-size:.86rem}.v673-tag{display:inline-flex;font-size:.73rem;line-height:1.4;margin-top:5px;padding:3px 7px;border-radius:7px;white-space:nowrap}.v673-tag.staff{color:#15604e;background:#e2f7ee}.v673-tag.private{color:#934455;background:#fce9ef}
    .v673-diffs{margin:6px 0;display:grid;gap:3px;font-size:.86rem;line-height:1.55}.v673-diffs>div{overflow-wrap:anywhere}.v673-old{color:#8b5960;text-decoration:line-through;text-decoration-thickness:1px}.v673-arrow{color:#677e94;margin:0 4px}.v673-diffs strong{color:#16644c}.v673-audit-cards{display:none}.v673-detail-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 12px}.v673-detail-fields p{margin:2px 0 10px;overflow-wrap:anywhere}
    @media(max-width:1000px){.v673-filters{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:820px){.v673-audit-table{display:none}.v673-audit-cards{display:grid;gap:10px}.v673-entry{border:1px solid #d8e8f2;border-radius:13px;padding:13px;display:grid;gap:7px;background:#fff}.v673-entry-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap}.v673-filters{grid-template-columns:repeat(2,minmax(0,1fr))}.v673-audit-toolbar{display:flex;flex-wrap:wrap}.v673-detail-fields{grid-template-columns:1fr 1fr}}@media(max-width:480px){.v673-filters{grid-template-columns:1fr 1fr}.v673-filters label:last-child{grid-column:1/-1}}`;
  document.head.appendChild(style);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v674-audit-staff-mode-view.js failed",__cnmiPatchError); }
/* ===== END patch-v674-audit-staff-mode-view.js ===== */

/* ===== BEGIN patch-v675-activity-round-save-fm-days.js ===== */
try {
/* CNMI Staff Planner v675 — show saved session assignments in activity results
   and Dashboard. The actual save and FM day-count fixes are inside the existing
   patch-v396-training-integrated.js (updated in this release).
   No DOM MutationObserver and no database migration. */
(function(){
  'use strict';
  if(window.__CNMI_V675_ACTIVITY_ROUNDS_VISIBLE__)return;
  window.__CNMI_V675_ACTIVITY_ROUNDS_VISIBLE__=true;
  const safe=value=>String(value??'');
  const esc=value=>safe(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function stateNow(){return window.state||{};}
  function rowIndex(){
    const s=stateNow();
    const m=new Map();
    for(const row of [...(s.activities||[]),...(s.activityListRowsV398||[])])if(row?.id!=null)m.set(String(row.id),row);
    return m;
  }
  function staffName(id){
    const person=(stateNow().staff||[]).find(x=>String(x?.id)===String(id));
    return safe(person?.nickname||person?.full_name||id);
  }
  function sessions(row){
    try{return window.cnmiActivitySessionsV654?.parse?.(row)||null;}
    catch(err){console.warn('v675 session summary',err);return null;}
  }
  function markup(rows){
    const lines=rows.map((round,i)=>{
      const members=(round.staff_ids||[]).map(staffName).join(', ');
      const when=safe(round.start)+'–'+safe(round.end)+' น.';
      return `<div class="v675-round-line"><strong>รอบที่ ${i+1} · ${esc(when)}</strong><span>${esc(members||'-')}</span></div>`;
    }).join('');
    return `<section class="v675-round-summary" aria-label="รายละเอียดรอบกิจกรรมที่บันทึกแล้ว"><div class="v675-round-summary-head">แบ่ง ${rows.length} รอบ · ผู้เข้าร่วมตามเวลาจริง</div>${lines}</section>`;
  }
  function decorate(html,cardSelector,attribute,insertSelector){
    if(typeof html!=='string'||!html.includes(cardSelector.slice(1)))return html;
    const m=rowIndex();
    if(![...m.values()].some(row=>sessions(row)!==null))return html;
    const template=document.createElement('template');template.innerHTML=html;
    template.content.querySelectorAll(cardSelector).forEach(card=>{
      const row=m.get(safe(card.getAttribute(attribute)));
      const rounds=row&&sessions(row);
      if(!rounds?.length||card.querySelector('.v675-round-summary'))return;
      const anchor=card.querySelector(insertSelector);
      const slot=document.createElement('template');slot.innerHTML=markup(rounds);
      if(anchor)anchor.before(slot.content);else card.appendChild(slot.content);
    });
    return template.innerHTML;
  }
  const oldActivities=window.renderActivitiesPage||(typeof renderActivitiesPage==='function'?renderActivitiesPage:null);
  if(typeof oldActivities==='function'){
    const wrapped=function renderActivitiesPageV675(){
      return decorate(oldActivities.apply(this,arguments),'.activity-row-card','data-v487-activity-id','.actions');
    };
    try{window.renderActivitiesPage=renderActivitiesPage=wrapped;}
    catch(_){window.renderActivitiesPage=wrapped;}
  }
  const oldDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof oldDashboard==='function'){
    const wrapped=function renderDashboardV675(){
      return decorate(oldDashboard.apply(this,arguments),'.v518-dashboard-activity','data-v518-activity-id','.v518-activity-meta');
    };
    try{window.renderDashboard=renderDashboard=wrapped;}
    catch(_){window.renderDashboard=wrapped;}
  }
  const style=document.createElement('style');
  style.id='v675-activity-round-summary-style';
  style.textContent=`
    .v675-round-summary{padding:9px 11px;margin:10px 0;border:1px solid #b6dff5;border-radius:10px;background:#f2faff;font-size:12px;color:#28465c}
    .v675-round-summary-head{font-weight:700;margin-bottom:5px;color:#126a9c}
    .v675-round-line{display:grid;grid-template-columns:minmax(125px,.46fr) minmax(0,1fr);gap:8px;padding:4px 0;border-top:1px solid #e1eef7;overflow-wrap:anywhere}
    .v675-round-line strong{font-weight:700}.v675-round-line span{min-width:0}
    @media(max-width:620px){.v675-round-line{grid-template-columns:1fr;gap:2px}}
  `;
  document.head.appendChild(style);
  window.cnmiPerf.bootLog("app-patches-v682.js",'[V675_ACTIVITY_ROUND_SAVE_FM_HALFDAY] loaded');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v675-activity-round-save-fm-days.js failed",__cnmiPatchError); }
/* ===== END patch-v675-activity-round-save-fm-days.js ===== */

/* ===== BEGIN patch-v678-dashboard-rounds-physician-speed.js ===== */
try {
/* CNMI Staff Planner v678 — Dashboard round details + daytime physician contact.
 * Display-only. No activity writes, roster formulas, or database migration.
 * Must run AFTER the other dashboard decorators (v675 etc).
 * No MutationObservers or repeating timers.
 */
(() => {
  'use strict';
  if (window.__CNMI_V678_DASHBOARD_DETAILS__) return;
  window.__CNMI_V678_DASHBOARD_DETAILS__ = true;
  const str = value => String(value == null ? '' : value);
  const esc = value => str(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const stateNow = () => {try {return window.state || (typeof state !== 'undefined' ? state : {}) || {};} catch (_) {return window.state || {};}};
  const normDate = value => /^\d{4}-\d{2}-\d{2}$/.test(str(value).slice(0,10)) ? str(value).slice(0,10) : '';
  function dashboardDate() {
    try {
      return normDate(window.cnmiDashboardDateV443?.selectedDate?.())
        || normDate(new URLSearchParams(str(location.hash).split('?')[1] || '').get('date'))
        || normDate(stateNow().dashboardDateV443)
        || normDate(typeof todayStr === 'function' ? todayStr() : '');
    } catch (_) {return normDate(stateNow().dashboardDateV443);}
  }
  function nameFor(id) {
    const row = (stateNow().staff || []).find(p => str(p?.id) === str(id));
    return str(row?.nickname || row?.full_name || row?.email || id);
  }
  // The V671 parser is authoritative; no attempt is made to manufacture rounds
  // from free-text notes or a combined participant list.
  function roundsFor(row) {
    if (!row || !str(row.note).includes('[[CNMI-ACTIVITY-ROUNDS-V654:')) return null;
    try {
      const rounds = window.cnmiActivitySessionsV654?.parse?.(row);
      return Array.isArray(rounds) ? rounds : null;
    } catch (_) {return null;}
  }
  function roundSummary(rounds) {
    if (!rounds?.length) return '';
    const uniquePeople = new Set(rounds.flatMap(r => r.staff_ids || []).map(str));
    return `<section class="v678-activity-rounds" aria-label="รายชื่อผู้เข้าอบรมแยกตามรอบ">
      <div class="v678-round-head">แบ่ง ${rounds.length} รอบ · ผู้เข้าร่วม ${uniquePeople.size} คน</div>
      ${rounds.map((r,i) => {
        const people = (r.staff_ids || []).map(nameFor);
        return `<div class="v678-round-row"><div class="v678-round-when"><strong>รอบที่ ${i+1}</strong><span>${esc(r.date||'')} · ${esc(r.start||'-')}–${esc(r.end||'-')} น.</span></div><div class="v678-round-people">${people.length?people.map(n=>`<span class="v678-person">${esc(n)}</span>`).join(''):'<span>ไม่ได้ระบุผู้เข้าร่วม</span>'}</div></div>`;
      }).join('')}
    </section>`;
  }
  function decorateRounds(root,selector,idAttribute,byId) {
    let changed = 0;
    root.querySelectorAll(selector).forEach(card => {
      const id = card.getAttribute(idAttribute);
      const row = byId.get(str(id));
      const rounds = roundsFor(row);
      if (!rounds?.length) {
        // Older records may contain manually typed 'รอบที่ 1 / รอบที่ 2'
        // without structured metadata. Show the complete note, but DO NOT
        // invent session allocations or alter manpower calculations.
        if (/รอบที่\s*\d+/i.test(str(row?.note)) && !str(row?.note).includes('[[CNMI-ACTIVITY-ROUNDS-V654:')) {
          const note = card.querySelector('.v518-note-wrap .v518-note-clamp');
          if (note) {
            note.classList.remove('v518-note-clamp');
            note.classList.add('v678-expanded-legacy-note');
            card.querySelector('.v518-note-more')?.remove();
            changed++;
          }
        }
        return;
      }
      const existing = card.querySelector('.v675-round-summary,.v678-activity-rounds');
      if (existing) existing.remove();
      const doc = document.createElement('template');
      doc.innerHTML = roundSummary(rounds);
      const fragment = doc.content;
      const anchor = card.querySelector('.v518-activity-meta,.actions');
      if (anchor) anchor.before(fragment); else card.append(fragment);
      // A union of participants is not their assigned attendance time.
      const aggregate = card.querySelector('.v397-detail-line');
      if (aggregate && /ผู้เข้าร่วม/.test(str(aggregate.textContent))) {
        aggregate.textContent = 'ผู้เข้าร่วม: แสดงรายชื่อแยกตามรอบด้านล่าง';
        aggregate.classList.add('v678-union-caption');
      }
      changed++;
    });
    return changed;
  }
  function slotsFor(date) {
    try {
      const m = window.cnmiPhysicianConsultV452?.baseForDate?.(date);
      if (!m) return [];
      if (!m.weekday) return [{id:m.combined,site:'Donor & BB',time:'24 ชม.'}];
      return [
        {id:m.donor,site:'Donor',time:'08:00–16:00'},
        {id:m.bb,site:'Blood Bank',time:'08:00–16:00'},
        {id:m.combined,site:'Donor & BB',time:'16:00–08:00'}
      ];
    } catch (_) {return [];}
  }
  function siteForRow(row, mobile) {
    const source = mobile ? row.querySelector('.v456-mobile-consult-site') : row.querySelector('td:nth-child(2)');
    return str(source?.textContent).toLowerCase().trim();
  }
  function timeForRow(row, mobile) {
    return str((mobile ? row.querySelector('.v456-mobile-consult-time') : row.querySelector('td:first-child'))?.textContent);
  }
  function resolveSlot(row,slots,mobile,index,length) {
    if (slots.length === 1) return slots[0];
    const site = siteForRow(row,mobile),time=timeForRow(row,mobile);
    if (/donor\s*(?:&|and|\+)\s*(?:bb|blood\s*bank)/i.test(site) || /16:?00\s*[–-]\s*08:?00|24\s*ชม/.test(time)) return slots.find(s=>s.site==='Donor & BB');
    if (/blood\s*bank|คลังเลือด/.test(site)) return slots.find(s=>s.site==='Blood Bank');
    if (/\bdonor\b|ห้องบริจาค/.test(site)) return slots.find(s=>s.site==='Donor');
    return length === slots.length ? slots[index] : null;
  }
  function makeCallable(root,date) {
    const card = root.querySelector('[data-v452-physician-card]');
    if (!card) return 0;
    const slots = slotsFor(date);
    if (!slots.length) return 0;
    let count = 0;
    for (const [selector,mobile] of [['.v452-dashboard-table tbody tr',false],['.v456-mobile-consult-row',true]]) {
      const rows = [...card.querySelectorAll(selector)];
      rows.forEach((row,i) => {
        const slot = resolveSlot(row,slots,mobile,i,rows.length);
        if (!slot?.id) return;
        const holder = mobile ? row.querySelector('.v456-mobile-consult-doctor') : row.querySelector('td:nth-child(3)');
        if (!holder || holder.querySelector('[data-v455-doctor-id],[data-v601-oncall-contact]')) return;
        const old = holder.querySelector('.v512-consult-activity,.v510-consult-leave,.v452-doctor-pill');
        if (!old || old.matches('button,a') || /ยังไม่กำหนด/.test(str(old.textContent))) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `${old.className} v455-doctor-contact-btn v678-doctor-call${mobile?' v456-mobile-doctor-button':''}`;
        button.setAttribute('data-v455-doctor-id',str(slot.id));
        button.setAttribute('data-v455-site',slot.site);
        button.setAttribute('data-v455-time',slot.time);
        button.setAttribute('aria-label',`${str(old.textContent).trim()} ดูเบอร์โทรและโทรหาแพทย์`);
        button.title = 'แตะเพื่อดูเบอร์โทรแพทย์';
        const label = document.createElement('span');label.textContent = str(old.textContent).trim();
        const hint = document.createElement('span');hint.className='v678-call-hint';hint.textContent='☎ โทร';hint.setAttribute('aria-hidden','true');
        button.append(label,hint);
        old.replaceWith(button);count++;
      });
    }
    return count;
  }
  const prev = window.renderDashboard || (typeof renderDashboard === 'function' ? renderDashboard : null);
  if (typeof prev === 'function') {
    const wrapped = function renderDashboardV678() {
      const html = prev.apply(this,arguments);
      if (typeof html !== 'string') return html;
      if (!html.includes('v518-dashboard-activity') && !html.includes('data-v452-physician-card')) return html;
      try {
        const s = stateNow();
        const rows = s.activities || [];
        const hasRounds = Array.isArray(rows) && rows.some(a=>roundsFor(a)?.length || /รอบที่\s*\d+/i.test(str(a?.note)));
        const tpl = document.createElement('template');tpl.innerHTML = html;
        let updated = 0;
        if (hasRounds) {
          const m = new Map([...(s.activityListRowsV398 || []),...rows].filter(r=>r?.id!=null).map(r=>[str(r.id),r]));
          updated += decorateRounds(tpl.content,'.v518-dashboard-activity','data-v518-activity-id',m);
        }
        updated += makeCallable(tpl.content,dashboardDate());
        return updated ? tpl.innerHTML : html;
      } catch (err) { console.warn('[v678] Dashboard decoration skipped',err);return html; }
    };
    try {window.renderDashboard = renderDashboard = wrapped;} catch (_) {window.renderDashboard = wrapped;}
  }
  const activityPrev = window.renderActivitiesPage || (typeof renderActivitiesPage === 'function' ? renderActivitiesPage : null);
  if (typeof activityPrev === 'function') {
    const wrapped = function renderActivitiesPageV678() {
      const html = activityPrev.apply(this,arguments);
      if (typeof html !== 'string' || !html.includes('activity-row-card')) return html;
      const rows = [...(stateNow().activityListRowsV398||[]),...(stateNow().activities||[])];
      if (!rows.some(r=>roundsFor(r)?.length)) return html;
      try {
        const tpl=document.createElement('template');tpl.innerHTML=html;
        const m=new Map(rows.filter(r=>r?.id!=null).map(r=>[str(r.id),r]));
        return decorateRounds(tpl.content,'.activity-row-card','data-v487-activity-id',m)?tpl.innerHTML:html;
      } catch (err) {console.warn('[v678] Activity rounds decoration skipped',err);return html;}
    };
    try {window.renderActivitiesPage = renderActivitiesPage = wrapped;} catch (_) {window.renderActivitiesPage = wrapped;}
  }
  const css = document.createElement('style');css.id='v678-dashboard-details-css';
  css.textContent = `
    .v678-activity-rounds{margin:10px 0 8px;padding:9px 11px;border:1px solid #b9dcec;border-radius:11px;background:#f5fbff;color:#25465d;font-size:12px}
    .v678-round-head{font-weight:800;margin-bottom:7px;color:#156897}
    .v678-round-row{display:grid;grid-template-columns:minmax(130px,215px) minmax(0,1fr);gap:8px;padding:8px 0;border-top:1px solid #dcecf5}
    .v678-round-when{display:grid;align-content:start;gap:2px}.v678-round-when span{font-size:11px;color:#59788e}
    .v678-round-people{display:flex;flex-wrap:wrap;gap:5px;align-items:start}.v678-person{border:1px solid #c8e3ef;border-radius:8px;background:#fff;padding:3px 7px;font-weight:650;overflow-wrap:anywhere}
    .v678-union-caption{color:#58788f!important;font-size:12px!important}
    .v678-expanded-legacy-note{white-space:pre-wrap!important;display:block!important;overflow:visible!important;-webkit-line-clamp:unset!important}
    .v678-doctor-call{appearance:none!important;cursor:pointer!important;display:inline-flex!important;gap:6px;align-items:center;flex-wrap:wrap;font-family:inherit;text-align:left;max-width:100%;min-height:34px}
    .v678-call-hint{font-weight:800;border-radius:999px;border:1px solid currentColor;padding:2px 6px;white-space:nowrap;font-size:10px}
    .v678-doctor-call:focus-visible{outline:2px solid #1672ad;outline-offset:2px}
    /* Avoid giant empty statistic cards stretched to the manpower card's height. */
    .v401-dashboard-stats{align-items:start!important}
    @media(max-width:620px){.v678-round-row{grid-template-columns:1fr;gap:5px}.v678-activity-rounds{padding:8px}}
  `;
  document.head.appendChild(css);
  window.cnmiV678 = {roundsFor, roundSummary, makeCallable, dashboardDate};
  window.cnmiPerf.bootLog("app-patches-v682.js",'[CNMI v678] dashboard rounds, physician calls and compact stats loaded');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v678-dashboard-rounds-physician-speed.js failed",__cnmiPatchError); }
/* ===== END patch-v678-dashboard-rounds-physician-speed.js ===== */



/* ===== BEGIN patch-v682-physician-v562-busy-single-contact.js ===== */
try {
/* CNMI Staff Planner v682 — Fix v562 realtime busy badge (name + training status).
 * Replaces v681 control rather than loading another competing layer.
 * UI-only: normal, training/leave, on-call, weekday/holiday and mobile are all
 * ONE tappable physician/status pill (with phone icon), never name + phone button.
 * Reuses the existing V455 phone popup. No roster, availability, phone or SQL writes.
 * The visible badge MUST agree with the assigned profile; otherwise no action.
 * Runs after the older dashboard decorators and when the physician card changes.
 */
(() => {
  'use strict';
  if (window.__CNMI_V682_PHYSICIAN_SINGLE_CONTACT__) return;
  window.__CNMI_V682_PHYSICIAN_SINGLE_CONTACT__ = true;
  const VERSION = 'V682_PHYSICIAN_SINGLE_CONTACT';
  const text = v => String(v == null ? '' : v).trim();
  const normDate = v => /^\d{4}-\d{2}-\d{2}$/.test(text(v).slice(0,10)) ? text(v).slice(0,10) : '';
  function stateNow() { try { return window.state || (typeof state !== 'undefined' ? state : {}) || {}; } catch (_) { return window.state || {}; } }
  function selectedDate() {
    try {
      // Hash is authoritative when the user clicks another day on Dashboard.
      const hashDay = normDate(new URLSearchParams(text(location.hash).split('?')[1] || '').get('date'));
      return hashDay || normDate(window.cnmiDashboardDateV443?.selectedDate?.())
        || normDate(stateNow().dashboardDateV443)
        || normDate(typeof todayStr === 'function' ? todayStr() : '');
    } catch (_) { return normDate(stateNow().dashboardDateV443); }
  }
  function assignedSlots() {
    const date = selectedDate();
    const model = date && window.cnmiPhysicianConsultV452?.baseForDate?.(date);
    if (!model) return [];
    const combined = {id:model.combined,site:'Donor & BB',time:model.weekday?'16:00–08:00':'24 ชม.'};
    return model.weekday ? [
      {id:model.donor,site:'Donor',time:'08:00–16:00'},
      {id:model.bb,site:'Blood Bank',time:'08:00–16:00'}, combined
    ] : [combined];
  }
  function staffById(id) {
    return (stateNow().staff || []).find(p => text(p?.id) === text(id)) || null;
  }
  function normalizedName(s) {
    return text(s).replace(/(?:นายแพทย์|แพทย์หญิง|นางสาว|คุณ|นาย|นาง|หมอ|พญ\.?|นพ\.?|ดร\.?)/gi,'')
      .replace(/[\s.·•()\[\]—–-]/g,'').toLowerCase();
  }
  function visibleLabel(el) {
    const copied = el.cloneNode(true);
    copied.querySelectorAll('.v659-consult-call-hint,.v661-consult-call-hint,.v678-call-hint,.v681-phone-hint,.v682-phone-hint,[data-v679-physician-call],[data-v680-physician-call]').forEach(x=>x.remove());
    return text(copied.textContent).replace(/(?:\s*[☎📞]\s*โทร\s*)+$/g,'').trim();
  }
  function matchesPhysician(label,p) {
    if (!p) return false;
    const visible = normalizedName(text(label).split('·')[0]);
    if (!visible || visible.length < 2) return false;
    const names = [p.nickname,p.full_name,p.name,p.email].map(normalizedName).filter(x=>x.length >= 2);
    return names.some(n=>visible === n || (visible.length >= 3 && n.endsWith(visible)));
  }
  function resolveSlot(row,slots,mobile) {
    const site = text((mobile?row.querySelector('.v456-mobile-consult-site'):row.querySelector('td:nth-child(2)'))?.textContent).toLowerCase();
    const time = text((mobile?row.querySelector('.v456-mobile-consult-time'):row.querySelector('td:first-child'))?.textContent);
    if (slots.length === 1) return /donor\s*(?:&|and|\+)\s*(?:bb|blood\s*bank)|คลังเลือด|ตลอดวัน|24\s*ชม/i.test(site+' '+time) ? slots[0] : null;
    if (/16:?00\s*[–-]\s*08:?00|24\s*ชม|ตลอดวัน/i.test(time) && /donor\s*(?:&|and|\+)\s*(?:bb|blood\s*bank)/i.test(site)) return slots[2];
    if (/08:?00\s*[–-]\s*16:?00/i.test(time)) {
      if (/^donor$|ห้องบริจาค/i.test(site)) return slots[0];
      if (/blood\s*bank|คลังเลือด/i.test(site)) return slots[1];
    }
    return null; // Never infer physician from unknown row or index.
  }
  const obsoleteButtons = '[data-v679-physician-call],[data-v680-physician-call]';
  const doctorBadges = '.v562-physician-busy,.v512-consult-activity,.v510-consult-leave,.v452-doctor-pill,[data-v455-doctor-id],[data-v601-oncall-contact],.v456-mobile-not-set';
  function displayedDoctorName(el) {
    // v562 replaces Consult pills with a two-line busy badge, not v512.
    // Read the actual physician name from its <b>; activity descriptions
    // inside <small> must never be treated as part of the person's name.
    if (el.classList.contains('v562-physician-busy')) return text(el.querySelector('b')?.textContent);
    return visibleLabel(el).split('·')[0].trim();
  }
  function normalizeRow(row,slots,mobile) {
    const holder = mobile ? row.querySelector('.v456-mobile-consult-doctor') : row.querySelector('td:nth-child(3)');
    if (!holder) return 0;
    let changed = 0;
    // Remove previous v679/680 extra buttons. The physician pill itself is the button.
    holder.querySelectorAll(obsoleteButtons).forEach(el=>{el.remove();changed++;});
    const slot = resolveSlot(row,slots,mobile);
    if (!slot?.id) return changed;
    const person = staffById(slot.id);
    if (!person) return changed;
    const badges = [...holder.querySelectorAll(doctorBadges)].filter(el=>!el.closest(obsoleteButtons));
    const existing = badges.find(el=>!el.classList.contains('v452-not-set') || el.classList.contains('v456-mobile-not-set'));
    if (!existing) return changed;
    const label = visibleLabel(existing);
    if (/ยังไม่กำหนด/.test(label) || !matchesPhysician(displayedDoctorName(existing),person)) return changed;
    const id = text(slot.id);
    if (existing.matches('button[data-v682-contact-ready="1"]')
        && existing.getAttribute('data-v455-doctor-id') === id
        && existing.getAttribute('data-v455-site') === slot.site
        && existing.getAttribute('data-v455-time') === slot.time) return changed;

    // Use only one button for the displayed physician. Preserve leave/training
    // badge appearance and displayed text but remove extra nested 'โทร' controls.
    const button = document.createElement('button');
    button.type = 'button';
    const statusClass = existing.classList.contains('v562-physician-busy') ? 'v562-physician-busy'
      : existing.classList.contains('v512-consult-activity') ? 'v512-consult-activity'
      : existing.classList.contains('v510-consult-leave') ? 'v510-consult-leave' : 'v452-doctor-pill';
    button.className = `${statusClass} v455-doctor-contact-btn v682-single-contact${mobile?' v456-mobile-doctor-button':''}`;
    button.setAttribute('data-v682-contact-ready','1');
    button.setAttribute('data-v455-doctor-id',id);
    button.setAttribute('data-v455-site',slot.site);
    button.setAttribute('data-v455-time',slot.time);
    button.setAttribute('title',`${text(existing.getAttribute('title')) ? text(existing.getAttribute('title'))+' · ' : ''}แตะชื่อเพื่อดูเบอร์โทร`);
    button.setAttribute('aria-label',`${label} ดูเบอร์โทร`);
    if (existing.classList.contains('v562-physician-busy')) {
      // Preserve v562's two-line name and exact training/leave time.
      // In particular, do not flatten the <b>/<small> text to a single label.
      existing.childNodes.forEach(node => button.appendChild(node.cloneNode(true)));
    } else {
      const caption = document.createElement('span');
      caption.className = 'v682-doctor-name';
      caption.textContent = label;
      button.appendChild(caption);
    }
    const glyph = document.createElement('span');
    glyph.className = 'v682-phone-hint';
    glyph.textContent = '☎';
    glyph.setAttribute('aria-hidden','true');
    button.appendChild(glyph);
    existing.replaceWith(button);
    // Never leave another active contact next to the new, unified control.
    holder.querySelectorAll('[data-v455-doctor-id],[data-v601-oncall-contact]').forEach(el=>{
      if (el !== button && !button.contains(el)) {el.remove();changed++;}
    });
    return changed + 1;
  }
  let watchedCard = null, cardObserver = null, pending = false;
  function decorate() {
    // The older sidebar scripts keep displaying v568; show the deployed bundle
    // version so a user can confirm that the new fix actually reached the browser.
    document.querySelectorAll('.v520-version-chip,.v542-version-chip').forEach(chip=>{
      if (chip.textContent !== 'v682') { chip.textContent !== 'v711' && (chip.textContent='v711'); chip.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (chip.title='Staff Planner v711 · Performance & Modular Runtime'); }
    });
    const card = document.querySelector('#pageContent [data-v452-physician-card]');
    if (watchedCard !== card) {
      cardObserver?.disconnect();
      watchedCard = card;
      if (card && typeof MutationObserver === 'function') {
        cardObserver = window.cnmiPerf.observe("patch-v682-physician-v562-busy-single-contact.js",schedule);
        cardObserver.observe(card,{childList:true,subtree:true,characterData:true});
      }
    }
    if (!card) return 0;
    const slots = assignedSlots();
    if (!slots.length) return 0;
    let changed = 0;
    card.querySelectorAll('.v452-dashboard-table tbody tr').forEach(row=>{ changed += normalizeRow(row,slots,false); });
    card.querySelectorAll('.v456-mobile-consult-row').forEach(row=>{ changed += normalizeRow(row,slots,true); });
    return changed;
  }
  function schedule() {
    if (pending) return;
    pending = true;
    (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : cb=>setTimeout(cb,0))(()=>{
      pending = false;
      try {decorate();} catch (err) {console.warn(`[${VERSION}] decoration skipped`,err);}
    });
  }
  const root = document.getElementById('pageContent');
  if (root && typeof MutationObserver === 'function') {
    window.cnmiPerf.observe("patch-v682-physician-v562-busy-single-contact.js",schedule).observe(root,{childList:true});
  }
  const priorPage = (()=>{ try {return window.renderPage || (typeof renderPage === 'function' ? renderPage : null);} catch (_) {return window.renderPage || null;} })();
  if (typeof priorPage === 'function') {
    const wrapped = function renderPageV682() {const result = priorPage.apply(this,arguments);schedule();return result;};
    try {window.renderPage = renderPage = wrapped;} catch (_) {window.renderPage = wrapped;}
  }
  window.addEventListener('hashchange',schedule);
  document.addEventListener('DOMContentLoaded',schedule,{once:true});
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) schedule();});
  window.addEventListener('pageshow',schedule);
  const css = document.createElement('style');
  css.id = 'cnmi-v682-single-physician-contact-style';
  css.textContent = `
    .v682-single-contact{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;text-align:left;font:inherit;font-weight:850;cursor:pointer;max-width:100%;vertical-align:middle;touch-action:manipulation}
    .v682-single-contact .v682-doctor-name{white-space:normal;overflow-wrap:anywhere}
    .v682-single-contact .v682-phone-hint{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;border-radius:50%;border:1px solid currentColor;font-size:12px;line-height:1}
    .v682-single-contact:hover{filter:brightness(.96)}
    .v682-single-contact:focus-visible{outline:2px solid #1672ad;outline-offset:2px}
    @media(max-width:760px){.v682-single-contact{min-height:42px;padding:8px 11px;font-size:13px}}
    .v562-physician-busy.v682-single-contact{display:inline-grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto;column-gap:7px;row-gap:2px;align-items:center;justify-items:start;white-space:normal}
    .v562-physician-busy.v682-single-contact>b{grid-column:1;grid-row:1}
    .v562-physician-busy.v682-single-contact>small{grid-column:1;grid-row:2}
    .v562-physician-busy.v682-single-contact>.v682-phone-hint{grid-column:2;grid-row:1 / 3;align-self:center}
  `;
  document.head.appendChild(css);
  window.cnmiPhysicianSingleContactV682 = {version:VERSION,selectedDate,assignedSlots,resolveSlot,visibleLabel,matchesPhysician,normalizeRow,decorate,schedule};
  schedule();
})();

} catch (__cnmiPatchError) { console.error("[CNMI v682] patch-v682-physician-v562-busy-single-contact.js failed",__cnmiPatchError); }
/* ===== END patch-v682-physician-v562-busy-single-contact.js ===== */
