/* ===== BEGIN patch-v600-stable-post593-oncall.js ===== */
try {
/* CNMI Staff Planner V600 — Stable post-V593 physician on-call fix
 * Base: V593 (known stable login/startup)
 * Scope:
 *   - Do NOT touch auth, startup, service worker, quota numbers, OT, HR, or database.
 *   - Physician normal leave affects regular daytime Consult only.
 *   - Physician on-call 16:00–08:00 and weekend/public-holiday 24h remain active.
 *   - Real overlapping physician activities still make on-call unavailable.
 */
(() => {
  'use strict';
  const VERSION = 'V600_STABLE_POST593_ONCALL';
  if (window.__CNMI_V600_STABLE_POST593_ONCALL__) return;
  window.__CNMI_V600_STABLE_POST593_ONCALL__ = true;

  const text = (v) => String(v ?? '').trim();
  const esc = (v) => {
    try { return typeof escapeHtml === 'function' ? escapeHtml(text(v)) : text(v); }
    catch (_) { return text(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  };
  const stateSafe = () => {
    try { return window.state || (typeof state !== 'undefined' ? state : {}) || {}; }
    catch (_) { return window.state || {}; }
  };
  const normDate = (v) => {
    const s = String(v || '').slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
  };
  const selectedDate = () => {
    try {
      return normDate(window.cnmiDashboardDateV443?.selectedDate?.())
        || normDate(stateSafe()?.dashboardDateV443)
        || normDate(typeof todayStr === 'function' ? todayStr() : '');
    } catch (_) {
      const d = new Date();
      const p = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
    }
  };
  const staffById = (id) => (stateSafe()?.staff || []).find(p => String(p?.id || '') === String(id || '')) || null;
  const nick = (id) => {
    const p = staffById(id);
    return text(p?.nickname || p?.full_name || p?.email || 'แพทย์');
  };

  function modelFor(date) {
    try { return window.cnmiPhysicianConsultV452?.baseForDate?.(date) || null; }
    catch (_) { return null; }
  }
  function isOnCallTime(time) {
    const t = text(time);
    return /16:?00\s*[–-]\s*08:?00|24\s*ชม|ตลอดวัน|ทั้งวัน|นอกเวลา|กลางคืน/i.test(t);
  }
  function activities(id, date, time) {
    try { return window.cnmiPhysicianActivityV512?.physicianActivities?.(id, date, time) || []; }
    catch (_) { return []; }
  }
  function activityLabel(a) {
    const type = text(a?.event_type) || 'กิจกรรม';
    const s = text(a?.start_time).slice(0, 5);
    const e = text(a?.end_time).slice(0, 5);
    const period = s && e ? `${s}–${e}` : (s ? `ตั้งแต่ ${s}` : 'ทั้งวัน');
    return type === 'อื่นๆ' ? `ติดกิจกรรม ${period}` : `${type} ${period}`;
  }
  function doctorHtml(id, site, time, mobile) {
    if (!id) return '<span class="v452-not-set">ยังไม่กำหนด</span>';
    return `<button type="button" class="v452-doctor-pill v455-doctor-contact-btn${mobile ? ' v456-mobile-doctor-button' : ''}" data-v455-doctor-id="${esc(id)}" data-v455-site="${esc(site)}" data-v455-time="${esc(time)}" aria-label="ดูเบอร์โทร ${esc(nick(id))}" title="แตะเพื่อดูเบอร์โทรแพทย์">${esc(nick(id))}</button>`;
  }
  function activityHtml(id, a) {
    return `<span class="v512-consult-activity" data-v512-physician-activity="1" title="${esc(text(a?.title) || 'แพทย์มีกิจกรรมทับช่วง Consult')}">${esc(nick(id))} · ${esc(activityLabel(a))}</span>`;
  }
  function rowTime(row) {
    if (!row) return '';
    const mobile = row.querySelector?.('.v456-mobile-consult-time');
    if (mobile) return text(mobile.textContent);
    const first = row.querySelector?.('td');
    return text(first?.textContent);
  }
  function replacementNode(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = String(html || '').trim();
    return tpl.content.firstElementChild || null;
  }

  function onCallAssignment(date) {
    const m = modelFor(date);
    if (!m) return null;
    if (m.weekday) return { id: m.combined || null, site: 'Donor & BB', time: '16:00–08:00' };
    return { id: m.combined || null, site: 'Donor & BB', time: '24 ชม.' };
  }

  function restoreOnCall(root, date) {
    const card = root.querySelector?.('[data-v452-physician-card]');
    const oncall = onCallAssignment(date);
    if (!card || !oncall) return;

    const acts = oncall.id ? activities(oncall.id, date, oncall.time) : [];
    card.querySelectorAll('tr,.v456-mobile-consult-row').forEach(row => {
      if (!isOnCallTime(rowTime(row))) return;
      row.querySelectorAll('.v510-consult-leave').forEach(badge => {
        const mobile = !!row.classList?.contains('v456-mobile-consult-row');
        const html = acts.length ? activityHtml(oncall.id, acts[0]) : doctorHtml(oncall.id, oncall.site, oncall.time, mobile);
        const node = replacementNode(html);
        if (node) badge.replaceWith(node);
      });
    });
  }

  function consultAssignments(date) {
    const m = modelFor(date);
    if (!m) return [];
    if (m.weekday) return [
      { id: m.donor || null, time: '08:00–16:00', oncall: false },
      { id: m.bb || null, time: '08:00–16:00', oncall: false },
      { id: m.combined || null, time: '16:00–08:00', oncall: true }
    ];
    return [{ id: m.combined || null, time: '24 ชม.', oncall: true }];
  }

  function recomputeReady(root, date) {
    const card = root.querySelector?.('[data-v452-physician-card]');
    if (!card) return;
    const list = consultAssignments(date);
    if (!list.length) return;

    let hasLeave = false;
    let hasActivity = false;
    let ready = 0;
    list.forEach(a => {
      if (!a.id) return;
      const acts = activities(a.id, date, a.time);
      if (acts.length) { hasActivity = true; return; }
      if (!a.oncall) {
        let leave = null;
        try { leave = window.cnmiPhysicianDashboardV510?.leaveStatusForTime?.(a.id, date, a.time) || null; }
        catch (_) { leave = null; }
        if (leave) { hasLeave = true; return; }
      }
      ready += 1;
    });

    const badge = card.querySelector('.v452-ready');
    if (badge) {
      badge.textContent = `พร้อม ${ready}/${list.length}`;
      badge.classList.toggle('is-complete', ready === list.length);
      badge.classList.toggle('v510-has-leave', hasLeave);
      badge.classList.toggle('v512-has-activity', hasActivity);
    }
  }

  // Consumers added after V510/V512 use this shared API. Make the rule explicit there too.
  try {
    const api = window.cnmiPhysicianDashboardV510;
    if (api?.leaveStatusForTime && !api.__v600OnCallWrapped) {
      const original = api.leaveStatusForTime.bind(api);
      api.leaveStatusForTime = function(id, date, time) {
        if (isOnCallTime(time)) return null;
        return original(id, date, time);
      };
      api.__v600OnCallWrapped = true;
    }
  } catch (err) {
    console.warn(`[${VERSION}] leave API patch skipped`, err);
  }

  function decorate(html) {
    if (typeof html !== 'string' || !html) return html;
    try {
      const tpl = document.createElement('template');
      tpl.innerHTML = html;
      const date = selectedDate();
      restoreOnCall(tpl.content, date);
      recomputeReady(tpl.content, date);
      const holder = document.createElement('div');
      holder.appendChild(tpl.content.cloneNode(true));
      return holder.innerHTML;
    } catch (err) {
      console.warn(`[${VERSION}] dashboard decorate skipped`, err);
      return html;
    }
  }

  const previousDashboard = (() => {
    try { return window.renderDashboard || (typeof renderDashboard === 'function' ? renderDashboard : null); }
    catch (_) { return window.renderDashboard || null; }
  })();
  if (typeof previousDashboard === 'function' && !previousDashboard.__v600OnCallWrapped) {
    const wrapped = function renderDashboardV600() {
      return decorate(previousDashboard.apply(this, arguments));
    };
    wrapped.__v600OnCallWrapped = true;
    try { window.renderDashboard = renderDashboard = wrapped; }
    catch (_) { window.renderDashboard = wrapped; }
  }

  window.cnmiV600 = { version: VERSION, isOnCallTime, onCallAssignment, decorate };
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded — V593 startup/auth preserved`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v600-stable-post593-oncall.js failed",__cnmiPatchError); }
/* ===== END patch-v600-stable-post593-oncall.js ===== */

/* ===== BEGIN patch-v601-physician-oncall-contact-restore.js ===== */
try {
/* CNMI Staff Planner V601 — Physician on-call contact restore
 * Base: V600 stable rebuild from V593
 * Scope only:
 *   - Normal physician leave affects daytime Consult only.
 *   - On-call (16:00–08:00 / 24h weekend-holiday) ignores normal leave.
 *   - The assigned on-call physician is restored as a tappable/clickable contact button.
 *   - Real overlapping blocking activities still make that Consult slot unavailable.
 * No auth/startup/PWA/quota/OT/HR/database changes.
 */
(() => {
  'use strict';
  const VERSION = 'V601_PHYSICIAN_ONCALL_CONTACT_RESTORE';
  if (window.__CNMI_V601_PHYSICIAN_ONCALL_CONTACT_RESTORE__) return;
  window.__CNMI_V601_PHYSICIAN_ONCALL_CONTACT_RESTORE__ = true;

  const txt = (v) => String(v ?? '').trim();
  const esc = (v) => txt(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const S = () => { try { return window.state || (typeof state !== 'undefined' ? state : {}) || {}; } catch (_) { return window.state || {}; } };
  const normDate = (v) => { const s = txt(v).slice(0,10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; };
  const selectedDate = () => {
    try {
      return normDate(window.cnmiDashboardDateV443?.selectedDate?.())
        || normDate(S()?.dashboardDateV443)
        || normDate(typeof todayStr === 'function' ? todayStr() : '');
    } catch (_) {
      const d = new Date(), p = n => String(n).padStart(2,'0');
      return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
    }
  };
  const person = (id) => (S()?.staff || []).find(p => String(p?.id || '') === String(id || '')) || null;
  const shortName = (id) => { const p = person(id); return txt(p?.nickname || p?.full_name || p?.email || 'แพทย์'); };

  function modelFor(date) {
    try { return window.cnmiPhysicianConsultV452?.baseForDate?.(date) || null; }
    catch (_) { return null; }
  }
  function onCallAssignment(date) {
    const m = modelFor(date);
    if (!m) return null;
    return m.weekday
      ? { id: m.combined || null, site: 'Donor & BB', time: '16:00–08:00' }
      : { id: m.combined || null, site: 'Donor & BB', time: '24 ชม.' };
  }
  function isOnCallTime(v) {
    const s = txt(v);
    return /16:?00\s*[–-]\s*08:?00|24\s*ชม|ตลอดวัน|ทั้งวัน|นอกเวลา|กลางคืน/i.test(s);
  }
  function blockingActivities(id,date,time) {
    try { return window.cnmiPhysicianActivityV512?.physicianActivities?.(id,date,time) || []; }
    catch (_) { return []; }
  }
  function buttonHtml(a, mobile=false) {
    if (!a?.id) return '<span class="v452-not-set">ยังไม่กำหนด</span>';
    return `<button type="button" class="v452-doctor-pill v455-doctor-contact-btn${mobile?' v456-mobile-doctor-button':''}" data-v601-oncall-contact="1" data-v601-doctor-id="${esc(a.id)}" data-v601-site="${esc(a.site)}" data-v601-time="${esc(a.time)}" aria-label="ดูเบอร์โทร ${esc(shortName(a.id))}" title="แตะเพื่อดูเบอร์โทรแพทย์ On-call">${esc(shortName(a.id))}</button>`;
  }
  function activityHtml(a, activity) {
    const label = (() => {
      try {
        const type = txt(activity?.event_type) || 'กิจกรรม';
        const st = txt(activity?.start_time).slice(0,5), en = txt(activity?.end_time).slice(0,5);
        const period = st && en ? `${st}–${en}` : (st ? `ตั้งแต่ ${st}` : 'ทั้งวัน');
        return type === 'อื่นๆ' ? `ติดกิจกรรม ${period}` : `${type} ${period}`;
      } catch (_) { return 'ติดกิจกรรม'; }
    })();
    return `<span class="v512-consult-activity" data-v512-physician-activity="1" title="แพทย์มีกิจกรรมทับช่วง On-call">${esc(shortName(a.id))} · ${esc(label)}</span>`;
  }

  function replaceDesktop(card,a,blocked) {
    const rows = [...card.querySelectorAll('.v452-dashboard-table tbody tr')];
    rows.forEach(row => {
      const cells = [...row.children];
      if (cells.length < 3) return;
      const time = txt(cells[0]?.textContent);
      if (!isOnCallTime(time)) return;
      // Authoritative rule: the on-call assignment is independent of normal daytime leave.
      cells[2].innerHTML = blocked ? activityHtml(a, blocked) : buttonHtml(a, false);
    });
  }
  function replaceMobile(card,a,blocked) {
    card.querySelectorAll('.v456-mobile-consult-row').forEach(row => {
      const time = txt(row.querySelector('.v456-mobile-consult-time')?.textContent);
      if (!isOnCallTime(time)) return;
      const holder = row.querySelector('.v456-mobile-consult-doctor');
      if (!holder) return;
      const label = holder.querySelector('.v456-mobile-doctor-label')?.cloneNode(true);
      holder.innerHTML = '';
      if (label) holder.appendChild(label);
      const tpl = document.createElement('template');
      tpl.innerHTML = blocked ? activityHtml(a, blocked) : buttonHtml(a, true);
      if (tpl.content.firstElementChild) holder.appendChild(tpl.content.firstElementChild);
    });
  }
  function restoreOnCallContact(root,date) {
    const card = root.querySelector?.('[data-v452-physician-card]');
    const a = onCallAssignment(date);
    if (!card || !a) return;
    const acts = a.id ? blockingActivities(a.id,date,a.time) : [];
    const blocked = acts[0] || null;
    replaceDesktop(card,a,blocked);
    replaceMobile(card,a,blocked);

    // Keep readiness aligned with the visible rule: leave never removes on-call readiness.
    try {
      const m = modelFor(date);
      const assignments = !m ? [] : (m.weekday
        ? [
            {id:m.donor,time:'08:00–16:00',oncall:false},
            {id:m.bb,time:'08:00–16:00',oncall:false},
            {id:m.combined,time:'16:00–08:00',oncall:true}
          ]
        : [{id:m.combined,time:'24 ชม.',oncall:true}]);
      let ready = 0, hasLeave = false, hasActivity = false;
      assignments.forEach(x => {
        if (!x.id) return;
        const actsX = blockingActivities(x.id,date,x.time);
        if (actsX.length) { hasActivity = true; return; }
        if (!x.oncall) {
          let leave = null;
          try { leave = window.cnmiPhysicianDashboardV510?.leaveStatusForTime?.(x.id,date,x.time) || null; } catch (_) {}
          if (leave) { hasLeave = true; return; }
        }
        ready += 1;
      });
      const badge = card.querySelector('.v452-ready');
      if (badge && assignments.length) {
        badge.textContent = `พร้อม ${ready}/${assignments.length}`;
        badge.classList.toggle('is-complete', ready === assignments.length);
        badge.classList.toggle('v510-has-leave', hasLeave);
        badge.classList.toggle('v512-has-activity', hasActivity);
      }
    } catch (_) {}
  }

  function decorate(html) {
    if (typeof html !== 'string' || !html || !html.includes('data-v452-physician-card')) return html;
    try {
      const tpl = document.createElement('template');
      tpl.innerHTML = html;
      restoreOnCallContact(tpl.content, selectedDate());
      const holder = document.createElement('div');
      holder.appendChild(tpl.content.cloneNode(true));
      return holder.innerHTML;
    } catch (err) {
      console.warn(`[${VERSION}] decorate skipped`, err);
      return html;
    }
  }

  const previousDashboard = (() => {
    try { return window.renderDashboard || (typeof renderDashboard === 'function' ? renderDashboard : null); }
    catch (_) { return window.renderDashboard || null; }
  })();
  if (typeof previousDashboard === 'function' && !previousDashboard.__v601Wrapped) {
    const wrapped = function renderDashboardV601() { return decorate(previousDashboard.apply(this, arguments)); };
    wrapped.__v601Wrapped = true;
    try { window.renderDashboard = renderDashboard = wrapped; } catch (_) { window.renderDashboard = wrapped; }
  }

  // Dedicated click path for the restored on-call button. It deliberately does not depend
  // on the old leave badge DOM and therefore remains tappable after the V510/V512 decorators.
  document.addEventListener('click', (e) => {
    const b = e.target?.closest?.('[data-v601-oncall-contact]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    const id = b.getAttribute('data-v601-doctor-id') || '';
    const site = b.getAttribute('data-v601-site') || 'Donor & BB';
    const time = b.getAttribute('data-v601-time') || '';
    try {
      if (window.cnmiPhysicianPhoneV455?.openDoctor) {
        window.cnmiPhysicianPhoneV455.openDoctor(id,site,time);
        return;
      }
    } catch (_) {}
    const p = person(id), raw = txt(p?.phone || p?.contact_phone);
    if (!raw) {
      try { if (typeof toast === 'function') toast('ยังไม่มีเบอร์โทรแพทย์ในข้อมูลผู้ใช้งาน'); } catch (_) {}
      return;
    }
    const digits = raw.replace(/[^\d+]/g,'');
    const html = `<div style="text-align:center"><h3>${esc(shortName(id))}</h3><p>${esc(raw)}</p><a class="primary-btn" href="tel:${esc(digits)}">☎ โทรออก</a></div>`;
    try { if (typeof showModal === 'function') showModal(html,{small:true}); }
    catch (_) { window.location.href = `tel:${digits}`; }
  }, true);

  window.cnmiV601 = {version:VERSION,restoreOnCallContact,onCallAssignment,isOnCallTime};
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded — on-call leave independence + contact restored`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v601-physician-oncall-contact-restore.js failed",__cnmiPatchError); }
/* ===== END patch-v601-physician-oncall-contact-restore.js ===== */

/* ===== BEGIN patch-v602-hr-export-diagnostic-fallback.js ===== */
try {
/* CNMI Staff Planner V602 — HR Export Diagnostic + Snapshot-safe fallback
 * Base: V601
 * Scope:
 *   - Keep V532 per-person preflight guard intact.
 *   - Show a centered, readable error dialog when Export is blocked.
 *   - Snapshot-table/configuration failures no longer make the Excel button appear dead:
 *     if preflight itself passes, Excel may continue while a local fallback audit record is kept.
 *   - Never bypass a real Staff_Total / HR_OT / copy mismatch.
 */
(() => {
  'use strict';
  const VERSION = 'V602_HR_EXPORT_DIAGNOSTIC_FALLBACK';
  if (window.__CNMI_V602_HR_EXPORT_DIAGNOSTIC_FALLBACK__) return;
  window.__CNMI_V602_HR_EXPORT_DIAGNOSTIC_FALLBACK__ = true;

  const text = v => String(v ?? '').trim();
  const esc = v => text(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const api = () => window.cnmiV532ExportGuard || null;
  const fallbackKey = batchId => `cnmi-v602-export-fallback:${text(batchId) || 'unknown'}`;

  function centeredDialog(title, message, tone='error') {
    const lines = text(message).split(/\n+/).map(s => s.replace(/^\s*[•-]\s*/, '').trim()).filter(Boolean);
    const list = lines.length > 1
      ? `<ul class="v602-export-list">${lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
      : `<p class="v602-export-message">${esc(lines[0] || message)}</p>`;
    const html = `<div class="v602-export-dialog ${tone === 'warn' ? 'is-warn' : 'is-error'}">
      <div class="v602-export-icon">${tone === 'warn' ? '!' : '×'}</div>
      <h3>${esc(title)}</h3>
      ${list}
      <p class="v602-export-help">${tone === 'warn'
        ? 'ไฟล์ Excel จะยังสร้างได้ เพราะการตรวจยอดผ่านแล้ว แต่ Snapshot บน Supabase ยังบันทึกไม่ได้ กรุณาให้ Admin ติดตั้ง/ตรวจ SQL V532 ภายหลัง'
        : 'ระบบยังไม่ Export เพื่อป้องกันยอด HR ผิด กรุณาแก้รายการที่แจ้ง แล้วกด Export ใหม่'}</p>
    </div>`;
    try {
      if (typeof showModal === 'function') { showModal(html); return; }
    } catch (_) {}
    const modal = document.getElementById('modal'), body = document.getElementById('modalBody');
    if (modal && body) {
      body.innerHTML = html;
      modal.classList.remove('hidden');
      return;
    }
    window.alert(`${title}\n\n${text(message)}`);
  }

  function snapshotProblem(err) {
    const s = text(err?.message || err);
    return /ot_export_snapshots|SQL_V532|V532.*SQL|42P01|42501|row[- ]level security|permission denied|schema cache|does not exist|relation .*snapshot|snapshot.*supabase/i.test(s);
  }

  function saveLocalFallback(ctx, report, phase, err) {
    try {
      const source = ctx?.data?.source || ctx?.source || {};
      const cycle = ctx?.data?.cycle || ctx?.cycle || {};
      const payload = {
        version: VERSION,
        saved_at: new Date().toISOString(),
        phase,
        batch_id: ctx?.batchId || null,
        filename: ctx?.filename || null,
        source,
        cycle,
        preflight: report ? {
          ok: !!report.ok,
          errors: report.errors || [],
          warnings: report.warnings || [],
          hr_row_count: report.hr_row_count,
          copy_row_count: report.copy_row_count,
          expected_row_count: report.expected_row_count,
          total_claimed_hours: report.total_claimed_hours,
          total_money: report.total_money,
          staff: report.details || []
        } : null,
        error: text(err?.message || err)
      };
      localStorage.setItem(fallbackKey(ctx?.batchId), JSON.stringify(payload));
      return true;
    } catch (_) { return false; }
  }

  function reportMessage(report) {
    const errors = Array.isArray(report?.errors) ? report.errors : [];
    if (!errors.length) return 'ไม่พบรายละเอียดจุดที่ไม่ตรง กรุณารีเฟรชหน้าแล้วลองใหม่';
    const shown = errors.slice(0, 12);
    if (errors.length > shown.length) shown.push(`และอีก ${errors.length - shown.length} จุด`);
    return shown.join('\n');
  }

  function install() {
    const guard = api();
    if (!guard || guard.__v602Wrapped) return false;
    guard.__v602Wrapped = true;

    const oldPre = guard.preExport;
    const oldPost = guard.postExport;
    const oldFailed = guard.exportFailed;

    guard.preExport = async function(ctx) {
      let report = null;
      try { report = typeof guard.preflightReport === 'function' ? guard.preflightReport(ctx) : null; } catch (_) {}

      if (report && !report.ok) {
        centeredDialog('Export HR ยังไม่ได้ — พบยอดไม่ตรง', reportMessage(report), 'error');
        const err = new Error(`V602 หยุด Export เพราะยอดไม่ตรงกัน\n${reportMessage(report)}`);
        err.cnmiV602Preflight = true;
        throw err;
      }

      try {
        const out = typeof oldPre === 'function' ? await oldPre.apply(this, arguments) : report;
        window.__CNMI_V602_FALLBACK_EXPORT__ = null;
        return out || report;
      } catch (err) {
        if (snapshotProblem(err) && report?.ok) {
          saveLocalFallback(ctx, report, 'prepared-local-fallback', err);
          window.__CNMI_V602_FALLBACK_EXPORT__ = { batchId: ctx?.batchId, ctx, report, error: text(err?.message || err) };
          centeredDialog('Snapshot Supabase ยังบันทึกไม่ได้', text(err?.message || err), 'warn');
          try { if (typeof showToast === 'function') showToast('ยอดตรวจผ่านแล้ว • ใช้ Local Audit ชั่วคราวและสร้าง Excel ต่อ', {tone:'warning'}); } catch (_) {}
          return report;
        }
        centeredDialog('Export HR ไม่สำเร็จ', text(err?.message || err || 'เกิดข้อผิดพลาดก่อนสร้างไฟล์'), 'error');
        throw err;
      }
    };

    guard.postExport = async function(ctx) {
      const fb = window.__CNMI_V602_FALLBACK_EXPORT__;
      if (fb && (!fb.batchId || fb.batchId === ctx?.batchId)) {
        saveLocalFallback(ctx, fb.report, 'exported-local-fallback', fb.error || 'Supabase snapshot unavailable');
        window.__CNMI_V602_FALLBACK_EXPORT__ = null;
        try { if (typeof showToast === 'function') showToast(`Export Excel สำเร็จ • Batch ${ctx?.batchId || '-'} • Snapshot เก็บ Local ชั่วคราว`, {tone:'warning'}); } catch (_) {}
        return fb.report;
      }
      try {
        return typeof oldPost === 'function' ? await oldPost.apply(this, arguments) : undefined;
      } catch (err) {
        let report = null;
        try { report = typeof guard.preflightReport === 'function' ? guard.preflightReport(ctx) : null; } catch (_) {}
        if (snapshotProblem(err) && report?.ok) {
          saveLocalFallback(ctx, report, 'exported-local-fallback', err);
          centeredDialog('Excel สร้างแล้ว แต่ Snapshot Supabase ยังบันทึกไม่ได้', text(err?.message || err), 'warn');
          return report;
        }
        throw err;
      }
    };

    guard.exportFailed = async function(ctx, err) {
      if (err?.cnmiV602Preflight) return;
      try { return typeof oldFailed === 'function' ? await oldFailed.apply(this, arguments) : undefined; }
      catch (_) { return undefined; }
    };

    console.info(`[${VERSION}] wrapped V532 export guard`);
    return true;
  }

  function decorateButton(root=document) {
    root.querySelectorAll?.('[data-export-hr-v318],[data-export-hr-v241]').forEach(btn => {
      if (btn.dataset.v602Decorated) return;
      btn.dataset.v602Decorated = '1';
      btn.title = 'ตรวจยอดก่อน แล้วสร้าง Excel HR';
    });
  }

  const css = document.createElement('style');
  css.textContent = `
    .v602-export-dialog{max-width:720px;margin:0 auto;padding:6px 4px 2px;text-align:left}
    .v602-export-dialog .v602-export-icon{width:46px;height:46px;border-radius:999px;display:grid;place-items:center;margin:0 auto 10px;font-size:30px;font-weight:900;line-height:1}
    .v602-export-dialog.is-error .v602-export-icon{background:#fee2e2;color:#b91c1c}
    .v602-export-dialog.is-warn .v602-export-icon{background:#fef3c7;color:#92400e}
    .v602-export-dialog h3{text-align:center;margin:0 0 12px;font-size:20px}
    .v602-export-list{margin:8px 0 12px;padding:12px 12px 12px 30px;border:1px solid #fecaca;border-radius:12px;background:#fff7f7;max-height:42vh;overflow:auto}
    .v602-export-dialog.is-warn .v602-export-list{border-color:#fde68a;background:#fffbeb}
    .v602-export-list li{margin:6px 0;line-height:1.5}
    .v602-export-message{padding:12px;border-radius:12px;background:#f8fafc;white-space:pre-wrap;line-height:1.55}
    .v602-export-help{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#eff6ff;color:#1e3a5f;font-size:13px;line-height:1.5}
  `;
  document.head.appendChild(css);

  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    if (install() || tries > 80) clearInterval(timer);
    decorateButton();
  }, 125);

  const mo = window.cnmiPerf.observe("patch-v602-hr-export-diagnostic-fallback.js",() => decorateButton());
  if (document.documentElement) mo.observe(document.documentElement, {childList:true, subtree:true});
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => decorateButton(), {once:true});
  else decorateButton();

  window.cnmiV602 = {version:VERSION, install, snapshotProblem};
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v602-hr-export-diagnostic-fallback.js failed",__cnmiPatchError); }
/* ===== END patch-v602-hr-export-diagnostic-fallback.js ===== */

/* ===== BEGIN patch-v606-leave-quota-review-dedupe.js ===== */
try {
/* CNMI Staff Planner — V606
   Leave history quota review dedupe
   - Prevent repeated green "ตรวจโควตาแล้ว" cards when renderLeavePage is wrapped more than once.
   - Keep one canonical quota review card only.
*/
(() => {
  'use strict';
  if (window.__CNMI_V606_LEAVE_QUOTA_REVIEW_DEDUPE__) return;
  window.__CNMI_V606_LEAVE_QUOTA_REVIEW_DEDUPE__ = true;

  const VERSION = 'V606_LEAVE_QUOTA_REVIEW_DEDUPE';

  function dedupeHtml(html) {
    let out = String(html ?? '');
    const marker = 'data-v576-review-card';
    if (!out.includes(marker)) return out;

    let seen = false;
    out = out.replace(/<div class="v576-review-card(?: v576-review-ok)?" data-v576-review-card>[\s\S]*?<\/div>/g, (card) => {
      if (seen) return '';
      seen = true;
      return card;
    });
    return out;
  }

  function installRenderGuard() {
    let base = null;
    try { base = window.renderLeavePage || (typeof renderLeavePage === 'function' ? renderLeavePage : null); }
    catch (_) { base = window.renderLeavePage || null; }
    if (typeof base !== 'function' || base.__v606QuotaReviewDedupe) return false;

    const wrapped = function renderLeavePageV606() {
      return dedupeHtml(base.apply(this, arguments));
    };
    wrapped.__v606QuotaReviewDedupe = true;
    try { window.renderLeavePage = wrapped; renderLeavePage = wrapped; }
    catch (_) { window.renderLeavePage = wrapped; }
    return true;
  }

  function dedupeDom() {
    try {
      const cards = [...document.querySelectorAll('.v576-review-card[data-v576-review-card], .v576-review-card.v576-review-ok')];
      cards.slice(1).forEach(el => el.remove());
    } catch (_) {}
  }

  function versionChip() {
    try {
      document.querySelectorAll('.v520-version-chip,.v542-version-chip,.v524-version-chip').forEach(chip => {
        chip.textContent !== 'v710' && (chip.textContent='v710');
        chip.title !== 'Staff Planner v710 · Performance & Modular Runtime' && (chip.title='Staff Planner v710 · Performance & Modular Runtime');
      });
    } catch (_) {}
  }

  installRenderGuard();
  dedupeDom();
  versionChip();

  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    installRenderGuard();
    dedupeDom();
    versionChip();
    if (tries >= 80) clearInterval(timer);
  }, 100);

  window.addEventListener('pageshow', () => { installRenderGuard(); dedupeDom(); versionChip(); });
  window.cnmiPerf.bootLog("app-patches-v682.js",`[${VERSION}] loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v606-leave-quota-review-dedupe.js failed",__cnmiPatchError); }
/* ===== END patch-v606-leave-quota-review-dedupe.js ===== */

