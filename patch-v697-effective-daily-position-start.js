/* CNMI Staff Planner v697 — date-effective new staff daytime position eligibility.
   A saved regular-position start date is authoritative from that date onward.
   The early-period 'new staff / not auto assign' flags remain effective BEFORE the date.
   This does not alter staff_profiles, previously assigned positions, or roster rights.
*/
(function(){
  'use strict';
  if (window.cnmiV697?.version === 'v697') return;
  function dateKey(value){
    const s=String(value||'').slice(0,10);
    return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';
  }
  function isFalse(value){return value===false || /^(false|0|no|off|ปิด)$/i.test(String(value??'').trim());}
  function eligibleOn(person,date){
    if(!person || !person.id) return false;
    if(isFalse(person.is_active)) return false;
    if(String(person.staff_type||'').trim()==='แพทย์' || person.maternity_status===true) return false;
    if(person.is_long_term_leave===true) return false;
    const d=dateKey(date),start=dateKey(person.daily_position_start_date);
    const employment=dateKey(person.employment_start_date),end=dateKey(person.employment_end_date);
    if(d && employment && d<employment) return false;
    if(d && end && d>end) return false;
    if(start && (!d || d<start)) return false;
    const status=String(person.position_training_status||'ใช้งานปกติ').trim();
    if(status==='งดจัดชั่วคราว') return false;
    const newStaff=status==='น้องใหม่ / ยังไม่จัดอัตโนมัติ';
    if(newStaff && !start) return false;
    if(!newStaff && status!=='ใช้งานปกติ') return false;
    if(isFalse(person.daily_position_enabled) && !newStaff) return false;
    return true;
  }
  function eligibleInMonth(person,month){
    const m=String(month||'');
    if(!/^\d{4}-\d{2}$/.test(m))return false;
    const year=Number(m.slice(0,4)),mo=Number(m.slice(5,7));
    const last=new Date(Date.UTC(year,mo,0)).getUTCDate();
    return eligibleOn(person,`${m}-${String(last).padStart(2,'0')}`);
  }
  window.cnmiV697=Object.freeze({version:'v697',eligibleOn,eligibleInMonth,dateKey});
  window.cnmiPerf.bootLog("patch-v697-effective-daily-position-start.js",'CNMI v697 effective daytime position date loaded');
})();
