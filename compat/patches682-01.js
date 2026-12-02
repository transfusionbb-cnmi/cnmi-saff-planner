/* CNMI Staff Planner v682 | ordered patch bundle, preserving patch isolation.
 * Original patch files retained for debugging and rollback.
 * Individual patch failures are isolated so later patches still initialize.
 */

/* ===== BEGIN patch-v570-admin-temp-password-edge.js ===== */
try {
/* V570 Admin temporary password reset via Supabase Edge Function
   - Replaces email reset/default-password actions with one "ตั้ง / รีเซ็ตรหัส" action.
   - Admin chooses a temporary password (>= 8 chars) and confirms it.
   - Calls Supabase Edge Function; service_role never exists in frontend.
   - Target profile is forced to choose a private password on next login.
   - Password values are never written to Audit Log.
*/
(function(){
  'use strict';
  const VERSION = 'V570_ADMIN_TEMP_PASSWORD_EDGE';
  const FN = 'admin-set-temp-password';

  function esc(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }

  const prevUsers = window.renderUsersPage || (typeof renderUsersPage === 'function' ? renderUsersPage : null);
  if (prevUsers) {
    const wrapped = function renderUsersPageV570(){
      let html = String(prevUsers.apply(this, arguments) || '');
      html = html.replace(/<button\b[^>]*data-reset-user-email="[^"]*"[^>]*>[^<]*<\/button>/gi, '');
      html = html.replace(/<button\b[^>]*data-reset-default-password-staff="[^"]*"[^>]*>[^<]*<\/button>/gi, '');
      html = html.replace(/<div class="user-password-actions">/gi,
        '<div class="user-password-actions"><button class="tiny-btn v570-password-btn" data-v570-temp-password-staff="__V570_STAFF_ID__" type="button">ตั้ง / รีเซ็ตรหัส</button>');
      html = html.replace(/data-v570-temp-password-staff="__V570_STAFF_ID__"/g, function(){ return 'data-v570-temp-password-staff=""'; });
      // Fill each button from its surrounding card's data-staff-row after DOM render.
      return html;
    };
    try { window.renderUsersPage = renderUsersPage = wrapped; } catch (_) { window.renderUsersPage = wrapped; }
  }

  function hydrateButtons(root=document){
    root.querySelectorAll('.admin-user-card[data-staff-row]').forEach(card => {
      const btn = card.querySelector('[data-v570-temp-password-staff]');
      if (btn) btn.dataset.v570TempPasswordStaff = card.getAttribute('data-staff-row') || '';
      card.querySelectorAll('[data-reset-user-email],[data-reset-default-password-staff]').forEach(x => x.remove());
    });
  }

  function openResetModal(staffId){
    if (!(typeof isAdmin === 'function' && isAdmin())) return showToast('เฉพาะ Admin เท่านั้น', { tone:'error' });
    const staff = (state.staff || []).find(s => String(s.id) === String(staffId));
    if (!staff) return showToast('ไม่พบข้อมูลเจ้าหน้าที่', { tone:'error' });
    const name = staff.nickname || staff.full_name || staff.email || 'เจ้าหน้าที่';
    showModal(`<div class="v570-reset-box v573-reset-box">
      <h2>ตั้ง / รีเซ็ตรหัสชั่วคราว</h2>
      <p class="hint">${esc(name)}${staff.email ? ` • ${esc(staff.email)}` : ''}</p>
      <p class="v570-reset-note">Admin กำหนดรหัสชั่วคราวให้น้องใช้ Login ครั้งถัดไป หลัง Login ระบบจะบังคับให้น้องตั้งรหัสส่วนตัวใหม่ และ Admin จะไม่เห็นรหัสส่วนตัวนั้น</p>
      <form id="v570TempPasswordForm" data-staff-id="${esc(staff.id)}" class="v573-password-form">
        <label>รหัสชั่วคราว
          <div class="v570-password-row"><input id="v570TempPassword" name="temp_password" type="password" minlength="8" autocomplete="new-password" placeholder="อย่างน้อย 8 ตัวอักษร" required><button type="button" class="ghost-btn v570-eye" data-v570-toggle="#v570TempPassword">ดู</button></div>
        </label>
        <label>ยืนยันรหัสชั่วคราว
          <div class="v570-password-row"><input id="v570TempPassword2" name="temp_password2" type="password" minlength="8" autocomplete="new-password" placeholder="พิมพ์รหัสเดิมอีกครั้ง" required><button type="button" class="ghost-btn v570-eye" data-v570-toggle="#v570TempPassword2">ดู</button></div>
        </label>
        <div class="confirm-actions"><button type="button" class="ghost-btn" data-v570-cancel>ยกเลิก</button><button type="submit" class="primary-btn">ตั้ง / รีเซ็ตรหัส</button></div>
      </form>
      <p class="hint v573-audit-hint">Audit Log จะเก็บเฉพาะว่าใครรีเซ็ตบัญชีใครและเวลาใด — ไม่บันทึกรหัสผ่าน</p>
    </div>`, { className:'modal-v570-password modal-v573-password' });
    requestAnimationFrame(() => document.getElementById('v570TempPassword')?.focus());
  }

  async function submitReset(form){
    const fd = new FormData(form);
    const password = String(fd.get('temp_password') || '');
    const password2 = String(fd.get('temp_password2') || '');
    const staffId = String(form.dataset.staffId || '');
    if (password.length < 8) return showToast('รหัสชั่วคราวต้องอย่างน้อย 8 ตัวอักษร', { tone:'error' });
    if (password !== password2) return showToast('รหัสชั่วคราวทั้ง 2 ช่องไม่ตรงกัน', { tone:'error' });
    if (!staffId) return showToast('ไม่พบเจ้าหน้าที่', { tone:'error' });

    setBusy(true, 'กำลังตั้งรหัสชั่วคราว');
    try {
      const { data, error } = await sb.functions.invoke(FN, {
        body: { staff_id: staffId, temp_password: password }
      });
      if (error) {
        let detail = '';
        try {
          const payload = error.context && typeof error.context.json === 'function' ? await error.context.json() : null;
          detail = payload?.message || '';
        } catch (_) {}
        throw new Error(detail || error.message || 'Edge Function ทำรายการไม่สำเร็จ');
      }
      if (!data || data.ok === false) throw new Error(data?.message || 'ตั้ง/รีเซ็ตรหัสไม่สำเร็จ');
      closeModal();
      await loadAllData();
      renderPage();
      showToast(data.warning || 'ตั้งรหัสชั่วคราวแล้ว เจ้าหน้าที่จะถูกบังคับให้ตั้งรหัสส่วนตัวใหม่เมื่อ Login');
    } catch (err) {
      const msg = err?.context?.message || err?.message || 'ตั้ง/รีเซ็ตรหัสไม่สำเร็จ';
      showToast(msg, { tone:'error' });
    } finally { setBusy(false); }
  }

  document.addEventListener('click', function(e){
    const btn = e.target?.closest?.('[data-v570-temp-password-staff]');
    if (btn) { e.preventDefault(); e.stopPropagation(); openResetModal(btn.dataset.v570TempPasswordStaff); return; }
    const toggle = e.target?.closest?.('[data-v570-toggle]');
    if (toggle) {
      e.preventDefault();
      const input = document.querySelector(toggle.dataset.v570Toggle || '');
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      toggle.textContent = showing ? 'ดู' : 'ซ่อน';
      return;
    }
    if (e.target?.closest?.('[data-v570-cancel]')) { e.preventDefault(); closeModal(); }
  }, true);

  document.addEventListener('submit', function(e){
    if (e.target?.id !== 'v570TempPasswordForm') return;
    e.preventDefault(); e.stopPropagation();
    submitReset(e.target);
  }, true);

  const observer = window.cnmiPerf.observe("patch-v570-admin-temp-password-edge.js",() => hydrateButtons(document));
  observer.observe(document.documentElement, { childList:true, subtree:true });
  document.addEventListener('DOMContentLoaded', () => hydrateButtons(document));
  setTimeout(() => hydrateButtons(document), 0);

  // Improve Audit Log wording for V570 entries without ever exposing a password.
  const oldActionLabel = window.auditActionLabel || (typeof auditActionLabel === 'function' ? auditActionLabel : null);
  if (oldActionLabel) {
    const nextActionLabel = function(a){
      if (a?.table_name === 'auth' && String(a?.action || '').toUpperCase() === 'ADMIN_PASSWORD_RESET') return 'Admin ตั้ง/รีเซ็ตรหัสชั่วคราว';
      return oldActionLabel(a);
    };
    try { window.auditActionLabel = auditActionLabel = nextActionLabel; } catch (_) { window.auditActionLabel = nextActionLabel; }
  }
  const oldSummary = window.auditSummary || (typeof auditSummary === 'function' ? auditSummary : null);
  if (oldSummary) {
    const nextSummary = function(a){
      if (a?.table_name === 'auth' && String(a?.action || '').toUpperCase() === 'ADMIN_PASSWORD_RESET') {
        const n = a.new_data || {};
        return `ตั้ง/รีเซ็ตรหัสชั่วคราวให้ ${n.target_name || n.target_email || 'เจ้าหน้าที่'}${n.at ? ' เมื่อ ' + formatThaiDateTime(n.at) : ''} (ไม่เก็บรหัสผ่าน)`;
      }
      return oldSummary(a);
    };
    try { window.auditSummary = auditSummary = nextSummary; } catch (_) { window.auditSummary = nextSummary; }
  }

  window.cnmiPerf.bootLog("app-patches-v682.js",`${VERSION} loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v570-admin-temp-password-edge.js failed",__cnmiPatchError); }
/* ===== END patch-v570-admin-temp-password-edge.js ===== */

/* ===== BEGIN patch-v572-leave-overlap-guard.js ===== */
try {
/* CNMI Staff Planner — V572
   Prevent duplicate / overlapping leave requests for the same staff member.
   - Checks fresh Supabase data before save (not only local state).
   - Ignores cancelled/rejected/inactive rows and the row currently being edited.
   - Full-day conflicts with any period; AM conflicts with AM/full; PM conflicts with PM/full.
   - "ไม่รับเวร" is checked against "ไม่รับเวร" only, so a later real leave is not blocked by a preference row.
   - Uses the centered V569 alert surface; no password/secrets and no SQL changes.
*/
(() => {
  'use strict';
  if (window.__CNMI_V572_LEAVE_OVERLAP_GUARD__) return;
  window.__CNMI_V572_LEAVE_OVERLAP_GUARD__ = true;

  const VERSION = 'V572';

  function S(){ try { return (typeof state !== 'undefined' && state) ? state : (window.state || {}); } catch (_) { return window.state || {}; } }
  function txt(v){ return String(v ?? '').trim(); }
  function dateKey(v){ return txt(v).slice(0,10); }
  function isAdminSafe(){ try { return typeof isAdmin === 'function' ? !!isAdmin() : false; } catch (_) { return false; } }
  function currentStaffSafe(){ try { return typeof currentStaffId === 'function' ? currentStaffId() : S()?.profile?.id; } catch (_) { return S()?.profile?.id; } }
  function staffNameSafe(id){
    const p=(S().staff||[]).find(x=>String(x?.id||'')===String(id||''));
    return txt(p?.nickname||p?.nick_name||p?.full_name||p?.display_name)||'เจ้าหน้าที่';
  }
  function displayType(row){
    const raw=txt(row?.type||row?.leave_type||'ลา').split(':::')[0].trim();
    return raw==='ลาพักร้อน'?'ลาพักผ่อน':(raw||'ลา');
  }
  function finalInactive(row){
    try { if (typeof isLeaveFinalInactive === 'function') return !!isLeaveFinalInactive(row); } catch (_) {}
    const st=txt(row?.status).toLowerCase();
    return ['cancelled','canceled','deleted','inactive','void','rejected'].includes(st) || ['ยกเลิกแล้ว','ลบทิ้ง','ไม่อนุมัติ'].includes(txt(row?.status));
  }
  function category(type){ return txt(type).split(':::')[0].trim()==='ไม่รับเวร' ? 'no-duty' : 'leave'; }
  function period(raw){
    const p=txt(raw||'เต็มวัน').toLowerCase();
    if (!p || /เต็มวัน|full/.test(p)) return 'full';
    if (/ครึ่งเช้า|ช่วงเช้า|เช้า|morning|\bam\b/.test(p)) return 'am';
    if (/ครึ่งบ่าย|ช่วงบ่าย|บ่าย|afternoon|\bpm\b/.test(p)) return 'pm';
    // Unknown/legacy periods are treated conservatively to avoid accidental duplicate leave.
    return 'full';
  }
  function periodsConflict(a,b){
    const x=period(a), y=period(b);
    return x==='full'||y==='full'||x===y;
  }
  function rangesOverlap(aStart,aEnd,bStart,bEnd){
    const as=dateKey(aStart), ae=dateKey(aEnd||aStart), bs=dateKey(bStart), be=dateKey(bEnd||bStart);
    return !!as&&!!ae&&!!bs&&!!be&&as<=be&&bs<=ae;
  }
  function thaiPeriod(raw){ const p=period(raw); return p==='am'?'ครึ่งเช้า':p==='pm'?'ครึ่งบ่าย':'เต็มวัน'; }
  function thaiDate(s){
    try { if (typeof formatThaiDate === 'function') return formatThaiDate(s); } catch (_) {}
    return dateKey(s)||'-';
  }
  function showCentered(message){
    try { window.alert(message); }
    catch (_) { try { if (typeof showToast === 'function') showToast(message,{tone:'error'}); } catch (_) {} }
  }

  async function freshRows(staffId,start,end){
    const client=(()=>{ try { return (typeof sb !== 'undefined' && sb) ? sb : window.sb; } catch (_) { return window.sb; } })();
    if (!client?.from) return Array.isArray(S().leaves)?S().leaves:[];
    try {
      const q=await client.from('leave_requests')
        .select('id,staff_id,type,start_date,end_date,leave_period,status,cancellation_requested,created_at')
        .eq('staff_id',staffId)
        .lte('start_date',end)
        .gte('end_date',start)
        .order('start_date',{ascending:true});
      if (!q?.error && Array.isArray(q?.data)) return q.data;
      console.warn(`[${VERSION}] fresh overlap query failed; using loaded state`,q?.error);
    } catch (error) { console.warn(`[${VERSION}] fresh overlap query exception; using loaded state`,error); }
    return Array.isArray(S().leaves)?S().leaves:[];
  }

  async function findConflict(form){
    if (!form) return null;
    const fd=new FormData(form);
    const staffId=String(isAdminSafe()?(fd.get('staff_id')||currentStaffSafe()):currentStaffSafe()||'');
    const type=txt(fd.get('type'));
    const start=dateKey(fd.get('start_date'));
    const end=dateKey(fd.get('end_date')||start);
    const leavePeriod=txt(fd.get('leave_period')||'เต็มวัน');
    if (!staffId||!type||!start||!end||end<start) return null;
    const editId=String(S().editingLeaveId||'');
    const wantedCategory=category(type);
    const rows=await freshRows(staffId,start,end);
    return rows.find(row => {
      if (!row || String(row.staff_id||'')!==staffId) return false;
      if (editId && String(row.id||'')===editId) return false;
      if (finalInactive(row)) return false;
      if (category(row.type)!==wantedCategory) return false;
      if (!rangesOverlap(start,end,row.start_date,row.end_date)) return false;
      return periodsConflict(leavePeriod,row.leave_period);
    }) || null;
  }

  function conflictMessage(form,row){
    const fd=new FormData(form);
    const staffId=String(isAdminSafe()?(fd.get('staff_id')||currentStaffSafe()):currentStaffSafe()||'');
    const name=staffNameSafe(staffId);
    const range=dateKey(row.start_date)===dateKey(row.end_date||row.start_date)
      ? thaiDate(row.start_date)
      : `${thaiDate(row.start_date)} – ${thaiDate(row.end_date)}`;
    return `พบรายการลาซ้ำซ้อน\n\n${name} มีรายการ “${displayType(row)}” อยู่แล้ว\nวันที่ ${range}\nช่วง ${thaiPeriod(row.leave_period)}\n\nระบบยังไม่บันทึกรายการใหม่ เพื่อป้องกันการลาซ้ำ กรุณาตรวจประวัติการลาก่อนค่ะ`;
  }

  function install(){
    let base=null;
    try { base=window.saveLeave||(typeof saveLeave==='function'?saveLeave:null); } catch (_) { base=window.saveLeave||null; }
    if (typeof base!=='function' || base.__v572LeaveOverlapGuard) return false;
    const wrapped=async function saveLeaveV572(form){
      try {
        const conflict=await findConflict(form);
        if (conflict){ showCentered(conflictMessage(form,conflict)); return; }
      } catch (error) {
        // Do not break leave saving if the pre-check itself encounters an unexpected client-side issue.
        console.error(`[${VERSION}] overlap pre-check failed`,error);
      }
      return base.apply(this,arguments);
    };
    wrapped.__v572LeaveOverlapGuard=true;
    try { window.saveLeave=wrapped; saveLeave=wrapped; } catch (_) { window.saveLeave=wrapped; }
    return true;
  }

  let tries=0;
  const timer=setInterval(()=>{ tries+=1; if(install()||tries>80) clearInterval(timer); },50);
  install();

  function versionChip(){
    try { document.querySelectorAll('.v520-version-chip,.v542-version-chip,.v524-version-chip').forEach(chip=>{ chip.textContent !== 'v711' && (chip.textContent='v711'); chip.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (chip.title='Staff Planner v711 · Performance & Modular Runtime'); }); } catch (_) {}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',versionChip,{once:true}); else versionChip();
  window.addEventListener('pageshow',versionChip);

  window.cnmiV572LeaveOverlapGuard={version:VERSION,findConflict,periodsConflict,rangesOverlap};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] duplicate leave overlap guard loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v572-leave-overlap-guard.js failed",__cnmiPatchError); }
/* ===== END patch-v572-leave-overlap-guard.js ===== */

/* ===== BEGIN patch-v573-ot-admin-extra-navigation.js ===== */
try {
/* CNMI Staff Planner V573 — OT Admin Extra Submenu Navigation Hard Fix
 * Handles the three nested "ขอ OT เพิ่มแทนเจ้าหน้าที่" choices at WINDOW capture phase
 * before older document-level navigation handlers can restore a stale section.
 * Navigation only; no OT/HR calculation or database changes.
 */
(function(){
  'use strict';
  if(window.__CNMI_V573_OT_ADMIN_EXTRA_NAV__) return;
  window.__CNMI_V573_OT_ADMIN_EXTRA_NAV__=true;
  const VERSION='V573_OT_ADMIN_EXTRA_NAV';
  const VALID=new Set(['work','adjustment','activity']);
  function S(){try{return window.state||(typeof state!=='undefined'?state:{});}catch(_){return {};}}
  function admin(){try{return typeof isAdmin==='function'&&isAdmin();}catch(_){return false;}}
  function month(){
    const s=S();
    const v=String(s.otMenuMonthV369||s.otSourceMonthV241||s.otMoneyMonthV241||'').slice(0,7);
    return /^\d{4}-\d{2}$/.test(v)?v:'';
  }
  function go(mode){
    if(!admin()||!VALID.has(mode)) return;
    const s=S();
    s.page='ot';
    s.otMenuV369='admin-extra';
    s.otGroupV522='ot';
    s.v527ExtraMode=mode;
    try{
      sessionStorage.setItem('cnmi-v528-admin-extra-mode',mode);
      sessionStorage.setItem('cnmi-v528-admin-extra-open','1');
      sessionStorage.setItem('cnmi-v523-ot-open','1');
      sessionStorage.setItem('cnmi-sidebar-tree-open-id','ot');
    }catch(_){ }
    const qs=new URLSearchParams();
    qs.set('section','request-extra');
    const m=month(); if(m) qs.set('month',m);
    qs.set('mode',mode);
    const target='#/ot?'+qs.toString();
    try{history.pushState({cnmiV573:true},'',target);}catch(_){location.hash=target;}
    try{if(typeof renderPage==='function')renderPage();else window.renderPage?.();}catch(_){ }
    try{window.dispatchEvent(new CustomEvent('cnmi:sidebar-tree-open',{detail:{id:'ot'}}));}catch(_){ }
    const sidebar=document.getElementById('sidebar');
    if(sidebar&&window.matchMedia('(max-width:820px)').matches){sidebar.classList.remove('open');document.body.classList.remove('sidebar-open');}
    setTimeout(()=>{
      try{
        if(String(location.hash||'')!==target) history.replaceState({cnmiV573:true},'',target);
        document.querySelectorAll('[data-v528-extra-mode]').forEach(b=>{
          const yes=b.dataset.v528ExtraMode===mode;
          b.classList.toggle('active',yes);b.setAttribute('aria-current',yes?'page':'false');
        });
      }catch(_){ }
    },0);
  }
  window.addEventListener('click',function(e){
    const btn=e.target?.closest?.('[data-v528-extra-mode]');
    if(!btn) return;
    const mode=String(btn.dataset.v528ExtraMode||'');
    if(!VALID.has(mode)||!admin()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    go(mode);
  },true);
  window.cnmiPerf.bootLog("app-patches-v682.js",'['+VERSION+'] loaded');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v573-ot-admin-extra-navigation.js failed",__cnmiPatchError); }
/* ===== END patch-v573-ot-admin-extra-navigation.js ===== */

/* ===== BEGIN patch-v574-multi-trade-hr-normalization.js ===== */
try {
/* CNMI Staff Planner V574
   Fix combined OT rows that contain more than one purchased duty on the same day.
   Previous V356 logic selected only one completed trade, so a 24-hour combined row
   could use the money from only one purchased shift (e.g. 2,560 / 130 = 19.69 HR h).
   V574 aggregates every distinct completed trade represented by that OT row and
   sums each trade's own converted HR hours. No database schema change required.
*/
(function(){
  'use strict';
  const VERSION='V574_MULTI_TRADE_HR_NORMALIZATION';
  if(window.__CNMI_V574_MULTI_TRADE_HR_NORMALIZATION__) return;
  window.__CNMI_V574_MULTI_TRADE_HR_NORMALIZATION__=true;

  function S(){ try{return state;}catch(_){return window.state||{};} }
  function round2(v){ const n=Number(v||0); return Number.isFinite(n)?Math.round(n*100)/100:0; }
  function normDate(v){ try{return normalizeDateKey(v);}catch(_){return String(v||'').slice(0,10);} }
  function staffRec(id){ return (S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||{}; }
  function isTang(id){ const s=staffRec(id); return String(s.nickname||'').trim()==='แตง'||/(^|\s)แตง($|\s)/.test(`${s.nickname||''} ${s.full_name||''}`.trim()); }
  function rateType(staffId,code){
    try{ const t=dutyStaffTypeForRate(staffId,code); if(t) return t==='เคิก'?'เคิก':'MT'; }catch(_){}
    const s=staffRec(staffId);
    if(isTang(staffId)&&['ช3A','ช3B','ช4','ช4A','ช4B'].includes(String(code||''))) return 'MT';
    return String(s.staff_type||s.type||'').trim()==='เคิก'?'เคิก':'MT';
  }
  function isHoliday(d){ try{return !!isHolidayDate(d);}catch(_){return false;} }
  function rateForType(type,date){ return type==='เคิก'?(isHoliday(date)?120:90):(isHoliday(date)?160:130); }
  function marker(note,key){ const m=String(note||'').match(new RegExp(`\\[${key}=([^\\]]+)\\]`,'i')); return m?String(m[1]||'').trim():''; }
  function assignmentById(id){ return (S().rosterAssignments||[]).find(a=>String(a?.id||'')===String(id||''))||null; }
  function assignmentForTrade(trade){
    const real=assignmentById(trade?.from_assignment_id);
    if(real) return real;
    const date=marker(trade?.note,'SELL_DATE');
    const code=marker(trade?.note,'SELL_DUTY');
    if(!date||!code) return null;
    return {id:trade?.from_assignment_id||`note:${date}:${code}`,duty_date:date,duty_code:code,staff_id:trade?.requester_id||''};
  }
  function attendanceLike(row){ return /ยืนยัน(?:อยู่)?เวร|อยู่เวรตามตาราง|รับช่วง/i.test(`${row?.reason||''} ${row?.note||''}`); }
  function effectiveRow(row){
    if(!attendanceLike(row)) return row;
    try{ const fn=window.cnmiV221DutyOt?.correctedOtRow; return typeof fn==='function'?(fn(row)||row):row; }catch(_){ return row; }
  }
  function codeOf(a){ return String(a?.duty_code||a?.shift_type||'').trim(); }
  function sellHours(trade,a){
    const marker=Number(String(trade?.note||'').match(/\[SELL_HOURS=(\d+(?:\.\d+)?)\]/i)?.[1]||0);
    if(Number.isFinite(marker)&&marker>0) return marker;
    try{ const h=Number(shiftPaymentHoursForCode(a?.duty_date,a?.duty_code)); if(h>0)return h; }catch(_){}
    try{ const h=Number(dutyHoursForCode(a?.duty_date,a?.duty_code)); if(h>0)return h; }catch(_){}
    return 0;
  }
  function paidType(trade,a){
    const mode=String(trade?.rate_mode||'receiver');
    if(mode==='mt') return 'MT';
    if(mode==='kerk') return 'เคิก';
    if(mode==='owner') return rateType(trade?.requester_id,codeOf(a));
    if(mode==='receiver') return rateType(trade?.receiver_id,codeOf(a));
    return 'กำหนดเอง';
  }
  function amountFor(trade,a,hours){
    const saved=Number(trade?.amount_from);
    const mode=String(trade?.rate_mode||'receiver');
    if(Number.isFinite(saved)&&(saved>0||mode==='custom')) return round2(Math.max(0,saved));
    const type=paidType(trade,a);
    if(type==='กำหนดเอง') return 0;
    return round2(hours*rateForType(type,a?.duty_date));
  }
  function completedTradesForRow(row){
    const sid=String(row?.staff_id||'');
    const date=normDate(row?.work_date);
    if(!sid||!date) return [];
    const out=[];
    const seen=new Set();
    (S().tradeRequests||[]).forEach(trade=>{
      if(String(trade?.status||'')!=='completed') return;
      if(String(trade?.receiver_id||'')!==sid) return;
      const a=assignmentForTrade(trade);
      if(!a||normDate(a?.duty_date)!==date) return;
      const key=String(trade?.id||`${trade?.from_assignment_id}|${trade?.receiver_id}|${trade?.requester_id}|${trade?.note||''}`);
      if(seen.has(key)) return;
      seen.add(key);
      const sold=round2(sellHours(trade,a));
      if(sold<=0) return;
      out.push({trade,assignment:a,soldHours:sold});
    });
    return out;
  }

  function install(){
    const api=window.v190HrRateNormalization;
    if(!api||typeof api.otNormalizationBreakdown190!=='function') return false;
    if(api.otNormalizationBreakdown190.__v574Wrapped) return true;
    const previous=api.otNormalizationBreakdown190;
    const wrapped=function(row){
      let base;
      const workRow=effectiveRow(row);
      try{ base=previous(workRow); }catch(err){ console.warn(`[${VERSION}] previous breakdown`,err); return previous(row); }
      try{
        const actual=round2(Number(base?.actualHours||0));
        if(actual<=0) return base;
        const matches=completedTradesForRow(workRow);
        if(matches.length<2) return base;

        const totalSold=round2(matches.reduce((s,x)=>s+x.soldHours,0));
        // Canonical attendance rows can be stale legacy rows (for example the DB row still says 8 h)
        // while the Staff view already represents multiple received segments in the same day.
        // Aggregate only when either hours already match OR the attendance text explicitly says รับช่วง.
        const receivedCombined=attendanceLike(workRow)&&/รับช่วง/i.test(`${workRow?.reason||''} ${workRow?.note||''}`)&&totalSold>actual+0.25;
        if(Math.abs(totalSold-actual)>0.25&&!receivedCombined) return base;
        const combinedActual=receivedCombined?totalSold:actual;

        const segments=[];
        let hrTotal=0, amountTotal=0;
        for(const item of matches){
          const {trade,assignment,soldHours}=item;
          const code=codeOf(assignment);
          const receiverType=rateType(trade.receiver_id,code);
          const receiverBase=receiverType==='เคิก'?90:130;
          const amount=amountFor(trade,assignment,soldHours);
          const claimHours=receiverBase>0?round2(amount/receiverBase):soldHours;
          hrTotal=round2(hrTotal+claimHours);
          amountTotal=round2(amountTotal+amount);
          segments.push({
            actualHours:soldHours,
            hrHours:claimHours,
            shiftType:code||'-',
            rateType:receiverType,
            sourceRateType:paidType(trade,assignment),
            normalRate:receiverBase,
            appliedRate:soldHours>0?round2(amount/soldHours):0,
            isHoliday:isHoliday(assignment?.duty_date),
            tradeId:trade?.id||'',
            assignmentId:assignment?.id||''
          });
        }

        return {
          ...base,
          actualHours:combinedActual,
          hrHours:hrTotal,
          segments,
          rateType:[...new Set(segments.map(s=>s.rateType))].join('/')||base?.rateType,
          isHoliday:segments.some(s=>s.isHoliday),
          tradeInfo:{
            aggregate:true,
            count:matches.length,
            actualHours:combinedActual,
            soldHours:totalSold,
            amount:amountTotal,
            claimHours:hrTotal,
            trades:matches.map((m,i)=>({
              trade:m.trade,
              assignment:m.assignment,
              soldHours:m.soldHours,
              amount:segments[i]?.appliedRate*m.soldHours,
              claimHours:segments[i]?.hrHours
            }))
          },
          isTradeRate:true,
          multiTrade:true
        };
      }catch(err){
        console.warn(`[${VERSION}] aggregate fallback`,err);
        return base;
      }
    };
    wrapped.__v574Wrapped=true;
    wrapped.__v574Previous=previous;
    api.otNormalizationBreakdown190=wrapped;
    window.v574MultiTradeHrNormalization={version:VERSION,completedTradesForRow};
    return true;
  }

  if(!install()){
    let tries=0;
    const timer=setInterval(()=>{ tries++; if(install()||tries>100)clearInterval(timer); },100);
  }
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v574-multi-trade-hr-normalization.js failed",__cnmiPatchError); }
/* ===== END patch-v574-multi-trade-hr-normalization.js ===== */

/* ===== BEGIN patch-v576-separate-leave-noduty-quota.js ===== */
try {
/* CNMI Staff Planner — V576
   Separate quota rules for "ลา" and "ไม่รับเวร" (agreement 30 Apr 2026 / 30 เม.ย. 2569)

   A) ไม่รับเวร (NO-DUTY) — separate from leave and does NOT mean daytime absence
      - MT: Mon–Fri <= 2 persons/day; Sat–Sun <= 3 persons/day
      - Clerk group = เฟื่อง, แก๊ส, แตง: <= 1 person/day on all days
      - Public-holiday blocking remains handled by the existing holiday guard.

   B) Actual leave (all types except ไม่รับเวร)
      - MT: planned leave <= 2 persons/day; same-day emergency sick/personal leave <= 2 additional persons/day; total actual leave <= 4/day
      - Clerk: planned leave <= 1 person/day; same-day emergency sick/personal leave <= 1 additional person/day; total actual leave <= 2/day
      - Emergency = ลาป่วย/ลากิจ submitted on the actual leave date in Asia/Bangkok.

   Counts unique staff per day. Existing excess rows are surfaced to Admin for review; no auto-delete.
*/
(() => {
  'use strict';
  if (window.__CNMI_V576_SEPARATE_QUOTA__) return;
  window.__CNMI_V576_SEPARATE_QUOTA__ = true;

  const VERSION = 'V576';
  const AGREEMENT = '30 เมษายน 2569';
  const CLERK_NICKS = new Set(['เฟื่อง','แก๊ส','แตง']);
  const LEAVE_LIMITS = {
    MT: { planned:2, emergency:2, total:4, label:'MT' },
    CLERK: { planned:1, emergency:1, total:2, label:'Clerk (เฟื่อง / แก๊ส / แตง)' }
  };
  const NODUTY_LIMITS = {
    MT: { weekday:2, weekend:3, label:'MT' },
    CLERK: { weekday:1, weekend:1, label:'Clerk (เฟื่อง / แก๊ส / แตง)' }
  };

  const S = () => { try { return (typeof state !== 'undefined' && state) ? state : (window.state || {}); } catch (_) { return window.state || {}; } };
  const txt = v => String(v ?? '').trim();
  const dateKey = v => txt(v).slice(0,10);
  const esc = v => { try { return typeof escapeHtml === 'function' ? escapeHtml(v) : txt(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); } catch (_) { return txt(v); } };
  const isAdminSafe = () => { try { return typeof isAdmin === 'function' ? !!isAdmin() : S()?.profile?.role === 'admin'; } catch (_) { return S()?.profile?.role === 'admin'; } };
  const currentStaffSafe = () => { try { return typeof currentStaffId === 'function' ? currentStaffId() : S()?.profile?.id; } catch (_) { return S()?.profile?.id; } };

  function bangkokDateFromInstant(value){
    if (!value) return '';
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return dateKey(value);
      const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);
      const o = Object.fromEntries(parts.map(p=>[p.type,p.value]));
      return `${o.year}-${o.month}-${o.day}`;
    } catch (_) { return dateKey(value); }
  }
  function bangkokToday(){ return bangkokDateFromInstant(new Date()); }
  function dateRange(start,end){
    const out=[]; const a=dateKey(start), b=dateKey(end||start); if(!a||!b||b<a) return out;
    const d=new Date(`${a}T12:00:00+07:00`), last=new Date(`${b}T12:00:00+07:00`);
    while(d<=last){ const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'), day=String(d.getDate()).padStart(2,'0'); out.push(`${y}-${m}-${day}`); d.setDate(d.getDate()+1); }
    return out;
  }
  function isWeekendDate(date){
    try { if (typeof isWeekend === 'function') return !!isWeekend(date); } catch (_) {}
    const d = new Date(`${date}T12:00:00+07:00`); const n=d.getDay(); return n===0||n===6;
  }
  function thaiDate(d){
    try { return typeof formatThaiDate === 'function' ? formatThaiDate(d) : new Date(`${d}T12:00:00+07:00`).toLocaleDateString('th-TH',{dateStyle:'medium'}); }
    catch (_) { return d; }
  }
  function staffObj(id){ return (S().staff||[]).find(x=>String(x?.id||'')===String(id||'')); }
  function staffNickSafe(id){ const s=staffObj(id); return txt(s?.nickname||s?.full_name||s?.display_name)||'เจ้าหน้าที่'; }
  function staffGroup(id){
    const s=staffObj(id); if(!s) return null;
    const nick=txt(s.nickname||s.nick_name||s.full_name);
    const role=txt(s.role).toLowerCase(), type=txt(s.staff_type);
    if (role.includes('physician') || type.includes('แพทย์')) return null;
    if (CLERK_NICKS.has(nick)) return 'CLERK';
    return 'MT';
  }
  function inactive(row){
    try { if (typeof isLeaveFinalInactive === 'function') return !!isLeaveFinalInactive(row); } catch (_) {}
    const st=txt(row?.status).toLowerCase();
    return ['cancelled','canceled','deleted','inactive','void','rejected'].includes(st) || ['ยกเลิกแล้ว','ลบทิ้ง','ไม่อนุมัติ'].includes(txt(row?.status));
  }
  function typeBase(rowOrType){ return txt(typeof rowOrType==='string'?rowOrType:(rowOrType?.type||rowOrType?.leave_type)).split(':::')[0].trim(); }
  function isNoDuty(rowOrType){ return typeBase(rowOrType)==='ไม่รับเวร'; }
  function isActualLeave(rowOrType){ const t=typeBase(rowOrType); return !!t && t!=='ไม่รับเวร'; }
  function emergencyEligibleType(v){ const t=typeBase(v); return t==='ลาป่วย' || t==='ลากิจ'; }
  function submittedDate(row){ return bangkokDateFromInstant(row?.created_at||row?.submitted_at||row?.requested_at||''); }
  function isEmergencyRow(row,date){ return isActualLeave(row) && emergencyEligibleType(row) && submittedDate(row)===date; }
  function rowTouches(row,date){ const s=dateKey(row?.start_date), e=dateKey(row?.end_date||row?.start_date); return !!s&&!!e&&s<=date&&date<=e; }

  function noDutyLimit(group,date){ const cfg=NODUTY_LIMITS[group]; return isWeekendDate(date)?cfg.weekend:cfg.weekday; }

  function analyzeNoDuty(rows,date,group,synthetic=null){
    const candidates=(rows||[]).filter(r=>r&&!inactive(r)&&isNoDuty(r)&&staffGroup(r.staff_id)===group&&rowTouches(r,date));
    if (synthetic && isNoDuty(synthetic) && staffGroup(synthetic.staff_id)===group && rowTouches(synthetic,date)) candidates.push(synthetic);
    const map=new Map();
    for(const r of candidates){ const id=String(r.staff_id||''); if(!id) continue; if(!map.has(id))map.set(id,{staffId:id,rows:[]}); map.get(id).rows.push(r); }
    return { people:[...map.values()], limit:noDutyLimit(group,date) };
  }

  function analyzeLeave(rows,date,group,synthetic=null){
    const candidates=(rows||[]).filter(r=>r&&!inactive(r)&&isActualLeave(r)&&staffGroup(r.staff_id)===group&&rowTouches(r,date));
    if (synthetic && isActualLeave(synthetic) && staffGroup(synthetic.staff_id)===group && rowTouches(synthetic,date)) candidates.push(synthetic);
    const byStaff=new Map();
    for(const r of candidates){
      const id=String(r.staff_id||''); if(!id) continue;
      let rec=byStaff.get(id); if(!rec){rec={staffId:id,planned:false,emergency:false,rows:[]};byStaff.set(id,rec);}
      rec.rows.push(r);
      if(isEmergencyRow(r,date)) rec.emergency=true; else rec.planned=true;
    }
    const planned=[...byStaff.values()].filter(x=>x.planned);
    const emergency=[...byStaff.values()].filter(x=>x.emergency&&!x.planned);
    const total=[...byStaff.values()];
    return {planned,emergency,total,limits:LEAVE_LIMITS[group]};
  }

  function firstTimestampFor(rec,date,kind){
    const rows=(rec?.rows||[]).filter(r => kind==='noduty' ? isNoDuty(r) : (kind==='planned' ? isActualLeave(r)&&!isEmergencyRow(r,date) : isEmergencyRow(r,date)));
    const t=rows.map(r=>Date.parse(r.created_at||'')||0).filter(Boolean).sort((a,b)=>a-b)[0];
    return t || Number.MAX_SAFE_INTEGER;
  }
  function names(list){ return list.map(x=>staffNickSafe(x.staffId)).filter(Boolean).join(', ') || '-'; }

  async function freshRows(start,end){
    const client=(()=>{ try { return (typeof sb !== 'undefined' && sb) ? sb : window.sb; } catch (_) { return window.sb; } })();
    if(!client?.from) return Array.isArray(S().leaves)?S().leaves:[];
    try{
      const q=await client.from('leave_requests')
        .select('id,staff_id,type,start_date,end_date,leave_period,status,cancellation_requested,created_at')
        .lte('start_date',end).gte('end_date',start).order('created_at',{ascending:true});
      if(!q?.error&&Array.isArray(q?.data)) return q.data;
      console.warn(`[${VERSION}] quota fresh query failed; fallback to loaded state`,q?.error);
    }catch(error){ console.warn(`[${VERSION}] quota fresh query exception; fallback to loaded state`,error); }
    return Array.isArray(S().leaves)?S().leaves:[];
  }

  function noDutyPopup(group,date,a){
    const l=NODUTY_LIMITS[group], limit=a.limit, dayText=isWeekendDate(date)?'เสาร์–อาทิตย์':'จันทร์–ศุกร์';
    return `ไม่สามารถบันทึก “ไม่รับเวร” ได้\n\nวันที่ ${thaiDate(date)} (${dayText}) กลุ่ม ${l.label} มีผู้ลงไม่รับเวรครบโควตา ${limit} คนแล้ว\nผู้ใช้โควตา: ${names(a.people)}\n\n“ไม่รับเวร” เป็นโควตาแยกจากวันลา ตามข้อตกลงของหน่วยงาน วันที่ ${AGREEMENT}\nกรุณาเลือกวันอื่นหรือติดต่อหัวหน้าหน่วยค่ะ`;
  }
  function plannedLeavePopup(group,date,a){
    const l=LEAVE_LIMITS[group];
    return `ไม่สามารถบันทึกวันลาได้\n\nวันที่ ${thaiDate(date)} กลุ่ม ${l.label} มีผู้ลาที่วางแผนล่วงหน้าครบ ${l.planned} คนแล้ว\nผู้ใช้โควตาล่วงหน้า: ${names(a.planned)}\n\nตามข้อตกลงของหน่วยงาน วันที่ ${AGREEMENT}\nลาป่วย/ลากิจที่ยื่นล่วงหน้าจะนับเป็น “ลาล่วงหน้า” ไม่ใช่โควตาฉุกเฉินค่ะ`;
  }
  function emergencyLeavePopup(group,date,a){
    const l=LEAVE_LIMITS[group];
    return `ไม่สามารถบันทึกวันลาได้\n\nวันที่ ${thaiDate(date)} กลุ่ม ${l.label} ใช้โควตาฉุกเฉินวันจริงครบ ${l.emergency} คนแล้ว\nผู้ใช้โควตาฉุกเฉิน: ${names(a.emergency)}\n\nโควตาฉุกเฉินใช้ได้เฉพาะ “ลาป่วย/ลากิจ” ที่บันทึกในวันนั้นจริง ตามข้อตกลงวันที่ ${AGREEMENT}\nกรุณาติดต่อหัวหน้าหน่วยค่ะ`;
  }
  function totalLeavePopup(group,date,a){
    const l=LEAVE_LIMITS[group];
    return `ไม่สามารถบันทึกวันลาได้\n\nวันที่ ${thaiDate(date)} กลุ่ม ${l.label} มีผู้ลารวมครบจำนวนสูงสุด ${l.total} คนแล้ว\nผู้ลาทั้งหมด: ${names(a.total)}\n\nหมายเหตุ: “ไม่รับเวร” ไม่นับเป็นการขาดงานและไม่รวมในจำนวนนี้\nตามข้อตกลงของหน่วยงาน วันที่ ${AGREEMENT}\nกรุณาติดต่อหัวหน้าหน่วยค่ะ`;
  }
  function showCentered(message){ try{ window.alert(message); }catch(_){ try{ if(typeof showToast==='function') showToast(message,{tone:'error'}); }catch(__){} } }

  async function quotaConflict(form){
    if(!form) return null;
    const fd=new FormData(form);
    const staffId=String(isAdminSafe()?(fd.get('staff_id')||currentStaffSafe()):currentStaffSafe()||'');
    const group=staffGroup(staffId); if(!group) return null;
    const start=dateKey(fd.get('start_date')), end=dateKey(fd.get('end_date')||start), type=txt(fd.get('type'));
    if(!start||!end||end<start||!type) return null;
    const rows=await freshRows(start,end);
    const editId=String(S().editingLeaveId||'');
    const filtered=rows.filter(r=>!editId||String(r.id||'')!==editId);
    const submitDate=bangkokToday();
    const synthetic={id:'__NEW__',staff_id:staffId,type,start_date:start,end_date:end,status:'active',created_at:`${submitDate}T12:00:00+07:00`};
    for(const date of dateRange(start,end)){
      if(isNoDuty(type)){
        const before=analyzeNoDuty(filtered,date,group,null);
        const after=analyzeNoDuty(filtered,date,group,synthetic);
        if(after.people.length>after.limit) return {message:noDutyPopup(group,date,before),date,kind:'noduty'};
        continue;
      }
      const before=analyzeLeave(filtered,date,group,null);
      const after=analyzeLeave(filtered,date,group,synthetic);
      const candidateEmergency=emergencyEligibleType(type)&&submitDate===date;
      if(after.total.length>after.limits.total) return {message:totalLeavePopup(group,date,before),date,kind:'leave-total'};
      if(candidateEmergency){
        if(after.emergency.length>after.limits.emergency) return {message:emergencyLeavePopup(group,date,before),date,kind:'leave-emergency'};
      }else{
        if(after.planned.length>after.limits.planned) return {message:plannedLeavePopup(group,date,before),date,kind:'leave-planned'};
      }
    }
    return null;
  }

  function installSaveGuard(){
    let base=null; try{base=window.saveLeave||(typeof saveLeave==='function'?saveLeave:null);}catch(_){base=window.saveLeave||null;}
    if(typeof base!=='function'||base.__v576SeparateQuotaGuard) return false;
    const wrapped=async function saveLeaveV576(form){
      try{
        const conflict=await quotaConflict(form);
        if(conflict){ showCentered(conflict.message); return; }
      }catch(error){ console.error(`[${VERSION}] quota pre-check failed`,error); }
      return base.apply(this,arguments);
    };
    wrapped.__v576SeparateQuotaGuard=true;
    try{window.saveLeave=wrapped;saveLeave=wrapped;}catch(_){window.saveLeave=wrapped;}
    return true;
  }

  function ruleNoticeHtml(){
    return `<div class="notice soft-notice wide v576-quota-notice" data-v576-quota-notice>
      <b>โควตา “ไม่รับเวร” และ “วันลา” แยกกัน — ตามข้อตกลง ${AGREEMENT}</b><br>
      <span><b>ไม่รับเวร:</b> MT จ.–ศ. ไม่เกิน <b>2 คน/วัน</b>, ส.–อา. ไม่เกิน <b>3 คน/วัน</b> · Clerk (เฟื่อง/แก๊ส/แตง) ไม่เกิน <b>1 คน/วัน</b></span><br>
      <span><b>วันลา:</b> MT ล่วงหน้าไม่เกิน <b>2 คน/วัน</b> + ฉุกเฉินวันจริง (เฉพาะลาป่วย/ลากิจ) อีกไม่เกิน <b>2 คน</b> — รวมผู้ลาสูงสุด <b>4 คน/วัน</b></span><br>
      <span>Clerk: ล่วงหน้าไม่เกิน <b>1 คน/วัน</b> + ฉุกเฉินวันจริงอีกไม่เกิน <b>1 คน</b> — รวมผู้ลาสูงสุด <b>2 คน/วัน</b></span><br>
      <span class="hint">“ไม่รับเวร” ไม่ใช่วันลาและไม่ถูกนำไปนับเป็นจำนวนผู้ขาดงาน</span>
    </div>`;
  }

  function excessRecords(rows){
    const active=(rows||[]).filter(r=>r&&!inactive(r)&&staffGroup(r.staff_id));
    const dates=[...new Set(active.flatMap(r=>dateRange(r.start_date,r.end_date)))].sort();
    const flags=new Map();
    const mark=(rec,date,reason)=>{
      for(const r of rec.rows||[]){
        if(!rowTouches(r,date)) continue;
        const key=String(r.id||`${r.staff_id}|${r.start_date}|${r.type}`);
        if(!flags.has(key)) flags.set(key,{row:r,dates:new Set(),reasons:new Set()});
        flags.get(key).dates.add(date); flags.get(key).reasons.add(reason);
      }
    };
    for(const date of dates){
      for(const group of ['MT','CLERK']){
        const nd=analyzeNoDuty(active,date,group);
        const orderedND=nd.people.slice().sort((x,y)=>firstTimestampFor(x,date,'noduty')-firstTimestampFor(y,date,'noduty'));
        orderedND.slice(nd.limit).forEach(rec=>mark(rec,date,`ไม่รับเวรเกินโควตา ${nd.limit} คน`));

        const a=analyzeLeave(active,date,group), l=a.limits;
        const planned=a.planned.slice().sort((x,y)=>firstTimestampFor(x,date,'planned')-firstTimestampFor(y,date,'planned'));
        const emergency=a.emergency.slice().sort((x,y)=>firstTimestampFor(x,date,'emergency')-firstTimestampFor(y,date,'emergency'));
        planned.slice(l.planned).forEach(rec=>mark(rec,date,`วันลาเกินโควตาล่วงหน้า ${l.planned} คน`));
        emergency.slice(l.emergency).forEach(rec=>mark(rec,date,`วันลาเกินโควตาฉุกเฉิน ${l.emergency} คน`));
        const totalOrdered=[...planned,...emergency].filter((x,i,arr)=>arr.findIndex(y=>y.staffId===x.staffId)===i);
        totalOrdered.slice(l.total).forEach(rec=>mark(rec,date,`ผู้ลารวมเกิน ${l.total} คน`));
      }
    }
    return [...flags.values()].sort((a,b)=>(dateKey(a.row.start_date)||'').localeCompare(dateKey(b.row.start_date)||'') || (Date.parse(a.row.created_at||'')||0)-(Date.parse(b.row.created_at||'')||0));
  }

  function adminReviewHtml(){
    if(!isAdminSafe()) return '';
    const flags=excessRecords(S().leaves||[]);
    if(!flags.length) return `<div class="v576-review-card v576-review-ok" data-v576-review-card><b>✓ ตรวจโควตาแล้ว</b><span>ยังไม่พบรายการวันลา/ไม่รับเวรที่เกินเกณฑ์ในข้อมูลที่โหลดอยู่</span></div>`;
    return `<div class="v576-review-card" data-v576-review-card>
      <div class="v576-review-head"><div><b>⚠ รายการเดิมเกินโควตา — รอ Admin พิจารณา</b><span>พบ ${flags.length} รายการ ระบบไม่ลบอัตโนมัติ ให้ Admin ตรวจแล้วลบรายการที่ไม่อนุมัติ</span></div></div>
      <div class="v576-review-list">${flags.map(f=>{
        const r=f.row, ds=[...f.dates].sort(), dateText=ds.length===1?thaiDate(ds[0]):`${thaiDate(ds[0])} – ${thaiDate(ds[ds.length-1])}`;
        return `<div class="v576-review-row"><div class="v576-review-main"><b>${esc(staffNickSafe(r.staff_id))}</b><span>${esc(typeBase(r))} • ${esc(dateText)}</span><small>${esc([...f.reasons].join(' / '))}</small></div><button type="button" class="tiny-btn danger" data-delete-leave="${esc(r.id)}">ลบรายการ</button></div>`;
      }).join('')}</div>
      <div class="hint">โควตา “ไม่รับเวร” และ “วันลา” ถูกตรวจแยกกัน รายการเดิมไม่ถูกลบอัตโนมัติ</div>
    </div>`;
  }

  function patchRenderLeave(){
    let base=null; try{base=window.renderLeavePage||(typeof renderLeavePage==='function'?renderLeavePage:null);}catch(_){base=window.renderLeavePage||null;}
    if(typeof base!=='function'||base.__v576QuotaUi) return false;
    const wrapped=function renderLeavePageV576(){
      let html=String(base.apply(this,arguments)||'');
      if(!html.includes('id="leaveForm"')) return html;
      if(!html.includes('data-v576-quota-notice')) html=html.replace(/(<form[^>]*id=["']leaveForm["'][^>]*>)/i,`$1${ruleNoticeHtml()}`);
      if(isAdminSafe()&&!html.includes('data-v576-review-card')) html=adminReviewHtml()+html;
      return html;
    };
    wrapped.__v576QuotaUi=true;
    try{window.renderLeavePage=wrapped;renderLeavePage=wrapped;}catch(_){window.renderLeavePage=wrapped;}
    return true;
  }

  function patchFriendlyDbError(){
    let base=null; try{base=window.friendlyDbError||(typeof friendlyDbError==='function'?friendlyDbError:null);}catch(_){base=window.friendlyDbError||null;}
    if(typeof base!=='function'||base.__v576QuotaError) return false;
    const wrapped=function friendlyDbErrorV576(error){
      const msg=txt(error?.message||error);
      if(msg.includes('[CNMI_QUOTA_V576]')) return msg.replace(/^.*\[CNMI_QUOTA_V576\]\s*/,'').replace(/\s*Where:.*$/s,'').trim();
      return base.apply(this,arguments);
    };
    wrapped.__v576QuotaError=true;
    try{window.friendlyDbError=wrapped;friendlyDbError=wrapped;}catch(_){window.friendlyDbError=wrapped;}
    return true;
  }

  function addStyles(){
    if(document.getElementById('cnmi-v576-separate-quota-style')) return;
    const st=document.createElement('style'); st.id='cnmi-v576-separate-quota-style';
    st.textContent=`
      .v576-quota-notice{line-height:1.55!important;border-color:#8cc7ef!important;background:#f3faff!important;color:#21465f!important}
      .v576-review-card{margin:0 0 14px;padding:14px;border:1px solid #f1b94c;border-radius:16px;background:#fffaf0;box-shadow:0 4px 14px rgba(15,23,42,.04)}
      .v576-review-card.v576-review-ok{display:flex;gap:9px;align-items:center;border-color:#b9e6cf;background:#f2fbf6;color:#176b45}.v576-review-card.v576-review-ok span{font-size:12px;color:#557066}
      .v576-review-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:10px}.v576-review-head b{display:block;font-size:16px;color:#8a4b08}.v576-review-head span{display:block;margin-top:3px;font-size:12px;color:#7c6652}
      .v576-review-list{display:grid;gap:8px;margin:8px 0 10px}.v576-review-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 11px;border:1px solid #f3d59c;border-radius:12px;background:#fff}
      .v576-review-main{min-width:0;display:grid;gap:2px}.v576-review-main b{font-size:14px;color:#283b4c}.v576-review-main span{font-size:12px;color:#4d6171}.v576-review-main small{font-size:11px;color:#b45309;font-weight:700}
      @media(max-width:820px){.v576-review-row{align-items:flex-start;flex-direction:column}.v576-review-row .tiny-btn{width:100%;min-height:40px}.v576-review-head b{font-size:15px}.v576-quota-notice{font-size:13px}}
    `;
    document.head.appendChild(st);
  }

  function versionChip(){
    try{document.querySelectorAll('.v520-version-chip,.v542-version-chip,.v524-version-chip').forEach(chip=>{chip.textContent !== 'v711' && (chip.textContent='v711');chip.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (chip.title='Staff Planner v711 · Performance & Modular Runtime');});}catch(_){}
  }

  let tries=0; const timer=setInterval(()=>{tries++; const a=installSaveGuard(),b=patchRenderLeave(),c=patchFriendlyDbError(); if((a&&b&&c)||tries>100) clearInterval(timer);},50);
  installSaveGuard(); patchRenderLeave(); patchFriendlyDbError(); addStyles(); versionChip();
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>{addStyles();versionChip();},{once:true});
  window.addEventListener('pageshow',versionChip);

  window.cnmiV576Quota={version:VERSION,agreement:AGREEMENT,LEAVE_LIMITS,NODUTY_LIMITS,staffGroup,isNoDuty,isActualLeave,analyzeNoDuty,analyzeLeave,excessRecords,quotaConflict};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] separate leave / no-duty quota loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v576-separate-leave-noduty-quota.js failed",__cnmiPatchError); }
/* ===== END patch-v576-separate-leave-noduty-quota.js ===== */

/* ===== BEGIN patch-v577-ot-attendance-source-export-fix.js ===== */
try {
/* CNMI Staff Planner V577 — OT Attendance Source + Export Consistency Fix
 * Goal:
 * 1) Treat staff-confirmed attendance OT rows as the primary actual-work source.
 * 2) Ensure roster assignments + completed trade requests are loaded before HR normalization/export.
 * 3) Make OT detail / monthly summary / Export HR use the same trade-aware normalization source.
 * 4) Prevent an Export click from racing before trade data has arrived.
 * No database schema change required.
 */
(function(){
  'use strict';
  const VERSION='V605_HR_EXPORT_LOCK_UI_AND_PDF_DIFF_FIX';
  if(window.__CNMI_V577_OT_ATTENDANCE_SOURCE_EXPORT_FIX__) return;
  window.__CNMI_V577_OT_ATTENDANCE_SOURCE_EXPORT_FIX__=true;

  let loading=null;
  let loadedMonth='';
  let replayingExport=false;
  let warmTimer=null;

  function S(){ try{return (typeof state!=='undefined'&&state)||window.state||{};}catch(_){return window.state||{};} }
  function DB(){ try{return (typeof sb!=='undefined'&&sb)||window.sb||null;}catch(_){return window.sb||null;} }
  function toastSafe(msg,tone='info'){
    try{ if(typeof showToast==='function') return showToast(msg,{tone}); }catch(_){ }
    try{ if(typeof toast==='function') return toast(msg,tone); }catch(_){ }
    try{ console[tone==='error'?'error':'info'](msg); }catch(_){ }
  }
  function normMonth(raw){ const s=String(raw||'').slice(0,7); return /^\d{4}-\d{2}$/.test(s)?s:''; }
  function routeMonth(){
    const h=String(location.hash||'');
    try{ const q=h.includes('?')?new URLSearchParams(h.split('?')[1]||''):null; const m=normMonth(q?.get('month')); if(m)return m; }catch(_){ }
    const st=S();
    return normMonth(st.otSourceMonthV241)||normMonth(st.otMoneyMonthV241)||normMonth(st.otMenuMonthV369)||normMonth(st.monthKey)||new Date().toISOString().slice(0,7);
  }
  function monthEnd(m){ const [y,mo]=m.split('-').map(Number); return `${m}-${String(new Date(y,mo,0).getDate()).padStart(2,'0')}`; }
  function keyOf(x,fallback){ return String(x?.id||fallback?.(x)||''); }
  function mergeRows(current,incoming,fallback){
    const map=new Map();
    for(const x of (current||[])){ if(!x)continue; const k=keyOf(x,fallback); if(k)map.set(k,x); }
    for(const x of (incoming||[])){ if(!x)continue; const k=keyOf(x,fallback); if(k)map.set(k,x); }
    return [...map.values()];
  }
  async function selectCompletedTrades(db,assignmentIds){
    if(!assignmentIds.length) return [];
    const rows=[];
    for(let i=0;i<assignmentIds.length;i+=75){
      const ids=assignmentIds.slice(i,i+75);
      const r=await db.from('roster_trade_requests').select('*').in('from_assignment_id',ids).eq('status','completed');
      if(r?.error) throw r.error;
      rows.push(...(r?.data||[]));
    }
    return rows;
  }
  async function preloadOtReferenceData(month,{force=false}={}){
    month=normMonth(month)||routeMonth();
    if(!force && loadedMonth===month && Array.isArray(S().rosterAssignments) && Array.isArray(S().tradeRequests)) return {month,cached:true};
    if(loading) return loading;
    loading=(async()=>{
      const db=DB(); if(!db?.from) throw new Error('ไม่พบการเชื่อมต่อฐานข้อมูล');
      const start=`${month}-01`, end=monthEnd(month);
      const roster=await db.from('roster_assignments').select('*').gte('duty_date',start).lte('duty_date',end).order('duty_date');
      if(roster?.error) throw roster.error;
      const assignments=roster?.data||[];
      const trades=await selectCompletedTrades(db,assignments.map(x=>x.id).filter(Boolean));
      const st=S();
      st.rosterAssignments=mergeRows(st.rosterAssignments,assignments,x=>`${x.duty_date}|${x.duty_code}|${x.staff_id}`);
      st.tradeRequests=mergeRows(st.tradeRequests,trades,x=>`${x.from_assignment_id}|${x.requester_id}|${x.receiver_id}`);
      // Keep any helper cache used by rate-normalization patches in sync as well.
      try{ if(window.cnmiV348?.ensureHelpers) await window.cnmiV348.ensureHelpers(month,{force:true}); }catch(err){ console.warn(`[${VERSION}] helper preload`,err); }
      loadedMonth=month;
      return {month,assignments:assignments.length,trades:trades.length};
    })().finally(()=>{loading=null;});
    return loading;
  }

  function isOtPage(){ return String(location.hash||'').startsWith('#/ot'); }
  function isStaffDetailPage(){
    const h=String(location.hash||'');
    return h.startsWith('#/ot') && /(?:\?|&)section=staff-detail(?:&|$)/.test(h);
  }
  function rerender(){ try{ if(typeof renderPage==='function') return renderPage(); }catch(_){ } try{return window.renderPage?.();}catch(_){ } }
  function warm({force=false,render=true}={}){
    if(!isOtPage()) return;
    clearTimeout(warmTimer);
    warmTimer=setTimeout(async()=>{
      try{
        // Staff detail already hydrates itself. Re-rendering the whole page here causes
        // the loading card to be destroyed/recreated repeatedly and can look frozen.
        const detail=isStaffDetailPage();
        await preloadOtReferenceData(routeMonth(),{force: detail ? false : force});
        if(render && !detail) rerender();
      }catch(err){ console.warn(`[${VERSION}] warm preload`,err); }
    },80);
  }

  // Hard gate Export until trade/roster reference data are fully loaded.
  window.addEventListener('click',async function(e){
    const btn=e.target?.closest?.('[data-export-hr-v318],[data-export-hr-v241],[data-export-hr-v238],[data-export-hr-v234]');
    if(!btn||replayingExport) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if(btn.dataset.v577Busy==='1') return;
    btn.dataset.v577Busy='1';
    const oldText=btn.textContent, oldDisabled=btn.disabled;
    btn.disabled=true; btn.textContent='กำลังตรวจข้อมูลเวรจริงและขายเวร…';
    try{
      await preloadOtReferenceData(routeMonth(),{force:true});
      // Refresh calculations before the legacy exporter builds Staff_Total / HR_OT / copy.
      // IMPORTANT: renderPage() replaces the Export button node. Clicking the old detached
      // node does not bubble to the document-level V318 exporter, which made the page appear
      // to jump back without downloading anything. Re-acquire the live button after render.
      const selector = btn.matches?.('[data-export-hr-v318]') ? '[data-export-hr-v318]'
        : btn.matches?.('[data-export-hr-v241]') ? '[data-export-hr-v241]'
        : btn.matches?.('[data-export-hr-v238]') ? '[data-export-hr-v238]'
        : '[data-export-hr-v234]';
      const scrollX = window.scrollX, scrollY = window.scrollY;
      rerender();
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const liveBtn=document.querySelector(selector) || document.querySelector('[data-export-hr-v318],[data-export-hr-v241],[data-export-hr-v238],[data-export-hr-v234]');
      if(!liveBtn) throw new Error('ไม่พบปุ่ม Export หลังรีเฟรชหน้า กรุณารีเฟรชหน้าเว็บแล้วลองใหม่');
      replayingExport=true;
      liveBtn.disabled=false; liveBtn.textContent=oldText;
      try{ window.scrollTo(scrollX,scrollY); }catch(_){ }
      liveBtn.click();
      setTimeout(()=>{replayingExport=false;},0);
    }catch(err){
      console.error(`[${VERSION}] export preload`,err);
      toastSafe(`Export ไม่สำเร็จ เพราะโหลดข้อมูลอ้างอิง OT ไม่ครบ: ${err?.message||err}`,'error');
    }finally{
      btn.dataset.v577Busy='0';
      if(btn.isConnected){ btn.disabled=oldDisabled; btn.textContent=oldText; }
    }
  },true);

  // When admin changes month/section inside OT, refresh the reference source once.
  window.addEventListener('hashchange',()=>warm({force:true,render:true}));
  window.addEventListener('pageshow',()=>warm({force:false,render:false}));
  setTimeout(()=>warm({force:false,render:true}),200);

  // Visible deployed version. Do not rely on older owner chips only.
  function markVersion(){
    document.querySelectorAll('.v531-version-chip,.v532-version-chip,.v542-version-chip,.v520-version-chip,[class*="version-chip"]').forEach(x=>{
      if(!x||!/^v\d+/i.test(String(x.textContent||'').trim()))return;
      x.textContent !== 'v711' && (x.textContent='v711');
      x.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (x.title='Staff Planner v711 · Performance & Modular Runtime');
    });
  }
  setTimeout(markVersion,500);
  window.addEventListener('hashchange',()=>setTimeout(markVersion,250));

  window.cnmiV577={version:VERSION,preloadOtReferenceData,warm};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v577-ot-attendance-source-export-fix.js failed",__cnmiPatchError); }
/* ===== END patch-v577-ot-attendance-source-export-fix.js ===== */

/* ===== BEGIN patch-v578-long-weekend-noduty-quota.js ===== */
try {
/* CNMI Staff Planner V578 — Long Weekend No-Duty Quota
 * Adds the agreed MT no-duty rule on top of V576:
 * - Mon-Fri: <= 2 MT/day
 * - Sat-Sun: normally <= 3 MT/day
 * - If that calendar month contains 2 or more Long Weekend periods,
 *   Sat-Sun quota is reduced to <= 2 MT/day for the whole month.
 * - Clerk group (เฟื่อง / แก๊ส / แตง): unchanged <= 1/day.
 *
 * Long Weekend definition used by the app:
 * a continuous block of >= 3 off-days made from Saturday/Sunday and configured public holidays.
 */
(() => {
  'use strict';
  if (window.__CNMI_V578_LONG_WEEKEND_NODUTY__) return;
  window.__CNMI_V578_LONG_WEEKEND_NODUTY__ = true;

  const VERSION='V578';
  const AGREEMENT='30 เมษายน 2569';
  const CLERK_NICKS=new Set(['เฟื่อง','แก๊ส','แตง']);
  const txt=v=>String(v??'').trim();
  const dateKey=v=>txt(v).slice(0,10);
  const S=()=>{try{return (typeof state!=='undefined'&&state)?state:(window.state||{});}catch(_){return window.state||{};}};
  const DB=()=>{try{return (typeof sb!=='undefined'&&sb)?sb:window.sb;}catch(_){return window.sb;}};
  const currentStaffSafe=()=>{try{return typeof currentStaffId==='function'?currentStaffId():S()?.profile?.id;}catch(_){return S()?.profile?.id;}};
  const isAdminSafe=()=>{try{return typeof isAdmin==='function'?!!isAdmin():S()?.profile?.role==='admin';}catch(_){return S()?.profile?.role==='admin';}};

  function addDays(date,n){const d=new Date(`${dateKey(date)}T12:00:00+07:00`);d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  function monthBounds(date){const d=dateKey(date),m=d.slice(0,7),[y,mo]=m.split('-').map(Number);return {month:m,start:`${m}-01`,end:`${m}-${String(new Date(y,mo,0).getDate()).padStart(2,'0')}`};}
  function datesBetween(start,end){const out=[];let d=dateKey(start);const last=dateKey(end);while(d&&d<=last){out.push(d);d=addDays(d,1);}return out;}
  function weekend(date){try{if(typeof isWeekend==='function')return !!isWeekend(date);}catch(_){} const n=new Date(`${dateKey(date)}T12:00:00+07:00`).getDay();return n===0||n===6;}
  function holidayKey(row){return dateKey(row?.holiday_date||row?.date||row?.work_date||row?.day||row?.start_date||row);}
  function isHolidayFromRows(date,rows){const d=dateKey(date);return (rows||[]).some(r=>holidayKey(r)===d);}
  function holidayRowsSafe(){return Array.isArray(S().holidays)?S().holidays:[];}
  function thaiDate(d){try{return typeof formatThaiDate==='function'?formatThaiDate(d):new Date(`${d}T12:00:00+07:00`).toLocaleDateString('th-TH',{dateStyle:'medium'});}catch(_){return d;}}
  function staffObj(id){return (S().staff||[]).find(x=>String(x?.id||'')===String(id||''));}
  function staffNick(id){const s=staffObj(id);return txt(s?.nickname||s?.full_name||s?.display_name)||'เจ้าหน้าที่';}
  function staffGroup(id){const s=staffObj(id);if(!s)return null;const nick=txt(s.nickname||s.nick_name||s.full_name),role=txt(s.role).toLowerCase(),type=txt(s.staff_type);if(role.includes('physician')||type.includes('แพทย์'))return null;if(CLERK_NICKS.has(nick))return 'CLERK';return 'MT';}
  function inactive(row){try{if(typeof isLeaveFinalInactive==='function')return !!isLeaveFinalInactive(row);}catch(_){} const st=txt(row?.status).toLowerCase();return ['cancelled','canceled','deleted','inactive','void','rejected'].includes(st)||['ยกเลิกแล้ว','ลบทิ้ง','ไม่อนุมัติ'].includes(txt(row?.status));}
  function typeBase(rowOrType){return txt(typeof rowOrType==='string'?rowOrType:(rowOrType?.type||rowOrType?.leave_type)).split(':::')[0].trim();}
  function rowTouches(row,date){const s=dateKey(row?.start_date),e=dateKey(row?.end_date||row?.start_date);return !!s&&!!e&&s<=date&&date<=e;}

  function longWeekendCountForMonth(date,holidayRows=holidayRowsSafe()){
    const b=monthBounds(date), scanStart=addDays(b.start,-7), scanEnd=addDays(b.end,7);
    const days=datesBetween(scanStart,scanEnd);
    let runs=[],cur=[];
    const flush=()=>{if(cur.length){runs.push(cur);cur=[];}};
    for(const d of days){
      const off=weekend(d)||isHolidayFromRows(d,holidayRows);
      if(off)cur.push(d);else flush();
    }
    flush();
    return runs.filter(run=>run.length>=3 && run.some(d=>d>=b.start&&d<=b.end)).length;
  }
  function mtNoDutyLimit(date,holidayRows=holidayRowsSafe()){
    if(!weekend(date)) return 2;
    return longWeekendCountForMonth(date,holidayRows)>=2?2:3;
  }

  async function freshHolidayRowsForRange(start,end){
    const months=[...new Set(datesBetween(start,end).map(d=>d.slice(0,7)))];
    if(!months.length)return holidayRowsSafe();
    const first=monthBounds(`${months[0]}-01`),last=monthBounds(`${months[months.length-1]}-01`);
    const from=addDays(first.start,-7),to=addDays(last.end,7),db=DB();
    if(!db?.from)return holidayRowsSafe();
    try{
      const q=await db.from('public_holidays').select('*').gte('holiday_date',from).lte('holiday_date',to).order('holiday_date');
      if(!q?.error&&Array.isArray(q?.data)){
        const map=new Map();for(const r of [...holidayRowsSafe(),...q.data]){const k=holidayKey(r);if(k)map.set(k,r);}return [...map.values()];
      }
    }catch(err){console.warn('[V578] holiday query failed',err);}
    return holidayRowsSafe();
  }
  async function freshNoDutyRows(start,end){
    const db=DB();if(!db?.from)return Array.isArray(S().leaves)?S().leaves:[];
    try{
      const q=await db.from('leave_requests').select('id,staff_id,type,start_date,end_date,status,created_at').lte('start_date',end).gte('end_date',start).order('created_at',{ascending:true});
      if(!q?.error&&Array.isArray(q?.data))return q.data;
    }catch(err){console.warn('[V578] leave query failed',err);}
    return Array.isArray(S().leaves)?S().leaves:[];
  }
  function countNoDutyPeople(rows,date,group,excludeId=''){
    const ids=new Set();
    for(const r of rows||[]){
      if(!r||inactive(r)||typeBase(r)!=='ไม่รับเวร'||!rowTouches(r,date)||staffGroup(r.staff_id)!==group)continue;
      if(excludeId&&String(r.id||'')===String(excludeId))continue;
      if(r.staff_id)ids.add(String(r.staff_id));
    }
    return [...ids];
  }
  function showCentered(message){try{window.alert(message);}catch(_){try{if(typeof showToast==='function')showToast(message,{tone:'error'});}catch(__){}}}

  async function longWeekendConflict(form){
    if(!form)return null;
    const fd=new FormData(form),type=txt(fd.get('type'));
    if(typeBase(type)!=='ไม่รับเวร')return null;
    const staffId=String(isAdminSafe()?(fd.get('staff_id')||currentStaffSafe()):currentStaffSafe()||''),group=staffGroup(staffId);
    if(group!=='MT')return null;
    const start=dateKey(fd.get('start_date')),end=dateKey(fd.get('end_date')||start);if(!start||!end||end<start)return null;
    const [rows,holidays]=await Promise.all([freshNoDutyRows(start,end),freshHolidayRowsForRange(start,end)]),editId=String(S().editingLeaveId||'');
    for(const date of datesBetween(start,end)){
      if(!weekend(date))continue;
      const lw=longWeekendCountForMonth(date,holidays);if(lw<2)continue;
      const ids=countNoDutyPeople(rows,date,'MT',editId);
      const alreadySelf=ids.includes(staffId),after=alreadySelf?ids.length:ids.length+1;
      if(after>2){
        return `ไม่สามารถบันทึก “ไม่รับเวร” ได้\n\nวันที่ ${thaiDate(date)} เป็นวันเสาร์–อาทิตย์ และเดือน ${date.slice(0,7)} มี Long Weekend ${lw} ครั้ง\nกลุ่ม MT จึงรับ “ไม่รับเวร” ได้ไม่เกิน 2 คน/วัน\nผู้ใช้โควตาแล้ว: ${ids.map(staffNick).join(', ')||'-'}\n\nเกณฑ์นี้แยกจากโควตาวันลา ตามข้อตกลงของหน่วยงาน วันที่ ${AGREEMENT}`;
      }
    }
    return null;
  }

  function installSaveGuard(){
    let base=null;try{base=window.saveLeave||(typeof saveLeave==='function'?saveLeave:null);}catch(_){base=window.saveLeave||null;}
    if(typeof base!=='function'||base.__v578LongWeekendGuard)return false;
    const wrapped=async function saveLeaveV578(form){
      try{const msg=await longWeekendConflict(form);if(msg){showCentered(msg);return;}}catch(err){console.error('[V578] long-weekend pre-check failed',err);}
      return base.apply(this,arguments);
    };
    wrapped.__v578LongWeekendGuard=true;
    try{window.saveLeave=wrapped;saveLeave=wrapped;}catch(_){window.saveLeave=wrapped;}
    return true;
  }

  function patchRuleNotice(){
    const update=()=>{
      document.querySelectorAll('[data-v576-quota-notice]').forEach(el=>{
        if(el.dataset.v578LongWeekend==='1')return;
        const span=document.createElement('div');span.className='hint v578-long-weekend-note';
        span.innerHTML='<b>Long Weekend:</b> หากเดือนนั้นมี Long Weekend ตั้งแต่ <b>2 ครั้งขึ้นไป</b> โควตา “ไม่รับเวร” ของ MT ในวันเสาร์–อาทิตย์จะลดจาก <b>3 เหลือ 2 คน/วัน</b> (Long Weekend = วันหยุดต่อเนื่องอย่างน้อย 3 วัน จากเสาร์–อาทิตย์ร่วมกับวันหยุดราชการ)';
        el.appendChild(span);el.dataset.v578LongWeekend='1';
      });
    };
    update();
    const mo=window.cnmiPerf.observe("patch-v578-long-weekend-noduty-quota.js",()=>update());mo.observe(document.documentElement,{subtree:true,childList:true});
  }

  function markVersion(){
    document.querySelectorAll('.v531-version-chip,.v532-version-chip,.v542-version-chip,.v520-version-chip,[class*="version-chip"]').forEach(x=>{if(!x||!/^v\d+/i.test(String(x.textContent||'').trim()))return;x.textContent !== 'v711' && (x.textContent='v711');x.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (x.title='Staff Planner v711 · Performance & Modular Runtime');});
  }

  let tries=0;const timer=setInterval(()=>{tries++;if(installSaveGuard()||tries>120)clearInterval(timer);},50);
  installSaveGuard();patchRuleNotice();markVersion();setTimeout(markVersion,800);
  window.addEventListener('hashchange',()=>setTimeout(markVersion,350));window.addEventListener('pageshow',()=>setTimeout(markVersion,250));
  window.cnmiV578={version:VERSION,longWeekendCountForMonth,mtNoDutyLimit,longWeekendConflict};
  window.cnmiPerf.bootLog("app-patches-v682.js",'[V578] Long Weekend no-duty quota loaded');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v578-long-weekend-noduty-quota.js failed",__cnmiPatchError); }
/* ===== END patch-v578-long-weekend-noduty-quota.js ===== */

/* ===== BEGIN patch-v584-approved-tracking-source-of-truth.js ===== */
try {
/* CNMI Staff Planner V584/V587 — Approved OT canonical source
 * V587 correction:
 * - Never synthesize extra OT rows from trade requests.
 * - The real approved ot_requests row is the single canonical row shown to Staff/Admin.
 * - Admin staff-detail is the same staff perspective, only with a selectable staff id.
 * - Effective duty correction may be applied in memory for display/calculation only.
 * No database/schema/write change.
 */
(function(){
  'use strict';
  const VERSION='V587_APPROVED_OT_CANONICAL_SOURCE';
  if(window.__CNMI_V584_APPROVED_TRACKING_SOURCE_OF_TRUTH__) return;
  window.__CNMI_V584_APPROVED_TRACKING_SOURCE_OF_TRUTH__=true;

  function S(){ try{return (typeof state!=='undefined'&&state)||window.state||{};}catch(_){return window.state||{};} }
  function monthFromRoute(){
    try{
      const h=String(location.hash||'');
      const q=h.includes('?')?new URLSearchParams(h.split('?')[1]||''):null;
      const m=String(q?.get('month')||'').slice(0,7);
      if(/^\d{4}-\d{2}$/.test(m)) return m;
    }catch(_){ }
    const st=S();
    for(const v of [st.otMenuMonthV369,st.otMoneyMonthV241,st.otSourceMonthV241,st.myDutyMonthFilter,st.monthKey]){
      const m=String(v||'').slice(0,7); if(/^\d{4}-\d{2}$/.test(m)) return m;
    }
    return new Date().toISOString().slice(0,7);
  }
  function isSynthetic(row){
    return !!row?._v584Synthetic || /^v584-trade-/i.test(String(row?.id||'')) || /\[V584_TRACKING_SOURCE=approved\]/i.test(String(row?.note||''));
  }
  function stripSyntheticState(){
    const st=S();
    if(!Array.isArray(st.otRequests)) return 0;
    const before=st.otRequests.length;
    st.otRequests=st.otRequests.filter(r=>!isSynthetic(r));
    return before-st.otRequests.length;
  }
  function corrected(row){
    if(!row) return row;
    try{
      const fn=window.cnmiV221DutyOt?.correctedOtRow;
      if(typeof fn==='function') return fn(row)||row;
    }catch(_){ }
    return row;
  }
  function patchApprovedDetails(){
    const api=window.cnmiV347;
    if(!api||typeof api.approvedDetails!=='function') return false;
    if(api.approvedDetails.__v587Canonical) return true;
    let prev=api.approvedDetails;
    // If an older V584 wrapper is somehow present in a long-lived tab, unwrap it first.
    while(prev?.__v584Previous) prev=prev.__v584Previous;
    const wrapped=function(staffId,month){
      stripSyntheticState();
      const rows=prev.call(this,staffId,month)||[];
      return rows.filter(r=>!isSynthetic(r)).map(corrected);
    };
    wrapped.__v587Canonical=true;
    wrapped.__v587Previous=prev;
    api.approvedDetails=wrapped;
    return true;
  }
  async function preloadAndSync(){
    stripSyntheticState();
    patchApprovedDetails();
    try{ await window.cnmiV577?.preloadOtReferenceData?.(monthFromRoute(),{force:false}); }catch(err){ console.warn(`[${VERSION}] reference preload`,err); }
    stripSyntheticState();
    patchApprovedDetails();
    return {changed:false,count:0};
  }
  function sync(){
    const removed=stripSyntheticState();
    patchApprovedDetails();
    return {changed:removed>0,count:0,removed};
  }
  function markVersion(){
    document.querySelectorAll('.v531-version-chip,.v532-version-chip,.v542-version-chip,.v520-version-chip,[class*="version-chip"]').forEach(x=>{
      if(!x||!/^v\d+/i.test(String(x.textContent||'').trim())) return;
      x.textContent !== 'v711' && (x.textContent='v711'); x.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (x.title='Staff Planner v711 · Performance & Modular Runtime');
    });
  }

  let tries=0;
  const timer=setInterval(()=>{
    tries++;
    if(patchApprovedDetails()||tries>100){ clearInterval(timer); preloadAndSync(); setTimeout(markVersion,250); }
  },80);
  window.addEventListener('hashchange',()=>{ stripSyntheticState(); setTimeout(preloadAndSync,60); setTimeout(markVersion,220); });
  window.addEventListener('pageshow',()=>{ stripSyntheticState(); setTimeout(preloadAndSync,100); setTimeout(markVersion,250); });

  window.cnmiV584={version:VERSION,sync,synthRows:()=>[],patchApprovedDetails,preloadAndSync,stripSyntheticState};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v584-approved-tracking-source-of-truth.js failed",__cnmiPatchError); }
/* ===== END patch-v584-approved-tracking-source-of-truth.js ===== */

/* ===== BEGIN patch-v585-ot-detail-performance.js ===== */
try {
/* CNMI Staff Planner V585 — OT Staff Detail Performance
 * - Keep holiday/public-holiday trade HR conversion unchanged (e.g. MT 160 -> HR base 130).
 * - Stop V577 from full-page rerendering the Staff Detail route after preload.
 * - Hydrate Staff Detail carry/trade/helper data in one parallel pass and query carry once.
 * No database/schema change.
 */
(function(){
  'use strict';
  const VERSION='V585_OT_DETAIL_PERFORMANCE';
  if(window.__CNMI_V585_OT_DETAIL_PERFORMANCE__) return;
  window.__CNMI_V585_OT_DETAIL_PERFORMANCE__=true;
  function mark(){
    document.querySelectorAll('.v531-version-chip,.v532-version-chip,.v542-version-chip,.v520-version-chip,[class*="version-chip"]').forEach(x=>{
      if(!x||!/^v\d+/i.test(String(x.textContent||'').trim())) return;
      x.textContent !== 'v711' && (x.textContent='v711'); x.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (x.title='Staff Planner v711 · Performance & Modular Runtime');
    });
  }
  setTimeout(mark,400);
  window.addEventListener('hashchange',()=>setTimeout(mark,220));
  window.cnmiV585={version:VERSION};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v585-ot-detail-performance.js failed",__cnmiPatchError); }
/* ===== END patch-v585-ot-detail-performance.js ===== */

/* ===== BEGIN patch-v587-staff-admin-ot-parity.js ===== */
try {
/* CNMI Staff Planner V587 — Staff/Admin OT parity
 * 1) Admin selected staff sees the same canonical real OT rows as that staff account.
 * 2) Load completed received-trades directly by receiver as a fallback, so Staff and Admin
 *    have the same reference data even when roster preload/RLS differs.
 * 3) OT detail rows use the current global HR-normalization result (including V574 multi-trade),
 *    not the old single-trade closure captured by V356.
 * No SQL required.
 */
(function(){
  'use strict';
  const VERSION='V587_STAFF_ADMIN_OT_PARITY';
  if(window.__CNMI_V587_STAFF_ADMIN_OT_PARITY__) return;
  window.__CNMI_V587_STAFF_ADMIN_OT_PARITY__=true;

  const loaded=new Set();
  const loading=new Map();
  let rerendering=false;

  function S(){ try{return (typeof state!=='undefined'&&state)||window.state||{};}catch(_){return window.state||{};} }
  function DB(){ try{return (typeof sb!=='undefined'&&sb)||window.sb||null;}catch(_){return window.sb||null;} }
  function admin(){ try{return typeof isAdmin==='function'&&isAdmin();}catch(_){return false;} }
  function currentSid(){ try{return String(currentStaffId()||'');}catch(_){return String(S()?.profile?.staff_id||S()?.profile?.id||'');} }
  function normDate(v){ try{return normalizeDateKey(v);}catch(_){return String(v||'').slice(0,10);} }
  function monthKey(){
    try{ const h=String(location.hash||''); const q=h.includes('?')?new URLSearchParams(h.split('?')[1]||''):null; const m=String(q?.get('month')||'').slice(0,7); if(/^\d{4}-\d{2}$/.test(m))return m; }catch(_){ }
    const st=S();
    for(const v of [st.otMoneyMonthV241,st.otSourceMonthV241,st.otMenuMonthV369,st.myDutyMonthFilter,st.monthKey]){const m=String(v||'').slice(0,7);if(/^\d{4}-\d{2}$/.test(m))return m;}
    return new Date().toISOString().slice(0,7);
  }
  function selectedSid(){ return String(S()?.otDetailStaffV369||currentSid()||''); }
  function round2(v){ const n=Number(v||0); return Number.isFinite(n)?Math.round(n*100)/100:0; }
  function hours(v){ const n=round2(v); return Number.isInteger(n)?String(n):n.toFixed(2).replace(/0+$/,'').replace(/\.$/,''); }
  function esc(v){ try{return escapeHtml(v==null?'':String(v));}catch(_){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));} }
  function fmtDate(v){ const d=normDate(v); try{return formatThaiDate(d);}catch(_){return d||'-';} }
  function staffName(id){ try{return staffNick(id);}catch(_){const s=(S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||{};return s.nickname||s.full_name||id||'-';} }
  function assignmentCode(a){ return String(a?.duty_code||a?.shift_type||'').trim(); }
  function dutyLabel(code){ try{return DUTY_LABEL?.[code]||code||'-';}catch(_){return code||'-';} }
  function marker(note,key){ const m=String(note||'').match(new RegExp(`\\[${key}=([^\\]]+)\\]`,'i')); return m?String(m[1]||'').trim():''; }
  function assignmentForTrade(trade){
    const real=(S().rosterAssignments||[]).find(a=>String(a?.id||'')===String(trade?.from_assignment_id||''));
    if(real) return real;
    const date=marker(trade?.note,'SELL_DATE'),code=marker(trade?.note,'SELL_DUTY');
    return date&&code?{id:trade?.from_assignment_id||'',duty_date:date,duty_code:code,staff_id:trade?.requester_id||''}:null;
  }
  function mergeTrades(rows){
    const map=new Map();
    (S().tradeRequests||[]).forEach(x=>{const k=String(x?.id||`${x?.from_assignment_id}|${x?.receiver_id}|${x?.requester_id}`);if(k)map.set(k,x);});
    (rows||[]).forEach(x=>{const k=String(x?.id||`${x?.from_assignment_id}|${x?.receiver_id}|${x?.requester_id}`);if(k)map.set(k,x);});
    S().tradeRequests=[...map.values()];
  }
  async function ensureReceiverTrades(month,sid,{force=false}={}){
    month=String(month||monthKey()).slice(0,7); sid=String(sid||'');
    if(!sid) return {loaded:false,reason:'no-staff'};
    const key=`${month}|${sid}`;
    if(!force&&loaded.has(key)) return {loaded:true,cached:true};
    if(loading.has(key)) return loading.get(key);
    const task=(async()=>{
      const db=DB(); if(!db?.from) return {loaded:false,reason:'no-db'};
      // Receiver-only query is intentionally independent of roster-assignment preload.
      // RLS can therefore give a Staff account its own completed trade rows directly.
      const res=await db.from('roster_trade_requests').select('*').eq('receiver_id',sid).eq('status','completed').order('created_at',{ascending:false});
      if(res?.error) throw res.error;
      const rows=(res?.data||[]).filter(t=>{
        const a=assignmentForTrade(t); const d=normDate(a?.duty_date||marker(t?.note,'SELL_DATE'));
        return !d || d.startsWith(month);
      });
      mergeTrades(rows);
      loaded.add(key);
      return {loaded:true,count:rows.length,month,sid};
    })().catch(error=>{console.warn(`[${VERSION}] receiver trades`,error);return {loaded:false,error};}).finally(()=>loading.delete(key));
    loading.set(key,task); return task;
  }
  function globalBreakdown(row){
    let r=row;
    try{ const fn=window.cnmiV221DutyOt?.correctedOtRow; if(typeof fn==='function')r=fn(row)||row; }catch(_){ }
    try{
      const n=window.v190HrRateNormalization?.otNormalizationBreakdown190?.(r);
      if(n&&Number.isFinite(Number(n.hrHours))) return n;
    }catch(err){ console.warn(`[${VERSION}] breakdown`,err); }
    let actual=0; try{actual=Number(calcOtHours(r)||0);}catch(_){actual=Number(r?.manual_hours||r?.requested_hours||r?.hours||0);}
    return {actualHours:round2(actual),hrHours:round2(actual),segments:[],tradeInfo:null,helperInfo:null};
  }
  function timeText(row){
    const st=String(row?.start_time||'').slice(0,5),en=String(row?.end_time||'').slice(0,5),d=normDate(row?.work_date),ed=normDate(row?.end_date);
    return `${st||'-'}–${en||'-'}${ed&&d&&ed!==d?` (${fmtDate(ed)})`:''}`;
  }
  function claimStatus(row){
    const s=String(row?.claim_status||'').trim().toLowerCase();
    return ['claimed','exported','hr_exported','เบิกแล้ว','export แล้ว'].includes(s)?'<span class="badge green">Exported</span>':'<span class="badge orange">Pending</span>';
  }
  function tradeLines(n){
    const info=n?.tradeInfo;
    if(!info) return '';
    const list=Array.isArray(info.trades)&&info.trades.length?info.trades:null;
    if(!list){
      const a=info.assignment||{},t=info.trade||{};
      return `<div class="v587-trade-line"><span class="badge purple">OT จากการซื้อเวร</span> ซื้อจาก <b>${esc(staffName(t.requester_id))}</b> • ${esc(dutyLabel(assignmentCode(a)))} • ${hours(info.soldHours)} ชม. → <b>${hours(info.claimHours)} ชม. HR</b></div>`;
    }
    return `<div class="v587-trade-box"><div><span class="badge purple">รวม ${list.length} ช่วงซื้อเวร</span></div>${list.map(item=>{
      const a=item.assignment||{},t=item.trade||{};
      const amount=round2(item.amount||0);
      return `<div class="v587-trade-line">${esc(dutyLabel(assignmentCode(a)))} • ${hours(item.soldHours)} ชม. • ซื้อจาก ${esc(staffName(t.requester_id))}${amount>0?` • ${amount.toLocaleString('th-TH')} บ.`:''} → <b>${hours(item.claimHours)} ชม. HR</b></div>`;
    }).join('')}</div>`;
  }
  function detailRows(rows){
    const source=(rows||[]).filter(r=>!r?._v584Synthetic&&!/^v584-trade-/i.test(String(r?.id||'')));
    if(!source.length) return '<div class="empty">ยังไม่มีรายการ OT ที่อนุมัติในเดือนนี้</div>';
    const cards=source.map(row=>{
      const n=globalBreakdown(row);
      return `<article class="v348-ot-card v587-canonical-row"><div class="v348-card-head"><b>${esc(fmtDate(row.work_date))}</b>${claimStatus(row)}</div><div><b>${esc(row.reason||'-')}</b><div class="muted">${esc(timeText(row))}</div></div>${tradeLines(n)}<div class="v348-hour-pair"><span>ชั่วโมงจริง <b>${hours(n.actualHours)}</b></span><span>ชั่วโมงเบิก HR <b>${hours(n.hrHours)}</b></span></div></article>`;
    }).join('');
    const body=source.map(row=>{
      const n=globalBreakdown(row);
      return `<tr><td>${esc(fmtDate(row.work_date))}</td><td>${esc(timeText(row))}</td><td><b>${esc(row.reason||'-')}</b>${tradeLines(n)}</td><td><b>${hours(n.actualHours)}</b></td><td><b>${hours(n.hrHours)}</b></td><td>${claimStatus(row)}</td></tr>`;
    }).join('');
    return `<div class="v348-detail-rows v587-detail-rows"><div class="table-wrap v348-desktop-detail"><table><thead><tr><th>วันที่ OT</th><th>เวลา</th><th>เหตุผล / ที่มา</th><th>ชั่วโมงจริง</th><th>ชั่วโมงเบิก HR</th><th>สถานะ</th></tr></thead><tbody>${body}</tbody></table></div><div class="v348-mobile-detail">${cards}</div></div>`;
  }
  function install(){
    try{ window.cnmiV584?.stripSyntheticState?.(); }catch(_){ }
    if(window.cnmiV348) window.cnmiV348.detailRows=detailRows;
  }
  async function hydrateForCurrentView({force=false,rerender=true}={}){
    install();
    const month=monthKey(),sid=selectedSid();
    if(!sid) return;
    const result=await ensureReceiverTrades(month,sid,{force});
    install();
    if(!result?.loaded) return;
    if(admin()&&String(S()?.otMenuV369||'')==='admin-details'){
      try{ await window.cnmiV369?.hydrateAdminDetail?.(); }catch(_){ }
      return;
    }
    if(rerender&&!rerendering&&String(location.hash||'').startsWith('#/ot')){
      rerendering=true;
      try{ if(typeof renderPage==='function') renderPage(); else window.renderPage?.(); }catch(_){ }
      setTimeout(()=>{rerendering=false;install();},0);
    }
  }
  function markVersion(){
    document.querySelectorAll('.v531-version-chip,.v532-version-chip,.v542-version-chip,.v520-version-chip,[class*="version-chip"]').forEach(x=>{
      if(!x||!/^v\d+/i.test(String(x.textContent||'').trim())) return;
      x.textContent !== 'v711' && (x.textContent='v711'); x.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (x.title='Staff Planner v711 · Performance & Modular Runtime');
    });
  }

  let tries=0;
  const timer=setInterval(()=>{tries++;install();if(window.cnmiV348&&window.v190HrRateNormalization||tries>100){clearInterval(timer);setTimeout(()=>hydrateForCurrentView({force:false,rerender:true}),120);setTimeout(markVersion,260);}},80);
  window.addEventListener('hashchange',()=>{setTimeout(()=>hydrateForCurrentView({force:false,rerender:true}),100);setTimeout(markVersion,240);});
  window.addEventListener('pageshow',()=>{setTimeout(()=>hydrateForCurrentView({force:false,rerender:true}),140);setTimeout(markVersion,260);});
  document.addEventListener('change',e=>{
    if(e.target?.id==='v369AdminDetailStaff'){
      const sid=String(e.target.value||'');
      if(sid) setTimeout(()=>ensureReceiverTrades(monthKey(),sid,{force:true}).then(()=>{install();return window.cnmiV369?.hydrateAdminDetail?.();}),60);
    }
    if(['otMoneyMonthV241','otSourceMonthV241','myDutyMonthFilter'].includes(e.target?.id)) setTimeout(()=>hydrateForCurrentView({force:true,rerender:true}),100);
  },true);

  const style=document.createElement('style');
  style.textContent='.v587-trade-box{margin-top:8px;padding:8px 10px;border:1px solid #e4dafb;border-radius:10px;background:#faf7ff}.v587-trade-line{margin-top:5px;font-size:12px;color:#52657a}.v587-trade-line b{color:#263a4d}.v587-canonical-row .v348-hour-pair{margin-top:10px}';
  document.head.appendChild(style);

  window.cnmiV587={version:VERSION,ensureReceiverTrades,detailRows,globalBreakdown,hydrateForCurrentView};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v587-staff-admin-ot-parity.js failed",__cnmiPatchError); }
/* ===== END patch-v587-staff-admin-ot-parity.js ===== */

/* ===== BEGIN patch-v588-approval-canonical-parity.js ===== */
try {
/* CNMI Staff Planner V588 — Approval canonical OT parity
 * Fix: the Approval OT table in V191 showed the legacy explicit/manual "actual hours"
 * while HR hours already came from the newer trade-aware normalization.  That could
 * show e.g. 8 actual / 29.54 HR even though the canonical Staff/Admin detail is
 * 24 actual / 29.54 HR for the same approved attendance row.
 *
 * V588 makes both Staff "รายการ OT ของฉัน" and Admin "อนุมัติ OT" render hours from
 * the exact same current normalization object.  No synthetic OT rows and no DB writes.
 */
(function(){
  'use strict';
  const VERSION='V588_APPROVAL_CANONICAL_OT_PARITY';
  if(window.__CNMI_V588_APPROVAL_CANONICAL_OT_PARITY__) return;
  window.__CNMI_V588_APPROVAL_CANONICAL_OT_PARITY__=true;

  function S(){ try{return (typeof state!=='undefined'&&state)||window.state||{};}catch(_){return window.state||{};} }
  function admin(){ try{return typeof isAdmin==='function'&&isAdmin();}catch(_){return false;} }
  function currentSid(){ try{return String(currentStaffId()||'');}catch(_){return String(S()?.profile?.staff_id||S()?.profile?.id||'');} }
  function normDate(v){ try{return normalizeDateKey(v);}catch(_){return String(v||'').slice(0,10);} }
  function esc(v){ try{return escapeHtml(v==null?'':String(v));}catch(_){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));} }
  function fmtDate(v){ const d=normDate(v); try{return formatThaiDate(d);}catch(_){return d||'-';} }
  function round(v,d=2){ const n=Number(v||0); if(!Number.isFinite(n))return 0; const m=10**d; return Math.round(n*m)/m; }
  function hours(v,d=2){ const n=round(v,d); return Number.isInteger(n)?String(n):n.toFixed(d).replace(/0+$/,'').replace(/\.$/,''); }
  function staffName(id){ try{return staffNick(id);}catch(_){const s=(S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||{};return s.nickname||s.full_name||id||'-';} }
  function dutyCode(a){ return String(a?.duty_code||a?.shift_type||'').trim(); }
  function dutyLabel(code){ try{return DUTY_LABEL?.[code]||code||'-';}catch(_){return code||'-';} }
  function marker(note,key){ const m=String(note||'').match(new RegExp(`\\[${key}=([^\\]]+)\\]`,'i')); return m?String(m[1]||'').trim():''; }
  function clock(v){ const m=String(v||'').match(/(\d{1,2}):(\d{2})/); return m?`${String(Number(m[1])).padStart(2,'0')}:${m[2]}`:''; }
  function statusText(row){ return String(row?.status||'').trim(); }
  function claimStatus(row){
    const s=String(row?.claim_status||'').trim().toLowerCase();
    return ['claimed','exported','hr_exported','เบิกแล้ว','export แล้ว'].includes(s)?'Claimed':'Pending';
  }
  function isClaimed(row){ return claimStatus(row)==='Claimed'; }
  function isApproved(row){ return statusText(row)==='อนุมัติ'; }
  function isRejected(row){ return ['ไม่อนุมัติ','ไม่อนุมัติแล้ว','rejected','reject','denied','not_approved','not approved'].includes(statusText(row).replace(/\s+/g,' ').toLowerCase()); }
  function corrected(row){
    try{ const fn=window.cnmiV221DutyOt?.correctedOtRow; return typeof fn==='function'?(fn(row)||row):row; }
    catch(_){ return row; }
  }
  function canonical(row){
    const work=corrected(row);
    try{
      const n=window.v190HrRateNormalization?.otNormalizationBreakdown190?.(work);
      if(n&&Number.isFinite(Number(n.actualHours))&&Number.isFinite(Number(n.hrHours))) return n;
    }catch(err){ console.warn(`[${VERSION}] normalization`,err); }
    let actual=0;
    try{ actual=Number(calcOtHours(work)||0); }catch(_){ actual=Number(work?.manual_hours||work?.requested_hours||work?.hours||0); }
    return {actualHours:round(actual,2),hrHours:round(actual,2),segments:[],tradeInfo:null,helperInfo:null};
  }
  function reasonHtml(row){
    try{
      const h=window.v176OtReasonHelpers;
      if(h?.compactOtReasonText176){ const t=h.compactOtReasonText176(row); return `${esc(t.main||'-')}${t.detail?`<br><span class="muted">${esc(t.detail)}</span>`:''}`; }
    }catch(_){ }
    return `${esc(row?.reason||'-')}${row?.note?`<br><span class="muted">${esc(row.note)}</span>`:''}`;
  }
  function endDate(row){
    const col=normDate(row?.end_date); if(col)return col;
    const m=String(row?.note||'').match(/วันที่สิ้นสุด\s*(\d{4}-\d{2}-\d{2})/); return m?normDate(m[1]):normDate(row?.work_date);
  }
  function noteStart(row){ return String(row?.note||'').match(/เวลาเริ่ม\s*([0-2]?\d:[0-5]\d)/)?.[1]||''; }
  function baseTimeText(row){
    const d=normDate(row?.work_date),ed=endDate(row)||d;
    const st=clock(row?.start_time||noteStart(row)),en=clock(row?.end_time);
    const a=st?`${fmtDate(d)} ${esc(st)}`:fmtDate(d);
    const b=en?`${fmtDate(ed)} ${esc(en)}`:fmtDate(ed);
    return `${a}<br><span class="muted">ถึง ${b}</span>`;
  }
  const PART_TIME={
    full24:'08:00–08:00 (+1 วัน)', morning_afternoon:'08:00–00:00 (+1 วัน)', afternoon_night:'16:00–08:00 (+1 วัน)',
    night_morning:'00:00–08:00 (+1 วัน) + 08:00–16:00', morning:'08:00–16:00', afternoon:'16:00–00:00 (+1 วัน)', night:'00:00–08:00 (+1 วัน)'
  };
  function tradeWindow(item){
    const t=item?.trade||{},a=item?.assignment||{},note=String(t?.note||'');
    const st=clock(marker(note,'SELL_START')),en=clock(marker(note,'SELL_END'));
    if(st&&en) return `${st}–${en}${en<=st?' (+1 วัน)':''}`;
    const part=marker(note,'SELL_PART'); if(PART_TIME[part])return PART_TIME[part];
    const segs=marker(note,'SELL_SEGMENTS');
    if(segs){
      const s=segs.split(',').map(x=>x.trim()).filter(Boolean).join(',');
      const map={morning:'08:00–16:00',afternoon:'16:00–00:00 (+1 วัน)',night:'00:00–08:00 (+1 วัน)'};
      const arr=s.split(',').map(x=>map[x]).filter(Boolean); if(arr.length)return arr.join(' + ');
    }
    const sold=Number(item?.soldHours||0),code=dutyCode(a);
    if(sold===24)return '08:00–08:00 (+1 วัน)';
    if(sold===16&&/^ชบด[123]$/.test(code))return '16:00–08:00 (+1 วัน)';
    if(sold===8&&['ช3A','ช3B','ช9','ช9-MT','ช9-เคิก'].includes(code))return '08:00–16:00';
    return `${dutyLabel(code)} • ${hours(sold)} ชม.`;
  }
  function tradeItems(n){
    const info=n?.tradeInfo;
    if(!info)return [];
    if(Array.isArray(info.trades)&&info.trades.length) return info.trades;
    if(info.trade||info.assignment) return [{trade:info.trade,assignment:info.assignment,soldHours:info.soldHours,claimHours:info.claimHours,amount:info.amount}];
    return [];
  }
  function canonicalTimeText(row,n){
    const items=tradeItems(n);
    if(n?.multiTrade&&items.length>1){
      const labels=[...new Set(items.map(tradeWindow).filter(Boolean))];
      if(labels.length) return `<b>${esc(fmtDate(row?.work_date))}</b><br><span class="muted">${labels.map(esc).join(' + ')}</span>`;
    }
    return baseTimeText(row);
  }
  function sourceBreakdown(row,n){
    const items=tradeItems(n);
    if(!items.length)return '';
    const head=items.length>1?`รวม ${items.length} ช่วงที่ยืนยัน/รับเวร`:'OT จากการซื้อเวร';
    const lines=items.map(item=>{
      const t=item?.trade||{},a=item?.assignment||{};
      const who=staffName(t?.requester_id),windowText=tradeWindow(item),code=dutyLabel(dutyCode(a));
      const amount=Number(item?.amount||0),claim=Number(item?.claimHours||0),sold=Number(item?.soldHours||0);
      return `<div class="v588-source-line"><b>${esc(windowText)}</b> • ${esc(code)} • ${hours(sold)} ชม.${who&&who!=='-'?` • ซื้อจาก ${esc(who)}`:''}${amount>0?` • ${amount.toLocaleString('th-TH')} บ.`:''} → <b>${hours(claim)} ชม. HR</b></div>`;
    }).join('');
    return `<div class="v588-source-box"><span class="badge purple">${esc(head)}</span>${lines}</div>`;
  }
  function statusBadge(row){
    const s=statusText(row)||'-';
    let out='';
    try{ out=badge(s,s==='อนุมัติ'?'green':s==='ไม่อนุมัติ'?'red':s==='ส่งกลับแก้ไข'?'orange':'black'); }
    catch(_){ out=`<span class="badge">${esc(s)}</span>`; }
    return `${out}${isClaimed(row)?'<br><span class="badge yellow">Exported</span>':''}`;
  }
  function actionButtons(row){
    if(admin()){
      const disabled=isClaimed(row)?'disabled':'';
      const statuses=(()=>{ try{return Array.isArray(OT_STATUSES)?OT_STATUSES:['รออนุมัติ','อนุมัติ','ไม่อนุมัติ','ส่งกลับแก้ไข'];}catch(_){return ['รออนุมัติ','อนุมัติ','ไม่อนุมัติ','ส่งกลับแก้ไข'];} })();
      return `<div class="actions v191-ot-actions v588-ot-actions"><button class="tiny-btn icon-btn" type="button" data-edit-ot="${esc(row?.id)}" ${disabled} title="${isClaimed(row)?'รายการนี้ Export HR แล้ว ห้ามแก้ไข':'แก้ไขรายการ OT'}">✏️</button><button class="tiny-btn icon-btn danger" type="button" data-delete-ot-admin="${esc(row?.id)}" ${disabled} title="${isClaimed(row)?'รายการนี้ Export HR แล้ว ห้ามลบ':'ลบรายการ OT'}">🗑️</button>${statuses.filter(s=>s!=='รออนุมัติ').map(s=>`<button class="tiny-btn" type="button" data-ot-status="${esc(row?.id)}|${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
    }
    const buttons=[];
    const owner=String(row?.staff_id||'')===currentSid();
    if(owner&&!isApproved(row)&&!isClaimed(row))buttons.push(`<button class="tiny-btn" type="button" data-edit-ot="${esc(row?.id)}">แก้ไข</button>`);
    if(owner&&isRejected(row))buttons.push(`<button class="tiny-btn danger" type="button" data-delete-rejected-ot="${esc(row?.id)}">ลบ</button>`);
    return buttons.length?`<div class="actions v191-ot-actions">${buttons.join('')}</div>`:'-';
  }
  function visibleRows(rows){
    const source=(Array.isArray(rows)?rows:(S().otRequests||[])).filter(r=>!r?._v584Synthetic&&!/^v584-trade-/i.test(String(r?.id||'')));
    const base=admin()?(typeof filteredOtRows==='function'?filteredOtRows(source):source):source.filter(r=>String(r?.staff_id||'')===currentSid());
    return base.slice().sort((a,b)=>normDate(b?.work_date).localeCompare(normDate(a?.work_date))||String(b?.created_at||'').localeCompare(String(a?.created_at||'')));
  }
  function hourInfo(row){
    const n=canonical(row),actual=Number(n?.actualHours||0),hr=Number(n?.hrHours||0),changed=Math.abs(hr-actual)>0.004;
    const label=n?.helperInfo?'แปลงตามเรทช่องที่ลงชื่อ':n?.tradeInfo?'แปลงตามเรทที่ซื้อ':'Normalize';
    const tone=n?.helperInfo?'blue':n?.tradeInfo?'purple':'yellow';
    return {n,actual,hr,changed,label,tone};
  }
  function render(rows){
    try{
      const visible=visibleRows(rows),filters=admin()&&typeof renderOtFilters==='function'?renderOtFilters():'';
      if(!visible.length){ try{return filters+empty(admin()?'ยังไม่มีรายการ OT ตามตัวกรองนี้':'ยังไม่มีรายการ OT ของฉัน');}catch(_){return filters+'<div class="empty">ยังไม่มีรายการ OT</div>'; } }
      const body=visible.map(row=>{
        const h=hourInfo(row),source=sourceBreakdown(row,h.n);
        return `<tr><td>${staffPill(row.staff_id)}</td><td>${canonicalTimeText(row,h.n)}</td><td>${reasonHtml(row)}${source}</td><td><b>${hours(h.actual,1)}</b></td><td><b>${hours(h.hr,2)}</b>${h.changed?`<br><span class="badge ${h.tone}">${h.label}</span>`:''}</td><td>${statusBadge(row)}</td><td>${actionButtons(row)}</td></tr>`;
      }).join('');
      const table=`<div class="table-wrap ot-desktop-table v190-ot-table v191-ot-table v588-canonical-approval"><table><thead><tr><th>ชื่อ</th><th>ช่วงเวลาทำงาน</th><th>เหตุผล / ที่มา</th><th>ชั่วโมงจริง</th><th>ชั่วโมงเบิก HR</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>${body}</tbody></table></div>`;
      const cards=`<div class="mobile-cards ot-mobile-cards v190-ot-cards v191-ot-cards v588-canonical-cards">${visible.map(row=>{ const h=hourInfo(row),acts=actionButtons(row); return `<div class="mobile-card"><div class="mobile-day-head">${staffPill(row.staff_id)}${statusBadge(row)}</div><div><b>ช่วงเวลาทำงาน</b><br>${canonicalTimeText(row,h.n)}</div><div><b>เหตุผล:</b> ${reasonHtml(row)}${sourceBreakdown(row,h.n)}</div><div><b>ชั่วโมงจริง:</b> ${hours(h.actual,1)}<br><b>ชั่วโมงเบิก HR:</b> ${hours(h.hr,2)}${h.changed?` <span class="badge ${h.tone}">${h.label}</span>`:''}</div>${acts!=='-'?acts:''}</div>`; }).join('')}</div>`;
      return filters+table+cards;
    }catch(err){ console.error(`[${VERSION}] render failed`,err); return '<div class="notice error-notice">แสดงรายการ OT ไม่สำเร็จ กรุณารีเฟรชอีกครั้ง</div>'; }
  }
  function install(){ window.renderOtTable=renderOtTable=render; return true; }
  function addStyle(){
    if(document.getElementById('v588CanonicalStyle'))return;
    const st=document.createElement('style'); st.id='v588CanonicalStyle'; st.textContent=`
      .v588-source-box{margin-top:6px;padding:7px 9px;border-radius:10px;background:#f7f4ff;font-size:12px;line-height:1.45}
      .v588-source-line{margin-top:4px;color:#40516a}.v588-source-line b{color:#20354d}
      @media(max-width:760px){.v588-source-box{font-size:12px}.v588-canonical-cards .mobile-card{overflow:hidden}}
    `; document.head.appendChild(st);
  }
  function markVersion(){
    document.querySelectorAll('.v531-version-chip,.v532-version-chip,.v542-version-chip,.v520-version-chip,[class*="version-chip"]').forEach(x=>{ if(!x||!/^v\d+/i.test(String(x.textContent||'').trim()))return; x.textContent !== 'v711' && (x.textContent='v711'); x.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (x.title='Staff Planner v711 · Performance & Modular Runtime'); });
  }
  async function warm(){
    try{ await window.cnmiV577?.preloadOtReferenceData?.((()=>{try{const h=String(location.hash||'');const q=h.includes('?')?new URLSearchParams(h.split('?')[1]):null;return String(q?.get('month')||'').slice(0,7);}catch(_){return '';}})(),{force:false}); }catch(_){ }
    install();
    if(String(location.hash||'').startsWith('#/ot')){ try{ if(typeof renderPage==='function')renderPage(); }catch(_){ } }
  }

  addStyle(); install(); setTimeout(markVersion,180); setTimeout(warm,220);
  window.addEventListener('hashchange',()=>{setTimeout(()=>{install();markVersion();warm();},80);});
  window.addEventListener('pageshow',()=>{setTimeout(()=>{install();markVersion();},120);});
  window.cnmiV588={version:VERSION,render,canonical};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v588-approval-canonical-parity.js failed",__cnmiPatchError); }
/* ===== END patch-v588-approval-canonical-parity.js ===== */

/* ===== BEGIN patch-v589-trade-chain-net-hours-rate-override.js ===== */
try {
/* CNMI Staff Planner V589 — Trade-chain net hours + explicit OT rate override
 *
 * Fixes chained/partial trade OT calculation.
 * Example: A sells a 24h duty to B, then B sells 08:00–17:00 (9h) onward to C.
 * B actually remains 17:00–08:00 = 15h, so B must not keep the original 24h
 * purchase amount/hours in OT.  The current approved OT rate token
 * [OT_RATE_TYPE=MT|CLERK] is also honored as an Admin correction, even when the
 * original trade request was saved with the wrong sell rate.
 *
 * No DB writes / no SQL.  This wraps the final V588 normalization only.
 */
(function(){
  'use strict';
  const VERSION='V589_TRADE_CHAIN_NET_HOURS_RATE_OVERRIDE';
  if(window.__CNMI_V589_TRADE_CHAIN_NET_HOURS_RATE_OVERRIDE__) return;
  window.__CNMI_V589_TRADE_CHAIN_NET_HOURS_RATE_OVERRIDE__=true;

  const chainLoaded=new Set(),chainLoading=new Map();
  function S(){ try{return (typeof state!=='undefined'&&state)||window.state||{};}catch(_){return window.state||{};} }
  function DB(){ try{return (typeof sb!=='undefined'&&sb)||window.sb||null;}catch(_){return window.sb||null;} }
  function admin(){ try{return typeof isAdmin==='function'&&isAdmin();}catch(_){return false;} }
  function currentSid(){ try{return String(currentStaffId()||'');}catch(_){return String(S()?.profile?.staff_id||S()?.profile?.id||'');} }
  function selectedSid(){ return String((admin()?S()?.otDetailStaffV369:'')||currentSid()||''); }
  function monthKey(){ try{const h=String(location.hash||'');const q=h.includes('?')?new URLSearchParams(h.split('?')[1]||''):null;const m=String(q?.get('month')||'').slice(0,7);if(/^\d{4}-\d{2}$/.test(m))return m;}catch(_){ } return String(S()?.monthKey||new Date().toISOString().slice(0,7)).slice(0,7); }
  function round2(v){ const n=Number(v||0); return Number.isFinite(n)?Math.round(n*100)/100:0; }
  function normDate(v){ try{return normalizeDateKey(v);}catch(_){return String(v||'').slice(0,10);} }
  function marker(note,key){ const m=String(note||'').match(new RegExp(`\\[${key}=([^\\]]+)\\]`,'i')); return m?String(m[1]||'').trim():''; }
  function decode(v){ try{return decodeURIComponent(String(v||''));}catch(_){return String(v||'');} }
  function clockMin(v){ const m=String(v||'').match(/(\d{1,2}):(\d{2})/); if(!m)return NaN; return Number(m[1])*60+Number(m[2]); }
  function clockText(min){ let n=Math.round(Number(min||0)); n=((n%1440)+1440)%1440; return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`; }
  function holiday(date){ try{return !!isHolidayDate(normDate(date));}catch(_){ const d=new Date(`${normDate(date)}T12:00:00`); const day=d.getDay(); return day===0||day===6; } }
  function staffRec(id){ return (S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||{}; }
  function hrBase(id){ const s=staffRec(id); return /เคิก|clerk/i.test(String(s?.staff_type||s?.type||''))?90:130; }
  function rateFor(type,date){ return type==='CLERK'?(holiday(date)?120:90):(holiday(date)?160:130); }
  function explicitRate(row){ const m=`${row?.note||''} ${row?.device||''}`.match(/\[OT_RATE_TYPE=(MT|CLERK)\]/i); return m?String(m[1]).toUpperCase():''; }
  function codeOf(a){ return String(a?.duty_code||a?.shift_type||'').trim(); }
  function assignmentById(id){ return (S().rosterAssignments||[]).find(a=>String(a?.id||'')===String(id||''))||null; }
  function assignmentForTrade(t,fallback=null){
    const real=assignmentById(t?.from_assignment_id); if(real)return real;
    if(fallback)return fallback;
    const date=decode(marker(t?.note,'SELL_DATE')),code=decode(marker(t?.note,'SELL_DUTY'));
    return date&&code?{id:t?.from_assignment_id||'',duty_date:date,duty_code:code,staff_id:t?.requester_id||''}:null;
  }
  function fullHours(a){
    try{ const h=Number(shiftPaymentHoursForCode(a?.duty_date,a?.duty_code)); if(h>0)return h; }catch(_){ }
    try{ const h=Number(dutyHoursForCode(a?.duty_date,a?.duty_code)); if(h>0)return h; }catch(_){ }
    const m=Number(marker(a?.note,'SELL_HOURS')); return m>0?m:8;
  }
  function assignmentWindow(a){
    const full=fullHours(a),code=codeOf(a);
    if(/^ชบด[123]$/.test(code)) return full>=24?{start:480,end:1920}:{start:960,end:1920};
    if(['ช3A','ช3B','ช9','ช9-MT','ช9-เคิก'].includes(code)) return {start:480,end:960};
    if(['ช4','ช4A','ช4B'].includes(code)&&full<=8.01) return {start:960,end:1440};
    if(full>=24)return {start:480,end:1920};
    if(full>=16)return {start:960,end:1920};
    return {start:480,end:480+Math.max(1,full)*60};
  }
  function resolveRange(st,en,a){
    const w=assignmentWindow(a),s0=clockMin(st),e0=clockMin(en); if(!Number.isFinite(s0)||!Number.isFinite(e0))return null;
    const starts=[s0,s0+1440,s0+2880].filter(x=>x>=w.start-0.01&&x<w.end-0.01); if(!starts.length)return null;
    const s=starts[0],ends=[e0,e0+1440,e0+2880].filter(x=>x>s+0.01&&x<=w.end+0.01); if(!ends.length)return null;
    return [s,ends[0]];
  }
  function partIntervals(part,a){
    const w=assignmentWindow(a),map={morning:[480,960],afternoon:[960,1440],night:[1440,1920]};
    const defs={full24:['morning','afternoon','night'],morning_afternoon:['morning','afternoon'],afternoon_night:['afternoon','night'],night_morning:['night','morning'],morning:['morning'],afternoon:['afternoon'],night:['night']};
    const names=defs[String(part||'').toLowerCase()]||[];
    return names.map(n=>map[n]).filter(Boolean).map(([s,e])=>[Math.max(s,w.start),Math.min(e,w.end)]).filter(([s,e])=>e>s+0.01);
  }
  function tradeIntervals(t,a,soldHint=0){
    const note=String(t?.note||''),st=marker(note,'SELL_START'),en=marker(note,'SELL_END');
    if(st&&en){ const r=resolveRange(st,en,a); if(r)return [r]; }
    const segRaw=marker(note,'SELL_SEGMENTS');
    if(segRaw&&segRaw!=='custom'){
      const w=assignmentWindow(a),map={morning:[480,960],afternoon:[960,1440],night:[1440,1920]};
      const arr=segRaw.split(',').map(x=>x.trim()).filter(Boolean).map(n=>map[n]).filter(Boolean).map(([s,e])=>[Math.max(s,w.start),Math.min(e,w.end)]).filter(([s,e])=>e>s+0.01);
      if(arr.length)return arr;
    }
    const part=marker(note,'SELL_PART');
    const p=partIntervals(part,a); if(p.length)return p;
    const sold=Number(marker(note,'SELL_HOURS')||soldHint||0),w=assignmentWindow(a),fh=(w.end-w.start)/60;
    if(sold>0&&Math.abs(sold-fh)<=0.11)return [[w.start,w.end]];
    return [];
  }
  function mergeIntervals(list){
    const rows=(list||[]).slice().sort((a,b)=>a[0]-b[0]); const out=[];
    rows.forEach(([s,e])=>{ if(!out.length||s>out[out.length-1][1]+0.01)out.push([s,e]); else out[out.length-1][1]=Math.max(out[out.length-1][1],e); });
    return out;
  }
  function intervalHours(list){ return round2(mergeIntervals(list).reduce((s,[a,b])=>s+Math.max(0,b-a)/60,0)); }
  function subtract(base,removed){
    let pieces=(base||[]).map(x=>[x[0],x[1]]);
    (removed||[]).slice().sort((a,b)=>a[0]-b[0]).forEach(([rs,re])=>{
      pieces=pieces.flatMap(([s,e])=>{
        if(re<=s||rs>=e)return [[s,e]];
        const out=[]; if(rs>s)out.push([s,Math.min(rs,e)]); if(re<e)out.push([Math.max(re,s),e]);
        return out.filter(([x,y])=>y>x+0.01);
      });
    });
    return pieces;
  }
  function sameSlot(parent,pa,child){
    if(String(parent?.from_assignment_id||'')&&String(parent?.from_assignment_id||'')===String(child?.from_assignment_id||''))return true;
    const pd=normDate(pa?.duty_date||decode(marker(parent?.note,'SELL_DATE'))),pc=codeOf(pa)||decode(marker(parent?.note,'SELL_DUTY'));
    const cd=normDate(decode(marker(child?.note,'SELL_DATE'))||assignmentById(child?.from_assignment_id)?.duty_date),cc=decode(marker(child?.note,'SELL_DUTY'))||codeOf(assignmentById(child?.from_assignment_id));
    return !!pd&&pd===cd&&!!pc&&pc===cc;
  }
  function downstream(parent,pa){
    const receiver=String(parent?.receiver_id||''); if(!receiver)return [];
    return (S().tradeRequests||[]).filter(t=>String(t?.status||'')==='completed'&&String(t?.id||'')!==String(parent?.id||'')&&String(t?.requester_id||'')===receiver&&sameSlot(parent,pa,t));
  }
  function cloneTradeWithNetWindow(t,intervals,netHours){
    const copy={...t};
    if((intervals||[]).length===1){
      const [s,e]=intervals[0]; let note=String(copy.note||'');
      note=note.replace(/\s*\[SELL_START=[^\]]+\]/ig,'').replace(/\s*\[SELL_END=[^\]]+\]/ig,'').replace(/\s*\[SELL_HOURS=[^\]]+\]/ig,'').trim();
      copy.note=`${note} [SELL_START=${clockText(s)}] [SELL_END=${clockText(e)}] [SELL_HOURS=${netHours}]`.trim();
    }
    return copy;
  }
  function effectiveItem(item){
    const t=item?.trade||{},a=assignmentForTrade(t,item?.assignment||null); if(!t?.receiver_id||!a)return {...item};
    const origHint=Number(item?.originalSoldHours||item?.soldHours||0),baseIntervals=tradeIntervals(t,a,origHint);
    const origHours=intervalHours(baseIntervals)||round2(origHint||Number(marker(t?.note,'SELL_HOURS'))||0);
    const children=downstream(t,a);
    let childIntervals=[]; let fallbackChildHours=0;
    children.forEach(c=>{ const ca=assignmentForTrade(c,a),ints=tradeIntervals(c,ca,Number(marker(c?.note,'SELL_HOURS'))||0); if(ints.length)childIntervals.push(...ints); else fallbackChildHours+=Number(marker(c?.note,'SELL_HOURS'))||0; });
    let remainIntervals=baseIntervals.length?mergeIntervals(subtract(baseIntervals,childIntervals)):[];
    let netHours=remainIntervals.length?intervalHours(remainIntervals):Math.max(0,round2(origHours-fallbackChildHours));
    if(baseIntervals.length&&fallbackChildHours>0)netHours=Math.max(0,round2(netHours-fallbackChildHours));
    if(!origHours&&Number(item?.soldHours||0)>0)netHours=round2(Number(item.soldHours||0));
    const resold=round2(Math.max(0,origHours-netHours));
    return {...item,trade:cloneTradeWithNetWindow(t,remainIntervals,netHours),assignment:a,originalSoldHours:origHours,soldHours:netHours,effectiveHours:netHours,resoldHours:resold,remainingIntervals:remainIntervals,downstreamTrades:children};
  }
  function originalAmount(item,info){
    const n=Number(item?.amount); if(Number.isFinite(n)&&n>=0)return n;
    const m=Number(info?.amount); if(Number.isFinite(m)&&m>=0)return m;
    const t=item?.trade||{}; const x=Number(t?.amount_from); return Number.isFinite(x)&&x>=0?x:0;
  }
  function normalizeItem(item,info,row,rateOverride){
    const eff=effectiveItem(item),sid=String((eff.trade||{}).receiver_id||row?.staff_id||''),base=hrBase(sid),date=eff.assignment?.duty_date||row?.work_date;
    const orig=Math.max(0,Number(eff.originalSoldHours||item?.soldHours||0)),net=Math.max(0,Number(eff.soldHours||0));
    let amount=0,claim=0,paidType=info?.paidType||'',paidRate=0;
    if(rateOverride){
      paidType=rateOverride==='CLERK'?'เคิก':'MT'; paidRate=rateFor(rateOverride,date); amount=round2(net*paidRate); claim=base>0?round2(amount/base):net;
    }else{
      const fullAmount=originalAmount(item,info);
      if(orig>0) amount=round2(fullAmount*(net/orig));
      else if(Number(info?.paidRate)>0) amount=round2(net*Number(info.paidRate));
      else amount=round2(fullAmount);
      paidRate=net>0?round2(amount/net):0; claim=base>0?round2(amount/base):net;
    }
    return {...eff,amount,claimHours:claim,receiverNormalRate:base,paidType,paidRate,rateOverride:rateOverride||'',netOfResale:eff.resoldHours>0.004};
  }
  function mergeTrades(rows){
    const map=new Map();
    (S().tradeRequests||[]).forEach(x=>{const k=String(x?.id||`${x?.from_assignment_id}|${x?.requester_id}|${x?.receiver_id}`);if(k)map.set(k,x);});
    (rows||[]).forEach(x=>{const k=String(x?.id||`${x?.from_assignment_id}|${x?.requester_id}|${x?.receiver_id}`);if(k)map.set(k,x);});
    S().tradeRequests=[...map.values()];
  }
  async function ensureOutgoingTrades(month,sid,{force=false}={}){
    month=String(month||monthKey()).slice(0,7); sid=String(sid||''); if(!sid)return {loaded:false,reason:'no-staff'};
    const key=`${month}|${sid}`; if(!force&&chainLoaded.has(key))return {loaded:true,cached:true}; if(chainLoading.has(key))return chainLoading.get(key);
    const task=(async()=>{
      const db=DB(); if(!db?.from)return {loaded:false,reason:'no-db'};
      const res=await db.from('roster_trade_requests').select('*').eq('requester_id',sid).eq('status','completed').order('created_at',{ascending:false});
      if(res?.error)throw res.error;
      const rows=(res?.data||[]).filter(t=>{
        const a=assignmentForTrade(t); const d=normDate(a?.duty_date||decode(marker(t?.note,'SELL_DATE'))); return !d||d.startsWith(month);
      });
      mergeTrades(rows); chainLoaded.add(key); return {loaded:true,count:rows.length};
    })().catch(error=>{console.warn(`[${VERSION}] outgoing trades`,error);return {loaded:false,error};}).finally(()=>chainLoading.delete(key));
    chainLoading.set(key,task); return task;
  }
  function install(){
    const api=window.v190HrRateNormalization; if(!api||typeof api.otNormalizationBreakdown190!=='function')return false;
    if(api.otNormalizationBreakdown190.__v589Wrapped)return true;
    const prev=api.otNormalizationBreakdown190;
    const wrapped=function(row){
      const n=prev.call(this,row)||{}; const info=n?.tradeInfo; if(!info)return n;
      try{
        const rawItems=Array.isArray(info.trades)&&info.trades.length?info.trades:[{trade:info.trade,assignment:info.assignment,soldHours:info.soldHours,amount:info.amount,claimHours:info.claimHours}];
        const override=explicitRate(row);
        const items=rawItems.map(it=>normalizeItem(it,info,row,override)).filter(it=>Number(it.soldHours||0)>0.004);
        if(!items.length)return {...n,actualHours:0,hrHours:0,segments:[],tradeInfo:{...info,trades:[],soldHours:0,actualHours:0,amount:0,claimHours:0,netOfResale:true},v589NetTrade:true};
        const actual=round2(items.reduce((s,x)=>s+Number(x.soldHours||0),0));
        const hr=round2(items.reduce((s,x)=>s+Number(x.claimHours||0),0));
        const amount=round2(items.reduce((s,x)=>s+Number(x.amount||0),0));
        const resold=round2(items.reduce((s,x)=>s+Number(x.resoldHours||0),0));
        const single=items.length===1?items[0]:null;
        const tradeInfo={...info,
          ...(single?{trade:single.trade,assignment:single.assignment,soldHours:single.soldHours,originalSoldHours:single.originalSoldHours,resoldHours:single.resoldHours,amount:single.amount,claimHours:single.claimHours,paidType:single.paidType,paidRate:single.paidRate,receiverNormalRate:single.receiverNormalRate,rateOverride:single.rateOverride,downstreamTrades:single.downstreamTrades}:{}),
          trades:items,actualHours:actual,soldHours:actual,amount,claimHours:hr,resoldHours:resold,netOfResale:resold>0.004,rateOverride:override||info?.rateOverride||''
        };
        const segments=items.map(x=>({actualHours:round2(x.soldHours),hrHours:round2(x.claimHours),shiftType:codeOf(x.assignment)||n.shiftType||'-',rateType:override?(override==='CLERK'?'เคิก':'MT'):(n.rateType||''),sourceRateType:x.paidType||'',normalRate:x.receiverNormalRate,appliedRate:x.paidRate,isHoliday:holiday(x.assignment?.duty_date||row?.work_date),tradeId:x.trade?.id||'',assignmentId:x.assignment?.id||'',resoldHours:x.resoldHours||0}));
        return {...n,actualHours:actual,hrHours:hr,segments,tradeInfo,isTradeRate:true,v589NetTrade:true,isExplicitRateV589:!!override,rateType:override?(override==='CLERK'?'เคิก':'MT'):(n.rateType||'')};
      }catch(err){ console.warn(`[${VERSION}] fallback`,err); return n; }
    };
    wrapped.__v589Wrapped=true; wrapped.__v589Previous=prev; api.otNormalizationBreakdown190=wrapped;
    return true;
  }
  async function hydrateAndRender({force=false}={}){
    const sid=selectedSid(),month=monthKey();
    try{ await window.cnmiV587?.ensureReceiverTrades?.(month,sid,{force}); }catch(_){ }
    try{ await ensureOutgoingTrades(month,sid,{force}); }catch(_){ }
    install();
    try{ if(String(location.hash||'').startsWith('#/ot')&&typeof renderPage==='function')renderPage(); }catch(_){ }
  }
  function markVersion(){
    document.querySelectorAll('.v531-version-chip,.v532-version-chip,.v542-version-chip,.v520-version-chip,[class*="version-chip"]').forEach(x=>{if(x&&/^v\d+/i.test(String(x.textContent||'').trim())){x.textContent !== 'v711' && (x.textContent='v711');x.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (x.title='Staff Planner v711 · Performance & Modular Runtime');}});
  }
  let tries=0; const timer=setInterval(()=>{tries++;if(install()||tries>100){clearInterval(timer);setTimeout(()=>{markVersion();hydrateAndRender({force:false});},160);}},60);
  window.addEventListener('hashchange',()=>setTimeout(()=>{install();markVersion();hydrateAndRender({force:false});},100));
  window.addEventListener('pageshow',()=>setTimeout(()=>{install();markVersion();hydrateAndRender({force:false});},120));
  document.addEventListener('submit',e=>{if(e.target?.id==='otEditFormV191')setTimeout(()=>{install();hydrateAndRender({force:true});},500);},true);
  document.addEventListener('change',e=>{if(e.target?.id==='v369AdminDetailStaff')setTimeout(()=>hydrateAndRender({force:true}),80);},true);
  window.cnmiV589={version:VERSION,install,effectiveItem,explicitRate,ensureOutgoingTrades,hydrateAndRender};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v589-trade-chain-net-hours-rate-override.js failed",__cnmiPatchError); }
/* ===== END patch-v589-trade-chain-net-hours-rate-override.js ===== */

/* ===== BEGIN patch-v590-ot-rate-override-persistence.js ===== */
try {
/* CNMI Staff Planner V590 — Persist Admin OT rate override across attendance normalization
 *
 * Root cause fixed:
 * - Admin OT edit (V479/V191) stored [OT_RATE_TYPE=MT|CLERK] in note.
 * - Attendance correction (V221) rebuilds note for "ยืนยันอยู่เวรตามตาราง" rows and can
 *   overwrite that token before V589 calculates trade HR.
 * - Result: a row edited to MT could still use the original trade amount (e.g. 1,800 / 130 = 13.85)
 *   instead of the corrected MT holiday rate (15 x 160 / 130 = 18.46).
 *
 * V590 persists the selected Admin override in device as well as note. V221 preserves device
 * when it normalizes attendance rows, and V589 already reads the rate token from note + device.
 * No schema change / no SQL.
 */
(function(){
  'use strict';
  const VERSION='V590_OT_RATE_OVERRIDE_PERSISTENCE';
  if(window.__CNMI_V590_OT_RATE_OVERRIDE_PERSISTENCE__) return;
  window.__CNMI_V590_OT_RATE_OVERRIDE_PERSISTENCE__=true;

  const RATE_RE=/\[OT_RATE_TYPE=(MT|CLERK)\]/ig;
  const pending=new Map();
  function S(){ try{return (typeof state!=='undefined'&&state)||window.state||{};}catch(_){return window.state||{};} }
  function DB(){ try{return (typeof sb!=='undefined'&&sb)||window.sb||null;}catch(_){return window.sb||null;} }
  function cleanToken(v){ return String(v||'').replace(RATE_RE,'').replace(/\s*\|\s*\|\s*/g,' | ').replace(/^\s*\|\s*|\s*\|\s*$/g,'').trim(); }
  function stamp(v,rate){ const r=String(rate||'').toUpperCase()==='CLERK'?'CLERK':'MT'; const clean=cleanToken(v); return `[OT_RATE_TYPE=${r}]${clean?` | ${clean}`:''}`; }
  function formRate(form){ const el=form?.querySelector?.('[name="rate_type_v479"]'); return String(el?.value||'').toUpperCase()==='CLERK'?'CLERK':'MT'; }
  function formId(form){ return String(form?.querySelector?.('[name="id"]')?.value||'').trim(); }
  function stateRow(id){ return (S().otRequests||[]).find(r=>String(r?.id||'')===String(id||''))||null; }

  function stage(form){
    if(!form||form.id!=='otEditFormV191') return null;
    const id=formId(form); if(!id)return null;
    const rate=formRate(form);
    const note=form.querySelector('textarea[name="note"]');
    if(note) note.value=stamp(note.value,rate);
    pending.set(id,{rate,at:Date.now()});
    return {id,rate};
  }

  async function persist(id,rate,attempt=0){
    const db=DB(); if(!db?.from||!id)return false;
    try{
      // Wait until V191 has completed its own update/load cycle, then persist the rate in
      // a field V221 never rebuilds (device). Fetch fresh DB state so we do not overwrite
      // the edit audit text written by V191.
      const sel=await db.from('ot_requests').select('id,device,note').eq('id',id).maybeSingle();
      if(sel?.error) throw sel.error;
      const row=sel?.data||{};
      const device=stamp(row.device,rate).slice(0,250);
      const note=stamp(row.note,rate).slice(0,900);
      const upd=await db.from('ot_requests').update({device,note}).eq('id',id).select('id,device,note').maybeSingle();
      if(upd?.error) throw upd.error;
      const local=stateRow(id);
      if(local){ local.device=device; local.note=note; }
      pending.delete(id);
      // Reload once so Admin detail/approval/monthly summary all read the same persisted row.
      try{
        if(typeof loadAllData==='function') await loadAllData();
        if(String(location.hash||'').startsWith('#/ot')&&typeof renderPage==='function') renderPage();
      }catch(_){
        try{ window.cnmiV589?.hydrateAndRender?.({force:true}); }catch(__){}
      }
      return true;
    }catch(err){
      if(attempt<2){ setTimeout(()=>persist(id,rate,attempt+1),700*(attempt+1)); return false; }
      console.warn(`[${VERSION}] persist rate override failed`,err);
      return false;
    }
  }

  // Capture before V191's document-level click handler stops propagation.
  window.addEventListener('click',e=>{
    const btn=e.target?.closest?.('[data-save-ot-edit-v191]');
    if(!btn)return;
    const staged=stage(btn.closest('#otEditFormV191'));
    if(staged) setTimeout(()=>persist(staged.id,staged.rate,0),950);
  },true);
  window.addEventListener('submit',e=>{
    if(e.target?.id!=='otEditFormV191')return;
    const staged=stage(e.target);
    if(staged) setTimeout(()=>persist(staged.id,staged.rate,0),950);
  },true);

  // Preserve a saved token when callers use the public corrected-row helper. This fixes
  // display normalization immediately where that public API is used. The DB persistence
  // above is the authoritative safeguard for V221's internal/lexical normalizer.
  function wrapCorrected(){
    const api=window.cnmiV221DutyOt;
    if(!api||typeof api.correctedOtRow!=='function'||api.correctedOtRow.__v590Wrapped)return false;
    const prev=api.correctedOtRow;
    const wrapped=function(row){
      const out=prev.call(this,row)||row;
      const token=String(`${row?.device||''} ${row?.note||''}`).match(/\[OT_RATE_TYPE=(MT|CLERK)\]/i);
      if(token&&out){
        const rate=String(token[1]).toUpperCase();
        out.device=stamp(out.device||row?.device,rate).slice(0,250);
        out.note=stamp(out.note,rate).slice(0,900);
      }
      return out;
    };
    wrapped.__v590Wrapped=true; wrapped.__v590Previous=prev; api.correctedOtRow=wrapped; return true;
  }

  // If the just-saved row is normalized before the DB follow-up finishes, use the staged
  // override for this short window so the UI does not flash the old trade amount.
  function wrapNormalization(){
    const api=window.v190HrRateNormalization;
    if(!api||typeof api.otNormalizationBreakdown190!=='function'||api.otNormalizationBreakdown190.__v590Wrapped)return false;
    const prev=api.otNormalizationBreakdown190;
    const wrapped=function(row){
      const id=String(row?.id||''); const p=pending.get(id);
      if(!p)return prev.call(this,row);
      const clone={...row,device:stamp(row?.device,p.rate),note:stamp(row?.note,p.rate)};
      return prev.call(this,clone);
    };
    wrapped.__v590Wrapped=true; wrapped.__v590Previous=prev; api.otNormalizationBreakdown190=wrapped; return true;
  }

  function markVersion(){
    document.querySelectorAll('.v531-version-chip,.v532-version-chip,.v542-version-chip,.v520-version-chip,[class*="version-chip"]').forEach(x=>{
      if(x&&/^v\d+/i.test(String(x.textContent||'').trim())){x.textContent !== 'v711' && (x.textContent='v711');x.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (x.title='Staff Planner v711 · Performance & Modular Runtime');}
    });
  }
  let tries=0; const timer=setInterval(()=>{
    tries++; const a=wrapCorrected(),b=wrapNormalization();
    if((a&&b)||tries>100){clearInterval(timer);setTimeout(markVersion,120);}
  },60);
  window.addEventListener('pageshow',()=>setTimeout(()=>{wrapCorrected();wrapNormalization();markVersion();},120));
  window.addEventListener('hashchange',()=>setTimeout(()=>{wrapCorrected();wrapNormalization();markVersion();},100));
  window.cnmiV590={version:VERSION,stage,persist,wrapCorrected,wrapNormalization};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v590-ot-rate-override-persistence.js failed",__cnmiPatchError); }
/* ===== END patch-v590-ot-rate-override-persistence.js ===== */

/* ===== BEGIN patch-v591-ot-rate-core-persistence.js ===== */
try {
/* CNMI Staff Planner V591 — OT rate override core persistence
 * Core fix lives in app-v545 V191 save + bundled V221 correctedOtRow.
 * This patch only exposes a tiny verifier and version marker.
 */
(function(){
  'use strict';
  const VERSION='V591_OT_RATE_CORE_PERSISTENCE';
  if(window.__CNMI_V591_OT_RATE_CORE_PERSISTENCE__) return;
  window.__CNMI_V591_OT_RATE_CORE_PERSISTENCE__=true;
  function rateToken(row){
    const m=String(`${row?.note||''} ${row?.device||''}`).match(/\[OT_RATE_TYPE=(MT|CLERK)\]/i);
    return m?String(m[1]).toUpperCase():'';
  }
  function mark(){
    document.querySelectorAll('.v531-version-chip,.v532-version-chip,.v542-version-chip,.v520-version-chip,[class*="version-chip"]').forEach(x=>{
      if(x&&/^v\d+/i.test(String(x.textContent||'').trim())){x.textContent !== 'v711' && (x.textContent='v711');x.title !== 'Staff Planner v711 · Performance & Modular Runtime' && (x.title='Staff Planner v711 · Performance & Modular Runtime');}
    });
  }
  setTimeout(mark,120);
  window.addEventListener('pageshow',()=>setTimeout(mark,120));
  window.addEventListener('hashchange',()=>setTimeout(mark,100));
  window.cnmiV591={version:VERSION,rateToken};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v591-ot-rate-core-persistence.js failed",__cnmiPatchError); }
/* ===== END patch-v591-ot-rate-core-persistence.js ===== */

