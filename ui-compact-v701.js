/* v701: show optional long explanations on request; avoid blocking navigation or changing data. */
(function(){'use strict';
  let queued=false;
  function compact(){
    const root=document.getElementById('pageContent');if(!root||root.querySelector('#v700-training-page'))return;
    const items=root.querySelectorAll('.section-title p.hint,.section-title p.muted,.section-title p.muted,.card > p.hint');
    for(const item of items){
      if(item.dataset.v701Done||item.closest('details,form,[role="alert"],.warning,.error,.notice') || (item.textContent||'').trim().length<115)continue;
      item.dataset.v701Done='1';
      const drawer=document.createElement('details');drawer.className='v701-help-drawer v701-inline-guide';
      const head=document.createElement('summary');head.textContent='วิธีใช้';
      item.parentNode?.insertBefore(drawer,item);drawer.append(head,item);
    }
  }
  function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;compact();});}
  function init(){const host=document.getElementById('pageContent');if(!host)return;
    window.cnmiPerf.observe("ui-compact-v701.js",schedule).observe(host,{childList:true});schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
