/* v703: Excel-first daily trainee assignments. Existing monthly matrices remain authoritative.
   Directory visibility is dated; changing future visibility never deletes earlier saved cells. */
(function(global){'use strict';
  if(global.cnmiV703)return;
  const VERSION='v703', TABLE='cnmi_training_daily_v703', DIR='manual_trainee_directory';
  const cache={month:'',rows:[],directory:[],plans:[],mentors:[],audit:[],loaded:false,error:'',loading:null,stamp:0};
  const ui={editing:''};
  const dateTime=x=>{if(!x)return '—';const d=new Date(x);return Number.isNaN(d.getTime())?'—':d.toLocaleString('th-TH',{timeZone:'Asia/Bangkok',dateStyle:'short',timeStyle:'medium'});};
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iso=x=>String(x||'').slice(0,10), keyMonth=x=>/^\d{4}-\d{2}$/.test(String(x))?String(x):new Date().toLocaleDateString('sv-SE').slice(0,7);
  const bounds=m=>{m=keyMonth(m);const [y,n]=m.split('-').map(Number);return {first:m+'-01',last:m+'-'+String(new Date(y,n,0).getDate()).padStart(2,'0')};};
  const overlap=(a,b,c,d)=>String(a)<=String(d)&&String(c)<=String(b);
  const st=()=>{try{return state}catch(_){return global.state||{}}};
  const db=()=>{try{return sb}catch(_){return global.sb||null}};
  const admin=()=>{try{return isAdmin()}catch(_){return st()?.profile?.role==='admin'}};
  const actor=()=>String(st()?.profile?.id||'');
  const staff=()=>Array.isArray(st()?.staff)?st().staff:[];
  const staffName=id=>{const p=staff().find(x=>String(x.id)===String(id));return p?.nickname||p?.full_name||p?.name||'ไม่พบชื่อ';};
  const actorName=id=>{if(!id)return '—';const p=staff().find(x=>String(x.id)===String(id)||String(x.user_id)===String(id));return p?.nickname||p?.full_name||p?.name||'ไม่พบชื่อผู้บันทึก';};
  const identity=d=>d.trainee_staff_id?`staff:${d.trainee_staff_id}`:`directory:${d.id}`;
  const dayMap=()=>new Map(cache.rows.map(x=>[x.trainee_key+'|'+iso(x.work_date),x]));
  const roomForCode=code=>global.cnmiV700?.roomForCode?.(code)||'';
  const roomName=code=>global.cnmiV700?.labelRoom?.(code)||code||'-';
  const isLeave=(id,day)=>!!id&&!!global.cnmiV700?.isOnLeave?.(id,day);
  const directoryMatch=k=>cache.directory.find(d=>identity(d)===k);
  function visibleAt(row,day){
    if(!row)return false;
    if(row.visible_from&&day<iso(row.visible_from))return false;
    if(row.visible_until&&day>iso(row.visible_until))return false;
    // Historical entries without an explicit range preserve the old behavior until the user sets dates.
    if(!row.visible_from&&!row.visible_until&&row.active===false)return false;
    return true;
  }
  function savedAt(key,day){return cache.rows.some(r=>r.trainee_key===key&&iso(r.work_date)===day)||
    cache.plans.some(p=>p.active!==false&&p.trainee_key===key&&iso(p.start_date)<=day&&day<=iso(p.end_date));}
  function readyFor(month){return cache.loaded&&cache.month===keyMonth(month)&&cacheOwner===owner()}
  function monthTrainees(month){
    if(!readyFor(month))return [];
    const b=bounds(month),m=new Map();
    const append=(k,label,type,id)=>{if(!k||!label||m.has(k))return;
      m.set(k,{identity:k,label,type:type==='intern'?'intern':'new_staff',staffId:id||'',source:'v703'});};
    for(const row of cache.directory){const k=identity(row),nm=row.trainee_staff_id?staffName(row.trainee_staff_id):row.trainee_name;
      const datesVisible=overlap(iso(row.visible_from)||'0001-01-01',iso(row.visible_until)||'9999-12-31',b.first,b.last)&&
        (row.active!==false||!!row.visible_from||!!row.visible_until);
      const saved=cache.rows.some(r=>r.trainee_key===k)||cache.plans.some(p=>p.active!==false&&p.trainee_key===k);
      if(datesVisible||saved)append(k,nm,row.trainee_type,row.trainee_staff_id);
    }
    // Plans created in v700 still appear in historical months even if their directory was later hidden.
    for(const p of cache.plans){if(p.active===false)continue;
      const d=directoryMatch(p.trainee_key);append(p.trainee_key,d?.trainee_staff_id?staffName(d.trainee_staff_id):p.trainee_label,p.trainee_type,d?.trainee_staff_id||(p.trainee_key.startsWith('staff:')?p.trainee_key.slice(6):''));}
    return [...m.values()].sort((a,b)=>a.label.localeCompare(b.label,'th'));
  }
  function dayRecord(key,day){
    const row=cache.rows.find(r=>r.trainee_key===key&&iso(r.work_date)===day);
    if(row)return {...row,kind:'daily'};
    const plan=cache.plans.find(p=>p.trainee_key===key&&p.active!==false&&iso(p.start_date)<=day&&day<=iso(p.end_date));
    if(plan){const override=cache.mentors.find(x=>String(x.plan_id)===String(plan.id)&&iso(x.work_date)===day);
      return {mode:plan.phase==='training'?'training':'position',mentor_staff_id:override?override.mentor_staff_id:plan.default_mentor_staff_id,
        room_code:plan.room_code,kind:'v700-legacy'};}
    return null;
  }
  function dayVisible(item,day){
    const row=directoryMatch(item.identity);
    // A real position saved before registration must remain visible when viewing that old day.
    const oldPosition=!!item.staffId&&(st()?.positions||[]).some(p=>iso(p.work_date)===day&&String(p.staff_id)===String(item.staffId)&&p.position_code);
    return oldPosition||!!dayRecord(item.identity,day)||visibleAt(row,day);
  }
  function positionMentors(day,{exclude='',room=''}={}){
    let positions=(st()?.positions||[]).filter(p=>iso(p.work_date)===day&&p.staff_id&&p.position_code);
    // Same operational rows as the monthly matrix; never infer from the DOM.
    positions=global.cnmiV272?.operationalRows?.(positions)||positions;
    const seen=new Set(),items=[];
    for(const p of positions){
      const id=String(p.staff_id),actualRoom=roomForCode(p.position_code);
      if(id===String(exclude)||seen.has(id)||isLeave(id,day)||!actualRoom||(room&&actualRoom!==room))continue;
      seen.add(id);items.push({value:id,label:staffName(id)+' · '+String(p.position_code),room:actualRoom});
    }
    return items;
  }
  function mentorOptions(day,exclude='',selected='',room=''){
    // Existing room is historical data, not a filter on the next mentor selection.
    const items=positionMentors(day,{exclude});
    let html='<option value="">— เลือกพี่เลี้ยง —</option>';
    if(selected&&!items.some(x=>x.value===String(selected))){html+=`<option value="${esc(selected)}" selected>${esc(staffName(selected))} · ตรวจสอบตำแหน่ง/วันลา</option>`;}
    html+=items.map(x=>`<option value="${esc(x.value)}" ${String(selected)===x.value?'selected':''}>${esc(x.label)}</option>`).join('');
    return html;
  }
  function badgesForMentor(id,day){
    if(!id||!day||!readyFor(day.slice(0,7)))return '';
    const list=cache.rows.filter(r=>r.mode==='training'&&iso(r.work_date)===day&&String(r.mentor_staff_id)===String(id))
      .map(r=>({key:r.trainee_key,label:''}));
    // Old v700 plans remain visible until that particular date is saved in v703.
    for(const p of cache.plans){
      if(p.active===false||p.phase!=='training'||iso(p.start_date)>day||iso(p.end_date)<day||cache.rows.some(x=>x.trainee_key===p.trainee_key&&iso(x.work_date)===day))continue;
      const change=cache.mentors.find(x=>x.plan_id===p.id&&iso(x.work_date)===day);
      const mentor=change?change.mentor_staff_id:p.default_mentor_staff_id;
      if(String(mentor)===String(id))list.push({key:p.trainee_key,label:p.trainee_label});
    }
    return list.filter(r=>{const row=directoryMatch(r.key);return !(row?.trainee_staff_id&&isLeave(row.trainee_staff_id,day));})
      .map(r=>{const row=directoryMatch(r.key),label=row?(row.trainee_staff_id?staffName(row.trainee_staff_id):row.trainee_name):r.label||r.key;
        return `<small class="v703-mentor-badge">ดูแล: ${esc(label)}</small>`;}).join('');
  }
  const pendingLoads=new Map(),pendingEnsures=new Map(),failUntil=new Map();
  let requestedKey='',cacheOwner='';
  const owner=()=>String(st()?.profile?.id||'')+'|'+String(admin());
  function activeMonth(){const s=st(),p=s?.page;
    if(p==='positionMonth')return keyMonth(s.positionMonthKey||s.monthKey);
    if(p==='positionMonthView')return keyMonth(s.positionMonthViewKey||s.monthKey);
    if(p==='dashboard')return keyMonth(String(s.dashboardDateV443||s.dashboardDate||s.selectedDate||new Date().toLocaleDateString('sv-SE')).slice(0,7));
    if(p==='internManagement')return currentMonth();return '';
  }
  function load(month,{force=false}={}){
    const m=keyMonth(month),who=owner(),key=who+'|'+m;requestedKey=key;
    if(!force&&readyFor(m))return Promise.resolve(cache);
    if(pendingLoads.has(key))return pendingLoads.get(key);
    if(!db())return Promise.reject(new Error('ยังไม่เชื่อมต่อฐานข้อมูล'));
    const b=bounds(m);
    const promise=(async()=>{
      const [days,dir,plans,mentors]=await Promise.all([
        db().from(TABLE).select('*').gte('work_date',b.first).lte('work_date',b.last),
        db().from(DIR).select('*').order('created_at',{ascending:false}),
        db().from('cnmi_training_plans_v700').select('*').lte('start_date',b.last).gte('end_date',b.first),
        db().from('cnmi_training_mentors_v700').select('*').gte('work_date',b.first).lte('work_date',b.last)
      ]);
      // Keep the legacy directory fallback available if the daily v703 schema cannot be read.
      if(!dir.error&&requestedKey===key&&owner()===who&&st()){st().traineeDirectoryV273=dir.data||[];st().traineeDirectoryLoadedV273=true;}
      if(days.error)throw new Error('ยังไม่ติดตั้ง SQL v703 หรือสิทธิ์อ่านข้อมูลไม่ถูกต้อง: '+days.error.message);
      if(dir.error)throw new Error('ทะเบียนผู้ฝึก: '+dir.error.message);
      if(requestedKey!==key||owner()!==who)return cache;
      cache.rows=days.data||[];cache.directory=dir.data||[];cache.plans=plans.error?[]:(plans.data||[]);
      cache.mentors=mentors.error?[]:(mentors.data||[]);
      cache.month=m;cacheOwner=who;cache.loaded=true;cache.error='';cache.stamp=Date.now();failUntil.delete(key);
      if(st()){st().traineeDirectoryV273=cache.directory;st().traineeDirectoryLoadedV273=true;}
      return cache;
    })().catch(e=>{failUntil.set(key,Date.now()+30000);if(requestedKey===key&&owner()===who){cache.error=e.message||String(e);if(!readyFor(m))cache.loaded=false;}throw e;})
      .finally(()=>{pendingLoads.delete(key);if(cache.loading?.promise===promise)cache.loading=null;});
    pendingLoads.set(key,promise);cache.loading={month:m,promise};return promise;
  }
  function rerenderIfRelevant(month){const page=st()?.page;
    if(['positionMonth','positionMonthView','dashboard'].includes(page)&&readyFor(month)&&activeMonth()===month)
      try{global.renderPage?.();}catch(e){console.warn('[v709] render',e);}
  }
  function ensureMonth(month){const m=keyMonth(month),key=owner()+'|'+m;requestedKey=key;
    if(readyFor(m)||!st()?.profile)return Promise.resolve(cache);
    if(pendingEnsures.has(key))return pendingEnsures.get(key);
    if((failUntil.get(key)||0)>Date.now())return Promise.resolve(cache);
    const promise=load(m).then(v=>{rerenderIfRelevant(m);return v;}).catch(e=>{console.warn('[v709]',e.message);return cache;}).finally(()=>pendingEnsures.delete(key));
    pendingEnsures.set(key,promise);return promise;
  }
  function assertAdmin(){if(!admin())throw new Error('เฉพาะ Admin เท่านั้น');if(!db())throw new Error('ไม่พบ Supabase');}
  function staffTraineeId(key){return key.startsWith('staff:')?key.slice(6):'';}
  async function saveTraining(key,day,mentorId){
    assertAdmin();const item=directoryMatch(key),staffId=staffTraineeId(key);
    if(!item)throw new Error('กรุณาเพิ่มชื่อในทะเบียนผู้ฝึกก่อน');
    if(staffId&&isLeave(staffId,day))throw new Error('ผู้ฝึกลาในวันนี้');
    if(!mentorId)throw new Error('กรุณาเลือกพี่เลี้ยง');
    if(staffId===String(mentorId))throw new Error('ไม่สามารถฝึกกับตัวเอง');
    const list=positionMentors(day,{exclude:staffId});const chosen=list.find(x=>String(x.value)===String(mentorId));
    if(!chosen){
      if(isLeave(mentorId,day))throw new Error('พี่เลี้ยงมีข้อมูลการลาในวันนั้น กรุณาเลือกคนอื่น');
      throw new Error('ไม่พบตำแหน่งจริงของพี่เลี้ยงในวันนั้น หรือยังไม่ระบุห้องของตำแหน่ง กรุณาตรวจสอบตาราง');
    }
    const current=dayRecord(key,day);
    if(current?.mode==='training'&&current?.room_code&&current.room_code!==chosen.room){
      if(!global.confirm('พี่เลี้ยงอยู่คนละห้องกับที่เคยบันทึก ต้องการย้ายห้องฝึกเฉพาะวันนี้หรือไม่?'))return false;
    }
    const r=await db().rpc('cnmi_v703_set_training_day',{p_trainee_key:key,p_work_date:day,p_mentor_staff_id:String(mentorId),p_room_code:chosen.room,p_updated_by:actor()});
    if(r.error)throw new Error(r.error.message);
    if(staffId&&st()){st().positions=(st().positions||[]).filter(p=>!(iso(p.work_date)===day&&String(p.staff_id)===String(staffId)));}
    await load(day.slice(0,7),{force:true});return true;
  }
  async function saveMode(key,day,mode){
    assertAdmin();if(!['position','none'].includes(mode))throw new Error('สถานะไม่ถูกต้อง');
    const person=directoryMatch(key);if(!person)throw new Error('ไม่พบทะเบียนผู้ฝึก');
    if(person.trainee_type==='intern'&&mode==='position')throw new Error('Intern เป็นผู้รับการฝึกเท่านั้น');
    const payload={trainee_key:key,work_date:day,mode,mentor_staff_id:null,room_code:null,updated_by:actor(),updated_at:new Date().toISOString()};
    const r=await db().from(TABLE).upsert(payload,{onConflict:'trainee_key,work_date'});
    if(r.error)throw new Error(r.error.message);
    await load(day.slice(0,7),{force:true});return true;
  }
  async function saveDirectory({id='',kind='intern',staffId='',name='',from='',until='',note=''}){
    assertAdmin();if(!['intern','new_staff'].includes(kind))throw new Error('ประเภทไม่ถูกต้อง');
    if(kind==='intern'&&!name.trim())throw new Error('กรอกชื่อ Intern');
    if(kind==='new_staff'&&!staffId)throw new Error('เลือกเจ้าหน้าที่ใหม่');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(from))throw new Error('เลือกวันเริ่มแสดง');
    if(kind==='intern'&&!/^\d{4}-\d{2}-\d{2}$/.test(until))throw new Error('Intern ต้องระบุวันสิ้นสุดการแสดงชื่อ');
    if(until&&until<from)throw new Error('วันสิ้นสุดต้องไม่ก่อนวันเริ่ม');
    if(!id&&staffId&&cache.directory.some(d=>String(d.trainee_staff_id||'')===String(staffId)))throw new Error('เจ้าหน้าที่นี้อยู่ในทะเบียนแล้ว กดแก้ไขวันแสดงชื่อแทน');
    const payload={trainee_staff_id:kind==='new_staff'?staffId:null,trainee_name:kind==='intern'?name.trim():null,trainee_type:kind,
      visible_from:from,visible_until:until||null,note:String(note||''),updated_by:actor(),updated_at:new Date().toISOString()};
    if(!id){payload.active=true;payload.created_by=actor();}
    const r=id?await db().from(DIR).update(payload).eq('id',id):await db().from(DIR).insert(payload);
    if(r.error)throw new Error(r.error.message);
    await load(cache.month||from.slice(0,7),{force:true});return true;
  }
  const options=(list,selected)=>list.map(x=>`<option value="${esc(x.value)}" ${String(x.value)===String(selected)?'selected':''}>${esc(x.label)}</option>`).join('');
  function currentMonth(){return keyMonth(st()?.positionMonthKey||st()?.monthKey||new Date().toLocaleDateString('sv-SE').slice(0,7));}
  function directoryHtml(){const m=currentMonth(),b=bounds(m),editing=cache.directory.find(x=>String(x.id)===String(ui.editing));
    const kind=editing?.trainee_type||'intern';
    const from=iso(editing?.visible_from)||iso(editing?.created_at)||b.first,until=iso(editing?.visible_until)||(editing?'':b.last);
    const list=cache.directory.map(p=>{
      const n=p.trainee_staff_id?staffName(p.trainee_staff_id):p.trainee_name;
      const current=visibleAt(p,new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Bangkok'}));
      const person=staff().find(x=>String(x.id)===String(p.trainee_staff_id));
      return `<tr><td><b>${esc(n)}</b><small>${p.trainee_type==='intern'?'Intern':'น้องใหม่'}</small></td><td>${esc(iso(p.visible_from)||'เดิม')} – ${esc(iso(p.visible_until)||'ไม่กำหนด')}<small>${current?'อยู่ในช่วงแสดงชื่อ':'นอกช่วงแสดงชื่อ'}${p.trainee_type!=='intern'&&person?.daily_position_start_date?' · เริ่มจัดตำแหน่งจริง '+esc(iso(person.daily_position_start_date)):''}</small></td><td>${esc(dateTime(p.created_at))}<small>${esc(actorName(p.created_by))}</small></td><td>${esc(dateTime(p.updated_at))}<small>${esc(actorName(p.updated_by))}</small></td><td><button type="button" class="ghost-btn" data-v703-edit="${esc(p.id)}">แก้ไข</button></td></tr>`;
    });
    const listFor=kind=>list.filter((_,i)=>cache.directory[i].trainee_type===kind).join('')||'<tr><td colspan="5">ยังไม่มีรายชื่อ</td></tr>';
    const directoryTable=(kind,title)=>`<h3>${title}</h3><div class="v700-scroll"><table class="v700-table"><thead><tr><th>ชื่อ</th><th>ช่วงแสดงชื่อ</th><th>เพิ่มเมื่อ / โดย</th><th>แก้ล่าสุด / โดย</th><th></th></tr></thead><tbody>${listFor(kind)}</tbody></table></div>`;
    return `<section class="v703-settings" id="v703-directory-page"><div class="v703-settings-head"><h2>ทะเบียนผู้ฝึก</h2><button type="button" class="ghost-btn" data-page="positionMonth">กลับตาราง</button></div>
      ${cache.error?`<div class="v700-warning" role="alert">${esc(cache.error)}</div>`:''}
      <div class="v703-settings-grid"><form id="v703-directory-form" class="card v703-directory-form">
        <input type="hidden" name="id" value="${esc(editing?.id||'')}">
        <label>ประเภท<select name="kind" id="v703-kind">${options([{value:'intern',label:'Intern'},{value:'new_staff',label:'เจ้าหน้าที่ใหม่'}],kind)}</select></label>
        <label data-v703-intern-name ${kind==='new_staff'?'hidden':''}>ชื่อ Intern<input name="name" value="${esc(editing?.trainee_name||'')}" placeholder="ชื่อน้อง"></label>
        <label data-v703-staff-pick ${kind==='intern'?'hidden':''}>เลือกเจ้าหน้าที่<select name="staffId">${options([{value:'',label:'— เลือกเจ้าหน้าที่ —'},...staff().filter(p=>p.id&&p.staff_type!=='แพทย์').map(p=>({value:p.id,label:staffName(p.id)}))],editing?.trainee_staff_id)}</select></label>
        <div class="v703-dates"><label>เริ่มแสดง<input type="date" name="from" required value="${esc(from)}"></label><label>แสดงถึง<input type="date" name="until" value="${esc(until)}" ${kind==='intern'?'required':''}></label></div>
        <label>หมายเหตุ (ถ้ามี)<input name="note" value="${esc(editing?.note||'')}" placeholder="รุ่น / สังกัด"></label>
        <div class="v703-actions"><button type="submit" class="primary-btn">${editing?'บันทึก':'เพิ่มรายชื่อ'}</button>${editing?'<button type="button" class="ghost-btn" data-v703-cancel>ยกเลิก</button>':''}</div>
        <details class="v701-help-drawer"><summary>วิธีใช้</summary>ซ่อน Intern เดือนถัดไปโดยกำหนด “แสดงถึง” เป็นวันสุดท้ายของเดือนที่ต้องการให้เห็น เดือนก่อนหน้ายังคงแสดง รวมถึงวันที่บันทึกไว้แล้ว</details>
      </form><div class="card v703-directory-list">${directoryTable('intern','Intern')}${directoryTable('new_staff','เจ้าหน้าที่ใหม่')}</div></div>
      <details class="card v703-history"><summary>ประวัติทะเบียนผู้ฝึก · เพิ่มชื่อ / เปลี่ยนช่วงแสดงชื่อ / แก้ไข</summary>
        <p>แสดงข้อมูลก่อนและหลังแก้ไข ตั้งแต่ติดตั้ง SQL ประวัติทะเบียน v711 ไม่สร้างประวัติย้อนหลังจากการคาดเดา</p>
        <button type="button" class="ghost-btn" data-v711-directory-audit>ดูประวัติทะเบียน 50 รายการล่าสุด</button>
        <div data-v711-directory-history>เลือกดูประวัติเมื่อจำเป็น</div></details>
      <details class="card v703-history"><summary>ประวัติจัดพี่เลี้ยงและสถานะรายวัน</summary>
        <button type="button" class="ghost-btn" data-v703-audit-refresh>ดูประวัติ 50 รายการล่าสุด</button>
        <div data-v703-history-list>เลือกดูประวัติเมื่อจำเป็น</div></details>
    </section>`;
  }
  let directoryHistoryLoading=false;
  async function showDirectoryHistory(){
    if(!admin()||directoryHistoryLoading)return;
    const container=document.querySelector('[data-v711-directory-history]');if(!container)return;
    directoryHistoryLoading=true;container.textContent='กำลังโหลดประวัติทะเบียน…';
    try{
      const res=await db().from('cnmi_trainee_directory_audit_v711').select('*').order('changed_at',{ascending:false}).limit(50);
      if(res.error){container.textContent=['42P01','PGRST205'].includes(res.error.code)?'ยังไม่ได้ติดตั้ง SQL ประวัติทะเบียน v711 (วันเพิ่ม/แก้ล่าสุดยังดูได้ด้านบน)':'เปิดประวัติทะเบียนไม่ได้: '+res.error.message;return;}
      const describe=x=>x?`${x.trainee_type==='intern'?'Intern':'น้องใหม่'} · ${x.trainee_staff_id?staffName(x.trainee_staff_id):x.trainee_name||'—'} · ${iso(x.visible_from)||'ไม่กำหนด'} ถึง ${iso(x.visible_until)||'ไม่กำหนด'}${x.active===false?' · ปิดใช้งาน':''}${x.note?' · '+x.note:''}`:'—';
      const rows=(res.data||[]).map(x=>`<tr><td>${esc(dateTime(x.changed_at))}<small>${esc(actorName(x.actor_user_id))}</small></td><td>${esc(({INSERT:'เพิ่มชื่อ',UPDATE:'แก้ไข',DELETE:'ลบทะเบียน'})[x.operation]||x.operation)}</td><td>${esc(describe(x.previous_value))}</td><td>${esc(describe(x.next_value))}</td></tr>`).join('');
      container.innerHTML=`<div class="v700-scroll"><table class="v700-table"><thead><tr><th>วันเวลา / ผู้บันทึก</th><th>รายการ</th><th>ก่อนแก้</th><th>หลังแก้</th></tr></thead><tbody>${rows||'<tr><td colspan="4">ยังไม่มีประวัติหลังติดตั้ง SQL</td></tr>'}</tbody></table></div>`;
    }catch(e){container.textContent='เปิดประวัติทะเบียนไม่ได้: '+e.message;}finally{directoryHistoryLoading=false;}
  }
  async function showHistory(){
    const container=document.querySelector('[data-v703-history-list]');if(!container)return;
    container.textContent='กำลังโหลดประวัติ…';
    const res=await db().from('cnmi_training_daily_audit_v703').select('*').order('changed_at',{ascending:false}).limit(50);
    if(res.error){container.textContent='เปิดประวัติไม่ได้: '+res.error.message;return;}
    const rows=(res.data||[]).map(x=>{
      const n=x.next_value||{},o=x.previous_value||{},key=n.trainee_key||o.trainee_key||'',entry=directoryMatch(key),label=entry?(entry.trainee_staff_id?staffName(entry.trainee_staff_id):entry.trainee_name):key;
      const prev=o.mode==='training'?'ฝึกกับ '+staffName(o.mentor_staff_id):o.mode==='position'?'ตำแหน่งจริง':o.mode==='none'?'ว่าง':'—';
      const next=n.mode==='training'?'ฝึกกับ '+staffName(n.mentor_staff_id):n.mode==='position'?'ตำแหน่งจริง':n.mode==='none'?'ว่าง':'—';
      return `<tr><td>${esc(iso(n.work_date||o.work_date))}</td><td>${esc(label)}</td><td>${esc(prev)} → ${esc(next)}</td><td>${esc(dateTime(x.changed_at))}</td></tr>`;
    }).join('');
    container.innerHTML=`<div class="v700-scroll"><table class="v700-table"><thead><tr><th>วันที่จัด</th><th>ผู้ฝึก</th><th>รายการ</th><th>แก้เมื่อ</th></tr></thead><tbody>${rows||'<tr><td colspan="4">ยังไม่มีประวัติ v703</td></tr>'}</tbody></table></div>`;
  }
  function openDirectoryPage(){const host=document.getElementById('pageContent');if(!host)return false;
    if(!admin()){host.innerHTML='<div class="card">เมนูนี้สำหรับ Admin</div>';return true;}
    const title=document.getElementById('pageTitle');if(title)title.textContent='ทะเบียนผู้ฝึก';
    host.innerHTML=directoryHtml();const m=currentMonth();
    if(!readyFor(m)&&!(failUntil.get(owner()+'|'+m)>Date.now())){const node=host.firstElementChild;load(m).then(()=>{if(st()?.page==='internManagement'&&host.firstElementChild===node&&currentMonth()===m)host.innerHTML=directoryHtml();}).catch(()=>{if(st()?.page==='internManagement'&&host.firstElementChild===node)host.innerHTML=directoryHtml();});}
    return true;
  }
  function signal(msg,kind='error'){try{global.showToast?.(msg,{tone:kind})}catch(_){ }if(kind==='error')console.error('[v703]',msg);}
  // Capture only v703-owned controls: legacy handlers do not own these selectors.
  document.addEventListener('click',e=>{
    if(e.target?.closest?.('[data-v711-directory-audit]')){e.preventDefault();e.stopImmediatePropagation();showDirectoryHistory();return;}
    if(e.target?.closest?.('[data-v703-audit-refresh]')){e.preventDefault();e.stopImmediatePropagation();showHistory().catch(x=>signal(x.message));return;}
    const edit=e.target?.closest?.('[data-v703-edit]');if(edit){e.preventDefault();e.stopImmediatePropagation();ui.editing=edit.dataset.v703Edit;openDirectoryPage();return;}
    if(e.target?.closest?.('[data-v703-cancel]')){e.preventDefault();e.stopImmediatePropagation();ui.editing='';openDirectoryPage();}
  },true);
  document.addEventListener('change',e=>{
    if(e.target?.matches?.('#v703-kind')){const form=e.target.closest('form');const intern=e.target.value==='intern';
      form?.querySelector('[data-v703-intern-name]')?.toggleAttribute('hidden',!intern);
      form?.querySelector('[data-v703-staff-pick]')?.toggleAttribute('hidden',intern);
      const until=form?.querySelector('[name="until"]');if(until)until.required=intern;}
  },true);
  document.addEventListener('submit',e=>{
    if(e.target?.getAttribute?.('id')!=='v703-directory-form')return;e.preventDefault();e.stopImmediatePropagation();
    const form=e.target,button=form.querySelector('[type="submit"]'),vals=Object.fromEntries(new FormData(form).entries());
    button.disabled=true;saveDirectory(vals).then(()=>{ui.editing='';signal('บันทึกทะเบียนผู้ฝึกแล้ว','success');openDirectoryPage();})
      .catch(err=>{signal(err.message);global.alert('บันทึกไม่สำเร็จ: '+err.message)}).finally(()=>{button.disabled=false});
  },true);
  const api={VERSION,load,ensureMonth,readyFor,monthTrainees,dayRecord,dayVisible,mentorOptions,positionMentors,roomForCode,roomName,
    badgesForMentor,saveTraining,saveMode,saveDirectory,openDirectoryPage,cache,visibleAt,savedAt};
  global.cnmiV703=api;
})(window);
