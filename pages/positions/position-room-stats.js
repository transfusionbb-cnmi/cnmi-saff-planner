/* Original source: patch-v469-month-position-used-slot-cue.js */
try {
/* CNMI Staff Planner V469
   Monthly daytime-position assignment cues.
   - Shows ✓ + assignee name for positions already used on the same date.
   - Disables positions already assigned to another staff member to prevent accidental duplicates.
   - Highlights cells that already have an assignment.
   - UI only; no SQL/schema/data migration.
*/
(function(){
  'use strict';
  const VERSION='V469_MONTH_POSITION_USED_SLOT_CUE';
  if(window.__CNMI_V469_MONTH_POSITION_USED_SLOT_CUE__) return;
  window.__CNMI_V469_MONTH_POSITION_USED_SLOT_CUE__=true;

  let queued=false;
  function S(){try{return state||window.state||null;}catch(_){return window.state||null;}}
  function norm(v){return String(v==null?'':v).trim();}
  function isAdminSafe(){
    try{return !!isAdmin();}
    catch(_){return String(S()?.profile?.role||'').trim().toLowerCase()==='admin';}
  }
  function isTarget(){return String(S()?.page||'')==='positionMonth'&&isAdminSafe();}

  function staffLabel(staffId,cell){
    const id=norm(staffId);
    const person=(S()?.staff||[]).find(row=>norm(row?.id)===id);
    const fromState=norm(person?.nickname||person?.full_name||person?.display_name||person?.email);
    if(fromState)return fromState;
    const fromRow=norm(cell?.closest?.('tr')?.querySelector?.('.v275-sticky-name b')?.textContent);
    return fromRow||'ไม่ทราบชื่อ';
  }

  function selects(){
    return [...document.querySelectorAll('.v275-position-wrap [data-v275-position-cell] [data-v275-position-select],.v275-position-wrap [data-v703-duty]')];
  }

  function usageByDate(list){
    const result=new Map();
    list.forEach(select=>{
      const cell=select.closest('[data-v275-position-cell]');
      const date=norm(cell?.dataset?.date);
      const staffId=norm(cell?.dataset?.staffId);
      const code=norm(select.value);
      if(!date||!staffId||!code||code==='__training__')return;
      if(!result.has(date))result.set(date,new Map());
      const day=result.get(date);
      if(!day.has(code))day.set(code,[]);
      day.get(code).push({staffId,name:staffLabel(staffId,cell),select,cell});
    });
    return result;
  }

  function optionBase(option){
    if(!option)return'';
    if(option.value==='')return'ว่าง';
    if(!option.dataset.v469BaseLabel){
      option.dataset.v469BaseLabel=norm(option.textContent)||norm(option.value);
    }
    return option.dataset.v469BaseLabel;
  }

  function applySelect(select,usage){
    const cell=select.closest('[data-v275-position-cell]');
    if(!cell)return;
    const date=norm(cell.dataset.date);
    const staffId=norm(cell.dataset.staffId);
    const current=norm(select.value)==='__training__'?'':norm(select.value);
    const day=usage.get(date)||new Map();

    [...select.options].forEach(option=>{
      const code=norm(option.value);
      if(code==='__training__')return;
      if(!code){
        if(option.disabled)option.disabled=false;
        window.cnmiPerf.text(option,'ว่าง');
        return;
      }
      const base=optionBase(option);
      const holders=day.get(code)||[];
      if(!holders.length){
        if(option.disabled)option.disabled=false;
        window.cnmiPerf.text(option,base);
        option.title=`${base} — ยังว่าง`;
        return;
      }
      const own=holders.some(holder=>holder.staffId===staffId);
      const names=[...new Set(holders.map(holder=>holder.name).filter(Boolean))];
      const nameText=names.join(', ')||'มีผู้รับผิดชอบแล้ว';
      if(own&&current===code){
        if(option.disabled)option.disabled=false;
        window.cnmiPerf.text(option,`✓ ${base} · ${nameText}`);
        option.title=`${base} — ${nameText}`;
      }else{
        if(!option.disabled)option.disabled=true;
        window.cnmiPerf.text(option,`✓ ${base} · ${nameText} · ใช้แล้ว`);
        option.title=`${base} ใช้แล้วโดย ${nameText}`;
      }
    });

    if(cell.classList.contains('v469-position-assigned')!==!!current)cell.classList.toggle('v469-position-assigned',!!current);
    if(current){
      const holders=day.get(current)||[];
      const own=holders.find(holder=>holder.staffId===staffId);
      const who=own?.name||staffLabel(staffId,cell);
      select.title=`✓ จัดแล้ว: ${current} — ${who}`;
      select.setAttribute('aria-label',`จัดแล้ว ${current} ผู้รับผิดชอบ ${who} วันที่ ${date}`);
    }else if(select.value!=='__training__'){
      select.title='ยังไม่ได้จัดตำแหน่ง';
    }
  }

  function ensureLegend(){
    const page=document.querySelector('.v275-page');
    if(!page||page.querySelector('[data-v469-position-legend]'))return;
    const toolbar=page.querySelector('.card .toolbar');
    if(!toolbar)return;
    const legend=document.createElement('span');
    legend.dataset.v469PositionLegend='';
    legend.className='v469-position-legend';
    legend.textContent='✓ มีคนแล้ว · ตัวเลือกจะแสดงชื่อผู้รับผิดชอบ';
    toolbar.appendChild(legend);
  }

  function apply(){
    if(!isTarget())return;
    const list=selects();
    if(!list.length)return;
    const usage=usageByDate(list);
    list.forEach(select=>applySelect(select,usage));
    ensureLegend();
  }

  function queue(delay=0){
    if(queued)return;
    queued=true;
    const run=()=>requestAnimationFrame(()=>{queued=false;apply();});
    delay?setTimeout(run,delay):run();
  }

  const style=document.createElement('style');
  style.id='v469-month-position-used-slot-cue-style';
  style.textContent=`
    .v275-page .v275-position-cell.v469-position-assigned{
      border-radius:8px;
      box-shadow:inset 3px 0 0 #22c55e;
      background:rgba(240,253,244,.72);
    }
    .v275-page .v275-position-cell.v469-position-assigned select{
      background:#f0fdf4!important;
      border-color:#86efac!important;
      color:#166534!important;
      font-weight:800!important;
    }
    .v275-page .v469-position-legend{
      display:inline-flex;
      align-items:center;
      min-height:30px;
      padding:5px 9px;
      border:1px solid #bbf7d0;
      border-radius:999px;
      background:#f0fdf4;
      color:#166534;
      font-size:11px;
      font-weight:800;
      white-space:nowrap;
    }
    @media(max-width:820px){
      .v275-page .v469-position-legend{font-size:9px;min-height:26px;padding:4px 7px}
    }
  `;
  document.head.appendChild(style);

  /* Native <select> fires input before the legacy V290 capture-change handler.
     Refreshing here makes the cue immediate without touching the save logic. */
  window.addEventListener('input',event=>{
    if(!isTarget())return;
    if(event.target?.matches?.('.v275-position-wrap [data-v275-position-select],.v275-position-wrap [data-v703-duty]'))queue();
  },true);
  window.addEventListener('pointerdown',event=>{
    if(!isTarget())return;
    if(event.target?.matches?.('.v275-position-wrap [data-v275-position-select],.v275-position-wrap [data-v703-duty]'))apply();
  },true);
  window.addEventListener('focusin',event=>{
    if(!isTarget())return;
    if(event.target?.matches?.('.v275-position-wrap [data-v275-position-select],.v275-position-wrap [data-v703-duty]'))apply();
  },true);
  window.addEventListener('click',event=>{
    if(!isTarget())return;
    if(event.target?.closest?.('.v275-position-wrap'))queue(20);
  },true);

  const root=document.getElementById('pageContent')||document.body;
  if(root){
    window.cnmiPerf.observe("patch-v469-month-position-used-slot-cue.js",mutations=>{
      if(!isTarget())return;
      const relevant=mutations.some(m=>{
        if(m.type==='attributes'&&m.attributeName==='data-v290-save-state')return true;
        return [...(m.addedNodes||[])].some(node=>node?.nodeType===1&&(node.matches?.('.v275-position-wrap,[data-v275-position-cell]')||node.querySelector?.('.v275-position-wrap,[data-v275-position-cell]')));
      });
      if(relevant)queue(10);
    }).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-v290-save-state']});
  }

  document.addEventListener('DOMContentLoaded',()=>queue(80),{once:true});
  setTimeout(apply,0);
  setTimeout(apply,250);

  window.cnmiV469={apply,version:VERSION};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v469-month-position-used-slot-cue.js", error); }
;

/* Original source: patch-v470-position-stat-room-groups-current-only.js */
try {
/* CNMI Staff Planner V470
   Current-position statistics grouped by real work room.
   - Statistics detail tables show only the current normal-day Slot codes.
   - Current positions are ordered by room and share the same soft background.
   - Adds a room legend: Specimen & Issue / Blood Bank / Component Prep / Donor Room.
   - Old/retired position columns remain in historical data, but are hidden from the current-position statistics.
   - Position Management displays the derived room/group name without changing the stored zone values.
   - No Supabase schema/data changes.
*/
(function(){
  'use strict';
  const VERSION='V470_POSITION_STAT_ROOM_GROUPS_CURRENT_ONLY';
  if(window.__CNMI_V470_POSITION_STAT_ROOM_GROUPS_CURRENT_ONLY__) return;
  window.__CNMI_V470_POSITION_STAT_ROOM_GROUPS_CURRENT_ONLY__=true;

  let queued=false;
  let loadingRequested=false, lastConfigAttempt=0;

  function S(){ try{return state||window.state||{};}catch(_){return window.state||{};} }
  function norm(v){ return String(v||'').trim().toLowerCase().replace(/[^a-z0-9ก-๙]+/g,''); }
  function page(){ return String(S()?.page||''); }
  function admin(){ try{return !!isAdmin();}catch(_){return String(S()?.profile?.role||'').toLowerCase()==='admin';} }

  const GROUPS=[
    {id:'specimen-issue', label:'Specimen & Issue', thai:'รับสิ่งส่งตรวจ / จ่ายส่วนประกอบโลหิต'},
    {id:'blood-bank', label:'Blood Bank', thai:'งานตรวจ Donor / งาน Immunohematology และเคสยาก'},
    {id:'component-prep', label:'Component Prep', thai:'เตรียมส่วนประกอบโลหิต'},
    {id:'donor-room', label:'Donor Room', thai:'ห้องบริจาคโลหิต'},
    {id:'other', label:'อื่นๆ', thai:'ตำแหน่งปัจจุบันที่ยังไม่ได้จัดกลุ่ม'}
  ];
  const groupById=id=>GROUPS.find(g=>g.id===id)||GROUPS[GROUPS.length-1];

  function roomGroup(code){
    const raw=String(code||'').trim();
    const k=norm(raw);
    if(!raw) return 'other';
    if(/^dr-/i.test(raw)) return 'donor-room';
    if(k==='bbmanual1'||k==='bbmanual2') return 'blood-bank';
    if(k==='bbmanual3'||k==='bbmanual4') return 'component-prep';
    if(k==='bbreport'||k==='bbreport1'||k==='bbreport2'||k==='bbapprove'||k==='bbstockissue'||k==='bbsupport') return 'specimen-issue';
    if(/^bb-/i.test(raw)) return 'specimen-issue';
    return 'other';
  }

  function baseSlotCount(){
    try{
      const n=Number(window.cnmiV231?.getBaseSlotCount231?.());
      if(Number.isFinite(n)&&n>0) return Math.round(n);
    }catch(_){}
    const fromState=Number(S()?.baseSlotCountV231||0);
    return Number.isFinite(fromState)&&fromState>0?Math.round(fromState):13;
  }

  function currentSlotRows(){
    const n=baseSlotCount();
    try{
      const cfg=window.cnmiV224?.currentConfigs?.();
      const rows=cfg?.day?.[n]||cfg?.day?.[String(n)]||[];
      if(Array.isArray(rows)&&rows.length) return rows;
    }catch(_){}
    try{
      const masters=(S()?.positionMasters||[]).filter(r=>r&&r.is_active!==false&&!r.deleted_at&&!String(r.code||'').startsWith('__CNMI_SLOT_TEMPLATE')&&r.is_outing!==true&&String(r.zone||'')!=='ออกหน่วย');
      if(masters.length) return masters.sort((a,b)=>Number(a.sort_order||999)-Number(b.sort_order||999));
    }catch(_){}
    return [];
  }

  function currentCodes(){
    const seen=new Set();
    return currentSlotRows().map(r=>String(r?.code||r?.position_code||'').trim()).filter(c=>c&&!seen.has(c)&&seen.add(c));
  }

  function orderedCurrentCodes(){
    const codes=currentCodes();
    const rank=new Map(GROUPS.map((g,i)=>[g.id,i]));
    return codes.map((code,index)=>({code,index,group:roomGroup(code)})).sort((a,b)=>(rank.get(a.group)??99)-(rank.get(b.group)??99)||a.index-b.index).map(x=>x.code);
  }

  function textNumber(cell){
    const raw=String(cell?.textContent||'').replace(/,/g,'').trim();
    const n=Number(raw);
    return Number.isFinite(n)?n:0;
  }

  function addLegend(card,codes){
    if(!card) return;
    let legend=card.querySelector('.v470-room-legend');
    if(!legend){
      legend=document.createElement('div');
      legend.className='v470-room-legend';
      const title=card.querySelector('.section-title');
      if(title) title.insertAdjacentElement('afterend',legend);
      else card.prepend(legend);
    }
    const used=[...new Set(codes.map(roomGroup))];
    const signature=used.map(id=>`${id}:${codes.filter(c=>roomGroup(c)===id).length}`).join('|');
    if(legend.dataset.v470Signature===signature) return;
    legend.dataset.v470Signature=signature;
    legend.innerHTML=used.map(id=>{
      const g=groupById(id);
      const count=codes.filter(c=>roomGroup(c)===id).length;
      return `<span class="v470-room-chip" data-v470-group="${g.id}" title="${g.thai}"><b>${g.label}</b><small>${count} ตำแหน่ง</small></span>`;
    }).join('');
  }

  function updateCardCopy(card,isLifetime){
    const title=card?.querySelector('.section-title h3');
    const hint=card?.querySelector('.section-title .hint');
    if(title) title.textContent=isLifetime?'ตารางที่ 4 — ตำแหน่งสะสมถึงเดือนนี้':'ตารางที่ 2 — ตำแหน่งประจำเดือนนี้';
    if(hint) hint.textContent=isLifetime?'เฉพาะตำแหน่งปัจจุบัน · นับตั้งแต่เดือนที่เริ่มรอบใหม่ (ข้อมูลย้อนหลังยังเก็บไว้)' :'เฉพาะตำแหน่งปัจจุบัน · เรียงตามห้อง';
  }

  function rebuildDetailTable(table,codes,isLifetime){
    if(!table||!codes.length) return;
    const headRow=table.tHead?.rows?.[0];
    const body=table.tBodies?.[0];
    if(!headRow||!body) return;

    const headerCells=Array.from(headRow.cells||[]);
    if(headerCells.length<3) return;
    const indexByCode=new Map();
    headerCells.forEach((cell,index)=>{
      if(index===0||index===headerCells.length-1) return;
      indexByCode.set(String(cell.textContent||'').trim(),index);
    });
    const available=codes.filter(code=>indexByCode.has(code));
    if(!available.length) return;
    const signature=available.join('¦');
    if(table.dataset.v470Signature===signature){
      addLegend(table.closest('.v278-position-stat-card'),available);
      return;
    }

    const sourceHeader=headerCells.map(cell=>cell.cloneNode(true));
    const sourceRows=Array.from(body.rows||[]).map(row=>Array.from(row.cells||[]).map(cell=>cell.cloneNode(true)));
    const oldLast=headerCells.length-1;

    headRow.innerHTML='';
    const first=sourceHeader[0];
    first.textContent='เจ้าหน้าที่';
    headRow.appendChild(first);
    available.forEach(code=>{
      const idx=indexByCode.get(code);
      const cell=sourceHeader[idx];
      cell.classList.remove('v373-stat-color');
      delete cell.dataset.v373StatGroup;
      const group=roomGroup(code);
      cell.dataset.v470Group=group;
      cell.dataset.v470Code=code;
      cell.title=`${code} · ${groupById(group).label}`;
      headRow.appendChild(cell);
    });
    const totalHead=sourceHeader[oldLast];
    totalHead.textContent='รวม';
    totalHead.title='รวมเฉพาะตำแหน่งปัจจุบันที่แสดง';
    headRow.appendChild(totalHead);

    Array.from(body.rows||[]).forEach((row,rowIndex)=>{
      const src=sourceRows[rowIndex]||[];
      row.innerHTML='';
      if(src[0]) row.appendChild(src[0]);
      let total=0;
      available.forEach(code=>{
        const idx=indexByCode.get(code);
        const cell=src[idx]||document.createElement('td');
        cell.classList.remove('v373-stat-color');
        delete cell.dataset.v373StatGroup;
        const value=textNumber(cell);
        total+=value;
        const group=roomGroup(code);
        cell.dataset.v470Group=group;
        cell.dataset.v470Code=code;
        cell.classList.toggle('v470-never',value===0);
        if(value===0) cell.title='ยังไม่เคยอยู่ตำแหน่งนี้';
        row.appendChild(cell);
      });
      const totalCell=src[oldLast]||document.createElement('td');
      totalCell.innerHTML=`<b>${total}</b>`;
      totalCell.title='รวมเฉพาะตำแหน่งปัจจุบันที่แสดง';
      row.appendChild(totalCell);
    });

    table.dataset.v470Signature=signature;
    const card=table.closest('.v278-position-stat-card');
    addLegend(card,available);
    updateCardCopy(card,isLifetime);
  }

  function enhanceStats(){
    if(page()!=='positionMonth'||!admin()) return;
    const codes=orderedCurrentCodes();
    if(!codes.length){ requestConfigs(); return; }
    const tables=Array.from(document.querySelectorAll('.v278-position-detail-table'));
    tables.forEach((table,index)=>rebuildDetailTable(table,codes,index===1));
  }

  function decoratePositionManagement(){
    if(page()!=='positionManagement'||!admin()) return;
    document.querySelectorAll('.v224-slot-table').forEach(table=>{
      const head=table.tHead?.rows?.[0];
      if(head?.cells?.[2] && head.cells[2].textContent!=='ห้อง/กลุ่มงาน') head.cells[2].textContent='ห้อง/กลุ่มงาน';
      Array.from(table.tBodies?.[0]?.rows||[]).forEach(row=>{
        const code=String(row.cells?.[1]?.querySelector('b')?.textContent||row.cells?.[1]?.textContent||'').trim();
        const zoneCell=row.cells?.[2];
        if(!code||!zoneCell) return;
        const systemZone=zoneCell.dataset.v470SystemZone||String(zoneCell.textContent||'').trim();
        zoneCell.dataset.v470SystemZone=systemZone;
        const group=roomGroup(code),g=groupById(group);
        if(zoneCell.querySelector('.v474-room-pill'))return; // v474 owns final room labels.
        if(zoneCell.dataset.v470Decorated===group && zoneCell.querySelector('.v470-zone-pill')) return;
        zoneCell.dataset.v470Decorated=group;
        zoneCell.innerHTML=`<span class="v470-zone-pill" data-v470-group="${group}" title="${g.thai} · ค่าโซนระบบเดิม: ${systemZone}">${g.label}</span>`;
      });
      const wrap=table.closest('.v224-slot-crud-card');
      if(wrap&&!wrap.querySelector('.v470-room-note')){
        const note=document.createElement('div');
        note.className='notice soft-notice compact v470-room-note';
        note.innerHTML='<b>ชื่อห้องที่ใช้จัดกลุ่ม:</b> Specimen &amp; Issue · Blood Bank · Component Prep · Donor Room <span class="muted">(เปลี่ยนเฉพาะการแสดงผล/สถิติ ไม่เปลี่ยน Code และค่าโซนเดิมในฐานข้อมูล)</span>';
        const tableWrap=table.closest('.table-wrap');
        tableWrap?.insertAdjacentElement('beforebegin',note);
      }
    });

    const form=document.getElementById('slotTemplateFormV224');
    if(form&&!form.querySelector('.v470-modal-room-note')){
      const codeInput=form.querySelector('[name="code"]');
      const zoneSelect=form.querySelector('[name="zone"]');
      if(zoneSelect){
        const note=document.createElement('span');
        note.className='hint v470-modal-room-note';
        const refresh=()=>{
          const code=String(codeInput?.value||'').trim();
          const g=groupById(roomGroup(code));
          note.textContent=code?`ห้องที่แสดงในสถิติ: ${g.label}`:'ชื่อห้องในสถิติจะอิงจาก Code ตำแหน่งอัตโนมัติ';
        };
        zoneSelect.parentElement?.appendChild(note);
        codeInput?.addEventListener('input',refresh);
        refresh();
      }
    }
  }

  function requestConfigs(){
    if(loadingRequested||!['positionMonth','positionManagement'].includes(page())||Date.now()-lastConfigAttempt<30000) return;
    const fn=window.cnmiV224?.loadDbConfigs;
    if(typeof fn!=='function') return;
    loadingRequested=true;lastConfigAttempt=Date.now();
    try{
      const p=fn(false);
      if(p&&typeof p.then==='function') Promise.resolve(p).catch(err=>console.warn('[v709] position config',err)).finally(()=>{loadingRequested=false;queue();});
      else loadingRequested=false;
    }catch(_){ loadingRequested=false; }
  }

  function enhance(){
    enhanceStats();
    decoratePositionManagement();
  }
  function queue(){
    if(queued||!['positionMonth','positionManagement'].includes(page())) return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;enhance();});
  }

  const style=document.createElement('style');
  style.id='v470-position-stat-room-groups-current-only-style';
  style.textContent=`
    .v470-room-legend{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}
    .v470-room-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid #d8e2ec;border-radius:9px;padding:5px 8px;color:#274157;line-height:1}
    .v470-room-chip b{font-size:9px}.v470-room-chip small{font-size:7px;color:#64748b}
    .v470-room-chip[data-v470-group="specimen-issue"],.v470-zone-pill[data-v470-group="specimen-issue"]{background:#e8f2ff;border-color:#bfdbfe}
    .v470-room-chip[data-v470-group="blood-bank"],.v470-zone-pill[data-v470-group="blood-bank"]{background:#fff3d9;border-color:#fde68a}
    .v470-room-chip[data-v470-group="component-prep"],.v470-zone-pill[data-v470-group="component-prep"]{background:#f2eaff;border-color:#ddd6fe}
    .v470-room-chip[data-v470-group="donor-room"],.v470-zone-pill[data-v470-group="donor-room"]{background:#e8f8ee;border-color:#bbf7d0}
    .v470-room-chip[data-v470-group="other"],.v470-zone-pill[data-v470-group="other"]{background:#f8fafc;border-color:#cbd5e1}

    .v278-position-detail-table [data-v470-group="specimen-issue"]{background:#eef6ff!important}
    .v278-position-detail-table [data-v470-group="blood-bank"]{background:#fff8e8!important}
    .v278-position-detail-table [data-v470-group="component-prep"]{background:#f7f0ff!important}
    .v278-position-detail-table [data-v470-group="donor-room"]{background:#eefaf2!important}
    .v278-position-detail-table [data-v470-group="other"]{background:#f8fafc!important}
    .v278-position-detail-table thead [data-v470-group]{font-weight:850!important;color:#223b50!important;border-top:3px solid transparent!important}
    .v278-position-detail-table thead [data-v470-group="specimen-issue"]{border-top-color:#60a5fa!important}
    .v278-position-detail-table thead [data-v470-group="blood-bank"]{border-top-color:#f59e0b!important}
    .v278-position-detail-table thead [data-v470-group="component-prep"]{border-top-color:#8b5cf6!important}
    .v278-position-detail-table thead [data-v470-group="donor-room"]{border-top-color:#22c55e!important}
    .v278-position-detail-table td.v470-never{color:#b42318!important;font-weight:850!important;box-shadow:inset 0 0 0 1px rgba(180,35,24,.14)}

    .v470-zone-pill{display:inline-flex;align-items:center;border:1px solid #d8e2ec;border-radius:999px;padding:4px 8px;font-size:10px;font-weight:800;color:#274157;white-space:nowrap}
    .v470-room-note{margin:6px 0!important}
    .v470-modal-room-note{display:block;margin-top:4px}

    @media(max-width:820px){
      .v470-room-chip{padding:4px 6px}.v470-room-chip b{font-size:8px}.v470-room-chip small{font-size:6.5px}
      .v470-zone-pill{font-size:9px;padding:3px 6px}
    }
  `;
  document.head.appendChild(style);

  document.addEventListener('DOMContentLoaded',()=>{requestConfigs();queue();},{once:true});
  document.addEventListener('click',()=>setTimeout(queue,0),true);
  document.addEventListener('change',()=>setTimeout(queue,0),true);
  const observer=window.cnmiPerf.observe("patch-v470-position-stat-room-groups-current-only.js",queue);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  setTimeout(()=>{requestConfigs();queue();},300);

  window.cnmiV470={version:VERSION,roomGroup,currentCodes,orderedCurrentCodes,enhance};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v470-position-stat-room-groups-current-only.js", error); }
;

/* Original source: patch-v471-dashboard-room-groups-september.js */
try {
/* CNMI Staff Planner V471
 * Dashboard daytime positions: real work-room grouping effective 1 Sep 2026.
 * - Sep 2026 onward: Specimen & Issue / Blood Bank / Component Prep / Donor Room.
 * - Aug 2026 and earlier keep the previous Dashboard grouping for historical continuity.
 * - Reuses the exact assigned position rows already rendered; display only.
 * - Position popup room badge follows the same room grouping from Sep 2026 onward.
 * - No Supabase schema/data changes.
 */
(function(){
  'use strict';
  const VERSION='V471_DASHBOARD_ROOM_GROUPS_SEPTEMBER';
  const EFFECTIVE='2026-09-01';
  if(window.__CNMI_V471_DASHBOARD_ROOM_GROUPS_SEPTEMBER__) return;
  window.__CNMI_V471_DASHBOARD_ROOM_GROUPS_SEPTEMBER__=true;

  const GROUPS=[
    {id:'specimen-issue',label:'Specimen & Issue',thai:'รับสิ่งส่งตรวจ / จ่ายส่วนประกอบโลหิต'},
    {id:'blood-bank',label:'Blood Bank',thai:'ตรวจ Donor / Immunohematology และเคสยาก'},
    {id:'component-prep',label:'Component Prep',thai:'เตรียมส่วนประกอบโลหิต'},
    {id:'donor-room',label:'Donor Room',thai:'ห้องบริจาคโลหิต'},
    {id:'other',label:'อื่นๆ',thai:'ตำแหน่งอื่น'}
  ];
  const byId=id=>GROUPS.find(g=>g.id===id)||GROUPS[GROUPS.length-1];

  function text(v){return String(v==null?'':v).trim();}
  function normDate(v){return text(v).slice(0,10);}
  function selectedDate(){
    try{return normDate(window.cnmiDashboardDateV443?.selectedDate?.())||normDate(typeof todayStr==='function'?todayStr():'');}catch(_){return normDate(new Date().toISOString());}
  }
  function isNew(date){const d=normDate(date);return !!d&&d>=EFFECTIVE;}
  function codeOf(row){return text(row?.position_code||row?.code);}
  function roomGroup(code){
    try{const g=window.cnmiV470?.roomGroup?.(code);if(g)return g;}catch(_){ }
    const raw=text(code),k=raw.toLowerCase().replace(/[^a-z0-9ก-๙]+/g,'');
    if(/^dr-/i.test(raw))return 'donor-room';
    if(k==='bbmanual1'||k==='bbmanual2')return 'blood-bank';
    if(k==='bbmanual3'||k==='bbmanual4')return 'component-prep';
    if(k==='bbreport'||k==='bbreport1'||k==='bbreport2'||k==='bbapprove'||k==='bbstockissue'||k==='bbsupport')return 'specimen-issue';
    if(/^bb-/i.test(raw))return 'specimen-issue';
    return 'other';
  }
  function rowsFor(date){try{return window.cnmiDashboardPositionsV434?.rowsFor?.(date)||[];}catch(_){return [];}}
  function isVacant(item){return !!item?.querySelector?.('.v434-vacant-pill')||item?.classList?.contains('is-vacant');}
  function isOnLeave(item){return !!item?.classList?.contains('v445-has-leave');}

  function buildGroup(groupId,entries){
    const g=byId(groupId);
    const total=entries.length;
    const assigned=entries.filter(x=>!isVacant(x.item)).length;
    const ready=entries.filter(x=>!isVacant(x.item)&&!isOnLeave(x.item)).length;
    const section=document.createElement('section');
    section.className='v434-zone-group v471-room-group';
    section.dataset.v471Group=groupId;
    section.innerHTML=`<div class="v434-zone-head v471-room-head"><div class="v471-room-title"><b>${g.label}</b><small>${g.thai}</small></div><span class="v445-zone-count"><b>พร้อม ${ready}/${total}</b><small>จัด ${assigned}/${total}</small></span></div><div class="v434-position-grid"></div>`;
    const grid=section.querySelector('.v434-position-grid');
    entries.forEach(x=>grid.appendChild(x.item));
    return section;
  }

  function decorateCard(card,date){
    if(!card||!isNew(date))return;
    if(card.dataset.v471Date===date)return;
    const rows=rowsFor(date);
    const items=Array.from(card.querySelectorAll('.v434-position-item'));
    if(!rows.length||!items.length)return;

    // Preserve the exact rendered item (leave/HR/status decorations included) and regroup only its container.
    const entries=[];
    items.forEach((item,index)=>{
      const row=rows[index];
      if(!row)return;
      entries.push({item,row,group:roomGroup(codeOf(row))});
    });
    if(!entries.length)return;

    const holder=card.querySelector('.v434-groups');
    if(!holder)return;
    holder.innerHTML='';
    GROUPS.forEach(g=>{
      const list=entries.filter(x=>x.group===g.id);
      if(list.length)holder.appendChild(buildGroup(g.id,list));
    });
    card.dataset.v471Date=date;
    card.dataset.v471DashboardRooms='1';

    const title=card.querySelector('.v434-title .hint');
    if(title&&!card.querySelector('.v471-effective-note')){
      const note=document.createElement('span');
      note.className='v471-effective-note';
      note.textContent='จัดตามห้องจริง';
      note.title='ใช้โครงสร้างห้องใหม่ตั้งแต่ 1 ก.ย. 2569';
      title.insertAdjacentElement('afterend',note);
    }
  }

  function decorateDashboard(root=document,date=selectedDate()){
    if(!isNew(date))return;
    root.querySelectorAll?.('[data-v434-daytime-positions]').forEach(card=>decorateCard(card,date));
  }

  function decorateHtml(html){
    const date=selectedDate();
    if(!isNew(date))return html;
    try{
      const tpl=document.createElement('template');tpl.innerHTML=String(html||'');
      decorateDashboard(tpl.content,date);
      const holder=document.createElement('div');holder.appendChild(tpl.content.cloneNode(true));
      return holder.innerHTML;
    }catch(err){console.warn(`[${VERSION}] HTML decoration skipped`,err);return html;}
  }

  const oldDashboard=window.renderDashboard||(typeof renderDashboard==='function'?renderDashboard:null);
  if(typeof oldDashboard==='function'){
    const wrapped=function renderDashboardV471(){return decorateHtml(String(oldDashboard.apply(this,arguments)||''));};
    try{window.renderDashboard=renderDashboard=wrapped;}catch(_){window.renderDashboard=wrapped;}
  }

  function popupCode(modal){return text(modal?.querySelector?.('.v435-modal-heading h2')?.textContent);}
  function decoratePositionPopup(date){
    if(!isNew(date))return;
    document.querySelectorAll('.v435-position-summary-modal,.v435-position-full-modal').forEach(modal=>{
      const d=normDate(modal.dataset.v435Date)||date;
      if(!isNew(d))return;
      const badge=modal.querySelector('.v435-zone-badge');
      const code=popupCode(modal);
      if(!badge||!code)return;
      const g=byId(roomGroup(code));
      window.cnmiPerf.text(badge,g.label);
      badge.title=g.thai;
      badge.dataset.v471Group=g.id;
    });
  }

  let queued=false;
  function queue(){
    if(queued||!document.querySelector('[data-v434-daytime-positions],.v435-position-summary-modal,.v435-position-full-modal'))return;queued=true;
    requestAnimationFrame(()=>{queued=false;const d=selectedDate();decorateDashboard(document,d);decoratePositionPopup(d);});
  }
  document.addEventListener('DOMContentLoaded',queue,{once:true});
  document.addEventListener('click',()=>setTimeout(queue,0),true);
  document.addEventListener('change',()=>setTimeout(queue,0),true);
  const observer=window.cnmiPerf.observe("patch-v471-dashboard-room-groups-september.js",queue);
  observer.observe(document.documentElement,{childList:true,subtree:true});

  const style=document.createElement('style');
  style.id='cnmi-v471-dashboard-room-groups-september';
  style.textContent=`
    .v471-effective-note{display:inline-flex;margin-left:6px;padding:2px 6px;border-radius:999px;background:#eef5fb;color:#587087;font-size:9px;font-weight:800;vertical-align:middle}
    .v471-room-head{align-items:flex-start!important}
    .v471-room-title{min-width:0;display:flex;flex-direction:column;gap:2px}
    .v471-room-title b{font-size:12px!important;color:#2c4a65}
    .v471-room-title small{font-size:8.5px;color:#7b8fa3;font-weight:650;line-height:1.2}
    .v471-room-group[data-v471-group="specimen-issue"]{border-top:3px solid #60a5fa;background:#f8fbff}
    .v471-room-group[data-v471-group="blood-bank"]{border-top:3px solid #f59e0b;background:#fffdf8}
    .v471-room-group[data-v471-group="component-prep"]{border-top:3px solid #8b5cf6;background:#fcfaff}
    .v471-room-group[data-v471-group="donor-room"]{border-top:3px solid #22c55e;background:#f9fefb}
    .v471-room-group[data-v471-group="other"]{border-top:3px solid #94a3b8}
    .v435-zone-badge[data-v471-group="specimen-issue"]{background:#eef6ff;border-color:#bfdbfe;color:#2563a6}
    .v435-zone-badge[data-v471-group="blood-bank"]{background:#fff8e8;border-color:#fde68a;color:#9a6200}
    .v435-zone-badge[data-v471-group="component-prep"]{background:#f7f0ff;border-color:#ddd6fe;color:#6d42ad}
    .v435-zone-badge[data-v471-group="donor-room"]{background:#eefaf2;border-color:#bbf7d0;color:#23814a}
    @media(max-width:820px){
      .v471-room-title b{font-size:13px!important}.v471-room-title small{font-size:9px}
      .v471-effective-note{font-size:8.5px}
    }
  `;
  document.head.appendChild(style);

  window.cnmiV471={version:VERSION,effectiveDate:EFFECTIVE,roomGroup,decorateDashboard};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`[${VERSION}] loaded; effective ${EFFECTIVE}`);
})();

} catch (error) { console.error("[v569] patch-v471-dashboard-room-groups-september.js", error); }
;

/* Original source: patch-v472-admin-month-hide-position-descriptions.js */
try {
/* CNMI Staff Planner V472
 * Admin monthly daytime-position page: hide the long position-description section.
 * - Admin page (state.page === 'positionMonth'): hide "คำอธิบายตำแหน่งที่ใช้ในตาราง".
 * - Staff monthly view (state.page === 'positionMonthView'): keep it exactly as before.
 * - Display-only. No Supabase/data changes.
 */
(function(){
  'use strict';
  const VERSION='V472_ADMIN_MONTH_HIDE_POSITION_DESCRIPTIONS';
  const ROOT_CLASS='v472-admin-position-month';
  if(window.__CNMI_V472_ADMIN_MONTH_HIDE_POSITION_DESCRIPTIONS__) return;
  window.__CNMI_V472_ADMIN_MONTH_HIDE_POSITION_DESCRIPTIONS__=true;

  let queued=false;
  function S(){
    try{return state || window.state || null;}
    catch(_){return window.state || null;}
  }
  function apply(){
    queued=false;
    const adminMonth=String(S()?.page||'')==='positionMonth';
    if(document.documentElement.classList.contains(ROOT_CLASS)!==adminMonth)document.documentElement.classList.toggle(ROOT_CLASS,adminMonth);
    // Accessibility / layout fallback in case an older browser has stale CSS.
    document.querySelectorAll?.('[data-v297-position-descriptions]').forEach(section=>{
      if(adminMonth){
        if(section.getAttribute('data-v472-admin-hidden')!=='1')section.setAttribute('data-v472-admin-hidden','1');
        if(section.getAttribute('aria-hidden')!=='true')section.setAttribute('aria-hidden','true');
      }else if(section.getAttribute('data-v472-admin-hidden')==='1'){
        section.removeAttribute('data-v472-admin-hidden');
        section.removeAttribute('aria-hidden');
      }
    });
  }
  function queue(){
    if(queued) return;
    queued=true;
    requestAnimationFrame(apply);
  }

  const style=document.createElement('style');
  style.id='cnmi-v472-admin-month-hide-position-descriptions-style';
  style.textContent=`
    html.${ROOT_CLASS} [data-v297-position-descriptions],
    html.${ROOT_CLASS} .v297-position-description-card{
      display:none!important;
    }
  `;
  document.head.appendChild(style);

  const observer=window.cnmiPerf.observe("patch-v472-admin-month-hide-position-descriptions.js",ms=>{if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('[data-v297-position-descriptions]')||n.querySelector?.('[data-v297-position-descriptions]'))))||document.documentElement.classList.contains(ROOT_CLASS)!==(String(S()?.page||'')==='positionMonth'))queue();});
  observer.observe(document.getElementById('pageContent')||document.body,{subtree:true,childList:true});
  document.addEventListener('click',queue,true);
  document.addEventListener('change',queue,true);
  window.addEventListener('popstate',queue);
  window.addEventListener('hashchange',queue);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)queue();});
  queue();
  setTimeout(queue,120);
  setTimeout(queue,600);

  window.cnmiV472={version:VERSION,apply};
})();

} catch (error) { console.error("[v569] patch-v472-admin-month-hide-position-descriptions.js", error); }
;

