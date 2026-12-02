/* ===== BEGIN patch-v607-staff-physician-roster.js ===== */
try {
/* V607: Staff read-only physician roster; reuses V452 model and RLS. */
(()=>{'use strict';
if(window.__CNMI_V607_DOCTOR_ROSTER__)return;window.__CNMI_V607_DOCTOR_ROSTER__=true;
const PAGE='doctorRosterStaff';
const api=()=>window.cnmiPhysicianConsultV452;
const stateSafe=()=>{try{return window.state||(typeof state!=='undefined'?state:{});}catch(_){return window.state||{};}};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=x=>String(x).padStart(2,'0');
const currentMonth=()=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit'}).formatToParts(new Date());const o=Object.fromEntries(parts.map(x=>[x.type,x.value]));return `${o.year}-${o.month}`;};
let month=currentMonth(),mode='all',loading=false;
function doctors(id){if(!id)return 'ยังไม่กำหนด';const p=(stateSafe().staff||[]).find(x=>String(x.id)===String(id));return p?(p.nickname||p.full_name||p.name||p.email||'แพทย์'):'ไม่พบชื่อแพทย์';}
function dateThai(s){const d=new Date(s+'T12:00:00');return d.toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'});}
function dayThai(s){return new Date(s+'T12:00:00').toLocaleDateString('th-TH',{weekday:'short'});}
function dates(key){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(key))return [];const [y,m]=key.split('-').map(Number);return Array.from({length:new Date(y,m,0).getDate()},(_,i)=>`${key}-${pad(i+1)}`);}
function td(id){return id?`<strong>${esc(doctors(id))}</strong>`:'<span class="v607-empty">ยังไม่กำหนด</span>';}
function schedule(){const a=api();if(!a)return '<div class="card">ไม่พบโมดูลตารางแพทย์ กรุณาติดต่อผู้ดูแลระบบ</div>';
 if(a.cache?.unavailable)return '<div class="card">ยังไม่เปิดใช้งานฐานข้อมูลตารางแพทย์ กรุณาติดต่อผู้ดูแลระบบ</div>';
 if(!a.cache?.loaded){if(!loading){loading=true;Promise.resolve(a.ensureLoaded()).finally(()=>{loading=false;if(stateSafe().page===PAGE)paint();});}return '<div class="card">กำลังโหลดตารางเวรแพทย์…</div>';}
 const rows=dates(month).map(d=>({d,m:a.baseForDate(d)}));
 const daytime=mode!=='off'?`<section class="card v607-section"><h3>ในเวลา 08:00–16:00</h3><p class="muted">เฉพาะวันทำการ · ห้อง Donor และห้อง Blood Bank</p><div class="v607-scroll"><table><thead><tr><th>วันที่</th><th>Donor</th><th>Blood Bank</th></tr></thead><tbody>${rows.filter(x=>x.m.weekday).map(x=>`<tr><td>${esc(dateThai(x.d))} <small>${esc(dayThai(x.d))}</small></td><td>${td(x.m.donor)}</td><td>${td(x.m.bb)}</td></tr>`).join('')||'<tr><td colspan="3">ไม่มีวันทำการในเดือนนี้</td></tr>'}</tbody></table></div></section>`:'';
 const off=mode!=='day'?`<section class="card v607-section"><h3>นอกเวลา / วันหยุด</h3><p class="muted">วันทำการ 16:00–08:00 วันถัดไป · วันหยุดดูแลตลอดวัน · Donor & Blood Bank</p><div class="v607-scroll"><table><thead><tr><th>วันที่</th><th>ช่วงเวลา</th><th>แพทย์ผู้รับผิดชอบ</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(dateThai(x.d))} <small>${esc(dayThai(x.d))}</small></td><td>${x.m.weekday?'16:00–08:00':'ตลอดวัน (วันหยุด)'}</td><td>${td(x.m.combined)}</td></tr>`).join('')}</tbody></table></div></section>`:'';
 return daytime+off;
}
function markup(){return `<div class="v607-roster"><div class="card v607-toolbar"><div><h3>ตารางเวรแพทย์ประจำเดือน</h3><p class="muted">Staff ทุกคนดูได้ · ข้อมูลจากตารางแพทย์ Consult · อ่านอย่างเดียว</p></div><div class="v607-filters"><label>เลือกเดือน <input id="v607-month" type="month" value="${esc(month)}"></label><label>แสดง <select id="v607-mode"><option value="all" ${mode==='all'?'selected':''}>ทั้งหมด</option><option value="day" ${mode==='day'?'selected':''}>ในเวลา</option><option value="off" ${mode==='off'?'selected':''}>นอกเวลา</option></select></label><button type="button" class="ghost-btn" id="v607-refresh">รีเฟรช</button></div></div><div id="v607-table">${schedule()}</div></div>`;}
function paint(){if(stateSafe().page!==PAGE)return;const slot=document.getElementById('v607-table');if(slot)slot.innerHTML=schedule();}
function render(){if(stateSafe().page!==PAGE)return false;document.getElementById('pageTitle').textContent='ตารางเวรแพทย์';document.getElementById('pageSubtitle').textContent='ดูเวรแพทย์ในเวลาและนอกเวลา';document.getElementById('pageContent').innerHTML=markup();return true;}
// V610: Standalone staff physician tab is retired; the roster is embedded in the monthly staff roster.
// Keep PAGE render compatibility for bookmarked links, but never create a sidebar item.
try{if(typeof NAV_ITEMS!=='undefined'){
  for(let i=NAV_ITEMS.length-1;i>=0;i--){if(NAV_ITEMS[i]?.id===PAGE)NAV_ITEMS.splice(i,1);}
}}catch(e){console.warn('[V610] menu cleanup',e);}
const original=window.renderPage||(typeof renderPage==='function'?renderPage:null);if(typeof original==='function'){const wrapped=function(){if(render())return;return original.apply(this,arguments);};try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}}
document.addEventListener('change',e=>{if(stateSafe().page!==PAGE)return;if(e.target?.id==='v607-month'){if(/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value)){month=e.target.value;paint();}}if(e.target?.id==='v607-mode'){mode=e.target.value;paint();}});
document.addEventListener('click',e=>{if(e.target?.id!=='v607-refresh'||stateSafe().page!==PAGE)return;e.preventDefault();const a=api();if(!a)return;a.cache.loaded=false;paint();});
window.cnmiDoctorRosterV607={render,paint};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v607-staff-physician-roster.js failed",__cnmiPatchError); }
/* ===== END patch-v607-staff-physician-roster.js ===== */

/* ===== BEGIN patch-v612-doctor-role-month-board.js ===== */
try {
/* V612: functional Admin physician mode and dedicated read-only physician monthly board for all staff */
(()=>{'use strict';if(window.__CNMI_V612__)return;window.__CNMI_V612__=true;
const PAGE='doctorRosterStaff',KEY='cnmi-v612-physician-mode';
const S=()=>window.state||{};
const api=()=>window.cnmiPhysicianConsultV452;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const todayMonth=()=>{const p=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit'}).formatToParts(new Date());const z=Object.fromEntries(p.map(a=>[a.type,a.value]));return z.year+'-'+z.month;};
let month=/^\d{4}-(0[1-9]|1[0-2])$/.test(S().monthKey||'')?S().monthKey:todayMonth(), loading=false;
const actualAdmin=()=>{try{return !!window.isActualAdminV167?.();}catch(_){return false;}};
let doctorMode=false;try{doctorMode=sessionStorage.getItem(KEY)==='1';}catch(_){ }
if(!doctorMode){try{sessionStorage.removeItem(KEY);}catch(_){}}
function dateRows(key){const [y,m]=key.split('-').map(Number);return Array.from({length:new Date(y,m,0).getDate()},(_,i)=>`${key}-${pad(i+1)}`);}
function person(id){const p=(S().staff||[]).find(x=>String(x.id)===String(id||''));return p?(p.nickname||p.full_name||p.name||'แพทย์'):'ยังไม่กำหนด';}
function pill(id,type){return id?`<span class="v612-pill ${type}" title="${esc(person(id))}">${esc(person(id))}</span>`:'<span class="v612-unset">—</span>';}
function dayLabel(d){return new Date(d+'T12:00:00').toLocaleDateString('th-TH',{weekday:'short'});}
function fullDate(d){return new Date(d+'T12:00:00').toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'});}
function board(){const a=api();if(!a)return '<div class="card">ไม่พบระบบตารางแพทย์</div>';
 if(a.cache?.unavailable)return '<div class="card">ไม่พบตารางแพทย์ในฐานข้อมูล กรุณาติดต่อ Admin</div>';
 if(!a.cache?.loaded){if(!loading){loading=true;Promise.resolve(a.ensureLoaded?.()).catch(()=>{}).finally(()=>{loading=false;if(S().page===PAGE)paint();});}return '<div class="card">กำลังโหลดข้อมูลเวรแพทย์…</div>';}
 const data=dateRows(month).map(d=>({d,m:a.baseForDate(d)}));
 const row=(name,desc,field,typ)=>`<tr><th class="v612-rowhead"><b>${name}</b><small>${desc}</small></th>${data.map(x=>`<td class="${x.m.weekday?'':'v612-holiday'}">${field!=='combined'&&!x.m.weekday?'<span class="v612-unset">หยุด</span>':pill(x.m[field],typ)}${field==='combined'?`<small>${x.m.weekday?'16–08':'24 ชม.'}</small>`:''}</td>`).join('')}</tr>`;
 const days=`<tr><th class="v612-rowhead">ห้อง / วันที่</th>${data.map(x=>`<th class="${x.m.weekday?'':'v612-holiday'}">${Number(x.d.slice(-2))}<small>${esc(dayLabel(x.d))}</small></th>`).join('')}</tr>`;
 const detail=data.map(x=>`<tr><td>${esc(fullDate(x.d))}</td><td>${x.m.weekday?pill(x.m.donor,'donor'):'หยุด'}</td><td>${x.m.weekday?pill(x.m.bb,'bb'):'หยุด'}</td><td>${pill(x.m.combined,'call')}</td><td>${x.m.weekday?'16:00–08:00':'24 ชั่วโมง'}</td></tr>`).join('');
 return `<section class="card v612-card"><div class="v612-heading"><div><h3>ตารางเวรแพทย์ประจำเดือน</h3><p class="hint">ในเวลา 08:00–16:00 · นอกเวลา 16:00–08:00 · วันหยุด 24 ชั่วโมง</p></div><span class="v612-readonly">ดูได้ทุก Staff · อ่านอย่างเดียว</span></div><div class="v612-gridscroll"><table class="v612-board"><thead>${days}</thead><tbody>${row('Donor','08:00–16:00','donor','donor')}${row('Blood Bank','08:00–16:00','bb','bb')}${row('นอกเวลา / วันหยุด','Donor & Blood Bank','combined','call')}</tbody></table></div><p class="v612-note">สีฟ้า = Donor · สีเขียว = Blood Bank · สีส้ม = นอกเวลา · ช่องพื้นเหลือง = วันหยุด</p><details class="v612-details"><summary>ดูรายการแบบรายวันทั้งเดือน</summary><div class="v612-detail-scroll"><table><thead><tr><th>วันที่</th><th>Donor ในเวลา</th><th>Blood Bank ในเวลา</th><th>นอกเวลา / วันหยุด</th><th>เวลารับผิดชอบ</th></tr></thead><tbody>${detail}</tbody></table></div></details></section>`;
}
function html(){return `<div class="v612-page"><div class="card v612-toolbar"><label>เลือกเดือน <input type="month" id="v612-month" value="${esc(month)}"></label><button class="ghost-btn" id="v612-refresh" type="button">รีเฟรชข้อมูลแพทย์</button></div><div id="v612-board-slot">${board()}</div></div>`;}
function paint(){const root=document.getElementById('v612-board-slot');if(root&&S().page===PAGE)root.innerHTML=board();}
function render(){if(S().page!==PAGE)return false;const title=document.getElementById('pageTitle'),sub=document.getElementById('pageSubtitle'),root=document.getElementById('pageContent');if(title)title.textContent='ตารางเวร(แพทย์)ประจำเดือน';if(sub)sub.textContent='แพทย์ Consult ในเวลาและนอกเวลา';if(root)root.innerHTML=html();return true;}
const prev=window.renderPage||(typeof renderPage==='function'?renderPage:null);
if(typeof prev==='function'){const fn=function(){if(render())return;return prev.apply(this,arguments);};try{window.renderPage=renderPage=fn;}catch(_){window.renderPage=fn;}}
function refreshDoctorMode(){if(!actualAdmin())doctorMode=false;const menu=document.querySelector('[data-view-as-menu]');if(menu){menu.querySelectorAll('[data-v609-physician-preview]').forEach(x=>x.remove());if(actualAdmin()&&!menu.querySelector('[data-v612-physician]'))menu.insertAdjacentHTML('beforeend',`<button type="button" class="view-as-option" data-v612-physician><b>🩺 โหมดแพทย์</b><small>ใช้หน้าจัดการแพทย์ Consult ด้วยสิทธิ์ Admin จริง</small></button>`);}
 const badge=document.querySelector('.view-as-badge');if(badge)badge.textContent=(doctorMode&&actualAdmin())?'แพทย์ (Admin)':(window.getViewAsModeV167?.()==='admin'?'Admin mode':'Staff mode');
}
const previousNav=window.renderNav||(typeof renderNav==='function'?renderNav:null);if(typeof previousNav==='function'){const fn=function(){const r=previousNav.apply(this,arguments);refreshDoctorMode();return r;};try{window.renderNav=renderNav=fn;}catch(_){window.renderNav=fn;}}
document.addEventListener('click',async e=>{const mode=e.target.closest?.('[data-v612-physician]');if(mode){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(!actualAdmin())return;try{await window.setViewAsModeV167?.('admin');}catch(_){};doctorMode=true;try{sessionStorage.setItem(KEY,'1');}catch(_){};S().page='physicianConsult';refreshDoctorMode();document.querySelector('[data-view-as-menu]')?.classList.add('hidden');window.renderPage?.();return;}
 const other=e.target.closest?.('[data-view-as-mode]');if(other&&doctorMode){doctorMode=false;try{sessionStorage.removeItem(KEY);}catch(_){};}
 const rf=e.target.closest?.('#v612-refresh');if(rf){e.preventDefault();const a=api();if(a){a.cache.loaded=false;paint();}return;}
},true);
document.addEventListener('change',e=>{if(e.target.id==='v612-month'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value)){month=e.target.value;paint();}},true);
refreshDoctorMode();window.cnmiV612={paint};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v612-doctor-role-month-board.js failed",__cnmiPatchError); }
/* ===== END patch-v612-doctor-role-month-board.js ===== */

/* ===== BEGIN patch-v615-physician-roster-calendar-today.js ===== */
try {
/* V615: physician roster calendar + today's duty summary for easier staff/physician reading. */
(()=>{'use strict';
if(window.__CNMI_V615_PHYSICIAN_ROSTER_UI__)return;window.__CNMI_V615_PHYSICIAN_ROSTER_UI__=true;
const PAGE='doctorRosterStaff';
const S=()=>{try{return window.state||(typeof state!=='undefined'?state:{});}catch(_){return window.state||{};}};
const api=()=>window.cnmiPhysicianConsultV452;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const bangkokParts=(d=new Date())=>Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).map(x=>[x.type,x.value]));
const todayKey=()=>{const p=bangkokParts();return `${p.year}-${p.month}-${p.day}`;};
const currentMonth=()=>todayKey().slice(0,7);
let month=(/^\d{4}-(0[1-9]|1[0-2])$/.test(S().monthKey||'')?S().monthKey:currentMonth());
let view='calendar',loading=false;
function staff(id){return (S().staff||[]).find(p=>String(p?.id||'')===String(id||''))||null;}
function nameOf(id){const p=staff(id);return p?(p.nickname||p.full_name||p.name||p.email||'แพทย์'):'ยังไม่กำหนด';}
function dateObj(k){return new Date(k+'T12:00:00');}
function dayShort(k){return dateObj(k).toLocaleDateString('th-TH',{weekday:'short'});}
function dateThai(k){return dateObj(k).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'});}
function monthThai(k){const [y,m]=k.split('-').map(Number);return new Date(y,m-1,1,12).toLocaleDateString('th-TH',{month:'short',year:'numeric'});}
function monthLongThai(k){const [y,m]=k.split('-').map(Number);return new Date(y,m-1,1,12).toLocaleDateString('th-TH',{month:'long',year:'numeric'});}
function dates(k){const [y,m]=k.split('-').map(Number);return Array.from({length:new Date(y,m,0).getDate()},(_,i)=>`${k}-${pad(i+1)}`);}
function shiftMonth(delta){const [y,m]=month.split('-').map(Number);const d=new Date(y,m-1+delta,1,12);month=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;paint();}
function contactBtn(id,kind,extra=''){if(!id)return `<span class="v615-empty">ยังไม่กำหนด</span>`;return `<button type="button" class="v615-doctor v615-${kind}" data-v615-doctor="${esc(id)}" data-v615-site="${esc(kind==='donor'?'Donor':kind==='bb'?'Blood Bank':'Donor & Blood Bank')}" data-v615-time="${esc(extra|| (kind==='call'?'16:00–08:00':'08:00–16:00'))}" title="กดเพื่อดูข้อมูลติดต่อแพทย์">${esc(nameOf(id))}</button>`;}
function ensure(){const a=api();if(!a)return false;if(a.cache?.loaded)return true;if(!loading){loading=true;Promise.resolve(a.ensureLoaded?.()).catch(()=>{}).finally(()=>{loading=false;if(S().page===PAGE)paint();});}return false;}
function todayCard(){const a=api();if(!a?.cache?.loaded)return '';
 const d=todayKey(),m=a.baseForDate(d);if(!m)return '';
 const daytime=m.weekday?`<div class="v615-today-grid"><div class="v615-duty"><small>Donor · 08:00–16:00</small>${contactBtn(m.donor,'donor')}</div><div class="v615-duty"><small>Blood Bank · 08:00–16:00</small>${contactBtn(m.bb,'bb')}</div></div>`:'';
 const callTime=m.weekday?'16:00–08:00':'ตลอดวัน (วันหยุด)';
 return `<section class="card v615-today"><div class="v615-section-head"><div><h3>เวรแพทย์วันนี้</h3><p>${esc(dateThai(d))} · ${esc(dayShort(d))}</p></div><span class="v615-today-badge">วันนี้</span></div>${daytime}<div class="v615-duty v615-duty-call"><small>On-call · ${esc(callTime)}</small>${contactBtn(m.combined,'call',m.weekday?'16:00–08:00':'24 ชม.')}</div><p class="v615-contact-hint">กดชื่อแพทย์เพื่อดูข้อมูลติดต่อ</p></section>`;
}
function calendar(){const a=api();if(!a?.cache?.loaded)return '<section class="card v615-loading">กำลังโหลดตารางเวรแพทย์…</section>';
 const ds=dates(month),first=dateObj(ds[0]).getDay(),cells=[];for(let i=0;i<first;i++)cells.push('<div class="v615-day v615-blank" aria-hidden="true"></div>');
 for(const d of ds){const m=a.baseForDate(d),isToday=d===todayKey();const entries=[];
   if(m.weekday){entries.push(`<div class="v615-entry v615-entry-donor"><b>D</b>${contactBtn(m.donor,'donor')}</div>`);entries.push(`<div class="v615-entry v615-entry-bb"><b>B</b>${contactBtn(m.bb,'bb')}</div>`);}
   entries.push(`<div class="v615-entry v615-entry-call">${contactBtn(m.combined,'call',m.weekday?'16:00–08:00':'24 ชม.')}</div>`);
   cells.push(`<div class="v615-day${isToday?' is-today':''}${m.weekday?'':' is-off'}"><div class="v615-daynum"><span>${Number(d.slice(-2))}</span>${isToday?'<em>วันนี้</em>':''}</div>${entries.join('')}</div>`);
 }
 return `<div class="v615-weekdays"><span>อา</span><span>จ</span><span>อ</span><span>พ</span><span>พฤ</span><span>ศ</span><span>ส</span></div><div class="v615-calendar">${cells.join('')}</div>`;
}
function table(){const a=api();if(!a?.cache?.loaded)return '<section class="card v615-loading">กำลังโหลดตารางเวรแพทย์…</section>';
 const rows=dates(month).map(d=>{const m=a.baseForDate(d);return `<tr${d===todayKey()?' class="is-today"':''}><td><b>${esc(dateThai(d))}</b><small>${esc(dayShort(d))}</small></td><td>${m.weekday?contactBtn(m.donor,'donor'):'<span class="v615-offtext">วันหยุด</span>'}</td><td>${m.weekday?contactBtn(m.bb,'bb'):'<span class="v615-offtext">วันหยุด</span>'}</td><td>${contactBtn(m.combined,'call',m.weekday?'16:00–08:00':'24 ชม.')}<small>${m.weekday?'16:00–08:00':'ตลอดวัน'}</small></td></tr>`;}).join('');
 return `<div class="v615-table-scroll"><table class="v615-table"><thead><tr><th>วันที่</th><th>Donor<br><small>08:00–16:00</small></th><th>Blood Bank<br><small>08:00–16:00</small></th><th>On-call / วันหยุด</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function board(){if(!api())return '<section class="card">ไม่พบโมดูลตารางแพทย์ กรุณาติดต่อผู้ดูแลระบบ</section>';if(api().cache?.unavailable)return '<section class="card">ยังไม่เปิดใช้งานฐานข้อมูลตารางแพทย์ กรุณาติดต่อผู้ดูแลระบบ</section>';if(!ensure())return '<section class="card v615-loading">กำลังโหลดตารางเวรแพทย์…</section>';
 return `<section class="card v615-roster-card"><div class="v615-head"><div><h3>ตารางเวรแพทย์</h3><p>${esc(monthLongThai(month))} · Donor / Blood Bank / On-call</p></div><span class="v615-readonly">อ่านอย่างเดียว</span></div><div class="v615-controls"><div class="v615-tabs" role="tablist"><button type="button" data-v615-view="calendar" class="${view==='calendar'?'active':''}">ปฏิทิน</button><button type="button" data-v615-view="table" class="${view==='table'?'active':''}">ตาราง</button></div><div class="v615-month-nav"><button type="button" class="v615-arrow" data-v615-month="-1" aria-label="เดือนก่อน">‹</button><button type="button" class="v615-month-label" data-v615-pick-month>${esc(monthThai(month))}</button><button type="button" class="v615-arrow" data-v615-month="1" aria-label="เดือนถัดไป">›</button><input type="month" id="v615-month-picker" value="${esc(month)}" aria-label="เลือกเดือน"></div></div><div class="v615-legend"><span><i class="donor"></i>Donor</span><span><i class="bb"></i>Blood Bank</span><span><i class="call"></i>On-call</span></div><div id="v615-view-slot">${view==='calendar'?calendar():table()}</div></section>`;
}
function markup(){return `<div class="v615-page">${todayCard()}<div id="v615-board-slot">${board()}</div></div>`;}
function paint(){if(S().page!==PAGE)return;const slot=document.getElementById('v615-board-slot');if(slot)slot.innerHTML=board();else{const root=document.getElementById('pageContent');if(root)root.innerHTML=markup();}}
function render(){if(S().page!==PAGE)return false;const title=document.getElementById('pageTitle'),sub=document.getElementById('pageSubtitle'),root=document.getElementById('pageContent');if(title)title.textContent='ตารางเวรแพทย์';if(sub)sub.textContent='ดูว่าแต่ละวันต้องติดต่อแพทย์คนไหน';if(root)root.innerHTML=markup();return true;}
const prev=window.renderPage||(typeof renderPage==='function'?renderPage:null);if(typeof prev==='function'){const fn=function(){if(render())return;return prev.apply(this,arguments);};try{window.renderPage=renderPage=fn;}catch(_){window.renderPage=fn;}}
document.addEventListener('click',e=>{if(S().page!==PAGE)return;
 const v=e.target.closest?.('[data-v615-view]');if(v){view=v.getAttribute('data-v615-view')==='table'?'table':'calendar';paint();return;}
 const nav=e.target.closest?.('[data-v615-month]');if(nav){shiftMonth(Number(nav.getAttribute('data-v615-month'))||0);return;}
 const pick=e.target.closest?.('[data-v615-pick-month]');if(pick){document.getElementById('v615-month-picker')?.showPicker?.();document.getElementById('v615-month-picker')?.click?.();return;}
 const doc=e.target.closest?.('[data-v615-doctor]');if(doc){e.preventDefault();e.stopPropagation();const id=doc.getAttribute('data-v615-doctor')||'',site=doc.getAttribute('data-v615-site')||'',time=doc.getAttribute('data-v615-time')||'';try{if(window.cnmiPhysicianPhoneV455?.openDoctor){window.cnmiPhysicianPhoneV455.openDoctor(id,site,time);return;}}catch(_){}const p=staff(id),raw=String(p?.phone||p?.contact_phone||'').trim();if(!raw){try{toast?.('ยังไม่มีเบอร์โทรแพทย์ในข้อมูลผู้ใช้งาน');}catch(_){}return;}const digits=raw.replace(/[^\d+]/g,'');try{showModal?.(`<div style="text-align:center"><h3>${esc(nameOf(id))}</h3><p>${esc(raw)}</p><a class="primary-btn" href="tel:${esc(digits)}">โทรออก</a></div>`,{small:true});}catch(_){location.href=`tel:${digits}`;}return;}
},true);
document.addEventListener('change',e=>{if(S().page!==PAGE||e.target?.id!=='v615-month-picker')return;if(/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value)){month=e.target.value;paint();}},true);
window.cnmiPhysicianRosterV615={render,paint};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v615-physician-roster-calendar-today.js failed",__cnmiPatchError); }
/* ===== END patch-v615-physician-roster-calendar-today.js ===== */

/* ===== BEGIN patch-v622-physician-mode-unified-navigation.js ===== */
try {
/* v622: unified physician navigation, replacing v617-v621 presentation overrides.
   This affects navigation presentation, not Supabase authorization/RLS. */
(()=>{'use strict';
if(window.__CNMI_V622_NAV__)return;window.__CNMI_V622_NAV__=true;
const KEY='cnmi-v612-physician-mode';
const s=()=>window.state||{};
const admin=()=>{try{return !!window.isActualAdminV167?.();}catch(e){return false;}};
const doctor=()=>{const p=s().profile;if(!p)return false;try{if(window.cnmiPersonTypeV516?.isPhysician)return !!window.cnmiPersonTypeV516.isPhysician(p);}catch(e){}return [p.staff_type,p.position,p.role].some(v=>/^(แพทย์|หมอ|physician|doctor)/i.test(String(v||'').trim()));};
const selected=()=>{try{return sessionStorage.getItem(KEY)==='1';}catch(e){return false;}};
const clear=()=>{try{sessionStorage.removeItem(KEY);}catch(e){}};
const physician=()=>admin()?selected():doctor();
const style=document.createElement('style');style.textContent=`
body.v622-physician-mode #mainNav .v622-hide {display:none!important}
body.v622-physician-mode .v622-admin-mode-banner {display:none!important}
`;document.head.append(style);
function apply(){
 const phys=physician(),nav=document.getElementById('mainNav');
 document.body.classList.toggle('v622-physician-mode',phys);
 document.body.classList.remove('v614-physician-mode','v616-physician-mode','v617-physician-mode');
 if(nav){
  // Clear all stale classes from older patches before applying one authoritative rule.
  nav.querySelectorAll('.v614-nav-hidden,.v616-nav-hidden,.v617-nav-hidden,.v619-admin-hidden,.v620-physician-ot-hidden,.v622-hide').forEach(el=>el.classList.remove('v614-nav-hidden','v616-nav-hidden','v617-nav-hidden','v619-admin-hidden','v620-physician-ot-hidden','v622-hide'));
  for(const section of nav.querySelectorAll('.nav-section')){
   const title=section.querySelector('.nav-section-title');
   const trees=[...section.querySelectorAll('.v524-nav-tree')];
   const isAdminSection=trees.some(t=>['physician','hr','positions-admin','users'].includes(t.dataset.v524Tree)) || /เมนู\s*Admin|เมนูผู้ดูแล/i.test(title?.textContent||'') || section.dataset.v622Admin==='1';
   if(isAdminSection)section.dataset.v622Admin='1';
   section.classList.remove('v622-hide');
   if(title){let label=title.querySelector('span');if(label){if(!label.dataset.v622Original)label.dataset.v622Original=label.textContent;window.cnmiPerf.text(label,phys&&isAdminSection?'เมนูแพทย์':label.dataset.v622Original);}}
   if(!phys)continue;
   if(isAdminSection){
    for(const tree of trees)if(tree.dataset.v524Tree!=='physician')tree.classList.add('v622-hide');
    for(const btn of section.querySelectorAll(':scope > .nav-btn[data-page]'))if(btn.dataset.page!=='physicianConsult')btn.classList.add('v622-hide');
    if(!section.querySelector('.v524-nav-tree[data-v524-tree="physician"],.nav-btn[data-page="physicianConsult"]'))section.classList.add('v622-hide');
   }
  }
  if(phys){
   for(const item of nav.querySelectorAll('.nav-btn[data-page],.v524-nav-tree')){
    const id=item.dataset.page||item.dataset.v524Tree||'';
    const txt=item.textContent||'';
    if(id==='ot'||id==='otSignup'||id==='otExtra'||/ลงชื่ออยู่เวร\s*\/\s*ขอ\s*OT\s*เพิ่ม/.test(txt)&&!item.classList.contains('nav-section'))item.classList.add('v622-hide');
   }
  }
 }
 const badge=document.querySelector('.view-as-badge');if(badge){const m=window.getViewAsModeV167?.();window.cnmiPerf.text(badge,phys?'Physician mode':m==='admin'?'Admin mode':'Staff mode');badge.classList.toggle('staff',!phys&&m!=='admin');badge.classList.toggle('admin',!phys&&m==='admin');}
 document.querySelector('[data-v612-physician]')?.classList.toggle('active',phys);
 // Dashboard may be in Admin mode internally, but show the user's selected mode consistently.
 for(const el of document.querySelectorAll('#pageContent .admin-mode-banner,#pageContent .v167-admin-mode-banner'))el.classList.toggle('v622-admin-mode-banner',phys);
}
let queued=false;function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;apply();});}
const origNav=window.renderNav;if(typeof origNav==='function'){const wrapped=function(){const result=origNav.apply(this,arguments);queue();return result;};try{window.renderNav=renderNav=wrapped;}catch(e){window.renderNav=wrapped;}}
const origSet=window.setViewAsModeV167;if(typeof origSet==='function'){
 const wrapped=async function(mode){if(mode==='staff'||mode==='admin')clear();const result=await origSet.apply(this,arguments);window.renderNav?.();queue();return result;};window.setViewAsModeV167=window.setViewAsMode=wrapped;
}
document.addEventListener('click',e=>{
 if(e.target.closest?.('[data-view-as-mode]')){clear();queue();}
 if(e.target.closest?.('[data-v612-physician]')){requestAnimationFrame(()=>{window.renderNav?.();queue();});}
},false);
const nav=document.getElementById('mainNav');if(nav)window.cnmiPerf.observe("patch-v622-physician-mode-unified-navigation.js",ms=>{if(ms.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1)))queue();}).observe(nav,{childList:true,subtree:true});
document.addEventListener('cnmi:force-clear-view-mode',()=>{clear();queue();});
apply();
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v622-physician-mode-unified-navigation.js failed",__cnmiPatchError); }
/* ===== END patch-v622-physician-mode-unified-navigation.js ===== */

