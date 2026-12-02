/* CNMI Staff Planner v700 — Consolidated training plans and day-position mentorship.
   This module is independent of the legacy V271/V272 replacement RPC; existing history is never deleted.
   Plans are per room and date interval. Mentor changes are per date and never move the trainee's room.
*/
(function (global) {
  'use strict';
  if (global.cnmiV700) return;
  const VERSION='v703-legacy';
  const ROOMS=[
    {id:'SPECIMEN',label:'BB 1 — Specimen & Issue'},
    {id:'BLOODBANK',label:'BB 2 — Blood Bank'},
    {id:'COMPONENT',label:'BB 3 — Component Prep'},
    {id:'DONOR',label:'Donor Room'}
  ];
  const PLAN_TABLE='cnmi_training_plans_v700';
  const DAY_TABLE='cnmi_training_mentors_v700';
  const DIRECTORY_TABLE='manual_trainee_directory';
  const AUDIT_TABLE='cnmi_training_audit_v700';
  const cache={plans:[],days:[],directory:[],audit:[],month:'',loaded:false,loading:null,error:'',lastAt:0};
  const stateUI={date:'',room:'BLOODBANK',month:'',trainee:'',kind:'',editing:'',busy:false,activePanel:'training'};
  const escape = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date = value => String(value||'').slice(0,10);
  const monthOf = value => /^\d{4}-\d{2}$/.test(String(value||''))?String(value):new Date().toLocaleDateString('sv-SE').slice(0,7);
  const today = () => new Date().toLocaleDateString('sv-SE');
  const keyOf = row => row?.trainee_key||'';
  const identityOf = row => row?.trainee_staff_id ? `staff:${row.trainee_staff_id}` : `directory:${row.id}`;
  const getState=()=>{try{return state;}catch(_){return global.state||{};}};
  const getDb=()=>{try{return sb;}catch(_){return global.sb||null;}};
  const admin=()=>{try{return typeof isAdmin==='function'&&isAdmin();}catch(_){return getState()?.profile?.role==='admin';}};
  const toast=(message,type)=>{try{global.showToast?.(message,type?{tone:type}:undefined);}catch(_){};};
  const currentActor=()=>String(getState()?.profile?.id||'');
  const staff=()=>Array.isArray(getState()?.staff)?getState().staff:[];
  const name=id=>{const p=staff().find(x=>String(x.id)===String(id));return p?.nickname||p?.full_name||p?.email||'';};
  const staffName=id=>name(id)||'ไม่พบชื่อเจ้าหน้าที่';
  const roomForCode = code => {
    const s=String(code||'').toUpperCase().trim();
    if(s.startsWith('DR-')) return 'DONOR';
    if(/BB-MANUAL\s*[12](?!\d)/.test(s))return 'BLOODBANK';
    if(/BB-MANUAL\s*[34](?!\d)/.test(s))return 'COMPONENT';
    if(s.startsWith('BB-'))return 'SPECIMEN';
    return '';
  };
  const labelRoom = value => ROOMS.find(r=>r.id===value)?.label||value||'-';
  const labelKind=value=>value==='intern'?'Intern':'เจ้าหน้าที่ใหม่';
  const monthBounds=month=>{const m=monthOf(month),[y,mm]=m.split('-').map(Number);return {first:`${m}-01`,last:`${m}-${String(new Date(y,mm,0).getDate()).padStart(2,'0')}`};};
  const overlaps=(a,b)=>a.start_date<=b.end_date&&b.start_date<=a.end_date;
  const between=(d,from,to)=>date(from)<=d&&d<=date(to);
  const allPlans=()=>cache.plans.filter(p=>p.active!==false);
  const personPlans=id=>allPlans().filter(p=>p.trainee_key===`staff:${id}`);
  const hasPlanForStaff=id=>personPlans(id).length>0;
  const hasPlanForIdentity=identity=>allPlans().some(p=>p.trainee_key===identity);
  const hasRegularMonth=(id,month)=>{const m=monthBounds(month);return personPlans(id).some(p=>p.phase==='regular'&&overlaps(p,{start_date:m.first,end_date:m.last}));};
  const isRegularOn=(id,day,room)=>personPlans(id).some(p=>p.phase==='regular'&&between(day,p.start_date,p.end_date)&&(!room||p.room_code===room));
  const isTrainingOn=(id,day,room)=>personPlans(id).some(p=>p.phase==='training'&&between(day,p.start_date,p.end_date)&&(!room||p.room_code===room));
  const validatePositionAssignment=(id,day,code)=>{
    if(global.cnmiV703)return {ok:true};
    if(!code||!hasPlanForStaff(id))return {ok:true};
    const room=roomForCode(code);
    if(!room)return {ok:true};
    if(!isRegularOn(id,day,room))return {ok:false,message:`ยังไม่ได้กำหนดให้ ${staffName(id)} เป็นตัวจริงใน ${labelRoom(room)} วันที่ ${day} กรุณาแก้แผนฝึกก่อน`};
    if(isOnLeave(id,day))return {ok:false,message:`${staffName(id)} มีข้อมูลการลาในวันที่ ${day}`};
    return {ok:true};
  };
  // Use the same leave classification as the monthly position matrix, including
  // generic leave request types with a specific reason and final inactive statuses.
  function leaveValid(r){try{return isLeaveEffective(r);}catch(_){return !/^(cancelled|canceled|rejected|deleted|inactive|void|ไม่อนุมัติ|ยกเลิกแล้ว|ลบทิ้ง)$/i.test(String(r?.status||r?.approval_status||'').trim());}}
  function noDuty(r){try{return isNoDutyLeaveType(r);}catch(_){return [r?.leave_type,r?.reason_type,r?.type,r?.reason].some(x=>String(x||'').trim()==='ไม่รับเวร');}}
  function isOnLeave(id,day){return (getState()?.leaves||[]).some(r=>String(r.staff_id)===String(id)&&leaveValid(r)&&between(day,r.start_date,r.end_date||r.start_date)&&!noDuty(r));}
  const dayMentor= (planId,day)=>cache.days.find(r=>r.plan_id===planId&&r.work_date===day);
  const mentorFor=(plan,day)=>{const change=dayMentor(plan.id,day);return change?change.mentor_staff_id||'':plan.default_mentor_staff_id||'';};
  const candidatesFor=(day,room)=>{
    const positions=(getState()?.positions||[]).filter(p=>date(p.work_date)===day&&roomForCode(p.position_code)===room&&p.staff_id);
    return new Set(positions.map(p=>String(p.staff_id)));
  };
  const getDirectory=()=>cache.directory.filter(r=>r.active!==false);
  function keySelect(){return getDirectory().map(r=>{
    const k=identityOf(r),nm=r.trainee_staff_id?staffName(r.trainee_staff_id):r.trainee_name||'-';
    return {key:k,name:nm,type:r.trainee_type==='intern'?'intern':'new_staff',staffId:r.trainee_staff_id||''};
  });}
  function monthTrainees(month){
    const bounds=monthBounds(month), found=new Map();
    allPlans().filter(p=>p.phase==='training'&&overlaps(p,{start_date:bounds.first,end_date:bounds.last})).forEach(p=>{
      if(found.has(p.trainee_key))return;
      const directoryEntry=getDirectory().find(r=>identityOf(r)===p.trainee_key);
      found.set(p.trainee_key,{
        identity:p.trainee_key, label:p.trainee_label,
        type:p.trainee_type, staffId:directoryEntry?.trainee_staff_id||(p.trainee_key.startsWith('staff:')?p.trainee_key.slice(6):''),
        source:'v702'
      });
    });
    return [...found.values()].sort((a,b)=>String(a.label).localeCompare(String(b.label),'th'));
  }
  const dayPlan=(key,day)=>{
    const plans=allPlans().filter(p=>p.trainee_key===key&&between(day,p.start_date,p.end_date));
    return plans.find(p=>p.phase==='training')||plans.find(p=>p.phase==='regular')||null;
  };
  function dayMentorOptions(plan,day,selected){
    if(!plan)return '';
    const allowed=candidatesFor(day,plan.room_code);
    const excluded=plan.trainee_key.startsWith('staff:')?plan.trainee_key.slice(6):'';
    const items=staff().filter(p=>p.id&&p.is_active!==false&&p.staff_type!=='แพทย์'&&String(p.id)!==String(excluded)&&allowed.has(String(p.id))&&!isOnLeave(p.id,day))
      .map(p=>({value:p.id,label:name(p.id)}));
    if(selected&&!items.some(p=>String(p.value)===String(selected)))items.unshift({value:selected,label:`${staffName(selected)} (ไม่อยู่ห้อง/ลา · กรุณาเปลี่ยน)`});
    return select([{value:'',label:items.length?'— เลือกพี่เลี้ยง —':'— จัดคนในห้องก่อน —'},...items],selected);
  }
  function dayMentorship(key,day){
    const plan=dayPlan(key,day);
    if(!plan)return null;
    return {plan,mentorId:plan.phase==='training'?mentorFor(plan,day):'',onLeave:key.startsWith('staff:')?isOnLeave(key.slice(6),day):false};
  }
  function phaseRows(day){return allPlans().filter(p=>p.phase==='training'&&between(day,p.start_date,p.end_date));}
  const loadingMap=new Map();
  async function load(month,{force=false}={}){
    const m=monthOf(month);
    if(!getDb())throw new Error('ไม่พบการเชื่อมต่อ Supabase');
    if(!force&&cache.loaded&&cache.month===m&&Date.now()-cache.lastAt<90000)return cache;
    if(loadingMap.has(m))return loadingMap.get(m);
    const bounds=monthBounds(m);
    const promise=(async()=>{
      const [plans,days,directory,audit]=await Promise.all([
        getDb().from(PLAN_TABLE).select('*').lte('start_date',bounds.last).gte('end_date',bounds.first).order('start_date'),
        getDb().from(DAY_TABLE).select('*').gte('work_date',bounds.first).lte('work_date',bounds.last),
        getDb().from(DIRECTORY_TABLE).select('*').order('created_at',{ascending:false}),
        admin()?getDb().from(AUDIT_TABLE).select('*').order('changed_at',{ascending:false}).limit(100):Promise.resolve({data:[],error:null})
      ]);
      for(const [what,res] of [['แผนฝึก',plans],['พี่เลี้ยงรายวัน',days],['ทะเบียนผู้ฝึก',directory],['ประวัติแก้ไข',audit]]){
        if(res.error)throw new Error(`${what}: ${res.error.message}`);
      }
      cache.plans=plans.data||[];cache.days=days.data||[];cache.directory=directory.data||[];cache.audit=audit.data||[];
      cache.month=m;cache.loaded=true;cache.lastAt=Date.now();cache.error='';
      return cache;
    })();
    loadingMap.set(m,promise);
    try{return await promise;}catch(e){cache.error=e.message||String(e);cache.loaded=false;cache.month=m;cache.lastAt=Date.now();throw e;}
    finally{loadingMap.delete(m);}
  }
  function saveGuard(){if(!admin())throw new Error('เฉพาะผู้ดูแลระบบเท่านั้นที่แก้ข้อมูลได้');if(!getDb())throw new Error('ยังไม่ได้เชื่อมต่อ Supabase');}
  async function saveDirectory({id='',staffId='',externalName='',kind='new_staff',note=''}){
    saveGuard();
    if(!staffId&&!String(externalName).trim())throw new Error('กรุณาเลือกชื่อเจ้าหน้าที่หรือกรอกชื่อ Intern');
    if(kind==='intern'&&staffId)throw new Error('Intern ให้ใช้รายชื่อผู้ฝึกภายนอก ไม่ผูกกับบัญชีเจ้าหน้าที่');
    const existing=getDirectory().find(r=>r.trainee_staff_id&&String(r.trainee_staff_id)===String(staffId));
    if(!id&&existing)throw new Error('เจ้าหน้าที่คนนี้อยู่ในทะเบียนแล้ว ไม่ต้องเพิ่มซ้ำ');
    const payload={trainee_staff_id:staffId||null,trainee_name:staffId?null:String(externalName).trim(),trainee_type:kind,active:true,note:String(note||''),updated_by:currentActor(),updated_at:new Date().toISOString()};
    if(!id)payload.created_by=currentActor();
    const result=id?await getDb().from(DIRECTORY_TABLE).update(payload).eq('id',id):await getDb().from(DIRECTORY_TABLE).insert(payload);
    if(result.error)throw result.error;
    await load(cache.month||today().slice(0,7),{force:true});
  }
  async function savePlan(data){
    saveGuard();
    const entry=keySelect().find(r=>r.key===data.trainee_key);
    if(!entry)throw new Error('กรุณาเลือกผู้ฝึกจากทะเบียน');
    if(!ROOMS.some(r=>r.id===data.room_code))throw new Error('กรุณาเลือกห้องฝึก');
    if(!['training','regular'].includes(data.phase))throw new Error('สถานะไม่ถูกต้อง');
    if(entry.type==='intern'&&data.phase!=='training')throw new Error('Intern สามารถเป็นผู้ฝึกเท่านั้น');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(data.start_date)||!/^\d{4}-\d{2}-\d{2}$/.test(data.end_date)||data.end_date<data.start_date)throw new Error('ช่วงวันที่ไม่ถูกต้อง');
    const overlapping=allPlans().find(p=>p.id!==data.id&&p.trainee_key===entry.key&&p.room_code===data.room_code&&overlaps(p,data));
    if(overlapping)throw new Error(`ช่วงวันที่ทับซ้อนกับแผนเดิม ${overlapping.start_date}–${overlapping.end_date} ในห้องเดียวกัน`);
    if(data.phase==='training'&&allPlans().some(p=>p.id!==data.id&&p.trainee_key===entry.key&&p.phase==='training'&&overlaps(p,data)))throw new Error('วันฝึกของคนเดียวกันซ้อนกันสองห้อง กรุณาแก้ช่วงวันก่อน');
    if(data.phase==='training'&&data.default_mentor_staff_id===entry.staffId&&entry.staffId)throw new Error('ผู้ฝึกกับพี่เลี้ยงต้องไม่เป็นคนเดียวกัน');
    if(data.id===''&&data.start_date===data.end_date&&data.default_mentor_staff_id){
      if(isOnLeave(data.default_mentor_staff_id,data.start_date))throw new Error('พี่เลี้ยงมีข้อมูลการลาในวันนี้');
      if(!candidatesFor(data.start_date,data.room_code).has(String(data.default_mentor_staff_id)))throw new Error('ต้องจัดพี่เลี้ยงในห้องนี้ก่อน');
    }
    const payload={trainee_key:entry.key,trainee_label:entry.name,trainee_type:entry.type,room_code:data.room_code,phase:data.phase,start_date:data.start_date,end_date:data.end_date,default_mentor_staff_id:data.phase==='training'?(data.default_mentor_staff_id||null):null,note:String(data.note||''),active:true,updated_by:currentActor(),updated_at:new Date().toISOString()};
    const result=data.id?await getDb().from(PLAN_TABLE).update(payload).eq('id',data.id):await getDb().from(PLAN_TABLE).insert(payload);
    if(result.error)throw result.error;
    await load(cache.month||data.start_date.slice(0,7),{force:true});
  }
  async function deactivatePlan(id){
    saveGuard(); const result=await getDb().from(PLAN_TABLE).update({active:false,updated_by:currentActor(),updated_at:new Date().toISOString()}).eq('id',id);
    if(result.error)throw result.error;
    await load(cache.month,{force:true});
  }
  async function saveMentor(planId,day,mentorId){
    saveGuard();
    const plan=allPlans().find(p=>p.id===planId);
    if(!plan||plan.phase!=='training'||!between(day,plan.start_date,plan.end_date))throw new Error('ไม่พบแผนฝึกในวันที่เลือก');
    const trainee=keySelect().find(x=>x.key===plan.trainee_key);
    if(trainee?.staffId&&isOnLeave(trainee.staffId,day))throw new Error('ผู้ฝึกมีข้อมูลการลาในวันนี้ กรุณาเลือกผู้ฝึกคนอื่น');
    if(mentorId){
      if(!staff().some(p=>String(p.id)===String(mentorId)&&p.is_active!==false))throw new Error('ไม่พบเจ้าหน้าที่ที่เลือก');
      if(mentorId===trainee?.staffId)throw new Error('พี่เลี้ยงกับผู้ฝึกต้องไม่ใช่คนเดียวกัน');
      if(isOnLeave(mentorId,day))throw new Error('พี่เลี้ยงที่เลือกมีข้อมูลการลาในวันนี้');
      if(!candidatesFor(day,plan.room_code).has(String(mentorId)))throw new Error('กรุณาจัดเจ้าหน้าที่คนนี้ในตำแหน่งของห้องฝึกในวันดังกล่าวก่อน');
    }
    const payload={plan_id:plan.id,work_date:day,mentor_staff_id:mentorId||null,updated_by:currentActor(),updated_at:new Date().toISOString()};
    const result=await getDb().from(DAY_TABLE).upsert(payload,{onConflict:'plan_id,work_date'});
    if(result.error)throw result.error;
    await load(cache.month,{force:true});
  }
  const select=(options,value='')=>options.map(o=>`<option value="${escape(o.value)}" ${String(o.value)===String(value)?'selected':''}>${escape(o.label)}</option>`).join('');
  function optionsStaff(selected='',{room='',day='',exclude=''}={}){
    const found=room&&day?candidatesFor(day,room):null;
    const list=staff().filter(p=>p.is_active!==false&&p.id&&p.staff_type!=='แพทย์'&&String(p.id)!==String(exclude));
    return select([{value:'',label:'— ยังไม่กำหนด —'},...list.map(p=>({value:p.id,label:`${name(p.id)}${found&&!found.has(String(p.id))?' (ยังไม่อยู่ห้องนี้)':''}${day&&isOnLeave(p.id,day)?' (ลา)':''}`}))],selected);
  }
  const warning=message=>`<div class="v700-warning" role="alert">${escape(message)}</div>`;
  const errorHtml=()=>cache.error?warning(`โหลดข้อมูลไม่สำเร็จ: ${cache.error}`)+'<details class="v701-help-drawer"><summary>วิธีแก้ปัญหาการโหลดข้อมูล</summary>ตรวจสอบการติดตั้ง SQL v700 และสิทธิ์ของบัญชีใน Supabase ก่อนบันทึกข้อมูล</details>':'';
  function planTable(){
    const sorted=allPlans().slice().sort((a,b)=>b.start_date.localeCompare(a.start_date));
    return `<div class="v700-scroll"><table class="v700-table"><thead><tr><th>ชื่อผู้ฝึก</th><th>ห้อง</th><th>ช่วงวันที่</th><th>สถานะ</th><th>พี่เลี้ยงเริ่มต้น</th>${admin()?'<th>แก้ไข</th>':''}</tr></thead><tbody>${sorted.map(p=>`<tr><td><b>${escape(p.trainee_label)}</b><small>${labelKind(p.trainee_type)}</small></td><td>${escape(labelRoom(p.room_code))}</td><td>${escape(p.start_date)} ถึง ${escape(p.end_date)}</td><td><span class="v700-pill ${p.phase==='regular'?'regular':'training'}">${p.phase==='regular'?'ตัวจริง':'ฝึก'}</span></td><td>${p.phase==='regular'?'-':escape(p.default_mentor_staff_id?staffName(p.default_mentor_staff_id):'เลือกจากตารางรายวัน')}</td>${admin()?`<td><button type="button" data-v700-edit="${escape(p.id)}">แก้</button> <button type="button" data-v700-off="${escape(p.id)}">ปิดช่วง</button></td>`:''}</tr>`).join('')||'<tr><td colspan="6">ยังไม่มีแผนในเดือนนี้</td></tr>'}</tbody></table></div>`;
  }
  function renderDirectory(){
    const list=getDirectory();
    return `<div class="v700-scroll"><table class="v700-table"><thead><tr><th>ผู้ฝึก</th><th>ประเภท</th><th>หมายเหตุ</th></tr></thead><tbody>${list.map(r=>`<tr><td>${escape(r.trainee_staff_id?staffName(r.trainee_staff_id):r.trainee_name)}</td><td>${labelKind(r.trainee_type)}</td><td>${escape(r.note||'-')}</td></tr>`).join('')||'<tr><td colspan="3">ยังไม่มีรายชื่อ</td></tr>'}</tbody></table></div>`;
  }
  function renderPlanForm(){
    const edit=allPlans().find(p=>p.id===stateUI.editing),start=edit?.start_date||`${stateUI.month||cache.month||today().slice(0,7)}-01`,end=edit?.end_date||start;
    return `<form id="v700-plan-form" class="v700-form">
      <input type="hidden" name="id" value="${escape(edit?.id||'')}">
      <label>ผู้ฝึก<select name="trainee_key" required>${select([{value:'',label:'เลือกผู้ฝึก'},...keySelect().map(k=>({value:k.key,label:`${k.name} (${labelKind(k.type)})`}))],edit?.trainee_key)}</select></label>
      <label>ห้อง<select name="room_code">${select(ROOMS.map(r=>({value:r.id,label:r.label})),edit?.room_code||stateUI.room)}</select></label>
      <label>สถานะ<select name="phase">${select([{value:'training',label:'ฝึก (ไม่นับเป็นกำลังคน)'},{value:'regular',label:'ตัวจริง (จัดตำแหน่งได้เฉพาะห้องนี้)'}],edit?.phase||'training')}</select></label>
      <label>เริ่มวันที่<input name="start_date" type="date" required value="${escape(start)}"></label>
      <label>สิ้นสุดวันที่<input name="end_date" type="date" required value="${escape(end)}"></label>
      <label>พี่เลี้ยงเริ่มต้น (แก้รายวันได้)<select name="default_mentor_staff_id">${optionsStaff(edit?.default_mentor_staff_id||'')}</select></label>
      <label class="wide">หมายเหตุ<input name="note" value="${escape(edit?.note||'')}" placeholder="เช่น กลับมาฝึกห้อง Blood Bank รอบที่ 2"></label>
      <div class="v700-actions wide"><button class="primary-btn" type="submit">${edit?'บันทึกการแก้ไขช่วง':'เพิ่มช่วงฝึก / ตัวจริง'}</button>${edit?'<button type="button" class="ghost-btn" data-v700-cancel-edit>ยกเลิกการแก้ไข</button>':''}</div>
    </form>`;
  }
  function historyHtml(){
    const recent=cache.audit.slice(0,60);
    const legacy=(getState()?.trainingAssignmentsV271||[]).slice(0,60);
    return `<details class="card"><summary><b>ประวัติการเปลี่ยนแผนและพี่เลี้ยง</b> (${recent.length} รายการล่าสุด)</summary><p class="v700-help">แสดงรายการเปลี่ยนแปลงล่าสุดจากฐานข้อมูล • ข้อมูลเดิมก่อน v700 ไม่ถูกลบ</p>
      <div class="v700-scroll"><table class="v700-table"><thead><tr><th>วันที่แก้</th><th>รายการ</th><th>รายละเอียดล่าสุด</th><th>ผู้แก้ (ID)</th></tr></thead><tbody>
      ${recent.map(row=>{const n=row.new_value||{},o=row.old_value||{},summary=row.entity==='mentor'?`พี่เลี้ยง ${escape(o.mentor_staff_id?staffName(o.mentor_staff_id):'-')} → ${escape(n.mentor_staff_id?staffName(n.mentor_staff_id):'-')} (${escape(n.work_date||'')})`:`${escape(n.trainee_label||o.trainee_label||'')} · ${escape(labelRoom(n.room_code||o.room_code))} · ${escape(n.start_date||'')} ถึง ${escape(n.end_date||'')} · ${escape(n.phase==='regular'?'ตัวจริง':'ฝึก')}`;
      return `<tr><td>${escape(row.changed_at||'')}</td><td>${escape(row.entity==='mentor'?'พี่เลี้ยง':'แผนฝึก')} · ${escape(row.operation)}</td><td>${summary}</td><td>${escape(row.changed_by||'-')}</td></tr>`;}).join('')||'<tr><td colspan="4">ยังไม่มีประวัติการแก้ไขในระบบใหม่</td></tr>'}</tbody></table></div>
      ${legacy.length?`<p class="v700-help">ประวัติระบบเดิม (${legacy.length} รายการที่โหลดอยู่): ${legacy.map(r=>`${escape(r.trainee_name||staffName(r.trainee_staff_id)||'-')} ${escape(r.start_date)}–${escape(r.end_date)}`).join(' · ')}</p>`:''}</details>`;
  }
  function renderAdminPage(){
    const m=monthOf(stateUI.month||getState()?.positionMonthKey||getState()?.monthKey||today().slice(0,7));
    const panel=['training','directory','history'].includes(stateUI.activePanel)?stateUI.activePanel:'training';
    const tabs=[['training','แผนฝึก'],['directory','รายชื่อผู้ฝึก'],['history','ประวัติ']];
    const nav=tabs.map(([id,label])=>`<button type="button" class="v701-tab ${panel===id?'is-active':''}" role="tab" aria-selected="${panel===id?'true':'false'}" data-v701-tab="${id}">${label}</button>`).join('');
    const directory=`<section class="card v701-workspace" aria-label="เพิ่มรายชื่อผู้ฝึก"><h3>เพิ่มผู้ฝึก</h3>
      <form id="v700-directory-form" class="v700-form">
        <label>เจ้าหน้าที่ใหม่<select name="staff_id">${select([{value:'',label:'Intern / คนนอก (กรอกชื่อด้านล่าง)'},...staff().filter(p=>p.is_active!==false&&p.staff_type!=='แพทย์').map(p=>({value:p.id,label:name(p.id)}))])}</select></label>
        <label>ชื่อ Intern<input name="external_name" placeholder="ชื่อผู้ฝึกภายนอก"></label>
        <label>ประเภท<select name="kind">${select([{value:'new_staff',label:'เจ้าหน้าที่ใหม่'},{value:'intern',label:'Intern · ฝึกเท่านั้น'}])}</select></label>
        <label>หมายเหตุ (ถ้ามี)<input name="note" placeholder="รุ่น / สังกัด"></label>
        <button class="primary-btn wide" type="submit">+ เพิ่มรายชื่อ</button>
      </form>${renderDirectory()}</section>`;
    const training=`<div class="v701-work-grid"><section class="card v701-workspace"><h3>${stateUI.editing?'แก้ช่วงฝึก':'เพิ่มช่วงฝึก / ตัวจริง'}</h3>
      ${!keySelect().length?'<p class="v701-empty-action">ยังไม่มีผู้ฝึก <button type="button" data-v701-tab="directory">+ เพิ่มรายชื่อ</button></p>':''}
      ${renderPlanForm()}</section>
      <section class="card v701-workspace"><h3>แผนเดือน ${escape(m)}</h3>${planTable()}</section></div>`;
    const history=`<section class="v701-history-panel">${historyHtml()}</section>`;
    return `<div class="v700-page v701-page" id="v700-training-page">
      <div class="v701-topline"><div><h2>ตั้งค่าผู้ฝึก</h2><span class="v701-subline">เพิ่มชื่อ · กำหนดช่วงฝึกและตัวจริง</span></div>
        <button type="button" class="ghost-btn" data-v700-refresh title="โหลดข้อมูลล่าสุด">↻ รีเฟรช</button></div>
      <div class="v701-toolbar"><div class="v701-tabs" role="tablist" aria-label="เมนูผู้ฝึก">${nav}</div>
        <label class="v701-month">เดือน <input type="month" data-v700-focus-month value="${escape(m)}"></label></div>
      ${errorHtml()}
      ${panel==='directory'?directory:panel==='history'?history:training}
      <div class="v701-bottom-actions"><button type="button" class="ghost-btn" data-page="positionMonth">กลับตารางรายเดือน</button>
        <details class="v701-help-drawer"><summary>วิธีใช้</summary>
          <ol><li>เพิ่มชื่อในแท็บรายชื่อผู้ฝึก</li><li>กำหนดช่วงฝึกหรือช่วงตัวจริงในแท็บแผนฝึก</li><li>เลือกพี่เลี้ยงตามวันในตารางตำแหน่งกลางวัน</li></ol>
          <p>Intern เป็นผู้ฝึกเท่านั้น · ข้อมูลเก่าไม่ถูกลบ · เปลี่ยนพี่เลี้ยงเป็นรายวันได้</p></details></div>
    </div>`;
  }
  function mentorRows(day,room){
    const all=phaseRows(day).filter(p=>!room||p.room_code===room);
    return all.map(plan=>{
      const trainee=keySelect().find(t=>t.key===plan.trainee_key),leave=trainee?.staffId&&isOnLeave(trainee.staffId,day);
      const mentor=mentorFor(plan,day),missing=mentor&&(isOnLeave(mentor,day)||!candidatesFor(day,plan.room_code).has(String(mentor)));
      const staffPick=optionsStaff(mentor,{room:plan.room_code,day,exclude:trainee?.staffId});
      return `<div class="v700-person ${leave||missing?'v700-alert':''}"><div class="v700-person-top"><div><b>${escape(plan.trainee_label)}</b> <span class="v700-pill training">${labelKind(plan.trainee_type)} · ฝึก</span><small>${escape(labelRoom(plan.room_code))}</small></div>${leave?'<span class="v700-pill leave">ผู้ฝึกลา • ไม่จัด</span>':missing?'<span class="v700-pill leave">พี่เลี้ยงลา/ไม่อยู่ห้องนี้</span>':''}</div>
        <div class="v700-mentor-line"><label>พี่เลี้ยง<select data-v700-mentor="${escape(plan.id)}" data-v700-day="${escape(day)}" ${!admin()||leave?'disabled':''}>${staffPick}</select></label>${admin()?`<button type="button" data-v700-save-mentor="${escape(plan.id)}" data-v700-day="${escape(day)}" ${leave?'disabled':''}>บันทึกพี่เลี้ยง</button>`:`<span>${escape(mentor?staffName(mentor):'ยังไม่ระบุพี่เลี้ยง')}</span>`}</div>
        ${!mentor?'<small class="v700-note">ยังไม่เลือกพี่เลี้ยง • ระบบไม่นับผู้ฝึกเป็นกำลังคนจริง</small>':leave?'<small class="v700-note">วันลาของผู้ฝึกจะไม่ถือเป็นวันที่มาฝึก</small>':''}</div>`;
    }).join('') || `<p class="v700-empty">ยังไม่มีผู้ฝึกที่กำหนดไว้ในห้องนี้ของวันที่เลือก</p>`;
  }
  function traineeBadgesForMentor(staffId,day,positionCode){
    const room=roomForCode(positionCode);
    if(!room)return '';
    return phaseRows(day).filter(p=>p.room_code===room && String(mentorFor(p,day))===String(staffId))
      .filter(p=>{const t=keySelect().find(x=>x.key===p.trainee_key);return !t?.staffId || !isOnLeave(t.staffId,day);})
      .map(p=>`<small class="v700-grid-mentorship">ดูแล: ${escape(p.trainee_label)} (${escape(labelRoom(room))})</small>`).join('');
  }
  function dailyDashboard(day,room){
    const assigned=candidatesFor(day,room);
    return `<section class="card v700-day-panel" id="v700-day-panel"><div class="v700-head"><div><h3>ผู้ฝึกวันนี้</h3></div>${admin()?'<button type="button" class="ghost-btn" data-page="internManagement">จัดแผนฝึก</button>':''}</div>
      ${errorHtml()}<div class="v700-controls"><label>วันที่<input type="date" data-v700-focus-date value="${escape(day)}"></label><label>ห้อง<select data-v700-focus-room>${select(ROOMS.map(r=>({value:r.id,label:r.label})),room)}</select></label><button type="button" class="ghost-btn" data-v700-refresh>รีเฟรช</button></div>
      
      <div class="v700-trainee-list">${mentorRows(day,room)}</div>${admin()?`<details class="v700-quick"><summary>+ เพิ่มผู้ฝึกแทนเฉพาะวันนี้</summary><form id="v700-quick-day" class="v700-form"><input type="hidden" name="start_date" value="${escape(day)}"><input type="hidden" name="end_date" value="${escape(day)}"><input type="hidden" name="room_code" value="${escape(room)}"><input type="hidden" name="phase" value="training"><label>เลือกผู้ฝึก<select name="trainee_key" required>${select([{value:'',label:'เลือกชื่อ'},...keySelect().map(k=>({value:k.key,label:k.name}))])}</select></label><label>พี่เลี้ยง (ต้องอยู่ห้องนี้วันนี้)<select name="default_mentor_staff_id" required>${optionsStaff('',{day,room})}</select></label><button type="submit" class="primary-btn wide">เพิ่มผู้ฝึกในวันที่ ${escape(day)}</button></form></details>`:''}</section>`;
  }
  function currentMonthForPage(page){const s=getState();return monthOf((page==='positionMonthView'?s.positionMonthViewKey:s.positionMonthKey)||s.monthKey||today().slice(0,7));}
  let scheduled=false, lastRenderSignature='';
  function maybeInject(){
    if(global.cnmiV703)return;
    const s=getState(),page=s?.page;if(!['positionMonth','positionMonthView','positions'].includes(page))return;
    const host=document.getElementById('pageContent');if(!host)return;
    if(!host.firstElementChild)return;
    let panel=host.querySelector('#v700-day-panel');
    const selectedMonth=currentMonthForPage(page);
    if(!stateUI.date||!stateUI.date.startsWith(selectedMonth))stateUI.date=`${selectedMonth}-01`;
    const signature=[page,stateUI.date,stateUI.room,cache.month,cache.lastAt,cache.error].join('|');
    if(panel&&signature===lastRenderSignature)return;
    if(!panel){panel=document.createElement('div');host.insertBefore(panel,host.firstElementChild);}
    panel.outerHTML=dailyDashboard(stateUI.date,stateUI.room);
    lastRenderSignature=signature;
    if(cache.month!==selectedMonth||(!cache.loaded&&!cache.error)){load(selectedMonth).then(()=>{if(getState()?.page===page)global.renderPage?.();}).catch(()=>{if(getState()?.page===page)refreshPanel();});}
  }
  function openTrainingPage(){
    if(global.cnmiV703?.openDirectoryPage)return global.cnmiV703.openDirectoryPage();
    const host=document.getElementById('pageContent');
    if(!host)return false;
    if(!admin()){
      host.innerHTML='<div class="v700-warning" role="alert">เมนูนี้สำหรับผู้ดูแลระบบ</div>';
      return true;
    }
    const title=document.getElementById('pageTitle'),subtitle=document.getElementById('pageSubtitle');
    if(title)title.textContent='ตั้งค่าผู้ฝึก';
    if(subtitle)subtitle.textContent='';
    try{host.innerHTML=renderAdminPage();}
    catch(error){
      console.error('[v701] training page error',error);
      host.innerHTML=`<div class="v700-warning" role="alert">เปิดหน้าผู้ฝึกไม่สำเร็จ: ${escape(error.message||error)}</div>`;
      return true;
    }
    const m=monthOf(stateUI.month||currentMonthForPage('positionMonth'));
    if(cache.month!==m||(!cache.loaded&&!cache.error)){
      load(m).then(()=>{if(getState()?.page==='internManagement')refreshPanel();})
        .catch(()=>{if(getState()?.page==='internManagement')refreshPanel();});
    }
    return true;
  }
  function refreshPanel(){lastRenderSignature='';maybeInject();if(getState()?.page==='internManagement'){
      const host=document.getElementById('pageContent');if(host){try{host.innerHTML=renderAdminPage();}catch(e){console.error('[v701] refresh',e);}}
    }}
  function integrateRender(){
    const prev=global.renderPage || (typeof renderPage==='function'?renderPage:null);
    if(typeof prev!=='function')return;
    function wrapped(){
      if(getState()?.page==='internManagement')return openTrainingPage();
      const result=prev.apply(this,arguments);
      if(['positionMonth','positionMonthView','positions'].includes(getState()?.page))maybeInject();
      return result;
    }
    global.renderPage=wrapped;
    try{renderPage=wrapped;}catch(_){}
  }
  function guardUI(e){
    const n=e.target?.closest?.('[data-v701-tab],[data-v700-refresh],[data-v700-save-mentor],[data-v700-edit],[data-v700-off],[data-v700-cancel-edit]');
    if(!n)return false;e.preventDefault();e.stopImmediatePropagation();
    if(n.hasAttribute('data-v701-tab')){stateUI.activePanel=n.dataset.v701Tab;refreshPanel();return true;}
    if(n.hasAttribute('data-v700-refresh')){cache.loaded=false;cache.error='';const m=getState()?.page==='internManagement'?monthOf(stateUI.month||currentMonthForPage('positionMonth')):currentMonthForPage(getState()?.page);load(m,{force:true}).then(()=>{if(getState()?.page==='internManagement')refreshPanel();else global.renderPage?.();}).catch(refreshPanel);return true;}
    if(n.hasAttribute('data-v700-cancel-edit')){stateUI.editing='';refreshPanel();return true;}
    if(n.hasAttribute('data-v700-edit')){stateUI.activePanel='training';stateUI.editing=n.dataset.v700Edit;refreshPanel();document.getElementById('v700-plan-form')?.scrollIntoView({block:'center'});return true;}
    if(n.hasAttribute('data-v700-off')){
      if(!confirm('ปิดช่วงนี้จากแผนปัจจุบัน? ประวัติจะไม่ถูกลบ'))return true;
      runSave(()=>deactivatePlan(n.dataset.v700Off),n);return true;
    }
    if(n.hasAttribute('data-v700-save-mentor')){
      const select=[...document.querySelectorAll('[data-v700-mentor]')].find(x=>x.dataset.v700Mentor===n.dataset.v700SaveMentor&&x.dataset.v700Day===n.dataset.v700Day);
      runSave(()=>saveMentor(n.dataset.v700SaveMentor,n.dataset.v700Day,select?.value||''),n);return true;
    }
    return true;
  }
  async function runSave(action,button){
    if(stateUI.busy)return;
    stateUI.busy=true;if(button)button.disabled=true;
    try{await action();stateUI.editing='';toast('บันทึกเรียบร้อย');if(getState()?.page==='internManagement')refreshPanel();else global.renderPage?.();}
    catch(e){toast(e.message||String(e),'error');alert(`บันทึกไม่สำเร็จ: ${e.message||e}`);}
    finally{stateUI.busy=false;if(button)button.disabled=false;}
  }
  function onSubmit(e){
    if(!['v700-plan-form','v700-directory-form','v700-quick-day'].includes(e.target?.id))return;
    e.preventDefault();e.stopImmediatePropagation();
    const values=Object.fromEntries(new FormData(e.target).entries());
    if(e.target.id==='v700-plan-form'||e.target.id==='v700-quick-day')runSave(()=>savePlan(values),e.target.querySelector('[type=submit]'));
    else runSave(()=>saveDirectory({staffId:values.staff_id,externalName:values.external_name,kind:values.kind,note:values.note}),e.target.querySelector('[type=submit]'));
  }
  function onChange(e){
    if(e.target.matches('[data-v700-focus-month]')){stateUI.month=e.target.value;stateUI.editing='';cache.error='';cache.loaded=false;load(stateUI.month,{force:true}).then(refreshPanel).catch(refreshPanel);return;}
    if(e.target.matches('[data-v700-focus-date]')){stateUI.date=e.target.value;refreshPanel();return;}
    if(e.target.matches('[data-v700-focus-room]')){stateUI.room=e.target.value;refreshPanel();return;}
  }
  function init(){
    if(global.__cnmiTrainingV700Initialized)return;
    global.__cnmiTrainingV700Initialized=true;
    integrateRender();
    document.addEventListener('click',guardUI,true);
    document.addEventListener('submit',onSubmit,true);
    document.addEventListener('change',onChange,true);
    // Rerenders from the legacy position system recreate #pageContent; remount only our small panel.
    const host=document.getElementById('pageContent');
    if(host){const observer=window.cnmiPerf.observe("training-plan-v700.js",()=>{
      if(scheduled)return;scheduled=true;
      queueMicrotask(()=>{scheduled=false;
        if(['positionMonth','positionMonthView','positions'].includes(getState()?.page)&&!host.querySelector('#v700-day-panel'))maybeInject();
      });
    });observer.observe(host,{childList:true});}
  }
  const api={VERSION,ROOMS,openTrainingPage,roomForCode,labelRoom,monthBounds,overlaps,isOnLeave,hasPlanForStaff,hasPlanForIdentity,hasRegularMonth,isRegularOn,isTrainingOn,validatePositionAssignment,traineeBadgesForMentor,load,refreshPanel,monthTrainees,dayMentorship,dayMentorOptions,saveMentor,
    _test:{between,identityOf,allPlans,candidatesFor,cache}};
  global.cnmiV700=api;
  if(typeof document!=='undefined'){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  }
})(typeof window!=='undefined'?window:globalThis);