/* Original source: patch-v473-position-stats-live-sync.js */
try {
/* CNMI Staff Planner V473
   Live-sync Admin position statistics after monthly position saves.
   - No manual page refresh is required after assigning/clearing a daytime position.
   - Monthly statistics refresh immediately from the local saved state.
   - Lifetime statistics are updated optimistically from the month delta, then revalidated from Supabase after the user pauses.
   - Keeps V470 room grouping/current-position filtering and V281 tabs/zero-column behavior.
   - No schema/data migration.
*/
(function(){
  'use strict';
  const VERSION='V473_POSITION_STATS_LIVE_SYNC';
  if(window.__CNMI_V473_POSITION_STATS_LIVE_SYNC__) return;
  window.__CNMI_V473_POSITION_STATS_LIVE_SYNC__=true;

  let baseline=null;
  let syncTimer=null;
  let verifyTimer=null;
  let captureTimer=null;
  let verifying=false;

  function S(){try{return state||window.state||null;}catch(_){return window.state||null;}}
  function admin(){try{return !!isAdmin();}catch(_){return String(S()?.profile?.role||'').toLowerCase()==='admin';}}
  function target(){return String(S()?.page||'')==='positionMonth'&&admin();}
  function monthKey(){return String(S()?.positionMonthKey||S()?.positionMonthViewKey||S()?.monthKey||'').slice(0,7);}
  function num(v){const n=Number(String(v??'').replace(/,/g,'').trim());return Number.isFinite(n)?n:0;}
  function text(el){return String(el?.textContent||'').trim();}

  function cards(){
    const grid=document.querySelector('.v278-admin-position-stats .v278-stat-grid');
    if(!grid)return[];
    const rows=[...grid.querySelectorAll(':scope > .v278-position-stat-card')];
    return rows.sort((a,b)=>Number(a.dataset.v281StatIndex??rows.indexOf(a))-Number(b.dataset.v281StatIndex??rows.indexOf(b)));
  }

  function staffName(row){return text(row?.cells?.[0]);}
  function detailSnapshot(table){
    const out={codes:[],rows:new Map()};
    const head=table?.tHead?.rows?.[0];
    const body=table?.tBodies?.[0];
    if(!head||!body)return out;
    const heads=[...head.cells];
    out.codes=heads.slice(1,-1).map(cell=>String(cell.dataset.v470Code||text(cell)).trim()).filter(Boolean);
    [...body.rows].forEach(row=>{
      const name=staffName(row);if(!name)return;
      const values=new Map();
      out.codes.forEach((code,i)=>values.set(code,num(row.cells?.[i+1]?.textContent)));
      out.rows.set(name,{values,total:num(row.cells?.[row.cells.length-1]?.textContent)});
    });
    return out;
  }

  function zoneSnapshot(table){
    const out={keys:[],rows:new Map()};
    const head=table?.tHead?.rows?.[0];
    const body=table?.tBodies?.[0];
    if(!head||!body)return out;
    out.keys=[...head.cells].slice(1,-1).map(cell=>text(cell));
    [...body.rows].forEach(row=>{
      const name=staffName(row);if(!name)return;
      const values=new Map();
      out.keys.forEach((key,i)=>values.set(key,num(row.cells?.[i+1]?.textContent)));
      out.rows.set(name,{values,total:num(row.cells?.[row.cells.length-1]?.textContent)});
    });
    return out;
  }

  function lifetimeBadgeBase(){
    const heading=document.querySelector('.v278-admin-position-stats .v278-stats-heading');
    const match=text(heading).match(/ข้อมูลสะสม\s*([\d,]+)\s*รายการ/);
    return match?num(match[1]):null;
  }

  function canCapture(){
    if(!target())return false;
    const list=cards();
    if(list.length<4)return false;
    const heading=document.querySelector('.v278-admin-position-stats .v278-stats-heading');
    if(!heading)return false;
    const t=text(heading);
    return !t.includes('กำลังโหลดข้อมูลสะสม')&&!t.includes('โหลดสะสมไม่สำเร็จ');
  }

  function capture(force=false){
    if(!canCapture())return false;
    const key=monthKey();
    if(!force&&baseline?.key===key)return true;
    const list=cards();
    baseline={
      key,
      monthZone:zoneSnapshot(list[0]?.querySelector('.v278-zone-table')),
      monthDetail:detailSnapshot(list[1]?.querySelector('.v278-position-detail-table')),
      lifeZone:zoneSnapshot(list[2]?.querySelector('.v278-zone-table')),
      lifeDetail:detailSnapshot(list[3]?.querySelector('.v278-position-detail-table')),
      lifeRows:lifetimeBadgeBase()
    };
    decorateStatus('พร้อม · สถิติอัปเดตอัตโนมัติ');
    return true;
  }

  function cellForCode(table,code){
    const head=table?.tHead?.rows?.[0];if(!head)return-1;
    return [...head.cells].findIndex((cell,index)=>index>0&&index<head.cells.length-1&&String(cell.dataset.v470Code||text(cell)).trim()===code);
  }
  function rowByName(table,name){
    return [...(table?.tBodies?.[0]?.rows||[])].find(row=>staffName(row)===name)||null;
  }
  function setNumericCell(cell,value){
    if(!cell)return;
    const safe=Math.max(0,Math.round(Number(value)||0));
    cell.textContent=String(safe);
    if(cell.dataset.v470Group){
      cell.classList.toggle('v470-never',safe===0);
      cell.title=safe===0?'ยังไม่เคยอยู่ตำแหน่งนี้':'';
    }
  }
  function setTotalCell(cell,value){
    if(!cell)return;
    const safe=Math.max(0,Math.round(Number(value)||0));
    cell.innerHTML=`<b>${safe}</b>`;
  }

  function applyDetailDelta(lifeTable,currentMonth){
    if(!lifeTable||!baseline)return;
    const codes=[...lifeTable.tHead.rows[0].cells].slice(1,-1).map(cell=>String(cell.dataset.v470Code||text(cell)).trim());
    const names=new Set([...baseline.lifeDetail.rows.keys(),...baseline.monthDetail.rows.keys(),...currentMonth.rows.keys()]);
    names.forEach(name=>{
      const row=rowByName(lifeTable,name);if(!row)return;
      let total=0;
      codes.forEach(code=>{
        const baseLife=baseline.lifeDetail.rows.get(name)?.values?.get(code)||0;
        const baseMonth=baseline.monthDetail.rows.get(name)?.values?.get(code)||0;
        const current=currentMonth.rows.get(name)?.values?.get(code)||0;
        const value=Math.max(0,baseLife+current-baseMonth);
        total+=value;
        const index=cellForCode(lifeTable,code);
        if(index>0)setNumericCell(row.cells[index],value);
      });
      setTotalCell(row.cells[row.cells.length-1],total);
    });
    syncZeroColumns(lifeTable);
  }

  function applyZoneDelta(lifeTable,currentMonth){
    if(!lifeTable||!baseline)return;
    const head=[...lifeTable.tHead.rows[0].cells];
    const keys=head.slice(1,-1).map(cell=>text(cell));
    const names=new Set([...baseline.lifeZone.rows.keys(),...baseline.monthZone.rows.keys(),...currentMonth.rows.keys()]);
    names.forEach(name=>{
      const row=rowByName(lifeTable,name);if(!row)return;
      let total=0;
      keys.forEach((key,i)=>{
        const baseLife=baseline.lifeZone.rows.get(name)?.values?.get(key)||0;
        const baseMonth=baseline.monthZone.rows.get(name)?.values?.get(key)||0;
        const current=currentMonth.rows.get(name)?.values?.get(key)||0;
        const value=Math.max(0,baseLife+current-baseMonth);
        total+=value;
        setNumericCell(row.cells[i+1],value);
      });
      setTotalCell(row.cells[row.cells.length-1],total);
    });
  }

  function monthRowTotal(snapshot){
    let total=0;snapshot?.rows?.forEach(row=>{total+=Number(row.total||0);});return total;
  }
  function updateLifetimeBadge(currentMonthZone){
    if(!baseline||baseline.lifeRows==null)return;
    const delta=monthRowTotal(currentMonthZone)-monthRowTotal(baseline.monthZone);
    const value=Math.max(0,baseline.lifeRows+delta);
    const heading=document.querySelector('.v278-admin-position-stats .v278-stats-heading');
    const badge=[...(heading?.querySelectorAll('.badge')||[])].find(el=>text(el).includes('ข้อมูลสะสม'));
    if(badge)window.cnmiPerf.text(badge,`ข้อมูลสะสม ${value} รายการ`);
  }

  function syncZeroColumns(table){
    if(!table?.tHead?.rows?.[0])return;
    const showAll=!!document.querySelector('[data-v281-show-zero]:checked');
    const count=table.tHead.rows[0].cells.length;
    for(let index=1;index<count-1;index++){
      const hasValue=[...(table.tBodies?.[0]?.rows||[])].some(row=>num(row.cells?.[index]?.textContent)!==0);
      [...table.rows].forEach(row=>row.cells?.[index]?.classList.toggle('v281-hidden-zero-column',!showAll&&!hasValue));
    }
  }

  function decorateStatus(message){
    const stats=document.querySelector('.v278-admin-position-stats');if(!stats)return;
    let status=stats.querySelector('[data-v473-live-status]');
    if(!status){
      status=document.createElement('span');
      status.dataset.v473LiveStatus='';
      status.className='v473-live-status';
      const heading=stats.querySelector('.v278-stats-heading');
      heading?.appendChild(status);
    }
    window.cnmiPerf.text(status,message||'สถิติอัปเดตอัตโนมัติ');
  }

  function optimisticSync(){
    if(!target())return;
    if(!baseline||baseline.key!==monthKey()){
      baseline=null;
      if(!capture(true)){scheduleCapture();return;}
    }
    decorateStatus('กำลังอัปเดตสถิติ…');
    try{window.cnmiV278?.refreshAdminPositionStats?.();}catch(err){console.warn(VERSION,'refresh month stats',err);}
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      try{window.cnmiV470?.enhance?.();}catch(_){}
      const list=cards();if(list.length<4)return;
      const currentMonthZone=zoneSnapshot(list[0]?.querySelector('.v278-zone-table'));
      const currentMonthDetail=detailSnapshot(list[1]?.querySelector('.v278-position-detail-table'));
      applyZoneDelta(list[2]?.querySelector('.v278-zone-table'),currentMonthZone);
      applyDetailDelta(list[3]?.querySelector('.v278-position-detail-table'),currentMonthDetail);
      updateLifetimeBadge(currentMonthZone);
      decorateStatus('อัปเดตแล้ว · ไม่ต้องรีเฟรช');
    }));
    scheduleVerify();
  }

  function scheduleSync(delay=40){
    clearTimeout(syncTimer);
    syncTimer=setTimeout(optimisticSync,delay);
  }
  function scheduleCapture(delay=120,attempt=0){
    clearTimeout(captureTimer);
    captureTimer=setTimeout(()=>{
      if(!target())return;
      if(!capture(true)&&attempt<8)scheduleCapture(Math.min(2000,250*(attempt+1)),attempt+1);
    },delay);
  }
  function scheduleVerify(){
    clearTimeout(verifyTimer);
    verifyTimer=setTimeout(async()=>{
      if(!target()||verifying)return;
      verifying=true;
      decorateStatus('กำลังตรวจยอดกับฐานข้อมูล…');
      try{
        await window.cnmiV278?.loadLifetimePositions?.(true);
        setTimeout(()=>{
          try{window.cnmiV470?.enhance?.();}catch(_){}
          baseline=null;
          capture(true);
          decorateStatus('อัปเดตแล้ว · ไม่ต้องรีเฟรช');
        },180);
      }catch(err){
        console.warn(VERSION,'lifetime revalidate',err);
        decorateStatus('อัปเดตจากหน้าจอแล้ว');
      }finally{verifying=false;}
    },1800);
  }

  const style=document.createElement('style');
  style.id='v473-position-stats-live-sync-style';
  style.textContent=`
    .v473-live-status{display:inline-flex;align-items:center;margin-left:8px;padding:3px 7px;border:1px solid #bbf7d0;border-radius:999px;background:#f0fdf4;color:#166534;font-size:8px;font-weight:800;white-space:nowrap}
    @media(max-width:820px){.v473-live-status{font-size:7px;padding:3px 6px;margin-left:4px}}
  `;
  document.head.appendChild(style);

  const root=document.getElementById('pageContent')||document.body;
  window.cnmiPerf.observe("patch-v473-position-stats-live-sync.js",mutations=>{
    if(!target())return;
    let saved=false,statsChanged=false;
    for(const m of mutations){
      if(m.type==='attributes'&&m.attributeName==='data-v290-save-state'){
        const cell=m.target;
        if(cell?.dataset?.v290SaveState==='saved'&&cell.matches?.('[data-v275-position-cell]'))saved=true;
      }
      if(m.type==='childList'&&[...(m.addedNodes||[])].some(node=>node?.nodeType===1&&(node.matches?.('.v278-admin-position-stats')||node.querySelector?.('.v278-admin-position-stats'))))statsChanged=true;
    }
    if(saved)scheduleSync(30);
    else if(statsChanged&&!baseline)scheduleCapture(140);
  }).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-v290-save-state']});

  document.addEventListener('change',event=>{
    if(!target())return;
    if(event.target?.matches?.('[data-v281-show-zero]'))setTimeout(()=>{
      const list=cards();
      syncZeroColumns(list[1]?.querySelector('.v278-position-detail-table'));
      syncZeroColumns(list[3]?.querySelector('.v278-position-detail-table'));
    },0);
  },true);

  document.addEventListener('DOMContentLoaded',()=>scheduleCapture(250),{once:true});
  setTimeout(()=>scheduleCapture(300),0);

  window.cnmiV473={sync:optimisticSync,capture:()=>capture(true),version:VERSION};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v473-position-stats-live-sync.js", error); }
