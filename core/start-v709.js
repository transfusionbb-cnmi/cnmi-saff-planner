/* v710: install final runtime guards after legacy wrappers. */
(function(){
 function start(){
  window.cnmiPerf.install();
  const old=window.enterApp;
  if(typeof old==='function'&&!old.__cnmi710SingleFlight){
    let active=null;
    const guarded=function(...args){
      const uid=state.session?.user?.id||'';
      if(active&&active.uid===uid){window.cnmiPerf.note('authEntriesJoined');return active.promise;}
      const record={uid,promise:null};
      record.promise=Promise.resolve().then(()=>old.apply(this,args)).finally(()=>{if(active===record)active=null;});
      active=record;window.cnmiPerf.note('authEntries');return record.promise;
    };
    guarded.__cnmi710SingleFlight=true;window.enterApp=guarded;try{enterApp=guarded;}catch(_){}
  }
  console.info('[Staff Planner v711] พร้อมใช้งาน · cnmiPerf.sample(10000)');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
