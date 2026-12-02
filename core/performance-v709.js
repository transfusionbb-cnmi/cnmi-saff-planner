/* v705-709: targeted idempotent UI writes, passive observer diagnostics and burst protection. */
(function(g){'use strict';
 if(g.cnmiPerf)return;
 const counts=Object.create(null),boot=[],stats={renders:0,navRenders:0,coalesced:0,reentrant:0,domWrites:0,unchanged:0};
 const now=()=>Date.now();
 function note(key){stats[key]=(stats[key]||0)+1;}
 const pageScope={
  'patch-v232-default-slot-templates.js':['positionManagement'],
  'patch-v260-supabase-position-source-of-truth.js':['positionManagement'],
  'patch-v370-ot-mobile-fit.js':['ot'],
  'patch-v463-dashboard-offday-physician-only.js':['schedule','scheduler'],
  'patch-v281-position-admin-compact-stats-tabs.js':['positionMonth'],
  'patch-v297-position-month-image-export-slot-details.js':['positionMonth','positionMonthView'],
  'patch-v470-position-stat-room-groups-current-only.js':['positionMonth','positionManagement']
 };
 function currentPage(){try{return (typeof state!=='undefined'?state:g.state)?.page||'';}catch(_){return '';}}
 const pageOnly=new Set(['patch-v232-default-slot-templates.js','patch-v260-supabase-position-source-of-truth.js','patch-v281-position-admin-compact-stats-tabs.js','patch-v297-position-month-image-export-slot-details.js','patch-v470-position-stat-room-groups-current-only.js','patch-v463-dashboard-offday-physician-only.js']);
 function relevant(m){const t=m.target?.nodeType===1?m.target:m.target?.parentElement;return !!(t?.closest?.('#pageContent')||[...(m.addedNodes||[])].some(n=>n.nodeType===1&&(n.id==='pageContent'||n.querySelector?.('#pageContent'))));}

 function text(el,value){if(!el)return false;value=String(value??'');if(el.textContent===value){stats.unchanged++;return false;}el.textContent=value;stats.domWrites++;return true;}
 function html(el,value){if(!el)return false;value=String(value??'');if(el.innerHTML===value){stats.unchanged++;return false;}el.innerHTML=value;stats.domWrites++;return true;}
 function observe(name,cb){return new MutationObserver((records,observer)=>{
   const c=counts[name]||(counts[name]={callbacks:0,records:0,skipped:0});
   if(pageScope[name]&&!pageScope[name].includes(currentPage())){c.skipped++;return;}
   if(pageOnly.has(name)){records=records.filter(relevant);if(!records.length){c.skipped++;return;}}
   c.callbacks++;c.records+=records.length;return cb(records,observer);
 });}
 function bootLog(name,...args){boot.push(name);if(g.location?.search?.includes('perfdebug=1'))console.info(...args);}
 function routeKey(){let s={};try{s=typeof state!=='undefined'?state:g.state||{};}catch(_){}return [s.page,g.location?.hash,s.profile?.id,s.positionMonthKey,s.positionMonthViewKey,s.monthKey,s.otMenuV369,s.otMenuMonthV369,s.v524InternView,s.v524PhysicianView,s.viewAsMode].join('|');}
 let activeKey='',times=[],pending=null,timer=null,inRender=false,serial=0;
 const clearPending=()=>{if(timer!==null)clearTimeout(timer);timer=null;pending=null;};
 function userAction(e){if(e&&e.isTrusted===false)return;times=[];if(e?.type==='hashchange'||e?.type==='popstate'){serial++;clearPending();}}
 function run(fn,ctx,args){inRender=true;stats.renders++;try{return fn.apply(ctx,args);}finally{inRender=false;}}
 function wrap(fn){if(typeof fn!=='function'||fn.__cnmi709Guard)return fn;
  function guarded(...args){const key=routeKey(),t=now();if(key!==activeKey){activeKey=key;times=[];clearPending();}
   if(inRender){stats.reentrant++;return;}
   times=times.filter(v=>t-v<1000);
   if(times.length>=4){stats.coalesced++;pending={key,ctx:this,args,serial};if(timer===null)timer=setTimeout(()=>{const p=pending;pending=null;timer=null;if(!p||p.serial!==serial||p.key!==routeKey())return;times=[now(),now(),now(),now()];run(fn,p.ctx,p.args);},1100);return;}
   clearPending();times.push(t);return run(fn,this,args);
  } guarded.__cnmi709Guard=true;return guarded;
 }
 function install(){const old=g.renderPage;if(typeof old==='function'&&!old.__cnmi709Guard){const next=wrap(old);g.renderPage=next;try{renderPage=next;}catch(_){}}
  const nav=g.renderNav;if(typeof nav==='function'&&!nav.__cnmi709Count){const next=function(...args){stats.navRenders++;return nav.apply(this,args);};next.__cnmi709Count=true;g.renderNav=next;try{renderNav=next;}catch(_){}}
 }
 function snapshot(){return {version:'711',page:(()=>{try{return (typeof state!=='undefined'?state:g.state)?.page||'';}catch(_){return '';}})(),...stats,startupPatches:boot.length,network:{...(g.cnmiV316FetchGuard?.stats||{})},observers:Object.entries(counts).map(([patch,c])=>({patch,...c})).sort((a,b)=>b.callbacks-a.callbacks)};}
 function report(){const s=snapshot();console.info('[Staff Planner v711]',{...s,observers:undefined});console.table(s.observers.slice(0,15));return s;}
 let longTasks=0,longTaskMs=0;
 try{new PerformanceObserver(list=>{for(const e of list.getEntries()){longTasks++;longTaskMs+=e.duration;}}).observe({type:'longtask',buffered:false});}catch(_){}
 function sample(ms=10000){ms=Math.max(1000,Math.min(30000,Number(ms)||10000));const a=snapshot(),started=performance.now(),lt=longTasks,lms=longTaskMs;return new Promise(resolve=>setTimeout(()=>{const b=snapshot(),prev=new Map(a.observers.map(x=>[x.patch,x]));const out={durationMs:Math.round(performance.now()-started),requestedMs:ms,longTasks:longTasks-lt,longTaskMs:Math.round(longTaskMs-lms),authEntries:(b.authEntries||0)-(a.authEntries||0),authEventsSkipped:(b.authEventsSkipped||0)-(a.authEventsSkipped||0),page:b.page,renders:b.renders-a.renders,navRenders:b.navRenders-a.navRenders,coalesced:b.coalesced-a.coalesced,domWrites:b.domWrites-a.domWrites,network:Object.fromEntries(Object.entries(b.network).map(([k,v])=>[k,v-(a.network[k]||0)])),observers:b.observers.map(x=>({patch:x.patch,callbacks:x.callbacks-(prev.get(x.patch)?.callbacks||0),records:x.records-(prev.get(x.patch)?.records||0)})).filter(x=>x.callbacks>0).sort((a,b)=>b.callbacks-a.callbacks)};console.info('[Staff Planner v711 sample]',{...out,observers:undefined});console.table(out.observers.slice(0,15));resolve(out);},ms));}
 g.cnmiPerf={text,html,observe,bootLog,report,sample,snapshot,install,note,_test:{wrap,userAction}};
 if(g.document){for(const e of ['click','change','input','keydown','submit'])document.addEventListener(e,userAction,true);g.addEventListener?.('hashchange',userAction);g.addEventListener?.('popstate',userAction);}
})(window);