;

/* Original source: patch-v474-clerk-rule-room-unification.js */
try {
/* CNMI Staff Planner V474
 * Clerk-aware daytime position rules + unified real-room display.
 *
 * Goals
 * 1) Treat staff_type = เคิก / Clerk / ธุรการ as Clerk consistently.
 * 2) Understand generic rules such as:
 *      - Clerk
 *      - MT / Clerk
 *      - MT / Clerk ที่ผ่านการฝึก
 *    without relying on a person's nickname.
 * 3) For Clerk positions that explicitly say "ผ่านการฝึก", require an explicit
 *    per-person eligibility record before auto/manual candidate filtering accepts them.
 * 4) Show the same 4 real-room groups on Position Management:
 *      Specimen & Issue / Blood Bank / Component Prep / Donor Room
 *    while keeping the stored legacy zone value unchanged for backward compatibility.
 *
 * No Supabase schema changes.
 */
(function(){
  'use strict';
  const VERSION='V474_CLERK_RULE_ROOM_UNIFICATION';
  if(window.__CNMI_V474_CLERK_RULE_ROOM_UNIFICATION__) return;
  window.__CNMI_V474_CLERK_RULE_ROOM_UNIFICATION__=true;

  function S(){try{return state||window.state||{};}catch(_){return window.state||{};}}
  function txt(v){return String(v==null?'':v).trim();}
  function norm(v){return txt(v).toLowerCase().replace(/[^a-z0-9ก-๙]+/g,'');}
  function currentPage(){return txt(S()?.page);}
  function isAdminMode(){
    try{return !!isAdmin();}catch(_){return txt(S()?.profile?.role).toLowerCase()==='admin';}
  }

  function staffType(staff){return txt(staff?.staff_type||staff?.type||staff?.staffType);}
  function isClerk(staff){
    const t=staffType(staff).toLowerCase();
    return t==='เคิก'||t==='clerk'||t.includes('clerk')||t.includes('ธุรการ')||t.includes('เสมียน');
  }
  function isMT(staff){
    const t=staffType(staff).toLowerCase();
    return t==='mt'||/(^|[^a-z])mt([^a-z]|$)/i.test(staffType(staff))||t.includes('นักเทคนิคการแพทย์');
  }

  function hasClerkToken(rule){
    const r=txt(rule).toLowerCase();
    return r.includes('clerk')||r.includes('เคิก')||r.includes('ธุรการ')||r.includes('เสมียน');
  }
  function hasMTToken(rule){
    const r=txt(rule);
    return /(^|[^A-Za-z])MT([^A-Za-z]|$)/i.test(r)||r.includes('นักเทคนิคการแพทย์');
  }

  const previousRuleOk=window.positionRuleOk||(typeof positionRuleOk==='function'?positionRuleOk:null);
  function ruleOk474(staff,rule){
    if(!staff) return false;
    const raw=txt(rule);
    if(!raw) return previousRuleOk?!!previousRuleOk(staff,rule):true;
    const mt=hasMTToken(raw);
    const clerk=hasClerkToken(raw);

    // Generic modern rules use profession, not nickname.
    if(mt&&clerk) return isMT(staff)||isClerk(staff);
    if(clerk&&!mt) return isClerk(staff);

    // Keep explicit MT-only semantics deterministic.
    if(mt&&(/เท่านั้น/.test(raw)||/only/i.test(raw))) return isMT(staff);

    // Preserve legacy special-name rules and any other established behavior.
    return previousRuleOk?!!previousRuleOk(staff,rule):true;
  }
  try{window.positionRuleOk=positionRuleOk=ruleOk474;}catch(_){window.positionRuleOk=ruleOk474;}

  function eligibilityKey(row){return txt(row?.eligibility_code||row?.code||row?.position_code);}
  function explicitEligibility(staff,key){
    const sid=txt(staff?.id); const k=txt(key);
    if(!sid||!k) return null;
    const rec=(S()?.positionEligibility||[]).find(x=>txt(x?.staff_id)===sid&&txt(x?.position_code)===k);
    return rec?!!rec.is_eligible:null;
  }

  const previousCandidateOk=window.positionCandidateOk||(typeof positionCandidateOk==='function'?positionCandidateOk:null);
  function candidateOk474(staff,row,date){
    if(previousCandidateOk&&!previousCandidateOk(staff,row,date)) return false;
    const rule=txt(row?.main_rule);
    // "ผ่านการฝึก" is meaningful for Clerk: do not assume every Clerk is trained.
    if(isClerk(staff)&&/ผ่านการฝึก/.test(rule)){
      const explicit=explicitEligibility(staff,eligibilityKey(row));
      return explicit===true;
    }
    return true;
  }
  try{window.positionCandidateOk=positionCandidateOk=candidateOk474;}catch(_){window.positionCandidateOk=candidateOk474;}

  const GROUPS=[
    {id:'specimen-issue',label:'Specimen & Issue',thai:'รับสิ่งส่งตรวจ / จ่ายส่วนประกอบโลหิต'},
    {id:'blood-bank',label:'Blood Bank',thai:'ตรวจ Donor / Immunohematology และเคสยาก'},
    {id:'component-prep',label:'Component Prep',thai:'เตรียมส่วนประกอบโลหิต'},
    {id:'donor-room',label:'Donor Room',thai:'ห้องบริจาคโลหิต'},
    {id:'other',label:'อื่นๆ',thai:'ตำแหน่งอื่น'}
  ];
  function groupInfo(id){return GROUPS.find(g=>g.id===id)||GROUPS[GROUPS.length-1];}
  function roomGroup(code){
    const raw=txt(code),k=norm(raw);
    if(!raw) return 'other';
    if(/(?:^|[-_\s])NAT(?:$|[-_\s\d])/i.test(raw)) return 'blood-bank';
    // Preferred: Admin's explicitly saved real-room choice in Slot template JSON.
    // Only normal-day set matching the current staff count is consulted.
    try{
      const cfg=window.cnmiV224?.currentConfigs?.();
      const n=Number(window.cnmiV231?.getBaseSlotCount231?.()||S()?.baseSlotCountV231||13);
      const rows=cfg?.day?.[n]||cfg?.day?.[String(n)]||[];
      const match=Array.isArray(rows)?rows.find(r=>norm(r?.code||r?.position_code)===k):null;
      const explicit=txt(match?.room_group||match?.zone);
      const mapped={'Specimen & Issue':'specimen-issue','Component Prep':'component-prep','Donor Room':'donor-room'};
      if(mapped[explicit]) return mapped[explicit];
      // The legacy 'Blood Bank' value is ambiguous for older BB slots. The
      // explicit room_group field removes that ambiguity when newly saved.
      if(txt(match?.room_group)==='Blood Bank') return 'blood-bank';
    }catch(_){ }
    if(/(?:^|[-_\s])NAT(?:$|[-_\s\d])/i.test(raw)) return 'blood-bank';
    if(/^dr-/i.test(raw)) return 'donor-room';
    if(k==='bbmanual1'||k==='bbmanual2') return 'blood-bank';
    if(k==='bbmanual3'||k==='bbmanual4') return 'component-prep';
    if(k==='bbreport'||k==='bbreport1'||k==='bbreport2'||k==='bbapprove'||k==='bbstockissue'||k==='bbsupport') return 'specimen-issue';
    return /^bb-/i.test(raw)?'specimen-issue':'other';
  }

  // Publish a single authoritative helper for later patches/debugging.
  window.cnmiRoomGroupV474={version:VERSION,roomGroup,groups:GROUPS.slice(),isClerk,isMT,ruleOk:ruleOk474};
  try{if(window.cnmiV470) window.cnmiV470.roomGroup=roomGroup;}catch(_){ }
  try{if(window.cnmiV471) window.cnmiV471.roomGroup=roomGroup;}catch(_){ }

  function headerIndex(table,label){
    const row=table?.tHead?.rows?.[0]||table?.rows?.[0];
    if(!row) return -1;
    return Array.from(row.cells||[]).findIndex(c=>txt(c.textContent)===label||txt(c.textContent).includes(label));
  }
  function codeFromCell(cell){
    if(!cell) return '';
    return txt(cell.querySelector('b')?.textContent||cell.firstElementChild?.textContent||cell.textContent).split('\n')[0];
  }

  function decorateManagementTable(table){
    if(!table) return;
    const codeIdx=headerIndex(table,'ตำแหน่ง');
    let zoneIdx=headerIndex(table,'ห้อง/กลุ่มงาน');
    if(zoneIdx<0) zoneIdx=headerIndex(table,'โซน');
    const ruleIdx=headerIndex(table,'ผู้ปฏิบัติหลัก');
    if(codeIdx<0||zoneIdx<0||ruleIdx<0) return;

    const head=table.tHead?.rows?.[0]||table.rows?.[0];
    window.cnmiPerf.text(head?.cells?.[zoneIdx],'ห้อง/กลุ่มงาน');

    const bodies=table.tBodies?.length?Array.from(table.tBodies):[];
    bodies.forEach(body=>Array.from(body.rows||[]).forEach(row=>{
      const code=codeFromCell(row.cells?.[codeIdx]);
      const cell=row.cells?.[zoneIdx];
      if(!code||!cell) return;
      if(!cell.dataset.v474LegacyZone) cell.dataset.v474LegacyZone=cell.dataset.v470SystemZone||txt(cell.textContent);
      const id=roomGroup(code),g=groupInfo(id);
      cell.dataset.v474Group=id;
      const pill=cell.querySelector('.v474-room-pill');
      if(pill?.dataset.v474Group===id&&pill.textContent===g.label)return;
      window.cnmiPerf.html(cell,`<span class="v474-room-pill" data-v474-group="${id}" title="${g.thai} · ค่าโซนเดิม: ${cell.dataset.v474LegacyZone||'-'}">${g.label}</span>`);
    }));
  }

  function decoratePositionManagement(){
    if(currentPage()!=='positionManagement'||!isAdminMode()) return;
    const root=document.getElementById('pageContent')||document;
    root.querySelectorAll('table').forEach(decorateManagementTable);

    // Replace/refresh the explanatory line so it matches the actual display.
    root.querySelectorAll('.v470-room-note').forEach(n=>{
      window.cnmiPerf.html(n,'<b>ห้อง/กลุ่มงานที่ใช้:</b> Specimen &amp; Issue · Blood Bank · Component Prep · Donor Room <span class="muted">(แสดงตาม Code ตำแหน่ง โดยยังคงค่าโซนเดิมในฐานข้อมูลเพื่อไม่กระทบระบบเก่า)</span>');
    });
  }

  function decorateRuleHints(){
    if(currentPage()!=='positionManagement'||!isAdminMode()) return;
    const root=document.getElementById('pageContent')||document;
    const notes=root.querySelectorAll('.v474-rule-note');
    if(notes.length) return;
    const card=root.querySelector('.v224-slot-crud-card');
    if(!card) return;
    const note=document.createElement('div');
    note.className='notice soft-notice compact v474-rule-note';
    note.innerHTML='<b>การตีความผู้ปฏิบัติหลัก:</b> Clerk = เจ้าหน้าที่ประเภทเคิกทุกคน • MT / Clerk = ทำได้ทั้ง MT และเคิก • ถ้ามีคำว่า “ผ่านการฝึก” เคิกต้องถูกเปิดสิทธิ์เฉพาะบุคคลของตำแหน่งนั้นก่อน';
    const roomNote=card.querySelector('.v470-room-note');
    if(roomNote) roomNote.insertAdjacentElement('afterend',note);
    else card.querySelector('.table-wrap')?.insertAdjacentElement('beforebegin',note);
  }

  let queued=false;
  function queue(){
    if(queued||currentPage()!=='positionManagement') return; queued=true;
    requestAnimationFrame(()=>{queued=false;decoratePositionManagement();decorateRuleHints();});
  }
  document.addEventListener('DOMContentLoaded',queue,{once:true});
  document.addEventListener('click',()=>setTimeout(queue,0),true);
  document.addEventListener('change',()=>setTimeout(queue,0),true);
  const observer=window.cnmiPerf.observe("patch-v474-clerk-rule-room-unification.js",queue);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  setTimeout(queue,250);
  setTimeout(queue,900);

  const style=document.createElement('style');
  style.id='cnmi-v474-clerk-room-unification-style';
  style.textContent=`
    .v474-room-pill{display:inline-flex;align-items:center;min-height:24px;padding:4px 9px;border-radius:999px;border:1px solid #d8e2ec;font-size:10px;font-weight:850;white-space:nowrap;color:#274157}
    .v474-room-pill[data-v474-group="specimen-issue"]{background:#e8f2ff;border-color:#bfdbfe}
    .v474-room-pill[data-v474-group="blood-bank"]{background:#fff3d9;border-color:#fde68a}
    .v474-room-pill[data-v474-group="component-prep"]{background:#f2eaff;border-color:#ddd6fe}
    .v474-room-pill[data-v474-group="donor-room"]{background:#e8f8ee;border-color:#bbf7d0}
    .v474-room-pill[data-v474-group="other"]{background:#f8fafc;border-color:#cbd5e1}
    .v474-rule-note{margin:6px 0!important;border-color:#bae6fd!important;background:#f0f9ff!important;color:#0c4a6e!important}
    @media(max-width:820px){.v474-room-pill{font-size:9px;padding:3px 7px}}
  `;
  document.head.appendChild(style);

  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v474-clerk-rule-room-unification.js", error); }
;

/* Original source: patch-v475-position-management-clean-hints.js */
try {
/* CNMI Staff Planner V475
 * Clean Position Management helper text.
 *
 * Keep only the useful room-group summary and remove the long technical/rule
 * explanation bars from the main screen. The actual "ผู้ปฏิบัติหลัก" values
 * remain visible in each position row.
 *
 * No Supabase/schema changes.
 */
(function(){
  'use strict';
  const VERSION='V475_POSITION_MANAGEMENT_CLEAN_HINTS';
  if(window.__CNMI_V475_POSITION_MANAGEMENT_CLEAN_HINTS__) return;
  window.__CNMI_V475_POSITION_MANAGEMENT_CLEAN_HINTS__=true;

  const style=document.createElement('style');
  style.id='cnmi-v475-position-management-clean-hints-style';
  style.textContent=`
    /* V474's profession explanation is useful as implementation guidance,
       but it is too verbose for the daily Admin screen. */
    .v474-rule-note{display:none!important;}

    /* Keep one concise room-group line only; hide legacy/technical wording. */
    .v470-room-note .muted{display:none!important;}
    .v470-room-note{
      margin:4px 0!important;
      padding:5px 10px!important;
      min-height:0!important;
      font-size:11px!important;
      line-height:1.25!important;
      border-radius:9px!important;
      background:#f7fbff!important;
      border-color:#d9eaf7!important;
      color:#34536b!important;
    }
    .v470-room-note b{font-weight:800!important;}

    @media(max-width:820px){
      .v470-room-note{font-size:10px!important;padding:5px 8px!important;}
    }
  `;
  document.head.appendChild(style);

  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`[${VERSION}] loaded`);
})();

} catch (error) { console.error("[v569] patch-v475-position-management-clean-hints.js", error); }
;

/* Original source: patch-v476-position-stats-regular-start-gate.js */
try {
/* CNMI Staff Planner V476
   Position statistics respect daily_position_start_date.
   - Rows before a staff member's "เริ่มเป็นตัวจริง/จัดตำแหน่งกลางวัน" date remain historical/training data.
   - Those pre-start rows do NOT count in monthly or cumulative Admin position statistics.
   - From the effective date onward, counts begin normally.
   - Does not delete or modify daily_positions rows in Supabase.
*/
(function(){
  'use strict';
  const VERSION='V476_POSITION_STATS_REGULAR_START_GATE';
  if(window.__CNMI_V476_POSITION_STATS_REGULAR_START_GATE__) return;
  window.__CNMI_V476_POSITION_STATS_REGULAR_START_GATE__=true;

  let timer=null;
  let running=false;
  let lifetimeRowsCache=null;

  function S(){try{return state||window.state||{};}catch(_){return window.state||{};}}
  function normDate(v){const s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
  function normId(v){return String(v==null?'':v);}
  function page(){return String(S()?.page||'');}
  function isAdminSafe(){try{return !!isAdmin();}catch(_){return String(S()?.profile?.role||'').toLowerCase()==='admin';}}
  function text(el){return String(el?.textContent||'').trim();}
  function num(v){const n=Number(String(v??'').replace(/,/g,'').trim());return Number.isFinite(n)?n:0;}
  function monthKey(){const k=String(S()?.positionMonthKey||S()?.monthKey||new Date().toISOString().slice(0,7));return /^\d{4}-\d{2}$/.test(k)?k:new Date().toISOString().slice(0,7);}
  function personById(id){return (S()?.staff||[]).find(p=>normId(p?.id)===normId(id))||null;}
  function staffName(p){return p?(p.nickname||p.full_name||p.email||'-'):'-';}
  function startDate(p){return normDate(p?.daily_position_start_date||'');}
  function countable(row){
    if(!row?.position_code) return false;
    const d=normDate(row?.work_date),p=personById(row?.staff_id),start=startDate(p);
    if(!d) return false;
    return !start || d>=start;
  }
  function activeStaff(){
    return (S()?.staff||[]).filter(p=>{
      const raw=Object.prototype.hasOwnProperty.call(p||{},'is_active')?p.is_active:p?.active;
      const inactive=raw===false||['false','0','no','off','ปิด'].includes(String(raw??'').trim().toLowerCase());
      return !inactive&&String(p?.staff_type||'').trim()!=='แพทย์'&&!p?.maternity_status;
    });
  }
  function personByRow(row){
    const label=text(row?.cells?.[0]);
    if(!label)return null;
    return activeStaff().find(p=>{
      const names=[p?.nickname,p?.full_name,p?.email].filter(Boolean).map(x=>String(x).trim());
      return names.some(n=>label===n||label.startsWith(n+' ')||label.includes(n));
    })||null;
  }
  function roomBucket(row){
    const code=String(row?.position_code||'').trim().toUpperCase();
    const zone=String(row?.zone||'').trim().toLowerCase();
    if(zone.includes('ออกหน่วย')||row?.is_outing===true)return 'outing';
    if(code.startsWith('DR-'))return 'donor';
    if(code.startsWith('BB-'))return 'bb';
    if(zone.includes('donor')||zone.includes('บริจาค'))return 'donor';
    return 'bb';
  }
  function rowsForPerson(rows,p){return (rows||[]).filter(r=>normId(r?.staff_id)===normId(p?.id)&&countable(r));}
  function setCell(cell,value){
    if(!cell)return;
    const v=Math.max(0,Math.round(Number(value)||0));
    if(text(cell)!==String(v))cell.textContent=String(v);
    if(cell.dataset?.v470Group){
      cell.classList.toggle('v470-never',v===0);
      cell.title=v===0?'ยังไม่เคยอยู่ตำแหน่งนี้':'';
    }
  }
  function setTotal(cell,value){
    if(!cell)return;
    const v=Math.max(0,Math.round(Number(value)||0));
    if(num(cell.textContent)!==v)cell.innerHTML=`<b>${v}</b>`;
  }
  function decoratePersonCell(row,p){
    const cell=row?.cells?.[0],start=startDate(p);if(!cell)return;
    let badge=cell.querySelector('.v476-start-badge');
    const key=monthKey();
    if(start&&`${key}-01`<start){
      if(!badge){badge=document.createElement('small');badge.className='v476-start-badge';cell.appendChild(badge);}
      const [y,m,d]=start.split('-');
      window.cnmiPerf.text(badge,`เริ่มนับ ${Number(d)}/${Number(m)}/${Number(y)+543}`);
      cell.title='ช่วงก่อนวันเริ่มเป็นตัวจริงเป็นช่วงฝึก/พี่เลี้ยง จึงไม่นับสถิติตำแหน่ง';
    }else if(badge){badge.remove();cell.removeAttribute('title');}
  }
  function updateZoneTable(table,rows){
    if(!table?.tHead?.rows?.[0])return;
    [...(table.tBodies?.[0]?.rows||[])].forEach(row=>{
      const p=personByRow(row);if(!p)return;
      const own=rowsForPerson(rows,p),counts={bb:0,donor:0,outing:0};
      own.forEach(r=>counts[roomBucket(r)]++);
      const head=[...table.tHead.rows[0].cells].map(c=>text(c).toLowerCase());
      const idxBB=head.findIndex(x=>x==='bb');
      const idxDonor=head.findIndex(x=>x==='donor');
      const idxOut=head.findIndex(x=>x.includes('ออกหน่วย'));
      if(idxBB>0)setCell(row.cells[idxBB],counts.bb);
      if(idxDonor>0)setCell(row.cells[idxDonor],counts.donor);
      if(idxOut>0)setCell(row.cells[idxOut],counts.outing);
      setTotal(row.cells[row.cells.length-1],own.length);
      decoratePersonCell(row,p);
    });
  }
  function updateDetailTable(table,rows){
    if(!table?.tHead?.rows?.[0])return;
    const headers=[...table.tHead.rows[0].cells];
    const codes=headers.slice(1,-1).map(c=>String(c.dataset?.v470Code||text(c)).trim());
    [...(table.tBodies?.[0]?.rows||[])].forEach(row=>{
      const p=personByRow(row);if(!p)return;
      const own=rowsForPerson(rows,p),counts=new Map();
      own.forEach(r=>{const c=String(r?.position_code||'').trim();counts.set(c,(counts.get(c)||0)+1);});
      let total=0;
      codes.forEach((code,i)=>{const v=counts.get(code)||0;total+=v;setCell(row.cells[i+1],v);});
      setTotal(row.cells[row.cells.length-1],total);
      decoratePersonCell(row,p);
    });
  }
  function updateBadge(rows){
    const heading=document.querySelector('.v278-admin-position-stats .v278-stats-heading');
    if(!heading)return;
    const badge=[...(heading.querySelectorAll('.badge')||[])].find(el=>text(el).includes('ข้อมูลสะสม'));
    if(!badge)return;
    const count=(rows||[]).filter(countable).length;
    window.cnmiPerf.text(badge,`ข้อมูลสะสม ${count.toLocaleString('th-TH')} รายการ`);
    badge.title='ไม่นับตำแหน่งที่เกิดก่อนวันเริ่มเป็นตัวจริง/จัดตำแหน่งกลางวันของเจ้าหน้าที่';
  }
  async function getLifetimeRows(){
    try{
      const rows=await window.cnmiV278?.loadLifetimePositions?.(false);
      if(Array.isArray(rows))lifetimeRowsCache=rows;
    }catch(e){console.warn(VERSION,'lifetime rows',e);}
    return lifetimeRowsCache||[];
  }
  async function apply(){
    if(running||page()!=='positionMonth'||!isAdminSafe())return;
    const stats=document.querySelector('.v278-admin-position-stats');if(!stats)return;
    running=true;
    try{
      const key=monthKey();
      let monthRows=(S()?.positions||[]).filter(r=>normDate(r?.work_date).startsWith(key));
      try{monthRows=window.cnmiV272?.operationalRows?.(monthRows)||monthRows;}catch(_){ }
      const lifeRows=await getLifetimeRows();
      if(page()!=='positionMonth'||key!==monthKey()||!stats.isConnected)return;
      const cards=[...stats.querySelectorAll('.v278-position-stat-card')];
      if(cards[0])updateZoneTable(cards[0].querySelector('.v278-zone-table'),monthRows);
      if(cards[1])updateDetailTable(cards[1].querySelector('.v278-position-detail-table'),monthRows);
      if(cards[2])updateZoneTable(cards[2].querySelector('.v278-zone-table'),lifeRows);
      if(cards[3])updateDetailTable(cards[3].querySelector('.v278-position-detail-table'),lifeRows);
      updateBadge(lifeRows);
      stats.dataset.v476Gated=key;
    }finally{running=false;}
  }
  function schedule(delay=60){if(page()!=='positionMonth')return;clearTimeout(timer);timer=setTimeout(()=>apply(),delay);}

  function wrapApi(){
    const api=window.cnmiV278;if(!api||api.__v476Wrapped)return false;
    const oldRefresh=api.refreshAdminPositionStats;
    if(typeof oldRefresh==='function')api.refreshAdminPositionStats=function(){const r=oldRefresh.apply(this,arguments);schedule(40);return r;};
    const oldLoad=api.loadLifetimePositions;
    if(typeof oldLoad==='function')api.loadLifetimePositions=async function(){const r=await oldLoad.apply(this,arguments);if(Array.isArray(r))lifetimeRowsCache=r;/* Do not schedule from the read initiated by apply() itself. */if(!running)schedule(30);return r;};
    api.__v476Wrapped=true;
    return true;
  }

  const style=document.createElement('style');
  style.id='v476-position-stats-regular-start-style';
  style.textContent=`
    .v476-start-badge{display:inline-flex;margin-left:5px;padding:2px 5px;border-radius:999px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-size:7px;font-weight:850;white-space:nowrap;vertical-align:middle}
    @media(max-width:820px){.v476-start-badge{font-size:6.5px;padding:2px 4px;margin-left:3px}}
  `;
  document.head.appendChild(style);

  const root=document.getElementById('pageContent')||document.body;
  window.cnmiPerf.observe("patch-v476-position-stats-regular-start-gate.js",muts=>{
    if(page()!=='positionMonth')return;
    const relevant=muts.some(m=>[...(m.addedNodes||[])].some(n=>n?.nodeType===1&&(n.matches?.('.v278-admin-position-stats')||n.querySelector?.('.v278-admin-position-stats'))));
    if(relevant)schedule(80);
  }).observe(root,{subtree:true,childList:true});

  document.addEventListener('change',e=>{
    if(e.target?.matches?.('[data-v275-position-select],#positionMonthInput'))schedule(120);
  },true);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(80);});

  let tries=0;const hook=setInterval(()=>{tries++;if(wrapApi()||tries>40){clearInterval(hook);schedule(120);}},100);
  window.addEventListener('load',()=>{wrapApi();schedule(160);},{once:true});
  setTimeout(()=>{wrapApi();schedule(160);},0);

  window.cnmiV476={version:VERSION,apply,countable,startDate};
  window.cnmiPerf.bootLog("app-bundle-v569-08.js",`${VERSION} loaded`);
})();

} catch (error) { console.error("[v569] patch-v476-position-stats-regular-start-gate.js", error); }
;

