/* ===== BEGIN patch-v630-staff-pdf-confirm-history.js ===== */
try {
/* V630: staff-owned post-export PDF check and permanent adjustment history (read-only). */
(()=>{'use strict';if(window.__CNMI_V630__)return;window.__CNMI_V630__=true;
const S=()=>window.state||{};const DB=()=>{try{return (typeof sb!=='undefined'&&sb?.rpc?sb:null)||window.sb||window.supabaseClient||null}catch(_){return window.sb||null}};const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>Number(x||0).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});const month=()=>String(S().otMenuMonthV369||S().otSourceMonthV241||S().otMoneyMonthV241||S().monthKey||new Date().toISOString().slice(0,7)).slice(0,7);
let working=false,signature='',lastLoad=0;
const notice=(s)=>{try{showToast(s);}catch(_){alert(s);}};
async function render(){
 if(working||S().page!=='ot'||String(S().otMenuV369||'')!=='staff-details')return;
 const host=document.querySelector('.v369-ot-content');if(!host)return;
 const key=month()+'|'+String(S().profile?.id||'');
 let card=host.querySelector('#v630StaffPdfHistory');
 if(!card){card=document.createElement('section');card.className='card v630-card';card.id='v630StaffPdfHistory';
 card.innerHTML='<h3>ประวัติ OT ตกเบิก / ลดเบิกเกิน (ทุกเดือน)</h3><p class="muted">กำลังโหลดประวัติ…</p>';host.append(card)}
 if(signature===key&&Date.now()-lastLoad<120000)return;
 const db=DB();if(!db?.rpc){card.innerHTML='<h3>ประวัติ OT ตกเบิก / ลดเบิกเกิน (ทุกเดือน)</h3><p class="muted">ยังเชื่อมต่อฐานข้อมูลไม่ได้ กรุณารีเฟรชหรือตรวจการตั้งค่า Supabase</p>';return}
 working=true;
 try{
  const {data,error}=await db.rpc('get_my_ot_adjustment_history_v630');
  if(error)throw error;if(!card.isConnected||S().otMenuV369!=='staff-details')return;
  const rows=Array.isArray(data)?data:[];
  card.innerHTML='<h3>ประวัติ OT ตกเบิก / ลดเบิกเกิน (ทุกเดือน)</h3><p class="muted">แสดงเดือนต้นทาง เดือนที่นำไปเบิก และสถานะ • ยอด OT ตกเบิกแยกจากยอดเดือนปัจจุบัน</p>'+
  (rows.length?'<div class="table-wrap"><table><thead><tr><th>รายการ</th><th>เดือนต้นทาง</th><th>นำไปเบิกเดือน</th><th>จำนวนเงิน</th><th>สถานะ</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+(r.adjustment_type==='overclaim'?'ลดเบิกเกิน':'OT ตกเบิกย้อนหลัง')+(r.note?'<small>'+esc(r.note)+'</small>':'')+'</td><td>'+esc(r.source_month)+'</td><td>'+esc(r.apply_month)+'</td><td>'+(Number(r.amount_delta)>0?'+':'')+fmt(r.amount_delta)+' บาท</td><td>'+(r.status==='exported'?'รวมใน Export แล้ว':r.status==='pending'?'รอดำเนินการ':esc(r.status))+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">ไม่มีประวัติรายการปรับย้อนหลัง</p>');
  signature=key;lastLoad=Date.now();
 }catch(e){if(card.isConnected)card.innerHTML='<h3>ประวัติ OT ตกเบิก / ลดเบิกเกิน</h3><p class="muted">ไม่สามารถโหลดประวัติ: '+esc(e.message||e)+'</p>';}finally{working=false}
}
 window.cnmiV630History={render};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v630-staff-pdf-confirm-history.js failed",__cnmiPatchError); }
/* ===== END patch-v630-staff-pdf-confirm-history.js ===== */

/* ===== BEGIN patch-v631-admin-pdf-corrections.js ===== */
try {
/* v631 - Admin correction ledger on sent HR PDF batches. Never edits original PDF or snapshot. */
(()=>{'use strict';if(window.__CNMI_V631__)return;window.__CNMI_V631__=true;
const state=()=>window.state||{};const db=()=>{try{return (typeof sb!=='undefined'&&sb?.rpc?sb:null)||window.sb||window.supabaseClient||null}catch(_){return window.sb||null}};const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});
const isAdmin=()=>{try{return (typeof isAdmin==='function'&&isAdmin())||window.isAdmin?.()===true}catch(_){return false}};
let busy=false,last='',lastAt=0;
function getMonth(){const u=new URLSearchParams((location.hash.split('?')[1]||''));return u.get('month')||state().otMenuMonthV369||new Date().toISOString().slice(0,7)}
const notify=s=>{try{window.showToast(s)}catch(_){alert(s)}};
async function render(force=false){if(window.__CNMI_V638_ADMIN_SPLIT__)return;if(busy||state().page!=='ot'||!isAdmin()||String(state().otMenuV369||'')!=='export')return;
const host=document.querySelector('.v369-ot-content');if(!host||!db()?.rpc)return;
const m=getMonth();if(!force&&last===m&&Date.now()-lastAt<12000)return;busy=true;
try{const {data,error}=await db().rpc('admin_list_hr_pdf_v631',{p_month:m});if(error)throw error;if(!host.isConnected)return;
let box=host.querySelector('#v631AdminPdfCorrection');if(!box){box=document.createElement('section');box.id='v631AdminPdfCorrection';box.className='card v631-panel';host.prepend(box)}
const rows=Array.isArray(data)?data:[];
box.innerHTML=`<h3>ตรวจยอด PDF หลังส่ง HR — แก้ไขและติดตามการยืนยัน</h3><p class="muted">รอบ ${esc(m)} • เฉพาะ PDF ที่ยืนยันส่ง HR แล้ว • ยอดเดิมและ Snapshot ไม่ถูกแก้ • ช่องแก้ไขใช้เมื่อพบข้อผิดพลาดเท่านั้น</p>`+
(rows.length?`<div class="table-wrap"><table class="v631-table"><thead><tr><th>คน / Batch</th><th>ยอด PDF เดิม</th><th>ยอดปัจจุบัน</th><th>เจ้าหน้าที่ยืนยัน</th><th>แก้ยอด (บาท)</th><th>เหตุผล</th><th></th></tr></thead><tbody>${rows.map(r=>`<tr data-v631-row data-batch="${esc(r.batch_id)}" data-staff="${esc(r.staff_id)}"><td><b>${esc(r.staff_name||r.employee_code)}</b><small>${esc(r.employee_code)} • ${esc(r.batch_id)}</small></td><td>${r.original_pdf_money==null?'—':fmt(r.original_pdf_money)}</td><td><b>${r.current_pdf_money==null?'—':fmt(r.current_pdf_money)}</b>${r.correction_count?`<small>แก้แล้ว ${Number(r.correction_count)} ครั้ง</small>`:''}</td><td><span class="v631-status">${r.confirmation_status==='confirmed'?'ยืนยันแล้ว':r.confirmation_status==='disputed'?'แจ้งยอดไม่ตรง':r.confirmation_status==='reconfirm'?'ต้องยืนยันใหม่':'รอยืนยัน'}</span>${r.confirmed_money==null?'':`<small>ยอดที่น้องนับ ${fmt(r.confirmed_money)}</small>`}</td><td><input data-v631-money type="number" min="0" step="0.01" value="${esc(r.current_pdf_money??'')}" aria-label="ยอด PDF แก้ไข"></td><td><input data-v631-reason placeholder="เหตุผลที่แก้ (อย่างน้อย 5 ตัวอักษร)" aria-label="เหตุผล"></td><td><button type="button" data-v631-save ${r.current_pdf_money==null?'disabled':''}>บันทึกแก้ไข</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">ยังไม่มีรอบ PDF ที่ยืนยันส่ง HR สำหรับเดือนนี้ กรุณาทำขั้นตอนตรวจ PDF เดิมก่อน</p>')+
'<p class="muted">ส่วนต่างจะสร้างรายการปรับย้อนหลังสถานะรอดำเนินการในรอบถัดไป (Admin ต้องตรวจสอบยอดที่ไฟล์ Export รอบถัดไปอีกครั้งก่อนส่ง HR) และเจ้าหน้าที่ต้องยืนยันยอดแก้ไขใหม่</p>';
last=m;lastAt=Date.now();}catch(e){const host2=document.querySelector('.v369-ot-content');if(host2&&!host2.querySelector('#v631AdminPdfCorrection')){const box=document.createElement('section');box.id='v631AdminPdfCorrection';box.className='card v631-panel';host2.prepend(box)}const box=host2?.querySelector('#v631AdminPdfCorrection');if(box)box.textContent='ระบบแก้ยอด PDF: กรุณาติดตั้ง SQL V631 ก่อนใช้งาน ('+String(e.message||e)+')';}finally{busy=false}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-v631-save]');if(!b)return;const r=b.closest('[data-v631-row]'),input=r.querySelector('[data-v631-money]'),reason=r.querySelector('[data-v631-reason]').value.trim(),amount=Number(input.value);if(!input.value.trim()||!Number.isFinite(amount)||amount<0||Math.round(amount*100)!==amount*100)return notify('กรุณาระบุยอดเงินถูกต้องเป็นทศนิยมไม่เกิน 2 ตำแหน่ง');if(reason.length<5)return notify('กรุณากรอกเหตุผลอย่างน้อย 5 ตัวอักษร');if(!confirm(`แก้ยอด PDF ของเจ้าหน้าที่เป็น ${fmt(amount)} บาท และสร้างรายการปรับในรอบถัดไป?`))return;b.disabled=true;try{const {data,error}=await db().rpc('admin_correct_hr_pdf_v631',{p_batch:r.dataset.batch,p_staff:r.dataset.staff,p_new_money:amount,p_reason:reason});if(error)throw error;const result=data?.[0];notify('บันทึกยอดแก้ไขแล้ว • ยอดปรับ '+fmt(result?.adjustment_money)+' บาท รอบ '+(result?.adjustment_month||'ถัดไป'));last='';await render(true)}catch(err){notify('บันทึกไม่สำเร็จ: '+err.message)}finally{b.disabled=false}});
window.cnmiV631AdminCorrections={refresh:()=>{last='';return render(true)}};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v631-admin-pdf-corrections.js failed",__cnmiPatchError); }
/* ===== END patch-v631-admin-pdf-corrections.js ===== */

/* ===== BEGIN patch-v632-staff-summary-real-duty-counts.js ===== */
try {
/* V632: Staff PDF acknowledgement is the only monthly summary; detail includes real-shift counts. */
(()=>{'use strict';if(window.__CNMI_V632__)return;window.__CNMI_V632__=true;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('th-TH',{maximumFractionDigits:2});
const fmtMoney=n=>Number(n||0).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});
const S=()=>window.state||((typeof state!=='undefined')?state:{});
const DB=()=>{try{return (typeof sb!=='undefined'&&sb?.rpc?sb:null)||window.sb||window.supabaseClient||null}catch(_){return window.sb||null}};
const nowMonth=()=>new URLSearchParams(location.hash.split('?')[1]||'').get('month')||S().otMenuMonthV369||S().otMoneyMonthV241||S().monthKey||new Date().toISOString().slice(0,7);
const sid=()=>{try{return String(currentStaffId()||'')}catch(_){return String(S().profile?.staff_id||'')}};
const notify=t=>{try{showToast(t)}catch(_){alert(t)}};
let key='', stamp=0,busy=false, seq=0;
function screen(){if(S().page!=='ot')return '';const section=String(S().otMenuV369||'');return section==='staff-summary'||section==='staff-details'?section:''}
function host(){return document.querySelector('.v369-ot-content')}
function visiblePanel(panel,kind){if(!panel)return;panel.dataset.v632Screen=kind;panel.querySelector('.v632-summary')?.removeAttribute('hidden'); if(kind==='staff-summary'){
  Array.from(panel.children).forEach(child=>{if(!child.classList.contains('v632-summary'))child.classList.add('v632-suppressed')});
 }else{Array.from(panel.children).forEach(child=>child.classList.remove('v632-suppressed'))}}
function reviewMarkup(records,failed,revision,revisionError,preview,previewError){
 const r=records[0]||null;
 // Published revisions, NOT drafts, are authoritative for staff acceptance. Original Snapshot is never edited.
 if(revision&&revision.id){
   const original=r&&r.snapshot_money!=null?Number(r.snapshot_money):null;
   const specials=Array.isArray(revision.specials)?revision.specials:[];
   const specialTotal=Math.round(specials.reduce((sum,x)=>sum+Number(x.amount||0),0)*100)/100;
   const final=Number(revision.amount);
   const core=final-specialTotal;
   const baseAdjustment=original===null?null:Math.round((core-original)*100)/100;
   if(!Number.isFinite(final)||final<0)return '<h3>ยอด OT ที่หน่วยงานส่งเบิกให้ฉัน</h3><p class="v632-error">ยอดฉบับล่าสุดมีรูปแบบไม่ถูกต้อง กรุณาแจ้ง Admin</p>';
   const items=specials.map(x=>`<div class="v641-special-line"><span>${esc(x.title||'เบิกพิเศษ')}<small>${esc(x.reason||'')}</small></span><b>+${fmtMoney(x.amount)} บาท</b></div>`).join('');
   const status=revision.status||'';
   const message=status==='confirmed'?'ยืนยันยอดฉบับนี้แล้ว':status==='disputed'?'แจ้งยอดไม่ตรงแล้ว — รอ Admin ตรวจสอบ':'ฉบับแก้ไขล่าสุด — รอเจ้าหน้าที่ยืนยัน';
   return `<h3>ยอด OT ที่หน่วยงานส่งเบิกให้ฉัน</h3><p class="v632-hint">เดือน ${esc(revision.month)} • ฉบับแก้ไข ${esc(revision.revision_no)} • Admin บันทึกยอดสำหรับส่ง HR (ยังไม่ได้หมายความว่าได้รับเงินแล้ว)</p>
   <section class="v632-review v641-review" data-v641-revision="${esc(revision.id)}" data-v641-final="${esc(final)}">
     <div class="v632-values v641-values">
       <div><small>ยอดจากไฟล์ Export (Snapshot ก่อนแก้ไข)</small><strong>${original===null?'ตรวจสอบไม่ได้':fmtMoney(original)+' ฿'}</strong></div>
       <div class="v641-final"><small>ยอดรวมที่ Admin เสนอส่งเบิก HR (รวมเบิกพิเศษ)</small><strong>${fmtMoney(final)} ฿</strong></div>
     </div>
     <p class="v668-explainer">เปรียบเทียบยอดที่ระบบบันทึกตอน Export กับยอดที่ Admin กรอกเสนอส่ง HR • ตัวเลขทั้งสองอาจต่างกันได้หากมีฉบับแก้ไข</p>
     <div class="v641-breakdown">
       ${original!==null?`<div><span>ยอด Export ต้นฉบับ</span><b>${fmtMoney(original)} บาท</b></div>`:''}
       ${baseAdjustment!==null&&Math.abs(baseAdjustment)>=.01?`<div><span>ปรับยอดเบิกหลักตามการตรวจสอบ</span><b>${baseAdjustment>=0?'+':''}${fmtMoney(baseAdjustment)} บาท</b></div>`:''}
       <div><span>เบิกพิเศษเพิ่มเติม (ไม่รวมในไฟล์ Export ต้นฉบับ)</span><b class="v641-positive">+${fmtMoney(specialTotal)} บาท</b></div>
       <div class="v641-total"><strong>ยอดรวมฉบับล่าสุด</strong><strong>${fmtMoney(final)} บาท</strong></div>
     </div>
     ${items?`<details class="v641-details"><summary>ดูรายละเอียดเบิกพิเศษ ${specials.length} รายการ</summary>${items}</details>`:''}
     ${original===null?`<p class="v632-hint">หมายเหตุ: โหลด Snapshot ไม่สำเร็จ จึงไม่แสดงยอด Export ต้นฉบับ (${esc(failed||'ไม่พบข้อมูล')})</p>`:''}
     <p class="v632-status">สถานะ: ${message}</p>
     ${status==='confirmed'?'<p class="v641-confirmed">บันทึกการยืนยันฉบับนี้แล้ว</p>':`<label>ยอดที่ฉันตรวจนับ (บาท)<input data-v632-amount type="number" min="0" step="0.01" inputmode="decimal" value="${esc(revision.counted_money??final)}"></label><label>หมายเหตุหากยอดไม่ตรง<input data-v632-note placeholder="บอกวันที่ OT หรือเหตุผลที่ไม่ตรง" value="${esc(revision.note||'')}"></label><div class="v632-actions"><button type="button" data-v641-submit="confirmed">✓ ยืนยันยอดถูกต้อง</button><button type="button" data-v641-submit="disputed">ยอดไม่ตรง / ให้ Admin ตรวจสอบ</button></div>`}
   </section>`;
 }
 // A saved draft can be displayed read-only, but never confirmed until the Admin explicitly publishes it.
 if(preview&&preview.is_draft===true){
   const base=Number(preview.snapshot_money);
   const amount=Number(preview.amount);
   const specials=Array.isArray(preview.specials)?preview.specials:[];
   const extra=Math.round(specials.reduce((a,x)=>a+Number(x.amount||0),0)*100)/100;
   const net=amount-extra;
   const correction=Math.round((net-base)*100)/100;
   if(!Number.isFinite(base)||!Number.isFinite(amount)||!Number.isFinite(extra))return '<h3>ยอด OT ที่หน่วยงานส่งเบิกให้ฉัน</h3><p class="v632-error">ข้อมูลร่างไม่ถูกต้อง กรุณาแจ้ง Admin</p>';
   const items=specials.map(x=>`<div class="v641-special-line"><span>${esc(x.title||'เบิกพิเศษ')}<small>${esc(x.reason||'')}</small></span><b>+${fmtMoney(x.amount)} บาท</b></div>`).join('');
   return `<h3>ยอด OT ที่หน่วยงานส่งเบิกให้ฉัน</h3>
     <p class="v642-draft-warning"><b>ร่างยอดเบิกที่ Admin บันทึกแล้ว — ยังไม่เปิดให้ยืนยัน</b><span>ตรวจดูตัวเลขได้ แต่ต้องรอ Admin กด “สร้างฉบับแก้ไขและเปิดให้ Staff ยืนยัน” ก่อน</span></p>
     <section class="v632-review v641-review v642-draft-preview">
       <div class="v632-values v641-values"><div><small>ยอดจากไฟล์ Export (Snapshot)</small><strong>${fmtMoney(base)} ฿</strong></div><div class="v641-final"><small>ยอดรวมร่างเบิก HR (รวมเบิกพิเศษ)</small><strong>${fmtMoney(amount)} ฿</strong></div></div>
       <div class="v641-breakdown"><div><span>ยอด Export ต้นฉบับ</span><b>${fmtMoney(base)} บาท</b></div>
       ${Math.abs(correction)>=.01?`<div><span>ปรับยอดเบิกหลัก</span><b>${correction>0?'+':''}${fmtMoney(correction)} บาท</b></div>`:''}
       <div><span>เบิกพิเศษ (นอก Export)</span><b class="v641-positive">+${fmtMoney(extra)} บาท</b></div>
       <div class="v641-total"><strong>ยอดรวมร่างที่ Admin บันทึก</strong><strong>${fmtMoney(amount)} บาท</strong></div></div>
       ${items?`<details class="v641-details" open><summary>รายการเบิกพิเศษ ${specials.length} รายการ</summary>${items}</details>`:''}
       <p class="v632-status">สถานะ: รอ Admin เปิดให้ยืนยัน (ไม่ถือว่ายืนยันยอดแล้ว)</p>
     </section>`;
 }
 if(revisionError||previewError){const cause=revisionError||previewError;return `<h3>ยอด OT ที่หน่วยงานส่งเบิกให้ฉัน</h3><p class="v632-error"><b>ยังตรวจสอบยอดรวมล่าสุดไม่ได้ — ไม่เปิดให้ยืนยันยอดเดิม</b><span class="v642-error-text">${esc(cause)}</span><span>กรุณาตรวจ SQL V637/V642 และการเชื่อมต่อ Supabase ก่อน</span></p>`;}
 if(failed)return `<h3>ยอด OT ที่หน่วยงานส่งเบิกให้ฉัน</h3><p class="v632-error"><b>ยังไม่สามารถเปิดให้ยืนยันยอดได้</b> — ระบบอ่านข้อมูลยอดเบิกที่ Admin บันทึกไม่สำเร็จ: ${esc(failed)}<br>กรุณาตรวจการเชื่อมต่อ Supabase และสิทธิ์การอ่านข้อมูล</p>`;
 return `<h3>ยอด OT ที่หน่วยงานส่งเบิกให้ฉัน</h3><p class="v632-hint">ยอดจาก Export ต้นฉบับ • รายการเบิกพิเศษในหน้าจัดการยอด HR จะแสดงให้เจ้าหน้าที่หลัง Admin สร้างฉบับแก้ไขเท่านั้น</p>`+
 (!records.length?'<div class="v632-wait">ยังไม่มียอดเบิกที่ Admin บันทึกและเปิดให้ยืนยัน สำหรับเดือนนี้</div>':records.map(row=>`<section class="v632-review" data-v632-batch="${esc(row.batch_id)}" data-v632-pdf="${esc(row.pdf_money??'')}"><div class="v632-values"><div><small>ยอดจากไฟล์ Export (Snapshot)</small><strong>${fmtMoney(row.snapshot_money)} ฿</strong></div><div><small>ยอดที่ Admin บันทึกตามเอกสารเดิม</small><strong>${row.pdf_money==null?'ยังไม่บันทึก':fmtMoney(row.pdf_money)+' ฿'}</strong></div></div><p class="v632-status">${row.confirmation_status==='confirmed'?'ยืนยันยอดแล้ว':row.confirmation_status==='disputed'?'แจ้งยอดไม่ตรง — รอ Admin ตรวจสอบ':row.confirmation_status==='reconfirm'?'ยอดถูกแก้ไขแล้ว — โปรดยืนยันใหม่':'รอตรวจสอบและยืนยันยอด'}</p><label>ยอดที่ฉันตรวจนับ (บาท)<input data-v632-amount type="number" min="0" step="0.01" inputmode="decimal" value="${esc(row.confirmation_status==='reconfirm'?(row.pdf_money??''):(row.staff_counted_money??row.pdf_money??''))}"></label><label>หมายเหตุหากยอดไม่ตรง<input data-v632-note placeholder="บอกวันที่ OT หรือเหตุผลที่ไม่ตรง" value="${esc(row.confirmation_note||'')}"></label><div class="v632-actions"><button type="button" data-v632-submit="confirmed" ${row.pdf_money==null?'disabled':''}>✓ ยืนยันยอดถูกต้อง</button><button type="button" data-v632-submit="disputed" ${row.pdf_money==null?'disabled':''}>ยอดไม่ตรง / ให้ Admin ตรวจสอบ</button></div></section>`).join(''));
}
async function renderSummary(panel,month,force){let card=panel.querySelector('.v632-summary');if(!card){card=document.createElement('section');card.className='card v632-summary';panel.prepend(card)}if(card.parentElement!==panel)panel.prepend(card);visiblePanel(panel,'staff-summary');if(!card.dataset.v636Ready){card.innerHTML='<h3>ยอด OT ที่หน่วยงานส่งเบิกให้ฉัน</h3><p class="v632-hint">กำลังตรวจยอดที่ Admin บันทึกสำหรับเดือนนี้…</p>';card.dataset.v636Ready='1';}
 const db=DB();if(!db?.rpc){card.innerHTML=reviewMarkup([],'ระบบยังไม่พร้อมเชื่อมต่อ Supabase');return}
 const token=++seq;
 // Published revision wins; draft preview is read-only and cannot be confirmed.
 const [base,latest,previewResult]=await Promise.allSettled([
   db.rpc('get_my_hr_pdf_reviews_v630',{p_month:month}),
   db.rpc('my_hr_revision_v637',{p_month:month}),
   db.rpc('my_hr_draft_preview_v642',{p_month:month})
 ]);
 if(token!==seq||!card.isConnected||screen()!=='staff-summary'||nowMonth()!==month)return;
 const baseResult=base.status==='fulfilled'?base.value:null;
 const latestResult=latest.status==='fulfilled'?latest.value:null;
 let baseError=base.status==='rejected'?base.reason?.message:baseResult?.error?.message;
 const revisionError=latest.status==='rejected'?latest.reason?.message:latestResult?.error?.message;
 const revision=revisionError?null:latestResult?.data;
 const previewReply=previewResult.status==='fulfilled'?previewResult.value:null;
 const previewError=previewResult.status==='rejected'?previewResult.reason?.message:previewReply?.error?.message;
 const preview=previewError?null:previewReply?.data;
 // V668: A revision may be available even if the older PDF-review RPC has no Snapshot.
 // Query the authoritative locked export snapshot only in that missing case.
 // Never substitute today's recalculation or an Admin-entered amount for Snapshot.
 let reviewRows=Array.isArray(baseResult?.data)?baseResult.data:[];
 const hasLocked=reviewRows.some(row=>row?.snapshot_money!==null&&row?.snapshot_money!==undefined&&row?.snapshot_money!==''&&Number.isFinite(Number(row.snapshot_money)));
 if((revision?.id||preview?.is_draft)&&!hasLocked){
   try{
     const fallback=await db.rpc('get_my_ot_export_snapshot_v533',{p_month:month});
     const s=Array.isArray(fallback?.data)?fallback.data[0]:null;
     if(!fallback?.error&&s&&s.money!==null&&s.money!==undefined&&s.money!==''&&Number.isFinite(Number(s.money))){
       reviewRows=[{...reviewRows[0],snapshot_money:Number(s.money)}];
       baseError=null;
     }
   }catch(err){console.warn('[v668] locked HR snapshot fallback unavailable',err?.message||err)}
 }
 if(token!==seq||!card.isConnected||screen()!=='staff-summary'||nowMonth()!==month)return;
 // Never silently confirm a legacy value if revision/preview state cannot be checked.
 card.innerHTML=reviewMarkup(reviewRows,baseError,revision,revisionError,preview,previewError);
 visiblePanel(panel,'staff-summary');
}
function normdate(x){return String(x||'').slice(0,10)}
function getAssignments(m){try{return getAssignmentsForMonth(m)||[]}catch(_){return (S().rosterAssignments||[]).filter(x=>normdate(x.duty_date).startsWith(m))}}
function staffMetrics(m){const person=sid();if(!person)return null;const assignments=getAssignments(m).filter(x=>String(x.staff_id||'')===person);
 // One assigned duty record equals one duty occurrence, not hours/8; exclude CH4 blood processing here.
 const approved=(S().otRequests||[]).filter(x=>String(x.staff_id||'')===person&&normdate(x.work_date).startsWith(m)&&['approved','อนุมัติ','อนุมัติแล้ว'].includes(String(x.status||'')));
 const description=x=>[x.reason,x.note,x.duty_code,x.ot_type,x.details].join(' ');
 const shifts=new Set(approved.filter(x=>/อยู่เวร|ชบด|ช3a|ช3b|เวรช|เวร ช|เวรหลัก/i.test(description(x))&&!/ปั่นเลือด|ประชุม|กิจกรรม/i.test(description(x))).map(x=>`${normdate(x.work_date)}|${x.start_time||''}|${x.end_time||''}|${x.duty_code||''}`));
 const spin=new Set(approved.filter(x=>/ปั่นเลือด|ช4|ch4/i.test(description(x))).map(x=>normdate(x.work_date)).filter(Boolean));
 let baseline=null,current=null;try{const tool=window.cnmiV340BaselineColumns?._test;const list=(S().staff||[]);const groups=tool?.correctedData?.(list,getAssignments(m),m)?.groups||[];const row=groups.flatMap(g=>g.rows||[]).find(x=>String(x.person?.id||'')===person);if(row){baseline=Number(row.fixed?.baselineUnits);current=Number(row.current?.units)}}catch(_){/* do not invent when historic balance is not ready */}
 return {duty:shifts.size,spin:spin.size,baseline:Number.isFinite(baseline)?baseline:null,current:Number.isFinite(current)?current:null};}
function statsHtml(m){const x=staffMetrics(m);if(!x)return '<p>ยังไม่พบรหัสเจ้าหน้าที่ที่เข้าสู่ระบบ</p>';const cell=(label,val,unit)=>`<div><small>${label}</small><strong>${val==null?'กำลังโหลด':esc(val)} <em>${unit}</em></strong></div>`;return `<h3>ภาพรวมการอยู่เวรของฉัน</h3><div class="v632-values v632-metrics">${cell('เวรตั้งต้น (หน่วยเวร)',x.baseline,'หน่วย')}${cell('หน่วยเวรปัจจุบัน',x.current,'หน่วย')}${cell('อยู่เวรจริง',x.duty,'ครั้ง')}${cell('ปั่นเลือดจริง',x.spin,'วัน')}</div><p class="v632-hint">อยู่เวรนับรายการ OT ที่อนุมัติแยกตามวันและช่วงเวลา (16 หรือ 24 ชั่วโมง = 1 ครั้งเท่ากัน) • ปั่นเลือดนับวันจากรายการ OT ที่อนุมัติ ไม่ซ้ำวัน • หน่วยเวรใช้ตัวคำนวณสมดุลเดิม</p>`}
function renderDetails(panel,m){visiblePanel(panel,'staff-details');let section=panel.querySelector('.v632-stats');if(!section){section=document.createElement('section');section.className='card v632-stats';panel.prepend(section)}section.innerHTML=statsHtml(m);window.cnmiV643Detail?.refresh?.(panel,m)}
async function tick(force=false){const kind=screen(),panel=host();if(!kind){
 // V668: restore other OT screens when returning from Staff summary.
 if(panel){delete panel.dataset.v632Screen;Array.from(panel.children).forEach(child=>child.classList.remove('v632-suppressed'));panel.querySelector('.v632-summary')?.setAttribute('hidden','');}
 return;
 }if(!panel)return;const m=nowMonth(),signature=kind+'|'+m;if(busy||(!force&&signature===key&&Date.now()-stamp<14000))return;key=signature;stamp=Date.now();busy=true;try{if(kind==='staff-summary')await renderSummary(panel,m,force);else renderDetails(panel,m)}catch(e){console.warn('[v632]',e)}finally{busy=false}}
document.addEventListener('click',async e=>{const btn=e.target.closest('[data-v641-submit]');if(!btn)return;
 const box=btn.closest('[data-v641-revision]');if(!box)return;
 const raw=box.querySelector('[data-v632-amount]').value.trim(),amount=Number(raw),status=btn.dataset.v641Submit,expected=Number(box.dataset.v641Final),comment=box.querySelector('[data-v632-note]').value.trim();
 if(!raw||!Number.isFinite(amount)||amount<0)return notify('กรุณาระบุยอดที่ตรวจนับ');
 if(status==='confirmed'&&Math.abs(amount-expected)>.009)return notify('ยอดที่ตรวจไม่ตรงกับยอดรวมล่าสุด กรุณาเลือกยอดไม่ตรง');
 if(status==='disputed'&&comment.length<5)return notify('กรุณาระบุเหตุผลอย่างน้อย 5 ตัวอักษร');
 btn.disabled=true;
 try{const db=DB();if(!db?.rpc)throw new Error('ยังเชื่อมต่อ Supabase ไม่สำเร็จ');const {error}=await db.rpc('confirm_my_hr_revision_v637',{p_revision:box.dataset.v641Revision,p_amount:amount,p_status:status,p_note:comment});if(error)throw error;
 notify(status==='confirmed'?'ยืนยันยอดรวมฉบับล่าสุดสำเร็จ':'ส่งเรื่องยอดไม่ตรงให้ Admin ตรวจสอบแล้ว');key='';await tick(true);
 }catch(err){notify('บันทึกไม่สำเร็จ: '+(err.message||err))}finally{btn.disabled=false}
},true);
document.addEventListener('click',async e=>{const btn=e.target.closest('[data-v632-submit]');if(!btn)return;const box=btn.closest('[data-v632-batch]');if(!box)return;const raw=box.querySelector('[data-v632-amount]').value.trim(),amount=Number(raw),status=btn.dataset.v632Submit,pdf=Number(box.dataset.v632Pdf);if(!raw||!Number.isFinite(amount)||amount<0)return notify('กรุณาระบุจำนวนเงินที่ตรวจนับก่อนกดยืนยัน');if(status==='confirmed'&&Math.abs(amount-pdf)>.009)return notify('จำนวนเงินที่ตรวจไม่ตรง ยอดที่ Admin บันทึก กรุณาใช้ปุ่มยอดไม่ตรง');btn.disabled=true;try{const db=DB();if(!db?.rpc)throw new Error('ยังเชื่อมต่อ Supabase ไม่สำเร็จ');const {error}=await db.rpc('confirm_my_hr_pdf_v630',{p_batch:box.dataset.v632Batch,p_counted_money:amount,p_status:status,p_note:box.querySelector('[data-v632-note]').value});if(error)throw error;notify('บันทึกผลตรวจสอบแล้ว');key='';await tick(true)}catch(err){notify('ไม่สำเร็จ: '+err.message)}finally{btn.disabled=false}});
/* v635: stop polling *//* v636: no forced refresh after every button click (would overwrite user inputs). */window.addEventListener('hashchange',()=>{key='';setTimeout(()=>tick(true),100)});
/* v636: scheduler handles startup and route changes; no polling interval. */document.addEventListener('change',e=>{if(e.target.matches?.('[type=month],#otMoneyMonthV241,#otSourceMonthV241')){key='';setTimeout(()=>tick(true),100)}});
window.cnmiV632Summary={refresh:()=>{key='';return tick(true)},mount:()=>tick(false)};
})();
} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v632-staff-summary-real-duty-counts.js failed",__cnmiPatchError); }
/* ===== END patch-v632-staff-summary-real-duty-counts.js ===== */

/* ===== BEGIN patch-v634-ot-reconcile.js ===== */
try {

/* v634: independent, read-only explanation card; does not alter archived snapshots. */
(()=>{if(window.__CNMI_V634__)return;window.__CNMI_V634__=true;
const current=()=>{const s=window.state||{};return s.page==='ot' && s.otMenuV369==='staff-details'};
const fmt=n=>Number(n).toLocaleString('th-TH',{maximumFractionDigits:2});
function update(){if(!current())return;const host=document.querySelector('.v369-ot-content');if(!host)return;
const text=host.innerText||'';const a=text.match(/รอบนี้เคย Export แล้ว\s*([\d,.]+)\s*ชม\.\s*[•·]\s*([\d,.]+)\s*บ/);
const b=text.match(/คำนวณเป็นเงินจากยอดเบิก\s*([\d,.]+)\s*บ/);
const snap=a?Number(a[2].replace(/,/g,'')):NaN,base=b?Number(b[1].replace(/,/g,'')):NaN;
let c=host.querySelector('#v634Breakdown');if(!c){c=document.createElement('section');c.id='v634Breakdown';c.className='card v634-breakdown';host.prepend(c)}
if(!Number.isFinite(snap)||!Number.isFinite(base)){c.hidden=true;return}c.hidden=false;
const delta=Math.round((snap-base)*100)/100;
const html='<h3>ยอดที่ Export ไปแล้ว — แยกที่มา</h3><div class="v634-rows"><div><span>ยอด OT คำนวณเดือนนี้</span><b>'+fmt(base)+' บาท</b></div><div><span>ส่วนต่างจากยอด Export (ต้องตรวจรายการตกเบิก/ปรับยอด)</span><b>'+((delta>=0)?'+':'')+fmt(delta)+' บาท</b></div><div><strong>ยอด Snapshot ที่ Export แล้ว</strong><strong>'+fmt(snap)+' บาท</strong></div></div><p>ส่วนต่างเป็นเพียงผลต่างระหว่างยอดเดือนนี้กับ Snapshot ไม่ถือเป็นหลักฐานว่าเป็น OT ตกเบิกทั้งหมด กรุณาตรวจตารางประวัติปรับย้อนหลังด้านล่าง</p>';if(c.innerHTML!==html)c.innerHTML=html;
}
window.addEventListener('hashchange',()=>setTimeout(update,700));/* v635: stop polling */setTimeout(update,1300);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v634-ot-reconcile.js failed",__cnmiPatchError); }
/* ===== END patch-v634-ot-reconcile.js ===== */

/* ===== BEGIN patch-v636-fast-ot-confirm-navigation.js ===== */
try {
/* v636: event-driven mounting of staff summary, OT adjustment history, and Admin PDF entry. */
(()=>{'use strict';if(window.__CNMI_V636__)return;window.__CNMI_V636__=true;
let timeout=0,lastHost=null,lastView='';
function S(){try{return window.state||(typeof state!=='undefined'?state:{})}catch(_){return {}}}
function route(){return String(S().page||'')==='ot'?String(S().otMenuV369||''):''}
function trigger(){clearTimeout(timeout);timeout=setTimeout(()=>{
 const view=route(),host=document.querySelector('.v369-ot-content');if(!host)return;
 const sig=view+'|'+(new URLSearchParams((location.hash.split('?')[1]||'')).get('month')||S().otMenuMonthV369||'');
 if(host!==lastHost||sig!==lastView){lastHost=host;lastView=sig;
  if(view==='staff-summary'||view==='staff-details')window.cnmiV632Summary?.refresh?.();
  if(view==='staff-details'){window.cnmiV529AdjustmentVisibility?.refresh?.();window.cnmiV630History?.render?.()}
  if(view==='export'){window.cnmiV633PdfMenu?.refresh?.();window.cnmiV631AdminCorrections?.refresh?.()}
  window.cnmiV637?.refresh?.();
 }else{
  if(view==='staff-summary'&&!host.querySelector('.v632-summary'))window.cnmiV632Summary?.mount?.();
  if(view==='staff-details'&&!host.querySelector('#v630StaffPdfHistory'))window.cnmiV630History?.render?.();
 }
 },70)}
// Only one observer on the page root, no subtree observer: core replaces route section on navigation.
function init(){trigger();const content=document.getElementById('pageContent');if(content){window.cnmiPerf.observe("patch-v636-fast-ot-confirm-navigation.js",changes=>{
 if(changes.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&((n.matches?.('.v369-ot-content,.v369-ot-page')||n.querySelector?.('.v369-ot-content'))))))trigger();
 }).observe(content,{childList:true,subtree:true})}}
window.addEventListener('hashchange',()=>{lastView='';trigger()});
document.addEventListener('click',e=>{if(e.target.closest?.('[data-v369-ot-menu],.v633-sidebar-link')){lastView='';trigger()}},true);
document.addEventListener('change',e=>{if(e.target.matches?.('input[type=month],#v633Month')){lastView='';trigger()}},true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.cnmiV636={trigger};
})();
} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v636-fast-ot-confirm-navigation.js failed",__cnmiPatchError); }
/* ===== END patch-v636-fast-ot-confirm-navigation.js ===== */

/* ===== BEGIN patch-v637-hr-revision-workflow.js ===== */
try {
/* V637: independently versioned HR draft/revision, staff disputes and replacement Excel. */
(()=>{'use strict';if(window.__CNMI_V637__)return;window.__CNMI_V637__=true;
const state=()=>{try{return window.cnmiV639CoreState?.()||window.state||{}}catch(_){return window.state||{}}};
const db=()=>{try{return (typeof sb!=='undefined'&&sb?.rpc?sb:null)||window.sb||null}catch(_){return window.sb||null}};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=x=>Number(x||0).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});
const month=()=>new URLSearchParams(location.hash.split('?')[1]||'').get('month')||state().otMenuMonthV369||new Date().toISOString().slice(0,7);
const active=()=>{const h=location.hash||'';const q=new URLSearchParams(h.split('?')[1]||'');return h.startsWith('#/ot?')&&q.get('section')==='hr-claims';};
const isAdmin=()=>{try{const nav=document.getElementById('mainNav');return state().page==='ot'&&!!(window.isAdmin?.()||nav?.textContent?.includes('เมนู Admin'));}catch(_){return false}};
const note=t=>{try{window.showToast(t)}catch(_){alert(t)}};
let workspace=null,loaded='',busy=false,staffLoaded='',staffBusy=false;
const rpc=async(name,args)=>{const client=db();if(!client?.rpc)throw Error('ไม่มีการเชื่อมต่อ Supabase');const {data,error}=await client.rpc(name,args);if(error)throw error;return data};
const getHost=()=>document.querySelector('.v369-ot-content');
const fmtInput=(v)=>Number(v||0).toFixed(2);
const baseRows=w=>(w?.snapshot||[]).map(r=>({staff_id:String(r.staff_id),code:String(r.employee_code||''),name:String(r.name||r.employee_code||''),amount:Number(r.money||0)}));
const makeDraft=w=>w?.draft?{staff_rows:w.draft.staff_rows||[],special_rows:w.draft.special_rows||[]}:w?.revisions?.length?{staff_rows:w.revisions[0].staff_rows||[],special_rows:w.revisions[0].special_rows||[]}:{staff_rows:baseRows(w).map(r=>({staff_id:r.staff_id,amount:r.amount})),special_rows:[]};
let draft=null;
function nav(){} // v638 owns a single sidebar navigation item
function go(on){const s=state();s.hrClaimsModeV640=!!on;location.hash='#/ot?section='+(on?'hr-claims':'hr-export')+'&month='+encodeURIComponent(month())}
function adminSkeleton(){const host=getHost();if(!host)return null;host.classList.toggle('v637-admin-active',!!active());let panel=host.querySelector('#v637Admin');if(!panel){panel=document.createElement('section');panel.id='v637Admin';panel.className='card v637-panel';host.prepend(panel)}panel.hidden=!active();return panel}
function statusText(r){return r?.status==='confirmed'?'ยืนยันแล้ว':r?.status==='disputed'?'ทักท้วง':'รอยืนยันฉบับล่าสุด'}
function renderAdmin(){const p=adminSkeleton();if(!p||!active()||!workspace)return;const w=workspace,rows=baseRows(w),latest=w.revisions?.[0];if(w.no_batch){p.innerHTML='<h3>จัดการยอดเบิก HR / เบิกพิเศษ</h3><p>ไม่พบ Snapshot ที่ Export แล้วในเดือนนี้</p>';return}
const src=rows.map(r=>{const d=draft.staff_rows.find(x=>x.staff_id===r.staff_id)||{};const sp=draft.special_rows.filter(x=>x.staff_id===r.staff_id).reduce((n,x)=>n+Number(x.amount||0),0);const base=Number(d.amount||0)-sp;return `<tr data-v637-staff="${esc(r.staff_id)}"><td><b>${esc(r.name)}</b><small>${esc(r.code)}</small></td><td>${money(r.amount)}</td><td><input type="number" min="0" step="0.01" data-v637-base value="${fmtInput(base)}" aria-label="ยอดเบิกหลัก"></td><td>${money(sp)}</td><td><b data-v637-total>${money(d.amount)}</b></td><td data-v668-diff>${money(Number(d.amount||0)-r.amount)}</td></tr>`}).join('');
const sp=draft.special_rows.map((x,i)=>`<div class="v637-special" data-v637-special="${i}"><select data-v637-person>${rows.map(r=>`<option value="${esc(r.staff_id)}" ${r.staff_id===x.staff_id?'selected':''}>${esc(r.name)}</option>`).join('')}</select><input data-v637-title placeholder="ชื่อรายการ" value="${esc(x.title)}"><input data-v637-amount type="number" step="0.01" min="0" value="${fmtInput(x.amount)}"><input data-v637-reason placeholder="เหตุผล/หลักฐาน" value="${esc(x.reason)}"><button type="button" data-v637-delete>ลบ</button></div>`).join('');
const disputes=(w.disputes||[]).map(x=>`<tr><td>${esc(x.name||x.staff_id)}</td><td>${x.revision_no}</td><td>${money(x.counted_money)}</td><td>${esc(x.note||'')}</td></tr>`).join('');
const hist=(w.revisions||[]).map(r=>`<tr><td>ฉบับ ${r.revision_no}</td><td>${new Date(r.created_at).toLocaleString('th-TH')}</td><td>${esc(r.reason)}</td><td><button data-v637-download="${esc(r.id)}">ดาวน์โหลดสรุปฉบับนี้</button></td></tr>`).join('');
const workStatus=latest?`เปิดให้ Staff ยืนยันแล้ว: ฉบับ ${latest.revision_no} (หากมีแก้ไขใหม่ต้องประกาศใหม่)`:(w.draft?'บันทึกร่างแล้ว — Staff จะเห็นยอดร่าง แต่ยืนยันไม่ได้จนกว่า Admin เปิดยอด':'ยังไม่บันทึกร่าง / ยังไม่เปิดให้ Staff ยืนยัน');
const actions=`<div class="v642-publish-box" id="v642PublishActions"><h3>บันทึกและเปิดยอดให้ Staff ยืนยัน</h3><p class="v642-publish-status">${esc(workStatus)}</p><label>เหตุผลในการสร้างฉบับแก้ไข <input id="v637Reason" placeholder="เช่น เบิกพิเศษเพิ่มเติมก่อนส่ง HR" value=""></label><div class="v637-actions"><button data-v637-save type="button">1. บันทึกร่าง</button><button data-v637-publish type="button">2. สร้างฉบับแก้ไขและเปิดให้ Staff ยืนยัน</button></div><p class="muted">ถ้าเพิ่มเบิกพิเศษเพียงอย่างเดียว ให้บันทึกและประกาศยอดก่อน Staff จึงจะกดยืนยันได้ • การประกาศไม่ใช่การส่งไฟล์ HR</p></div>`;
p.innerHTML=`<div class="v637-head"><div><h2>จัดการยอดเบิก HR / เบิกพิเศษ</h2><p>เดือน ${esc(w.month)} • Batch ${esc(w.batch_id)} • ยังไม่ส่ง HR: ออกฉบับใหม่เพื่อใช้แทนฉบับเดิม</p></div><button data-v637-back>กลับ Export HR</button></div>
<div class="v637-note">เทียบ 2 ยอด: <b>Snapshot</b> คือยอดระบบจากไฟล์ Export ที่ล็อกไว้ • <b>ยอดเบิกหลัก</b> คือยอดที่ Admin กรอกเอง • คอลัมน์ผลต่างรวมเบิกพิเศษแล้ว และไม่มีการเปลี่ยน Snapshot เดิม</div>
${actions}
<h3>ยอดของเจ้าหน้าที่</h3><div class="table-wrap"><table class="v637-table"><thead><tr><th>เจ้าหน้าที่</th><th>Snapshot</th><th>ยอดเบิกหลัก (บาท)</th><th>พิเศษ (บาท)</th><th>ยอดรวมที่เสนอ</th><th>ผลต่างจาก Export</th></tr></thead><tbody>${src}</tbody></table></div>
<h3>รายการเบิกพิเศษ</h3><div id="v637Specials">${sp||'<p class="muted">ยังไม่มีรายการเบิกพิเศษ</p>'}</div><button type="button" data-v637-add>+ เพิ่มรายการเบิกพิเศษ</button>
<h3>รายการที่เจ้าหน้าที่แจ้งยอดไม่ตรง</h3>${disputes?`<div class="table-wrap"><table><thead><tr><th>คน</th><th>ฉบับ</th><th>ยอดที่ตรวจได้</th><th>เหตุผล</th></tr></thead><tbody>${disputes}</tbody></table></div>`:'<p class="muted">ยังไม่มีรายการทักท้วง</p>'}
<h3>ประวัติฉบับแก้ไข (ไม่ลบย้อนหลัง)</h3>${hist?`<div class="table-wrap"><table><thead><tr><th>เลขฉบับ</th><th>เวลา</th><th>เหตุผล</th><th>ไฟล์</th></tr></thead><tbody>${hist}</tbody></table></div>`:'<p class="muted">ยังไม่มีฉบับแก้ไข</p>'}
<label class="v637-option">ไฟล์ Excel ต้นฉบับจาก Export HR (ไม่บังคับ; ใช้ตรวจเทียบก่อนนำไปส่ง HR) <input type="file" id="v637OriginalExcel" accept=".xlsx,.xls"></label>
<p class="v637-note">ไฟล์ที่ดาวน์โหลดจากปุ่มด้านบนเป็น <b>รายงานยอด HR ฉบับแก้ไข</b> พร้อมยอดรายคนและเบิกพิเศษ ไม่ใช่การสร้างตารางลงเวลา HR_OT ใหม่ ดังนั้นต้องนำไปตรวจประกอบกับไฟล์ Export ต้นฉบับก่อนส่ง HR</p>`;
}
async function loadAdmin(force=false){if(!active()||!isAdmin()||busy)return;const m=month();if(!force&&loaded===m&&workspace){if(!document.getElementById('v637Admin')?.querySelector('[data-v637-staff]'))renderAdmin();return}busy=true;let p=adminSkeleton();if(p)p.innerHTML='<h3>จัดการยอดเบิก HR / เบิกพิเศษ</h3><p>กำลังโหลดข้อมูลรอบ Export…</p>';try{workspace=await rpc('admin_hr_workspace_v637',{p_month:m});draft=makeDraft(workspace);loaded=m;renderAdmin()}catch(e){if(p)p.innerHTML='<h3>จัดการยอดเบิก HR</h3><p class="v637-error">'+esc(e.message)+'</p><p>ตรวจว่าได้รัน SQL V637 ใน Supabase แล้ว</p>'}finally{busy=false}}
function readDraft(validate=true){if(!workspace||workspace.no_batch)return null;const staff_rows=[...document.querySelectorAll('#v637Admin [data-v637-staff]')].map(row=>({staff_id:row.dataset.v637Staff,amount:Number(row.querySelector('[data-v637-base]').value||0)}));const special_rows=[...document.querySelectorAll('#v637Admin [data-v637-special]')].map(row=>({staff_id:row.querySelector('[data-v637-person]').value,title:row.querySelector('[data-v637-title]').value.trim(),amount:Number(row.querySelector('[data-v637-amount]').value),reason:row.querySelector('[data-v637-reason]').value.trim()}));for(const r of staff_rows){r.amount=Math.round((r.amount+special_rows.filter(s=>s.staff_id===r.staff_id).reduce((n,s)=>n+s.amount,0))*100)/100}for(const r of staff_rows){if(!Number.isFinite(r.amount)||r.amount<0)throw Error('จำนวนเงินไม่ถูกต้อง')}if(validate)for(const s of special_rows){if(s.title.length<3||s.reason.length<5||!Number.isFinite(s.amount)||s.amount<0)throw Error('เบิกพิเศษต้องมีชื่อรายการ เหตุผล และจำนวนเงิน')}return {staff_rows,special_rows}}
async function saveDraft(){const d=readDraft();if(!d)return;await rpc('admin_save_hr_draft_v637',{p_batch:workspace.batch_id,p_staff_rows:d.staff_rows,p_special_rows:d.special_rows});draft=d;const message=document.querySelector('#v637Admin .v642-publish-status');if(message)message.textContent='บันทึกร่างแล้ว • Staff จะเห็นยอดร่าง (ยังไม่สามารถยืนยันได้)';note('บันทึกร่างสำเร็จ — ต้องสร้างฉบับแก้ไขเพื่อเปิดให้ Staff ยืนยัน')}
async function publish(){const reason=document.getElementById('v637Reason')?.value?.trim()||'';if(reason.length<8)throw Error('ระบุเหตุผลออกฉบับแก้ไขอย่างน้อย 8 ตัวอักษร');if(!confirm('สร้างฉบับแก้ไขใหม่ และให้เจ้าหน้าที่ยืนยันยอดฉบับใหม่?\nกรุณาตรวจไฟล์ Excel ก่อนส่ง HR'))return;await saveDraft();const revision=await rpc('admin_publish_hr_revision_v637',{p_batch:workspace.batch_id,p_reason:reason});note('สร้างฉบับ '+revision.revision_no+' สำเร็จ • เจ้าหน้าที่ต้องยืนยันใหม่');await loadAdmin(true);downloadRevision(revision)}
function downloadRevision(r){if(typeof XLSX==='undefined'){note('ไม่พบไลบรารีสร้าง Excel');return}const staff=baseRows(workspace);const special=r.special_rows||[];const all=(r.staff_rows||[]).map(x=>{const a=staff.find(s=>s.staff_id===x.staff_id)||{};return {'รหัสพนักงาน':a.code||'','ชื่อ':a.name||'','ยอด Snapshot (บาท)':Number(a.amount||0),'เบิกพิเศษ (บาท)':special.filter(s=>s.staff_id===x.staff_id).reduce((v,s)=>v+Number(s.amount||0),0),'ยอดแก้ไขสำหรับ HR (บาท)':Number(x.amount||0),'ส่วนต่าง (บาท)':Number(x.amount||0)-Number(a.amount||0)}});const wb=XLSX.utils.book_new();const sheet=(name,items)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(items.length?items:[{'ข้อมูล':'ไม่มีรายการ'}]),name);sheet('Staff_Total',all);sheet('Special_Claims',special.map(s=>({'รหัสพนักงาน':staff.find(x=>x.staff_id===s.staff_id)?.code||'','เจ้าหน้าที่':staff.find(x=>x.staff_id===s.staff_id)?.name||'','รายการ':s.title,'จำนวนเงิน':Number(s.amount),'เหตุผล':s.reason})));sheet('Revision_History',(workspace.revisions||[]).map(x=>({'ฉบับ':x.revision_no,'วันที่':x.created_at,'เหตุผล':x.reason})));sheet('Read_Me',[{'ประเภท':'รายงานยอดเบิก HR ฉบับแก้ไข','Batch':workspace.batch_id,'ฉบับ':r.revision_no,'ไฟล์ Export เดิม':workspace.original_file,'คำเตือน':'ตรวจเทียบไฟล์ Export ต้นฉบับก่อนส่ง HR; ไม่ได้สร้างตารางลงเวลาฉบับใหม่'}]);XLSX.writeFile(wb,`HR_Revision_${workspace.month}_R${r.revision_no}_REPLACE_BEFORE_SEND.xlsx`)}
async function loadStaff(force=false){if(state().page!=='ot'||state().otMenuV369!=='staff-summary'||staffBusy)return;const m=month();if(!force&&staffLoaded===m)return;staffBusy=true;try{const r=await rpc('my_hr_revision_v637',{p_month:m});const host=getHost();if(!host||state().otMenuV369!=='staff-summary')return;let card=host.querySelector('#v637Staff');if(!r){host.classList.remove('v637-has-revision');if(card)card.remove();staffLoaded=m;return}host.classList.add('v637-has-revision');if(!card){card=document.createElement('section');card.id='v637Staff';card.className='card v637-panel';host.prepend(card)}card.innerHTML=`<h3>ยอด OT ที่หน่วยงานส่งเบิกให้ฉัน</h3><p class="muted">ยอดที่ Admin กรอก • ฉบับแก้ไข ${r.revision_no} • เดือน ${esc(r.month)} • ยังไม่ได้หมายความว่าได้รับเงินแล้ว</p><div class="v637-amount"><span>ยอดส่งเบิกฉบับล่าสุด</span><b>${money(r.amount)} บาท</b></div>${(r.specials||[]).length?'<h4>เบิกพิเศษเพิ่มเติม</h4>'+r.specials.map(s=>`<p>${esc(s.title)} +${money(s.amount)} บาท — ${esc(s.reason)}</p>`).join(''):''}<p><b>สถานะ: ${statusText(r)}</b></p>${r.status==='confirmed'?'<p>ยืนยันยอดฉบับนี้แล้ว</p>':`<label>ยอดที่ตรวจได้ (บาท) <input id="v637StaffCount" type="number" min="0" step="0.01" value="${Number(r.counted_money??r.amount)}"></label><label>รายละเอียดที่ยอดไม่ตรง <input id="v637StaffNote" placeholder="วันที่ OT หรือเหตุผลที่ต้องตรวจสอบ" value="${esc(r.note||'')}"></label><div class="v637-actions"><button data-v637-confirm="${esc(r.id)}">ยืนยันยอดถูกต้อง</button><button data-v637-dispute="${esc(r.id)}">ยอดไม่ตรง / แจ้ง Admin</button></div>`}`;staffLoaded=m}catch(e){const h=getHost();if(h){let card=h.querySelector('#v637Staff');if(!card){card=document.createElement('section');card.id='v637Staff';h.prepend(card)}card.textContent='ข้อมูลฉบับแก้ไข: '+e.message}}finally{staffBusy=false}}
async function submitStaff(button,disputed){const p=button.dataset.v637Confirm||button.dataset.v637Dispute;const val=Number(document.getElementById('v637StaffCount')?.value),comment=document.getElementById('v637StaffNote')?.value.trim()||'';if(!Number.isFinite(val)||val<0)throw Error('กรุณากรอกยอดที่ตรวจได้');if(disputed&&comment.length<5)throw Error('กรุณาระบุเหตุผลอย่างน้อย 5 ตัวอักษร');button.disabled=true;try{await rpc('confirm_my_hr_revision_v637',{p_revision:p,p_amount:val,p_status:disputed?'disputed':'confirmed',p_note:comment});note(disputed?'ส่งเรื่องให้ Admin ตรวจสอบแล้ว':'ยืนยันยอดฉบับล่าสุดสำเร็จ');staffLoaded='';await loadStaff(true)}finally{button.disabled=false}}
let next=0;function schedule(){clearTimeout(next);next=setTimeout(()=>{nav();const host=getHost();if(!host)return;if(active()&&isAdmin())loadAdmin();else{host.classList.remove('v637-admin-active');host.querySelector('#v637Admin')?.setAttribute('hidden','')}if(state().otMenuV369==='staff-summary'){host.classList.remove('v637-has-revision');host.querySelector('#v637Staff')?.remove()}else host.classList.remove('v637-has-revision')},140)}
document.addEventListener('click',async e=>{const b=e.target.closest('#v637Sidebar,[data-v637-back],[data-v637-add],[data-v637-delete],[data-v637-save],[data-v637-publish],[data-v637-download],[data-v637-confirm],[data-v637-dispute]');if(!b)return;if(b.id==='v637Sidebar'){e.preventDefault();go(true);schedule();return}if(b.hasAttribute('data-v637-back')){go(false);schedule();return}if(b.hasAttribute('data-v637-add')){const r=baseRows(workspace)[0];if(!r)return;const d=readDraft(false);d.special_rows.push({staff_id:r.staff_id,title:'',amount:0,reason:''});draft=d;renderAdmin();return}if(b.hasAttribute('data-v637-delete')){const idx=Number(b.closest('[data-v637-special]').dataset.v637Special);const d=readDraft(false);d.special_rows.splice(idx,1);draft=d;renderAdmin();return}try{if(b.hasAttribute('data-v637-save')){await saveDraft();return}if(b.hasAttribute('data-v637-publish')){b.disabled=true;await publish();return}if(b.hasAttribute('data-v637-download')){const r=workspace.revisions.find(x=>x.id===b.dataset.v637Download);if(r)downloadRevision(r);return}if(b.hasAttribute('data-v637-confirm')||b.hasAttribute('data-v637-dispute')){await submitStaff(b,b.hasAttribute('data-v637-dispute'));return}}catch(err){note(err.message||String(err))}finally{if(b.hasAttribute('data-v637-publish'))b.disabled=false}},true);
function recalcLive(){try{const d=readDraft(false);document.querySelectorAll('#v637Admin [data-v637-staff]').forEach(row=>{const id=row.dataset.v637Staff;const extra=d.special_rows.filter(x=>x.staff_id===id).reduce((sum,x)=>sum+Number(x.amount||0),0);const cells=row.querySelectorAll('td');if(cells[3])cells[3].textContent=money(extra);row.querySelector('[data-v637-total]').textContent=money(d.staff_rows.find(x=>x.staff_id===id)?.amount);const diff=row.querySelector('[data-v668-diff]');if(diff){const snap=Number(row.cells[1]?.textContent?.replace(/,/g,'')||0);diff.textContent=money(Number(d.staff_rows.find(x=>x.staff_id===id)?.amount||0)-snap)}})}catch(_){}}
document.addEventListener('input',e=>{if(e.target.closest('#v637Admin [data-v637-staff],#v637Admin [data-v637-special]'))recalcLive()});
document.addEventListener('change',e=>{if(e.target.closest('#v637Admin [data-v637-special]'))recalcLive()});
window.addEventListener('hashchange',()=>{loaded='';staffLoaded='';schedule()});document.addEventListener('change',e=>{if(e.target.matches('input[type=month]')){loaded='';staffLoaded='';schedule()}});
document.addEventListener('DOMContentLoaded',schedule,{once:true});if(document.readyState!=='loading')schedule();
window.cnmiV637={refresh:()=>{loaded='';staffLoaded='';schedule()}};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v637-hr-revision-workflow.js failed",__cnmiPatchError); }
/* ===== END patch-v637-hr-revision-workflow.js ===== */

/* ===== BEGIN patch-v638-admin-hr-navigation.js ===== */
try {
/* v638: deterministic Admin OT navigation: Export stays for Export; HR claims opens the versioned v637 workspace. */
(()=>{'use strict';if(window.__CNMI_V638_ADMIN_SPLIT__)return;window.__CNMI_V638_ADMIN_SPLIT__=true;
const S=()=>{try{return window.cnmiV639CoreState?.()||window.state||{}}catch(_){return window.state||{}}};
const params=()=>new URLSearchParams((location.hash.split('?')[1]||''));
const active=()=>params().get('section')==='hr-claims';
const mm=()=>params().get('month')||String(S().otMenuMonthV369||new Date().toISOString().slice(0,7)).slice(0,7);
const admin=()=>{const nav=document.getElementById('mainNav');return S().page==='ot'&&S().otMenuV369==='export'&&!!(window.isAdmin?.()||nav?.textContent?.includes('เมนู Admin'));};
let lastHost=null,sidebarTimer=0,pageTimer=0;
function openClaims(){const month=mm();S().hrClaimsModeV640=true;const target='#/ot?section=hr-claims&month='+encodeURIComponent(month);if(location.hash!==target)location.hash=target;else syncPage();setTimeout(()=>{window.cnmiV637?.refresh?.();syncPage()},130)}
function openExport(){S().hrClaimsModeV640=false;const url='#/ot?section=hr-export&month='+encodeURIComponent(mm());if(location.hash!==url)location.hash=url;else syncPage()}
function syncSidebar(){const nav=document.getElementById('mainNav');if(!nav)return;const exp=nav.querySelector('[data-v523-ot-item="export"]');if(!exp){document.getElementById('v638HrClaims')?.remove();return}
 let item=nav.querySelector('#v638HrClaims');if(!item){item=document.createElement('button');item.type='button';item.id='v638HrClaims';item.className='v523-subitem v638-hr-menu';item.setAttribute('data-v638-open','1');item.innerHTML='<span class="v523-branch-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 3h10l3 3v15H4V3zM8 11h8M8 15h5M8 19h5"/></svg></span><span>จัดการยอดเบิก HR / เบิกพิเศษ</span>';exp.insertAdjacentElement('afterend',item)}
 else if(item.previousElementSibling!==exp)exp.insertAdjacentElement('afterend',item);
 exp.classList.toggle('active',!active());exp.setAttribute('aria-current',active()?'false':'page');
 item.classList.toggle('v638-selected',active());item.setAttribute('aria-current',active()?'page':'false');
}
function syncPage(){const host=document.querySelector('.v369-ot-content');if(!host||!admin())return;const isWorkspace=active();host.classList.toggle('v638-admin-workspace',isWorkspace);host.classList.toggle('v638-admin-export',!isWorkspace);
 let n=host.querySelector(':scope > #v638Entry');if(isWorkspace){n?.remove();if(!host.querySelector('#v637Admin')){let panel=document.createElement('section');panel.id='v637Admin';panel.className='card v637-panel';panel.innerHTML='<h3>จัดการยอดเบิก HR / เบิกพิเศษ</h3><p>กำลังโหลดข้อมูลรอบ Export…</p>';host.prepend(panel);window.cnmiV637?.refresh?.()}return}
 if(!n){n=document.createElement('section');n.className='v638-entry';n.id='v638Entry';n.innerHTML='<div><strong>กรอกยอด HR / เบิกพิเศษ / แก้ไขยอดที่ทักท้วง</strong><small>กรอกยอดที่ Admin ส่งเบิกและสร้างฉบับแก้ไขในเมนูแยก ไม่ต้องเลื่อนในหน้า Export</small></div><button type="button" data-v638-open>เปิดหน้าจัดการยอด</button>';host.prepend(n)}
 host.querySelector('#v533PdfReviewCard')?.setAttribute('hidden','');host.querySelector('#v631AdminPdfCorrection')?.setAttribute('hidden','')}
function schedulePage(){clearTimeout(pageTimer);pageTimer=setTimeout(()=>{syncSidebar();syncPage()},150)}
function watch(){const nav=document.getElementById('mainNav');if(nav){window.cnmiPerf.observe("patch-v638-admin-hr-navigation.js",muts=>{if(muts.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&n.id!=='v638HrClaims'&&!n.closest?.('#v638HrClaims')))){clearTimeout(sidebarTimer);sidebarTimer=setTimeout(syncSidebar,65)}}).observe(nav,{childList:true,subtree:true})}
 const content=document.getElementById('pageContent');if(content){window.cnmiPerf.observe("patch-v638-admin-hr-navigation.js",muts=>{const h=document.querySelector('.v369-ot-content');if(h!==lastHost){lastHost=h;schedulePage()}}).observe(content,{childList:true,subtree:false});}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-v638-open]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();openClaims()},true);
window.addEventListener('hashchange',schedulePage);
document.addEventListener('change',e=>{if(e.target.matches?.('input[type=month]'))schedulePage()},true);
function start(){syncSidebar();syncPage();watch();setTimeout(schedulePage,400)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.cnmiV638={open:openClaims,back:openExport,refresh:schedulePage};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v638-admin-hr-navigation.js failed",__cnmiPatchError); }
/* ===== END patch-v638-admin-hr-navigation.js ===== */

/* ===== BEGIN patch-v643-staff-claim-total.js ===== */
try {
/* V643: Staff claim DETAILS only. Show the authoritative HR total ahead of the live monthly calculation.
   No global polling, no mutation observer. Launched by the existing v632 route-aware renderer. */
(()=>{'use strict';if(window.__CNMI_V643__)return;window.__CNMI_V643__=true;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=x=>Number(x);
const valid=x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(number(x));
const fmt=x=>number(x).toLocaleString('th-TH',{minimumFractionDigits:0,maximumFractionDigits:2});
const baht=x=>fmt(x)+' บาท';
const DB=()=>{try{return (typeof sb!=='undefined'&&sb?.rpc?sb:null)||window.sb||window.supabaseClient||null}catch(_){return window.sb||null}};
const currentMonth=()=>new URLSearchParams(location.hash.split('?')[1]||'').get('month')||'';
const active=()=>new URLSearchParams(location.hash.split('?')[1]||'').get('section')==='claim-detail';
const first=answer=>Array.isArray(answer)?answer[0]:null;
let token=0, lastPanel=null,lastMonth='',lastRequest=0;
const okResult=result=>result.status==='fulfilled'&&!result.value?.error;
function ensure(panel){let el=panel.querySelector('#v643HrTotal');if(!el){el=document.createElement('section');el.className='card v643-hr-total';el.id='v643HrTotal';panel.prepend(el)}else if(panel.firstElementChild!==el){panel.prepend(el)}return el}
function liveCore(panel){
  // Current monthly OT calculation is an independent figure; use it only when it reconciles to the actual ledger.
  const row=panel.querySelector('.v347-claim-equation .money b');
  const n=Number(String(row?.textContent||'').replace(/[^\d.-]/g,''));
  return row&&Number.isFinite(n)?n:null;
}
function draw(card,{base,total,extras,kind,revision,ledger,core,issue}){
 if(!valid(base)||!valid(total)||number(total)<0){card.innerHTML='<h3>ยอด OT ที่หน่วยงานเตรียมส่งเบิกให้ฉัน</h3><p>ยังตรวจยอดต้นฉบับและยอดรวมไม่ได้ กรุณาตรวจที่หน้าสรุปรายเดือน</p>';return}
 const original=number(base),final=number(total),specials=Array.isArray(extras)?extras:[];
 const extra=specials.reduce((s,x)=>s+(valid(x.amount)?number(x.amount):0),0);
 const changedCore=Math.round((final-extra-original)*100)/100;
 const exported=Array.isArray(ledger)?ledger.filter(x=>String(x.apply_month)===(card.dataset.v643Month||'')&&String(x.status).toLowerCase()==='exported'):[];
 const adjustment=Math.round(exported.reduce((s,x)=>s+(valid(x.amount_delta)?number(x.amount_delta):0),0)*100)/100;
 const hasLedger=exported.length>0;
 const reconciled=hasLedger&&core!==null&&Math.abs(core+adjustment-original)<0.02;
 const status=kind==='draft'?'Admin บันทึกร่างแล้ว • รอเปิดให้เจ้าหน้าที่ยืนยัน':kind==='published'?`ฉบับแก้ไข ${esc(revision||'ล่าสุด')} • เปิดให้ตรวจสอบแล้ว`:'ยอด Export ต้นฉบับ • ยังไม่มีฉบับแก้ไข';
 const parts=[];
 if(reconciled){
   parts.push(`<div><span>ยอด OT เดือนนี้</span><b>${baht(core)}</b></div>`);
   parts.push(`<div><span>OT ตกเบิก / ปรับย้อนหลังที่รวมใน Export แล้ว</span><b>${adjustment>=0?'+':''}${baht(adjustment)}</b></div>`);
 }else if(hasLedger){
   parts.push(`<div><span>รายการปรับย้อนหลังที่มีสถานะรวมใน Export</span><b>${adjustment>=0?'+':''}${baht(adjustment)}</b></div>`);
   parts.push(`<p class="v643-disclaimer">ยอดจากรายการรายวันยังไม่ตรงกับยอด Export จึงไม่แยกเป็นยอด OT เดือนนี้โดยประมาณ กรุณาดูรายการด้านล่าง</p>`);
 }
 parts.push(`<div class="v643-original"><span>ยอด Export ต้นฉบับ (ไม่รวมเบิกพิเศษ)</span><b>${baht(original)}</b></div>`);
 if(Math.abs(changedCore)>=.01)parts.push(`<div><span>ปรับยอดเบิกหลักโดย Admin</span><b>${changedCore>=0?'+':''}${baht(changedCore)}</b></div>`);
 if(specials.length||Math.abs(extra)>=.01)parts.push(`<div><span>เบิกพิเศษนอก Export</span><b class="v643-plus">+${baht(extra)}</b></div>`);
 const list=specials.map(x=>`<div class="v643-special-item"><span>${esc(x.title||'เบิกพิเศษ')}<small>${esc(x.reason||'')}</small></span><b>+${valid(x.amount)?baht(x.amount):'ตรวจสอบยอด'}</b></div>`).join('');
 card.innerHTML=`<div class="v643-head">ยอด OT ที่หน่วยงานเตรียมส่งเบิกให้ฉัน</div>
 <p class="v643-period">${esc(card.dataset.v643Month||'')} • ${status}</p>
 <div class="v643-total-box"><small>${kind==='draft'?'ยอดรวมร่าง (ยังยืนยันไม่ได้)':kind==='published'?'ยอดรวมฉบับล่าสุดที่ Admin เปิดให้ตรวจสอบ':'ยอด Export ต้นฉบับ'}</small>
 <strong class="v643-total-number">${baht(final)}</strong></div>
 <div class="v643-parts">${parts.join('')}</div>
 ${list?`<details class="v643-extras"><summary>ดูรายละเอียดเบิกพิเศษ ${specials.length} รายการ</summary>${list}</details>`:''}
 ${issue?`<p class="v643-disclaimer">${esc(issue)}</p>`:''}
 <p class="v643-footer">${kind==='draft'?'รอ Admin เปิดยอดก่อนกดยืนยัน':kind==='published'?'ยืนยันยอดหรือแจ้งยอดไม่ตรงได้ที่เมนู “สรุปรายเดือน”':'ยอดนี้คือยอดที่ Export แล้ว ไม่ได้หมายความว่าส่ง HR หรือได้รับเงินแล้ว'}</p>`;
 // Legacy post-export recalculation (often 0 baht) must not appear to be the HR amount.
 const older=card.parentElement?.querySelector('#v534SimpleClaimCard');if(older)older.classList.add('v643-secondary-claim');
}
async function refresh(panel,month){
 if(!active()||!panel?.isConnected||!month)return;
 const card=ensure(panel);card.dataset.v643Month=month;
 // One load per route entry, no time-based UI polling.
 if(lastPanel===panel&&lastMonth===month&&Date.now()-lastRequest<20000)return;
 lastPanel=panel;lastMonth=month;lastRequest=Date.now();const id=++token;
 card.innerHTML='<div class="v643-head">ยอด OT ที่หน่วยงานเตรียมส่งเบิกให้ฉัน</div><p class="v643-wait">กำลังตรวจยอด Export และรายการเบิกพิเศษ…</p>';
 const client=DB();if(!client?.rpc){card.innerHTML='<h3>ยอด OT ที่เตรียมส่งเบิก HR</h3><p>ยังไม่สามารถเชื่อมต่อฐานข้อมูล กรุณาเปิดหน้าสรุปรายเดือนเพื่อตรวจยอด</p>';return}
 try{
  const [snapshot,pdf,published,draft,history]=await Promise.allSettled([
   client.rpc('get_my_ot_export_snapshot_v533',{p_month:month}),
   client.rpc('get_my_hr_pdf_reviews_v630',{p_month:month}),
   client.rpc('my_hr_revision_v637',{p_month:month}),
   client.rpc('my_hr_draft_preview_v642',{p_month:month}),
   client.rpc('get_my_ot_adjustment_history_v630')
  ]);
  if(id!==token||!card.isConnected||!active()||currentMonth()!==month)return;
  const s=okResult(snapshot)?first(snapshot.value.data):null;
  const p=okResult(pdf)?first(pdf.value.data):null;
  const pub=okResult(published)?published.value.data:null;
  const dr=okResult(draft)?draft.value.data:null;
  const base=valid(s?.money)?number(s.money):valid(p?.snapshot_money)?number(p.snapshot_money):valid(dr?.snapshot_money)?number(dr.snapshot_money):null;
  if(!valid(base)){
    card.innerHTML='<h3>ยอด OT ที่หน่วยงานเตรียมส่งเบิกให้ฉัน</h3><p class="v643-disclaimer">ไม่พบยอด Export ที่ตรวจสอบได้ กรุณาดูยอดในหน้าสรุปรายเดือน</p>';return;
  }
  const kind=pub?.id?'published':dr?.is_draft?'draft':'original';
  const r=kind==='published'?pub:kind==='draft'?dr:null;
  const total=r?(valid(r.amount)?number(r.amount):NaN):number(base);
  if(!valid(total)||total<0){card.innerHTML='<h3>ยอด OT ที่หน่วยงานเตรียมส่งเบิกให้ฉัน</h3><p>ยอดฉบับล่าสุดผิดรูปแบบ กรุณาแจ้ง Admin</p>';return}
  // A failed revision lookup could hide extra claims; do NOT mislabel Export as the final HR amount.
  if(kind==='original'&&(!okResult(published)||!okResult(draft))){card.innerHTML='<h3>ยอด OT ที่หน่วยงานเตรียมส่งเบิกให้ฉัน</h3><p>อ่านสถานะเบิกพิเศษล่าสุดไม่สำเร็จ จึงยังไม่แสดงยอดรวม กรุณาตรวจที่หน้าสรุปรายเดือน</p>';return}
  if(card.parentElement?.firstElementChild!==card)card.parentElement.prepend(card);
  draw(card,{base,total,extras:r?.specials||[],kind,revision:r?.revision_no,
    ledger:okResult(history)?history.value.data:null,core:liveCore(panel),
    issue:!okResult(history)?'ยังไม่สามารถตรวจประวัติการปรับยอดย้อนหลังได้':''});
  document.dispatchEvent(new CustomEvent('cnmi:v665-snapshot-ready'));
 }catch(err){if(card.isConnected)card.innerHTML='<h3>ยอด OT ที่หน่วยงานเตรียมส่งเบิกให้ฉัน</h3><p>เกิดข้อผิดพลาดในการโหลดข้อมูล กรุณาตรวจยอดในหน้าสรุปรายเดือน</p>'}
}
window.cnmiV643Detail={refresh};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v643-staff-claim-total.js failed",__cnmiPatchError); }
/* ===== END patch-v643-staff-claim-total.js ===== */

