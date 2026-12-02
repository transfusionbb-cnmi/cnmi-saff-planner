/* Staff Planner v694: verified Admin email repair; window-capture precedes legacy document handlers. */
(function(){
  'use strict';
  const MARKER='v694';
  let running=false;
  const trim=x=>String(x??'').trim();
  const lower=x=>trim(x).toLowerCase();
  function appState(){try{return typeof state!=='undefined'?state:(window.state||{});}catch(_){return window.state||{};}}
  function client(){try{return typeof sb!=='undefined'&&sb?sb:window.sb;}catch(_){return window.sb;}}
  function canAdmin(){try{return typeof isAdmin==='function'&&isAdmin();}catch(_){return false;}}
  function notify(msg,bad=false){try{if(typeof showToast==='function')return showToast(msg,bad?{tone:'error'}:undefined);}catch(_){}window.alert(msg);}
  async function invoke(body){
    const supabase=client();
    if(!supabase?.functions?.invoke)throw new Error('ไม่พบ Supabase Client ในหน้าเว็บ');
    const {data,error}=await supabase.functions.invoke('admin-create-staff',{body});
    if(error){
      let msg='';try{const response=error.context;if(response?.json){const payload=await response.json();msg=payload?.message||payload?.error||'';}}catch(_){}
      throw new Error(msg||error.message||'ติดต่อ Supabase Edge Function ไม่สำเร็จ');
    }
    if(!data?.ok)throw new Error(data?.message||'Supabase ไม่ยืนยันว่าบันทึกสำเร็จ');
    return data;
  }
  function selected(){
    const s=appState();const id=s.usersStaffId;
    const staff=(s.staff||[]).find(x=>String(x.id)===String(id));
    const card=id&&document.querySelector('[data-staff-row="'+String(id).replace(/[^a-zA-Z0-9-]/g,'')+'"]');
    if(!staff||!card)return null;
    const changes={};
    card.querySelectorAll('input[data-field],select[data-field],textarea[data-field]').forEach(input=>{
      const key=input.dataset.field;if(!key)return;
      const booleanKeys=['is_active','roster_enabled','daily_position_enabled','maternity_status','is_long_term_leave'];
      changes[key]=booleanKeys.includes(key)?String(input.value)==='true':trim(input.value)||null;
    });
    if(changes.email)changes.email=lower(changes.email);
    return {staff,changes};
  }
  async function refresh(){
    try{if(typeof loadAllData==='function')await loadAllData();}catch(e){console.warn('[v694] reload',e);}
    try{if(typeof renderPage==='function')renderPage();}catch(e){console.warn('[v694] render',e);}
  }
  async function execute(action){
    if(running)return;
    if(!canAdmin())return notify('เฉพาะ Admin เท่านั้นที่ซิงก์อีเมลได้',true);
    const chosen=selected();if(!chosen)return notify('ไม่พบข้อมูลเจ้าหน้าที่ที่เลือก',true);
    if(action==='repair_email' && lower(chosen.changes.email)!==lower(chosen.staff.email))
      return notify('อีเมลในช่องยังไม่ตรงกับที่บันทึกไว้ กรุณากด “บันทึกและซิงก์อีเมล Login” ก่อน',true);
    if(action==='update' && !chosen.changes.email)return notify('ต้องระบุอีเมล Mahidol ก่อนบันทึก',true);
    running=true;
    const btn=document.querySelector('[data-save-staff-users]');
    const repairBtn=document.querySelector('[data-v694-repair-auth]');
    if(btn)btn.disabled=true;if(repairBtn)repairBtn.disabled=true;
    try{
      const result=await invoke(action==='repair_email'
        ?{action:'repair_email',staff_id:String(chosen.staff.id)}
        :{action:'update',staff_id:String(chosen.staff.id),changes:chosen.changes});
      if(!result.email_synced)throw new Error('ยังไม่ได้รับการยืนยันว่าอีเมล Supabase Auth ตรงกับ Profile');
      await refresh();
      notify(result.message||'บันทึกแล้ว และตรวจสอบอีเมล Auth/Profile ตรงกัน');
    }catch(err){
      console.error('[v694 Admin email sync failed]',err);
      notify('ซิงก์อีเมลไม่สำเร็จ: '+(err?.message||String(err)),true);
    }finally{running=false;if(btn?.isConnected)btn.disabled=false;if(repairBtn?.isConnected)repairBtn.disabled=false;}
  }
  // Window capture runs before document-capture listeners from older bundled patches.
  window.addEventListener('click',function(event){
    const node=event.target?.closest?.('[data-save-staff-users],[data-v694-repair-auth]');
    if(!node)return;
    event.preventDefault();event.stopImmediatePropagation();event.stopPropagation();
    execute(node.hasAttribute('data-v694-repair-auth')?'repair_email':'update');
  },true);
  function decorate(){
    const save=document.querySelector('#pageContent [data-save-staff-users]');
    if(!save)return;
    if(save.textContent?.trim()!=='บันทึกและซิงก์อีเมล Login')save.textContent='บันทึกและซิงก์อีเมล Login';
    if(!document.querySelector('#pageContent [data-v694-repair-auth]')){
      const btn=document.createElement('button');
      btn.type='button';btn.className='ghost-btn';btn.setAttribute('data-v694-repair-auth','');
      btn.textContent='ซ่อมอีเมล Login (v694)';
      btn.title='ใช้ข้อมูลอีเมลที่บันทึกไว้ใน Staff Profile ไปตรวจและซ่อม Supabase Auth';
      save.insertAdjacentElement('afterend',btn);
    }
  }
  function start(){
    const root=document.getElementById('pageContent');if(!root)return;
    decorate();
    let scheduled=false;
    const observer=window.cnmiPerf.observe("patch-v694-repair-admin-auth-email.js",()=>{
      if(scheduled)return;scheduled=true;
      queueMicrotask(()=>{scheduled=false;decorate();});
    });
    observer.observe(root,{childList:true,subtree:true,characterData:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.CNMI_V694_EMAIL_REPAIR={ready:true,version:MARKER};
  console.info('[Staff Planner v694] Admin Auth/Profile email repair available');
})();
