/* Staff Planner v690: Replace legacy Apps Script user provisioning with Supabase Edge Function.
   Loaded last, and intercepts only Admin Users create/update actions. */
(function () {
  'use strict';
  const VERSION='v690';
  let pending=false;
  function currentState(){try{return typeof state!=='undefined'?state:(window.state||{});}catch(_){return window.state||{};}}
  function getClient(){try{return typeof sb!=='undefined'&&sb?sb:window.sb;}catch(_){return window.sb;}}
  function admin(){try{return typeof isAdmin==='function'&&isAdmin();}catch(_){return false;}}
  function tell(msg,error=false){try{showToast(msg,error?{tone:'error'}:undefined);}catch(_){window.alert(msg);}}
  function busy(active,message){pending=active;try{setBusy(active,message);}catch(_){}}
  function escapeText(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  async function invoke(body){
    const client=getClient();if(!client?.functions?.invoke)throw new Error('ยังไม่พบ Supabase Client ในแอป');
    const {data,error}=await client.functions.invoke('admin-create-staff',{body});
    if(error){
      let message='';
      try{if(error.context?.json){const x=await error.context.json();message=x?.message||'';}}catch(_){ }
      throw new Error(message||error.message||'เรียก Supabase Edge Function ไม่สำเร็จ');
    }
    if(!data?.ok)throw new Error(data?.message||'บันทึกไม่สำเร็จ');
    return data;
  }
  function formObject(form){
    const fd=new FormData(form);
    const data={};
    for(const key of ['nickname','full_name','email','employee_code','phone','login_name','staff_color','staff_type','position','role','employment_start_date','employment_end_date','daily_position_start_date']) {
      if(fd.has(key))data[key]=String(fd.get(key)||'').trim();
    }
    data.email=String(data.email||'').toLowerCase();
    if(!data.login_name)data.login_name=null;
    for(const k of ['employment_start_date','employment_end_date','daily_position_start_date'])if(!data[k])delete data[k];
    return data;
  }
  async function reload(){
    try{if(typeof loadAllData==='function')await loadAllData();}catch(e){console.warn('[v690] reload failed',e);}
    try{if(typeof renderPage==='function')renderPage();}catch(e){console.warn('[v690] render failed',e);}
  }
  async function create(form){
    if(pending)return;
    if(!admin())return tell('เฉพาะ Admin เท่านั้น',true);
    const staff=formObject(form);
    if(!staff.nickname||!staff.full_name||!staff.email||!staff.employee_code)return tell('กรอกชื่อเล่น ชื่อ-สกุล รหัสพนักงาน และอีเมลให้ครบ',true);
    if(!/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@mahidol\.ac\.th$/i.test(staff.email))return tell('ต้องใช้อีเมล @mahidol.ac.th',true);
    const button=form.querySelector('[type="submit"]');
    busy(true,'กำลังเตรียมข้อมูลและส่งคำเชิญผ่าน Supabase');
    if(button)button.disabled=true;
    try{
      const res=await invoke({action:'create',staff});
      form.reset();await reload();
      tell(res.message||'เพิ่มเจ้าหน้าที่และส่งคำเชิญทางอีเมลแล้ว');
    }catch(e){tell(e.message||'เพิ่มเจ้าหน้าที่ไม่สำเร็จ',true);}
    finally{if(button?.isConnected)button.disabled=false;busy(false);}
  }
  function selectedRows(){
    const s=currentState();
    const seen=new Set();
    return Array.from(document.querySelectorAll('[data-staff-row]')).map(card=>{
      const id=card.getAttribute('data-staff-row');
      const existing=(s.staff||[]).find(x=>String(x.id)===String(id));
      if(!id||!existing||seen.has(id))return null;
      seen.add(id);
      const changes={};
      card.querySelectorAll('[data-field]').forEach(el=>{
        const key=el.getAttribute('data-field');
        if(!key||!el.matches('input,select,textarea'))return;
        const bool=['is_active','roster_enabled','daily_position_enabled','maternity_status','is_long_term_leave'].includes(key);
        changes[key]=bool?String(el.value)==='true':String(el.value||'').trim();
      });
      for(const key of ['nickname','full_name','email','employee_code','phone','login_name','staff_color','staff_type','position','role','position_training_status','employment_start_date','employment_end_date','daily_position_start_date']) {
        if(!Object.prototype.hasOwnProperty.call(changes,key))continue;
        if(key==='email')changes[key]=String(changes[key]||'').toLowerCase();
        if(changes[key]==='')changes[key]=null;
      }
      return {id,changes,existing};
    }).filter(Boolean);
  }
  async function update(){
    if(pending)return;
    if(!admin())return tell('เฉพาะ Admin เท่านั้น',true);
    const rows=selectedRows();if(!rows.length)return tell('ไม่พบข้อมูลให้บันทึก',true);
    busy(true,'กำลังบันทึกเจ้าหน้าที่ใน Supabase');
    try{
      for(const row of rows) {
        // Edge Function is the only writer for email changes: it updates auth.users + staff_profiles.
        const data=await invoke({action:'update',staff_id:row.id,changes:row.changes});
        if(data.email_changed&&data.auth_linked===false)tell('บันทึกอีเมลใน Profile แล้ว แต่ยังไม่มีบัญชี Auth — ใช้ปุ่มส่งคำเชิญเพื่อเปิดบัญชี');
      }
      await reload();tell('บันทึกข้อมูลผู้ใช้งานเรียบร้อย');
    }catch(e){tell(e.message||'บันทึกข้อมูลไม่สำเร็จ',true);}
    finally{busy(false);}
  }
  async function inviteExisting(id){
    if(pending)return;if(!admin())return tell('เฉพาะ Admin เท่านั้น',true);
    busy(true,'กำลังส่งอีเมลคำเชิญ');
    try{const data=await invoke({action:'invite_existing',staff_id:id});await reload();tell(data.message||'ส่งคำเชิญแล้ว');}
    catch(e){tell(e.message||'ส่งคำเชิญไม่สำเร็จ',true);}finally{busy(false);}
  }
  // Capture before the legacy body.submit/click handlers to prevent any Apps Script call.
  document.addEventListener('submit',function(e){
    if(e.target?.id!=='newStaffForm')return;
    e.preventDefault();e.stopImmediatePropagation();
    create(e.target);
  },true);
  document.addEventListener('click',function(e){
    const target=e.target?.closest?.('[data-save-staff-users], [data-v690-invite]');
    if(!target)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(target.hasAttribute('data-save-staff-users'))update();
    else inviteExisting(target.getAttribute('data-v690-invite'));
  },true);
  // Append one invitation action to accounts created before Auth (e.g. manually pre-registered Profiles).
  const prevRender=window.renderUsersPage;
  if(typeof prevRender==='function') {
    const next=function renderUsersPageV690(){
      let html=String(prevRender.apply(this,arguments)||'');
      const s=currentState();const p=(s.staff||[]).find(x=>String(x.id)===String(s.usersStaffId));
      if(!html.includes('id="newStaffForm"'))return html;
      html=html.replace('<form id="newStaffForm"','<form data-v690-supabase="true" id="newStaffForm"');
      html=html.replace('เปิดเมื่อมีเจ้าหน้าที่ใหม่ ไม่ต้องกรอกในช่องแคบด้านซ้าย','v690: สร้างบัญชีผ่าน Supabase และส่งคำเชิญตั้งรหัสผ่าน');
      if(p && !p.user_id && p.email) {
        const button=`<button type="button" class="ghost-btn" data-v690-invite="${escapeText(p.id)}">ส่งคำเชิญเปิดบัญชี</button>`;
        html=html.replace('data-save-staff-users>บันทึกข้อมูลผู้ใช้งาน</button>',`data-save-staff-users>บันทึกข้อมูลผู้ใช้งาน</button>${button}`);
      }
      return html;
    };
    try{window.renderUsersPage=renderUsersPage=next;}catch(_){window.renderUsersPage=next;}
  }
  window.CNMI_V690_ADMIN_USERS={version:VERSION,ready:true};
  console.info('[Staff Planner v690] Supabase admin users enabled');
})();
