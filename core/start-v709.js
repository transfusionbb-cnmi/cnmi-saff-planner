/* Install after all legacy render wrappers, including DOMContentLoaded registrations. */
(function(){function start(){window.cnmiPerf.install();console.info('[Staff Planner v709] พร้อมใช้งาน · ตรวจรอบการทำงานด้วย cnmiPerf.sample(10000)');}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();})();
