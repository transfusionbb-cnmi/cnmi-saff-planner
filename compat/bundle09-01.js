
/* Original source: patch-v484-hr-confirm-workflow.js */
try {
/* CNMI Staff Planner V484
 * HR confirmation workflow cleanup.
 *
 * Workflow:
 *   1) Staff records leave in Staff Planner.
 *   2) Staff submits leave in HC iService and presses "ลาในระบบแล้ว".
 *   3) Only then does the leave become an Admin pending task.
 *   4) Admin verifies in HC iService and presses "ตรวจสอบ HR แล้ว".
 *   5) If Admin cannot find it, press "ไม่พบใน HR"; hr_reported_date is
 *      cleared so the Staff reminder returns and asks the staff to fix/reconfirm.
 *
 * No schema change. Requires the existing V481 RPC/view already installed.
 */
(function(){
  'use strict';
  const VERSION='V484_HR_CONFIRM_WORKFLOW';
  const LEAVE_URL='https://www3.ra.mahidol.ac.th/leaveRama/';
  if(window.__CNMI_V484_HR_CONFIRM_WORKFLOW__)return;
  window.__CNMI_V484_HR_CONFIRM_WORKFLOW__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function DB(){try{if(typeof sb!=='undefined'&&sb?.from)return sb;}catch(_){}return window.sb||window.supabaseClient||null;}
  function text(v){return String(v==null?'':v).trim();}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(text(v)):text(v);}catch(_){return text(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function actualAdmin(){try{return typeof isAdmin==='function'&&!!isAdmin();}catch(_){return text(S()?.profile?.role).toLowerCase()==='admin';}}
  function currentId(){try{return typeof currentStaffId==='function'?currentStaffId():S()?.profile?.id||null;}catch(_){return S()?.profile?.id||null;}}
  function effective(row){try{return typeof isLeaveEffective==='function'?!!isLeaveEffective(row):true;}catch(_){return true;}}
  function typeOf(row){try{return typeof leaveDisplayType==='function'?text(leaveDisplayType(row)):text(row?.type||row?.leave_type).split(':::')[0];}catch(_){return text(row?.type||row?.leave_type).split(':::')[0];}}
  function periodOf(row){
    const raw=text(row?.leave_period||row?.period||'เต็มวัน');
    if(!raw||/^(เต็มวัน|ทั้งวัน|full\s*day)$/i.test(raw))return 'เต็มวัน';
    if(/เช้า|morning/i.test(raw))return 'ครึ่งเช้า';
    if(/บ่าย|afternoon/i.test(raw))return 'ครึ่งบ่าย';
    return raw;
  }
  function thaiDate(v){try{return typeof formatThaiDate==='function'?formatThaiDate(v):text(v);}catch(_){return text(v);}}
  function thaiDateTime(v){try{return typeof formatThaiDateTime==='function'?formatThaiDateTime(v):text(v);}catch(_){return text(v);}}
  function rangeOf(row){const a=text(row?.start_date).slice(0,10),b=text(row?.end_date||row?.start_date).slice(0,10);if(!a)return'-';return b&&b!==a?`${thaiDate(a)} – ${thaiDate(b)}`:thaiDate(a);}
  function staffNameSafe(id){try{return typeof staffName==='function'?staffName(id):(typeof staffNick==='function'?staffNick(id):id);}catch(_){return text(id)||'-';}}
  function staffNickSafe(id){try{return typeof staffNick==='function'?staffNick(id):staffNameSafe(id);}catch(_){return staffNameSafe(id);}}
  function reasonOf(row){try{return typeof leaveReasonText==='function'?text(leaveReasonText(row)):text(row?.reason);}catch(_){return text(row?.reason);}}
  function hrFor(row){return (S().hrChecks||[]).find(h=>String(h?.leave_request_id||'')===String(row?.id||''))||null;}
  function isChecked(row){return text(hrFor(row)?.status)==='ตรวจสอบแล้ว';}
  function isReported(row){const h=hrFor(row);return !!h?.hr_reported_date&&text(h?.status)!=='ตรวจสอบแล้ว';}
  function isRetry(row){const h=hrFor(row);return !!h&&!h.hr_reported_date&&text(h.status)==='รอเอกสาร';}
  function realLeave(row){return !!row&&effective(row)&&typeOf(row)!=='ไม่รับเวร';}
  function monthMatch(row,month){if(!month)return true;return text(row?.start_date).startsWith(month)||text(row?.end_date).startsWith(month);}

  function rowsForPage(){
    const staffFilter=text(S().hrFilterStaff||'');
    const monthFilter=text(S().hrFilterMonth||S().monthKey||'');
    return (S().leaves||[])
      .filter(r=>realLeave(r)&&!isChecked(r))
      .filter(r=>!staffFilter||String(r.staff_id)===String(staffFilter))
      .filter(r=>monthMatch(r,monthFilter))
      .sort((a,b)=>{
        const ar=isReported(a)?0:1,br=isReported(b)?0:1;
        if(ar!==br)return ar-br;
        return text(a.start_date).localeCompare(text(b.start_date))||text(a.created_at).localeCompare(text(b.created_at));
      });
  }
  function allAdminActionRows(){
    return (S().leaves||[])
      .filter(r=>realLeave(r)&&!isChecked(r)&&isReported(r))
      .sort((a,b)=>text(a.start_date).localeCompare(text(b.start_date)));
  }

  function staffConfirmHtml(row){
    const h=hrFor(row);
    if(h?.hr_reported_date){
      const time=h?.checked_at?`<small>ยืนยัน ${esc(thaiDateTime(h.checked_at))}</small>`:`<small>ยืนยันวันที่ ${esc(thaiDate(h.hr_reported_date))}</small>`;
      return `<div class="v484-confirm-state is-reported"><span>✓ น้องแจ้งแล้ว</span>${time}</div>`;
    }
    if(isRetry(row))return `<div class="v484-confirm-state is-retry"><span>⚠ ต้องยืนยันใหม่</span><small>Admin ตรวจไม่พบใน HC iService</small></div>`;
    return `<div class="v484-confirm-state is-waiting"><span>ยังไม่แจ้ง</span><small>รอน้องกด “ลาในระบบแล้ว”</small></div>`;
  }
  function hrStatusHtml(row){
    const h=hrFor(row);
    if(h?.hr_reported_date)return `<span class="v484-status is-pending">รอตรวจสอบ HR</span>`;
    if(isRetry(row))return `<span class="v484-status is-retry">ไม่พบใน HR • รอน้องแก้ไข</span>`;
    return `<span class="v484-status is-staff">รอน้องดำเนินการ</span>`;
  }
  function actionHtml(row){
    if(!isReported(row))return `<span class="v484-no-action">— รอน้องยืนยัน —</span>`;
    return `<div class="v484-actions">
      <button type="button" class="v484-verify-btn" data-v484-hr-verify="${esc(row.id)}">✓ ตรวจสอบ HR แล้ว</button>
      <button type="button" class="v484-notfound-btn" data-v484-hr-notfound="${esc(row.id)}">ไม่พบใน HR</button>
    </div>`;
  }
  function leaveHtml(row){
    const t=typeOf(row),p=periodOf(row),reason=reasonOf(row);
    return `<div class="v484-leave-info"><b>${esc(t)}</b><span class="v484-period">${esc(p)}</span><small>${esc(rangeOf(row))}</small>${reason?`<small>เหตุผล: ${esc(reason)}</small>`:''}</div>`;
  }

  function copySummaryText(rows){
    const action=rows.filter(isReported),waiting=rows.filter(r=>!isReported(r));
    const out=[];
    out.push('สรุปสถานะลาใน HC iService','');
    if(action.length){
      out.push(`น้องแจ้งแล้ว รอตรวจ HR ${action.length} รายการ`);
      action.forEach(r=>out.push(`- ${staffNickSafe(r.staff_id)} — ${typeOf(r)} ${periodOf(r)} — ${rangeOf(r)}`));
      out.push('');
    }
    if(waiting.length){
      out.push(`รอน้องดำเนินการ ${waiting.length} รายการ`);
      waiting.forEach(r=>out.push(`- ${staffNickSafe(r.staff_id)} — ${typeOf(r)} ${periodOf(r)} — ${rangeOf(r)}${isRetry(r)?' — Admin ตรวจไม่พบ กรุณายืนยันใหม่':''}`));
    }
    return out.join('\n').trim();
  }

  function renderHrPageV484(){
    if(!actualAdmin()){
      try{return typeof noPermission==='function'?noPermission():'';}catch(_){return'';}
    }
    const rows=rowsForPage();
    const actionCount=rows.filter(isReported).length;
    const waitingCount=rows.length-actionCount;
    const staffFilter=text(S().hrFilterStaff||'');
    const monthFilter=text(S().hrFilterMonth||S().monthKey||'');
    const staffOptions=(()=>{try{return typeof orderedStaff==='function'?orderedStaff(S().staff||[]):S().staff||[];}catch(_){return S().staff||[];}})();

    const tableRows=rows.map(r=>`<tr class="${isReported(r)?'v484-row-action':'v484-row-waiting'}">
      <td><b>${esc(staffNameSafe(r.staff_id))}</b></td>
      <td>${leaveHtml(r)}</td>
      <td>${staffConfirmHtml(r)}</td>
      <td>${hrStatusHtml(r)}</td>
      <td>${actionHtml(r)}</td>
    </tr>`).join('');
    const cards=rows.map(r=>`<div class="mobile-card v484-hr-card ${isReported(r)?'is-action':'is-waiting'}">
      <div class="section-title"><h3>${esc(staffNickSafe(r.staff_id))}</h3>${hrStatusHtml(r)}</div>
      ${leaveHtml(r)}
      <div class="v484-mobile-line"><b>น้องยืนยัน:</b>${staffConfirmHtml(r)}</div>
      <div class="v484-mobile-action">${actionHtml(r)}</div>
    </div>`).join('');

    return `<div class="card v484-hr-page">
      <div class="section-title v484-title"><div><h3>ตรวจสอบ HR</h3><p class="muted">น้องกด “ลาในระบบแล้ว” ก่อน รายการจึงจะเป็นงานรอตรวจของ Admin</p></div><a class="v484-open-hc" href="${LEAVE_URL}" target="_blank" rel="noopener noreferrer external">เปิด HC iService ↗</a></div>
      <div class="toolbar compact-filter">
        <label>คน <select id="hrFilterStaff"><option value="">ทุกคน</option>${staffOptions.map(s=>`<option value="${esc(s.id)}" ${String(staffFilter)===String(s.id)?'selected':''}>${esc(s.nickname||s.full_name)}</option>`).join('')}</select></label>
        <label>เดือน <input type="month" id="hrFilterMonth" value="${esc(monthFilter)}"></label>
        <button type="button" class="ghost-btn v484-copy" data-v484-copy-summary>คัดลอกสรุปส่ง LINE</button>
      </div>
      <div class="v484-summary-strip">
        <div class="v484-summary-box is-action"><b>${actionCount}</b><span>น้องแจ้งแล้ว • รอตรวจ HR</span></div>
        <div class="v484-summary-box is-waiting"><b>${waitingCount}</b><span>รอน้องดำเนินการ</span></div>
      </div>
      <div class="v484-workflow-note"><b>วิธีใช้:</b> เปิด HC iService จากหน้านี้ → ตรวจรายการของน้อง → ถ้าพบกด “ตรวจสอบ HR แล้ว” • ถ้าไม่พบกด “ไม่พบใน HR” ระบบจะกลับไปเตือนน้องให้อีกครั้ง</div>
      ${rows.length?`<div class="table-wrap desktop-table v484-table"><table><thead><tr><th>เจ้าหน้าที่</th><th>การลา</th><th>น้องยืนยัน</th><th>สถานะ HR</th><th>จัดการ</th></tr></thead><tbody>${tableRows}</tbody></table></div><div class="mobile-cards v484-mobile-cards">${cards}</div>`:(typeof empty==='function'?empty('ไม่มีรายการลาตามตัวกรองนี้'):'<div class="empty">ไม่มีรายการลาตามตัวกรองนี้</div>')}
    </div>`;
  }

  try{window.renderHrPage=renderHrPage=renderHrPageV484;}catch(_){window.renderHrPage=renderHrPageV484;}

  /* V460 dashboard Admin center asks V437 for HR pending rows at runtime.
     Return ONLY rows Staff already confirmed in HC iService. */
  try{
    if(window.cnmiHrSummaryV437){
      window.cnmiHrSummaryV437.pendingRows=allAdminActionRows;
      window.cnmiHrSummaryV437.pendingStatus=function(row){
        const h=hrFor(row);
        if(h?.hr_reported_date)return {key:'waiting',label:'น้องแจ้งแล้ว · รอตรวจสอบ HR',tone:'orange',h};
        if(isRetry(row))return {key:'action',label:'ไม่พบใน HR · รอน้องยืนยันใหม่',tone:'red',h};
        return {key:'action',label:'รอน้องดำเนินการ',tone:'gray',h};
      };
    }
    if(window.cnmiV460?.pendingCache){
      window.cnmiV460.pendingCache.status='idle';
      window.cnmiV460.pendingCache.categories=[];
      window.cnmiV460.pendingCache.loadedAt=0;
    }
  }catch(err){console.warn(`[${VERSION}] pending center API`,err);}

  function confirmSafe(message,title){
    try{if(typeof confirmDialog==='function')return Promise.resolve(confirmDialog(message,title)).then(Boolean);}catch(_){ }
    return Promise.resolve(window.confirm(message));
  }
  async function refreshAfterAdminAction(message){
    try{if(typeof loadAllData==='function')await loadAllData();}catch(err){console.warn(`[${VERSION}] loadAllData`,err);}
    try{
      if(window.cnmiV460?.pendingCache){window.cnmiV460.pendingCache.status='idle';window.cnmiV460.pendingCache.loadedAt=0;}
      if(window.cnmiV460?.loadAdminPending)await window.cnmiV460.loadAdminPending(true);
    }catch(err){console.warn(`[${VERSION}] refresh pending`,err);}
    try{if(typeof renderPage==='function')renderPage();}catch(_){ }
    try{if(typeof showToast==='function')showToast(message);}catch(_){ }
  }
  async function verifyHr(leaveId,button){
    if(!actualAdmin())return;
    const leave=(S().leaves||[]).find(r=>String(r?.id||'')===String(leaveId||''));
    const h=leave?hrFor(leave):null;
    if(!leave||!h)return typeof showToast==='function'&&showToast('ไม่พบข้อมูล HR ของรายการนี้');
    if(!h.hr_reported_date)return typeof showToast==='function'&&showToast('น้องยังไม่ได้กด “ลาในระบบแล้ว”');
    const ok=await confirmSafe(`ยืนยันว่าตรวจพบรายการ ${typeOf(leave)} ของ ${staffNickSafe(leave.staff_id)} (${rangeOf(leave)}) ใน HC iService แล้ว?`,'ตรวจสอบ HR แล้ว');
    if(!ok)return;
    const db=DB();if(!db)return;
    const old=button?.textContent;try{if(button){button.disabled=true;button.textContent='กำลังบันทึก…';}}catch(_){ }
    try{
      const q=await db.from('hr_checks').update({status:'ตรวจสอบแล้ว',checked_by:currentId(),checked_at:new Date().toISOString()}).eq('leave_request_id',leave.id).neq('status','ตรวจสอบแล้ว');
      if(q?.error)throw q.error;
      await refreshAfterAdminAction('ตรวจสอบ HR แล้ว');
    }catch(err){console.warn(`[${VERSION}] verify`,err);if(typeof showToast==='function')showToast(text(err?.message||err||'บันทึกไม่สำเร็จ'));}
    finally{try{if(button){button.disabled=false;button.textContent=old||'✓ ตรวจสอบ HR แล้ว';}}catch(_){ }}
  }
  async function markNotFound(leaveId,button){
    if(!actualAdmin())return;
    const leave=(S().leaves||[]).find(r=>String(r?.id||'')===String(leaveId||''));
    const h=leave?hrFor(leave):null;
    if(!leave||!h)return typeof showToast==='function'&&showToast('ไม่พบข้อมูล HR ของรายการนี้');
    const ok=await confirmSafe(`ตรวจไม่พบรายการ ${typeOf(leave)} ของ ${staffNickSafe(leave.staff_id)} (${rangeOf(leave)}) ใน HC iService ใช่หรือไม่?\n\nระบบจะกลับไปเตือนน้องให้ตรวจสอบและกด “ลาในระบบแล้ว” ใหม่`,'ไม่พบใน HR');
    if(!ok)return;
    const db=DB();if(!db)return;
    const old=button?.textContent;try{if(button){button.disabled=true;button.textContent='กำลังบันทึก…';}}catch(_){ }
    try{
      const q=await db.from('hr_checks').update({
        status:'รอเอกสาร',
        hr_reported_date:null,
        checked_by:currentId(),
        checked_at:new Date().toISOString(),
        note:'Admin ตรวจไม่พบใน HC iService กรุณาตรวจสอบ/บันทึกลาในระบบ และกด “ลาในระบบแล้ว” ใหม่'
      }).eq('leave_request_id',leave.id).neq('status','ตรวจสอบแล้ว');
      if(q?.error)throw q.error;
      await refreshAfterAdminAction('ส่งกลับให้น้องตรวจสอบ HC iService ใหม่แล้ว');
    }catch(err){console.warn(`[${VERSION}] not found`,err);if(typeof showToast==='function')showToast(text(err?.message||err||'บันทึกไม่สำเร็จ'));}
    finally{try{if(button){button.disabled=false;button.textContent=old||'ไม่พบใน HR';}}catch(_){ }}
  }

  async function copyText(value){
    if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);return;}
    const ta=document.createElement('textarea');ta.value=value;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();
  }

  document.addEventListener('click',async e=>{
    const verify=e.target?.closest?.('[data-v484-hr-verify]');
    if(verify){e.preventDefault();e.stopPropagation();await verifyHr(verify.getAttribute('data-v484-hr-verify'),verify);return;}
    const nf=e.target?.closest?.('[data-v484-hr-notfound]');
    if(nf){e.preventDefault();e.stopPropagation();await markNotFound(nf.getAttribute('data-v484-hr-notfound'),nf);return;}
    const cp=e.target?.closest?.('[data-v484-copy-summary]');
    if(cp){e.preventDefault();e.stopPropagation();try{await copyText(copySummaryText(rowsForPage()));if(typeof showToast==='function')showToast('คัดลอกสรุปแล้ว');}catch(_){if(typeof showToast==='function')showToast('คัดลอกไม่สำเร็จ');}}
  },true);

  /* If Admin previously pressed "ไม่พบใน HR", V481 naturally makes the Staff
     reminder visible again because hr_reported_date is null. Add an explicit
     reason so Staff knows why it came back. */
  function decorateRetryReminder(root=document){
    if(actualAdmin())return;
    root.querySelectorAll?.('[data-v481-mark-hr]').forEach(btn=>{
      const leaveId=btn.getAttribute('data-v481-mark-hr');
      const leave=(S().leaves||[]).find(r=>String(r?.id||'')===String(leaveId||''));
      if(!leave||!isRetry(leave))return;
      const item=btn.closest('.v481-reminder-item');if(!item||item.querySelector('[data-v484-retry-note], .v481-month-status.is-retry'))return;
      const main=item.querySelector('.v481-reminder-main');
      if(main)main.insertAdjacentHTML('beforeend','<div class="v484-staff-retry" data-v484-retry-note><b>⚠ Admin ตรวจไม่พบใน HC iService</b><span>กรุณาตรวจสอบ/บันทึกลาในระบบให้เรียบร้อย แล้วกด “ลาในระบบแล้ว” อีกครั้ง</span></div>');
    });
  }
  const mo=window.cnmiPerf.observe("patch-v484-hr-confirm-workflow.js",()=>decorateRetryReminder(document));
  try{mo.observe(document.getElementById('pageContent')||document.body,{childList:true,subtree:true});}catch(_){ }
  setTimeout(()=>decorateRetryReminder(document),100);
  setTimeout(()=>decorateRetryReminder(document),500);

  const style=document.createElement('style');
  style.id='cnmi-v484-style';
  style.textContent=`
    .v484-title{align-items:flex-start}.v484-title>div{min-width:0}.v484-title p{margin:4px 0 0;font-size:12px}
    .v484-open-hc{display:inline-flex;align-items:center;justify-content:center;padding:9px 12px;border:1px solid #bfe3f8;border-radius:10px;background:#eaf7ff;color:#1675ad;text-decoration:none;font-size:11px;font-weight:900;white-space:nowrap}
    .v484-summary-strip{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}.v484-summary-box{display:flex;align-items:baseline;gap:8px;padding:11px 13px;border:1px solid #dce7ef;border-radius:13px;background:#fbfdff}.v484-summary-box b{font-size:24px;color:#2d78aa}.v484-summary-box span{font-size:12px;font-weight:800;color:#566f84}.v484-summary-box.is-action{border-color:#f0d29f;background:#fffaf1}.v484-summary-box.is-action b{color:#b56a0c}.v484-summary-box.is-waiting{background:#f8fafc}
    .v484-workflow-note{margin:0 0 12px;padding:9px 11px;border-radius:10px;background:#f4f8fb;color:#526b7f;font-size:11px;line-height:1.5}.v484-workflow-note b{color:#2f526b}
    .v484-table table{min-width:920px}.v484-table th,.v484-table td{vertical-align:middle}.v484-row-action{background:#fffdf8}.v484-row-waiting{background:#fcfdfe}
    .v484-leave-info{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.v484-leave-info>b{color:#344f64}.v484-leave-info small{display:block;width:100%;color:#75899a;font-size:10px;line-height:1.35}.v484-period{display:inline-flex;padding:3px 7px;border-radius:999px;background:#eaf3ff;color:#275f94;border:1px solid #cfe3f7;font-size:9px;font-weight:900}
    .v484-confirm-state{display:grid;gap:3px}.v484-confirm-state>span,.v484-status{display:inline-flex;width:max-content;max-width:100%;align-items:center;padding:4px 8px;border-radius:999px;font-size:10px;font-weight:900;line-height:1.25}.v484-confirm-state small{font-size:9px;color:#7a8d9d}.v484-confirm-state.is-reported>span{background:#eaf8ef;color:#197348}.v484-confirm-state.is-waiting>span{background:#f1f4f6;color:#647482}.v484-confirm-state.is-retry>span{background:#fff2ed;color:#b34a2d}.v484-status.is-pending{background:#fff4df;color:#9b5c05}.v484-status.is-staff{background:#f1f4f6;color:#647482}.v484-status.is-retry{background:#fff0ef;color:#b13a33}
    .v484-actions{display:flex;gap:6px;flex-wrap:wrap}.v484-actions button{appearance:none;border-radius:9px;padding:7px 9px;font:inherit;font-size:10px;font-weight:900;cursor:pointer}.v484-verify-btn{border:1px solid #9fd7b7;background:#eaf8ef;color:#197348}.v484-notfound-btn{border:1px solid #f1c1bd;background:#fff5f4;color:#b13c34}.v484-actions button:disabled{opacity:.55;cursor:wait}.v484-no-action{color:#8a99a5;font-size:10px;font-weight:700}.v484-copy{margin-left:auto}
    .v484-mobile-cards{display:none}.v484-mobile-line{display:grid;gap:5px}.v484-mobile-line>b{color:#536a7d}.v484-mobile-action{padding-top:4px}.v484-hr-card.is-action{border-color:#f0d29f;background:#fffdf9}.v484-staff-retry{display:grid;gap:2px;margin-top:3px;padding:7px 9px;border:1px solid #ffc9c3;border-radius:9px;background:#fff3f1}.v484-staff-retry b{color:#ae3d32;font-size:10px}.v484-staff-retry span{color:#8f554f;font-size:9px;line-height:1.4}
    @media(max-width:820px){
      .v484-title{gap:9px}.v484-title h3{font-size:19px}.v484-title p{font-size:11px;line-height:1.4}.v484-open-hc{padding:8px 9px;font-size:10px}
      .v484-summary-strip{gap:7px}.v484-summary-box{padding:9px 10px;display:grid;gap:2px}.v484-summary-box b{font-size:22px}.v484-summary-box span{font-size:10px;line-height:1.3}
      .v484-workflow-note{font-size:10px}.v484-table{display:none!important}.v484-mobile-cards{display:grid!important;gap:9px}.v484-hr-card{gap:9px}.v484-hr-card .section-title{align-items:center}.v484-hr-card .section-title h3{font-size:17px}.v484-leave-info>b{font-size:13px}.v484-leave-info small{font-size:11px}.v484-period{font-size:10px}.v484-confirm-state>span,.v484-status{font-size:10px}.v484-confirm-state small{font-size:10px}.v484-actions{display:grid;grid-template-columns:1fr 1fr}.v484-actions button{font-size:11px;padding:9px 8px}.v484-no-action{display:block;text-align:center;padding:8px;font-size:11px}.v484-copy{margin-left:0;width:100%}.v484-staff-retry b{font-size:11px}.v484-staff-retry span{font-size:10px}
    }
  `;
  document.head.appendChild(style);

  window.cnmiHrWorkflowV484={version:VERSION,rowsForPage,allAdminActionRows,isReported,isRetry};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v484-hr-confirm-workflow.js", error); }
;

/* Original source: patch-v487-activity-multi-attachments.js */
try {
/* CNMI Staff Planner V487
 * Activity attachments UX
 * - View activity attachments from activity search cards and Dashboard activity cards.
 * - Supports legacy single attachment_path and V487 multi-file JSON values.
 * - No schema change: multi-file metadata is stored in the existing attachment_path text field.
 */
(function(){
  'use strict';
  if(window.__CNMI_V487_ACTIVITY_MULTI_ATTACHMENTS__) return;
  window.__CNMI_V487_ACTIVITY_MULTI_ATTACHMENTS__=true;

  const S=()=>window.state||state;
  const DB=()=>window.sb||sb;
  const esc=v=>typeof escapeHtml==='function'?escapeHtml(v==null?'':String(v)):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function fallbackParse(value){
    if(!value) return [];
    if(Array.isArray(value)) return value.map(normalize).filter(Boolean);
    if(typeof value==='object'){const one=normalize(value);return one?[one]:[];}
    const raw=String(value||'').trim();
    if(!raw) return [];
    if(/^[\[{]/.test(raw)){
      try{const parsed=JSON.parse(raw),list=Array.isArray(parsed)?parsed:[parsed];return list.map(normalize).filter(Boolean);}catch(_){}
    }
    const one=normalize(raw);return one?[one]:[];
  }
  function normalize(item,index=0){
    if(!item) return null;
    if(typeof item==='string') return {path:item,name:nameFromPath(item,index),mime:''};
    const path=String(item.path||item.attachment_path||item.url||'').trim();
    if(!path) return null;
    return {path,name:String(item.name||item.file_name||nameFromPath(path,index)).trim(),mime:String(item.mime||item.type||'').trim()};
  }
  function nameFromPath(path,index=0){
    const raw=String(path||'').split('?')[0].split('/').pop()||'';
    const clean=raw.replace(/^\d+_/,'').replace(/_+/g,' ').trim();
    return clean&&/[A-Za-z0-9ก-๙]/.test(clean)?clean:`ไฟล์แนบ ${index+1}`;
  }
  function parse(value){
    try{return window.cnmiActivityAttachmentsV487?.parse?window.cnmiActivityAttachmentsV487.parse(value):fallbackParse(value);}catch(_){return fallbackParse(value);}
  }
  function activityById(id){return (S().activities||[]).find(row=>String(row.id)===String(id));}

  async function openAttachment(activityId,index){
    const row=activityById(activityId);
    if(!row) throw new Error('ไม่พบกิจกรรมนี้ กรุณารีเฟรชแล้วลองอีกครั้ง');
    const files=parse(row.attachment_path),file=files[Number(index)];
    if(!file?.path) throw new Error('ไม่พบไฟล์แนบนี้');
    const path=String(file.path).trim();
    if(/^https?:\/\//i.test(path)){window.open(path,'_blank','noopener,noreferrer');return;}

    // Open a blank tab synchronously so iPhone/iPad/Safari does not block the popup after await.
    const preview=window.open('about:blank','_blank');
    try{
      if(preview){preview.document.title='กำลังเปิดไฟล์แนบ…';preview.document.body.innerHTML='<div style="font:16px system-ui;padding:24px">กำลังเปิดไฟล์แนบ…</div>';}
      const clean=path.replace(/^staff-files\//,'').replace(/^\/+/, '');
      const res=await DB().storage.from('staff-files').download(clean);
      if(res.error) throw res.error;
      const url=URL.createObjectURL(res.data);
      if(preview){preview.location.href=url;setTimeout(()=>URL.revokeObjectURL(url),120000);}
      else{
        const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.click();setTimeout(()=>URL.revokeObjectURL(url),120000);
      }
    }catch(err){
      try{preview?.close();}catch(_){}
      throw err;
    }
  }

  function buttonsFor(row,compact=false){
    const files=parse(row?.attachment_path);
    if(!files.length) return '';
    return `<div class="v487-dashboard-files ${compact?'is-compact':''}">${files.map((file,index)=>`<button type="button" class="tiny-btn v487-view-file-btn" data-v487-open-activity-file="${esc(row.id)}:${index}" title="${esc(file.name||`ไฟล์แนบ ${index+1}`)}">📎 ${compact?`ไฟล์ ${index+1}`:`${esc(file.name||`ดูไฟล์ ${index+1}`)}`}</button>`).join('')}</div>`;
  }

  function decorateDashboard(){
    document.querySelectorAll('.v397-activity-item').forEach(item=>{
      if(item.querySelector('.v487-dashboard-files')) return;
      const title=String(item.querySelector('b')?.textContent||'').trim();
      if(!title) return;
      const rows=(S().activities||[]).filter(row=>String(row.title||'').trim()===title && parse(row.attachment_path).length);
      if(!rows.length) return;
      // Usually one visible activity corresponds to one row. If titles repeat, show unique files from the first matching row.
      const html=buttonsFor(rows[0],true);
      if(html) item.insertAdjacentHTML('beforeend',html);
    });
  }

  function decorateForm(){
    const input=document.querySelector('#activityForm input[name="file"]');
    if(!input) return;
    input.multiple=true;
    const label=input.closest('label');
    if(label&&!label.querySelector('.v487-upload-hint')){
      const hint=document.createElement('small');hint.className='hint v487-upload-hint';hint.textContent='เลือกพร้อมกันได้หลายไฟล์ และกลับมาแก้ไขเพื่อเพิ่มไฟล์ภายหลังได้';label.appendChild(hint);
    }
  }

  function decorate(){decorateForm();decorateDashboard();}

  document.addEventListener('click',async e=>{
    const btn=e.target.closest('[data-v487-open-activity-file]');
    if(!btn) return;
    e.preventDefault();e.stopPropagation();
    const raw=String(btn.getAttribute('data-v487-open-activity-file')||'');
    const cut=raw.lastIndexOf(':');
    if(cut<0) return;
    const activityId=raw.slice(0,cut),index=Number(raw.slice(cut+1));
    btn.disabled=true;
    const oldText=btn.textContent;
    btn.textContent='กำลังเปิด…';
    try{await openAttachment(activityId,index);}catch(err){if(typeof showToast==='function')showToast('เปิดไฟล์แนบไม่สำเร็จ: '+(err?.message||String(err)));}
    finally{btn.disabled=false;btn.textContent=oldText;}
  },true);

  let queued=false;
  const queue=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;decorate();});};
  const observer=window.cnmiPerf.observe("patch-v487-activity-multi-attachments.js",queue);
  function start(){decorate();observer.observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();

  const style=document.createElement('style');
  style.textContent=`
    .v487-attachment-field{display:block}.v487-existing-files{margin-top:8px;padding:9px;border:1px solid #dbe8f4;border-radius:12px;background:#f8fbfe}.v487-existing-title{font-weight:800;margin-bottom:6px;color:#445d73}.v487-existing-file{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:5px 0;border-top:1px dashed #e1eaf1}.v487-existing-file:first-of-type{border-top:0}.v487-file-name{min-width:0;flex:1;overflow-wrap:anywhere;color:#4b6074;font-size:.84rem}.v487-keep-file{display:flex!important;align-items:center;gap:5px!important;font-size:.78rem!important;color:#5c6f82!important}.v487-keep-file input{width:auto!important;min-height:0!important}.v487-upload-hint{display:block;margin-top:5px;line-height:1.35}.v487-file-buttons,.v487-dashboard-files{display:flex;gap:6px;flex-wrap:wrap}.v487-view-file-btn{max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.v487-dashboard-files{margin-top:7px}.v487-dashboard-files.is-compact .v487-view-file-btn{font-size:12px;padding:5px 8px}.v487-activity-files b{font-weight:400}
    @media(max-width:760px){.v487-existing-file{align-items:flex-start}.v487-file-name{flex-basis:100%;order:3}.v487-view-file-btn{max-width:100%}.v487-dashboard-files.is-compact .v487-view-file-btn{min-height:34px}}
  `;
  document.head.appendChild(style);
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",'[V487_ACTIVITY_MULTI_ATTACHMENTS] loaded');
})();

} catch (error) { console.error("[v569] patch-v487-activity-multi-attachments.js", error); }
;

/* Original source: patch-v488-training-position-shortage.js */
try {
/* CNMI Staff Planner V488
 * Full-day training -> show position shortage for daytime staff and physician consult.
 * No database/schema changes.
 */
(function () {
  'use strict';

  const VERSION = 'V488';
  const FULL_DAY_MINUTES = 360; // 6 hours: includes common 09:00-16:00 training days.
  const POSITION_CODES_RE = /\b(?:BB|DR)-[A-Za-z0-9+& -]+/i;

  function norm(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  }

  function parseParticipantIds(v) {
    if (Array.isArray(v)) return v.filter(Boolean).map(String);
    if (v == null || v === '') return [];
    if (typeof v === 'string') {
      const s = v.trim();
      if (!s) return [];
      try {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed)) return parsed.filter(Boolean).map(String);
      } catch (_) {}
      return s.split(',').map(x => x.trim()).filter(Boolean);
    }
    return [];
  }

  function minutes(t) {
    const m = String(t || '').match(/^(\d{1,2}):(\d{2})/);
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  }

  function durationMinutes(start, end) {
    const a = minutes(start), b0 = minutes(end);
    if (a == null || b0 == null) return 0;
    let b = b0;
    if (b <= a) b += 24 * 60;
    return b - a;
  }

  function isFullDayTraining(a) {
    if (!a || norm(a.event_type) !== 'อบรม') return false;
    const dur = durationMinutes(a.start_time, a.end_time);
    if (dur >= FULL_DAY_MINUTES) return true;
    const st = minutes(a.start_time), en = minutes(a.end_time);
    return st != null && en != null && st <= 9 * 60 && en >= 15 * 60 + 30;
  }

  function inDateRange(date, start, end) {
    const d = String(date || '');
    return !!d && (!start || d >= String(start)) && (!end || d <= String(end));
  }

  const THAI_MONTHS = {
    'ม.ค.': 1, 'ก.พ.': 2, 'มี.ค.': 3, 'เม.ย.': 4, 'พ.ค.': 5, 'มิ.ย.': 6,
    'ก.ค.': 7, 'ส.ค.': 8, 'ก.ย.': 9, 'ต.ค.': 10, 'พ.ย.': 11, 'ธ.ค.': 12
  };
  function pad2(n) { return String(n).padStart(2, '0'); }

  function parseThaiDateText(s) {
    const m = norm(s).match(/(\d{1,2})\s+(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s+(\d{4})/);
    if (!m) return '';
    let y = Number(m[3]);
    if (y > 2400) y -= 543;
    return `${y}-${pad2(THAI_MONTHS[m[2]])}-${pad2(Number(m[1]))}`;
  }

  function dashboardDate() {
    try {
      const keys = ['dashboardDate', 'dashboardSelectedDate', 'selectedDashboardDate', 'dashboardDateKey', 'selectedDate'];
      for (const k of keys) {
        const v = (typeof state !== 'undefined' && state) ? state[k] : null;
        if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
        if (v instanceof Date && !Number.isNaN(v.getTime())) {
          return `${v.getFullYear()}-${pad2(v.getMonth()+1)}-${pad2(v.getDate())}`;
        }
      }
    } catch (_) {}

    const root = document.getElementById('pageContent');
    if (root) {
      const dateInputs = Array.from(root.querySelectorAll('input[type="date"]'));
      for (const input of dateInputs) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(input.value || '')) return input.value;
      }
    }
    const title = document.getElementById('pageTitle');
    const parsedTitle = parseThaiDateText(title ? title.textContent : '');
    if (parsedTitle) return parsedTitle;
    const parsedRoot = parseThaiDateText(root ? root.textContent : '');
    if (parsedRoot) return parsedRoot;

    const now = new Date();
    return `${now.getFullYear()}-${pad2(now.getMonth()+1)}-${pad2(now.getDate())}`;
  }

  function exactTextElements(root, text) {
    if (!root || !text) return [];
    const out = [];
    const all = root.querySelectorAll('span,button,b,strong,small,p,div,td');
    for (const el of all) {
      if (norm(el.textContent) === text) out.push(el);
    }
    return out;
  }

  function findSectionRoot(root, headingText) {
    if (!root) return null;
    const heads = Array.from(root.querySelectorAll('h1,h2,h3,h4,b,strong,div'))
      .filter(el => norm(el.textContent) === headingText || norm(el.textContent).startsWith(headingText));
    for (const h of heads) {
      let n = h;
      while (n && n !== root) {
        if (n.classList && n.classList.contains('card')) return n;
        n = n.parentElement;
      }
    }
    return null;
  }

  function closestPositionCard(nameEl, root) {
    let n = nameEl;
    while (n && n !== root) {
      const t = norm(n.textContent);
      if (POSITION_CODES_RE.test(t) && t.length < 420) return n;
      n = n.parentElement;
    }
    return null;
  }

  function closestConsultCard(nameEl, root) {
    let n = nameEl;
    while (n && n !== root) {
      const t = norm(n.textContent);
      if (/\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}/.test(t) && /(Donor|Blood Bank|Donor\s*&\s*BB)/i.test(t) && t.length < 500) return n;
      n = n.parentElement;
    }
    return null;
  }

  function addStatus(card, training, doctorMode) {
    if (!card || card.querySelector(':scope > .v488-training-shortage')) return;
    if (/ลาทั้งวัน|ลาครึ่ง|ตำแหน่งขาด|ขาดช่วง/.test(norm(card.textContent))) return;

    card.classList.add('v488-training-missing-card');
    const row = document.createElement('div');
    row.className = 'v488-training-shortage';
    const title = norm(training && training.title);
    row.innerHTML = `<span class="badge blue v488-training-badge" title="${escapeAttr(title || 'อบรมทั้งวัน')}">🎓 อบรมทั้งวัน</span><span class="badge red v488-missing-badge">⚠ ${doctorMode ? 'Consult ขาด' : 'ตำแหน่งขาด'}</span>`;
    card.appendChild(row);
  }

  function escapeAttr(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function trainingOverlapsConsult(training, card) {
    const m = norm(card.textContent).match(/(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})/);
    if (!m) return true;
    const ts = minutes(training.start_time), te0 = minutes(training.end_time);
    let cs = minutes(m[1]), ce = minutes(m[2]);
    if (ts == null || te0 == null || cs == null || ce == null) return true;
    let te = te0;
    if (te <= ts) te += 1440;
    if (ce <= cs) ce += 1440;
    // Compare daytime interval and, if consult crosses midnight, its same-day portion.
    return Math.max(ts, cs) < Math.min(te, ce);
  }

  function restorePrevious() {
    document.querySelectorAll('.v488-training-shortage').forEach(el => el.remove());
    document.querySelectorAll('.v488-training-missing-card').forEach(el => el.classList.remove('v488-training-missing-card'));
    document.querySelectorAll('[data-v488-original-text]').forEach(el => {
      el.textContent = el.dataset.v488OriginalText;
      delete el.dataset.v488OriginalText;
    });
    document.querySelectorAll('.v488-summary-training').forEach(el => el.remove());
  }

  function leafWithRegex(root, re) {
    if (!root) return null;
    const els = Array.from(root.querySelectorAll('span,small,b,strong,div'));
    return els.find(el => el.children.length === 0 && re.test(norm(el.textContent))) || null;
  }

  function decrementReadyText(root, count, regex) {
    if (!root || !count) return;
    const el = leafWithRegex(root, regex);
    if (!el) return;
    const text = norm(el.textContent);
    const m = text.match(/(\d+)\s*\/\s*(\d+)/);
    if (!m) return;
    if (!el.dataset.v488OriginalText) el.dataset.v488OriginalText = el.textContent;
    const ready = Math.max(0, Number(m[1]) - count);
    el.textContent = text.replace(/\d+\s*\/\s*\d+/, `${ready}/${m[2]}`);
  }

  function nearestReadyGroup(card, sectionRoot) {
    let n = card && card.parentElement;
    while (n && n !== sectionRoot) {
      if (/พร้อม\s*\d+\s*\/\s*\d+/.test(norm(n.textContent))) return n;
      n = n.parentElement;
    }
    return null;
  }

  function findStaffById(id) {
    try {
      return (state.staff || []).find(s => String(s.id) === String(id));
    } catch (_) { return null; }
  }

  function staffLabel(st) {
    return norm(st && (st.nickname || st.full_name));
  }

  function decorate() {
    const root = document.getElementById('pageContent');
    if (!root) return;
    const pageTitle = norm(document.getElementById('pageTitle')?.textContent);
    if (!pageTitle.includes('ภาพรวม')) return;

    restorePrevious();

    const date = dashboardDate();
    let activities = [];
    try { activities = Array.isArray(state.activities) ? state.activities : []; } catch (_) {}
    const trainings = activities.filter(a => inDateRange(date, a.start_date, a.end_date) && isFullDayTraining(a));
    if (!trainings.length) return;

    const participantMap = new Map(); // staff id -> first matching training
    for (const a of trainings) {
      for (const id of parseParticipantIds(a.participant_ids)) {
        if (!participantMap.has(String(id))) participantMap.set(String(id), a);
      }
    }
    if (!participantMap.size) return;

    const signature = date + '|' + Array.from(participantMap.entries())
      .map(([id, a]) => `${id}:${a.id || a.title || ''}:${a.start_time || ''}-${a.end_time || ''}`)
      .sort().join('|');
    const hasDecoration = !!root.querySelector('.v488-training-shortage, .v488-summary-training');
    if (root.dataset.v488TrainingSignature === signature && hasDecoration) return;
    root.dataset.v488TrainingSignature = signature;

    const posRoot = findSectionRoot(root, 'ตำแหน่งกลางวัน');
    const consultRoot = findSectionRoot(root, 'แพทย์ Consult');

    let positionMissing = 0;
    const groupCounts = new Map();
    const positionMarkedStaff = new Set();

    if (posRoot) {
      for (const [id, training] of participantMap.entries()) {
        const st = findStaffById(id);
        const label = staffLabel(st);
        if (!label) continue;
        const matches = exactTextElements(posRoot, label);
        for (const el of matches) {
          const card = closestPositionCard(el, posRoot);
          if (!card) continue;
          if (card.querySelector('.v488-training-shortage')) continue;
          addStatus(card, training, false);
          if (!card.querySelector('.v488-training-shortage')) continue;
          positionMissing += 1;
          positionMarkedStaff.add(id);
          const group = nearestReadyGroup(card, posRoot);
          if (group) groupCounts.set(group, (groupCounts.get(group) || 0) + 1);
          break;
        }
      }

      groupCounts.forEach((count, group) => decrementReadyText(group, count, /พร้อม\s*\d+\s*\/\s*\d+/));
      decrementReadyText(posRoot, positionMarkedStaff.size, /พร้อมปฏิบัติงาน\s*\d+\s*\/\s*\d+/);

      if (positionMarkedStaff.size) {
        const readyEl = leafWithRegex(posRoot, /พร้อมปฏิบัติงาน\s*\d+\s*\/\s*\d+/);
        const holder = readyEl && readyEl.parentElement;
        if (holder && !holder.querySelector('.v488-summary-training')) {
          const chip = document.createElement('span');
          chip.className = 'badge blue v488-summary-training';
          chip.textContent = `อบรม ${positionMarkedStaff.size}`;
          holder.appendChild(chip);
        }
      }
    }

    let consultMissing = 0;
    if (consultRoot) {
      const markedCards = new Set();
      for (const [id, training] of participantMap.entries()) {
        const st = findStaffById(id);
        const label = staffLabel(st);
        if (!label) continue;
        const matches = exactTextElements(consultRoot, label);
        for (const el of matches) {
          const card = closestConsultCard(el, consultRoot);
          if (!card || markedCards.has(card) || !trainingOverlapsConsult(training, card)) continue;
          addStatus(card, training, true);
          if (card.querySelector('.v488-training-shortage')) {
            markedCards.add(card);
            consultMissing += 1;
          }
        }
      }
      decrementReadyText(consultRoot, consultMissing, /พร้อม\s*\d+\s*\/\s*\d+/);
    }
  }

  function installStyle() {
    if (document.getElementById('v488-style')) return;
    const style = document.createElement('style');
    style.id = 'v488-style';
    style.textContent = `
      .v488-training-missing-card{box-shadow:inset 0 0 0 2px rgba(239,68,68,.16);background:linear-gradient(0deg,rgba(255,247,247,.88),rgba(255,255,255,.98))!important}
      .v488-training-shortage{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:7px}
      .v488-training-shortage .badge{font-weight:700}
      .v488-summary-training{margin-left:6px}
      @media(max-width:820px){.v488-training-shortage{gap:5px;margin-top:6px}.v488-training-shortage .badge{font-size:12px;padding:5px 8px}}
    `;
    document.head.appendChild(style);
  }

  installStyle();

  let queued = false;
  function scheduleDecorate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      try { decorate(); } catch (err) { console.warn(VERSION, err); }
    });
  }

  try {
    if (typeof renderPage === 'function') {
      const baseRenderPage = renderPage;
      renderPage = function (...args) {
        const out = baseRenderPage.apply(this, args);
        scheduleDecorate();
        setTimeout(scheduleDecorate, 80);
        return out;
      };
    }
  } catch (_) {}

  const observeTarget = document.getElementById('pageContent') || document.body;
  if (observeTarget && window.MutationObserver) {
    const mo = window.cnmiPerf.observe("patch-v488-training-position-shortage.js",() => scheduleDecorate());
    mo.observe(observeTarget, { childList: true, subtree: true });
  }
  setTimeout(scheduleDecorate, 150);
})();

} catch (error) { console.error("[v569] patch-v488-training-position-shortage.js", error); }
;