/* ===== BEGIN patch-v624-physician-calendar-editor.js ===== */
try {
/* v624 physician calendar-first editing; reuse v452 persisted forms and schedule rules. */
(()=>{'use strict';if(window.__CNMI_V624__)return;window.__CNMI_V624__=true;
const api=()=>window.cnmiPhysicianConsultV452, st=()=>window.state||{}, esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'), now=()=>{const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());return /^\d{4}-\d{2}-\d{2}$/.test(d)?d:new Date().toISOString().slice(0,10)};
let month=/^\d{4}-\d{2}$/.test(new URLSearchParams(location.hash.split('?')[1]||'').get('month')||'')?new URLSearchParams(location.hash.split('?')[1]).get('month'):now().slice(0,7),chosen='',settings=false,loading=false;
const physician=()=>{const p=st().profile||{};try{if(window.cnmiPersonTypeV516?.isPhysician?.(p))return true;}catch(_){}return [p.staff_type,p.position,p.role].some(x=>/^(แพทย์|หมอ|physician|doctor)/i.test(String(x||'')));};
const isPhysMode=()=>document.body.classList.contains('v622-physician-mode')||physician();
const name=id=>{const p=(st().staff||[]).find(x=>String(x.id)===String(id||''));return p?(p.nickname||p.full_name||p.name||p.email||'แพทย์'):'ยังไม่กำหนด';};
const options=(value)=>'<option value="">ใช้ตารางเดิม</option>'+((st().staff||[]).filter(p=>{try{return window.cnmiPersonTypeV516?.isPhysician?.(p)||[p.staff_type,p.position,p.role].some(x=>/^(แพทย์|หมอ|physician|doctor)/i.test(String(x||'')));}catch(_){return false;}}).map(p=>`<option value="${esc(p.id)}" ${String(value||'')===String(p.id)?'selected':''}>${esc(p.full_name||p.nickname||p.name||p.email||'แพทย์')}</option>`).join(''));
const days=()=>{const [y,m]=month.split('-').map(Number);return Array.from({length:new Date(y,m,0).getDate()},(_,i)=>`${month}-${pad(i+1)}`)};
const fmt=d=>new Date(d+'T12:00:00').toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'});
const heading=()=>new Date(month+'-01T12:00:00').toLocaleDateString('th-TH',{month:'long',year:'numeric'});
const pill=(id,k)=>`<span class="v624-pill v624-${k}">${esc(name(id))}</span>`;
function calendar(){const list=days(),offset=new Date(list[0]+'T12:00:00').getDay();return `<div class="v624-week">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x=>`<b>${x}</b>`).join('')}</div><div class="v624-calendar">${'<div class="v624-empty"></div>'.repeat(offset)}${list.map(d=>{const m=api().baseForDate(d);return `<button type="button" class="v624-day ${d===chosen?'selected':''} ${d===now()?'today':''}" data-v624-date="${d}" aria-label="แก้เวรวันที่ ${esc(fmt(d))}"><strong>${Number(d.slice(-2))}</strong>${m.weekday?`<span class="v624-duty donor">D ${esc(name(m.donor))}</span><span class="v624-duty bb">B ${esc(name(m.bb))}</span>`:''}<span class="v624-duty call">${m.weekday?'On-call':'วันหยุด'} ${esc(name(m.combined))}</span></button>`}).join('')}</div>`;}
function table(){return `<div class="v624-table-scroll"><table class="v624-table"><thead><tr><th>วันที่</th><th>Donor</th><th>Blood Bank</th><th>On-call / วันหยุด</th><th></th></tr></thead><tbody>${days().map(d=>{const m=api().baseForDate(d);return `<tr><td>${esc(fmt(d))}</td><td>${m.weekday?pill(m.donor,'donor'):'—'}</td><td>${m.weekday?pill(m.bb,'bb'):'—'}</td><td>${pill(m.combined,'call')}</td><td><button type="button" class="v624-edit" data-v624-date="${d}">แก้ไข</button></td></tr>`}).join('')}</tbody></table></div>`;}
function editor(){if(!chosen)return '';const m=api().baseForDate(chosen);return `<div class="v624-overlay" data-v624-dismiss><section class="v624-dialog" role="dialog" aria-modal="true" aria-label="จัดเวรแพทย์"><div class="v624-dialog-head"><div><h3>จัดเวรวันที่ ${esc(fmt(chosen))}</h3><p>เลือกเฉพาะช่องที่ต้องการเปลี่ยน ช่องที่เว้นว่างจะใช้ตารางเดิม</p></div><button type="button" data-v624-close aria-label="ปิด">×</button></div><form id="v452OverrideForm" class="v624-form"><input type="hidden" name="work_date" value="${chosen}"><label>Donor 08:00–16:00 <small>ปัจจุบัน: ${esc(name(m.donor))}</small><select name="donor_staff_id" ${!m.weekday?'disabled':''}>${options('')}</select></label><label>Blood Bank 08:00–16:00 <small>ปัจจุบัน: ${esc(name(m.bb))}</small><select name="bb_staff_id" ${!m.weekday?'disabled':''}>${options('')}</select></label><label>On-call / วันหยุด <small>ปัจจุบัน: ${esc(name(m.combined))}</small><select name="combined_staff_id">${options('')}</select></label><label>หมายเหตุ (ไม่บังคับ)<input name="note" placeholder="เช่น สลับเวร"></label><input type="hidden" name="version_label" value=""><div class="v624-actions"><button type="button" data-v624-close>ยกเลิก</button><button type="submit" class="primary-btn">บันทึกเวรวันนี้</button></div></form></section></div>`;}
function settingsArea(){if(!settings)return '';const temp=document.createElement('div');temp.innerHTML=api().renderAdminPage();const forms=[...temp.querySelectorAll('#v452DaytimeForm,#v452OncallForm')];return `<div class="v624-settings"><h3>ตั้งตารางหลายวัน / ทั้งเดือน</h3><p>ใช้เมื่อต้องการตั้งแพทย์ประจำเดือน หรือเวร On-call ต่อเนื่องหลายวัน</p><div class="v624-settings-forms">${forms.map(f=>f.outerHTML).join('')}</div></div>`;}
function render(){if(st().page!=='physicianConsult')return false;const root=document.getElementById('pageContent');if(!root)return false;document.getElementById('pageTitle').textContent='จัดตารางเวรแพทย์';const sub=document.getElementById('pageSubtitle');if(sub)sub.textContent='เลือกวันที่บนปฏิทินเพื่อจัดหรือสลับเวร';const a=api();if(!a){root.innerHTML='<div class="card">ไม่พบระบบตารางแพทย์</div>';return true;}if(a.cache?.unavailable){root.innerHTML=a.renderAdminPage();return true;}if(!a.cache?.loaded){root.innerHTML='<div class="card">กำลังโหลดตารางเวรแพทย์…</div>';if(!loading){loading=true;Promise.resolve(a.ensureLoaded()).finally(()=>{loading=false;if(st().page==='physicianConsult')render();});}return true;}
root.innerHTML=`<div class="v624-page"><section class="card v624-panel"><div class="v624-head"><div><h3>ปฏิทินเวรแพทย์</h3><p>กดวันที่เพื่อเลือกแพทย์ Donor, Blood Bank และ On-call</p></div><button type="button" class="v624-config" data-v624-settings>⚙ ตั้งตารางทั้งเดือน</button></div><div class="v624-nav"><button type="button" data-v624-shift="-1">‹</button><strong>${esc(heading())}</strong><button type="button" data-v624-shift="1">›</button><input type="month" value="${month}" id="v624-month" aria-label="เลือกเดือน"></div><div class="v624-legend">D Donor · B Blood Bank · On-call</div>${calendar()}</section>${settingsArea()}<section class="card v624-panel"><div class="v624-head"><h3>ตารางสรุปเวรแพทย์ · ${esc(heading())}</h3></div>${table()}</section>${editor()}</div>`;return true;}
const old=window.renderPage||(typeof renderPage==='function'?renderPage:null);if(old){const wrapped=function(){if(render())return;return old.apply(this,arguments);};try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}}
document.addEventListener('click',e=>{if(st().page!=='physicianConsult')return;const day=e.target.closest('[data-v624-date]');if(day){chosen=day.dataset.v624Date;render();return;}const shift=e.target.closest('[data-v624-shift]');if(shift){const [y,m]=month.split('-').map(Number),d=new Date(y,m-1+Number(shift.dataset.v624Shift),1);month=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;chosen='';render();return;}if(e.target.closest('[data-v624-settings]')){settings=!settings;render();return;}if(e.target.closest('[data-v624-close]')||(e.target.hasAttribute('data-v624-dismiss'))){chosen='';render();}},false);
document.addEventListener('change',e=>{if(e.target?.id==='v624-month'&&/^\d{4}-\d{2}$/.test(e.target.value)){month=e.target.value;chosen='';render();}},false);
// Reinforce role-specific navigation even if a late legacy navigation patch restores OT entries.
function hideOt(){const nav=document.getElementById('mainNav');if(!nav)return;const phys=isPhysMode();nav.querySelectorAll('[data-page],.v524-nav-tree').forEach(el=>{const id=el.dataset.page||el.dataset.v524Tree||'';if(['ot','otSignup','otExtra','otAdmin'].includes(id)||/จัดการ\s*OT\s*เจ้าหน้าที่/i.test(el.textContent||'')&&el.matches('.nav-btn,.v524-nav-tree')){if(phys)el.style.setProperty('display','none','important');else el.style.removeProperty('display');}});}
const oldNav=window.renderNav;if(typeof oldNav==='function'){const wrapped=function(){const result=oldNav.apply(this,arguments);hideOt();return result;};try{window.renderNav=renderNav=wrapped;}catch(_){window.renderNav=wrapped;}}
document.addEventListener('click',()=>setTimeout(hideOt,0),true);hideOt();window.cnmiPhysicianCalendarV624={render};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v624-physician-calendar-editor.js failed",__cnmiPatchError); }
/* ===== END patch-v624-physician-calendar-editor.js ===== */

/* ===== BEGIN patch-v625-physician-staffstyle-roster.js ===== */
try {
/* v625 — Staff-style physician roster manager + same-duty swap workflow + remove today card. */
(()=>{'use strict';
if(window.__CNMI_V625_PHYSICIAN_STAFFSTYLE_ROSTER__)return;window.__CNMI_V625_PHYSICIAN_STAFFSTYLE_ROSTER__=true;
const PAGE='physicianConsult', TABLE='physician_consult_schedules';
const S=()=>{try{return window.state||(typeof state!=='undefined'?state:{});}catch(_){return window.state||{};}};
const api=()=>window.cnmiPhysicianConsultV452;
const client=()=>{try{return window.supabaseClient||(typeof sb!=='undefined'?sb:null);}catch(_){return window.supabaseClient||null;}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const bkkToday=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;};
const q=()=>new URLSearchParams((location.hash.split('?')[1]||''));
let month=/^\d{4}-\d{2}$/.test(q().get('month')||'')?q().get('month'):bkkToday().slice(0,7);
let view=['month','calendar','doctor'].includes(q().get('view'))?q().get('view'):'calendar', chosen='', focusDuty='', loading=false, advanced=false, swapMode=false, swapFirst=null, busy=false;
const holidayLoaded=new Set(),holidayPending=new Set();
const toastSafe=m=>{try{if(typeof toast==='function')return toast(m);}catch(_){}try{if(typeof showToast==='function')return showToast(m);}catch(_){}console.info('[v625]',m);};
const actor=()=>{try{return typeof currentStaffId==='function'?currentStaffId():S()?.profile?.id||null;}catch(_){return S()?.profile?.id||null;}};
function isPhysician(p){if(!p||p.is_active===false||p.active===false)return false;try{if(window.cnmiPersonTypeV516?.isPhysician)return !!window.cnmiPersonTypeV516.isPhysician(p);}catch(_){}return [p.staff_type,p.position,p.role].some(v=>/^(แพทย์|หมอ|physician|doctor)/i.test(String(v||'').trim()));}
const physicians=()=> (S().staff||[]).filter(isPhysician).sort((a,b)=>String(a.nickname||a.full_name||'').localeCompare(String(b.nickname||b.full_name||''),'th'));
const person=id=>(S().staff||[]).find(x=>String(x?.id||'')===String(id||''))||null;
const name=id=>{const p=person(id);return p?(p.nickname||p.full_name||p.name||p.email||'แพทย์'):'ยังไม่กำหนด';};
const fullName=id=>{const p=person(id);return p?(p.full_name||p.nickname||p.name||p.email||'แพทย์'):'ยังไม่กำหนด';};
const days=()=>{const [y,m]=month.split('-').map(Number);return Array.from({length:new Date(y,m,0).getDate()},(_,i)=>`${month}-${pad(i+1)}`);};
const dObj=d=>new Date(d+'T12:00:00');
const dayShort=d=>dObj(d).toLocaleDateString('th-TH',{weekday:'short'});
const dateThai=d=>dObj(d).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'});
const monthThai=()=>{const [y,m]=month.split('-').map(Number);return new Date(y,m-1,1,12).toLocaleDateString('th-TH',{month:'long',year:'numeric'});};
const dutyLabel=t=>t==='donor'?'Donor':t==='bb'?'Blood Bank':'On-call / วันหยุด';
const dutyField=t=>t==='donor'?'donor_staff_id':t==='bb'?'bb_staff_id':'combined_staff_id';
const effective=(model,t)=>t==='donor'?model.donor:t==='bb'?model.bb:model.combined;
function setHashMonth(){try{const p=q();p.set('month',month);p.set('view',view);history.replaceState(null,'',location.hash.split('?')[0]+'?'+p.toString());}catch(_){} }
function doctorOptions(value=''){return `<option value="">ไม่เปลี่ยน</option>${physicians().map(p=>`<option value="${esc(p.id)}" ${String(value||'')===String(p.id)?'selected':''}>${esc(p.full_name||p.nickname||p.name||p.email||'แพทย์')}</option>`).join('')}`;}
function ensure(){const a=api();if(!a)return false;if(a.cache?.loaded)return true;if(!loading){loading=true;Promise.resolve(a.ensureLoaded?.()).catch(()=>{}).finally(()=>{loading=false;if(S().page===PAGE)render();});}return false;}
function loadMonthHolidays(){
 const key=month;
 if(holidayLoaded.has(key)||holidayPending.has(key))return;
 const c=client();if(!c)return;
 holidayPending.add(key);
 const [y,m]=key.split('-').map(Number),end=`${key}-${pad(new Date(y,m,0).getDate())}`;
 Promise.resolve(c.from('public_holidays').select('*').gte('holiday_date',`${key}-01`).lte('holiday_date',end)).then(({data,error})=>{
  if(error)throw error;
  const st=S();if(!Array.isArray(st.holidays))st.holidays=[];
  const existing=st.holidays.filter(row=>!String(row?.holiday_date||row?.date||'').startsWith(key));
  st.holidays=[...existing,...(data||[])];
  holidayLoaded.add(key);
  if(st.page===PAGE&&month===key)render();
 }).catch(err=>{console.warn('[v628] โหลดวันหยุดเดือน',key,err);toastSafe('โหลดวันหยุดจากปฏิทินกลางไม่สำเร็จ กรุณากดรีเฟรช');}).finally(()=>holidayPending.delete(key));
}
function toolbar(){return `<section class="card v625-toolbar"><div class="v625-toolbar-top"><div><h3>ตารางเวรแพทย์</h3><p>จัดเวรแบบตารางเดียว คลิกช่องวันที่เพื่อแก้ไข หรือใช้ “สลับเวร” เพื่อแลกวันกัน</p></div><div class="v625-actions-top"><button type="button" class="v625-swap-toggle ${swapMode?'active':''}" data-v625-swap>${swapMode?'ยกเลิกสลับเวร':'⇄ สลับเวร'}</button><button type="button" data-v625-advanced>⚙ ตั้งค่าแบบช่วง/ทั้งเดือน</button></div></div><div class="v625-controls"><div class="v625-tabs" role="tablist"><button type="button" data-v625-view="calendar" class="${view==='calendar'?'active':''}">ปฏิทิน</button><button type="button" data-v625-view="doctor" class="${view==='doctor'?'active':''}">ดูตามแพทย์</button><button type="button" data-v625-view="month" class="${view==='month'?'active':''}">ตารางทั้งเดือน</button></div><div class="v625-monthnav"><button type="button" data-v625-shift="-1">‹</button><strong>${esc(monthThai())}</strong><button type="button" data-v625-shift="1">›</button><input type="month" id="v625-month" value="${esc(month)}" aria-label="เลือกเดือน"></div></div>${swapMode?`<div class="v625-swap-help">${swapFirst?`เลือกช่องที่ 2 ของ <b>${esc(dutyLabel(swapFirst.duty))}</b> เพื่อสลับกับ ${esc(dateThai(swapFirst.date))}`:'ขั้นที่ 1: คลิกเวรที่ต้องการแลก จากนั้นคลิกอีกวันที่ในแถวเดียวกัน'}</div>`:''}</section>`;}
function leaveOn(id,d){
 if(!id)return null;
 try{if(typeof activeLeaveRecordOn==='function')return activeLeaveRecordOn(id,d);}catch(_){}
 return (S().leaves||[]).find(r=>String(r?.staff_id)===String(id)&&String(r?.start_date||'').slice(0,10)<=d&&String(r?.end_date||'').slice(0,10)>=d&&!/(cancel|delete|inactive|reject|ยกเลิก|ไม่อนุมัติ)/i.test(String(r?.status||'')))||null;
}
function holidayTitle(d){try{if(typeof isHolidayDate==='function'&&isHolidayDate(d)){return typeof holidayName==='function'?String(holidayName(d)||'วันหยุดราชการ'):'วันหยุดราชการ';}}catch(_){}return '';}
function markLeave(id,d){return leaveOn(id,d)?'<small class="v627-leave">ลา · หาแพทย์แทน</small>':'';}
function decoratePhysicianSubmenu(){
 const candidates=[...document.querySelectorAll('a,button')];
 const saved=candidates.find(el=>(el.textContent||'').trim()==='รายการที่บันทึก' && el.closest('aside,[class*="sidebar"],#sidebar,[class*="nav"]'));
 if(!saved)return;
 const container=saved.closest('li')||saved.parentElement;
 if(!container||!container.parentElement)return;
 container.style.setProperty('display','none','important');
 // One navigation element per mode, with actual bookmarkable hash URLs.
 container.parentElement.querySelectorAll('[data-v627-menu-item]').forEach(el=>el.remove());
 const menus=[['calendar','ปฏิทิน'],['doctor','ดูตามแพทย์'],['month','ตารางทั้งเดือน']];
 menus.forEach(([mode,label])=>{
  const holder=document.createElement(container.tagName==='LI'?'li':'div');
  holder.setAttribute('data-v627-menu-item',mode);
  const link=document.createElement('a');link.setAttribute('href',`#/physician-consult?month=${month}&view=${mode}`);link.setAttribute('data-v627-nav',mode);
  link.textContent=label;link.className='v627-menu-link'+(view===mode?' active':'');
  holder.appendChild(link);container.parentElement.insertBefore(holder,container);
 });
}
function cell(d,m,t){if((t==='donor'||t==='bb')&&!m.weekday)return `<td class="v625-off" title="${esc(holidayTitle(d)||'วันหยุดสุดสัปดาห์')}"><span>${holidayTitle(d)?'นักขัตฤกษ์':'หยุด'}</span></td>`;const id=effective(m,t), selected=swapFirst&&swapFirst.date===d&&swapFirst.duty===t;const absent=leaveOn(id,d);return `<td><button type="button" class="v625-duty-cell v625-${t} ${selected?'selected':''} ${absent?'v627-absent':''}" data-v625-cell data-v625-date="${d}" data-v625-duty="${t}" title="${absent?'แพทย์ลาวันนี้ ต้องจัดคนแทน':swapMode?'เลือกเพื่อสลับเวร':'คลิกเพื่อแก้ไข'}"><span>${esc(id?name(id):'ยังไม่กำหนด')}</span>${markLeave(id,d)}${d===bkkToday()?'<em>วันนี้</em>':''}</button></td>`;}

function monthMatrix(){const a=api(),ds=days();const head=ds.map(d=>`<th class="${d===bkkToday()?'today':''}"><b>${Number(d.slice(-2))}</b><small>${esc(dayShort(d))}</small>${holidayTitle(d)?`<small class="v627-holiday" title="${esc(holidayTitle(d))}">หยุด</small>`:''}</th>`).join('');const row=(t,label,time)=>`<tr><th class="v625-rowhead"><b>${label}</b><small>${time}</small></th>${ds.map(d=>cell(d,a.baseForDate(d),t)).join('')}</tr>`;return `<section class="card v625-board"><div class="v625-board-head"><div><h3>${esc(monthThai())}</h3><p>คลิกชื่อแพทย์ในแต่ละช่องเพื่อแก้ไขได้ทันที</p></div><div class="v625-legend"><span class="donor">Donor</span><span class="bb">Blood Bank</span><span class="call">On-call</span></div></div><div class="v625-gridscroll"><table class="v625-matrix"><thead><tr><th class="v625-rowhead">หน้าที่ / วันที่</th>${head}</tr></thead><tbody>${row('donor','Donor','08:00–16:00')}${row('bb','Blood Bank','08:00–16:00')}${row('call','On-call / วันหยุด','16:00–08:00 / 24 ชม.')}</tbody></table></div><p class="v625-note">บนมือถือให้เลื่อนตารางซ้าย–ขวาได้ · การสลับเวรทำได้เฉพาะหน้าที่เดียวกัน เช่น Donor ↔ Donor</p></section>`;}
function calendar(){const a=api(),ds=days(),first=dObj(ds[0]).getDay();return `<section class="card v625-calendar-card"><div class="v625-week">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x=>`<b>${x}</b>`).join('')}</div><div class="v625-calendar">${'<div></div>'.repeat(first)}${ds.map(d=>{const m=a.baseForDate(d);return `<button type="button" class="v625-day ${holidayTitle(d)?'v627-holiday-day':''} ${d===bkkToday()?'today':''}" data-v625-date="${d}"><strong>${Number(d.slice(-2))}</strong>${holidayTitle(d)?`<span class="v627-holiday">${esc(holidayTitle(d))}</span>`:''}${m.weekday?`<span class="donor">D ${esc(name(m.donor))}${markLeave(m.donor,d)}</span><span class="bb">B ${esc(name(m.bb))}${markLeave(m.bb,d)}</span>`:''}<span class="call">${m.weekday?'On-call':'วันหยุด'} ${esc(name(m.combined))}${markLeave(m.combined,d)}</span></button>`;}).join('')}</div></section>`;}
function doctorView(){const a=api(),ds=days(),docs=physicians();const cards=docs.map(p=>{const items=[];for(const d of ds){const m=a.baseForDate(d);if(String(m.donor||'')===String(p.id))items.push({d,t:'Donor',leave:!!leaveOn(p.id,d)});if(String(m.bb||'')===String(p.id))items.push({d,t:'Blood Bank',leave:!!leaveOn(p.id,d)});if(String(m.combined||'')===String(p.id))items.push({d,t:m.weekday?'On-call':'วันหยุด',leave:!!leaveOn(p.id,d)});}return `<article class="v625-doctor-card"><div class="v625-doctor-head"><b>${esc(p.nickname||p.full_name||p.name||'แพทย์')}</b><span>${items.length} เวร</span></div><div class="v625-doctor-list">${items.length?items.map(x=>`<button type="button" data-v625-date="${x.d}"><span>${esc(dateThai(x.d))}</span><b>${esc(x.t)}${x.leave?' · ลา (ต้องหาแทน)':''}</b></button>`).join(''):'<p>ไม่มีเวรในเดือนนี้</p>'}</div></article>`;}).join('');return `<section class="card v625-doctors"><div class="v625-board-head"><div><h3>ดูตามแพทย์ · ${esc(monthThai())}</h3><p>ช่วยเช็กจำนวนวันและหาเวรที่จะแลกได้เร็วขึ้น</p></div></div><div class="v625-doctor-grid">${cards||'<p>ไม่พบรายชื่อแพทย์</p>'}</div></section>`;}
function editor(){if(!chosen)return '';const m=api().baseForDate(chosen);return `<div class="v625-overlay" data-v625-dismiss><section class="v625-dialog" role="dialog" aria-modal="true"><div class="v625-dialog-head"><div><h3>${esc(dateThai(chosen))}</h3><p>แก้เฉพาะช่องที่ต้องการ ส่วนช่องอื่นใช้ตารางเดิม</p></div><button type="button" data-v625-close aria-label="ปิด">×</button></div><form id="v452OverrideForm" class="v625-form"><input type="hidden" name="work_date" value="${esc(chosen)}"><label class="${focusDuty==='donor'?'focus':''}">Donor 08:00–16:00 <small>ปัจจุบัน: ${esc(name(m.donor))}</small><select name="donor_staff_id" ${!m.weekday?'disabled':''}>${doctorOptions()}</select></label><label class="${focusDuty==='bb'?'focus':''}">Blood Bank 08:00–16:00 <small>ปัจจุบัน: ${esc(name(m.bb))}</small><select name="bb_staff_id" ${!m.weekday?'disabled':''}>${doctorOptions()}</select></label><label class="${focusDuty==='call'?'focus':''}">On-call / วันหยุด <small>ปัจจุบัน: ${esc(name(m.combined))}</small><select name="combined_staff_id">${doctorOptions()}</select></label><label>หมายเหตุ <input name="note" placeholder="เช่น สลับเวร / แทนเวร"></label><input type="hidden" name="version_label" value=""><div class="v625-dialog-actions"><button type="button" data-v625-close>ยกเลิก</button><button type="submit" class="primary-btn">บันทึก</button></div></form></section></div>`;}
function advancedArea(){if(!advanced)return '';const holder=document.createElement('div');holder.innerHTML=api().renderAdminPage();const forms=[...holder.querySelectorAll('#v452DaytimeForm,#v452OncallForm')];return `<section class="card v625-advanced"><div class="v625-board-head"><div><h3>ตั้งค่าแบบช่วง / ทั้งเดือน</h3><p>ใช้เฉพาะตอนวางตารางตั้งต้นหลายวัน หลังจากนั้นแก้รายวันจากตารางด้านบนได้เลย</p></div><button type="button" data-v625-advanced>ปิด</button></div><div class="v625-advanced-grid">${forms.map(x=>x.outerHTML).join('')}</div></section>`;}
function removeTodayCard(){document.querySelectorAll('.v615-today').forEach(x=>x.remove());}
function hideLegacyPhysicianForms(){
 // Hide obsolete links only in the physician Consult subtree; keep the saved-records link.
 const names=new Set(['ในเวลา จ.–ศ.','ในเวลา จ.-ศ.','นอกเวลา / วันหยุด','แก้เฉพาะวัน']);
 document.querySelectorAll('a,button').forEach(el=>{
  if(!names.has((el.textContent||'').trim()))return;
  const href=el.getAttribute('href')||'';
  const tree=el.closest('[class*="sidebar"],[class*="nav"],aside,#sidebar');
  if(!tree && !href.includes('physician-consult'))return;
  el.style.setProperty('display','none','important');
 });
}

function render(){if(S().page!==PAGE)return false;const root=document.getElementById('pageContent');if(!root)return false;const title=document.getElementById('pageTitle'),sub=document.getElementById('pageSubtitle');if(title)title.textContent='ตารางเวรแพทย์';if(sub)sub.textContent='จัดเวรและสลับเวรแบบตารางเดียว';const a=api();if(!a){root.innerHTML='<div class="card">ไม่พบระบบตารางแพทย์</div>';return true;}if(a.cache?.unavailable){root.innerHTML=a.renderAdminPage();return true;}if(!ensure()){root.innerHTML='<div class="card">กำลังโหลดตารางเวรแพทย์…</div>';return true;}loadMonthHolidays();if(!q().get('view'))setHashMonth();root.innerHTML=`<div class="v625-page">${toolbar()}${advancedArea()}${view==='calendar'?calendar():view==='doctor'?doctorView():monthMatrix()}${editor()}</div>`;removeTodayCard();hideLegacyPhysicianForms();decoratePhysicianSubmenu();return true;}
async function confirmSafe(msg,title='ยืนยันสลับเวร'){try{if(typeof confirmDialog==='function')return !!(await confirmDialog(msg,title));}catch(_){}return window.confirm(msg);}
async function saveOverrideField(date,duty,newId,note){const a=api(),c=client();if(!a||!c)throw new Error('ยังไม่เชื่อมต่อฐานข้อมูล');const m=a.baseForDate(date),o=m.override||null,field=dutyField(duty);const payload={schedule_type:'daily_override',start_date:date,end_date:date,is_active:true,donor_staff_id:o?.donor_staff_id||null,bb_staff_id:o?.bb_staff_id||null,combined_staff_id:o?.combined_staff_id||null,note:[o?.note,note].filter(Boolean).join(' · ')||null,version_label:o?.version_label||null,updated_by_staff_id:actor()||null};payload[field]=newId||null;let result;if(o?.id)result=await c.from(TABLE).update(payload).eq('id',o.id).select().single();else{payload.created_by_staff_id=actor()||null;result=await c.from(TABLE).insert(payload).select().single();}if(result.error)throw result.error;}
async function doSwap(second){if(busy)return;const first=swapFirst;if(!first||first.duty!==second.duty||first.date===second.date)return;const a=api(),m1=a.baseForDate(first.date),m2=a.baseForDate(second.date),id1=effective(m1,first.duty),id2=effective(m2,second.duty);if(!id1||!id2){toastSafe('สลับไม่ได้ เพราะมีอย่างน้อย 1 วันที่ยังไม่ได้กำหนดแพทย์');swapFirst=null;render();return;}const ok=await confirmSafe(`สลับ ${dutyLabel(first.duty)}\n${dateThai(first.date)}: ${name(id1)}\n↔\n${dateThai(second.date)}: ${name(id2)}`);if(!ok){swapFirst=null;render();return;}busy=true;try{await saveOverrideField(first.date,first.duty,id2,`สลับเวรกับ ${dateThai(second.date)}`);await saveOverrideField(second.date,second.duty,id1,`สลับเวรกับ ${dateThai(first.date)}`);await a.ensureLoaded(true);toastSafe('สลับเวรเรียบร้อยแล้ว');swapFirst=null;render();}catch(err){console.error('[v625] swap',err);toastSafe(`สลับเวรไม่สำเร็จ: ${err?.message||err}`);}finally{busy=false;}}
const previous=window.renderPage||(typeof renderPage==='function'?renderPage:null);if(typeof previous==='function'){const wrapped=function(){if(render())return;return previous.apply(this,arguments);};try{window.renderPage=renderPage=wrapped;}catch(_){window.renderPage=wrapped;}}
document.addEventListener('click',async e=>{removeTodayCard();if(S().page!==PAGE)return;const nav=e.target.closest?.('[data-v627-nav]');if(nav){e.preventDefault();view=nav.dataset.v627Nav;chosen='';focusDuty='';swapFirst=null;setHashMonth();render();return;}const tab=e.target.closest?.('[data-v625-view]');if(tab){view=tab.dataset.v625View;chosen='';focusDuty='';swapFirst=null;setHashMonth();render();return;}const sh=e.target.closest?.('[data-v625-shift]');if(sh){const [y,m]=month.split('-').map(Number),d=new Date(y,m-1+Number(sh.dataset.v625Shift),1,12);month=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;swapFirst=null;chosen='';setHashMonth();render();return;}if(e.target.closest?.('[data-v625-advanced]')){advanced=!advanced;render();return;}if(e.target.closest?.('[data-v625-swap]')){swapMode=!swapMode;swapFirst=null;chosen='';render();return;}const cell=e.target.closest?.('[data-v625-cell]');if(cell){const item={date:cell.dataset.v625Date,duty:cell.dataset.v625Duty};if(swapMode){if(!swapFirst){const m=api().baseForDate(item.date),id=effective(m,item.duty);if(!id){toastSafe('ช่องนี้ยังไม่ได้กำหนดแพทย์ จึงใช้เป็นต้นทางสลับเวรไม่ได้');return;}swapFirst=item;render();}else if(swapFirst.duty!==item.duty){toastSafe('เลือกอีกวันที่ในหน้าที่เดียวกัน เช่น Donor กับ Donor');}else if(swapFirst.date===item.date){swapFirst=null;render();}else await doSwap(item);return;}chosen=item.date;focusDuty=item.duty;render();return;}const day=e.target.closest?.('[data-v625-date]');if(day){chosen=day.dataset.v625Date;focusDuty='';render();return;}if(e.target.closest?.('[data-v625-close]')||e.target?.hasAttribute?.('data-v625-dismiss')){chosen='';focusDuty='';render();return;}},true);
document.addEventListener('change',e=>{if(S().page===PAGE&&e.target?.id==='v625-month'&&/^\d{4}-\d{2}$/.test(e.target.value)){month=e.target.value;swapFirst=null;chosen='';setHashMonth();render();}},true);
// Guarantee that the old redundant "เวรแพทย์วันนี้" card never returns on the read-only physician roster page.
// V678: the old document-wide subtree observer ran on EVERY page mutation,
// including large dashboard renders. Observe page swaps and sidebar changes only.
let legacyQueued=false;
function scheduleLegacyCleanup(){
 if(legacyQueued)return;
 legacyQueued=true;
 requestAnimationFrame(()=>{legacyQueued=false;removeTodayCard();hideLegacyPhysicianForms();});
}
const legacyContent=document.getElementById('pageContent');
if(legacyContent)window.cnmiPerf.observe("patch-v625-physician-staffstyle-roster.js",muts=>{
 if(muts.some(m=>m.addedNodes.length||m.removedNodes.length))scheduleLegacyCleanup();
}).observe(legacyContent,{childList:true,subtree:false});
const legacyNav=document.getElementById('mainNav');
if(legacyNav)window.cnmiPerf.observe("patch-v625-physician-staffstyle-roster.js",muts=>{
 if(muts.some(m=>m.addedNodes.length||m.removedNodes.length))scheduleLegacyCleanup();
}).observe(legacyNav,{childList:true,subtree:true});
removeTodayCard();hideLegacyPhysicianForms();
window.addEventListener('hashchange',()=>{if(S().page!==PAGE)return;const next=q().get('view');view=['month','calendar','doctor'].includes(next)?next:'calendar';const mo=q().get('month');if(/^\d{4}-\d{2}$/.test(mo||''))month=mo;chosen='';swapFirst=null;render();});
window.cnmiPhysicianRosterV625={render};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v625-physician-staffstyle-roster.js failed",__cnmiPatchError); }
/* ===== END patch-v625-physician-staffstyle-roster.js ===== */

