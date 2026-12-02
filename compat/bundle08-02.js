/* Original source: patch-v477-dashboard-date-picker-calendar.js */
try {
/* CNMI Staff Planner V477
 * Reliable dashboard date picker.
 * - Fixes the "เลือกวันที่" control on Dashboard when the transparent native
 *   <input type=date> does not open in some Chrome/PWA/device combinations.
 * - Uses a small in-app calendar, while keeping V443 previous/next/today logic.
 * - Display/navigation only. No SQL/schema/write changes.
 */
(function(){
  'use strict';
  const VERSION='V477_DASHBOARD_DATE_PICKER_CALENDAR';
  if(window.__CNMI_V477_DASHBOARD_DATE_PICKER_CALENDAR__)return;
  window.__CNMI_V477_DASHBOARD_DATE_PICKER_CALENDAR__=true;

  const pad=n=>String(n).padStart(2,'0');
  const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function api(){return window.cnmiDashboardDateV443||null;}
  function validDate(v){
    const s=String(v||'').slice(0,10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return '';
    const [y,m,d]=s.split('-').map(Number),dt=new Date(y,m-1,d);
    return dt.getFullYear()===y&&dt.getMonth()===m-1&&dt.getDate()===d?s:'';
  }
  function dateParts(s){const [y,m,d]=String(s).split('-').map(Number);return {y,m,d};}
  function ymd(y,m,d){return `${y}-${pad(m)}-${pad(d)}`;}
  function today(){
    try{return validDate(api()?.actualToday?.())||'';}catch(_){return '';}
  }
  function selected(){
    try{return validDate(api()?.selectedDate?.())||today();}catch(_){return today();}
  }
  function range(){
    try{
      const r=api()?.range?.()||{};
      return {min:validDate(r.min)||'1900-01-01',max:validDate(r.max)||'2999-12-31'};
    }catch(_){return {min:'1900-01-01',max:'2999-12-31'};}
  }
  function monthLabel(y,m){
    try{return new Date(y,m-1,1).toLocaleDateString('th-TH',{month:'long',year:'numeric'});}catch(_){return `${m}/${y}`;}
  }
  function inRange(s){const r=range();return s>=r.min&&s<=r.max;}
  function monthHasSelectable(y,m){
    const first=ymd(y,m,1),last=ymd(y,m,new Date(y,m,0).getDate()),r=range();
    return last>=r.min&&first<=r.max;
  }
  function shiftMonth(y,m,delta){
    const dt=new Date(y,m-1+delta,1);
    return {y:dt.getFullYear(),m:dt.getMonth()+1};
  }

  let overlay=null;
  let view=null;
  function close(){
    if(overlay){overlay.remove();overlay=null;view=null;}
  }
  function dayButton(date,day,isSelected,isToday){
    const disabled=!inRange(date);
    const cls=['v477-day'];
    if(isSelected)cls.push('is-selected');
    if(isToday)cls.push('is-today');
    return `<button type="button" class="${cls.join(' ')}" data-v477-day="${esc(date)}" ${disabled?'disabled':''}>${day}</button>`;
  }
  function renderCalendar(){
    if(!overlay||!view)return;
    const {y,m}=view,sel=selected(),now=today(),firstDow=new Date(y,m-1,1).getDay(),days=new Date(y,m,0).getDate();
    const prev=shiftMonth(y,m,-1),next=shiftMonth(y,m,1);
    let cells='';
    for(let i=0;i<firstDow;i++)cells+='<span class="v477-day-spacer"></span>';
    for(let d=1;d<=days;d++){
      const date=ymd(y,m,d);
      cells+=dayButton(date,d,date===sel,date===now);
    }
    const body=overlay.querySelector('[data-v477-calendar-body]');
    if(!body)return;
    body.innerHTML=`
      <div class="v477-calendar-head">
        <button type="button" class="v477-month-step" data-v477-prev-month ${monthHasSelectable(prev.y,prev.m)?'':'disabled'} aria-label="เดือนก่อนหน้า">‹</button>
        <strong>${esc(monthLabel(y,m))}</strong>
        <button type="button" class="v477-month-step" data-v477-next-month ${monthHasSelectable(next.y,next.m)?'':'disabled'} aria-label="เดือนถัดไป">›</button>
      </div>
      <div class="v477-weekdays"><span>อา</span><span>จ</span><span>อ</span><span>พ</span><span>พฤ</span><span>ศ</span><span>ส</span></div>
      <div class="v477-days">${cells}</div>
      <div class="v477-calendar-actions">
        <button type="button" class="v477-action" data-v477-close>ยกเลิก</button>
        <button type="button" class="v477-action primary" data-v477-today ${inRange(now)?'':'disabled'}>วันนี้</button>
      </div>`;
  }
  function open(){
    close();
    const sel=selected();
    if(!sel)return;
    const p=dateParts(sel);view={y:p.y,m:p.m};
    overlay=document.createElement('div');
    overlay.className='v477-date-overlay';
    overlay.setAttribute('data-v477-date-overlay','');
    overlay.innerHTML=`<div class="v477-date-dialog" role="dialog" aria-modal="true" aria-label="เลือกวันที่สำหรับภาพรวม"><div data-v477-calendar-body></div></div>`;
    document.body.appendChild(overlay);
    renderCalendar();
    try{overlay.querySelector('.v477-date-dialog')?.focus?.();}catch(_){ }
  }
  function choose(date){
    const d=validDate(date);if(!d||!inRange(d))return;
    close();
    try{api()?.setSelectedDate?.(d);}catch(err){console.warn('[V477] set selected date',err);}
  }

  document.addEventListener('click',function(e){
    const picker=e.target?.closest?.('.v443-date-picker');
    if(picker){
      e.preventDefault();
      e.stopPropagation();
      open();
      return;
    }
    if(!overlay)return;
    const day=e.target?.closest?.('[data-v477-day]');
    if(day){e.preventDefault();choose(day.getAttribute('data-v477-day'));return;}
    const prev=e.target?.closest?.('[data-v477-prev-month]');
    if(prev&&!prev.disabled){e.preventDefault();view=shiftMonth(view.y,view.m,-1);renderCalendar();return;}
    const next=e.target?.closest?.('[data-v477-next-month]');
    if(next&&!next.disabled){e.preventDefault();view=shiftMonth(view.y,view.m,1);renderCalendar();return;}
    const now=e.target?.closest?.('[data-v477-today]');
    if(now&&!now.disabled){e.preventDefault();choose(today());return;}
    if(e.target?.closest?.('[data-v477-close]')){e.preventDefault();close();return;}
    if(e.target===overlay){e.preventDefault();close();}
  },true);

  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay)close();},true);

  const style=document.createElement('style');
  style.id='cnmi-v477-dashboard-date-picker-calendar';
  style.textContent=`
    .v443-date-picker input[data-v443-date-input]{pointer-events:none!important}
    .v477-date-overlay{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(25,47,66,.42);backdrop-filter:blur(2px)}
    .v477-date-dialog{width:min(390px,calc(100vw - 28px));background:#fff;border:1px solid #dbe7f0;border-radius:20px;box-shadow:0 22px 70px rgba(15,45,70,.25);padding:16px;color:#263d53}
    .v477-calendar-head{display:grid;grid-template-columns:42px 1fr 42px;align-items:center;gap:8px;margin-bottom:12px}.v477-calendar-head strong{text-align:center;font-size:18px;font-weight:900}
    .v477-month-step{height:40px;border:1px solid #d8e6ef;border-radius:12px;background:#f7fbfe;color:#276f9d;font:inherit;font-size:25px;font-weight:900;cursor:pointer}.v477-month-step:disabled{opacity:.32;cursor:default}
    .v477-weekdays,.v477-days{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.v477-weekdays{margin-bottom:6px;color:#7a8ea0;font-size:11px;font-weight:850;text-align:center}.v477-weekdays span{padding:4px 0}
    .v477-day,.v477-day-spacer{aspect-ratio:1/1;min-height:36px}.v477-day{border:1px solid #e1eaf1;border-radius:11px;background:#fff;color:#2b4054;font:inherit;font-size:13px;font-weight:800;cursor:pointer}.v477-day:hover{background:#eef8fe;border-color:#b7d9ed}.v477-day:disabled{opacity:.28;cursor:default;background:#f6f8fa}.v477-day.is-today{box-shadow:inset 0 0 0 2px #b8ddf2}.v477-day.is-selected{background:#2788c4;color:#fff;border-color:#2788c4;box-shadow:none}
    .v477-calendar-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #edf2f6}.v477-action{height:38px;padding:0 16px;border:1px solid #d8e6ef;border-radius:11px;background:#fff;color:#47667f;font:inherit;font-size:12px;font-weight:850;cursor:pointer}.v477-action.primary{background:#e9f6fd;border-color:#bee0f2;color:#1676ac}.v477-action:disabled{opacity:.35;cursor:default}
    @media(max-width:520px){.v477-date-overlay{align-items:flex-end;padding:0}.v477-date-dialog{width:100%;max-width:none;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));}.v477-day,.v477-day-spacer{min-height:42px}.v477-calendar-head strong{font-size:19px}}
  `;
  document.head.appendChild(style);
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v477-dashboard-date-picker-calendar.js", error); }
;

/* Original source: patch-v478-donor-helper-external-guard-ot.js */
try {
/* CNMI Staff Planner V478
   - External helper page is for non-CNMI staff only (DB guard is in SQL_V478...)
   - Admin can mark each external helper as self-claim or CNMI-claim OT.
   - CNMI claim supports manual rate, hours, claim month independent from work date,
     and bulk retrospective claims across multiple work months.
*/
(function(){
  'use strict';
  const VERSION='V478_DONOR_HELPER_EXTERNAL_GUARD_OT';
  const PAGE='donorHelpers';
  if(window.__CNMI_V478_DONOR_HELPER_EXTERNAL_GUARD_OT__)return;
  window.__CNMI_V478_DONOR_HELPER_EXTERNAL_GUARD_OT__=true;

  let otRows=[];
  let otLoaded=false;
  let otLoading=false;
  let selectedIds=new Set();
  let filterMode='all';
  let filterSearch='';
  let filterClaimMonth=currentMonth();

  function S(){try{return state;}catch(_){return window.state||{};}}
  function DB(){try{return sb;}catch(_){return window.sb||null;}}
  function admin(){try{return typeof isAdmin==='function'&&isAdmin();}catch(_){return false;}}
  function esc(v){try{return escapeHtml(v==null?'':String(v));}catch(_){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function toast(msg,tone){try{return showToast(msg,tone?{tone}:undefined);}catch(_){window.alert(msg);}}
  function currentMonth(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;}
  function isoMonth(v){const s=String(v||'').slice(0,7);return /^\d{4}-\d{2}$/.test(s)?s:'';}
  function fmtMonth(v){const s=isoMonth(v);if(!s)return'-';const [y,m]=s.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('th-TH',{month:'short',year:'numeric'});}
  function fmtDate(v){const s=String(v||'').slice(0,10);if(!s)return'-';try{if(typeof formatThaiDate==='function')return formatThaiDate(s);}catch(_){}const d=new Date(`${s}T12:00:00`);return Number.isNaN(d.getTime())?s:d.toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'});}
  function slotLabel(r){return String(r?.slot_type)==='clerk'?'Clerk':`คนเจาะ ${Number(r?.slot_no||1)}`;}
  function money(v){const n=Number(v||0);return Number.isFinite(n)?n.toLocaleString('th-TH',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}):'0';}
  function statusText(v){return ({pending:'รอเบิก',submitted:'ส่งเบิกแล้ว',paid:'จ่ายแล้ว'})[String(v||'')]||'-';}
  function modeText(v){return ({cnmi:'หน่วยเบิกให้',self:'เบิกเอง'})[String(v||'')]||'ยังไม่กำหนด';}
  function modeClass(v){return v==='cnmi'?'blue':v==='self'?'green':'black';}
  function cssEsc(v){try{return CSS.escape(String(v||''));}catch(_){return String(v||'').replace(/[^a-zA-Z0-9_-]/g,'\\$&');}}
  function eligible(r){return !['cancelled','no_show'].includes(String(r?.status||''));}
  function claimMonthOf(r){return isoMonth(r?.ot_claim_month);}

  function ensureStyle(){
    if(document.getElementById('v478HelperOtStyle'))return;
    const st=document.createElement('style');st.id='v478HelperOtStyle';st.textContent=`
      .v478-helper-ot-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 16px}
      .v478-helper-ot-summary h3{margin:0 0 4px}.v478-helper-ot-summary p{margin:0;color:var(--muted,#64748b)}
      .v478-helper-ot-badges{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
      .v478-ot-modal{max-width:1100px}.v478-ot-toolbar{display:grid;grid-template-columns:1fr 180px 160px auto;gap:10px;align-items:end;margin:12px 0}
      .v478-ot-list{max-height:56vh;overflow:auto;border:1px solid #dbe6ef;border-radius:14px}
      .v478-ot-row{display:grid;grid-template-columns:38px 110px minmax(180px,1.4fr) 110px 145px minmax(180px,1fr);gap:10px;align-items:center;padding:10px 12px;border-bottom:1px solid #e7eef5}
      .v478-ot-row:last-child{border-bottom:0}.v478-ot-row small{display:block;color:#718096;margin-top:2px}.v478-ot-row .v478-amount{text-align:right;font-weight:700}
      .v478-ot-row.disabled{opacity:.55}.v478-ot-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;justify-content:flex-end}
      .v478-ot-config-note{background:#f6f9fc;border:1px solid #dce8f2;border-radius:12px;padding:10px 12px;margin-bottom:10px}
      .v478-ot-inline-btn{margin-left:6px}
      @media(max-width:760px){.v478-ot-toolbar{grid-template-columns:1fr 1fr}.v478-ot-toolbar .wide-mobile{grid-column:1/-1}.v478-ot-row{grid-template-columns:34px 1fr 100px}.v478-ot-row>div:nth-child(4),.v478-ot-row>div:nth-child(6){grid-column:2/-1}.v478-ot-row>div:nth-child(5){grid-column:2}.v478-ot-list{max-height:62vh}}
    `;document.head.appendChild(st);
  }

  function summaryStats(){
    const active=otRows.filter(eligible);
    const unset=active.filter(r=>!r.ot_payment_mode).length;
    const self=active.filter(r=>r.ot_payment_mode==='self').length;
    const cnmiMonth=active.filter(r=>r.ot_payment_mode==='cnmi'&&claimMonthOf(r)===filterClaimMonth);
    const amount=cnmiMonth.reduce((s,r)=>s+Number(r.ot_amount||0),0);
    return {unset,self,cnmiCount:cnmiMonth.length,amount};
  }

  function renderSummary(){
    if(S()?.page!==PAGE||!admin())return;
    ensureStyle();
    const root=document.querySelector('.donor-helper-page-v327');if(!root)return;
    let node=document.getElementById('v478ExternalHelperOtSummary');
    if(!node){node=document.createElement('div');node.id='v478ExternalHelperOtSummary';node.className='card v478-helper-ot-summary';const toolbar=root.querySelector('.donor-helper-toolbar');if(toolbar?.nextSibling)root.insertBefore(node,toolbar.nextSibling);else root.appendChild(node);}
    if(otLoading&&!otLoaded){node.innerHTML='<div><h3>OT คนนอกหน่วย</h3><p>กำลังโหลด…</p></div>';return;}
    const x=summaryStats();
    node.innerHTML=`<div><h3>OT คนนอกหน่วย</h3><p>กำหนดเฉพาะรายที่หน่วยต้องเบิกให้ • เบิกย้อนหลังได้โดยเลือกเดือนเบิกแยกจากวันที่ทำงาน</p></div><div class="v478-helper-ot-badges"><span class="badge black">ยังไม่กำหนด ${x.unset}</span><span class="badge green">เบิกเอง ${x.self}</span><span class="badge blue">${esc(fmtMonth(filterClaimMonth))} ${x.cnmiCount} รายการ • ${esc(money(x.amount))} บ.</span><button class="primary-btn" type="button" data-v478-open-ot>จัดการ OT</button></div>`;
    decorateCurrentCards();
  }

  async function loadOt(force=false){
    if(!admin()||S()?.page!==PAGE)return;
    if(otLoading)return;
    if(otLoaded&&!force){renderSummary();return;}
    const db=DB();if(!db?.rpc)return;
    otLoading=true;renderSummary();
    try{
      const res=await db.rpc('get_donor_helper_external_ot_admin_v478',{p_from:null,p_to:null});
      if(res?.error)throw res.error;
      const data=typeof res.data==='string'?JSON.parse(res.data):res.data;
      otRows=Array.isArray(data?.rows)?data.rows:[];otLoaded=true;
    }catch(e){console.warn(`[${VERSION}] load`,e);toast(/does not exist|schema cache/i.test(String(e?.message||e))?'กรุณา Run SQL_V478_DONOR_HELPER_EXTERNAL_GUARD_OT.sql ก่อน':'โหลด OT คนนอกหน่วยไม่สำเร็จ','error');}
    finally{otLoading=false;renderSummary();}
  }

  function visibleRows(){
    const q=filterSearch.trim().toLocaleLowerCase('th-TH');
    return otRows.filter(r=>{
      if(!eligible(r))return false;
      if(filterMode==='unset'&&r.ot_payment_mode)return false;
      if(filterMode==='cnmi'&&r.ot_payment_mode!=='cnmi')return false;
      if(filterMode==='self'&&r.ot_payment_mode!=='self')return false;
      if(filterMode==='claimmonth'&&!(r.ot_payment_mode==='cnmi'&&claimMonthOf(r)===filterClaimMonth))return false;
      if(q&&!`${r.helper_name||''} ${r.unit_name||''} ${r.phone||''}`.toLocaleLowerCase('th-TH').includes(q))return false;
      return true;
    });
  }

  function rowHtml(r){
    const mode=String(r.ot_payment_mode||'');const cnmi=mode==='cnmi';
    return `<div class="v478-ot-row${eligible(r)?'':' disabled'}" data-v478-row="${esc(r.id)}"><div><input type="checkbox" data-v478-check="${esc(r.id)}" ${selectedIds.has(String(r.id))?'checked':''} ${eligible(r)?'':'disabled'}></div><div><b>${esc(fmtDate(r.work_date))}</b><small>${esc(slotLabel(r))}</small></div><div><b>${esc(r.helper_name||'-')}</b><small>${esc(r.unit_name||'-')}${r.phone?` • ${esc(r.phone)}`:''}</small></div><div><span class="badge ${modeClass(mode)}">${esc(modeText(mode))}</span></div><div>${cnmi?`<b>${esc(money(r.ot_rate))} บ./ชม.</b><small>${esc(money(r.ot_hours))} ชม. • ${esc(fmtMonth(r.ot_claim_month))} • ${esc(statusText(r.ot_claim_status))}</small>`:'<span class="muted">—</span>'}</div><div class="v478-amount">${cnmi?`${esc(money(r.ot_amount))} บ.`:'—'}<small>${r.ot_note?esc(r.ot_note):''}</small></div></div>`;
  }

  function modalHtml(){
    const rows=visibleRows();
    return `<div class="v478-ot-modal"><h2>จัดการ OT คนนอกหน่วย</h2><div class="v478-ot-config-note">วันทำงานยังคงเป็นวันที่มาช่วยจริง ส่วน <b>เดือนเบิก</b> เลือกแยกได้ จึงรวมงานย้อนหลังหลายเดือนไปเบิกในเดือนเดียวกันได้</div><div class="v478-ot-toolbar"><label class="wide-mobile">ค้นหาชื่อ/หน่วยงาน<input data-v478-search value="${esc(filterSearch)}" placeholder="พิมพ์ชื่อหรือหน่วยงาน"></label><label>แสดง<select data-v478-mode><option value="all"${filterMode==='all'?' selected':''}>ทั้งหมด</option><option value="unset"${filterMode==='unset'?' selected':''}>ยังไม่กำหนด</option><option value="cnmi"${filterMode==='cnmi'?' selected':''}>หน่วยเบิกให้</option><option value="self"${filterMode==='self'?' selected':''}>เบิกเอง</option><option value="claimmonth"${filterMode==='claimmonth'?' selected':''}>เดือนเบิกที่เลือก</option></select></label><label>เดือนเบิก<input type="month" data-v478-claim-filter value="${esc(filterClaimMonth)}"></label><button class="ghost-btn" type="button" data-v478-refresh-ot>รีเฟรช</button></div><div class="v478-ot-list">${rows.length?rows.map(rowHtml).join(''):'<div style="padding:24px;text-align:center;color:#718096">ไม่พบรายการตามตัวกรอง</div>'}</div><div class="v478-ot-actions"><button class="ghost-btn" type="button" data-v478-select-visible>เลือกทั้งหมดที่เห็น</button><button class="primary-btn" type="button" data-v478-configure ${selectedIds.size?'':'disabled'}>กำหนด OT ที่เลือก (${selectedIds.size})</button><button class="ghost-btn" type="button" data-v478-close>ปิด</button></div></div>`;
  }

  function showManage(){
    if(!admin())return;
    selectedIds.clear();
    try{showModal(modalHtml(),{large:true});}catch(_){return toast('เปิดหน้าจัดการ OT ไม่สำเร็จ','error');}
  }
  function rerenderModal(){const body=document.querySelector('#modalBody');if(body&&document.querySelector('[data-v478-mode]'))body.innerHTML=modalHtml();}

  function selectedRows(){return otRows.filter(r=>selectedIds.has(String(r.id)));}
  function configureHtml(ids){
    const rows=selectedRows();const first=rows[0]||{};const sameMode=rows.every(r=>String(r.ot_payment_mode||'')===String(first.ot_payment_mode||''));const mode=sameMode?String(first.ot_payment_mode||'cnmi'):'cnmi';
    const claim=claimMonthOf(first)||filterClaimMonth||currentMonth();const rate=Number(first.ot_rate||0)||'';const hrs=Number(first.ot_hours||8)||8;const stat=String(first.ot_claim_status||'pending');
    return `<div class="v478-ot-modal"><h2>กำหนด OT ${rows.length} รายการ</h2><p class="muted">${esc(rows.slice(0,4).map(r=>`${fmtDate(r.work_date)} ${r.helper_name}`).join(' • '))}${rows.length>4?` • +${rows.length-4} รายการ`:''}</p><form id="v478OtConfigForm" class="form-grid"><input type="hidden" name="ids" value="${esc(ids.join(','))}"><label class="wide">วิธีเบิก<select name="mode" data-v478-config-mode required><option value="cnmi"${mode==='cnmi'?' selected':''}>หน่วยเวชศาสตร์บริการโลหิตเบิกให้</option><option value="self"${mode==='self'?' selected':''}>ผู้มาช่วยเบิกเอง</option><option value="unset">ยังไม่กำหนด</option></select></label><label data-v478-cnmi-field>เรท OT (บาท/ชม.)<input name="rate" type="number" min="0.01" step="0.01" value="${esc(rate)}" placeholder="ใส่เรทเอง"></label><label data-v478-cnmi-field>ชั่วโมงต่อรายการ<input name="hours" type="number" min="0.25" max="24" step="0.25" value="${esc(hrs)}"></label><label data-v478-cnmi-field>นำไปเบิกเดือน<input name="claim_month" type="month" value="${esc(claim)}"></label><label data-v478-cnmi-field>สถานะ<select name="claim_status"><option value="pending"${stat==='pending'?' selected':''}>รอเบิก</option><option value="submitted"${stat==='submitted'?' selected':''}>ส่งเบิกแล้ว</option><option value="paid"${stat==='paid'?' selected':''}>จ่ายแล้ว</option></select></label><label class="wide">หมายเหตุ<input name="note" value="${esc(first.ot_note||'')}" placeholder="เช่น เบิกย้อนหลัง ก.ค.–ส.ค. ในรอบ ก.ย."></label><div class="wide v478-ot-actions"><button class="ghost-btn" type="button" data-v478-back>กลับ</button><button class="primary-btn" type="submit">บันทึก</button></div></form></div>`;
  }
  function toggleCnmiFields(){const mode=document.querySelector('[data-v478-config-mode]')?.value;document.querySelectorAll('[data-v478-cnmi-field]').forEach(el=>{el.style.display=mode==='cnmi'?'':'none';});}

  async function saveConfig(form){
    const fd=new FormData(form);const ids=String(fd.get('ids')||'').split(',').filter(Boolean);const mode=String(fd.get('mode')||'unset');const button=form.querySelector('button[type=submit]');if(button)button.disabled=true;
    try{
      const claim=String(fd.get('claim_month')||'');
      const args={p_signup_ids:ids,p_payment_mode:mode,p_rate:mode==='cnmi'?Number(fd.get('rate')):null,p_hours:mode==='cnmi'?Number(fd.get('hours')):null,p_claim_month:mode==='cnmi'&&claim?`${claim}-01`:null,p_claim_status:mode==='cnmi'?String(fd.get('claim_status')||'pending'):null,p_note:String(fd.get('note')||'').trim()||null};
      const res=await DB().rpc('admin_set_donor_helper_ot_v478',args);if(res?.error)throw res.error;
      await loadOt(true);selectedIds.clear();toast(`บันทึก OT ${Number(res.data||ids.length)} รายการแล้ว`);showManage();
    }catch(e){toast(String(e?.message||e).replace(/^.*?:\s*/,''),'error');if(button)button.disabled=false;}
  }

  function decorateCurrentCards(){
    if(!admin()||!otLoaded)return;
    otRows.forEach(r=>{
      const id=String(r.id||'');if(!id)return;
      const edit=document.querySelector(`[data-v327-edit="${cssEsc(id)}"]`);if(!edit)return;
      const parent=edit.parentElement;if(!parent||parent.querySelector(`[data-v478-ot-one="${cssEsc(id)}"]`))return;
      const btn=document.createElement('button');btn.type='button';btn.className='tiny-btn v478-ot-inline-btn';btn.setAttribute('data-v478-ot-one',id);btn.textContent=r.ot_payment_mode==='cnmi'?`OT ${money(r.ot_amount)} บ.`:r.ot_payment_mode==='self'?'OT เบิกเอง':'OT';parent.appendChild(btn);
    });
  }

  const prevRender=window.renderPage||(typeof renderPage==='function'?renderPage:null);
  const wrapped=function(){const out=prevRender?prevRender.apply(this,arguments):undefined;setTimeout(()=>{if(S()?.page===PAGE&&admin()){renderSummary();loadOt(false);}},0);return out;};
  try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}

  document.addEventListener('click',e=>{
    const t=e.target?.closest?.('[data-v478-open-ot],[data-v478-refresh-ot],[data-v478-select-visible],[data-v478-configure],[data-v478-close],[data-v478-back],[data-v478-ot-one]');if(!t)return;
    e.preventDefault();e.stopPropagation();
    if(t.hasAttribute('data-v478-open-ot'))return showManage();
    if(t.hasAttribute('data-v478-refresh-ot'))return void loadOt(true).then(()=>rerenderModal());
    if(t.hasAttribute('data-v478-select-visible')){visibleRows().forEach(r=>selectedIds.add(String(r.id)));return rerenderModal();}
    if(t.hasAttribute('data-v478-configure')){const ids=[...selectedIds];if(!ids.length)return;try{showModal(configureHtml(ids),{large:true});setTimeout(toggleCnmiFields,0);}catch(_){toast('เปิดแบบฟอร์มไม่สำเร็จ','error');}return;}
    if(t.hasAttribute('data-v478-ot-one')){selectedIds=new Set([String(t.getAttribute('data-v478-ot-one'))]);try{showModal(configureHtml([...selectedIds]),{large:true});setTimeout(toggleCnmiFields,0);}catch(_){toast('เปิดแบบฟอร์มไม่สำเร็จ','error');}return;}
    if(t.hasAttribute('data-v478-back'))return showManage();
    if(t.hasAttribute('data-v478-close')){try{closeModal();}catch(_){}return;}
  },true);

  document.addEventListener('change',e=>{
    const t=e.target;
    if(t?.matches?.('[data-v478-check]')){const id=String(t.getAttribute('data-v478-check'));if(t.checked)selectedIds.add(id);else selectedIds.delete(id);return rerenderModal();}
    if(t?.matches?.('[data-v478-mode]')){filterMode=t.value||'all';selectedIds.clear();return rerenderModal();}
    if(t?.matches?.('[data-v478-claim-filter]')){filterClaimMonth=t.value||currentMonth();selectedIds.clear();renderSummary();return rerenderModal();}
    if(t?.matches?.('[data-v478-config-mode]'))return toggleCnmiFields();
  },true);
  document.addEventListener('input',e=>{const t=e.target;if(t?.matches?.('[data-v478-search]')){filterSearch=t.value||'';selectedIds.clear();clearTimeout(window.__v478SearchTimer);window.__v478SearchTimer=setTimeout(()=>{rerenderModal();const n=document.querySelector('[data-v478-search]');if(n){n.focus();try{n.setSelectionRange(n.value.length,n.value.length);}catch(_){}}},180);}},true);
  document.addEventListener('submit',e=>{if(e.target?.id!=='v478OtConfigForm')return;e.preventDefault();e.stopPropagation();void saveConfig(e.target);},true);

  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v478-donor-helper-external-guard-ot.js", error); }
;

/* Original source: patch-v479-security-ot-rate-position-user-ui.js */
try {
/* CNMI Staff Planner V479
 * 1) Admin OT edit: show and edit the explicit OT rate (MT / Clerk-เคิก) already stored
 *    in the existing [OT_RATE_TYPE=...] note token used by V357. No OT schema change.
 * 2) Dashboard/daytime position metadata: always prefer the exact Slot Master currently
 *    configured in Admin > จัดการตำแหน่ง, including OUTING sets selected by date/count.
 * 3) Admin > ผู้ใช้งานและสิทธิ์: move "เพิ่มผู้ใช้งานใหม่" out of the narrow side panel;
 *    desktop uses a full-width structured form, mobile uses stacked section cards.
 */
(function(){
  'use strict';
  const VERSION='V479_SECURITY_OT_RATE_POSITION_USER_UI';
  if(window.__CNMI_V479_SECURITY_OT_RATE_POSITION_USER_UI__) return;
  window.__CNMI_V479_SECURITY_OT_RATE_POSITION_USER_UI__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function txt(v){return String(v==null?'':v).trim();}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(txt(v)):txt(v);}catch(_){return txt(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function admin(){try{return typeof isAdmin==='function'&&!!isAdmin();}catch(_){return txt(S()?.profile?.role).toLowerCase()==='admin';}}
  function assignGlobal(name,value){try{window[name]=value;}catch(_){}try{(0,eval)(`${name}=window[${JSON.stringify(name)}]`);}catch(_){}}
  function normDate(v){
    try{if(typeof normalizeDateKey==='function')return txt(normalizeDateKey(v)).slice(0,10);}catch(_){}
    return txt(v).slice(0,10);
  }
  function key(v){return txt(v).toLowerCase().replace(/\s+/g,'').replace(/^outing:/,'');}
  function codeOf(row){return txt(row?.position_code||row?.code||row?.eligibility_code).replace(/^OUTING:/i,'');}
  function useful(v){const s=txt(v);return !!s&&!['-','--','—'].includes(s)&&!/ยังไม่ได้ระบุ|รอตรวจสอบ/i.test(s);}

  /* ------------------------------------------------------------------
     A. Admin OT edit — explicit rate selector
     V357 already stores the chosen rate in note as [OT_RATE_TYPE=MT|CLERK].
     Reuse that exact mechanism so normalization/export remains one source.
     ------------------------------------------------------------------ */
  const RATE_RE=/\[OT_RATE_TYPE=(MT|CLERK)\]/i;
  function rateFromHtmlForm(form){
    const raw=`${form?.querySelector?.('[name="note"]')?.value||''}`;
    const m=raw.match(RATE_RE);
    return m&&String(m[1]).toUpperCase()==='CLERK'?'CLERK':'MT';
  }
  function stripRateToken(value){
    return txt(String(value||'').replace(RATE_RE,'').replace(/^\s*\|\s*/,'').replace(/\s*\|\s*$/,''));
  }
  function injectAdminOtRate(html){
    if(!admin()||!String(html||'').includes('id="otEditFormV191"')) return html;
    try{
      const t=document.createElement('template');t.innerHTML=String(html||'');
      const form=t.content.querySelector('#otEditFormV191');
      if(!form||form.querySelector('[name="rate_type_v479"]')) return t.innerHTML;
      const note=form.querySelector('textarea[name="note"]');
      const selected=rateFromHtmlForm(form);
      if(note) note.value=stripRateToken(note.value);
      const label=document.createElement('label');
      label.className='v479-ot-rate-field';
      label.innerHTML=`เรทที่จะเบิก
        <select name="rate_type_v479" required>
          <option value="MT" ${selected==='MT'?'selected':''}>MT — 130 บาท/ชม. • นักขัตฤกษ์ 160</option>
          <option value="CLERK" ${selected==='CLERK'?'selected':''}>Clerk/เคิก — 90 บาท/ชม. • นักขัตฤกษ์ 120</option>
        </select>
        <span class="hint">Admin แก้ตรงนี้ได้ หากผู้ขอเลือกเรทผิด</span>`;
      const hours=form.querySelector('[name="requested_hours"]')?.closest('label');
      if(hours) hours.insertAdjacentElement('afterend',label); else form.appendChild(label);
      return t.innerHTML;
    }catch(err){console.warn(`[${VERSION}] inject OT rate`,err);return html;}
  }
  function stampOtRateBeforeSave(form){
    if(!form||form.id!=='otEditFormV191')return;
    const select=form.querySelector('[name="rate_type_v479"]');
    const note=form.querySelector('textarea[name="note"]');
    if(!select||!note)return;
    const rate=String(select.value||'MT').toUpperCase()==='CLERK'?'CLERK':'MT';
    const clean=stripRateToken(note.value);
    note.value=`[OT_RATE_TYPE=${rate}]${clean?` | ${clean}`:''}`;
  }
  const prevShowModal=window.showModal||(typeof showModal==='function'?showModal:null);
  if(typeof prevShowModal==='function'&&!prevShowModal.__v479OtRateWrapped){
    const wrapped=function showModalV479(html,opts){return prevShowModal.call(this,injectAdminOtRate(html),opts);};
    wrapped.__v479OtRateWrapped=true;wrapped.__v479Previous=prevShowModal;assignGlobal('showModal',wrapped);
  }
  window.addEventListener('click',event=>{
    if(event.target?.closest?.('[data-save-ot-edit-v191]')) stampOtRateBeforeSave(event.target.closest('#otEditFormV191'));
  },true);
  window.addEventListener('submit',event=>{if(event.target?.id==='otEditFormV191')stampOtRateBeforeSave(event.target);},true);

  /* ------------------------------------------------------------------
     B. Position detail source of truth — Admin > จัดการตำแหน่ง Slot Master
     ------------------------------------------------------------------ */
  function dateInRange(date,start,end){const d=normDate(date),s=normDate(start),e=normDate(end||start);return !!d&&!!s&&s<=d&&d<=(e||s);}
  function outingDate(date){
    const d=normDate(date);if(!d)return false;
    if((S()?.activities||[]).some(a=>txt(a?.event_type)==='ออกหน่วย'&&dateInRange(d,a?.start_date,a?.end_date)))return true;
    return (S()?.positions||[]).some(r=>normDate(r?.work_date)===d&&(r?.is_outing===true||txt(r?.zone)==='ออกหน่วย'||/^OUTING:/i.test(txt(r?.eligibility_code))));
  }
  function targetForDate(date){
    try{const n=Number(window.cnmiV379?.targetForDate?.(date));if(Number.isFinite(n)&&n>0)return Math.round(n);}catch(_){}
    const row=(S()?.manualDaySlotSettingsV273||[]).find(x=>normDate(x?.work_date)===normDate(date));
    const n=Number(row?.target_slots);if(Number.isFinite(n)&&n>0)return Math.round(n);
    const codes=new Set((S()?.positions||[]).filter(x=>normDate(x?.work_date)===normDate(date)).map(codeOf).filter(Boolean));
    if(codes.size>=8&&codes.size<=14)return codes.size;
    return null;
  }
  function configs(){try{return window.cnmiV224?.currentConfigs?.()||S()?.slotTemplateV224?.configs||null;}catch(_){return S()?.slotTemplateV224?.configs||null;}}
  function configuredRowsForDate(date){
    const cfg=configs();if(!cfg)return[];
    const target=targetForDate(date);
    if(outingDate(date)){
      const n=Number(target||14),bucket=n<=12?12:(n<=13?13:14);
      return cfg?.outing_by_count?.[bucket]||cfg?.outing_by_count?.[String(bucket)]||cfg?.outing||[];
    }
    if(target!=null)return cfg?.day?.[target]||cfg?.day?.[String(target)]||[];
    return[];
  }
  function configuredTemplate(code,date){
    const k=key(code);if(!k)return null;
    const rows=configuredRowsForDate(date);
    const exact=(rows||[]).find(r=>key(codeOf(r))===k);
    if(exact)return exact;
    /* Fallback search stays inside Slot Master configs, not legacy hard-coded text. */
    const cfg=configs();if(!cfg)return null;
    const pools=[];
    Object.values(cfg.day||{}).forEach(r=>Array.isArray(r)&&pools.push(r));
    Object.values(cfg.outing_by_count||{}).forEach(r=>Array.isArray(r)&&pools.push(r));
    if(Array.isArray(cfg.outing))pools.push(cfg.outing);
    for(const pool of pools){const found=pool.find(r=>key(codeOf(r))===k);if(found)return found;}
    return null;
  }
  function mergeConfiguredMeta(row,date,legacy){
    const src=configuredTemplate(codeOf(row),date)||{};
    const base=legacy||{};
    return {
      ...base,
      code:codeOf(row)||base.code,
      zone:useful(src.zone)?txt(src.zone):(base.zone||txt(row?.zone)||'-'),
      break_time:useful(src.break_time)?txt(src.break_time):(base.break_time||txt(row?.break_time)||'-'),
      main_rule:useful(src.main_rule||src.required_role)?txt(src.main_rule||src.required_role):(base.main_rule||txt(row?.main_rule||row?.required_role)||'-'),
      job_desc:useful(src.job_desc||src.description||src.detail)?txt(src.job_desc||src.description||src.detail):(base.job_desc||txt(row?.job_desc||row?.description)||'-'),
      sourceV479:src&&Object.keys(src).length?'slot-master':'legacy'
    };
  }
  function patchPositionMetadataApi(){
    const api=window.cnmiV381;if(!api||api.__v479SourcePatched)return;
    const prevMeta=typeof api.metadataFor==='function'?api.metadataFor.bind(api):null;
    api.metadataFor=function(row,date){let legacy={};try{legacy=prevMeta?prevMeta(row,date)||{}:{};}catch(_){}return mergeConfiguredMeta(row,normDate(date),legacy);};
    const prevTemplate=typeof api.templateFor==='function'?api.templateFor.bind(api):null;
    api.templateFor=function(code,date){return configuredTemplate(code,normDate(date))||(prevTemplate?prevTemplate(code,date):null);};
    const prevRows=typeof api.rowsForDate==='function'?api.rowsForDate.bind(api):null;
    api.rowsForDate=function(date){const rows=configuredRowsForDate(normDate(date));return Array.isArray(rows)&&rows.length?rows:(prevRows?prevRows(date):[]);};
    api.__v479SourcePatched=true;
  }
  patchPositionMetadataApi();
  setTimeout(patchPositionMetadataApi,200);
  setTimeout(patchPositionMetadataApi,1200);

  /* V435's MutationObserver can re-stamp a dashboard position link with the
     real current date after V443 has rendered another selected date. Fix the
     date at click time so the popup always resolves the Slot Master for the
     date the Admin is actually viewing. */
  function selectedDashboardDate(){
    try{return normDate(window.cnmiDashboardDateV443?.selectedDate?.()||S()?.dashboardDateV443||'');}catch(_){return normDate(S()?.dashboardDateV443||'');}
  }
  window.addEventListener('click',event=>{
    const open=event.target?.closest?.('[data-v435-position-open]');
    if(!open)return;
    const d=selectedDashboardDate();
    if(d)open.dataset.v435Date=d;
  },true);

  /* ------------------------------------------------------------------
     C. Admin Users — responsive New User panel
     ------------------------------------------------------------------ */
  function groupLabel(form,names,title,subtitle,cls){
    const section=document.createElement('section');section.className=`v479-new-user-section ${cls||''}`;
    section.innerHTML=`<div class="v479-new-user-section-head"><h4>${esc(title)}</h4>${subtitle?`<p>${esc(subtitle)}</p>`:''}</div><div class="v479-new-user-fields"></div>`;
    const fields=section.querySelector('.v479-new-user-fields');
    names.forEach(name=>{const input=form.querySelector(`[name="${name}"]`);const label=input?.closest('label');if(label)fields.appendChild(label);});
    return section;
  }
  function transformUsersHtml(html){
    if(!admin()||!String(html||'').includes('id="newStaffForm"'))return html;
    try{
      const t=document.createElement('template');t.innerHTML=String(html||'');
      const grid=t.content.querySelector('.users-page-v49');
      const details=t.content.querySelector('.add-user-details');
      const form=t.content.querySelector('#newStaffForm');
      if(!grid||!details||!form||grid.querySelector('.v479-new-user-panel'))return t.innerHTML;
      const oldSummary=details.querySelector('summary');
      if(oldSummary)oldSummary.innerHTML='<span>เพิ่มผู้ใช้งานใหม่</span><small>เปิดเมื่อมีเจ้าหน้าที่ใหม่ ไม่ต้องกรอกในช่องแคบด้านซ้าย</small>';
      const submit=form.querySelector('button[type="submit"]');
      const personal=groupLabel(form,['nickname','full_name','employee_code','staff_type','position','phone'],'ข้อมูลเจ้าหน้าที่','ข้อมูลที่ใช้แสดงในตารางและการจัดเวร','personal');
      const account=groupLabel(form,['email','login_name','role','staff_color','employment_start_date','employment_end_date','daily_position_start_date'],'บัญชีและช่วงการใช้งาน','สิทธิ์เข้าแอปและวันที่เริ่ม/สิ้นสุดการใช้งาน','account');
      const body=document.createElement('div');body.className='v479-new-user-body';body.append(personal,account);
      form.innerHTML='';form.appendChild(body);
      const actions=document.createElement('div');actions.className='v479-new-user-actions';
      if(submit){submit.classList.add('v479-new-user-submit');actions.appendChild(submit);}form.appendChild(actions);
      details.remove();
      const panel=document.createElement('section');panel.className='card v479-new-user-panel';panel.appendChild(details);grid.appendChild(panel);
      return t.innerHTML;
    }catch(err){console.warn(`[${VERSION}] users transform`,err);return html;}
  }
  const prevUsers=window.renderUsersPage||(typeof renderUsersPage==='function'?renderUsersPage:null);
  if(typeof prevUsers==='function'&&!prevUsers.__v479ResponsiveNewUser){
    const wrapped=function renderUsersPageV479(){return transformUsersHtml(prevUsers.apply(this,arguments));};
    wrapped.__v479ResponsiveNewUser=true;wrapped.__v479Previous=prevUsers;assignGlobal('renderUsersPage',wrapped);
  }

  const style=document.createElement('style');style.id='cnmi-v479-style';style.textContent=`
    .v479-ot-rate-field{border:1px solid #cfe5f7;background:#f6fbff;border-radius:12px;padding:9px 10px}
    .v479-ot-rate-field select{font-weight:700}
    .users-page-v49>.v479-new-user-panel{grid-column:1/-1;padding:0;overflow:hidden}
    .v479-new-user-panel .add-user-details{margin:0;border:0;border-radius:0;background:transparent}
    .v479-new-user-panel .add-user-details>summary{list-style:none;cursor:pointer;padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;font-weight:800;background:#f7fbff;border-bottom:1px solid transparent}
    .v479-new-user-panel .add-user-details>summary::-webkit-details-marker{display:none}
    .v479-new-user-panel .add-user-details>summary span{font-size:16px;color:#19354d}.v479-new-user-panel .add-user-details>summary small{font-size:11px;font-weight:600;color:#6f8190;text-align:right}
    .v479-new-user-panel .add-user-details[open]>summary{border-bottom-color:#dce9f3}
    .v479-new-user-panel #newStaffForm{display:block;padding:14px 16px 16px}
    .v479-new-user-body{display:grid;grid-template-columns:1fr 1fr;gap:14px}
    .v479-new-user-section{border:1px solid #dce8f2;border-radius:14px;background:#fff;padding:13px}
    .v479-new-user-section-head{margin-bottom:10px}.v479-new-user-section-head h4{margin:0;color:#173750}.v479-new-user-section-head p{margin:3px 0 0;font-size:10px;color:#718096}
    .v479-new-user-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}
    .v479-new-user-fields label{margin:0;min-width:0;font-size:11px;font-weight:700;color:#334e63}
    .v479-new-user-fields input,.v479-new-user-fields select{width:100%;min-width:0;margin-top:5px}
    .v479-new-user-actions{display:flex;justify-content:flex-end;padding-top:12px}.v479-new-user-submit{min-width:180px}
    @media(min-width:1100px){.v479-new-user-section.account .v479-new-user-fields{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:820px){
      .users-page-v49>.v479-new-user-panel{grid-column:1!important}
      .v479-new-user-panel .add-user-details>summary{padding:13px 14px;align-items:flex-start;flex-direction:column;gap:3px}
      .v479-new-user-panel .add-user-details>summary small{text-align:left;font-size:10px}
      .v479-new-user-panel #newStaffForm{padding:10px}
      .v479-new-user-body{grid-template-columns:1fr;gap:10px}
      .v479-new-user-section{padding:11px;border-radius:12px;box-shadow:0 3px 10px rgba(26,63,89,.05)}
      .v479-new-user-fields{grid-template-columns:1fr;gap:8px}
      .v479-new-user-fields label{display:block;background:#f9fbfd;border:1px solid #e7eef5;border-radius:10px;padding:9px 10px;font-size:11px}
      .v479-new-user-fields input,.v479-new-user-fields select{margin-top:5px;background:#fff}
      .v479-new-user-actions{padding-top:10px}.v479-new-user-submit{width:100%;min-width:0}
    }
  `;document.head.appendChild(style);

  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v479-security-ot-rate-position-user-ui.js", error); }
;

/* Original source: patch-v481-staff-hr-confirm-admin-pending.js */
try {
/* CNMI Staff Planner V481
 * Staff HR self-confirmation + monthly leave checklist + Admin pending center.
 *
 * - V480 is intentionally NOT loaded in index.html anymore.
 * - Admin keeps the original "รอดำเนินการ Admin" center from V460/V464/V465.
 * - Staff gets a separate HC iService checklist showing every real leave in
 *   the month selected on Dashboard, not only the 7-day reminder window.
 * - Staff can press "ลาในระบบแล้ว". A locked-down RPC records only the staff's
 *   own leave as HR-reported and moves it to "รอตรวจสอบ" for Admin.
 * - All real leave types are reminded; "ไม่รับเวร" is excluded.
 * - Vacation leave has the special HC iService rule: submit at least 3 calendar
 *   days before the leave start date. Staff Planner does NOT fake/override that
 *   external HC iService lock; it shows the deadline and a strong late warning.
 *
 * Requires SQL_V481_STAFF_MARK_HR_REPORTED.sql once.
 */
(function(){
  'use strict';
  const VERSION='V558_HC_ISERVICE_TWO_STEP_FLOW';
  const LEAVE_URL='https://www3.ra.mahidol.ac.th/leaveRama/';
  const VACATION_ADVANCE_DAYS=3;
  if(window.__CNMI_V481_STAFF_HR_CONFIRM_ADMIN_PENDING__)return;
  window.__CNMI_V481_STAFF_HR_CONFIRM_ADMIN_PENDING__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function DB(){try{if(typeof sb!=='undefined'&&sb?.rpc)return sb;}catch(_){}return window.sb||window.supabaseClient||null;}
  function txt(v){return String(v==null?'':v).trim();}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(txt(v)):txt(v);}catch(_){return txt(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function effectiveAdmin(){try{return typeof isAdmin==='function'&&!!isAdmin();}catch(_){return txt(S()?.profile?.role).toLowerCase()==='admin';}}
  function currentId(){try{return typeof currentStaffId==='function'?txt(currentStaffId()):txt(S()?.profile?.id||S()?.profile?.staff_id);}catch(_){return txt(S()?.profile?.id||S()?.profile?.staff_id);}}
  function norm(v){
    try{if(typeof normalizeDateKey==='function')return txt(normalizeDateKey(v)).slice(0,10);}catch(_){}
    const s=txt(v).slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';
  }
  function localToday(){
    try{if(typeof todayStr==='function')return norm(todayStr());}catch(_){}
    const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
  function selectedDashboardDate(){
    try{return norm(window.cnmiDashboardDateV443?.selectedDate?.())||norm(S()?.dashboardDateV443)||localToday();}catch(_){return norm(S()?.dashboardDateV443)||localToday();}
  }
  function selectedMonthKey(){return selectedDashboardDate().slice(0,7);}
  function monthBounds(monthKey){
    const m=String(monthKey||'');if(!/^\d{4}-\d{2}$/.test(m))return {first:'',last:''};
    const [y,mo]=m.split('-').map(Number);const lastDay=new Date(y,mo,0).getDate();
    return {first:`${m}-01`,last:`${m}-${String(lastDay).padStart(2,'0')}`};
  }
  function thaiMonthYear(monthKey){
    const m=String(monthKey||'');if(!/^\d{4}-\d{2}$/.test(m))return m;
    const [y,mo]=m.split('-').map(Number);const names=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
    return `${names[mo-1]||''} ${y+543}`;
  }
  function dateObj(date){const d=norm(date);return d?new Date(`${d}T12:00:00`):null;}
  function addDays(date,days){const d=dateObj(date);if(!d)return'';d.setDate(d.getDate()+Number(days||0));return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  function diffDays(a,b){const da=dateObj(a),db=dateObj(b);if(!da||!db)return 0;return Math.round((da-db)/86400000);}
  function thaiDate(date){try{return typeof formatThaiDate==='function'?formatThaiDate(date):date;}catch(_){return date;}}
  function staffName(id){const row=(S().staff||[]).find(x=>String(x?.id||'')===String(id||''));return txt(row?.nickname||row?.full_name||row?.email||'เจ้าหน้าที่');}
  function typeOf(row){
    try{if(typeof leaveDisplayType==='function')return txt(leaveDisplayType(row));}catch(_){}
    const t=txt(row?.type||row?.leave_type).split(':::')[0].trim();return t==='ลาพักร้อน'?'ลาพักผ่อน':t;
  }
  function periodOf(row){
    const raw=txt(row?.leave_period||row?.period||'เต็มวัน');
    if(!raw||/^(เต็มวัน|ทั้งวัน|full\s*day)$/i.test(raw))return 'เต็มวัน';
    if(/เช้า|morning/i.test(raw))return 'ครึ่งเช้า';
    if(/บ่าย|afternoon/i.test(raw))return 'ครึ่งบ่าย';
    return raw;
  }
  function thaiRange(row){const s=norm(row?.start_date),e=norm(row?.end_date||row?.start_date);if(!s)return'-';return e&&e!==s?`${thaiDate(s)} – ${thaiDate(e)}`:thaiDate(s);}
  function effective(row){
    try{if(typeof isLeaveEffective==='function'&&!isLeaveEffective(row))return false;}catch(_){}
    const st=txt(row?.status).toLowerCase();
    return !/(cancel|delete|inactive|ยกเลิก|ไม่อนุมัติ)/i.test(st);
  }
  function realLeave(row){return !!row&&effective(row)&&!!typeOf(row)&&typeOf(row)!=='ไม่รับเวร';}
  function vacation(row){const t=typeOf(row);return t==='ลาพักผ่อน'||t==='ลาพักร้อน';}
  function hrRow(row){const id=String(row?.id||'');return (S().hrChecks||[]).find(h=>String(h?.leave_request_id||'')===id)||null;}
  function reported(row){const h=hrRow(row),status=txt(h?.status);return !!h?.hr_reported_date||status==='ตรวจสอบแล้ว';}
  function checked(row){return txt(hrRow(row)?.status)==='ตรวจสอบแล้ว';}
  function retry(row){const h=hrRow(row);return !!h&&!h?.hr_reported_date&&txt(h?.status)==='รอเอกสาร';}
  function pendingAdmin(row){const h=hrRow(row);return !!h?.hr_reported_date&&!checked(row);}
  function overlapsMonth(row,monthKey){
    const {first,last}=monthBounds(monthKey);if(!first||!last)return false;
    const a=norm(row?.start_date),b=norm(row?.end_date||row?.start_date)||a;if(!a)return false;
    return a<=last&&b>=first;
  }
  const STEP1_KEY_PREFIX='cnmi-v558-hc-opened:';
  function step1Key(id){return STEP1_KEY_PREFIX+String(id||'');}
  function clearStep1(rowOrId){
    const id=typeof rowOrId==='object'?rowOrId?.id:rowOrId;
    try{if(id)localStorage.removeItem(step1Key(id));}catch(_){}
  }
  function step1Done(row){
    if(!row?.id)return false;
    if(retry(row)){clearStep1(row);return false;}
    try{return localStorage.getItem(step1Key(row.id))==='1';}catch(_){return false;}
  }
  function markStep1(rowOrId){
    const id=typeof rowOrId==='object'?rowOrId?.id:rowOrId;
    try{if(id)localStorage.setItem(step1Key(id),'1');}catch(_){}
  }

  function actionableRows(){
    if(effectiveAdmin())return [];
    const mine=currentId();if(!mine)return[];
    const month=selectedMonthKey(),today=localToday();
    return (S().leaves||[])
      .filter(r=>String(r?.staff_id||'')===String(mine)&&realLeave(r)&&overlapsMonth(r,month))
      .map(r=>{
        const start=norm(r?.start_date),deadline=vacation(r)?addDays(start,-VACATION_ADVANCE_DAYS):'',daysToDeadline=deadline?diffDays(deadline,today):null;
        return {...r,_v481Deadline:deadline,_v481DaysToDeadline:daysToDeadline};
      })
      .sort((a,b)=>String(a.start_date||'').localeCompare(String(b.start_date||''))||String(a.created_at||'').localeCompare(String(b.created_at||'')));
  }

  function vacationMeta(row){
    if(!vacation(row))return {key:'normal',label:'อย่าลืมลาออนไลน์',detail:'ทำขั้นตอน 1 แล้วให้กดขั้นตอน 2 เพื่อยืนยัน'};
    const d=Number(row?._v481DaysToDeadline||0),deadline=thaiDate(row?._v481Deadline);
    if(d<0)return {key:'late',label:'พ้นกำหนดล่วงหน้า 3 วัน',detail:`HC iService กำหนดให้ยื่นภายใน ${deadline} และอาจล็อกรายการแล้ว`};
    if(d===0)return {key:'today',label:'วันนี้วันสุดท้าย',detail:`ลาพักผ่อนต้องยื่น HC iService วันนี้ (${deadline})`};
    if(d<=3)return {key:'soon',label:`เหลือ ${d} วันถึงกำหนด`,detail:`ต้องยื่น HC iService ภายใน ${deadline}`};
    return {key:'plan',label:`ต้องยื่นภายใน ${deadline}`,detail:'ลาพักผ่อนต้องลาออนไลน์ล่วงหน้าอย่างน้อย 3 วันปฏิทิน'};
  }

  function statusInline(row){
    if(checked(row))return `<span class="v481-inline-status is-checked" title="Admin ตรวจรายการใน HC iService แล้ว">✓ Admin ตรวจแล้ว</span>`;
    if(pendingAdmin(row))return `<span class="v481-inline-status is-pending">✓ ยืนยันแล้ว • รอ Admin ตรวจ HR</span>`;
    if(retry(row))return `<span class="v481-inline-status is-retry">⚠ Admin ตรวจไม่พบใน HC iService • กรุณาตรวจ/บันทึกใหม่</span>`;
    if(step1Done(row))return `<span class="v481-inline-status is-waiting is-step2">ขั้นตอน 2 • ยืนยันว่าลาแล้ว</span>`;
    return `<span class="v481-inline-status is-waiting is-step1">ขั้นตอน 1 • เปิด HC iService ก่อน</span>`;
  }
  function actionBlock(row){
    if(checked(row)||pendingAdmin(row))return '';
    const opened=step1Done(row);
    return `<div class="v481-reminder-actions ${opened?'is-step2':'is-step1'}" data-v558-actions="${esc(row.id)}">
      <a class="v481-open-link" data-v558-open-hc="${esc(row.id)}" href="${LEAVE_URL}" target="_blank" rel="noopener noreferrer external">
        <span class="v481-step-no">${opened?'✓':'1'}</span><span class="v558-action-copy"><b>${opened?'เปิด HC iService แล้ว':'เปิด HC iService'}</b><small>${opened?'เปิดซ้ำได้':'เริ่มขั้นตอนนี้'}</small></span>
      </a>
      <span class="v481-step-arrow ${opened?'is-active':''}" aria-hidden="true">→</span>
      <button type="button" class="v481-confirm-btn" data-v481-mark-hr="${esc(row.id)}">
        <span class="v481-step-no">2</span><span class="v558-action-copy"><b>ยืนยันว่าลาแล้ว</b><small>${opened?'ทำขั้นตอนนี้ต่อ':'หลังบันทึก HC'}</small></span>
      </button>
    </div>`;
  }
  function refreshActionBlock(leaveId){
    const row=(S().leaves||[]).find(r=>String(r?.id||'')===String(leaveId||''));
    if(!row)return;
    const current=document.querySelector(`[data-v558-actions="${CSS.escape(String(leaveId||''))}"]`)||document.querySelector(`[data-v481-mark-hr="${CSS.escape(String(leaveId||''))}"]`)?.closest?.('.v481-reminder-actions');
    if(current){
      const t=document.createElement('template');t.innerHTML=actionBlock(row).trim();const next=t.content.firstElementChild;if(next)current.replaceWith(next);
      const item=next?.closest?.('.v481-reminder-item');
      const status=item?.querySelector?.('.v481-inline-status.is-waiting');
      if(status)status.outerHTML=statusInline(row);
    }
  }
  function rowHtml(row){
    const m=vacationMeta(row),type=typeOf(row),period=periodOf(row),done=checked(row),pending=pendingAdmin(row),again=retry(row);
    const tone=done?'checked':pending?'pending':again?'retry':m.key;
    const inlineMeta=`<div class="v481-compact-line">
      <b class="v481-compact-type">${esc(type)}</b>
      <span class="v481-period">${esc(period)}</span>
      ${vacation(row)&&!done?'<span class="v481-vacation">ล่วงหน้า 3 วัน</span>':''}
      <span class="v481-compact-date"><b>วันลา</b> ${esc(thaiRange(row))}</span>
      ${statusInline(row)}
    </div>`;
    return `<div class="v481-reminder-item tone-${esc(tone)}">
      <div class="v481-reminder-main">
        ${inlineMeta}
        ${done||pending||again?'':`<div class="v481-reminder-rule"><strong>${esc(m.label)}</strong><span>${esc(m.detail)}</span></div>`}
      </div>
      ${actionBlock(row)}
    </div>`;
  }

  function panelHtml(){
    if(effectiveAdmin())return'';
    const month=selectedMonthKey(),rows=actionableRows();
    const waiting=rows.filter(r=>!reported(r)).length,pending=rows.filter(pendingAdmin).length,done=rows.filter(checked).length;
    const head=`<div class="v481-reminder-head"><div><h3>ลาออนไลน์ HC iService</h3><p>รายการลาของคุณในเดือน <b>${esc(thaiMonthYear(month))}</b> • ทำตามขั้นตอน 1 → 2 ให้ครบในรายการนั้น</p></div></div>`;
    if(!rows.length)return `<section class="card v481-staff-hr-reminder is-clear" data-v481-staff-hr-reminder>${head}<div class="v481-clear"><span>✓</span><div><b>เดือนนี้ไม่มีรายการลา</b><small>เมื่อมีการบันทึกลาใน Staff Planner รายการจะขึ้นที่กล่องนี้ทันที</small></div></div></section>`;
    return `<section class="card v481-staff-hr-reminder" data-v481-staff-hr-reminder>${head}
      <div class="v481-month-summary"><span><b>${rows.length}</b> รายการ</span><span class="is-waiting"><b>${waiting}</b> รอยืนยัน</span><span class="is-pending"><b>${pending}</b> รอ Admin</span><span class="is-done"><b>${done}</b> ตรวจแล้ว</span></div>
      <div class="v481-reminder-list">${rows.map(rowHtml).join('')}</div>
      <div class="v481-footnote"><b>ทำตามรายการ:</b> ① กด “เปิด HC iService” → บันทึกลาในระบบโรงพยาบาล → กลับมาที่ Staff Planner → ② กด “ยืนยันว่าลาแล้ว”</div>
    </section>`;
  }

  function mutateDashboard(html){
    if(String(S()?.page||'')!=='dashboard')return html;
    try{
      const t=document.createElement('template');t.innerHTML=String(html||'');
      t.content.querySelectorAll('[data-v480-leave-reminder],[data-v481-staff-hr-reminder]').forEach(n=>n.remove());
      if(!effectiveAdmin()){
        const box=document.createElement('template');box.innerHTML=panelHtml().trim();
        const panel=box.content.firstElementChild;
        const nav=t.content.querySelector('[data-v443-dashboard-date-nav]');
        if(panel){if(nav)nav.insertAdjacentElement('afterend',panel);else t.content.insertBefore(panel,t.content.firstChild);}
      }
      const holder=document.createElement('div');holder.appendChild(t.content.cloneNode(true));return holder.innerHTML;
    }catch(err){console.warn(`[${VERSION}] dashboard`,err);return html;}
  }

  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'&&!previousDashboard.__v481StaffHrReminder){
    const wrapped=function renderDashboardV481(){return mutateDashboard(previousDashboard.apply(this,arguments));};
    wrapped.__v481StaffHrReminder=true;wrapped.__v481Previous=previousDashboard;
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  function leaveFormNoteHtml(){
    return `<div class="notice soft-notice wide v481-leave-form-note" data-v481-leave-form-note>
      <div class="v481-form-note-main"><b>หลังบันทึกรายการลา</b><span>ไปลาออนไลน์ใน HC iService แล้วกลับมาที่ Dashboard กด <b>“ยืนยันว่าลาแล้ว”</b> เพื่อให้ Admin ทราบว่าพร้อมตรวจ HR</span></div>
      <div class="v481-form-vacation-rule" data-v481-vacation-rule></div>
      <a href="${LEAVE_URL}" target="_blank" rel="noopener noreferrer external">เปิด HC iService ↗</a>
    </div>`;
  }
  function injectLeaveForm(html){
    if(String(S()?.page||'')!=='leave'||!String(html||'').includes('id="leaveForm"'))return html;
    try{
      const t=document.createElement('template');t.innerHTML=String(html||'');const form=t.content.querySelector('#leaveForm');
      if(!form)return html;
      form.querySelectorAll('[data-v480-leave-form-note],[data-v481-leave-form-note]').forEach(n=>n.remove());
      const typeSelect=form.querySelector('select[name="type"]'),label=typeSelect?.closest('label');if(!typeSelect||!label)return html;
      const note=document.createElement('template');note.innerHTML=leaveFormNoteHtml().trim();label.insertAdjacentElement('afterend',note.content.firstElementChild);
      const holder=document.createElement('div');holder.appendChild(t.content.cloneNode(true));return holder.innerHTML;
    }catch(err){console.warn(`[${VERSION}] leave form`,err);return html;}
  }
  const previousLeave=window.renderLeavePage||(typeof renderLeavePage==='function'?renderLeavePage:null);
  if(typeof previousLeave==='function'&&!previousLeave.__v481HrNote){
    const wrapped=function renderLeavePageV481(){return injectLeaveForm(previousLeave.apply(this,arguments));};
    wrapped.__v481HrNote=true;wrapped.__v481Previous=previousLeave;
    try{window.renderLeavePage=renderLeavePage=wrapped;}catch(_){window.renderLeavePage=wrapped;}
  }

  function updateLeaveFormNote(form){
    if(!form)return;
    const note=form.querySelector('[data-v481-leave-form-note]'),rule=form.querySelector('[data-v481-vacation-rule]');if(!note||!rule)return;
    const setRule=html=>{if(rule.innerHTML!==html)rule.innerHTML=html;};
    const type=txt(form.querySelector('[name="type"]')?.value),start=norm(form.querySelector('[name="start_date"]')?.value),isNoDuty=type==='ไม่รับเวร';
    note.hidden=isNoDuty;
    if(isNoDuty){setRule('');return;}
    const isVacation=type==='ลาพักผ่อน'||type==='ลาพักร้อน';
    if(!isVacation){setRule('<span class="v481-rule-neutral">รายการลาประเภทนี้ไม่มีเงื่อนไข “ล่วงหน้า 3 วัน” ใน Staff Planner</span>');return;}
    if(!start){setRule('<span class="v481-rule-neutral">เลือกวันที่เริ่มลาเพื่อดูวันสุดท้ายที่ต้องยื่น HC iService</span>');return;}
    const today=localToday(),deadline=addDays(start,-VACATION_ADVANCE_DAYS),d=diffDays(deadline,today);
    if(d<0)setRule(`<span class="v481-rule-danger"><b>ลาพักผ่อน:</b> พ้นกำหนดล่วงหน้า 3 วันแล้ว • HC iService กำหนดให้ยื่นภายใน <b>${esc(thaiDate(deadline))}</b> และระบบภายนอกอาจล็อกไม่ให้ยื่น กรุณาติดต่อหัวหน้า/HR หากยังไม่ได้ลาออนไลน์</span>`);
    else if(d===0)setRule(`<span class="v481-rule-warn"><b>ลาพักผ่อน:</b> วันนี้เป็นวันสุดท้ายที่ต้องยื่น HC iService • กำหนด <b>${esc(thaiDate(deadline))}</b></span>`);
    else setRule(`<span class="v481-rule-ok"><b>ลาพักผ่อน:</b> ต้องยื่น HC iService ล่วงหน้าอย่างน้อย 3 วันปฏิทิน • วันสุดท้ายคือ <b>${esc(thaiDate(deadline))}</b> (${d} วันจากวันนี้)</span>`);
  }

  async function confirmDialogSafe(message,title){
    try{if(typeof confirmDialog==='function')return !!(await confirmDialog(message,title));}catch(_){}
    return window.confirm(message);
  }
  function mergeHrResult(payload){
    if(!payload||!payload.leave_request_id)return;
    const rows=S().hrChecks||(S().hrChecks=[]),idx=rows.findIndex(h=>String(h?.leave_request_id||'')===String(payload.leave_request_id));
    const safe={leave_request_id:payload.leave_request_id,status:payload.status,hr_reported_date:payload.hr_reported_date};
    if(idx>=0)rows[idx]={...rows[idx],...safe};else rows.push(safe);
  }
  async function markHrReported(leaveId,button){
    const row=(S().leaves||[]).find(r=>String(r?.id||'')===String(leaveId||''));
    if(!row||String(row?.staff_id||'')!==String(currentId()))return typeof showToast==='function'&&showToast('ยืนยันได้เฉพาะรายการลาของตัวเอง');
    if(!realLeave(row))return typeof showToast==='function'&&showToast('รายการนี้ไม่ใช่วันลาที่ต้องลง HC iService');
    const ok=await confirmDialogSafe(`ยืนยันว่าได้บันทึก “${typeOf(row)}” วันที่ ${thaiRange(row)} ใน HC iService เรียบร้อยแล้วจริง?\n\nหลังยืนยัน Admin จะเห็นเป็น “รอตรวจสอบ HR”`,'ยืนยันว่าลาแล้ว');
    if(!ok)return;
    const db=DB();if(!db)return typeof showToast==='function'&&showToast('ยังเชื่อมต่อ Supabase ไม่สำเร็จ');
    const oldText=button?.textContent;try{if(button){button.disabled=true;button.textContent='กำลังบันทึก…';}}
    catch(_){}
    try{
      const res=await db.rpc('staff_mark_leave_hr_reported_v481',{p_leave_request_id:leaveId});
      if(res?.error){
        const msg=txt(res.error.message||res.error);
        if(/staff_mark_leave_hr_reported_v481|Could not find the function|schema cache/i.test(msg))throw new Error('ยังไม่ได้ Run SQL_V481_STAFF_MARK_HR_REPORTED.sql ใน Supabase');
        throw res.error;
      }
      let payload=res?.data;
      if(Array.isArray(payload))payload=payload[0]||null;
      if(typeof payload==='string'){try{payload=JSON.parse(payload);}catch(_){} }
      mergeHrResult(payload);
      clearStep1(leaveId);
      try{if(window.cnmiHrStatusV454?.loadPublicHrStatus)await window.cnmiHrStatusV454.loadPublicHrStatus();}catch(_){}
      try{if(typeof renderPage==='function')renderPage();}catch(_){}
      if(typeof showToast==='function')showToast('ยืนยันแล้ว • รอ Admin ตรวจสอบ HR');
    }catch(err){
      console.warn(`[${VERSION}] mark HR reported`,err);
      if(typeof showToast==='function')showToast(txt(err?.message||err||'บันทึกไม่สำเร็จ'));
    }finally{try{if(button){button.disabled=false;refreshActionBlock(leaveId);}}catch(_){} }
  }

  document.addEventListener('click',e=>{
    const open=e.target?.closest?.('[data-v558-open-hc]');
    if(open){
      const id=open.getAttribute('data-v558-open-hc');
      markStep1(id);
      setTimeout(()=>refreshActionBlock(id),0);
      return;
    }
    const btn=e.target?.closest?.('[data-v481-mark-hr]');if(!btn)return;
    e.preventDefault();e.stopPropagation();markHrReported(btn.getAttribute('data-v481-mark-hr'),btn);
  },true);
  document.addEventListener('change',e=>{
    const form=e.target?.closest?.('#leaveForm');if(!form)return;
    if(['type','start_date','end_date'].includes(e.target?.name))updateLeaveFormNote(form);
  },true);

  function guardDom(){
    if(String(S()?.page||'')==='dashboard'){
      document.querySelectorAll('[data-v480-leave-reminder]').forEach(n=>n.remove());
      if(effectiveAdmin())document.querySelectorAll('[data-v481-staff-hr-reminder]').forEach(n=>n.remove());
      else{
        const page=document.getElementById('pageContent');
        if(page&&!page.querySelector('[data-v481-staff-hr-reminder]')){
          const nav=page.querySelector('[data-v443-dashboard-date-nav]');
          const t=document.createElement('template');t.innerHTML=panelHtml().trim();const panel=t.content.firstElementChild;
          if(panel){if(nav)nav.insertAdjacentElement('afterend',panel);else page.insertBefore(panel,page.firstChild);}
        }
      }
    }
    if(String(S()?.page||'')==='leave')updateLeaveFormNote(document.querySelector('#leaveForm'));
  }
  const mo=window.cnmiPerf.observe("patch-v481-staff-hr-confirm-admin-pending.js",()=>guardDom());
  try{mo.observe(document.getElementById('pageContent')||document.body,{childList:true,subtree:true});}catch(_){}
  setTimeout(guardDom,80);setTimeout(guardDom,350);

  const style=document.createElement('style');style.id='cnmi-v481-style';style.textContent=`
    .v481-staff-hr-reminder{margin:0 0 14px;border:1px solid #bcdcf0;background:linear-gradient(180deg,#f8fcff,#fff);box-shadow:0 6px 18px rgba(36,92,130,.05)}
    .v481-staff-hr-reminder.is-clear{border-color:#cfe8d8;background:linear-gradient(180deg,#fbfffc,#fff)}
    .v481-reminder-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}.v481-reminder-head h3{margin:0;color:#233f55;font-size:17px}.v481-reminder-head p{margin:4px 0 0;color:#6f8294;font-size:11px;line-height:1.45}
    .v481-head-link,.v481-open-link{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:850;border-radius:10px;white-space:nowrap}.v481-head-link{padding:9px 12px;background:#e7f5ff;color:#1573ad;border:1px solid #bfe3f8;font-size:11px}.v481-open-link{padding:7px 9px;border:1px solid #d6e7f3;background:#f5fbff;color:#2573a3;font-size:10px}
    .v481-reminder-list{display:grid;gap:8px;margin-top:12px}.v481-reminder-item{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:11px 12px;border:1px solid #e0e9f0;border-radius:13px;background:#fff}.v481-reminder-item.tone-late{border-color:#ffc8c3;background:#fff8f7}.v481-reminder-item.tone-today{border-color:#ffd795;background:#fffaf1}.v481-reminder-item.tone-soon{border-color:#cfe2f0;background:#fbfdff}
    .v481-reminder-main{display:grid;gap:4px;min-width:0;flex:1}.v481-compact-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;color:#29465b;font-size:10px;line-height:1.35}.v481-compact-type{font-size:13px;color:#29465b}.v481-period,.v481-vacation{display:inline-flex;padding:3px 7px;border-radius:999px;font-size:9px;font-weight:850;white-space:nowrap}.v481-period{background:#eaf3ff;color:#275f94}.v481-vacation{background:#e8f7ed;color:#317e56}.v481-compact-date{color:#6c8091;white-space:nowrap}.v481-compact-date b{color:#3c566a}.v481-inline-status{display:inline-flex;align-items:center;padding:4px 8px;border-radius:999px;font-size:9px;font-weight:850;white-space:nowrap}.v481-inline-status.is-checked{background:#eaf8ef;color:#236d49}.v481-inline-status.is-pending{background:#eef6ff;color:#2a628e}.v481-inline-status.is-retry{background:#fff1ef;color:#a84438}.v481-inline-status.is-waiting{background:#fff7e8;color:#8a5a08}.v481-reminder-rule{display:flex;gap:6px;flex-wrap:wrap;align-items:baseline;font-size:10px}.v481-reminder-rule strong{color:#2877a9}.v481-reminder-rule span{color:#788b9a}.tone-late .v481-reminder-rule strong{color:#b33228}.tone-today .v481-reminder-rule strong{color:#a86100}
    .v481-reminder-actions{display:grid;grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr);align-items:center;gap:6px;min-width:360px}.v481-open-link,.v481-confirm-btn{min-width:0;min-height:50px;gap:7px;white-space:normal;text-align:left}.v481-confirm-btn{appearance:none;border:1px solid #9ed7ba;border-radius:12px;background:#f0faf4;color:#187449;font:inherit;font-size:11px;font-weight:900;padding:8px 10px;cursor:pointer}.v481-confirm-btn:hover{filter:brightness(.98)}.v481-confirm-btn:disabled{opacity:.55;cursor:wait}.v558-action-copy{display:grid;gap:1px;line-height:1.15;min-width:0}.v558-action-copy b{font-size:11px;font-weight:950}.v558-action-copy small{font-size:8px;font-weight:800;opacity:.82}.v481-step-arrow{display:grid;place-items:center;width:24px;height:24px;border-radius:999px;background:#edf2f5;color:#8aa0ad;font-size:17px;font-weight:950;transition:.18s ease}.v481-reminder-actions.is-step1 .v481-open-link{background:#168fd3;border-color:#168fd3;color:#fff;box-shadow:0 4px 12px rgba(22,143,211,.22)}.v481-reminder-actions.is-step1 .v481-confirm-btn{background:#f2fbf6;border-color:#b8dfc9;color:#4f7f67}.v481-reminder-actions.is-step2 .v481-open-link{background:#e8f6ff;border-color:#abd9f3;color:#176d9b;box-shadow:none}.v481-reminder-actions.is-step2 .v481-confirm-btn{background:#22a06b;border-color:#22a06b;color:#fff;box-shadow:0 4px 12px rgba(34,160,107,.22)}.v481-reminder-actions.is-step2 .v481-step-arrow{background:#e8f8ef;color:#178b58;animation:v481ArrowNudge 1.25s ease-in-out infinite}.v481-inline-status.is-step1{background:#e7f5ff;color:#126f9f}.v481-inline-status.is-step2{background:#e9f8ef;color:#187449}@keyframes v481ArrowNudge{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}
    .v481-month-summary{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}.v481-month-summary>span{display:inline-flex;align-items:center;gap:4px;padding:5px 8px;border-radius:999px;background:#f2f6f9;color:#607687;font-size:10px;font-weight:800}.v481-month-summary .is-waiting{background:#fff7e8;color:#8a5a08}.v481-month-summary .is-pending{background:#eef6ff;color:#2b6795}.v481-month-summary .is-done{background:#eaf8ef;color:#23724a}
    .v481-step-no{display:inline-grid;place-items:center;flex:0 0 auto;width:22px;height:22px;border-radius:999px;background:rgba(255,255,255,.94);color:#1c6f9d;font-size:11px;font-weight:950}.v481-confirm-btn .v481-step-no{color:#197149}.v481-reminder-actions.is-step1 .v481-open-link .v481-step-no{color:#168fd3}.v481-reminder-actions.is-step2 .v481-confirm-btn .v481-step-no{color:#1d8d5f}.v481-month-status{display:grid;gap:2px;margin-top:2px;padding:7px 9px;border-radius:9px;font-size:10px}.v481-month-status b{font-size:10px}.v481-month-status span{font-size:9px}.v481-month-status.is-checked{background:#eaf8ef;color:#236d49}.v481-month-status.is-pending{background:#eef6ff;color:#2a628e}.v481-month-status.is-retry{background:#fff1ef;color:#a84438}.v481-reminder-item.tone-checked{border-color:#bfe2cc;background:#fbfffc}.v481-reminder-item.tone-checked .v481-compact-line{flex-wrap:nowrap}.v481-reminder-item.tone-pending{border-color:#c8dff0;background:#fbfdff}.v481-reminder-item.tone-retry{border-color:#f2c0ba;background:#fff9f8}
    .v481-clear{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border:1px solid #d7ebde;border-radius:12px;background:#f7fcf9}.v481-clear>span{display:grid;place-items:center;width:25px;height:25px;border-radius:999px;background:#e2f5e8;color:#187745;font-weight:950}.v481-clear div{display:grid;gap:2px}.v481-clear b{font-size:11px;color:#37624a}.v481-clear small{font-size:9px;color:#789084}.v481-more,.v481-footnote{margin-top:8px;color:#788b9a;font-size:9px}.v481-footnote{border-top:1px dashed #e3ebf1;padding-top:7px}
    .v481-leave-form-note{display:grid!important;gap:7px;border-color:#bfe0f4!important;background:#f4fbff!important;color:#355c74!important}.v481-leave-form-note[hidden]{display:none!important}.v481-form-note-main{display:grid;gap:2px}.v481-form-note-main>b{color:#245d80}.v481-leave-form-note a{width:max-content;color:#1477b2;font-weight:850;text-decoration:none}.v481-form-vacation-rule>span{display:block;padding:7px 9px;border-radius:9px;font-size:11px;line-height:1.45}.v481-rule-ok{background:#eef9f2;color:#2e6e49}.v481-rule-warn{background:#fff7e8;color:#8b5a00}.v481-rule-danger{background:#fff0ef;color:#a43a32}.v481-rule-neutral{background:#f4f6f8;color:#647586}
    @media(max-width:820px){
      .v481-staff-hr-reminder{margin-bottom:12px}.v481-reminder-head{align-items:stretch;flex-direction:column;gap:8px}.v481-reminder-head h3{font-size:17px}.v481-reminder-head p{font-size:11px}.v481-head-link{width:100%;font-size:12px;padding:9px 10px}
      .v481-reminder-item{align-items:stretch;flex-direction:column;gap:7px;padding:9px 10px}.v481-compact-line{gap:5px;font-size:10px}.v481-compact-type{font-size:13px}.v481-period,.v481-vacation{font-size:9px}.v481-compact-date{font-size:10px}.v481-inline-status{font-size:9px;padding:4px 7px}.v481-reminder-rule{font-size:10px}.v481-reminder-actions{min-width:0;width:100%;grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr);gap:5px}.v481-open-link,.v481-confirm-btn{width:100%;font-size:11px;padding:9px 7px;min-height:56px}.v558-action-copy b{font-size:11px}.v558-action-copy small{font-size:8px}.v481-step-arrow{width:24px;height:24px;font-size:17px}.v481-clear b{font-size:12px}.v481-clear small,.v481-more,.v481-footnote{font-size:10px;line-height:1.4}.v481-month-summary>span{font-size:10px}.v481-month-status b{font-size:11px}.v481-month-status span{font-size:10px}.v481-step-no{width:20px;height:20px;font-size:11px}.v481-form-vacation-rule>span{font-size:11px}
    }
  `;document.head.appendChild(style);

  window.cnmiV481={version:VERSION,url:LEAVE_URL,actionableRows,panelHtml,markHrReported,updateLeaveFormNote};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v481-staff-hr-confirm-admin-pending.js", error); }
;

/* Original source: patch-v483-position-master-authoritative-nav-fix.js */
try {
/* CNMI Staff Planner V483
 * Position master authoritative display + mobile position navigation fix.
 *
 * Fixes:
 * 1) Dashboard room grouping must use EACH rendered position code, never array index pairing.
 * 2) Position popup metadata prefers the latest active daily_position_masters row saved in
 *    Admin > จัดการตำแหน่ง. Slot templates remain for head-count/template selection only.
 * 3) Mobile navigation to daily/monthly daytime-position pages is routed directly and
 *    refreshes daily_position_masters before rendering.
 *
 * No schema change.
 */
(function(){
  'use strict';
  const VERSION='V483_POSITION_MASTER_AUTHORITATIVE_NAV_FIX';
  if(window.__CNMI_V483_POSITION_MASTER_AUTHORITATIVE_NAV_FIX__)return;
  window.__CNMI_V483_POSITION_MASTER_AUTHORITATIVE_NAV_FIX__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function DB(){try{return sb||window.sb||null;}catch(_){return window.sb||null;}}
  function txt(v){return String(v==null?'':v).trim();}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(txt(v)):txt(v);}catch(_){return txt(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function normDate(v){try{return typeof normalizeDateKey==='function'?txt(normalizeDateKey(v)).slice(0,10):txt(v).slice(0,10);}catch(_){return txt(v).slice(0,10);}}
  function key(v){return txt(v).replace(/^OUTING:/i,'').toLowerCase().replace(/[^a-z0-9ก-๙]+/g,'');}
  function codeOf(row){return txt(row?.position_code||row?.code||row?.eligibility_code).replace(/^OUTING:/i,'');}
  function labelOf(row){const c=codeOf(row);try{return typeof positionLabelForCell==='function'?txt(positionLabelForCell(c))||c:c;}catch(_){return c;}}
  function active(row){return !!row&&row.is_active!==false&&!row.deleted_at;}
  function useful(v){const s=txt(v);return !!s&&!['-','--','—'].includes(s)&&!/ยังไม่ได้ระบุ|รอตรวจสอบ/i.test(s);}
  function dateValue(row){const s=txt(row?.updated_at||row?.created_at||'');const n=Date.parse(s);return Number.isFinite(n)?n:0;}

  let masterRefreshPromise=null;
  let masterRefreshedAt=0;
  async function refreshMasters(force=false){
    const client=DB();
    if(!client)return S()?.positionMasters||[];
    if(!force&&Date.now()-masterRefreshedAt<30000&&Array.isArray(S()?.positionMasters)&&S().positionMasters.length)return S().positionMasters;
    if(masterRefreshPromise)return masterRefreshPromise;
    masterRefreshPromise=(async()=>{
      try{
        let q=client.from('daily_position_masters').select('*').order('sort_order',{ascending:true}).order('code',{ascending:true});
        const res=await q;
        if(res?.error)throw res.error;
        if(S()){
          S().positionMasters=Array.isArray(res?.data)?res.data:[];
          S().positionMastersLoaded=true;
          S().positionMasterLoadError=null;
        }
        masterRefreshedAt=Date.now();
        return S()?.positionMasters||[];
      }catch(err){
        console.warn(`[${VERSION}] daily_position_masters refresh failed`,err);
        if(S())S().positionMasterLoadError=err?.message||String(err||'');
        return S()?.positionMasters||[];
      }finally{masterRefreshPromise=null;}
    })();
    return masterRefreshPromise;
  }

  function masterFor(code){
    const k=key(code);if(!k)return null;
    const pools=[];
    if(Array.isArray(S()?.positionMasters))pools.push(...S().positionMasters);
    if(Array.isArray(S()?.dailyPositionMasters))pools.push(...S().dailyPositionMasters);
    const exact=pools.filter(active).filter(r=>key(codeOf(r))===k||key(r?.eligibility_code)===k);
    if(!exact.length){
      try{const p=typeof positionByCode==='function'?positionByCode(code):null;if(active(p))return p;}catch(_){ }
      return null;
    }
    exact.sort((a,b)=>dateValue(b)-dateValue(a));
    return exact[0];
  }

  // V658: The configured Slot set for the selected date is the only authoritative
  // source of daytime-position descriptions. The separate legacy master catalogue
  // can contain different text for the very same position code.
  function configuredSlotContext(date){
    const d=normDate(date);
    let cfg=null;
    try{cfg=window.cnmiV224?.currentConfigs?.()||null;}catch(_){ }
    if(!cfg)return {configured:false,rows:[],date:d,target:0,outing:false};
    const planned=(S()?.positions||[]).filter(r=>normDate(r?.work_date)===d&&codeOf(r));
    let outing=false;
    try{outing=typeof hasOutingSafe==='function'&&!!hasOutingSafe(d);}catch(_){ }
    if(!outing)outing=planned.some(r=>r?.is_outing===true||/^OUTING:/i.test(txt(r?.eligibility_code))||txt(r?.zone)==='ออกหน่วย');
    let target=0;
    try{target=Number(window.cnmiV379?.targetForDate?.(d))||0;}catch(_){ }
    if(!target){
      const set=(S()?.manualDaySlotSettingsV273||[]).find(x=>normDate(x?.work_date)===d);
      target=Number(set?.target_slots)||0;
    }
    const codes=new Set(planned.map(codeOf).map(key).filter(Boolean));
    if(outing){
      if(!target)target=codes.size||14;
      const bucket=target<=12?12:(target<=13?13:14);
      const rows=cfg?.outing_by_count?.[bucket]||cfg?.outing_by_count?.[String(bucket)]||cfg?.outing||[];
      return {configured:true,rows:Array.isArray(rows)?rows:[],date:d,target:bucket,outing:true};
    }
    if(!target){
      // Dashboard may open before monthly slot settings have loaded. Use the
      // saved positions to identify the configured set instead of a legacy master.
      const candidates=Object.entries(cfg.day||{}).map(([n,rows])=>({n:Number(n),rows})).filter(x=>Number.isInteger(x.n)&&Array.isArray(x.rows)&&x.rows.length);
      const exact=candidates.find(x=>x.n===codes.size);
      if(exact)target=exact.n;
      else if(codes.size){
        const ranked=candidates.map(x=>({n:x.n,score:x.rows.reduce((sum,r)=>sum+(codes.has(key(codeOf(r)))?1:0),0)*100-Math.abs(x.n-codes.size)}));
        ranked.sort((a,b)=>b.score-a.score);
        target=ranked[0]?.n||0;
      }
    }
    const rows=target?(cfg?.day?.[target]||cfg?.day?.[String(target)]||[]):[];
    return {configured:true,rows:Array.isArray(rows)?rows:[],date:d,target,outing:false};
  }
  function configuredSlotFor(code,date){
    const ctx=configuredSlotContext(date);
    const wanted=key(code);
    const slot=(ctx.rows||[]).find(r=>key(codeOf(r))===wanted&&r?.is_active!==false)||null;
    return {slot,ctx};
  }
  function authoritativeMeta(row,date){
    const c=codeOf(row),lookup=configuredSlotFor(c,date),src=lookup.slot,ctx=lookup.ctx;
    if(src){
      return {
        code:c,
        zone:txt(src.zone)||'-',
        break_time:txt(src.break_time)||'-',
        main_rule:txt(src.main_rule||src.required_role)||'-',
        job_desc:txt(src.job_desc||src.description||src.detail)||'-',
        sourceV483:'configured-slot',
        sourceLabel:`อ้างอิงชุด Slot ${ctx.outing?'ออกหน่วย':'วันทำงานปกติ'} ${ctx.target||ctx.rows.length} คน`
      };
    }
    // No match in the selected set: do not silently display a stale, similarly
    // named legacy master as though it were the current Slot definition.
    if(ctx.configured){
      return {code:c,zone:txt(row?.zone)||'-',break_time:'-',main_rule:'-',job_desc:'ไม่พบรายละเอียดตำแหน่งนี้ในชุด Slot ของวันที่เลือก กรุณาตรวจสอบจำนวนคนและการตั้งค่าชุด Slot',sourceV483:'slot-not-found',sourceLabel:'ไม่พบตำแหน่งนี้ในชุด Slot ของวันที่เลือก'};
    }
    // Offline/bootstrap fallback is explicitly identified to avoid confusion.
    const master=masterFor(c)||{};
    return {
      code:c,
      zone:txt(master.zone||row?.zone)||'-',
      break_time:txt(master.break_time||row?.break_time)||'-',
      main_rule:txt(master.main_rule||master.required_role||row?.main_rule)||'-',
      job_desc:txt(master.job_desc||master.description||row?.job_desc)||'-',
      sourceV483:'legacy-fallback',sourceLabel:'ข้อมูลสำรอง — ยังโหลดชุด Slot ปัจจุบันไม่ได้'
    };
  }

  // V381 also feeds the daily position page. Use the same current Slot source;
  // keep its previous behavior only when the relevant Slot set is unavailable.
  function patchMetadataApi(){
    const api=window.cnmiV381;if(!api||api.__v658SlotPatched)return;
    const previous=typeof api.metadataFor==='function'?api.metadataFor.bind(api):null;
    api.metadataFor=function(row,date){
      let old={};try{old=previous?previous(row,date)||{}:{};}catch(_){ }
      const meta=authoritativeMeta(row,date);
      return meta.sourceV483==='configured-slot'?{...old,...meta}:old;
    };
    api.__v658SlotPatched=true;
  }
  patchMetadataApi();
  setTimeout(patchMetadataApi,250);
  setTimeout(patchMetadataApi,1200);

  const GROUPS=[
    {id:'specimen-issue',label:'Specimen & Issue',thai:'รับสิ่งส่งตรวจ / จ่ายส่วนประกอบโลหิต'},
    {id:'blood-bank',label:'Blood Bank',thai:'ตรวจ Donor / Immunohematology และเคสยาก'},
    {id:'component-prep',label:'Component Prep',thai:'เตรียมส่วนประกอบโลหิต'},
    {id:'donor-room',label:'Donor Room',thai:'ห้องบริจาคโลหิต'},
    {id:'other',label:'อื่นๆ',thai:'ตำแหน่งอื่น'}
  ];
  function groupInfo(id){return GROUPS.find(g=>g.id===id)||GROUPS[4];}
  function roomGroup(code){
    try{const g=window.cnmiRoomGroupV474?.roomGroup?.(code);if(g)return g;}catch(_){ }
    const c=txt(code),k=key(c);
    if(/^dr-/i.test(c))return 'donor-room';
    if(k==='bbmanual1'||k==='bbmanual2')return 'blood-bank';
    if(k==='bbmanual3'||k==='bbmanual4')return 'component-prep';
    if(k==='bbreport'||k==='bbreport1'||k==='bbreport2'||k==='bbapprove'||k==='bbstockissue'||k==='bbsupport')return 'specimen-issue';
    if(/^bb-/i.test(c))return 'specimen-issue';
    return 'other';
  }
  function selectedDashboardDate(){
    try{return normDate(window.cnmiDashboardDateV443?.selectedDate?.()||S()?.dashboardDateV443||'')||normDate(typeof todayStr==='function'?todayStr():'');}catch(_){return normDate(S()?.dashboardDateV443||'');}
  }
  function rowsForDate(date){
    try{return window.cnmiDashboardPositionsV434?.rowsFor?.(date)||[];}catch(_){return (S()?.positions||[]).filter(r=>normDate(r?.work_date)===date&&codeOf(r));}
  }
  function itemLabel(item){
    const title=txt(item?.getAttribute?.('title'));if(title)return title;
    const node=item?.querySelector?.('.v434-position-code');
    if(!node)return '';
    const first=Array.from(node.childNodes||[]).find(n=>n.nodeType===Node.TEXT_NODE&&txt(n.textContent));
    return txt(first?.textContent||node.textContent).replace(/\bi\s*$/,'').trim();
  }
  function rowForItem(item,date){
    const rows=rowsForDate(date),label=itemLabel(item),k=key(label);
    if(!rows.length)return null;
    let found=rows.find(r=>key(labelOf(r))===k||key(codeOf(r))===k);
    if(found)return found;
    const staffNode=item?.querySelector?.('.v434-position-staff .staff-color-pill,.v434-position-staff');
    const staffText=key(staffNode?.textContent||'');
    if(staffText){
      found=rows.find(r=>{
        const st=(S()?.staff||[]).find(x=>String(x?.id)===String(r?.staff_id));
        return st&&staffText.includes(key(st?.nickname||st?.full_name));
      });
    }
    return found||null;
  }
  function isVacant(item){return !!item?.querySelector?.('.v434-vacant-pill')||item?.classList?.contains('is-vacant');}
  function isOnLeave(item){return !!item?.classList?.contains('v445-has-leave');}
  function buildGroup(id,items){
    const g=groupInfo(id),total=items.length,assigned=items.filter(x=>!isVacant(x)).length,ready=items.filter(x=>!isVacant(x)&&!isOnLeave(x)).length;
    const sec=document.createElement('section');
    sec.className='v434-zone-group v471-room-group v483-room-group';sec.dataset.v471Group=id;sec.dataset.v483Group=id;
    sec.innerHTML=`<div class="v434-zone-head v471-room-head"><div class="v471-room-title"><b>${esc(g.label)}</b><small>${esc(g.thai)}</small></div><span class="v445-zone-count"><b>พร้อม ${ready}/${total}</b><small>จัด ${assigned}/${total}</small></span></div><div class="v434-position-grid"></div>`;
    const grid=sec.querySelector('.v434-position-grid');items.forEach(item=>grid.appendChild(item));return sec;
  }
  function fixDashboardCard(card,date){
    if(!card||!date||date<'2026-09-01')return;
    const holder=card.querySelector('.v434-groups');if(!holder)return;
    const items=Array.from(card.querySelectorAll('.v434-position-item'));if(!items.length)return;
    const buckets=new Map();
    items.forEach(item=>{
      const row=rowForItem(item,date);const code=codeOf(row)||itemLabel(item);const id=roomGroup(code);
      item.dataset.v483PositionCode=code;
      const node=item.querySelector('.v434-position-code');if(node){node.dataset.v483PositionCode=code;node.dataset.v483Date=date;}
      if(!buckets.has(id))buckets.set(id,[]);buckets.get(id).push(item);
    });
    holder.innerHTML='';
    GROUPS.forEach(g=>{const list=buckets.get(g.id)||[];if(list.length)holder.appendChild(buildGroup(g.id,list));});
    card.dataset.v483Date=date;
    card.dataset.v483Authoritative='1';
  }
  function fixDashboard(root=document){const d=selectedDashboardDate();root.querySelectorAll?.('[data-v434-daytime-positions]').forEach(card=>fixDashboardCard(card,d));}

  // Popup: map by the actual item code, not by rendered-array index.
  function splitDuties(v){
    const source=txt(v).replace(/\r/g,'\n');if(!source)return[];
    let parts=source.split(/\n+|[•;]|,(?=\s|$)/).map(txt).filter(Boolean);
    if(parts.length<2)parts=source.split(/\s+และ(?=การ|งาน|ทำ|ตรวจ|รับ|บันทึก|ดูแล|แจ้ง|นำ|จ่าย|เตรียม|ปั่น)/).map(txt).filter(Boolean);
    return [...new Set((parts.length?parts:[source]).map(x=>x.replace(/^[\-–—•\s]+/,'').trim()).filter(Boolean))].slice(0,3);
  }
  function popupRow(code,date){const k=key(code);return rowsForDate(date).find(r=>key(codeOf(r))===k||key(labelOf(r))===k)||{position_code:code,work_date:date};}
  function displayGroup(code){return groupInfo(roomGroup(code));}
  function breakLabel(v){const s=txt(v)||'-';return /^\d{1,2}:\d{2}$/.test(s)?`${s} น.`:s;}
  let slotRefreshPromise=null,slotRefreshedAt=0;
  function refreshDashboardSlot(code,date){
    if(slotRefreshPromise || Date.now()-slotRefreshedAt<20000)return;
    const load=window.cnmiV224?.loadDbConfigs;
    if(typeof load!=='function')return;
    slotRefreshedAt=Date.now();
    slotRefreshPromise=Promise.allSettled([
      Promise.resolve().then(()=>load(true)),
      typeof window.cnmiV273?.loadSlotSettings==='function'
        ?Promise.resolve().then(()=>window.cnmiV273.loadSlotSettings(normDate(date).slice(0,7),true))
        :Promise.resolve()
    ]).then(()=>{
      const visible=document.querySelector('.v483-position-modal');
      if(!visible||txt(visible.dataset.v483Code)!==txt(code)||txt(visible.dataset.v483Date)!==txt(date))return;
      if(document.getElementById('modal')?.classList?.contains('hidden'))return;
      if(visible.classList.contains('v435-position-full-modal'))showFull(code,date);
      else showSummary(code,date);
    }).catch(err=>console.warn('[V658] Slot refresh:',err))
      .finally(()=>{slotRefreshPromise=null;});
  }
  function showSummary(code,date){
    const row=popupRow(code,date),meta=authoritativeMeta(row,date),g=displayGroup(code),duties=splitDuties(meta.job_desc);
    showModal(`<div class="v435-position-summary-modal v483-position-modal" data-v483-code="${esc(code)}" data-v483-date="${esc(date)}"><div class="v435-modal-heading"><div><h2>${esc(labelOf(row)||code)}</h2><span class="v435-zone-badge" data-v471-group="${esc(g.id)}">${esc(g.label)}</span></div></div><section class="v435-main-duty-box"><h3>หน้าที่หลัก</h3><ul>${duties.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="v435-break-row"><span>เวลาพัก</span><b>${esc(breakLabel(meta.break_time))}</b></div><small class="hint" data-v658-source="${esc(meta.sourceV483)}">${esc(meta.sourceLabel||'')}</small></section><button type="button" class="soft-btn v435-full-detail-btn" data-v483-full-detail>ดูคำอธิบายตำแหน่งฉบับเต็ม</button></div>`,{small:true});
    refreshDashboardSlot(code,date);
  }
  function showFull(code,date){
    const row=popupRow(code,date),meta=authoritativeMeta(row,date),g=displayGroup(code);
    showModal(`<div class="v435-position-full-modal v483-position-modal" data-v483-code="${esc(code)}" data-v483-date="${esc(date)}"><div class="v435-modal-heading"><div><h2>${esc(labelOf(row)||code)}</h2><span class="v435-zone-badge" data-v471-group="${esc(g.id)}">${esc(g.label)}</span></div></div><div class="v435-full-meta-grid"><div><small>เวลาพัก</small><b>${esc(breakLabel(meta.break_time))}</b></div><div><small>ผู้ปฏิบัติหลัก / เงื่อนไข</small><b>${esc(meta.main_rule||'-')}</b></div></div><section class="v435-full-duty-box"><h3>รายละเอียดหน้าที่ที่ต้องทำ</h3><p>${esc(meta.job_desc||'-')}</p><small class="hint" data-v658-source="${esc(meta.sourceV483)}">${esc(meta.sourceLabel||'')}</small></section><button type="button" class="soft-btn v435-back-summary-btn" data-v483-back-summary>กลับหน้าที่หลัก</button></div>`,{small:true});
  }

  // Window capture runs before the older document-level V435 listener.
  window.addEventListener('click',event=>{
    const node=event.target?.closest?.('.v434-position-code[data-v435-position-open],.v434-position-code[data-v483-position-code]');
    if(node){
      const item=node.closest('.v434-position-item');const date=txt(node.dataset.v483Date)||selectedDashboardDate();const row=rowForItem(item,date);const code=codeOf(row)||txt(node.dataset.v483PositionCode)||itemLabel(item);
      if(code){event.preventDefault();event.stopImmediatePropagation();showSummary(code,date);return;}
    }
    const full=event.target?.closest?.('[data-v483-full-detail]');
    if(full){const modal=full.closest('.v483-position-modal');if(modal){event.preventDefault();event.stopImmediatePropagation();showFull(modal.dataset.v483Code,modal.dataset.v483Date);return;}}
    const back=event.target?.closest?.('[data-v483-back-summary]');
    if(back){const modal=back.closest('.v483-position-modal');if(modal){event.preventDefault();event.stopImmediatePropagation();showSummary(modal.dataset.v483Code,modal.dataset.v483Date);return;}}
  },true);
  window.addEventListener('keydown',event=>{
    if(event.key!=='Enter'&&event.key!==' ')return;
    const node=event.target?.closest?.('.v434-position-code[data-v435-position-open],.v434-position-code[data-v483-position-code]');if(!node)return;
    const item=node.closest('.v434-position-item'),date=txt(node.dataset.v483Date)||selectedDashboardDate(),row=rowForItem(item,date),code=codeOf(row)||txt(node.dataset.v483PositionCode)||itemLabel(item);
    if(code){event.preventDefault();event.stopImmediatePropagation();showSummary(code,date);}
  },true);

  // Mobile route hardening for the two Staff position pages (+ Admin monthly page).
  let navigating=false;
  async function navigatePosition(page){
    if(navigating)return;navigating=true;
    try{
      if(S())S().page=page;
      const sidebar=document.getElementById('sidebar');if(sidebar)sidebar.classList.remove('open');
      document.body.classList.remove('sidebar-open');
      await refreshMasters(true);
      try{if(typeof window.renderPage==='function')window.renderPage();else if(typeof renderPage==='function')renderPage();}catch(err){console.error(`[${VERSION}] render ${page}`,err);}
      window.scrollTo?.({top:0,left:0,behavior:'auto'});
    }finally{navigating=false;}
  }
  window.addEventListener('click',event=>{
    const nav=event.target?.closest?.('[data-page="positions"],[data-page="positionMonthView"],[data-page="positionMonth"],[data-nav="positions"]');
    if(!nav)return;
    let page=txt(nav.dataset.page||nav.dataset.nav);if(page==='positions'||page==='positionMonthView'||page==='positionMonth'){
      event.preventDefault();event.stopImmediatePropagation();navigatePosition(page);
    }
  },true);

  let queued=false;
  function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;patchMetadataApi();fixDashboard(document);});}
  const observer=window.cnmiPerf.observe("patch-v483-position-master-authoritative-nav-fix.js",queue);observer.observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',()=>{refreshMasters(false).then(queue);queue();},{once:true});
  window.addEventListener('pageshow',()=>{refreshMasters(false).then(queue);});
  setTimeout(()=>refreshMasters(false).then(queue),500);

  const style=document.createElement('style');style.id='cnmi-v483-position-master-authoritative-nav-fix';style.textContent=`
    .v483-room-group[data-v483-group="specimen-issue"]{border-top-color:#60a5fa!important;background:#f8fbff!important}
    .v483-room-group[data-v483-group="blood-bank"]{border-top-color:#f59e0b!important;background:#fffdf8!important}
    .v483-room-group[data-v483-group="component-prep"]{border-top-color:#8b5cf6!important;background:#fcfaff!important}
    .v483-room-group[data-v483-group="donor-room"]{border-top-color:#22c55e!important;background:#f9fefb!important}
    @media(max-width:820px){.nav-btn[data-page="positions"],.nav-btn[data-page="positionMonthView"],.nav-btn[data-page="positionMonth"]{touch-action:manipulation;pointer-events:auto!important}}
  `;document.head.appendChild(style);

  window.cnmiV483={version:VERSION,refreshMasters,masterFor,authoritativeMeta,configuredSlotContext,configuredSlotFor,roomGroup,fixDashboard,navigatePosition};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v483-position-master-authoritative-nav-fix.js", error); }
;