/* Original source: patch-v492-admin-pending-manual-authoritative.js */
try {
/* CNMI Staff Planner V492
 * Admin pending panel — authoritative manual refresh.
 *
 * Why this patch exists:
 * - Older V460 builds could auto-load/carry old HR pending rows into Dashboard.
 * - HR rows that still say "ยังไม่ลง HR" are Staff work, not Admin work.
 *
 * V492 uses a NEW patch filename so browser/PWA caches cannot silently keep an old
 * implementation of patch-v460. It also suppresses V460's automatic idle-load and
 * replaces the Dashboard panel with a V492-owned manual panel.
 *
 * Admin HR pending = only hr_checks rows with hr_reported_date present and status
 * not checked/cancelled. No SQL/schema changes required.
 */
(function(){
  'use strict';
  const VERSION='V492_ADMIN_PENDING_MANUAL_AUTHORITATIVE';
  if(window.__CNMI_V492_ADMIN_PENDING_MANUAL_AUTHORITATIVE__)return;
  window.__CNMI_V492_ADMIN_PENDING_MANUAL_AUTHORITATIVE__=true;

  const store={status:'idle',error:'',categories:[],loadedAt:0,promise:null};

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function DB(){try{if(typeof sb!=='undefined'&&sb?.from)return sb;}catch(_){} return window.supabaseClient||window.sb||null;}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(v==null?'':String(v)):String(v??'');}catch(_){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function norm(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function monthOf(v){return norm(v).slice(0,7);}
  function actualAdmin(){try{return typeof window.isActualAdminV167==='function'?!!window.isActualAdminV167():(typeof isAdmin==='function'&&!!isAdmin());}catch(_){return String(S()?.profile?.role||'').toLowerCase()==='admin';}}
  function onDashboard(){return String(S()?.page||'')==='dashboard';}
  function staffById(id){return (S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||null;}
  function staffName(id){const p=staffById(id);return p?(p.nickname||p.full_name||p.email||'-'):'-';}
  function thaiDate(v){try{return typeof formatThaiDate==='function'?formatThaiDate(v):v;}catch(_){return v;}}
  function safeRows(res){return !res?.error&&Array.isArray(res?.data)?res.data:[];}

  function suppressLegacyAutoLoad(){
    try{
      const legacy=window.cnmiV460?.pendingCache;
      if(legacy&&legacy.status==='idle') legacy.status='v492-manual-idle';
    }catch(_){ }
  }

  async function freshHrCategory(db){
    /* V514: Read the same safe HR status source used by the Staff HC iService card.
       After V479, public.hr_checks remains private by design; querying it directly here
       can return zero rows under RLS even though hr_check_status_public correctly shows
       "ลาในระบบแล้ว / รอ Admin".  Admin pending only needs these three safe fields. */
    const hrRes=await db.from('hr_check_status_public')
      .select('leave_request_id,status,hr_reported_date')
      .limit(1000);
    if(hrRes?.error)throw hrRes.error;
    const hrRows=safeRows(hrRes);

    const pending=hrRows.filter(h=>{
      const status=String(h?.status||'').trim();
      const reported=String(h?.hr_reported_date||'').trim();
      return !!reported && status!=='ตรวจสอบแล้ว' && status!=='ยกเลิก' && status!=='cancelled';
    });
    if(!pending.length)return null;

    const ids=[...new Set(pending.map(h=>String(h?.leave_request_id||'')).filter(Boolean))];
    const leaves=[];
    for(let i=0;i<ids.length;i+=80){
      const q=await db.from('leave_requests').select('*').in('id',ids.slice(i,i+80));
      if(q?.error)throw q.error;
      leaves.push(...(q.data||[]));
    }
    const lmap=new Map(leaves.map(r=>[String(r?.id||''),r]));
    const items=pending.map(h=>{
      const r=lmap.get(String(h?.leave_request_id||''));
      if(!r)return null;
      /* Physician leave is self-managed and must never enter Admin HR work. */
      try{if(window.cnmiPhysicianLeaveV504?.isPhysicianId?.(r.staff_id))return null;}catch(_){ }
      const type=String(r.type||r.leave_type||'ลา').split(':::')[0].trim()||'ลา';
      const period=String(r.period||r.leave_period||'').trim();
      const date=norm(r.start_date);
      return {
        id:r.id,page:'hr',month:monthOf(date),date,
        title:staffName(r.staff_id),
        detail:`${type}${period?` · ${period}`:''}${date?` · ${thaiDate(date)}`:''} · น้องแจ้งแล้ว · รอตรวจสอบ HR`
      };
    }).filter(Boolean);
    return items.length?{key:'hr',label:'ตรวจ HR',tone:'gray',items}:null;
  }

  async function loadFresh(){
    if(!actualAdmin())return [];
    if(store.status==='loading')return store.promise||[];
    const db=DB();
    if(!db){store.status='error';store.error='เชื่อมต่อ Supabase ไม่สำเร็จ';rerender();return[];}
    store.status='loading';store.error='';store.categories=[];rerender();
    const p=(async()=>{
      try{
        // Reuse legacy loader for non-HR categories only. Even if an older cached V460
        // is present, its HR category is discarded below and rebuilt from fresh DB rows.
        let base=[];
        try{
          if(window.cnmiV460?.loadAdminPending){
            const result=await window.cnmiV460.loadAdminPending(true);
            if(Array.isArray(result))base=result;
          }
        }catch(err){console.warn('[V492] legacy non-HR loader',err);}
        base=(base||[]).filter(c=>c&&c.key!=='hr');
        const hr=await freshHrCategory(db);
        store.categories=[...base,...(hr?[hr]:[])].filter(c=>Array.isArray(c.items)&&c.items.length);
        store.status='loaded';store.loadedAt=Date.now();
        // Keep legacy cache from becoming the visual source again.
        try{
          const legacy=window.cnmiV460?.pendingCache;
          if(legacy){legacy.status='v492-manual-idle';legacy.categories=[];legacy.loadedAt=0;}
        }catch(_){ }
        return store.categories;
      }catch(err){
        store.status='error';store.error=String(err?.message||err||'โหลดรายการไม่สำเร็จ');
        console.warn('[V492] manual pending refresh',err);return[];
      }finally{store.promise=null;rerender();}
    })();
    store.promise=p;return p;
  }

  function panelHtml(){
    if(!actualAdmin())return'';
    if(store.status==='idle')return `<section class="card v460-admin-pending v492-admin-pending" data-v492-admin-pending><div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p>ยังไม่ได้โหลดรายการล่าสุด • กด ↻ เมื่อต้องการตรวจจาก Supabase</p></div><div class="v460-admin-head-actions"><span class="v460-admin-total is-loading">—</span><button type="button" class="v460-refresh-icon" data-v492-refresh title="ตรวจรายการล่าสุด">↻</button></div></div></section>`;
    if(store.status==='loading')return `<section class="card v460-admin-pending v492-admin-pending" data-v492-admin-pending><div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p>กำลังตรวจรายการล่าสุดจาก Supabase…</p></div><span class="v460-admin-total is-loading">…</span></div></section>`;
    if(store.status==='error')return `<section class="card v460-admin-pending v492-admin-pending" data-v492-admin-pending><div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p class="v460-admin-error">${esc(store.error)}</p></div><button type="button" class="ghost-btn" data-v492-refresh>ลองใหม่</button></div></section>`;
    const cats=store.categories||[],total=cats.reduce((n,c)=>n+(c.items?.length||0),0);
    if(!total)return `<section class="card v460-admin-pending v492-admin-pending is-clear" data-v492-admin-pending><div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p>ตรวจล่าสุดแล้ว • ไม่มีรายการค้างของ Admin</p></div><div class="v460-admin-head-actions"><span class="v460-admin-total is-clear">0</span><button type="button" class="v460-refresh-icon" data-v492-refresh title="ตรวจใหม่">↻</button></div></div></section>`;
    return `<section class="card v460-admin-pending v492-admin-pending" data-v492-admin-pending>
      <div class="v460-admin-pending-head"><div><h3>รอดำเนินการ Admin</h3><p>ข้อมูลจากการกด ↻ ล่าสุด • รายการ HR นับเฉพาะน้องที่กด “ลาในระบบแล้ว”</p></div><div class="v460-admin-head-actions"><span class="v460-admin-total">${total}</span><button type="button" class="v460-refresh-icon" data-v492-refresh title="ตรวจใหม่">↻</button></div></div>
      <div class="v460-admin-categories">${cats.map(c=>`<div class="v460-admin-category tone-${esc(c.tone||'blue')}"><div class="v460-admin-category-head"><b>${esc(c.label||'รายการ')}</b><span>${c.items.length}</span></div><div class="v460-admin-items">${c.items.slice(0,6).map(item=>`<button type="button" class="v460-admin-item" data-v460-open-page="${esc(item.page||'dashboard')}" data-v460-open-month="${esc(item.month||'')}" data-v460-open-date="${esc(item.date||'')}"><span><b>${esc(item.title||'-')}</b><small>${esc(item.detail||'')}</small></span><em>เปิด ›</em></button>`).join('')}${c.items.length>6?`<div class="v460-admin-more">และอีก ${c.items.length-6} รายการ</div>`:''}</div></div>`).join('')}</div>
    </section>`;
  }

  function replacePanelInHtml(html){
    try{
      if(!actualAdmin())return html;
      suppressLegacyAutoLoad();
      const tpl=document.createElement('template');tpl.innerHTML=String(html||'');const root=tpl.content;
      root.querySelectorAll('[data-v460-admin-pending],[data-v492-admin-pending]').forEach(el=>el.remove());
      const t=document.createElement('template');t.innerHTML=panelHtml().trim();
      const panel=t.content.firstElementChild;
      if(panel){
        const nav=root.querySelector('[data-v443-dashboard-date-nav]');
        if(nav)nav.insertAdjacentElement('afterend',panel); else root.insertBefore(panel,root.firstChild);
      }
      const out=document.createElement('div');out.appendChild(root.cloneNode(true));return out.innerHTML;
    }catch(err){console.warn('[V492] replace panel html',err);return html;}
  }

  const previous=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previous==='function'){
    const wrapped=function renderDashboardV492(){
      suppressLegacyAutoLoad();
      return replacePanelInHtml(previous.apply(this,arguments));
    };
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  function rerender(){
    try{if(onDashboard()&&typeof renderPage==='function')renderPage();}catch(_){ }
  }

  document.addEventListener('click',e=>{
    const b=e.target?.closest?.('[data-v492-refresh]');
    if(!b)return;
    e.preventDefault();e.stopPropagation();loadFresh();
  },true);

  // If any legacy patch redraws its panel after V492, replace it immediately.
  const mo=window.cnmiPerf.observe("patch-v492-admin-pending-manual-authoritative.js",()=>{
    if(!actualAdmin()||!onDashboard())return;
    const root=document.getElementById('pageContent')||document.body;
    const legacy=root.querySelector('[data-v460-admin-pending]:not(.v492-admin-pending)');
    if(!legacy)return;
    const t=document.createElement('template');t.innerHTML=panelHtml().trim();
    if(t.content.firstElementChild)legacy.replaceWith(t.content.firstElementChild);
  });
  try{mo.observe(document.getElementById('pageContent')||document.body,{childList:true,subtree:true});}catch(_){ }

  // Start every new page load in manual/idle mode. Do not display a previous snapshot.
  store.status='idle';store.categories=[];store.loadedAt=0;suppressLegacyAutoLoad();
  window.cnmiV492={version:VERSION,store,loadFresh,reset(){store.status='idle';store.categories=[];store.error='';store.loadedAt=0;rerender();}};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v492-admin-pending-manual-authoritative.js", error); }
;

/* Original source: patch-v493-admin-pending-effective-mode.js */
try {
/* CNMI Staff Planner V493
 * Admin pending visibility follows EFFECTIVE UI MODE, not the account's stored role.
 *
 * Problem fixed:
 * - A real Admin account can switch to "Staff mode" for normal staff use.
 * - V492 intentionally used actualAdmin() to own the pending panel, which caused
 *   "รอดำเนินการ Admin" to reappear even while the UI was in Staff mode.
 *
 * V493 rule:
 * - Admin mode  => Admin pending panel may be shown and manually refreshed.
 * - Staff mode  => Admin pending panel is removed and manual refresh is blocked.
 * - Non-admin   => Admin pending panel is never shown.
 *
 * No SQL/schema changes required.
 */
(function(){
  'use strict';
  const VERSION='V493_ADMIN_PENDING_EFFECTIVE_MODE';
  if(window.__CNMI_V493_ADMIN_PENDING_EFFECTIVE_MODE__)return;
  window.__CNMI_V493_ADMIN_PENDING_EFFECTIVE_MODE__=true;

  function effectiveAdmin(){
    try{
      if(typeof window.isAdmin==='function') return !!window.isAdmin();
      if(typeof isAdmin==='function') return !!isAdmin();
    }catch(_){ }
    try{
      const actual=typeof window.isActualAdminV167==='function' ? !!window.isActualAdminV167() : String((window.state||state)?.profile?.role||'').toLowerCase()==='admin';
      const mode=typeof window.getViewAsModeV167==='function' ? String(window.getViewAsModeV167()||'').toLowerCase() : String((window.state||state)?.viewAsMode||'').toLowerCase();
      return actual && mode==='admin';
    }catch(_){return false;}
  }

  function stripAdminPending(root){
    if(effectiveAdmin())return;
    try{
      (root||document).querySelectorAll('[data-v460-admin-pending],[data-v492-admin-pending]').forEach(el=>el.remove());
    }catch(_){ }
  }

  function stripFromHtml(html){
    if(effectiveAdmin())return html;
    try{
      const t=document.createElement('template');
      t.innerHTML=String(html||'');
      t.content.querySelectorAll('[data-v460-admin-pending],[data-v492-admin-pending]').forEach(el=>el.remove());
      const out=document.createElement('div');
      out.appendChild(t.content.cloneNode(true));
      return out.innerHTML;
    }catch(_){return html;}
  }

  // V493 loads after V492, so this is the final dashboard visibility guard.
  const previous=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previous==='function'){
    const wrapped=function renderDashboardV493(){
      return stripFromHtml(previous.apply(this,arguments));
    };
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  // Block V492's manual Supabase refresh while the same Admin account is viewing as Staff.
  try{
    const api=window.cnmiV492;
    if(api?.loadFresh && !api.__v493EffectiveModeWrapped){
      const original=api.loadFresh.bind(api);
      api.loadFresh=async function(){
        if(!effectiveAdmin()){
          try{
            if(api.store){
              api.store.status='idle'; api.store.categories=[]; api.store.error=''; api.store.loadedAt=0; api.store.promise=null;
            }
          }catch(_){ }
          stripAdminPending(document);
          return [];
        }
        return original.apply(api,arguments);
      };
      api.__v493EffectiveModeWrapped=true;
    }
  }catch(_){ }

  // Remove a panel immediately if an older patch redraws it after a role-mode switch.
  const enforce=()=>stripAdminPending(document.getElementById('pageContent')||document);
  const mo=window.cnmiPerf.observe("patch-v493-admin-pending-effective-mode.js",()=>enforce());
  try{mo.observe(document.getElementById('pageContent')||document.body,{childList:true,subtree:true});}catch(_){ }
  document.addEventListener('click',()=>setTimeout(enforce,0),true);
  window.addEventListener('pageshow',()=>setTimeout(enforce,0));
  window.addEventListener('focus',()=>setTimeout(enforce,0));
  setTimeout(enforce,0);
  setTimeout(enforce,150);

  window.cnmiV493={version:VERSION,effectiveAdmin,enforce};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v493-admin-pending-effective-mode.js", error); }
;

/* Original source: patch-v494-donor-app-events.js */
try {
/* CNMI Staff Planner v494 — synchronized CNMI Donor App activities */
(function(){
  'use strict';
  const VERSION='v494-donor-app-events';
  const DONOR_URL='https://donor.cnmiblood.com/';

  function esc(v){
    if(typeof escapeHtml==='function') return escapeHtml(String(v??''));
    return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function thaiDate(v){ return typeof formatThaiDate==='function' ? formatThaiDate(v) : String(v||''); }
  function timeText(v){ return String(v||'').slice(0,5); }
  function sourceLabel(type){ return ({platelet:'นัดเกล็ดเลือด',group:'หมู่คณะเลือดแดง',mobile:'ออกหน่วยนอกสถานที่'}[type]||'CNMI Donor'); }
  function sourceClass(type){ return ['platelet','group','mobile'].includes(type)?type:''; }
  function eventNote(r){
    const bits=[];
    if(r.contact_name) bits.push('ผู้ติดต่อ: '+r.contact_name);
    if(r.contact_phone) bits.push('โทร: '+r.contact_phone);
    if(r.detail) bits.push(r.detail);
    if(r.status) bits.push('สถานะ: '+r.status);
    return bits.join(' · ');
  }
  function activeRows(){ return (state.donorAppEvents||[]).filter(r=>r&&r.is_active!==false); }

  async function loadDonorAppEventsV494(){
    if(!state.profile || !sb) return;
    const now=new Date();
    const start=toDateInput(new Date(now.getFullYear(),now.getMonth()-2,1));
    const end=toDateInput(new Date(now.getFullYear(),now.getMonth()+4,0));
    const {data,error}=await sb.from('donor_app_events')
      .select('id,source_system,source_type,source_id,title,event_date,start_time,end_time,location,contact_name,contact_phone,contact_email,status,detail,source_url,is_active,updated_at')
      .gte('event_date',start).lte('event_date',end)
      .eq('is_active',true)
      .order('event_date',{ascending:true})
      .order('start_time',{ascending:true,nullsFirst:false});
    if(error){
      state.donorAppEvents=[];
      if(!/does not exist|relation|schema cache/i.test(String(error.message||''))) console.warn('['+VERSION+']',error.message||error);
      return;
    }
    state.donorAppEvents=Array.isArray(data)?data:[];
  }

  if(!Array.isArray(state.donorAppEvents)) state.donorAppEvents=[];

  const prevLoad=typeof loadAllData==='function'?loadAllData:null;
  if(prevLoad){
    const wrapped=async function loadAllDataV494(){ await prevLoad.apply(this,arguments); await loadDonorAppEventsV494(); };
    window.loadAllData=wrapped; try{(0,eval)('loadAllData=window.loadAllData');}catch(_){}
  }

  const prevCollect=typeof collectCalendarEvents==='function'?collectCalendarEvents:null;
  if(prevCollect){
    const wrapped=function collectCalendarEventsV494(){
      const events=prevCollect.apply(this,arguments)||[];
      activeRows().forEach(r=>{
        const raw={
          ...r,
          event_type:sourceLabel(r.source_type),
          note:eventNote(r),
          participant_ids:[],
          __donor_sync:true
        };
        const type=r.source_type==='mobile'?'outing':'activity';
        events.push({date:r.event_date,type,title:r.title,raw,donorSync:true});
      });
      return events;
    };
    window.collectCalendarEvents=wrapped; try{(0,eval)('collectCalendarEvents=window.collectCalendarEvents');}catch(_){}
  }

  const prevColor=typeof calendarEventColor==='function'?calendarEventColor:null;
  if(prevColor){
    const wrapped=function calendarEventColorV494(e){
      if(e?.raw?.__donor_sync){
        if(e.raw.source_type==='platelet') return '#fff0f2';
        if(e.raw.source_type==='group') return '#edf8f2';
        if(e.raw.source_type==='mobile') return '#edf6fa';
      }
      return prevColor.apply(this,arguments);
    };
    window.calendarEventColor=wrapped; try{(0,eval)('calendarEventColor=window.calendarEventColor');}catch(_){}
  }

  function rowsHtml(rows){
    if(!rows.length) return '<div class="donor-sync-empty">ยังไม่มีนัดหรือกิจกรรมจาก CNMI Donor App ในช่วงวันที่ที่โหลด</div>';
    return '<div class="donor-sync-list">'+rows.map(r=>{
      const phone=r.contact_phone?'<a href="tel:'+esc(r.contact_phone)+'">☎ '+esc(r.contact_phone)+'</a>':'';
      const email=r.contact_email?'<a href="mailto:'+encodeURIComponent(String(r.contact_email))+'">✉ '+esc(r.contact_email)+'</a>':'';
      const when=thaiDate(r.event_date)+(r.start_time?' · '+esc(timeText(r.start_time))+' น.':'');
      const url=esc(r.source_url||DONOR_URL);
      return '<article class="donor-sync-item"><div class="donor-sync-item-main"><div class="donor-sync-item-title"><span class="donor-sync-type '+sourceClass(r.source_type)+'">'+esc(sourceLabel(r.source_type))+'</span><b>'+esc(r.title)+'</b></div><div class="donor-sync-meta"><span>📅 '+esc(when)+'</span>'+(r.location?'<span>📍 '+esc(r.location)+'</span>':'')+(r.contact_name?'<span>👤 '+esc(r.contact_name)+'</span>':'')+phone+email+(r.status?'<span>สถานะ: '+esc(r.status)+'</span>':'')+'</div>'+(r.detail?'<div class="muted" style="margin-top:6px">'+esc(r.detail)+'</div>':'')+'</div><a class="tiny-btn donor-sync-open" href="'+url+'" target="_blank" rel="noopener">เปิด Donor App</a></article>';
    }).join('')+'</div>';
  }

  function syncedCard(rows,title,subtitle){
    return '<div class="card donor-sync-card"><div class="donor-sync-head"><div><h3>'+esc(title)+'</h3><p class="hint">'+esc(subtitle)+'</p></div><span class="donor-sync-badge">↻ เชื่อมจาก CNMI Donor</span></div>'+rowsHtml(rows)+'</div>';
  }

  const prevActivities=typeof renderActivitiesPage==='function'?renderActivitiesPage:null;
  if(prevActivities){
    const wrapped=function renderActivitiesPageV494(){
      const base=String(prevActivities.apply(this,arguments)||'');
      const rows=activeRows().slice().sort((a,b)=>String(a.event_date||'').localeCompare(String(b.event_date||''))||String(a.start_time||'').localeCompare(String(b.start_time||'')));
      return base+syncedCard(rows,'กิจกรรมจาก CNMI Donor App','นัดเกล็ดเลือดจะเข้าอัตโนมัติทันที ส่วนหมู่คณะและออกหน่วยจะแสดงเมื่อยืนยันแล้ว · แก้ไขต้นทางที่ Donor App');
    };
    window.renderActivitiesPage=wrapped; try{(0,eval)('renderActivitiesPage=window.renderActivitiesPage');}catch(_){}
  }

  const prevDashboard=typeof renderDashboard==='function'?renderDashboard:null;
  if(prevDashboard){
    const wrapped=function renderDashboardV494(){
      const base=String(prevDashboard.apply(this,arguments)||'');
      let d='';
      try{ d=typeof selectedDashboardDate==='function'?selectedDashboardDate():todayStr(); }catch(_){ d=todayStr(); }
      const rows=activeRows().filter(r=>String(r.event_date)===String(d));
      if(!rows.length) return base;
      return base+syncedCard(rows,'นัด/กิจกรรมจาก Donor App วันนี้','ข้อมูลสำหรับเตรียมงานและติดต่อผู้บริจาค/ผู้ประสานงาน');
    };
    window.renderDashboard=wrapped; try{(0,eval)('renderDashboard=window.renderDashboard');}catch(_){}
  }

  // Initial page load can start before the final patch is parsed. Backfill once a profile exists.
  let tries=0;
  const timer=setInterval(async()=>{
    tries++;
    if(state.profile&&sb){
      clearInterval(timer);
      await loadDonorAppEventsV494();
      try{ if(typeof renderPage==='function') renderPage(); }catch(_){}
    } else if(tries>20) clearInterval(timer);
  },500);

  window.loadDonorAppEventsV494=loadDonorAppEventsV494;
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",'['+VERSION+'] ready');
})();

} catch (error) { console.error("[v569] patch-v494-donor-app-events.js", error); }
;

/* Original source: patch-v495-donor-dashboard-selected-date.js */
try {
/* CNMI Staff Planner v495 — show Donor App events on selected-date dashboard */
(function(){
  'use strict';
  const VERSION='v495-donor-dashboard-selected-date';

  function esc(v){
    if(typeof escapeHtml==='function') return escapeHtml(String(v??''));
    return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function dateSelected(){
    try{
      const v=window.cnmiDashboardDateV443?.selectedDate?.();
      if(/^\d{4}-\d{2}-\d{2}$/.test(String(v||''))) return String(v);
    }catch(_){}
    try{
      const v=state?.dashboardDateV443;
      if(/^\d{4}-\d{2}-\d{2}$/.test(String(v||''))) return String(v);
    }catch(_){}
    try{return todayStr();}catch(_){return new Date().toISOString().slice(0,10);}
  }
  function thaiDate(v){ try{return formatThaiDate(v);}catch(_){return String(v||'');} }
  function timeText(v){ return String(v||'').slice(0,5); }
  function sourceLabel(t){return ({platelet:'นัดเกล็ดเลือด',group:'หมู่คณะเลือดแดง',mobile:'ออกหน่วยนอกสถานที่'}[t]||'CNMI Donor');}
  function sourceClass(t){return ['platelet','group','mobile'].includes(t)?t:'';}

  function rowsForSelectedDate(){
    const d=dateSelected();
    const rows=Array.isArray(state?.donorAppEvents)?state.donorAppEvents:[];
    return rows.filter(r=>r&&r.is_active!==false&&String(r.event_date||'')===d)
      .slice().sort((a,b)=>String(a.start_time||'99:99').localeCompare(String(b.start_time||'99:99'))||String(a.title||'').localeCompare(String(b.title||'')));
  }

  function cardHtml(rows,date){
    if(!rows.length) return '';
    const items=rows.map(r=>{
      const phone=r.contact_phone?'<a href="tel:'+esc(r.contact_phone)+'">☎ '+esc(r.contact_phone)+'</a>':'';
      const email=r.contact_email?'<a href="mailto:'+encodeURIComponent(String(r.contact_email))+'">✉ '+esc(r.contact_email)+'</a>':'';
      const time=r.start_time?'<span>🕘 '+esc(timeText(r.start_time))+' น.</span>':'';
      const location=r.location?'<span>📍 '+esc(r.location)+'</span>':'';
      const contact=r.contact_name?'<span>👤 '+esc(r.contact_name)+'</span>':'';
      const status=r.status?'<span>สถานะ: '+esc(r.status)+'</span>':'';
      const url=esc(r.source_url||'https://donor.cnmiblood.com/');
      return '<article class="donor-sync-item v495-dashboard-item">'+
        '<div class="donor-sync-item-main">'+
          '<div class="donor-sync-item-title"><span class="donor-sync-type '+sourceClass(r.source_type)+'">'+esc(sourceLabel(r.source_type))+'</span><b>'+esc(r.title||sourceLabel(r.source_type))+'</b></div>'+
          '<div class="donor-sync-meta">'+time+location+contact+phone+email+status+'</div>'+
          (r.detail?'<div class="muted" style="margin-top:6px">'+esc(r.detail)+'</div>':'')+
        '</div>'+
        '<a class="tiny-btn donor-sync-open" href="'+url+'" target="_blank" rel="noopener">ดูใน Donor App</a>'+
      '</article>';
    }).join('');
    return '<section class="card donor-sync-card v495-donor-dashboard" data-v495-donor-dashboard="1">'+
      '<div class="donor-sync-head"><div><h3>นัด/กิจกรรมจาก Donor App</h3><p class="hint">'+esc(thaiDate(date))+' · แสดงตามวันที่ที่เลือกด้านบน</p></div><span class="donor-sync-badge">↻ CNMI Donor</span></div>'+
      '<div class="donor-sync-list">'+items+'</div></section>';
  }

  function injectDashboard(){
    try{
      if(state?.page!=='dashboard') return;
      const root=document.getElementById('pageContent');
      if(!root) return;
      root.querySelectorAll('[data-v495-donor-dashboard]').forEach(el=>el.remove());
      // v494 used today's date fallback on some installations. Remove only that old dashboard card.
      root.querySelectorAll('.donor-sync-card').forEach(card=>{
        const h=card.querySelector('h3');
        if(h && /นัด\/กิจกรรมจาก Donor App วันนี้/.test(h.textContent||'')) card.remove();
      });
      const date=dateSelected();
      const rows=rowsForSelectedDate();
      const html=cardHtml(rows,date);
      if(html) root.insertAdjacentHTML('beforeend',html);
    }catch(err){console.warn('['+VERSION+'] inject',err);}
  }

  const oldRenderPage=window.renderPage||(typeof renderPage==='function'?renderPage:null);
  if(typeof oldRenderPage==='function'){
    const wrapped=function renderPageV495(){
      const result=oldRenderPage.apply(this,arguments);
      setTimeout(injectDashboard,0);
      return result;
    };
    try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}
  }

  document.addEventListener('click',function(e){
    if(e.target?.closest?.('[data-v443-date-prev],[data-v443-date-next],[data-v443-date-today]')) setTimeout(injectDashboard,80);
  },true);
  document.addEventListener('change',function(e){
    if(e.target?.closest?.('[data-v443-date-input]')) setTimeout(injectDashboard,80);
  },true);

  let tries=0;
  const timer=setInterval(()=>{
    tries++;
    if(state?.profile){ injectDashboard(); if(Array.isArray(state?.donorAppEvents)&&state.donorAppEvents.length) clearInterval(timer); }
    if(tries>30) clearInterval(timer);
  },500);

  window.injectDonorDashboardV495=injectDashboard;
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",'['+VERSION+'] ready');
})();

} catch (error) { console.error("[v569] patch-v495-donor-dashboard-selected-date.js", error); }
;

/* Original source: patch-v496-blood-qc-weekly-owner-bridge.js */
try {
/* CNMI Staff Planner V496 - Blood QC weekly owner read-only bridge marker */
(() => {
  'use strict';
  window.CNMI_BLOOD_QC_BRIDGE = Object.freeze({
    version: '496',
    rpc: 'bloodqc_weekly_position_assignments',
    positions: ['BB-Report', 'BB-Manual 3'],
    mode: 'read-only'
  });
})();

} catch (error) { console.error("[v569] patch-v496-blood-qc-weekly-owner-bridge.js", error); }
;

/* Original source: patch-v549-race-effective-duty-final.js */
try {
/* CNMI Staff Planner V549
 * Code 01 / RACE daily board bridge.
 * - Weekday daytime: derive RACE from actual daily-position assignments.
 * - Weekday evening: derive from ChBD + Ch4 while Ch4 is still on site.
 * - Night / after Ch4: derive from ChBD only.
 * - Weekend donor-open period: Ch3A=Donor Main, Ch3B=Finger/Interview, Ch9=Register.
 * - Weekend helpers who are not official roster assignments are intentionally excluded.
 * - Daytime emergency team leader: Parichat when present; fallback to BB-Approve, then first available assigned staff.
 * - Off-hours emergency team leader: ChBD1, then ChBD2/3 fallback.
 * - V501: one person can appear in only one R/A/C/E role per phase.
 * - Off-hours with only ChBD1-3: no fixed Rescue; Alarm and Control are separate people; Evacuate is a whole-team action when ordered.
 * - Weekday daytime: the two scheduled consult physicians are assigned to Rescue when present; full-day leave/training/off-site physicians are excluded.
 * - Daytime Control targets four distinct operators: 2 Blood Bank + 2 Component Prep/Manual, with zone-local fallbacks.
 * - Donor evacuation note: actively donating / needing staff assistance = yellow group; after needle removal and able to walk independently = green group.
 * - Extinguisher quick guide is shown persistently instead of the copy-roster action.
 * - V502: half-day leave never holds a fixed R/A/C role: a full-day Evacuate candidate covers that role for the whole day; the half-day person becomes Evacuate only while on site.
 * - V502: dashboard exception box is intentionally limited to leave information; routine staffing/target hints are not repeated there.
 * - V503: donor evacuation guidance is split into three short lines for easier scanning on desktop and mobile.
 * - V505: tapping an internal nickname shows the staff member's full name.
 * - V505: each phase includes an accountability roster for the emergency team leader to check and report to the Command Center.
 * - V505: weekend donor-room helpers remain outside automatic R/A/C/E assignment, but are INCLUDED in evacuation/accountability headcount and roster.
 * - V505: donor evacuation wording follows the hospital rule supplied by the unit: yellow wristband = needs staff assistance; no invented green-wristband meaning.
 * - V508: RACE nickname pills are display-only; full names are available in the expandable accountability roster.
 * - V508: removed the redundant footer disclaimer under the RACE card.
 * - V546: RACE off-hour roles follow completed partial duty sales by the actual sold time window.
 * - V546: when a partial sale changes staff inside one RACE phase, the phase is split only at the handoff time so the board never shows seller and receiver as if both cover the whole phase.
 * - V546: whole-shift sales continue to follow roster_assignments, while pending/confirmed (not yet Admin-completed) sales do not change RACE.
 * - V547: RACE consumes the shared effectiveEntriesForStaffDate source used by the duty table.
 * - V548: recover completed trade links by SELL_DATE / SELL_DUTY snapshot when a roster row was re-created and its assignment id changed.
 * - V548: startup/PWA/mobile recovery files are intentionally untouched.
 * Display-only; no Supabase schema/write changes.
 */
(function(){
  'use strict';
  const VERSION='V549_RACE_EFFECTIVE_DUTY_FINAL';
  if(window.__CNMI_V549_RACE_EFFECTIVE_DUTY_FINAL__) return;
  window.__CNMI_V549_RACE_EFFECTIVE_DUTY_FINAL__=true;

  const ROLE_META={
    R:{title:'Rescue',thai:'ช่วยผู้บริจาค / ผู้ที่อยู่ในอันตราย'},
    A:{title:'Alarm',thai:'แจ้งเหตุ · ครอบคลุมด้านหน้าและด้านหลัง'},
    C:{title:'Control',thai:'ควบคุมพื้นที่ / ระงับเหตุขั้นต้น'},
    E:{title:'Evacuate',thai:'อพยพ / ตรวจผู้ตกค้าง'}
  };
  const ROLE_ORDER=['R','A','C','E'];
  const phaseStore=window.__CNMI_V548_RACE_PHASES__||(window.__CNMI_V548_RACE_PHASES__={});

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function txt(v){return String(v==null?'':v).trim();}
  function esc(v){try{return escapeHtml(txt(v));}catch(_){return txt(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function normDate(v){return txt(v).slice(0,10);}
  function selectedDate(){
    try{const d=window.cnmiDashboardDateV443?.selectedDate?.();if(/^\d{4}-\d{2}-\d{2}$/.test(txt(d)))return txt(d);}catch(_){ }
    try{const d=S().dashboardDateV443;if(/^\d{4}-\d{2}-\d{2}$/.test(txt(d)))return txt(d);}catch(_){ }
    try{return normDate(todayStr());}catch(_){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  }
  function thaiDate(date){try{return formatThaiDate(date);}catch(_){return date;}}
  function isWeekendDate(date){try{return !!isWeekend(date);}catch(_){const d=new Date(`${date}T12:00:00`);return d.getDay()===0||d.getDay()===6;}}
  function isHoliday(date){try{return !!isHolidayDate(date);}catch(_){return false;}}
  function staffById(id){return (S().staff||[]).find(s=>String(s?.id)===String(id))||null;}
  function staffName(id){const s=staffById(id);return txt(s?.nickname||s?.full_name)||'-';}
  function staffFullName(id){
    const s=staffById(id)||{};
    const full=txt(s.full_name||s.name||[s.first_name,s.last_name].filter(Boolean).join(' '));
    return full||staffName(id);
  }
  function staffHtml(id,extra=''){
    if(!id)return '<span class="v497-empty-person">ยังไม่มีผู้รับผิดชอบ</span>';
    let html='';
    try{html=staffPill(id);}catch(_){html=`<span class="v497-person-fallback">${esc(staffName(id))}</span>`;}
    return `<span class="v497-person">${html}${extra?`<small>${esc(extra)}</small>`:''}</span>`;
  }
  function isParichat(st){
    const n=txt(st?.nickname).toLowerCase();
    const f=txt(st?.full_name).replace(/\s+/g,'');
    return n==='มัส'||n==='mus'||f.includes('ปาริฉัตร');
  }
  function normalizeCode(v){return txt(v).toLowerCase().replace(/[^a-z0-9ก-๙]+/g,'');}
  function positionCode(row){return txt(row?.position_code||row?.code);}
  function positionRole(code){
    const k=normalizeCode(code);
    if(/^drmain(?:1|2)?$/.test(k)||k.startsWith('drmain')) return 'R';
    if(k.startsWith('drregister')||k.startsWith('drregistration')||k.startsWith('bbsupport')) return 'A';
    if(k.startsWith('bbstockissue')||k.startsWith('bbmanual4')) return 'C';
    if(k.startsWith('bbapprove')||k.startsWith('bbreport')||k.startsWith('bbmanual1')||k.startsWith('bbmanual2')||k.startsWith('bbmanual3')||k.startsWith('drfinger')||k.startsWith('drsupport')) return 'E';
    return '';
  }
  function positionZone(code){
    const k=normalizeCode(code);
    if(k.startsWith('dr')) return 'front';
    return 'back';
  }
  function positionArea(code){
    const k=normalizeCode(code);
    if(k.startsWith('dr'))return 'front';
    if(k.startsWith('bbmanual'))return 'manual';
    return 'bloodbank';
  }
  function codeLabel(row){
    const c=positionCode(row);
    try{return txt(positionLabelForCell(c)||c);}catch(_){return c;}
  }
  function rowsForDate(date){
    try{if(window.cnmiDashboardPositionsV434?.rowsFor)return window.cnmiDashboardPositionsV434.rowsFor(date)||[];}catch(_){ }
    return (S().positions||[]).filter(r=>normDate(r?.work_date)===date&&positionCode(r));
  }
  function parseIds(v){
    if(Array.isArray(v))return v.filter(Boolean).map(String);
    const s=txt(v);if(!s)return [];
    try{const a=JSON.parse(s);if(Array.isArray(a))return a.filter(Boolean).map(String);}catch(_){ }
    return s.split(',').map(x=>x.trim()).filter(Boolean);
  }
  function minutes(v){const m=txt(v).match(/^(\d{1,2}):(\d{2})/);return m?Number(m[1])*60+Number(m[2]):null;}
  function fullDayActivity(a){
    const t=txt(a?.event_type);
    if(!['อบรม','ประชุม','ออกหน่วย'].includes(t))return false;
    const a0=minutes(a?.start_time),b0=minutes(a?.end_time);
    if(a0==null||b0==null)return t==='ออกหน่วย';
    let b=b0;if(b<=a0)b+=1440;
    return (b-a0)>=360 || (a0<=540&&b0>=930);
  }
  function inRange(date,a){return (!a?.start_date||date>=normDate(a.start_date))&&(!a?.end_date||date<=normDate(a.end_date));}
  function effectiveLeave(l){try{return typeof isLeaveEffective==='function'?!!isLeaveEffective(l):txt(l?.status).toLowerCase()!=='cancelled';}catch(_){return true;}}
  function overlapsLeave(l,date){try{return typeof overlapsDate==='function'?!!overlapsDate(l,date):normDate(l?.start_date)<=date&&normDate(l?.end_date||l?.start_date)>=date;}catch(_){return false;}}
  function leavePeriod(l){
    const p=txt(l?.leave_period||l?.period||'เต็มวัน').toLowerCase();
    if(p.includes('ครึ่งเช้า')||p.includes('morning'))return 'morning';
    if(p.includes('ครึ่งบ่าย')||p.includes('afternoon'))return 'afternoon';
    return 'full';
  }
  function unavailableDay(date){
    const full=new Set(),partial=new Map(),reasons=new Map(),leaveInfo=new Map();
    (S().leaves||[]).forEach(l=>{
      if(!effectiveLeave(l)||!overlapsLeave(l,date))return;
      const type=txt(l?.type||l?.leave_type).split(':::')[0].trim();
      if(!type||type==='ไม่รับเวร')return;
      const id=String(l?.staff_id||'');if(!id)return;
      const p=leavePeriod(l);
      if(p==='full'){
        full.add(id);reasons.set(id,type||'ลา');leaveInfo.set(id,{period:'full',type:type||'ลา'});
      }else{
        partial.set(id,p);leaveInfo.set(id,{period:p,type:type||'ลา'});
      }
    });
    (S().activities||[]).forEach(a=>{
      if(!inRange(date,a)||!fullDayActivity(a))return;
      parseIds(a?.participant_ids).forEach(id=>{full.add(String(id));reasons.set(String(id),txt(a?.event_type)||'กิจกรรม');});
    });
    return {full,partial,reasons,leaveInfo};
  }
  function uniquePeople(list){
    const seen=new Set();return (list||[]).filter(x=>{const id=String(x?.staff_id||x?.id||'');if(!id||seen.has(id))return false;seen.add(id);return true;});
  }
  function helperRowsForDate(date){
    try{
      const api=window.cnmiDashboardHolidayManpowerV440;
      if(!api?.offDayManpower)return {loaded:false,loading:false,error:'',rows:[],total:0};
      const h=api.offDayManpower(date)?.helpers||{};
      return {loaded:!!h.loaded,loading:!!h.loading,error:txt(h.error),rows:Array.isArray(h.rows)?h.rows:[],total:Number(h.total||0)};
    }catch(_){return {loaded:false,loading:false,error:'',rows:[],total:0};}
  }
  function helperReportPerson(row){
    if(row?.internal_staff_id){
      const sid=String(row.internal_staff_id);
      return {kind:'staff',staff_id:sid,note:`คนมาช่วย${txt(row?.unit_name)?` · ${txt(row.unit_name)}`:''}`,helper:true};
    }
    return {kind:'helper',helper_name:txt(row?.helper_name)||'ผู้มาช่วย',unit_name:txt(row?.unit_name)||'นอกหน่วย',phone:txt(row?.phone),note:'คนมาช่วย',helper:true};
  }
  function reportKey(p){
    if(p?.kind==='staff'||p?.staff_id)return `staff:${String(p.staff_id||'')}`;
    return `helper:${txt(p?.helper_name).toLowerCase()}|${txt(p?.unit_name).toLowerCase()}|${txt(p?.phone).replace(/\D/g,'')}`;
  }
  function uniqueReportPeople(list){
    const map=new Map();
    (list||[]).forEach(p=>{const k=reportKey(p);if(k&&!map.has(k))map.set(k,p);});
    return [...map.values()];
  }
  function reportStaffPerson(id,note=''){return {kind:'staff',staff_id:String(id),note:txt(note)};}
  function emptyRoles(){return {R:[],A:[],C:[],E:[]};}
  function addRole(roles,role,person){if(role&&person?.staff_id&&!roles[role].some(x=>String(x.staff_id)===String(person.staff_id)))roles[role].push(person);}
  function removeLeaderFromRoles(roles,leaderId){
    if(!leaderId)return;
    ROLE_ORDER.forEach(role=>{roles[role]=roles[role].filter(p=>String(p?.staff_id)!==String(leaderId));});
  }
  function roleOfStaff(roles,staffId){
    const sid=String(staffId||'');
    if(!sid)return '';
    return ROLE_ORDER.find(r=>(roles[r]||[]).some(p=>String(p?.staff_id)===sid))||'';
  }
  function addExclusiveRole(roles,role,person){
    if(!role||!person?.staff_id)return false;
    const current=roleOfStaff(roles,person.staff_id);
    if(current)return current===role;
    addRole(roles,role,person);
    return true;
  }
  function physicianDaytimePeople(date,unavailable,warnings,pushLeaveWarning){
    const api=window.cnmiPhysicianConsultV452;
    if(!api?.baseForDate)return [];
    let model=null;
    try{model=api.baseForDate(date);}catch(_){return [];}
    if(!model?.weekday)return [];
    const slots=[['donor','แพทย์ Consult · Donor'],['bb','แพทย์ Consult · Blood Bank']];
    const seen=new Set(),out=[];
    slots.forEach(([key,label])=>{
      const sid=String(model?.[key]||'');
      if(!sid)return;
      if(unavailable.full.has(sid)){
        const li=unavailable.leaveInfo?.get(sid);
        if(li&&pushLeaveWarning)pushLeaveWarning(sid,`${staffName(sid)} ลาทั้งวัน`);
        return;
      }
      const p=unavailable.partial.get(sid)||'';
      if(p&&pushLeaveWarning){
        const present=p==='morning'?'บ่าย':'เช้า';
        pushLeaveWarning(sid,`${staffName(sid)} ลาครึ่ง${p==='morning'?'เช้า':'บ่าย'} · ช่วง${present}เป็น Evacuate`);
      }
      if(seen.has(sid))return;
      seen.add(sid);
      out.push({staff_id:sid,label,slot:key,partial:p});
    });
    return out;
  }

  function daytimePlan(date){
    const unavailable=unavailableDay(date);
    const roles=emptyRoles(),warnings=[];
    const warningIds=new Set();
    const pushLeaveWarning=(sid,msg)=>{const key=String(sid||'')+'|'+String(msg||'');if(!warningIds.has(key)){warningIds.add(key);warnings.push(msg);}};
    const allRows=rowsForDate(date).filter(r=>positionRole(positionCode(r)));
    const availableRows=[];
    const seenStaff=new Set();
    allRows.forEach(row=>{
      const sid=String(row?.staff_id||'');
      if(!sid)return;
      if(unavailable.full.has(sid)){
        if(unavailable.leaveInfo?.has(sid))pushLeaveWarning(sid,`${staffName(sid)} ลาทั้งวัน`);
        return;
      }
      const p=unavailable.partial.get(sid)||'';
      const item={row,staff_id:sid,label:codeLabel(row),partial:p,zone:positionZone(positionCode(row)),area:positionArea(positionCode(row))};
      availableRows.push(item);
      seenStaff.add(sid);
      if(p){
        const present=p==='morning'?'บ่าย':'เช้า';
        pushLeaveWarning(sid,`${staffName(sid)} ลาครึ่ง${p==='morning'?'เช้า':'บ่าย'} · ช่วง${present}เป็น Evacuate`);
      }
    });

    // ผู้ลาครึ่งวันไม่ถือ fixed R/A/C หรือหัวหน้าทีมทั้งวัน เพื่อไม่ต้องเปลี่ยนบอร์ดตอนเที่ยง
    const fullDayRows=availableRows.filter(x=>!x.partial);
    const parichat=(S().staff||[]).find(isParichat);
    let leaderId='';let leaderNote='';
    if(parichat&&fullDayRows.some(x=>String(x.staff_id)===String(parichat.id))){leaderId=String(parichat.id);leaderNote='หัวหน้าหน่วย · อยู่หน้างาน';}
    if(!leaderId){
      const approve=fullDayRows.find(x=>normalizeCode(positionCode(x.row)).startsWith('bbapprove'));
      if(approve){leaderId=String(approve.staff_id);leaderNote='ผู้แทนหัวหน้าทีม · BB-Approve';}
    }
    if(!leaderId&&fullDayRows[0]){leaderId=String(fullDayRows[0].staff_id);leaderNote='ผู้แทนหัวหน้าทีม';}

    const pool=fullDayRows.filter(x=>String(x.staff_id)!==String(leaderId));
    const partialPool=availableRows.filter(x=>x.partial&&String(x.staff_id)!==String(leaderId));
    const used=new Set();
    const rowBy=(codes)=>{
      for(const c of codes){
        const hit=pool.find(x=>normalizeCode(positionCode(x.row)).startsWith(c)&&!used.has(String(x.staff_id)));
        if(hit)return hit;
      }
      return null;
    };
    const fallbackByArea=(areas)=>{
      const wanted=Array.isArray(areas)?areas:[areas];
      return pool.find(x=>!used.has(String(x.staff_id))&&wanted.includes(x.area))||null;
    };
    const fallbackAny=()=>pool.find(x=>!used.has(String(x.staff_id)))||null;
    const take=(role,item,secondary='')=>{
      if(!item||used.has(String(item.staff_id)))return false;
      const p={staff_id:String(item.staff_id),label:item.label,secondary:secondary||item.label};
      addRole(roles,role,p);used.add(String(item.staff_id));return true;
    };
    const takeSlot=(role,item,area,normalText,replacementText)=>{
      if(item)return take(role,item,normalText||item.label);
      const fb=fallbackByArea(area)||fallbackAny();
      return fb?take(role,fb,replacementText||`${fb.label} · ผู้แทน`):false;
    };

    // R — Rescue: DR-Main ที่อยู่เต็มวันเป็นหลัก; ถ้าลาครึ่งวัน ดึงคนที่เดิมจะเป็น E ในโซนหน้าแทนทั้งวัน
    let r1=rowBy(['drmain1']);
    takeSlot('R',r1,'front',r1?'DR-Main 1 · จุดเจาะเก็บ':'',r1?'':null);
    if(!r1&&roles.R.length){roles.R[roles.R.length-1].secondary=`${roles.R[roles.R.length-1].label} · แทน Rescue จุดเจาะเก็บ 1`;}
    let r2=rowBy(['drmain2']);
    takeSlot('R',r2,'front',r2?'DR-Main 2 · จุดเจาะเก็บ':'',r2?'':null);
    if(!r2&&roles.R.length){const last=roles.R[roles.R.length-1];if(!String(last.secondary).includes('จุดเจาะเก็บ 1'))last.secondary=`${last.label} · แทน Rescue จุดเจาะเก็บ 2`;}

    // A — Alarm: ด้านหน้า + ด้านหลัง คนละคน; ถ้าคนหลักลาครึ่งวันใช้คน E ใกล้เคียงแทนทั้งวัน
    let alarmFront=rowBy(['drregister','drregistration']);
    if(!alarmFront)alarmFront=rowBy(['drfinger','drsupport']);
    takeSlot('A',alarmFront,'front',alarmFront?`${alarmFront.label} · ด้านหน้า`:'',`${(fallbackByArea('front')||{}).label||'ผู้แทน'} · แทน Alarm ด้านหน้า`);
    let alarmBack=rowBy(['bbsupport']);
    if(!alarmBack)alarmBack=rowBy(['bbreport','bbapprove','bbstockissue']);
    takeSlot('A',alarmBack,['bloodbank','manual'],alarmBack?`${alarmBack.label} · ด้านหลัง`:'',`${(fallbackByArea(['bloodbank','manual'])||{}).label||'ผู้แทน'} · แทน Alarm ด้านหลัง`);

    // C — Control เป้าหมาย 4 คน: Blood Bank 2 + Component Prep/Manual 2
    let c1=rowBy(['bbstockissue']);
    if(!c1)c1=rowBy(['bbreport','bbapprove']);
    takeSlot('C',c1,'bloodbank',c1?`${c1.label} · Blood Bank 1`:'',`${(fallbackByArea('bloodbank')||{}).label||'ผู้แทน'} · แทน Control Blood Bank 1`);
    let c2=rowBy(['bbreport']);
    if(!c2)c2=rowBy(['bbstockissue','bbapprove']);
    takeSlot('C',c2,'bloodbank',c2?`${c2.label} · Blood Bank 2`:'',`${(fallbackByArea('bloodbank')||{}).label||'ผู้แทน'} · แทน Control Blood Bank 2`);
    let c3=rowBy(['bbmanual3']);
    if(!c3)c3=rowBy(['bbmanual2','bbmanual1','bbmanual4']);
    takeSlot('C',c3,'manual',c3?`${c3.label} · Component Prep 1`:'',`${(fallbackByArea('manual')||{}).label||'ผู้แทน'} · แทน Control Component Prep 1`);
    let c4=rowBy(['bbmanual4']);
    if(!c4)c4=rowBy(['bbmanual2','bbmanual1','bbmanual3']);
    takeSlot('C',c4,'manual',c4?`${c4.label} · Component Prep 2`:'',`${(fallbackByArea('manual')||{}).label||'ผู้แทน'} · แทน Control Component Prep 2`);

    // แพทย์ Consult: อยู่เต็มวันช่วย Rescue; ลาครึ่งวันจะอยู่ E เฉพาะช่วงที่มาปฏิบัติงาน
    const doctors=physicianDaytimePeople(date,unavailable,warnings,pushLeaveWarning);
    doctors.filter(p=>!p.partial).forEach(p=>{
      if(String(p.staff_id)===String(leaderId)||used.has(String(p.staff_id)))return;
      addRole(roles,'R',{staff_id:String(p.staff_id),label:p.label,secondary:`${p.label} · ช่วย Rescue`});
      used.add(String(p.staff_id));
    });

    // E — คนที่เหลือ + ผู้ลาครึ่งวันในช่วงที่อยู่หน้างาน
    pool.forEach(item=>{
      if(used.has(String(item.staff_id)))return;
      take('E',item,`${item.label} · อพยพ/ตรวจผู้ตกค้าง`);
    });
    partialPool.forEach(item=>{
      if(used.has(String(item.staff_id)))return;
      const present=item.partial==='morning'?'บ่าย':'เช้า';
      addRole(roles,'E',{staff_id:String(item.staff_id),label:item.label,secondary:`${item.label} · Evacuate เฉพาะช่วง${present}`});
      used.add(String(item.staff_id));
    });
    doctors.filter(p=>p.partial).forEach(p=>{
      if(String(p.staff_id)===String(leaderId)||used.has(String(p.staff_id)))return;
      const present=p.partial==='morning'?'บ่าย':'เช้า';
      addRole(roles,'E',{staff_id:String(p.staff_id),label:p.label,secondary:`${p.label} · Evacuate เฉพาะช่วง${present}`});
      used.add(String(p.staff_id));
    });

    const teamIds=uniquePeople([...availableRows.map(x=>({staff_id:x.staff_id})),...doctors.map(x=>({staff_id:x.staff_id}))]);
    const reportPeople=uniqueReportPeople([
      ...availableRows.map(x=>reportStaffPerson(x.staff_id,x.partial?`อยู่หน้างานเฉพาะช่วง${x.partial==='morning'?'บ่าย':'เช้า'}`:x.label)),
      ...doctors.map(x=>reportStaffPerson(x.staff_id,x.partial?`แพทย์ Consult · อยู่หน้างานเฉพาะช่วง${x.partial==='morning'?'บ่าย':'เช้า'}`:x.label))
    ]);
    return {id:'day',label:'กลางวัน',sub:'อิงตำแหน่งกลางวันจริง',leaderId,leaderNote,roles,roleNotes:{},roleTips:{R:'การอพยพผู้บริจาค\nสายเหลือง — ต้องมีเจ้าหน้าที่ช่วยดูแล / ช่วยอพยพ\nเดินได้เอง — หลังถอดเข็ม อาการปกติ ให้เจ้าหน้าที่นำทางไปจุดรวมพล'},warnings,teamCount:teamIds.length,reportPeople,reportCountText:String(reportPeople.length),reportRosterNote:'หัวหน้าทีมตรวจนับคนจริง ณ เวลาที่เกิดเหตุ และรายงานศูนย์อำนวยการ',note:'ลาครึ่งวัน: ใช้ผู้ปฏิบัติจาก Evacuate แทน R/A/C เดิมตลอดวัน เพื่อไม่ต้องเปลี่ยนบอร์ดกลางวัน; ผู้ลาครึ่งวันอยู่ Evacuate เฉพาะช่วงที่มาปฏิบัติงาน'};
  }

  function dutyCode(a){return txt(a?.duty_code);}
  function rawDutyRows(date){return (S().rosterAssignments||[]).filter(a=>normDate(a?.duty_date)===date&&a?.staff_id);}
  function intervalOverlap(a,b){return Number(a?.[0])<Number(b?.[1])-0.01&&Number(b?.[0])<Number(a?.[1])-0.01;}
  function subtractIntervalList(pieces,cut){
    return (pieces||[]).flatMap(([s,e])=>{
      const cs=Number(cut?.[0]),ce=Number(cut?.[1]);
      if(!Number.isFinite(cs)||!Number.isFinite(ce)||ce<=s||cs>=e)return [[s,e]];
      const out=[];if(cs>s)out.push([s,Math.min(cs,e)]);if(ce<e)out.push([Math.max(ce,s),e]);
      return out.filter(x=>x[1]>x[0]+0.01);
    });
  }
  function tradeApi(){return window.cnmiTradeSegmentsV549||window.cnmiTradeSegmentsV217||null;}
  function assignmentWindowSafe(a){
    try{const w=tradeApi()?.assignmentWindow?.(a);if(Number.isFinite(Number(w?.start))&&Number.isFinite(Number(w?.end))&&Number(w.end)>Number(w.start))return {start:Number(w.start),end:Number(w.end)};}catch(_){ }
    const code=dutyCode(a),off=isWeekendDate(normDate(a?.duty_date))||isHoliday(normDate(a?.duty_date));
    if(/^ชบด[123]$/.test(code))return off?{start:480,end:1920}:{start:960,end:1920};
    if(['ช3A','ช3B','ช9','ช9-เคิก','ช9-MT'].includes(code))return {start:480,end:960};
    if(['ช4','ช4A','ช4B'].includes(code))return {start:960,end:1440};
    return {start:480,end:960};
  }
  function tradeSnapshot(note,key){
    const m=String(note||'').match(new RegExp(`\\[${key}=([^\\]]+)\\]`,'i'));
    if(!m?.[1])return '';
    try{return decodeURIComponent(m[1]);}catch(_){return m[1];}
  }
  function tradeMatchesAssignment(r,a){
    if(!r||!a)return false;
    if(String(r?.from_assignment_id||'')===String(a?.id||''))return true;
    const snapDate=normDate(tradeSnapshot(r?.note,'SELL_DATE'));
    const snapDuty=txt(tradeSnapshot(r?.note,'SELL_DUTY'));
    return !!snapDate && snapDate===normDate(a?.duty_date)
      && !!snapDuty && snapDuty===dutyCode(a)
      && String(r?.requester_id||'')===String(a?.staff_id||'');
  }
  function completedTradeRowsForDate(date){
    const raw=rawDutyRows(date);
    return (S().tradeRequests||[]).filter(r=>String(r?.status||'').toLowerCase()==='completed').filter(r=>raw.some(a=>tradeMatchesAssignment(r,a)));
  }
  function allEffectiveStaffIds(date){
    // V549: do not try to infer the receiver list before asking the shared resolver.
    // Iterate every known staff member plus all roster/trade participants; the resolver
    // itself returns entries only for people who actually work this date. This removes
    // the last possible split-brain path between the monthly roster and RACE.
    const ids=new Set();
    (S().staff||[]).forEach(p=>{if(p?.id)ids.add(String(p.id));});
    rawDutyRows(date).forEach(a=>{if(a?.staff_id)ids.add(String(a.staff_id));});
    (S().tradeRequests||[]).forEach(r=>{
      if(String(r?.status||'').toLowerCase()!=='completed')return;
      if(r?.requester_id)ids.add(String(r.requester_id));
      if(r?.receiver_id)ids.add(String(r.receiver_id));
    });
    return [...ids];
  }
  function ownerRemainIntervals(entry,a){
    const w=assignmentWindowSafe(a);let pieces=[[w.start,w.end]];
    const cuts=(entry?.trades||[]).flatMap(x=>x?.intervals||x?.spec?.intervals||[]);
    cuts.forEach(c=>{pieces=subtractIntervalList(pieces,[Number(c?.[0]),Number(c?.[1])]);});
    return pieces;
  }
  function effectiveEntryIntervals(entry,a){
    if(entry?.kind==='receiver-part'&&Array.isArray(entry?.spec?.intervals)&&entry.spec.intervals.length){
      return entry.spec.intervals.map(x=>[Number(x?.[0]),Number(x?.[1])]).filter(x=>Number.isFinite(x[0])&&Number.isFinite(x[1])&&x[1]>x[0]+0.01);
    }
    if(entry?.kind==='owner-remain')return ownerRemainIntervals(entry,a);
    const w=assignmentWindowSafe(a);return [[w.start,w.end]];
  }
  function effectiveDutySegments(date){
    const api=tradeApi(),raw=rawDutyRows(date);
    if(!api?.effectiveEntriesForStaffDate){
      return raw.map(a=>{const w=assignmentWindowSafe(a);return {...a,_effective_kind:'owner',_effective_start:w.start,_effective_end:w.end};});
    }
    const rows=[];
    allEffectiveStaffIds(date).forEach(staffId=>{
      let entries=[];
      try{entries=api.effectiveEntriesForStaffDate(staffId,date,raw)||[];}catch(_){entries=[];}
      entries.forEach(entry=>{
        const a=entry?.assignment;if(!a||!dutyCode(a))return;
        effectiveEntryIntervals(entry,a).forEach(([s,e])=>{
          rows.push({...a,staff_id:String(staffId),_effective_kind:entry.kind||'owner',_effective_start:Number(s),_effective_end:Number(e),_effective_trade_request_id:String(entry?.request?.id||''),_effective_time_label:txt(entry?.timeLabel)});
        });
      });
    });
    // Safety fallback: if the shared effective source unexpectedly returns nothing, never blank the RACE board.
    if(!rows.length&&raw.length)return raw.map(a=>{const w=assignmentWindowSafe(a);return {...a,_effective_kind:'owner',_effective_start:w.start,_effective_end:w.end};});
    const seen=new Set();
    return rows.filter(a=>{
      const key=[String(a.staff_id||''),String(a.id||''),dutyCode(a),Number(a._effective_start),Number(a._effective_end),String(a._effective_kind||'')].join('|');
      if(seen.has(key))return false;seen.add(key);return true;
    });
  }
  function effectiveDutyRows(date,windowSpec=null){
    const rows=effectiveDutySegments(date);
    const filtered=windowSpec?rows.filter(a=>intervalOverlap([Number(a._effective_start),Number(a._effective_end)],[Number(windowSpec.start),Number(windowSpec.end)])):rows;
    const seen=new Set();
    return filtered.filter(a=>{
      const key=`${String(a.staff_id||'')}|${dutyCode(a)}`;
      if(seen.has(key))return false;seen.add(key);return true;
    });
  }
  function tradeBoundaries(date,start,end){
    const out=new Set();
    effectiveDutySegments(date).forEach(a=>{
      const s=Number(a?._effective_start),e=Number(a?._effective_end);
      if(s>start+0.01&&s<end-0.01)out.add(s);
      if(e>start+0.01&&e<end-0.01)out.add(e);
    });
    return [...out].sort((a,b)=>a-b);
  }
  function clockText(abs){let n=Math.round(Number(abs||0));n=((n%1440)+1440)%1440;return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;}
  function intervalText(start,end){const plus=Number(end)>1440&&clockText(end)<=clockText(start);return `${clockText(start)}–${clockText(end)}${plus?' (+1 วัน)':''}`;}
  function findDuty(rows,codes){return rows.find(a=>codes.includes(dutyCode(a)))||null;}
  function tradeStatusSuffix(a){return a?._effective_kind==='receiver-part'?' · รับช่วงขายเวร':a?._effective_kind==='owner-remain'?' · ช่วงที่เหลือ':'';}
  function dutyPerson(a,extra=''){
    if(!a)return null;
    const suffix=tradeStatusSuffix(a),base=extra||'';
    return {staff_id:String(a.staff_id),label:(window.DUTY_LABEL?.[dutyCode(a)]||((typeof DUTY_LABEL!=='undefined'&&DUTY_LABEL[dutyCode(a)])||dutyCode(a))),secondary:`${base}${suffix}`.trim()};
  }
  function dutyLeader(rows){
    const a=findDuty(rows,['ชบด1'])||findDuty(rows,['ชบด2'])||findDuty(rows,['ชบด3'])||rows[0];
    return a?{id:String(a.staff_id),note:`หัวหน้าทีมจาก ${dutyCode(a)}${tradeStatusSuffix(a)}`}: {id:'',note:''};
  }
  function dutyPlan(date,kind,windowSpec=null){
    const all=effectiveDutyRows(date,windowSpec);
    const chbd=all.filter(a=>['ชบด1','ชบด2','ชบด3'].includes(dutyCode(a)));
    const ch4=all.filter(a=>['ช4','ช4A','ช4B'].includes(dutyCode(a)));
    const donor=all.filter(a=>['ช3A','ช3B','ช9','ช9-เคิก','ช9-MT'].includes(dutyCode(a)));
    let included=[],label='',sub='',note='';
    if(kind==='weekend-donor'){
      included=[...chbd,...donor];label='ช่วงเปิดห้องบริจาค';sub='เสาร์–อาทิตย์ · เฉพาะเวรหลักใน Staff Planner';
      note='ผู้มาช่วยที่ไม่ได้อยู่ในเวรหลักของหน่วยจะไม่ถูกดึงเข้า RACE อัตโนมัติ';
    }else if(kind==='evening'){
      included=[...chbd,...ch4];label='ช่วงเย็น';sub=ch4.length?'ชบด + ช4 (ระหว่างผู้ปฏิบัติ ช4 ยังอยู่)':'ชบด';
      note=ch4.length?'เมื่อผู้ปฏิบัติ ช4 กลับ ให้ใช้แผน “กลางคืน” ต่อ':'ไม่มี ช4 ในตารางวันนี้';
    }else if(kind==='holiday'){
      included=[...chbd];label='วันหยุด / 24 ชม.';sub='อิง ชบด1–3';note='ไม่มีตำแหน่งกลางวันแบบวันราชการ';
    }else{
      included=[...chbd];label='กลางคืน';sub='หลังห้องบริจาค/ช4 ปิด · อิง ชบด1–3';note='ช่วงนี้ไม่มีผู้บริจาคตามการทำงานปกติของหน่วย';
    }
    if(windowSpec?.label)label=windowSpec.label;
    if(windowSpec?.sub)sub=windowSpec.sub;
    if(windowSpec?.tradeSplit)note=[note,`ช่วง ${intervalText(windowSpec.start,windowSpec.end)} ปรับตามผู้ปฏิบัติงานจริงหลังขายเวร`].filter(Boolean).join(' · ');
    included=uniquePeople(included.map(a=>({staff_id:String(a.staff_id),assignment:a}))).map(x=>x.assignment);
    const roles=emptyRoles(),roleNotes={},roleTips={},warnings=[];
    const leader=dutyLeader(included);
    const working=included.filter(a=>String(a?.staff_id)!==String(leader.id));
    const get=(code)=>working.filter(a=>dutyCode(a)===code);
    const claim=(role,a,extra='')=>{
      if(!a)return false;
      const p=dutyPerson(a,extra);
      return addExclusiveRole(roles,role,p);
    };
    const claimMany=(role,arr,extra='')=>(arr||[]).forEach(a=>claim(role,a,extra));
    const firstUnassigned=(codes=[])=>{
      for(const code of codes){
        const a=get(code).find(x=>!roleOfStaff(roles,x.staff_id));
        if(a)return a;
      }
      return working.find(x=>!roleOfStaff(roles,x.staff_id))||null;
    };

    if(kind==='weekend-donor'){
      roleTips.R='การอพยพผู้บริจาค\nสายเหลือง — ต้องมีเจ้าหน้าที่ช่วยดูแล / ช่วยอพยพ\nเดินได้เอง — หลังถอดเข็ม อาการปกติ ให้เจ้าหน้าที่นำทางไปจุดรวมพล';
      // Donor open: ช3A อยู่จุดเจาะเก็บ = Rescue, ช9/Register = Alarm, ช3B/Finger = Evacuate
      claimMany('R',get('ช3A'));
      const alarm=firstUnassigned(['ช9','ช9-เคิก','ช9-MT','ชบด2','ชบด3']);
      if(alarm)claim('A',alarm,'Alarm ประจำกะ');
      claimMany('E',get('ช3B'));
      // เจ้าหน้าที่คลังเลือดที่เหลือรับ Control โดยไม่ซ้ำกับ role อื่น
      [...get('ชบด2'),...get('ชบด3')].forEach(a=>{if(!roleOfStaff(roles,a.staff_id))claim('C',a,'Control ประจำกะ');});
      if(!roles.R.length){const a=firstUnassigned(['ช3B','ช9','ช9-เคิก','ช9-MT','ชบด2','ชบด3']);if(a)claim('R',a,'สำรอง Rescue');}
      if(!roles.E.length){const a=firstUnassigned(['ช3B','ช9','ช9-เคิก','ช9-MT','ช3A','ชบด3','ชบด2']);if(a)claim('E',a,'สำรอง Evacuate');}
      if(!roles.C.length){const a=firstUnassigned(['ชบด3','ชบด2']);if(a)claim('C',a,'สำรอง Control');}
    }else if(kind==='evening'){
      // หลังห้องบริจาคปิด ไม่มีผู้บริจาค: ไม่กำหนด Rescue ประจำ
      roleNotes.R='ไม่กำหนดผู้รับผิดชอบประจำช่วงนี้ · หากพบผู้ที่อยู่ในอันตราย ให้ผู้พบเหตุ Rescue ตามหลัก RACE';
      const alarm=firstUnassigned(['ชบด2','ชบด3']);
      if(alarm)claim('A',alarm,'Alarm ประจำกะ');
      const control=firstUnassigned(['ชบด3','ชบด2']);
      if(control)claim('C',control,'Control ประจำกะ');
      claimMany('E',[...get('ช4'),...get('ช4A'),...get('ช4B')],'Evacuate ประจำช่วงเย็น');
      if(!roles.E.length)roleNotes.E='ทุกคนเมื่อมีคำสั่งอพยพ';
    }else{
      // กลางคืน/วันหยุดที่ไม่มี Donor: ชบด1 เป็นหัวหน้าทีม, ชบด2 Alarm, ชบด3 Control
      // Rescue ไม่ตั้งคนประจำ และ Evacuate เป็นการปฏิบัติของทั้งทีมเมื่อมีคำสั่ง
      roleNotes.R='ไม่กำหนดผู้รับผิดชอบประจำช่วงนี้ · ไม่มีผู้บริจาคตามการทำงานปกติ';
      roleNotes.E='ทุกคนเมื่อมีคำสั่งอพยพ · หัวหน้าทีมตรวจสอบความครบถ้วน';
      const alarm=firstUnassigned(['ชบด2','ชบด3']);
      if(alarm)claim('A',alarm,'Alarm ประจำกะ');
      const control=firstUnassigned(['ชบด3','ชบด2']);
      if(control)claim('C',control,'Control ประจำกะ');
    }

    const helperInfo=kind==='weekend-donor'?helperRowsForDate(date):{loaded:true,loading:false,error:'',rows:[],total:0};
    const reportPeople=uniqueReportPeople([
      ...included.map(a=>reportStaffPerson(a.staff_id,`${window.DUTY_LABEL?.[dutyCode(a)]||dutyCode(a)}${tradeStatusSuffix(a)}`)),
      ...(kind==='weekend-donor'?helperInfo.rows.map(helperReportPerson):[])
    ]);
    if(kind==='weekend-donor'){
      note='คนมาช่วยไม่ถูกจัด R/A/C/E อัตโนมัติ แต่ต้องรวมในการตรวจนับอพยพและรายงานศูนย์อำนวยการ';
    }

    removeLeaderFromRoles(roles,leader.id);
    ROLE_ORDER.forEach(r=>{if(!roles[r].length&&!roleNotes[r])warnings.push(`${ROLE_META[r].title} ยังไม่มีผู้รับผิดชอบในเวรนี้ (ไม่จัดชื่อซ้ำข้าม R/A/C/E)`);});
    if(!included.length)warnings.push('ยังไม่มีรายชื่อเวรที่ใช้สร้าง RACE ในช่วงนี้');
    if(included.length===1&&leader.id)warnings.push('เวรนี้มีเพียงหัวหน้าทีมฉุกเฉิน 1 คน จึงยังไม่มีผู้ปฏิบัติ R/A/C/E');
    const leaderRule='หัวหน้าทีมฉุกเฉินแยกจาก R/A/C/E และผู้ปฏิบัติ 1 คนไม่ซ้ำหลายบทบาท';
    const reportCountText=(kind==='weekend-donor'&&!helperInfo.loaded)?`${included.length}+…`:String(reportPeople.length);
    return {id:windowSpec?.id||kind,label,sub,leaderId:leader.id,leaderNote:leader.note,roles,roleNotes,roleTips,warnings,teamCount:included.length,reportPeople,reportCountText,reportRosterNote:kind==='weekend-donor'?(helperInfo.loaded?'รวมคนมาช่วยในยอดตรวจนับ/รายงานศูนย์อำนวยการ แม้ไม่ถูกจัด RACE':(helperInfo.error?'ต้องตรวจรายชื่อคนมาช่วยหน้างานเพิ่ม':'กำลังตรวจรายชื่อคนมาช่วย…')):'หัวหน้าทีมตรวจนับคนจริง ณ เวลาที่เกิดเหตุ และรายงานศูนย์อำนวยการ',note:[note,leaderRule].filter(Boolean).join(' · ')};
  }

  function splitDutyPlans(date,kind,start,end,baseLabel,baseSub){
    const internal=tradeBoundaries(date,start,end);
    if(!internal.length)return [dutyPlan(date,kind,{start,end,id:kind,label:baseLabel,sub:baseSub,tradeSplit:false})];
    const bounds=[start,...internal,end].sort((a,b)=>a-b);
    const plans=[];
    for(let i=0;i<bounds.length-1;i++){
      const s=bounds[i],e=bounds[i+1];if(e<=s+0.01)continue;
      plans.push(dutyPlan(date,kind,{start:s,end:e,id:`${kind}-${Math.round(s)}-${Math.round(e)}`,label:intervalText(s,e),sub:`${baseLabel} · ${baseSub} · หลังขายเวร`,tradeSplit:true}));
    }
    return plans;
  }

  function buildPlans(date){
    const weekend=isWeekendDate(date),holiday=isHoliday(date),rows=rawDutyRows(date);
    const hasDonor=rows.some(a=>['ช3A','ช3B','ช9','ช9-เคิก','ช9-MT'].includes(dutyCode(a)));
    const hasCh4=rows.some(a=>['ช4','ช4A','ช4B'].includes(dutyCode(a)));
    if(weekend&&hasDonor){
      return [
        ...splitDutyPlans(date,'weekend-donor',480,960,'ช่วงเปิดห้องบริจาค','เสาร์–อาทิตย์ · เวรจริง 08:00–16:00'),
        ...splitDutyPlans(date,'night',960,1920,'กลางคืน','หลังห้องบริจาคปิด · เวรจริง 16:00–08:00 (+1 วัน)')
      ];
    }
    if(weekend||holiday){
      return splitDutyPlans(date,'holiday',480,1920,'วันหยุด / 24 ชม.','อิง ชบด1–3 และผู้ปฏิบัติงานจริงหลังขายเวร');
    }
    const plans=[daytimePlan(date)];
    if(hasCh4)plans.push(...splitDutyPlans(date,'evening',960,1440,'ช่วงเย็น','ชบด + ช4 · 16:00–24:00'));
    const nightStart=hasCh4?1440:960;
    plans.push(...splitDutyPlans(date,'night',nightStart,1920,'กลางคืน',hasCh4?'หลัง ช4 ปิด · ชบด 00:00–08:00':'ชบด 16:00–08:00 (+1 วัน)'));
    return plans;
  }

  function roleHtml(role,people,note='',tip=''){
    const m=ROLE_META[role];
    const body=people.length?people.map(p=>staffHtml(p.staff_id,p.secondary||p.label)).join(''):(note?`<span class="v500-role-policy">${esc(note)}</span>`:'<span class="v497-empty-person">ยังไม่มีผู้รับผิดชอบ</span>');
    return `<section class="v497-role v497-role-${role}">
      <div class="v497-role-head"><span class="v497-letter">${role}</span><div><b>${m.title}</b><small>${m.thai}</small></div><em>${people.length}</em></div>
      <div class="v497-role-people">${body}</div>
      ${tip?`<div class="v501-role-tip">${esc(tip)}</div>`:''}
    </section>`;
  }
  function reportRosterHtml(plan){
    const list=uniqueReportPeople(plan?.reportPeople||[]);
    if(!list.length)return '';
    const roleRank={R:1,A:2,C:3,E:4};
    const sorted=[...list].sort((a,b)=>{
      const aid=(a.kind==='staff'||a.staff_id)?String(a.staff_id||''):'';
      const bid=(b.kind==='staff'||b.staff_id)?String(b.staff_id||''):'';
      if(aid&&String(plan.leaderId||'')===aid)return -1;
      if(bid&&String(plan.leaderId||'')===bid)return 1;
      if(a.helper&&!b.helper)return 1;if(b.helper&&!a.helper)return -1;
      const ar=aid?roleRank[roleOfStaff(plan.roles,aid)]||9:10,br=bid?roleRank[roleOfStaff(plan.roles,bid)]||9:10;
      return ar-br;
    });
    const rows=sorted.map(p=>{
      if(p.kind==='staff'||p.staff_id){
        const id=String(p.staff_id||''),nick=staffName(id),full=staffFullName(id);
        const role=String(plan.leaderId||'')===id?'หัวหน้าทีมฉุกเฉิน':(roleOfStaff(plan.roles,id)?`${roleOfStaff(plan.roles,id)} · ${ROLE_META[roleOfStaff(plan.roles,id)].title}`:'เจ้าหน้าที่ในพื้นที่');
        return `<div class="v505-report-person"><div class="v505-report-person-main"><b>${esc(full)}</b><span>${esc(nick&&nick!==full?`(${nick}) · ${role}`:role)}</span></div>${p.note?`<small>${esc(p.note)}</small>`:''}</div>`;
      }
      return `<div class="v505-report-person v505-report-helper"><div><b>${esc(p.helper_name||'ผู้มาช่วย')}</b><span>คนมาช่วย · ${esc(p.unit_name||'นอกหน่วย')}</span></div><small>รวมในรายชื่ออพยพ/รายงานศูนย์อำนวยการ</small></div>`;
    }).join('');
    return `<details class="v505-accountability"><summary><span><b>รายชื่อที่ต้องตรวจนับ / รายงานศูนย์อำนวยการ</b><small>${esc(plan.reportRosterNote||'ตรวจนับคนจริง ณ เวลาที่เกิดเหตุ')}</small></span><strong>${esc(plan.reportCountText||String(list.length))}</strong></summary><div class="v505-report-list">${rows}</div></details>`;
  }

  function planHtml(plan,date){
    return `<div class="v497-plan" data-v497-plan="${esc(plan.id)}">
      <div class="v497-leader-row"><div><span>หัวหน้าทีมฉุกเฉิน</span>${plan.leaderId?staffHtml(plan.leaderId,plan.leaderNote):'<b class="v497-no-leader">ยังไม่มีผู้รับผิดชอบ</b>'}</div><div class="v497-team-count"><strong>${esc(plan.reportCountText||String(plan.teamCount||0))}</strong><span>คนต้องตรวจนับ</span></div></div>
      <div class="v497-role-grid">${ROLE_ORDER.map(r=>roleHtml(r,plan.roles[r]||[],plan.roleNotes?.[r]||'',plan.roleTips?.[r]||'')).join('')}</div>
      ${reportRosterHtml(plan)}
      ${plan.warnings?.length?`<div class="v497-warnings"><b>การลาวันนี้</b>${plan.warnings.map(w=>`<span>• ${esc(w)}</span>`).join('')}</div>`:''}
      <div class="v497-plan-note">${esc(plan.note||'')}</div>
      <div class="v497-actions"><button type="button" class="soft-btn" data-v497-race-info>ดูหลัก RACE ของ รพ.</button><div class="v501-ext-guide"><b>ถังดับเพลิง</b><span>ดึงสายฉีด → ปลดสลัก → กดคันบีบ → ส่ายปลายสายไปที่ฐานไฟ</span></div></div>
    </div>`;
  }
  function cardHtml(date){
    const plans=buildPlans(date);if(!plans.length)return '';
    let phase=phaseStore[date];if(!plans.some(p=>p.id===phase))phase=plans[0].id;phaseStore[date]=phase;
    const active=plans.find(p=>p.id===phase)||plans[0];
    return `<div class="card v497-race-card" data-v497-race-card data-v497-date="${esc(date)}">
      <div class="section-title v497-title"><div><h3>Code 01 · RACE ประจำวัน</h3><span class="hint">${esc(thaiDate(date))} · สร้างจากคนที่อยู่หน้างานใน Staff Planner</span></div><span class="v497-auto-badge">AUTO</span></div>
      <div class="v497-phase-tabs">${plans.map(p=>`<button type="button" class="${p.id===phase?'active':''}" data-v497-phase="${esc(p.id)}" data-v497-date="${esc(date)}"><b>${esc(p.label)}</b><small>${esc(p.sub)}</small></button>`).join('')}</div>
      ${planHtml(active,date)}
    </div>`;
  }

  function decorateDutySummary(root,date){
    try{
      const groups=new Map();
      effectiveDutySegments(date).forEach(a=>{
        const code=dutyCode(a);if(!code)return;
        if(!groups.has(code))groups.set(code,[]);
        groups.get(code).push(a);
      });
      const changed=[...groups.entries()].filter(([,rows])=>rows.some(a=>String(a?._effective_kind||'owner')!=='owner'));
      if(!changed.length)return;
      const cards=[...root.querySelectorAll('.card')];
      const dutyCard=cards.find(c=>/^(เวรวันนี้|เวร)$/.test(txt(c.querySelector('.section-title h3')?.textContent)));
      if(!dutyCard)return;
      const tableRows=[...dutyCard.querySelectorAll('tbody tr')];
      changed.forEach(([code,rows])=>{
        const label=txt(window.DUTY_LABEL?.[code]||((typeof DUTY_LABEL!=='undefined'&&DUTY_LABEL?.[code])||code));
        const tr=tableRows.find(r=>txt(r.querySelector('td:first-child')?.textContent)===label);
        const cell=tr?.querySelector('td:nth-child(2)');if(!cell)return;
        const parts=rows.slice().sort((a,b)=>Number(a._effective_start)-Number(b._effective_start)).map(a=>{
          const time=intervalText(Number(a._effective_start),Number(a._effective_end));
          let pill='';
          try{pill=staffPill(a.staff_id);}catch(_){pill=`<b>${esc(staffName(a.staff_id))}</b>`;}
          return `<div class="v548-duty-summary-line"><span>${esc(time)}</span>${pill}</div>`;
        });
        cell.innerHTML=`<div class="v548-duty-summary-split">${parts.join('')}</div>`;
      });
    }catch(err){console.warn(`[${VERSION}] duty summary decoration skipped`,err);}
  }

  function decorateHtml(html){
    try{
      const date=selectedDate();const tpl=document.createElement('template');tpl.innerHTML=String(html||'');
      decorateDutySummary(tpl.content,date);
      if(tpl.content.querySelector('[data-v497-race-card]')){
        const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));return holder.innerHTML;
      }
      const t=document.createElement('template');t.innerHTML=cardHtml(date).trim();const card=t.content.firstElementChild;if(!card)return html;
      const pos=tpl.content.querySelector('[data-v434-daytime-positions]');
      const details=tpl.content.querySelector('.v401-dashboard-details');
      if(pos&&pos.parentNode)pos.insertAdjacentElement('afterend',card);
      else if(details&&details.parentNode)details.parentNode.insertBefore(card,details);
      else return html;
      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));return holder.innerHTML;
    }catch(err){console.warn(`[${VERSION}] dashboard decoration skipped`,err);return html;}
  }

  const previous=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previous==='function'){
    const wrapped=function renderDashboardV505(){return decorateHtml(previous.apply(this,arguments));};
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  function currentPlan(date,id){return buildPlans(date).find(p=>p.id===id)||buildPlans(date)[0];}
  function showRaceInfo(){
    const body=`<div class="v497-info"><p class="hint">ใช้คำและหลักตามบอร์ด Code 01 ของโรงพยาบาล</p>
      <div><b>R — Rescue</b><span>ช่วยเหลือผู้ป่วย/ผู้ที่อยู่ในพื้นที่เสี่ยง คัดกรองตามแผน และพาไปยังจุดปลอดภัยของหน่วยงาน<br><strong>ผู้บริจาค:</strong> สายเหลือง = ต้องมีเจ้าหน้าที่ช่วยดูแล/ช่วยอพยพ; ผู้ที่ถอดเข็มแล้ว อาการปกติ และเดินได้เอง ให้เจ้าหน้าที่นำทางไปจุดรวมพล</span></div>
      <div><b>A — Alarm</b><span>ดึงสัญญาณแจ้งเตือน แจ้งเพื่อนร่วมงาน/พื้นที่ใกล้เคียง และโทรแจ้งเหตุฉุกเฉิน (ภายใน 6888 · 02-839-6888)</span></div>
      <div><b>C — Control</b><span>ควบคุมพื้นที่ ปิดแหล่งเสี่ยงตามแผน และระงับเหตุขั้นต้นด้วยถังดับเพลิงเมื่อทำได้อย่างปลอดภัย<br><strong>ถังดับเพลิง:</strong> ดึงสายฉีด → ปลดสลัก → กดคันบีบ → ส่ายปลายสายไปที่ฐานไฟ</span></div>
      <div><b>E — Evacuate</b><span>นำทางอพยพไปจุดรวมพล เคลื่อนย้ายสิ่งจำเป็น รวบรวมรายชื่อ และตรวจสอบผู้ตกค้าง</span></div>
      <p class="v497-info-note">หัวหน้าทีมฉุกเฉินคุมภาพรวมและไม่ถือ R/A/C/E ซ้ำ ผู้ปฏิบัติแต่ละคนมี RACE หลักเพียง 1 บทบาท ส่วนช่วงกลางคืน Rescue/Evacuate อาจกำหนดเป็นการปฏิบัติตามสถานการณ์แทนการใส่ชื่อซ้ำ</p></div>`;
    try{showModal(`<h2>Code 01 · RACE</h2>${body}`);}catch(_){alert('RACE: Rescue · Alarm · Control · Evacuate');}
  }

  document.addEventListener('click',e=>{
    const phase=e.target.closest?.('[data-v497-phase]');
    if(phase){
      const date=phase.dataset.v497Date||selectedDate();phaseStore[date]=phase.dataset.v497Phase;
      try{if(String(S().page||'')==='dashboard'&&typeof renderPage==='function')renderPage();}catch(_){ }
      return;
    }
    if(e.target.closest?.('[data-v497-race-info]'))showRaceInfo();
  },true);

  const style=document.createElement('style');
  style.id='cnmi-v497-race-code01-daily-board';
  style.textContent=`
    .v497-race-card{margin-bottom:14px;border:1px solid #e4eaf0;background:linear-gradient(180deg,#fff,#fbfdff)}
    .v497-title{align-items:flex-start;gap:10px;margin-bottom:10px}.v497-title h3{margin:0 0 2px;font-size:18px}.v497-title .hint{font-size:11px}
    .v497-auto-badge{display:inline-flex;align-items:center;padding:4px 8px;border-radius:999px;background:#eef6ff;border:1px solid #cfe3f8;color:#3973a8;font-size:9px;font-weight:900;letter-spacing:.05em}
    .v497-phase-tabs{display:flex;gap:7px;overflow:auto;padding:1px 1px 8px;scrollbar-width:thin}.v497-phase-tabs button{min-width:150px;max-width:230px;border:1px solid #dde7f0;background:#fff;border-radius:11px;padding:8px 10px;text-align:left;color:#51697f;cursor:pointer}.v497-phase-tabs button.active{border-color:#7dc5f4;background:#eef8ff;box-shadow:inset 0 0 0 1px rgba(57,143,202,.08)}.v497-phase-tabs b{display:block;font-size:11px;color:#294963}.v497-phase-tabs small{display:block;font-size:8.5px;line-height:1.25;margin-top:2px;color:#8193a5}
    .v497-plan{display:grid;gap:9px}.v497-leader-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 10px;border:1px solid #dce8d9;border-radius:11px;background:#f8fff7}.v497-leader-row>div:first-child{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}.v497-leader-row>div:first-child>span:first-child{font-size:10px;font-weight:850;color:#5f7659}.v497-person{display:inline-flex;align-items:center;gap:5px;min-width:0}.v497-person .staff-color-pill{font-size:10px!important;padding:4px 7px!important}.v497-person small{font-size:8px;color:#75889a;line-height:1.15}.v497-person-fallback{font-size:10px;font-weight:850;color:#2d4b64}.v497-no-leader{font-size:10px;color:#b45309}.v497-team-count{display:flex;align-items:baseline;gap:4px;white-space:nowrap}.v497-team-count strong{font-size:20px;line-height:1;color:#2b6f9e}.v497-team-count span{font-size:8px;color:#8293a4}
    .v497-role-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.v497-role{min-width:0;border:1px solid #e3e9ef;border-radius:11px;padding:8px;background:#fff}.v497-role-R{border-top:3px solid #60a5fa;background:#f8fbff}.v497-role-A{border-top:3px solid #f29aa5;background:#fff9fa}.v497-role-C{border-top:3px solid #7ac79a;background:#f9fefa}.v497-role-E{border-top:3px solid #e9b26b;background:#fffaf3}.v497-role-head{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:start;gap:6px}.v497-letter{display:grid;place-items:center;width:22px;height:22px;border-radius:7px;background:#f0f4f7;font-size:11px;font-weight:950;color:#263e54}.v497-role-head b{display:block;font-size:11px;color:#2e485f}.v497-role-head small{display:block;font-size:7.5px;line-height:1.15;color:#8696a5;margin-top:1px}.v497-role-head em{font-style:normal;font-size:8px;font-weight:900;color:#8393a2;background:#f1f5f8;padding:2px 5px;border-radius:999px}.v497-role-people{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}.v497-role-people .v497-person{display:flex;flex:1 1 100%;justify-content:flex-start}.v497-role-people .v497-person small{margin-left:auto;text-align:right;max-width:58%;overflow-wrap:anywhere}.v500-role-policy{display:block;font-size:8.5px;line-height:1.35;color:#657b8e;background:#f4f7fa;border:1px dashed #cfdae4;border-radius:8px;padding:6px 7px}.v497-empty-person{font-size:9px;color:#a66a20;background:#fff4df;border:1px solid #f6d6a7;border-radius:8px;padding:4px 6px}
    .v497-warnings{display:grid;gap:3px;padding:8px 10px;border:1px solid #f3d4a4;border-radius:10px;background:#fffaf2;color:#8a5a19}.v497-warnings b{font-size:9px}.v497-warnings span{font-size:8px;line-height:1.3}.v497-plan-note{font-size:8.5px;line-height:1.35;color:#8191a0}.v497-actions{display:flex;gap:7px;justify-content:flex-end;flex-wrap:wrap}.v497-actions .soft-btn{font-size:9px!important;padding:6px 8px!important}.v501-ext-guide{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:7px 10px;border:1px solid #f1c77a;border-radius:10px;background:#fff9ed;color:#76511d;font-size:9px;line-height:1.35}.v501-ext-guide b{white-space:nowrap;color:#9a5b00}.v501-ext-guide span{font-weight:700}.v501-role-tip{margin-top:7px;padding:6px 8px;border-radius:8px;background:#fff8df;border:1px solid #f3df96;color:#715b20;font-size:8px;line-height:1.5;white-space:pre-line}
    .v505-accountability{border:1px solid #d5e4ef;border-radius:11px;background:#f8fcff;overflow:hidden}.v505-accountability summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 10px;cursor:pointer}.v505-accountability summary::-webkit-details-marker{display:none}.v505-accountability summary span{display:grid;gap:1px}.v505-accountability summary b{font-size:10px;color:#315a76}.v505-accountability summary small{font-size:8px;line-height:1.25;color:#7b8fa0}.v505-accountability summary strong{display:grid;place-items:center;min-width:31px;height:31px;padding:0 7px;border-radius:999px;background:#e5f4ff;color:#236b98;font-size:14px}.v505-report-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:0 9px 9px}.v505-report-person{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:7px 8px;border:1px solid #e2eaf0;border-radius:9px;background:#fff;min-width:0}.v505-report-person-main{display:grid;gap:1px;min-width:0}.v505-report-person b{font-size:10px;color:#263f54;overflow-wrap:anywhere}.v505-report-person span{font-size:8px;color:#6f8394;line-height:1.25}.v505-report-person>small{font-size:7.5px;color:#8797a5;text-align:right;max-width:45%;line-height:1.25}.v505-report-helper{border-color:#bfe2d1;background:#f7fffb}.v505-report-helper>div{display:grid;gap:1px}
    .v497-info{display:grid;gap:8px}.v497-info>div{display:grid;gap:2px;padding:9px 10px;border:1px solid #e3eaf0;border-radius:10px;background:#fbfdff}.v497-info b{font-size:13px;color:#2e4b64}.v497-info span{font-size:12px;line-height:1.45;color:#5c7184}.v497-info-note{font-size:11px;color:#6c7e8f;background:#f6f8fa;padding:8px 10px;border-radius:9px}
    @media(max-width:1050px){.v497-role-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:820px){.v497-title h3{font-size:17px}.v497-title .hint{font-size:10px}.v497-phase-tabs button{min-width:135px;padding:8px}.v497-role-grid{grid-template-columns:1fr 1fr;gap:7px}.v497-role{padding:9px}.v497-role-head b{font-size:12px}.v497-role-head small{font-size:8px}.v497-role-people .staff-color-pill{font-size:11px!important}.v497-leader-row{align-items:flex-start}.v497-team-count strong{font-size:22px}.v497-actions{justify-content:stretch}.v497-actions .soft-btn{flex:0 0 auto;min-height:36px;font-size:10px!important}.v501-ext-guide{flex:1 1 100%;font-size:9.5px}.v497-warnings span{font-size:9px}.v497-plan-note{font-size:9px}}
    @media(max-width:430px){.v505-report-list{grid-template-columns:1fr}.v505-accountability summary b{font-size:11px}.v505-accountability summary small{font-size:9px}.v497-role-grid{grid-template-columns:1fr}.v497-role-people .v497-person{flex:0 1 auto}.v497-role-people .v497-person small{max-width:none;margin-left:0}.v497-leader-row{display:grid;grid-template-columns:1fr auto}.v497-phase-tabs button{min-width:125px}.v497-title{margin-bottom:8px}}
    .v548-duty-summary-split{display:grid;gap:5px}.v548-duty-summary-line{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.v548-duty-summary-line>span{font-size:11px;font-weight:800;color:#50677d;background:#f3f7fa;border-radius:999px;padding:2px 7px}
  `;
  document.head.appendChild(style);

  window.cnmiV549Race={version:VERSION,buildPlans,daytimePlan,dutyPlan,positionRole,selectedDate,reportRosterHtml,effectiveDutyRows,tradeBoundaries,rawDutyRows,effectiveDutySegments,completedTradeRowsForDate,tradeMatchesAssignment};
  window.cnmiV505Race=window.cnmiV549Race;
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v549-race-effective-duty-final.js", error); }
;

/* Original source: patch-v504-physician-self-managed-leave.js */
try {
/* CNMI Staff Planner V504
 * Physician self-managed leave workflow.
 *
 * Policy:
 * - Physicians manage their own Staff Planner leave directly.
 * - No "ลาในระบบแล้ว" / sibling acknowledgement / Admin HR verification workflow.
 * - Physician can add, edit and remove own records immediately, including old dates.
 * - Removal is a soft delete (status=cancelled) so the audit trail is preserved.
 * - Physician leave still remains authoritative for Consult/RACE/shortage logic while active.
 * - Admin HR pages/pending center exclude physician leave.
 *
 * No schema change / no SQL required.
 */
(function(){
  'use strict';
  const VERSION='V504_PHYSICIAN_SELF_MANAGED_LEAVE';
  if(window.__CNMI_V504_PHYSICIAN_SELF_MANAGED_LEAVE__) return;
  window.__CNMI_V504_PHYSICIAN_SELF_MANAGED_LEAVE__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function DB(){try{if(typeof sb!=='undefined'&&sb?.from)return sb;}catch(_){}return window.sb||window.supabaseClient||null;}
  function txt(v){return String(v==null?'':v).trim();}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(txt(v)):txt(v);}catch(_){return txt(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function currentId(){try{return typeof currentStaffId==='function'?currentStaffId():S()?.profile?.id||null;}catch(_){return S()?.profile?.id||null;}}
  function currentProfile(){const id=currentId();return S()?.profile||(S()?.staff||[]).find(p=>String(p?.id||'')===String(id||''))||{};}
  function isPhysicianProfile(p){if(window.cnmiPersonTypeV516?.isPhysician)return window.cnmiPersonTypeV516.isPhysician(p);const type=txt(p?.staff_type),role=txt(p?.role),pos=txt(p?.position),job=txt(p?.job_title);if(/นักเทคนิคการแพทย์|เทคนิคการแพทย์/i.test(`${type} ${pos} ${job}`))return false;return /^(แพทย์|physician|doctor)$/i.test(type)||/^(แพทย์|physician|doctor)$/i.test(role)||/^แพทย์(?:$|[\s/()\-]|เวช|ประจำ|ผู้|เฉพาะ)/i.test(pos)||/^แพทย์(?:$|[\s/()\-]|เวช|ประจำ|ผู้|เฉพาะ)/i.test(job);}
  function isCurrentPhysician(){return isPhysicianProfile(currentProfile());}
  function personById(id){return (S()?.staff||[]).find(p=>String(p?.id||'')===String(id||''))||null;}
  function isPhysicianId(id){return isPhysicianProfile(personById(id));}
  function own(row){return String(row?.staff_id||'')===String(currentId()||'');}
  function inactive(row){try{return typeof isLeaveFinalInactive==='function'?!!isLeaveFinalInactive(row):/(cancel|delete|inactive|ยกเลิก)/i.test(txt(row?.status));}catch(_){return /(cancel|delete|inactive|ยกเลิก)/i.test(txt(row?.status));}}
  function toast(msg){try{if(typeof showToast==='function')return showToast(msg);}catch(_){}console.info(`[${VERSION}] ${msg}`);}
  function friendly(err){try{return typeof friendlyDbError==='function'?friendlyDbError(err):txt(err?.message||err);}catch(_){return txt(err?.message||err)||'บันทึกไม่สำเร็จ';}}
  function rerender(){try{if(typeof renderPage==='function')renderPage();}catch(err){console.warn(`[${VERSION}] render`,err);}}
  function busy(v,msg){try{if(typeof setBusy==='function')setBusy(v,msg);}catch(_){} }
  async function confirmSafe(message,title){try{if(typeof confirmDialog==='function')return !!(await confirmDialog(message,title));}catch(_){}return window.confirm(message);}

  /* Physician may always edit their own active record. */
  const previousCanEdit=(()=>{try{return window.canEditOwn||(typeof canEditOwn==='function'?canEditOwn:null);}catch(_){return window.canEditOwn||null;}})();
  if(typeof previousCanEdit==='function'){
    const patched=function canEditOwnV504(row){if(isCurrentPhysician()&&own(row)&&!inactive(row))return true;return previousCanEdit.apply(this,arguments);};
    try{window.canEditOwn=canEditOwn=patched;}catch(_){window.canEditOwn=patched;}
  }

  /* Direct physician save: no roster cut-off, no backdate block, no HR workflow. */
  const previousSaveLeave=(()=>{try{return window.saveLeave||(typeof saveLeave==='function'?saveLeave:null);}catch(_){return window.saveLeave||null;}})();
  if(typeof previousSaveLeave==='function'){
    const patchedSave=async function saveLeaveV504(form){
      if(!isCurrentPhysician()) return previousSaveLeave.apply(this,arguments);
      const db=DB();if(!db)return toast('ระบบฐานข้อมูลยังโหลดไม่สมบูรณ์ กรุณารีเฟรชหน้า');
      const fd=new FormData(form);
      const start=txt(fd.get('start_date')),end=txt(fd.get('end_date'));
      if(!start||!end)return toast('กรุณาระบุวันที่ลา');
      if(end<start)return toast('วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่ม');
      const row={
        staff_id:currentId(),
        type:fd.get('type'),
        start_date:start,
        end_date:end,
        leave_period:fd.get('leave_period')||'เต็มวัน',
        note:fd.get('note'),
        contact_phone:fd.get('contact_phone'),
        updated_by:currentId(),
        status:'active'
      };
      const file=fd.get('file');
      try{if(file&&file.size&&typeof uploadFile==='function')row.attachment_path=await uploadFile(file,'leave');}
      catch(err){return toast('อัปโหลดไฟล์แนบไม่สำเร็จ: '+txt(err?.message||err));}
      const id=S()?.editingLeaveId||null;
      if(id){
        const existing=(S()?.leaves||[]).find(r=>String(r?.id||'')===String(id));
        if(!existing||!own(existing))return toast('แก้ไขได้เฉพาะรายการของตนเอง');
      }
      busy(true,'กำลังบันทึก');
      try{
        const res=id
          ? await db.from('leave_requests').update(row).eq('id',id).eq('staff_id',currentId())
          : await db.from('leave_requests').insert({...row,created_by:currentId()});
        if(res?.error)throw res.error;
        S().editingLeaveId=null;
        try{if(typeof loadAllData==='function')await loadAllData();}catch(err){console.warn(`[${VERSION}] reload`,err);}
        rerender();toast('บันทึกแล้ว • แพทย์จัดการรายการเอง ไม่ต้องตรวจ HR');
      }catch(err){toast(friendly(err));}
      finally{busy(false);}
    };
    try{window.saveLeave=saveLeave=patchedSave;}catch(_){window.saveLeave=patchedSave;}
  }

  async function removeOwn(id){
    if(!isCurrentPhysician())return;
    const row=(S()?.leaves||[]).find(r=>String(r?.id||'')===String(id||''));
    if(!row||!own(row))return toast('ลบได้เฉพาะรายการของตนเอง');
    if(inactive(row))return toast('รายการนี้ถูกลบแล้ว');
    const ok=await confirmSafe('ลบรายการนี้ออกจากตารางของแพทย์?','ลบรายการ');if(!ok)return;
    const db=DB();if(!db)return toast('ระบบฐานข้อมูลยังโหลดไม่สมบูรณ์ กรุณารีเฟรชหน้า');
    busy(true,'กำลังลบรายการ');
    try{
      const q=await db.from('leave_requests').update({status:'cancelled',updated_by:currentId()}).eq('id',id).eq('staff_id',currentId());
      if(q?.error)throw q.error;
      if(String(S()?.editingLeaveId||'')===String(id))S().editingLeaveId=null;
      try{if(typeof loadAllData==='function')await loadAllData();}catch(err){console.warn(`[${VERSION}] reload after remove`,err);}
      rerender();toast('ลบรายการแล้ว');
    }catch(err){toast(friendly(err));}
    finally{busy(false);}
  }

  /* Physician actions: edit / remove immediately. */
  const previousActions=(()=>{try{return window.renderLeaveActions||(typeof renderLeaveActions==='function'?renderLeaveActions:null);}catch(_){return window.renderLeaveActions||null;}})();
  if(typeof previousActions==='function'){
    const patched=function renderLeaveActionsV504(row){
      if(!isCurrentPhysician()||!own(row))return previousActions.apply(this,arguments);
      if(inactive(row))return '<span class="muted">ลบแล้ว</span>';
      return `<button class="tiny-btn" data-edit-leave="${esc(row?.id)}">แก้ไข</button><button class="tiny-btn danger" type="button" data-v504-physician-remove="${esc(row?.id)}">ลบ</button>`;
    };
    try{window.renderLeaveActions=renderLeaveActions=patched;}catch(_){window.renderLeaveActions=patched;}
  }

  /* Remove HC/HR instructions from physician's own leave form. */
  const previousLeavePage=(()=>{try{return window.renderLeavePage||(typeof renderLeavePage==='function'?renderLeavePage:null);}catch(_){return window.renderLeavePage||null;}})();
  if(typeof previousLeavePage==='function'){
    const patched=function renderLeavePageV504(){
      let html=previousLeavePage.apply(this,arguments);
      if(!isCurrentPhysician()||typeof html!=='string')return html;
      try{
        const t=document.createElement('template');t.innerHTML=html;const form=t.content.querySelector('#leaveForm');
        if(form){
          form.querySelectorAll('[data-v333-physician-leave-notice],[data-v480-leave-form-note],[data-v481-leave-form-note],.v480-leave-form-note,.v481-leave-form-note').forEach(el=>el.remove());
          form.querySelectorAll('.notice.soft-notice.wide').forEach(el=>el.remove());
          const note=document.createElement('div');note.className='notice soft-notice wide v504-physician-note';note.setAttribute('data-v504-physician-note','');
          note.innerHTML='<b>สิทธิ์แพทย์:</b> บันทึก แก้ไข และลบรายการของตนเองได้ทันที • ไม่ต้องกด “ลาในระบบแล้ว” และไม่ต้องรอ Admin ตรวจ HR';
          form.insertBefore(note,form.firstChild);
        }
        return t.innerHTML;
      }catch(err){console.warn(`[${VERSION}] leave page decorate`,err);return html;}
    };
    try{window.renderLeavePage=renderLeavePage=patched;}catch(_){window.renderLeavePage=patched;}
  }

  /* Physicians do not get the Staff HC iService reminder card on Dashboard. */
  const previousDashboard=(()=>{try{return window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);}catch(_){return window.renderDashboard||null;}})();
  if(typeof previousDashboard==='function'){
    const patched=function renderDashboardV504(){
      const html=previousDashboard.apply(this,arguments);if(!isCurrentPhysician()||typeof html!=='string')return html;
      try{const t=document.createElement('template');t.innerHTML=html;t.content.querySelectorAll('[data-v481-staff-hr-reminder],[data-v480-leave-reminder]').forEach(el=>el.remove());return t.innerHTML;}
      catch(_){return html;}
    };
    try{window.renderDashboard=renderDashboard=patched;}catch(_){window.renderDashboard=patched;}
  }

  /* Admin HR page must contain staff only, never physician leave. */
  const previousHrPage=(()=>{try{return window.renderHrPage||(typeof renderHrPage==='function'?renderHrPage:null);}catch(_){return window.renderHrPage||null;}})();
  if(typeof previousHrPage==='function'){
    const patched=function renderHrPageV504(){
      const st=S(),oldLeaves=st.leaves,oldStaff=st.staff;
      try{
        st.leaves=(oldLeaves||[]).filter(r=>!isPhysicianId(r?.staff_id));
        st.staff=(oldStaff||[]).filter(p=>!isPhysicianProfile(p));
        return previousHrPage.apply(this,arguments);
      }finally{st.leaves=oldLeaves;st.staff=oldStaff;}
    };
    try{window.renderHrPage=renderHrPage=patched;}catch(_){window.renderHrPage=patched;}
  }

  /* Also exclude physicians from any legacy HR summary API. */
  try{
    if(window.cnmiHrSummaryV437?.pendingRows){
      const prev=window.cnmiHrSummaryV437.pendingRows;
      window.cnmiHrSummaryV437.pendingRows=function(){return (prev.apply(this,arguments)||[]).filter(r=>!isPhysicianId(r?.staff_id));};
    }
  }catch(err){console.warn(`[${VERSION}] HR summary patch`,err);}

  function physicianNames(){
    const set=new Set();(S()?.staff||[]).filter(isPhysicianProfile).forEach(p=>{[p?.nickname,p?.full_name,p?.email].map(txt).filter(Boolean).forEach(x=>set.add(x));});return set;
  }
  function sanitizeAdminPending(){
    try{
      const api=window.cnmiV492,store=api?.store;if(!store||!Array.isArray(store.categories))return false;
      const names=physicianNames();let changed=false;
      store.categories=store.categories.map(c=>{
        if(c?.key!=='hr'||!Array.isArray(c.items))return c;
        const items=c.items.filter(item=>!names.has(txt(item?.title)));
        if(items.length!==c.items.length)changed=true;
        return {...c,items};
      }).filter(c=>!Array.isArray(c?.items)||c.items.length>0);
      return changed;
    }catch(err){console.warn(`[${VERSION}] pending sanitize`,err);return false;}
  }
  let pendingRerender=false;
  const mo=window.cnmiPerf.observe("patch-v504-physician-self-managed-leave.js",()=>{
    if(pendingRerender)return;
    if(sanitizeAdminPending()){
      pendingRerender=true;
      setTimeout(()=>{pendingRerender=false;try{if(String(S()?.page||'')==='dashboard')rerender();}catch(_){}},0);
    }
  });
  try{mo.observe(document.getElementById('pageContent')||document.body,{childList:true,subtree:true});}catch(_){}
  setTimeout(()=>sanitizeAdminPending(),250);

  document.addEventListener('click',e=>{
    const b=e.target?.closest?.('[data-v504-physician-remove]');if(!b)return;
    e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();
    if(b.disabled)return;b.disabled=true;
    Promise.resolve(removeOwn(b.getAttribute('data-v504-physician-remove'))).finally(()=>{if(b.isConnected)b.disabled=false;});
  },true);

  const style=document.createElement('style');style.id='cnmi-v504-style';style.textContent=`
    .v504-physician-note{background:#eef8ff!important;border-color:#bee1f6!important;color:#365e77!important}
    .v504-physician-note b{color:#175f88}
  `;document.head.appendChild(style);

  window.cnmiPhysicianLeaveV504={version:VERSION,isCurrentPhysician,isPhysicianId,sanitizeAdminPending};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v504-physician-self-managed-leave.js", error); }
;

/* Original source: patch-v506-offday-hide-activity-dashboard.js */
try {
/* CNMI Staff Planner V506
 * Weekend / public-holiday Dashboard cleanup.
 * - Hide the "กิจกรรมวันนี้ / กิจกรรม" summary/detail card on Saturday, Sunday and public holidays.
 * - Keep weekday Dashboard unchanged.
 * - Let the holiday manpower card use the freed width when applicable.
 * - Display-only; no SQL/schema/write changes.
 */
(function(){
  'use strict';
  const VERSION='V506_OFFDAY_HIDE_ACTIVITY_DASHBOARD';
  if(window.__CNMI_V506_OFFDAY_HIDE_ACTIVITY_DASHBOARD__)return;
  window.__CNMI_V506_OFFDAY_HIDE_ACTIVITY_DASHBOARD__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function norm(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function selectedDate(){
    try{return norm(window.cnmiDashboardDateV443?.selectedDate?.())||norm(S().dashboardDateV443)||norm(todayStr());}
    catch(_){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  }
  function isWeekendSafe(date){
    try{return typeof isWeekend==='function'?!!isWeekend(date):[0,6].includes(new Date(`${date}T12:00:00`).getDay());}
    catch(_){return false;}
  }
  function isHolidaySafe(date){try{return typeof isHolidayDate==='function'?!!isHolidayDate(date):false;}catch(_){return false;}}
  function isOffDay(date){
    try{
      const api=window.cnmiDashboardHolidayManpowerV440;
      if(api&&typeof api.isOffDay==='function')return !!api.isOffDay(date);
    }catch(_){ }
    return isWeekendSafe(date)||isHolidaySafe(date);
  }
  function text(el){return String(el?.textContent||'').replace(/\s+/g,' ').trim();}
  function isActivityStat(card){
    const label=text(card?.querySelector?.('.label'));
    return label==='กิจกรรมวันนี้'||label==='กิจกรรม'||label.includes('กิจกรรมวันนี้');
  }
  function isActivityCard(card){
    const title=text(card?.querySelector?.('.section-title h3')||card?.querySelector?.('h3'));
    return title==='กิจกรรมวันนี้'||title==='กิจกรรม'||title.includes('กิจกรรมวันนี้');
  }
  function cleanOffday(html){
    const date=selectedDate();
    if(!isOffDay(date))return html;
    try{
      const tpl=document.createElement('template');
      tpl.innerHTML=String(html||'');
      let removed=false;

      tpl.content.querySelectorAll('.v401-dashboard-stats').forEach(stats=>{
        [...stats.querySelectorAll(':scope > .stat-card')].forEach(card=>{
          if(isActivityStat(card)){card.remove();removed=true;}
        });
        stats.classList.add('v506-offday-no-activity');
      });

      [...tpl.content.querySelectorAll('.card')].forEach(card=>{
        if(isActivityCard(card)){card.remove();removed=true;}
      });

      // Defensive cleanup for legacy activity card class if the title was changed by another patch.
      tpl.content.querySelectorAll('.v401-dashboard-activity-card').forEach(card=>{card.remove();removed=true;});

      if(removed){
        tpl.content.querySelectorAll('.v401-dashboard-stats').forEach(stats=>stats.classList.add('v506-offday-no-activity'));
      }

      const holder=document.createElement('div');
      holder.appendChild(tpl.content.cloneNode(true));
      return holder.innerHTML;
    }catch(err){
      console.warn('[V506] off-day activity cleanup fallback',err);
      return html;
    }
  }

  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV506(){return cleanOffday(previousDashboard.apply(this,arguments));};
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  const style=document.createElement('style');
  style.id='cnmi-v506-offday-hide-activity-dashboard';
  style.textContent=`
    .v401-dashboard-stats.v506-offday-no-activity>[data-v440-holiday-manpower],
    .v401-dashboard-stats.v506-offday-no-activity>[data-v433-manpower]{grid-column:1/-1!important}
  `;
  document.head.appendChild(style);

  window.cnmiV506={version:VERSION,isOffDay,selectedDate,cleanOffday};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v506-offday-hide-activity-dashboard.js", error); }
;

/* Original source: patch-v510-physician-dashboard-consult-sync.js */
try {
/* CNMI Staff Planner V510
 * Physician dashboard separation + Consult leave sync
 *
 * Goals
 * 1) Physician leave is self-managed and must not appear in Staff leave/no-duty dashboard lists.
 * 2) General Staff manpower summary is MT/Clerk only; physician availability belongs to Consult.
 * 3) Physician Consult must respect active physician leave on the selected Dashboard date.
 *    - Full-day leave: assigned physician is shown as unavailable and readiness decreases.
 *    - Half-day leave: daytime/24h Consult is shown as partially unavailable and readiness decreases.
 *    - 16:00-08:00 Consult is not blocked by a daytime half-day leave.
 * 4) No schema / SQL changes.
 */
(function(){
  'use strict';
  const VERSION='V510_PHYSICIAN_DASHBOARD_CONSULT_SYNC';
  if(window.__CNMI_V510_PHYSICIAN_DASHBOARD_CONSULT_SYNC__)return;
  window.__CNMI_V510_PHYSICIAN_DASHBOARD_CONSULT_SYNC__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function txt(v){return String(v==null?'':v).trim();}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(txt(v)):txt(v);}catch(_){return txt(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function normDate(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function selectedDate(){
    try{return normDate(window.cnmiDashboardDateV443?.selectedDate?.())||normDate(S()?.dashboardDateV443)||normDate(typeof todayStr==='function'?todayStr():'');}
    catch(_){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;}
  }
  function profileText(p){return `${txt(p?.staff_type)} ${txt(p?.role)} ${txt(p?.position)} ${txt(p?.job_title)}`;}
  function isPhysicianProfile(p){if(!p)return false;if(window.cnmiPersonTypeV516?.isPhysician)return window.cnmiPersonTypeV516.isPhysician(p);const type=txt(p?.staff_type);if(/นักเทคนิคการแพทย์|เทคนิคการแพทย์/i.test(profileText(p)))return false;return /^(แพทย์|physician|doctor)$/i.test(type);}
  function staffById(id){return (S()?.staff||[]).find(p=>String(p?.id||'')===String(id||''))||null;}
  function isPhysicianId(id){
    try{if(window.cnmiPhysicianLeaveV504?.isPhysicianId)return !!window.cnmiPhysicianLeaveV504.isPhysicianId(id);}catch(_){}
    return isPhysicianProfile(staffById(id));
  }
  function nick(id){const p=staffById(id);return txt(p?.nickname||p?.full_name||p?.email||'แพทย์');}
  function activeStaffOnly(date){return (S()?.staff||[]).filter(p=>{if(!p||p.is_active===false||p.active===false||isPhysicianProfile(p))return false;try{if(window.cnmiStaffLifecycleV462?.employmentOn&&!window.cnmiStaffLifecycleV462.employmentOn(p,date))return false;}catch(_){}return true;});}
  function effective(row){try{return typeof isLeaveEffective==='function'?!!isLeaveEffective(row):!/(cancel|delete|inactive|ยกเลิก)/i.test(txt(row?.status));}catch(_){return !/(cancel|delete|inactive|ยกเลิก)/i.test(txt(row?.status));}}
  function overlaps(row,date){
    try{return typeof overlapsDate==='function'?!!overlapsDate(row,date):normDate(row?.start_date)<=date&&normDate(row?.end_date||row?.start_date)>=date;}
    catch(_){return false;}
  }
  function leaveType(row){return txt(row?.type||row?.leave_type).split(':::')[0].trim();}
  function actualLeave(row){return !!row&&effective(row)&&leaveType(row)&&leaveType(row)!=='ไม่รับเวร';}
  function periodKind(row){
    const raw=txt(row?.leave_period||row?.period||'เต็มวัน').toLowerCase();
    if(/ครึ่งเช้า|เช้า|morning/.test(raw))return 'morning';
    if(/ครึ่งบ่าย|บ่าย|afternoon/.test(raw))return 'afternoon';
    return 'full';
  }
  function physicianLeaves(id,date){return (S()?.leaves||[]).filter(r=>String(r?.staff_id||'')===String(id||'')&&actualLeave(r)&&overlaps(r,date));}
  function leaveStatusForTime(id,date,time){
    const rows=physicianLeaves(id,date);if(!rows.length)return null;
    const kinds=new Set(rows.map(periodKind));
    if(kinds.has('full')||(kinds.has('morning')&&kinds.has('afternoon')))return {kind:'full',label:'ลาเต็มวัน'};
    const t=txt(time);
    const daytime=/08:?00.*16:?00|กลางวัน/i.test(t);
    const allDay=/24\s*ชม|ตลอดวัน|ทั้งวัน/i.test(t);
    const overnight=/16:?00.*08:?00|กลางคืน|นอกเวลา/i.test(t);
    if(overnight&&!allDay)return null;
    if(daytime||allDay){
      if(kinds.has('morning'))return {kind:'partial',label:'ลาครึ่งเช้า'};
      if(kinds.has('afternoon'))return {kind:'partial',label:'ลาครึ่งบ่าย'};
    }
    return null;
  }
  function physicianNames(){
    const set=new Set();
    (S()?.staff||[]).filter(isPhysicianProfile).forEach(p=>[p?.nickname,p?.full_name,p?.email].map(txt).filter(Boolean).forEach(x=>set.add(x)));
    return set;
  }

  function staffOnlyManpower(date){
    const staff=activeStaffOnly(date),byId=new Set(staff.map(p=>String(p.id)));
    const absentMorning=new Set(),absentAfternoon=new Set();
    (S()?.leaves||[]).forEach(r=>{
      const sid=String(r?.staff_id||'');if(!sid||!byId.has(sid)||!actualLeave(r)||!overlaps(r,date))return;
      const k=periodKind(r);if(k==='full'||k==='morning')absentMorning.add(sid);if(k==='full'||k==='afternoon')absentAfternoon.add(sid);
    });
    const group=p=>{const text=profileText(p);return txt(p?.staff_type)==='เคิก'||/clerk|ธุรการ/i.test(text)?'เคิก':'MT';};
    const total={MT:0,'เคิก':0},morning={MT:0,'เคิก':0},afternoon={MT:0,'เคิก':0};
    staff.forEach(p=>{const sid=String(p.id),g=group(p);total[g]++;if(!absentMorning.has(sid))morning[g]++;if(!absentAfternoon.has(sid))afternoon[g]++;});
    const sum=x=>(x.MT||0)+(x['เคิก']||0);
    return {total,morning,afternoon,morningCount:sum(morning),afternoonCount:sum(afternoon)};
  }

  function cleanLeaveCard(root,date){
    const names=physicianNames();
    const cards=[...root.querySelectorAll?.('.card')||[]];
    const card=cards.find(c=>/ลา\s*\/\s*ไม่รับเวร|ลา\s*\/\s*ไม่รับเวรวันนี้/.test(txt(c.querySelector('h3')?.textContent)));
    if(card){
      card.querySelectorAll('.v397-today-item').forEach(item=>{const n=txt(item.querySelector('b')?.textContent);if(names.has(n))item.remove();});
      card.querySelectorAll('.v460-no-duty-row').forEach(item=>{const n=txt(item.querySelector('.v460-no-duty-name')?.textContent);if(names.has(n))item.remove();});
      const list=card.querySelector('.v397-today-list');
      if(list&&list.querySelectorAll('.v397-today-item').length===0){list.remove();if(!card.querySelector('.empty-state'))card.insertAdjacentHTML('beforeend','<div class="empty-state">วันนี้ไม่มีรายการลา/ไม่รับเวร</div>');}
    }
    const staffLeaveCount=(S()?.leaves||[]).filter(r=>actualLeave(r)&&overlaps(r,date)&&!isPhysicianId(r?.staff_id)).length;
    root.querySelectorAll('.stat-card').forEach(c=>{const label=txt(c.querySelector('.label')?.textContent);if(/^คนลา(?:วันนี้)?$/.test(label)){const num=c.querySelector('.num');if(num)num.textContent=String(staffLeaveCount);}});
  }

  function cleanManpower(root,date){
    const m=staffOnlyManpower(date),card=root.querySelector?.('[data-v433-manpower],.v433-manpower-card');
    if(card){
      const totals=[...card.querySelectorAll('.v433-period-totals>div:not(.v433-divider)')];
      if(totals[0]?.querySelector('strong'))totals[0].querySelector('strong').textContent=String(m.morningCount);
      if(totals[1]?.querySelector('strong'))totals[1].querySelector('strong').textContent=String(m.afternoonCount);
      card.querySelectorAll('.v433-type-line').forEach(line=>{
        const label=txt(line.querySelector('b')?.textContent)||'ช่วง';
        const src=/เช้า/.test(label)?m.morning:m.afternoon;
        line.innerHTML=`<b>${esc(label)}</b><span>MT <strong>${src.MT||0}</strong>/${m.total.MT||0}</span><span>เคิก <strong>${src['เคิก']||0}</strong>/${m.total['เคิก']||0}</span>`;
      });
      const note=card.querySelector('.v433-manpower-note');if(note)note.textContent='เต็มวันหักทั้งวัน · ครึ่งวันหักเฉพาะช่วง · แพทย์ดูสถานะที่ Consult';
    }
    root.querySelectorAll('.v460-offday-detail>div').forEach(row=>{
      const b=txt(row.querySelector('b')?.textContent);if(b!=='เวร')return;const span=row.querySelector('span');if(!span)return;
      span.textContent=txt(span.textContent).replace(/\s*[•·]\s*แพทย์\s*\d+/g,'').replace(/แพทย์\s*\d+\s*[•·]?\s*/g,'').trim();
    });
  }

  function consultAssignments(date){
    try{
      const api=window.cnmiPhysicianConsultV452,m=api?.baseForDate?.(date);if(!m)return [];
      if(m.weekday)return [
        {id:m.donor,time:'08:00–16:00',site:'Donor'},
        {id:m.bb,time:'08:00–16:00',site:'Blood Bank'},
        {id:m.combined,time:'16:00–08:00',site:'Donor & BB'}
      ];
      return [{id:m.combined,time:'24 ชม.',site:'Donor & BB'}];
    }catch(_){return [];}
  }
  function syncConsult(root,date){
    const card=root.querySelector?.('[data-v452-physician-card]');if(!card)return;
    const assignments=consultAssignments(date);if(!assignments.length)return;
    let unavailable=0;
    assignments.forEach(a=>{if(a?.id&&leaveStatusForTime(a.id,date,a.time))unavailable++;});
    card.querySelectorAll('[data-v455-doctor-id]').forEach(el=>{
      const id=el.getAttribute('data-v455-doctor-id'),time=el.getAttribute('data-v455-time')||'';
      const st=leaveStatusForTime(id,date,time);if(!st)return;
      const replacement=document.createElement('span');replacement.className=`v510-consult-leave ${st.kind==='full'?'is-full':'is-partial'}`;
      replacement.setAttribute('data-v510-physician-leave',st.kind);replacement.textContent=`${nick(id)} · ${st.label}`;replacement.title='แพทย์บันทึกลางานใน Staff Planner';el.replaceWith(replacement);
    });
    const ready=assignments.filter(a=>a?.id&&!leaveStatusForTime(a.id,date,a.time)).length,total=assignments.length;
    const badge=card.querySelector('.v452-ready');if(badge){badge.textContent=`พร้อม ${ready}/${total}`;badge.classList.toggle('is-complete',ready===total);badge.classList.toggle('v510-has-leave',unavailable>0);}
  }

  function decorate(html){
    if(typeof html!=='string'||!html)return html;
    try{
      const tpl=document.createElement('template');tpl.innerHTML=html;const date=selectedDate();
      cleanLeaveCard(tpl.content,date);cleanManpower(tpl.content,date);syncConsult(tpl.content,date);
      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));return holder.innerHTML;
    }catch(err){console.warn(`[${VERSION}] decorate`,err);return html;}
  }

  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV510(){return decorate(previousDashboard.apply(this,arguments));};
    wrapped.__v510Wrapped=true;
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  const style=document.createElement('style');style.id='cnmi-v510-style';style.textContent=`
    .v510-consult-leave{display:inline-flex;align-items:center;min-height:30px;padding:5px 9px;border-radius:999px;font-weight:850;font-size:11px;line-height:1.2}
    .v510-consult-leave.is-full{background:#fff0ef;border:1px solid #ffc9c5;color:#a33b35}
    .v510-consult-leave.is-partial{background:#fff7e7;border:1px solid #ffd99a;color:#956111}
    .v452-ready.v510-has-leave{background:#fff7e7!important;border-color:#ffd99a!important;color:#956111!important}
    @media(max-width:760px){.v510-consult-leave{font-size:13px;min-height:36px;padding:7px 11px;white-space:normal}}
  `;document.head.appendChild(style);

  window.cnmiPhysicianDashboardV510={version:VERSION,decorate,leaveStatusForTime,staffOnlyManpower};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v510-physician-dashboard-consult-sync.js", error); }
;

/* Original source: patch-v511-leave-list-physician-hr-split.js */
try {
/* CNMI Staff Planner V511
 * Restore Dashboard leave/no-duty list after V510 physician separation.
 * - All operational absences remain visible, including physician leave.
 * - Physician leave is self-managed: no HR status / HR workflow badge.
 * - Staff leave keeps HR status exactly as before.
 * - General manpower remains MT/Clerk only; Consult remains physician-aware.
 * Display/workflow split only; no schema / SQL changes.
 */
(function(){
  'use strict';
  const VERSION='V511_LEAVE_LIST_PHYSICIAN_HR_SPLIT';
  if(window.__CNMI_V511_LEAVE_LIST_PHYSICIAN_HR_SPLIT__)return;
  window.__CNMI_V511_LEAVE_LIST_PHYSICIAN_HR_SPLIT__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function txt(v){return String(v==null?'':v).trim();}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(txt(v)):txt(v);}catch(_){return txt(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function norm(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function selectedDate(){
    try{return norm(window.cnmiDashboardDateV443?.selectedDate?.())||norm(S()?.dashboardDateV443)||norm(typeof todayStr==='function'?todayStr():'');}
    catch(_){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;}
  }
  function effective(row){try{return typeof isLeaveEffective==='function'?!!isLeaveEffective(row):!/(cancel|delete|inactive|ยกเลิก)/i.test(txt(row?.status));}catch(_){return true;}}
  function overlaps(row,date){try{return typeof overlapsDate==='function'?!!overlapsDate(row,date):norm(row?.start_date)<=date&&norm(row?.end_date||row?.start_date)>=date;}catch(_){return false;}}
  function rowType(row){return txt(row?.type||row?.leave_type).split(':::')[0].trim();}
  function isNoDuty(row){return rowType(row)==='ไม่รับเวร';}
  function isLeave(row){return !!row&&effective(row)&&!!rowType(row)&&!isNoDuty(row);}
  function isVisible(row,date){return !!row&&effective(row)&&!!rowType(row)&&overlaps(row,date);}
  function isPhysicianId(id){
    try{if(window.cnmiPhysicianLeaveV504?.isPhysicianId)return !!window.cnmiPhysicianLeaveV504.isPhysicianId(id);}catch(_){}
    const p=(S()?.staff||[]).find(x=>String(x?.id||'')===String(id||''));
    if(window.cnmiPersonTypeV516?.isPhysician)return !!window.cnmiPersonTypeV516.isPhysician(p);
    const type=txt(p?.staff_type);return !!p&&/^(แพทย์|physician|doctor)$/i.test(type);
  }
  function nick(id){try{return typeof staffNick==='function'?txt(staffNick(id)):txt((S()?.staff||[]).find(x=>String(x?.id||'')===String(id||''))?.nickname||id);}catch(_){return txt(id)||'-';}}
  function periodLabel(row){
    const raw=txt(row?.leave_period||row?.period||'เต็มวัน');
    if(!raw||raw==='เต็มวัน'||raw==='ทั้งวัน')return 'เต็มวัน';
    if(/เช้า|morning/i.test(raw))return 'ครึ่งเช้า';
    if(/บ่าย|afternoon/i.test(raw))return 'ครึ่งบ่าย';
    return raw;
  }
  function displayType(row){
    if(isNoDuty(row))return 'ไม่รับเวร';
    try{return typeof leaveDisplayType==='function'?txt(leaveDisplayType(row)):(rowType(row)||'ลา');}catch(_){return rowType(row)||'ลา';}
  }
  function badgeHtml(label,row){
    try{
      const cls=isNoDuty(row)?'gray':(typeof leaveBadgeClass==='function'?leaveBadgeClass(label):'blue');
      if(typeof badge==='function')return badge(label,cls);
    }catch(_){}
    return `<span class="badge">${esc(label)}</span>`;
  }
  function reason(row){
    try{return typeof leaveReasonText==='function'?txt(leaveReasonText(row)):txt(row?.reason||row?.note);}catch(_){return txt(row?.reason||row?.note);}
  }
  function dateLabel(row){
    const f=v=>{try{return typeof formatThaiDate==='function'?formatThaiDate(v):txt(v);}catch(_){return txt(v);}};
    const a=norm(row?.start_date),b=norm(row?.end_date||row?.start_date);
    return a===b?f(a):`${f(a)}–${f(b)}`;
  }
  function rankLeave(row,date){try{return Number(window.cnmiLeaveSequenceV431?.rankFor?.(row,date))||null;}catch(_){return null;}}
  function rankNoDuty(row,date){try{return Number(window.cnmiNoDutySequenceV436?.rankFor?.(row,date))||null;}catch(_){return null;}}
  function submittedMs(row){
    try{if(isNoDuty(row)&&window.cnmiNoDutySequenceV436?.submittedMs)return Number(window.cnmiNoDutySequenceV436.submittedMs(row));}catch(_){}
    try{if(window.cnmiLeaveSequenceV431?.leaveSubmittedMs)return Number(window.cnmiLeaveSequenceV431.leaveSubmittedMs(row));}catch(_){}
    const n=Date.parse(String(row?.created_at||row?.submitted_at||row?.updated_at||''));return Number.isFinite(n)?n:Number.POSITIVE_INFINITY;
  }
  function hrMeta(row){
    if(!isLeave(row)||isPhysicianId(row?.staff_id))return null;
    const id=String(row?.id||'');
    const h=(S()?.hrChecks||[]).find(x=>String(x?.leave_request_id||'')===id)||null;
    const status=txt(h?.status);
    if(status==='ตรวจสอบแล้ว')return {label:'✓ ตรวจสอบ HR แล้ว',cls:'is-done'};
    if(status==='รอเอกสาร')return {label:'รอเอกสาร HR',cls:'is-waiting'};
    if(status==='ยกเลิก')return {label:'HR ยกเลิก',cls:'is-muted'};
    if(h?.hr_reported_date)return {label:'รอตรวจสอบ HR',cls:'is-pending'};
    return {label:'ยังไม่ลง HR',cls:'is-not-reported'};
  }
  function hrHtml(row){const m=hrMeta(row);return m?` <span class="v445-hr-pill v453-hr-pill v511-dashboard-hr-pill ${m.cls}">${esc(m.label)}</span>`:'';}
  function lateHtml(row,date){
    if(!isLeave(row)||isPhysicianId(row?.staff_id))return '';
    try{return window.cnmiLateLeaveV430?.isLateLeaveForDate?.(row,date)?' <span class="v430-late-leave-badge">ลานอกตาราง</span>':'';}catch(_){return '';}
  }
  function sequenceHtml(row,date){
    if(isNoDuty(row)){
      const r=rankNoDuty(row,date);return r?` <button type="button" class="v436-no-duty-rank-badge" data-v436-no-duty-rank="${r}" data-v436-date="${esc(date)}" data-v436-staff="${esc(row?.staff_id)}" title="แตะดูเวลาที่บันทึกครั้งแรก">ลำดับไม่รับเวร ${r}</button>`:'';
    }
    const r=rankLeave(row,date);return r?` <span class="v431-leave-rank-badge">ลำดับลา ${r}</span>`:'';
  }
  function itemHtml(row,date){
    const physician=isPhysicianId(row?.staff_id);
    const label=displayType(row);
    const cls=(function(){try{return !physician&&window.cnmiLateLeaveV430?.isLateLeaveForDate?.(row,date)?' v430-late-today-item':'';}catch(_){return '';}})();
    const note=reason(row);
    return `<div class="v397-today-item${cls}" data-v511-staff="${esc(row?.staff_id)}" data-v511-physician="${physician?'1':'0'}"><div><b>${esc(nick(row?.staff_id))}</b>${sequenceHtml(row,date)} ${badgeHtml(label,row)}${hrHtml(row)}${lateHtml(row,date)}</div><div class="v397-detail-line">ช่วงเวลา: <span class="v397-period">${esc(periodLabel(row))}</span> · วันที่: ${esc(dateLabel(row))}</div>${note?`<div class="v397-detail-note">เหตุผล: ${esc(note)}</div>`:''}</div>`;
  }

  function rowsFor(date){
    const rows=(S()?.leaves||[]).filter(r=>isVisible(r,date));
    const leaves=rows.filter(isLeave).sort((a,b)=>{
      const ra=rankLeave(a,date)||99999,rb=rankLeave(b,date)||99999;if(ra!==rb)return ra-rb;
      return submittedMs(a)-submittedMs(b);
    });
    const noDuty=rows.filter(isNoDuty).sort((a,b)=>{
      const ra=rankNoDuty(a,date)||99999,rb=rankNoDuty(b,date)||99999;if(ra!==rb)return ra-rb;
      return submittedMs(a)-submittedMs(b);
    });
    return [...leaves,...noDuty];
  }

  function decorate(html){
    if(typeof html!=='string'||!html)return html;
    const date=selectedDate();
    try{
      const tpl=document.createElement('template');tpl.innerHTML=html;
      const cards=[...tpl.content.querySelectorAll('.card')];
      const card=cards.find(c=>/ลา\s*\/\s*ไม่รับเวร/.test(txt(c.querySelector('h3')?.textContent)));
      if(!card)return html;
      const rows=rowsFor(date);
      card.querySelectorAll('.v397-today-list,.empty-state,.v431-rank-help,.v436-rank-help').forEach(n=>n.remove());
      const title=card.querySelector('.section-title');
      const help=document.createElement('div');help.className='v431-rank-help v436-rank-help';help.textContent='ลำดับลาและลำดับไม่รับเวร แยกกัน เรียงตามเวลาที่บันทึกครั้งแรก';
      if(title)title.insertAdjacentElement('afterend',help);
      if(rows.length){
        const list=document.createElement('div');list.className='v397-today-list v511-leave-list';list.innerHTML=rows.map(r=>itemHtml(r,date)).join('');
        help.insertAdjacentElement('afterend',list);
      }else{
        const empty=document.createElement('div');empty.className='empty-state';empty.textContent=date===norm(typeof todayStr==='function'?todayStr():'')?'วันนี้ไม่มีรายการลา/ไม่รับเวร':'ไม่มีรายการลา/ไม่รับเวรในวันที่เลือก';
        help.insertAdjacentElement('afterend',empty);
      }
      // Leave statistic = all real leave records, including physician leave; no-duty is separate.
      const leaveCount=rows.filter(isLeave).length;
      tpl.content.querySelectorAll('.stat-card').forEach(c=>{const label=txt(c.querySelector('.label')?.textContent);if(/^คนลา(?:วันนี้)?$/.test(label)){const num=c.querySelector('.num');if(num)num.textContent=String(leaveCount);}});
      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));return holder.innerHTML;
    }catch(err){console.warn(`[${VERSION}] dashboard leave restore`,err);return html;}
  }

  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV511(){return decorate(String(previousDashboard.apply(this,arguments)||''));};
    wrapped.__v511Wrapped=true;
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  const style=document.createElement('style');style.id='cnmi-v511-style';style.textContent=`
    .v511-leave-list [data-v511-physician="1"] .v445-hr-pill,.v511-leave-list [data-v511-physician="1"] .v453-hr-pill,.v511-leave-list [data-v511-physician="1"] .v454-hr-pill{display:none!important}
  `;document.head.appendChild(style);

  window.cnmiDashboardLeaveV511={version:VERSION,decorate,rowsFor,isPhysicianId};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v511-leave-list-physician-hr-split.js", error); }
;

/* Original source: patch-v512-physician-activity-consult-sync.js */
try {
/* CNMI Staff Planner V512
 * Physician Consult activity availability sync
 *
 * - Physician leave remains handled by V510/V511.
 * - Activities involving a physician can make that physician unavailable for Consult
 *   only for the overlapping time window.
 * - Clear in-unit "other" activities do not automatically block Consult.
 * - External/teaching/training/meeting/outing activities do block Consult.
 * - No database/schema changes.
 */
(function(){
  'use strict';
  const VERSION='V512_PHYSICIAN_ACTIVITY_CONSULT_SYNC';
  if(window.__CNMI_V512_PHYSICIAN_ACTIVITY_CONSULT_SYNC__)return;
  window.__CNMI_V512_PHYSICIAN_ACTIVITY_CONSULT_SYNC__=true;

  function S(){try{return window.state||state||{};}catch(_){return window.state||{};}}
  function txt(v){return String(v==null?'':v).trim();}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(txt(v)):txt(v);}catch(_){return txt(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}}
  function normDate(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function selectedDate(){
    try{return normDate(window.cnmiDashboardDateV443?.selectedDate?.())||normDate(S()?.dashboardDateV443)||normDate(typeof todayStr==='function'?todayStr():'');}
    catch(_){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;}
  }
  function staffById(id){return (S()?.staff||[]).find(p=>String(p?.id||'')===String(id||''))||null;}
  function nick(id){const p=staffById(id);return txt(p?.nickname||p?.full_name||p?.email||'แพทย์');}
  function parseIds(v){
    if(Array.isArray(v))return v.filter(Boolean).map(String);
    const s=txt(v);if(!s)return [];
    try{const x=JSON.parse(s);if(Array.isArray(x))return x.filter(Boolean).map(String);}catch(_){ }
    return s.split(',').map(x=>x.trim()).filter(Boolean);
  }
  function inDateRange(date,a){
    const s=normDate(a?.start_date),e=normDate(a?.end_date||a?.start_date);
    return (!s||date>=s)&&(!e||date<=e);
  }
  function minute(v){const m=txt(v).match(/^(\d{1,2}):(\d{2})/);return m?Number(m[1])*60+Number(m[2]):null;}
  function interval(start,end){
    let a=minute(start),b=minute(end);
    if(a==null&&b==null)return null;
    if(a==null)a=0;if(b==null)b=1440;
    if(b<=a)b+=1440;
    return [a,b];
  }
  function consultInterval(time){
    const s=txt(time);
    if(/24\s*ชม|ตลอดวัน|ทั้งวัน/i.test(s))return [0,1440];
    const m=s.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
    if(!m)return [0,1440];
    let a=Number(m[1])*60+Number(m[2]),b=Number(m[3])*60+Number(m[4]);
    if(b<=a)b+=1440;
    return [a,b];
  }
  function overlapsInterval(a,b){return Math.max(a[0],b[0])<Math.min(a[1],b[1]);}
  function timeLabel(a){
    const s=txt(a?.start_time).slice(0,5),e=txt(a?.end_time).slice(0,5);
    if(s&&e)return `${s}–${e}`;
    if(s)return `ตั้งแต่ ${s}`;
    return 'ทั้งวัน';
  }
  function activityLabel(a){
    const type=txt(a?.event_type)||'กิจกรรม';
    if(type==='อื่นๆ')return `ติดกิจกรรม ${timeLabel(a)}`;
    return `${type} ${timeLabel(a)}`;
  }
  function clearlyInUnit(a){
    const location=txt(a?.location);
    if(!location)return false;
    return /เวชศาสตร์บริการโลหิต|ห้องบริจาคโลหิต|คลังเลือด|blood\s*bank|donor\s*room|cnmi\s*blood/i.test(location);
  }
  function blockingActivity(a){
    const type=txt(a?.event_type);
    const words=`${txt(a?.title)} ${txt(a?.note)} ${txt(a?.location)}`;
    if(['อบรม','ประชุม','ออกหน่วย','ตรวจมาตรฐาน','ซ้อม CODE'].includes(type))return true;
    if(/ติดสอน|สอน|สัมมนา|conference|training|teaching|ไปประชุม|ไปราชการ|นอกสถานที่|ออกหน่วย/i.test(words))return true;
    // "อื่นๆ" ที่ระบุสถานที่นอกหน่วยชัดเจน ถือว่าแพทย์ไม่อยู่จุด Consult
    if(type==='อื่นๆ'&&txt(a?.location)&&!clearlyInUnit(a))return true;
    return false;
  }
  function physicianActivities(id,date,time){
    const ci=consultInterval(time);
    return (S()?.activities||[]).filter(a=>{
      if(!a||!inDateRange(date,a)||!parseIds(a?.participant_ids).includes(String(id||''))||!blockingActivity(a))return false;
      const ai=interval(a?.start_time,a?.end_time)||[0,1440];
      return overlapsInterval(ai,ci);
    }).sort((a,b)=>(minute(a?.start_time)??0)-(minute(b?.start_time)??0));
  }
  function leaveStatus(id,date,time){
    try{return window.cnmiPhysicianDashboardV510?.leaveStatusForTime?.(id,date,time)||null;}catch(_){return null;}
  }
  function combinedStatus(id,date,time){
    const leave=leaveStatus(id,date,time);if(leave)return {source:'leave',...leave};
    const acts=physicianActivities(id,date,time);if(!acts.length)return null;
    const a=acts[0];return {source:'activity',kind:'activity',label:activityLabel(a),title:txt(a?.title),activity:a};
  }
  function consultAssignments(date){
    try{
      const api=window.cnmiPhysicianConsultV452,m=api?.baseForDate?.(date);if(!m)return [];
      if(m.weekday)return [
        {id:m.donor,time:'08:00–16:00',site:'Donor'},
        {id:m.bb,time:'08:00–16:00',site:'Blood Bank'},
        {id:m.combined,time:'16:00–08:00',site:'Donor & BB'}
      ];
      return [{id:m.combined,time:'24 ชม.',site:'Donor & BB'}];
    }catch(_){return [];}
  }
  function syncConsult(root,date){
    const card=root.querySelector?.('[data-v452-physician-card]');if(!card)return;
    const assignments=consultAssignments(date);if(!assignments.length)return;

    card.querySelectorAll('[data-v455-doctor-id]').forEach(el=>{
      const id=el.getAttribute('data-v455-doctor-id'),time=el.getAttribute('data-v455-time')||'';
      if(!id||leaveStatus(id,date,time))return; // V510 already renders physician leave.
      const acts=physicianActivities(id,date,time);if(!acts.length)return;
      const a=acts[0];
      const replacement=document.createElement('span');
      replacement.className='v512-consult-activity';
      replacement.setAttribute('data-v512-physician-activity','1');
      replacement.textContent=`${nick(id)} · ${activityLabel(a)}`;
      replacement.title=txt(a?.title)||'แพทย์มีกิจกรรมทับช่วง Consult';
      el.replaceWith(replacement);
    });

    const total=assignments.length;
    const ready=assignments.filter(a=>a?.id&&!combinedStatus(a.id,date,a.time)).length;
    const badge=card.querySelector('.v452-ready');
    if(badge){
      badge.textContent=`พร้อม ${ready}/${total}`;
      badge.classList.toggle('is-complete',ready===total);
      badge.classList.toggle('v510-has-leave',ready<total);
      badge.classList.toggle('v512-has-activity',assignments.some(a=>a?.id&&physicianActivities(a.id,date,a.time).length));
    }
  }
  function decorate(html){
    if(typeof html!=='string'||!html)return html;
    try{
      const tpl=document.createElement('template');tpl.innerHTML=html;
      syncConsult(tpl.content,selectedDate());
      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));return holder.innerHTML;
    }catch(err){console.warn(`[${VERSION}] decorate`,err);return html;}
  }

  const previousDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof previousDashboard==='function'){
    const wrapped=function renderDashboardV512(){return decorate(previousDashboard.apply(this,arguments));};
    wrapped.__v512Wrapped=true;
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  const style=document.createElement('style');style.id='cnmi-v512-style';style.textContent=`
    .v512-consult-activity{display:inline-flex;align-items:center;min-height:30px;padding:5px 9px;border-radius:999px;font-weight:850;font-size:11px;line-height:1.2;background:#fff7e7;border:1px solid #ffd99a;color:#956111}
    .v452-ready.v512-has-activity{background:#fff7e7!important;border-color:#ffd99a!important;color:#956111!important}
    @media(max-width:760px){.v512-consult-activity{font-size:13px;min-height:36px;padding:7px 11px;white-space:normal}}
  `;document.head.appendChild(style);

  window.cnmiPhysicianActivityV512={version:VERSION,physicianActivities,blockingActivity,combinedStatus};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v512-physician-activity-consult-sync.js", error); }
;

/* Original source: patch-v513-leave-sequence-tap-repair.js */
try {
/* CNMI Staff Planner V513
 * Repair Dashboard leave-sequence tap after V511 rebuilt the leave list.
 * - "ลำดับลา n" in Dashboard is tappable again.
 * - Opens the existing V447 detail popup (leave date + original submission date/time).
 * - "ลำดับไม่รับเวร" keeps its existing V436 interaction.
 * Display-only; no schema / SQL changes.
 */
(function(){
  'use strict';
  const VERSION='V513_LEAVE_SEQUENCE_TAP_REPAIR';
  if(window.__CNMI_V513_LEAVE_SEQUENCE_TAP_REPAIR__)return;
  window.__CNMI_V513_LEAVE_SEQUENCE_TAP_REPAIR__=true;

  function norm(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function selectedDate(){
    try{return norm(window.cnmiDashboardDateV443?.selectedDate?.())||norm(window.cnmiLeaveSequenceDetailV447?.selectedDashboardDate?.())||norm(window.state?.dashboardDateV443)||norm(typeof todayStr==='function'?todayStr():'');}
    catch(_){try{return norm(typeof todayStr==='function'?todayStr():'');}catch(__){return '';}}
  }
  function detailsApi(){return window.cnmiLeaveSequenceDetailV447||null;}
  function leaveTarget(node){return node?.closest?.('.v511-leave-list .v431-leave-rank-badge:not([data-v447-leave-rank])')||null;}
  function activate(target){
    if(!target)return false;
    const item=target.closest('.v397-today-item');
    const staffId=String(item?.dataset?.v511Staff||'');
    const m=String(target.textContent||'').match(/(\d+)/);
    const rank=m?Number(m[1]):null;
    const date=selectedDate();
    const api=detailsApi();
    if(!api?.showLeaveRankDetail||!date||(!staffId&&!rank))return false;
    api.showLeaveRankDetail(date,staffId,rank);
    return true;
  }

  document.addEventListener('click',event=>{
    const target=leaveTarget(event.target);if(!target)return;
    event.preventDefault();event.stopPropagation();
    activate(target);
  },true);
  document.addEventListener('keydown',event=>{
    if(event.key!=='Enter'&&event.key!==' ')return;
    const target=leaveTarget(event.target);if(!target)return;
    event.preventDefault();event.stopPropagation();
    activate(target);
  },true);

  function decorate(root=document){
    try{
      root.querySelectorAll?.('.v511-leave-list .v431-leave-rank-badge:not([data-v447-leave-rank])').forEach(el=>{
        el.setAttribute('role','button');el.setAttribute('tabindex','0');
        el.setAttribute('title','แตะดูวันที่ลาและเวลาที่บันทึกคำลาครั้งแรก');
        el.classList.add('v513-leave-rank-clickable');
      });
    }catch(_){ }
  }
  const observer=window.cnmiPerf.observe("patch-v513-leave-sequence-tap-repair.js",list=>{for(const m of list){for(const n of m.addedNodes||[]){if(n?.nodeType===1)decorate(n);}}});
  try{observer.observe(document.documentElement,{subtree:true,childList:true});}catch(_){ }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>decorate(document),{once:true});else decorate(document);

  const style=document.createElement('style');style.id='cnmi-v513-style';style.textContent=`
    .v511-leave-list .v431-leave-rank-badge.v513-leave-rank-clickable{cursor:pointer;touch-action:manipulation}
    .v511-leave-list .v431-leave-rank-badge.v513-leave-rank-clickable:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(47,145,200,.18)}
  `;document.head.appendChild(style);

  window.cnmiLeaveTapRepairV513={version:VERSION,activate,decorate};
  window.cnmiPerf.bootLog("app-bundle-v569-09.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v513-leave-sequence-tap-repair.js", error); }
;

