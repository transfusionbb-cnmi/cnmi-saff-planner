/* ===== BEGIN patch-v659-physician-status-callable.js ===== */
try {
/* CNMI Staff Planner v659 — Keep physician Consult contact available during activities or leave.
 * Only changes the contact control on Dashboard > แพทย์ Consult.
 * Readiness, duty assignments, leave/activity data and on-call rules stay unchanged.
 */
(() => {
  'use strict';
  const VERSION = 'V659_PHYSICIAN_STATUS_CALLABLE';
  if (window.__CNMI_V659_PHYSICIAN_STATUS_CALLABLE__) return;
  window.__CNMI_V659_PHYSICIAN_STATUS_CALLABLE__ = true;

  const text = value => String(value == null ? '' : value).trim();
  const stateSafe = () => { try { return window.state || (typeof state !== 'undefined' ? state : {}) || {}; } catch (_) { return window.state || {}; } };
  const dateOnly = value => { const d = text(value).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : ''; };
  function selectedDate() {
    try {
      const d = dateOnly(window.cnmiDashboardDateV443?.selectedDate?.()) || dateOnly(stateSafe().dashboardDateV443);
      if (d) return d;
      if (typeof todayStr === 'function') return dateOnly(todayStr());
    } catch (_) { /* use local date */ }
    const now = new Date(), pad = n => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }
  function assignments(date) {
    let m = null;
    try { m = window.cnmiPhysicianConsultV452?.baseForDate?.(date); } catch (_) { /* no schedule loaded */ }
    if (!m) return [];
    return m.weekday ? [
      { id: m.donor, site: 'Donor', time: '08:00–16:00' },
      { id: m.bb, site: 'Blood Bank', time: '08:00–16:00' },
      { id: m.combined, site: 'Donor & BB', time: '16:00–08:00' }
    ] : [{ id: m.combined, site: 'Donor & BB', time: '24 ชม.' }];
  }
  function rowSite(row) {
    if (row.classList.contains('v456-mobile-consult-row'))
      return text(row.querySelector('.v456-mobile-consult-site')?.textContent);
    return text(row.querySelector('td:nth-child(2)')?.textContent);
  }
  function rowTime(row) {
    if (row.classList.contains('v456-mobile-consult-row'))
      return text(row.querySelector('.v456-mobile-consult-time')?.textContent);
    return text(row.querySelector('td:first-child')?.textContent);
  }
  function slotFor(row, index, rows, slots) {
    const site = rowSite(row).toLowerCase();
    const time = rowTime(row);
    if (slots.length === 1) return slots[0];
    if (/donor\s*(?:&|and|\+)\s*(?:bb|blood\s*bank)/i.test(site) || /16:?00\s*[–-]\s*08:?00|24\s*ชม/i.test(time)) return slots.find(s => s.site === 'Donor & BB') || null;
    if (/blood\s*bank|คลังเลือด/i.test(site)) return slots.find(s => s.site === 'Blood Bank') || null;
    if (/\bdonor\b|ห้องบริจาค/i.test(site)) return slots.find(s => s.site === 'Donor') || null;
    // Fallback only if the displayed table still has the exact number of duty rows.
    return rows.length === slots.length ? slots[index] : null;
  }
  function contactButton(badge, slot, mobile) {
    if (!slot?.id) return;
    if (badge.matches('button[data-v455-doctor-id]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `${badge.className} v455-doctor-contact-btn v659-consult-status-call${mobile ? ' v456-mobile-doctor-button' : ''}`;
    button.setAttribute('data-v455-doctor-id', String(slot.id));
    button.setAttribute('data-v455-site', slot.site);
    button.setAttribute('data-v455-time', slot.time);
    button.setAttribute('data-v659-status-call', '1');
    const label = text(badge.textContent);
    button.setAttribute('aria-label', `${label} ดูเบอร์โทรและโทรหาแพทย์`);
    button.title = 'แตะเพื่อดูเบอร์โทรแพทย์ (โทรได้แม้ติดกิจกรรมหรือลา)';
    const caption = document.createElement('span');
    caption.className = 'v659-consult-status-label';
    caption.textContent = label;
    const hint = document.createElement('span');
    hint.className = 'v659-consult-call-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = '☎ โทร';
    button.append(caption, hint);
    badge.replaceWith(button);
  }
  function makeCallable(root, date) {
    const card = root.querySelector?.('[data-v452-physician-card]');
    if (!card) return;
    const slots = assignments(date);
    if (!slots.length) return;
    const rowsDesktop = Array.from(card.querySelectorAll('.v452-dashboard-table tbody tr'));
    const rowsMobile = Array.from(card.querySelectorAll('.v456-mobile-consult-row'));
    for (const rows of [rowsDesktop, rowsMobile]) {
      rows.forEach((row, index) => {
        const slot = slotFor(row, index, rows, slots);
        if (!slot?.id) return; // Never invent a doctor contact for an unassigned shift.
        const isMobile = row.classList.contains('v456-mobile-consult-row');
        // Keep all availability and activity classes/text; change only span -> button.
        row.querySelectorAll('span.v512-consult-activity, span.v510-consult-leave').forEach(badge => contactButton(badge, slot, isMobile));
      });
    }
  }
  function decorate(html) {
    if (typeof html !== 'string' || !html.includes('data-v452-physician-card')) return html;
    try {
      const template = document.createElement('template');
      template.innerHTML = html;
      makeCallable(template.content, selectedDate());
      const holder = document.createElement('div');
      holder.appendChild(template.content.cloneNode(true));
      return holder.innerHTML;
    } catch (err) {
      console.warn(`[${VERSION}] could not decorate dashboard`, err);
      return html;
    }
  }
  const prior = (() => { try { return window.renderDashboard || (typeof renderDashboard === 'function' ? renderDashboard : null); } catch (_) { return window.renderDashboard || null; } })();
  if (typeof prior === 'function' && !prior.__v659CallableWrapped) {
    const wrapped = function renderDashboardV659() { return decorate(prior.apply(this, arguments)); };
    wrapped.__v659CallableWrapped = true;
    try { window.renderDashboard = renderDashboard = wrapped; }
    catch (_) { window.renderDashboard = wrapped; }
  }

  const style = document.createElement('style');
  style.id = 'cnmi-v659-consult-contact-style';
  style.textContent = `
    .v659-consult-status-call{appearance:none;-webkit-appearance:none;cursor:pointer;font-family:inherit;max-width:100%;gap:6px;flex-wrap:wrap;text-align:left;touch-action:manipulation;transition:filter .12s ease}
    .v659-consult-status-call:hover{filter:brightness(.96)}
    .v659-consult-status-call:focus-visible{outline:2px solid #1672ad;outline-offset:3px}
    .v659-consult-status-call .v659-consult-status-label{min-width:0;white-space:normal}
    .v659-consult-status-call .v659-consult-call-hint{font-size:.82em;white-space:nowrap;padding:1px 6px;border-radius:999px;border:1px solid currentColor;opacity:.95}
    @media(max-width:760px){.v659-consult-status-call{min-height:44px;padding:10px 12px}}
  `;
  document.head.appendChild(style);
  window.cnmiPhysicianContactV659 = { version: VERSION, makeCallable, decorate, assignments };
  window.cnmiPerf.bootLog("app-patches-v682.js",`${VERSION} loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v659-physician-status-callable.js failed",__cnmiPatchError); }
/* ===== END patch-v659-physician-status-callable.js ===== */

/* ===== BEGIN patch-v660-physician-oncall-readiness.js ===== */
try {
/* CNMI Staff Planner v660 — On-call Consult counts as staffed/ready when a physician is assigned.
 * Applies only to the Dashboard physician Consult readiness numerator.
 * In-hours Donor and Blood Bank still deduct overlapping leave and blocking activities.
 * On-call 16:00–08:00 (or 24h on holidays) counts when assigned, regardless of
 * leave/activity status. Contact buttons and status labels remain untouched.
 * No changes to stored schedules, leave, activity, authentication, or database.
 */
(() => {
  'use strict';
  const VERSION = 'V660_PHYSICIAN_ONCALL_READINESS';
  if (window.__CNMI_V660_PHYSICIAN_ONCALL_READINESS__) return;
  window.__CNMI_V660_PHYSICIAN_ONCALL_READINESS__ = true;

  const text = value => String(value == null ? '' : value).trim();
  const normDate = value => {
    const d = text(value).slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '';
  };
  const safeState = () => {
    try { return window.state || (typeof state !== 'undefined' ? state : {}) || {}; }
    catch (_) { return window.state || {}; }
  };
  function selectedDate() {
    try {
      const date = normDate(window.cnmiDashboardDateV443?.selectedDate?.())
        || normDate(safeState().dashboardDateV443);
      if (date) return date;
      if (typeof todayStr === 'function') return normDate(todayStr());
    } catch (_) { /* fall back to local day */ }
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function assignedSlots(date) {
    let schedule = null;
    try { schedule = window.cnmiPhysicianConsultV452?.baseForDate?.(date) || null; }
    catch (_) { /* schedule not available yet */ }
    if (!schedule) return [];
    const oncall = { id: schedule.combined || null, time: schedule.weekday ? '16:00–08:00' : '24 ชม.', oncall: true };
    if (!schedule.weekday) return [oncall];
    return [
      { id: schedule.donor || null, time: '08:00–16:00', oncall: false },
      { id: schedule.bb || null, time: '08:00–16:00', oncall: false },
      oncall
    ];
  }
  function hasActivity(id, date, time) {
    try { return !!window.cnmiPhysicianActivityV512?.physicianActivities?.(id, date, time)?.length; }
    catch (_) { return false; }
  }
  function hasLeave(id, date, time) {
    try { return !!window.cnmiPhysicianDashboardV510?.leaveStatusForTime?.(id, date, time); }
    catch (_) { return false; }
  }
  function calculate(date) {
    const slots = assignedSlots(date);
    let ready = 0, daytimeLeave = false, activity = false;
    slots.forEach(slot => {
      if (!slot.id) return; // No scheduled doctor: never add a ready physician.
      // Show the activity status, but never deduct an assigned on-call duty.
      const blockedActivity = hasActivity(slot.id, date, slot.time);
      if (blockedActivity) activity = true;
      if (slot.oncall) { ready += 1; return; }
      const blockedLeave = hasLeave(slot.id, date, slot.time);
      if (blockedLeave) daytimeLeave = true;
      if (!blockedLeave && !blockedActivity) ready += 1;
    });
    return { ready, total: slots.length, daytimeLeave, activity };
  }
  function apply(root, date) {
    const badge = root.querySelector?.('[data-v452-physician-card] .v452-ready');
    if (!badge) return false;
    const count = calculate(date);
    if (!count.total) return false;
    badge.textContent = `พร้อม ${count.ready}/${count.total}`;
    badge.classList.toggle('is-complete', count.ready === count.total);
    badge.classList.toggle('v510-has-leave', count.daytimeLeave);
    badge.classList.toggle('v512-has-activity', count.activity);
    badge.setAttribute('title', 'นับแพทย์เวรนอกเวลาเมื่อมีผู้รับผิดชอบ แม้มีสถานะประชุม อบรม หรือลา');
    return true;
  }
  function decorate(html) {
    if (typeof html !== 'string' || !html.includes('data-v452-physician-card')) return html;
    try {
      const template = document.createElement('template');
      template.innerHTML = html;
      if (!apply(template.content, selectedDate())) return html;
      const holder = document.createElement('div');
      holder.appendChild(template.content.cloneNode(true));
      return holder.innerHTML;
    } catch (err) {
      console.warn(`[${VERSION}] readiness display was not changed`, err);
      return html;
    }
  }
  const prior = (() => {
    try { return window.renderDashboard || (typeof renderDashboard === 'function' ? renderDashboard : null); }
    catch (_) { return window.renderDashboard || null; }
  })();
  if (typeof prior === 'function' && !prior.__v660ReadinessWrapped) {
    const wrapped = function renderDashboardV660() { return decorate(prior.apply(this, arguments)); };
    wrapped.__v660ReadinessWrapped = true;
    try { window.renderDashboard = renderDashboard = wrapped; }
    catch (_) { window.renderDashboard = wrapped; }
  }
  window.cnmiPhysicianReadinessV660 = { version: VERSION, selectedDate, assignedSlots, calculate, apply, decorate };
  window.cnmiPerf.bootLog("app-patches-v682.js",`${VERSION} loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v660-physician-oncall-readiness.js failed",__cnmiPatchError); }
/* ===== END patch-v660-physician-oncall-readiness.js ===== */

/* ===== BEGIN patch-v661-physician-daytime-contact-all-statuses.js ===== */
try {
/* CNMI Staff Planner v661 — Physician Consult phone access in every duty slot.
 * Restores the existing V455 phone popup on daytime consultation rows that
 * older leave/activity decorators rendered as noninteractive text.
 * Preserves the exact displayed activity/leave label and V660 readiness rules.
 * No database, assignments, leave data, login or PWA changes.
 */
(() => {
  'use strict';
  const VERSION = 'V661_PHYSICIAN_DAYTIME_CONTACT_ALL_STATUSES';
  if (window.__CNMI_V661_PHYSICIAN_DAYTIME_CONTACT_ALL_STATUSES__) return;
  window.__CNMI_V661_PHYSICIAN_DAYTIME_CONTACT_ALL_STATUSES__ = true;

  const txt = v => String(v == null ? '' : v).trim();
  const normDate = v => /^\d{4}-\d{2}-\d{2}$/.test(txt(v).slice(0,10)) ? txt(v).slice(0,10) : '';
  const safeState = () => {
    try { return window.state || (typeof state !== 'undefined' ? state : {}) || {}; }
    catch (_) { return window.state || {}; }
  };
  function selectedDate() {
    try {
      const selected = normDate(window.cnmiDashboardDateV443?.selectedDate?.())
        || normDate(safeState().dashboardDateV443);
      if (selected) return selected;
      const q = new URLSearchParams(txt(window.location?.hash).split('?')[1] || '');
      const fromUrl = normDate(q.get('date'));
      if (fromUrl) return fromUrl;
      if (typeof todayStr === 'function') return normDate(todayStr());
    } catch (_) { /* use local date */ }
    const d = new Date(), p = n => String(n).padStart(2,'0');
    return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
  }
  function dutySlots(date) {
    let model = null;
    try { model = window.cnmiPhysicianConsultV452?.baseForDate?.(date) || null; }
    catch (_) { /* schedule not loaded */ }
    if (!model) return [];
    const combined = { id:model.combined || null, site:'Donor & BB', time:model.weekday ? '16:00–08:00' : '24 ชม.' };
    return model.weekday ? [
      { id:model.donor || null, site:'Donor', time:'08:00–16:00' },
      { id:model.bb || null, site:'Blood Bank', time:'08:00–16:00' },
      combined
    ] : [combined];
  }
  function isMobileRow(row) { return row.classList.contains('v456-mobile-consult-row'); }
  function rowSite(row) {
    return txt(isMobileRow(row) ? row.querySelector('.v456-mobile-consult-site')?.textContent
      : row.querySelector('td:nth-child(2)')?.textContent);
  }
  function rowTime(row) {
    return txt(isMobileRow(row) ? row.querySelector('.v456-mobile-consult-time')?.textContent
      : row.querySelector('td:first-child')?.textContent);
  }
  function slotFor(row,index,rows,slots) {
    const site = rowSite(row).toLowerCase(), time = rowTime(row);
    if (slots.length === 1) return slots[0];
    if (/donor\s*(?:&|and|\+)\s*(?:bb|blood\s*bank)/i.test(site)
      || /16:?00\s*[–-]\s*08:?00|24\s*ชม/i.test(time))
      return slots.find(s => s.site === 'Donor & BB') || null;
    if (/blood\s*bank|คลังเลือด/i.test(site)) return slots.find(s => s.site === 'Blood Bank') || null;
    if (/\bdonor\b|ห้องบริจาค/i.test(site)) return slots.find(s => s.site === 'Donor') || null;
    // Index matching is only safe when the complete roster is present.
    return rows.length === slots.length ? slots[index] : null;
  }
  function contactControl(node,slot,isMobile) {
    if (!slot?.id || !node) return false;
    // V455 and V601 contact controls already work; never replace them.
    if (node.matches('[data-v455-doctor-id],[data-v601-oncall-contact]')) return false;
    if (node.querySelector('button,a[href^="tel:"]')) return false;
    if (node.classList.contains('v452-not-set') || /ยังไม่กำหนด/.test(txt(node.textContent))) return false;
    // A leave/activity badge can be a span or a div depending on renderer.
    const badge = node.matches('.v512-consult-activity,.v510-consult-leave');
    const plainPill = node.matches('.v452-doctor-pill');
    if (!badge && !plainPill) return false;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = `${node.className} v455-doctor-contact-btn v661-consult-call${isMobile ? ' v456-mobile-doctor-button' : ''}`;
    button.setAttribute('data-v455-doctor-id',String(slot.id));
    button.setAttribute('data-v455-site',slot.site);
    button.setAttribute('data-v455-time',slot.time);
    button.setAttribute('data-v661-consult-call','1');
    // Retain visible name/meeting times and accessibility metadata.
    const label = txt(node.textContent);
    button.setAttribute('aria-label',`${label} ดูเบอร์โทรแพทย์`);
    button.title = `${txt(node.title) ? `${txt(node.title)} · ` : ''}แตะเพื่อดูเบอร์โทรแพทย์`;
    const caption = document.createElement('span');
    caption.className = 'v661-consult-label';
    caption.textContent = label;
    button.appendChild(caption);
    if (badge) {
      const hint = document.createElement('span');
      hint.className = 'v661-consult-call-hint';
      hint.setAttribute('aria-hidden','true');
      hint.textContent = '☎ โทร';
      button.appendChild(hint);
    }
    node.replaceWith(button);
    return true;
  }
  function fixRow(row,slot) {
    if (!slot?.id) return 0;
    const target = isMobileRow(row)
      ? row.querySelector('.v456-mobile-consult-doctor')
      : row.querySelector('td:nth-child(3)');
    if (!target) return 0;
    // Use only the displayed doctor's badge, never assign a contact to an empty duty.
    const missing = target.querySelector('.v512-consult-activity,.v510-consult-leave,.v452-doctor-pill:not([data-v455-doctor-id]):not([data-v601-oncall-contact])');
    return contactControl(missing,slot,isMobileRow(row)) ? 1 : 0;
  }
  function makeCallable(root,date) {
    const card = root.querySelector?.('[data-v452-physician-card]');
    if (!card) return 0;
    const slots = dutySlots(date);
    if (!slots.length) return 0;
    let changed = 0;
    for (const rows of [
      [...card.querySelectorAll('.v452-dashboard-table tbody tr')],
      [...card.querySelectorAll('.v456-mobile-consult-row')]
    ]) {
      rows.forEach((row,index) => { changed += fixRow(row,slotFor(row,index,rows,slots)); });
    }
    return changed;
  }
  function decorate(html) {
    if (typeof html !== 'string' || !html.includes('data-v452-physician-card')) return html;
    try {
      const template = document.createElement('template');
      template.innerHTML = html;
      if (!makeCallable(template.content,selectedDate())) return html;
      const holder = document.createElement('div');
      holder.appendChild(template.content.cloneNode(true));
      return holder.innerHTML;
    } catch (err) {
      console.warn(`[${VERSION}] dashboard phone contact not changed`,err);
      return html;
    }
  }
  const prior = (() => {
    try { return window.renderDashboard || (typeof renderDashboard === 'function' ? renderDashboard : null); }
    catch (_) { return window.renderDashboard || null; }
  })();
  if (typeof prior === 'function' && !prior.__v661ContactWrapped) {
    const wrapped = function renderDashboardV661() { return decorate(prior.apply(this,arguments)); };
    wrapped.__v661ContactWrapped = true;
    try { window.renderDashboard = renderDashboard = wrapped; }
    catch (_) { window.renderDashboard = wrapped; }
  }
  const style = document.createElement('style');
  style.id = 'cnmi-v661-consult-contact-style';
  style.textContent = `
    .v661-consult-call{appearance:none;-webkit-appearance:none;cursor:pointer;font-family:inherit;text-align:left;max-width:100%;display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;touch-action:manipulation}
    .v661-consult-call:hover{filter:brightness(.95)}
    .v661-consult-call:focus-visible{outline:2px solid #1672ad;outline-offset:3px}
    .v661-consult-call .v661-consult-label{white-space:normal;min-width:0}
    .v661-consult-call-hint{font-size:.82em;white-space:nowrap;padding:1px 6px;border-radius:999px;border:1px solid currentColor}
    @media(max-width:760px){.v661-consult-call{min-height:44px;padding:9px 11px}}
  `;
  document.head.appendChild(style);
  window.cnmiPhysicianContactV661 = {version:VERSION,selectedDate,dutySlots,makeCallable,decorate};
  window.cnmiPerf.bootLog("app-patches-v682.js",`${VERSION} loaded`);
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v661-physician-daytime-contact-all-statuses.js failed",__cnmiPatchError); }
/* ===== END patch-v661-physician-daytime-contact-all-statuses.js ===== */

