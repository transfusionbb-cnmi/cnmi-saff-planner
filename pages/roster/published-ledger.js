/* ===== BEGIN patch-v647-integer-carryover-ledger.js ===== */
try {
/* Staff Planner v647 — whole-number roster fairness balances.
 * Maintain precise historical arithmetic; quantize cumulative and opening
 * balances at the reporting boundary, deriving the displayed monthly gap
 * as the difference. This avoids month-by-month rounding drift.
 * Does not change duty counts, fractional duty units, OT/payroll or trade data.
 */
(function () {
  'use strict';
  const api = window.cnmiV336ContinuousBalance;
  const mod = api && api._test;
  if (!mod || typeof mod.buildBalanceData !== 'function' || window.__CNMI_V647_INTEGER_BALANCE__) return;
  window.__CNMI_V647_INTEGER_BALANCE__ = true;
  const previous = mod.buildBalanceData;
  // Round positive and negative amounts symmetrically; -0.5 must become -1.
  function whole(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 0;
    const result = Math.sign(number) * Math.floor(Math.abs(number) + 0.5 + 1e-9);
    return result || 0;
  }
  function integerFixed(f) {
    const carry = whole(f.carry), cumulative = whole(f.cumulative);
    const holidayCarry = whole(f.holidayCarry), holidayCumulative = whole(f.holidayCumulative);
    let status = f.status, tone = f.tone;
    if (!/ลาระยะยาว/.test(String(status || ''))) {
      if (/เริ่มนับเวรใหม่/.test(String(status || '')) && cumulative === 0) {
        status = 'เริ่มนับเวรใหม่เดือนนี้'; tone = 'blue';
      } else if (cumulative > 0) {
        status = 'เวรสะสมมากกว่าเฉลี่ย'; tone = 'orange';
      } else if (cumulative < 0) {
        status = 'เวรสะสมน้อยกว่าเฉลี่ย'; tone = 'blue';
      } else {
        status = 'สมดุลสะสม'; tone = 'green';
      }
    }
    return {
      ...f, status, tone,
      carry, cumulative, gap: cumulative - carry,
      holidayCarry, holidayCumulative, holidayGap: holidayCumulative - holidayCarry
    };
  }
  function integerBalance(staffList, assignments, key) {
    const data = previous.apply(this, arguments);
    // V644 caches the original data. NEVER mutate its raw floats or we lose
    // the precise month-to-month continuity when navigating between months.
    if (!data || !Array.isArray(data.groups)) return data;
    return {
      ...data,
      groups: data.groups.map(group => ({
        ...group,
        rows: (group.rows || []).map(row => ({...row, fixed: integerFixed(row.fixed || {})}))
      }))
    };
  }
  mod.buildBalanceData = integerBalance;
  window.cnmiV647IntegerBalance = {
    version: 'v647', whole,
    _test: {integerFixed, integerBalance}
  };
  window.cnmiPerf.bootLog("app-patches-v682.js",'[v647] Whole-number carryovers and cumulative balances enabled');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v647-integer-carryover-ledger.js failed",__cnmiPatchError); }
/* ===== END patch-v647-integer-carryover-ledger.js ===== */

/* ===== BEGIN patch-v648-published-plan-snapshots.js ===== */
try {
/* CNMI Staff Planner v650 — versioned monthly plans confirmed by Admin publication.
 * Requires roster_plan_snapshots SQL migration; never stores authoritative baselines
 * in localStorage. Existing published months without snapshots remain LEGACY estimates.
 * Trades/OT continue to use live roster_assignments; only fairness baselines use snapshots.
 */
(function () {
  'use strict';
  const API = window.cnmiV336ContinuousBalance;
  const mod = API && API._test;
  if (!mod || typeof mod.reconstructBaseline !== 'function' || window.__CNMI_V648_PUBLISHED_PLANS__) return;
  window.__CNMI_V648_PUBLISHED_PLANS__ = true;
  const previousReconstruct = mod.reconstructBaseline;
  const published = new Map();
  let loaded = false, loading = null, lastError = '';
  const norm = v => String(v == null ? '' : v);
  const month = v => norm(v).slice(0, 7);
  const S = () => { try { return state || window.state || {}; } catch (_) { return window.state || {}; } };
  const DB = () => { try { return sb || window.sb || null; } catch (_) { return window.sb || null; } };
  const isAdmin = () => norm(S()?.profile?.role).toLowerCase() === 'admin';
  function invalidate() {
    try { window.cnmiV644Balance?.clear?.(); } catch (_) {}
    try { API.invalidate?.(); } catch (_) {}
  }
  function alertUser(message) {
    try { (window.showToast || showToast)(message); }
    catch (_) { console.warn('[v648]', message); }
  }
  async function load(force = false) {
    if (loading) {
      if (!force) return loading;
      // A forced read after saving must never reuse an in-flight *older*
      // read; otherwise successful re-publication displays the old snapshot.
      await loading;
    }
    if (loaded && !force) return published;
    const db = DB();
    if (!db || !S()?.profile) return published;
    loading = (async () => {
      try {
        const found = new Map();
        // A month is a single row. Paging protects installations with >1000 months.
        for (let offset = 0; offset < 3000; offset += 500) {
          const res = await db.from('roster_plan_snapshots')
            .select('month_key,assignments,published_at').order('month_key').range(offset, offset + 499);
          if (res.error) throw res.error;
          const list = Array.isArray(res.data) ? res.data : [];
          list.forEach(row => {
            if (/^\d{4}-\d{2}$/.test(norm(row.month_key)) && Array.isArray(row.assignments)) {
              found.set(row.month_key, row);
            }
          });
          if (list.length < 500) break;
        }
        published.clear();
        for (const [k,v] of found) published.set(k,v);
        loaded = true;
        lastError = '';
        window.cnmiV644Balance?.clear?.();
        try { window.renderPage?.(); } catch (_) {}
      } catch (error) {
        lastError = norm(error?.message || error);
        console.warn('[v648] Published-plan snapshot load failed:', error);
        // No write, and no fabricated snapshot, when the SQL migration is missing.
      } finally { loading = null; }
      return published;
    })();
    return loading;
  }
  function planRows(row) {
    return (row?.assignments || []).filter(a => a && /^\d{4}-\d{2}-\d{2}$/.test(norm(a.duty_date)))
      .map(a => ({ id:a.id || null, duty_date:a.duty_date, duty_code:a.duty_code, staff_id:a.staff_id || null }));
  }
  // v652: Keep the holiday-calendar used for the published plan in the same
  // JSONB snapshot. Metadata rows intentionally have no duty_date: the
  // assignment ledger ignores them, so no SQL migration is required.
  const CALENDAR_KIND = 'cnmi_published_holiday_calendar_v652';
  function calendarFor(row) {
    const meta = (row?.assignments || []).find(x => x && x._cnmi_meta === CALENDAR_KIND);
    return Array.isArray(meta?.dates) ? new Set(meta.dates.filter(x => /^\d{4}-\d{2}-\d{2}$/.test(norm(x)))) : null;
  }
  function isWeekendLocal(day) {
    const parts = norm(day).split('-').map(Number);
    if (parts.length !== 3 || !parts.every(Number.isFinite)) return false;
    const dayOfWeek = new Date(parts[0],parts[1]-1,parts[2],12).getDay();
    return dayOfWeek === 0 || dayOfWeek === 6;
  }
  function countDaysOff(staffId,key,rows,calendar) {
    const [y,m] = key.split('-').map(Number);
    const last = new Date(y,m,0).getDate();
    const hasShift = new Set((rows||[]).filter(a => norm(a?.staff_id) === norm(staffId)).map(a => norm(a?.duty_date).slice(0,10)));
    let days=0;
    for (let d=1; d<=last;d++) {
      const date=`${key}-${String(d).padStart(2,'0')}`;
      if ((isWeekendLocal(date)||calendar.has(date))&&!hasShift.has(date)) days++;
    }
    return days;
  }
  // Null for old snapshots: their holiday calendar was not preserved.
  function publishedDaysOff(staffId,key,rows) {
    const row=published.get(key), calendar=calendarFor(row);
    return !calendar ? null : countDaysOff(staffId,key,rows,calendar);
  }
  let lastPublication = null;
  function summarizeDaysOff(key,former,current) {
    const oldCal=calendarFor(former),newCal=calendarFor(current);
    if (!newCal) return null;
    const people=(S()?.staff||[]).filter(p => p && norm(p.staff_type).trim() !== 'แพทย์' && p.is_active !== false);
    let changed=0;
    for (const p of people) {
      const prev=oldCal ? countDaysOff(p.id,key,planRows(former),oldCal) : null;
      const next=countDaysOff(p.id,key,planRows(current),newCal);
      if (prev!==null && prev!==next) changed++;
    }
    return {month:key, holidayChangedCount:oldCal?changed:null, publishedAt:current?.published_at||null};
  }
  function isFairnessMonth(key) {
    if (published.has(key)) return true;
    const [y,m] = key.split('-').map(Number);
    const record = (S()?.rosterMonths || []).find(r => Number(r.year) === y && Number(r.month) === m);
    return !record || ['published','locked'].includes(norm(record.status)); // Legacy records remain estimates.
  }
  function baseline(assignments, trades) {
    const old = previousReconstruct.apply(this, arguments);
    if (!published.size) return old;
    const status = new Map((S()?.rosterMonths || []).map(r => [`${r.year}-${String(r.month).padStart(2,'0')}`, norm(r.status)]));
    const legacy = old.filter(a => !published.has(month(a.duty_date)) && !['draft','unpublished'].includes(status.get(month(a.duty_date))));
    for (const row of published.values()) legacy.push(...planRows(row));
    return legacy;
  }
  mod.reconstructBaseline = baseline;
  // V644 reads mod.reconstructBaseline at runtime, and V340 accesses this same function.
  // The original reconstructed plans serve as estimates only for pre-v648 months.
  async function takeSnapshot(key, options = {}) {
    const replace = options?.replace === true;
    const db = DB();
    if (!db || !isAdmin() || !/^\d{4}-\d{2}$/.test(key)) return false;
    await load();
    if (lastError) throw new Error('ยังไม่ได้ติดตั้ง SQL_v650_PUBLISHED_PLAN_SNAPSHOTS.sql ใน Supabase');
    if (published.has(key) && !replace) return true; // Do not overwrite by accident / trades.
    const y = Number(key.slice(0,4)), m = Number(key.slice(5,7));
    const last=`${key}-${String(new Date(y,m,0).getDate()).padStart(2,'0')}`;
    const [monthRes, assignedRes, holidayRes] = await Promise.all([
      db.from('roster_months').select('id,status').eq('year',y).eq('month',m).maybeSingle(),
      db.from('roster_assignments').select('id,duty_date,duty_code,staff_id')
        .gte('duty_date',`${key}-01`).lte('duty_date',last).order('duty_date'),
      db.from('public_holidays').select('holiday_date')
        .gte('holiday_date',`${key}-01`).lte('holiday_date',last)
    ]);
    if (monthRes.error) throw monthRes.error;
    if (assignedRes.error) throw assignedRes.error;
    if (holidayRes.error) throw new Error('อ่านวันหยุดราชการที่ใช้ประกาศไม่สำเร็จ: '+norm(holidayRes.error.message||holidayRes.error));
    if (!['published','locked'].includes(norm(monthRes.data?.status))) throw new Error('ตารางเดือนนี้ยังไม่ประกาศ');
    const rows = (assignedRes.data || []).filter(r => r.duty_date && r.duty_code).map(r => ({
      id:r.id, duty_date:r.duty_date, duty_code:r.duty_code, staff_id:r.staff_id || null
    }));
    if (!rows.length) throw new Error('ไม่พบข้อมูลตารางเวรหลังประกาศ จึงยังไม่บันทึกฐานของหัวหน้า');
    let planned = rows;
    // When Admin explicitly publishes a revised plan, undo completed whole
    // sales. A staff trade must never become the new planning baseline.
    if (replace || !published.has(key)) {
      const ids = rows.map(r => r.id).filter(Boolean);
      if (ids.length) {
        const tradeRes = await db.from('roster_trade_requests')
          .select('id,status,from_assignment_id,requester_id,receiver_id,note,updated_at,confirmed_at,created_at')
          .eq('status','completed').in('from_assignment_id',ids);
        if (tradeRes.error) throw tradeRes.error;
        // Rewind completed sales only while the current assignee is still
        // their receiver. If a manager manually assigned another person on
        // the same slot, honour that explicit new roster edit at re-publication.
        // Reverse chronological order supports chained completed whole sales.
        planned = rows.map(r => ({...r}));
        const trades = (tradeRes.data || []).slice().sort((a,b) =>
          norm(b.updated_at || b.confirmed_at || b.created_at)
            .localeCompare(norm(a.updated_at || a.confirmed_at || a.created_at)));
        for (const trade of trades) {
          const current = planned.find(r => norm(r.id) === norm(trade.from_assignment_id));
          if (!current || !trade.requester_id || !trade.receiver_id ||
              norm(current.staff_id) !== norm(trade.receiver_id)) continue;
          // v336 reconstructBaseline retains its existing whole-vs-partial
          // trade rules. Never rewind a sold partial shift into the plan.
          planned = previousReconstruct(planned, [trade]);
        }
      }
    }
    const oldSnapshot=published.get(key);
    const dates=[...new Set((holidayRes.data||[]).map(h=>norm(h?.holiday_date).slice(0,10))
      .filter(d=>d.startsWith(key+'-') && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
    const payload = {month_key:key, assignments:[...planned,{_cnmi_meta:CALENDAR_KIND,dates}]};
    if (replace) payload.published_at = new Date().toISOString();
    const {error} = await db.from('roster_plan_snapshots').upsert(payload,
      {onConflict:'month_key', ignoreDuplicates:!replace});
    if (error) throw error;
    await load(true);
    if (lastError) throw new Error('บันทึกฐานประกาศแล้ว แต่โหลดฉบับใหม่ไม่สำเร็จ: '+lastError);
    const saved=published.get(key);
    // A successful HTTP upsert alone does not prove that the value shown to
    // users is the published version. Verify the persisted roster and calendar.
    const sig = rows => JSON.stringify(rows.map(a=>[
      norm(a.id),norm(a.duty_date),norm(a.duty_code),norm(a.staff_id)
    ]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
    const actualDates=calendarFor(saved);
    if (!saved || sig(planRows(saved)) !== sig(planned) ||
        !actualDates || JSON.stringify([...actualDates].sort()) !== JSON.stringify(dates) ||
        (replace && new Date(saved.published_at).getTime() !== new Date(payload.published_at).getTime())) {
      throw new Error('ตรวจสอบฐานประกาศล่าสุดไม่ผ่าน: ฐานข้อมูลยังส่งข้อมูลฉบับเดิม กรุณาลองประกาศใหม่');
    }
    lastPublication=summarizeDaysOff(key,oldSnapshot,saved);
    invalidate();
    return true;
  }
  // v651: The UI's successful save-and-publish handler triggers the replacement
  // immediately *after* its own DB writes finish. Avoid a window-level click
  // poller: the status is already 'published' on a revised publication, so a
  // status poll races the roster edits and incorrectly retains the first plan.
  // Display clear provenance labels without changing operational calculations.
  function renameHeaders(root = document) {
    root.querySelectorAll('.v340-baseline-columns thead th').forEach(th => {
      const names = {
        'เวรตั้งต้น':'เวรตามหัวหน้าประกาศ',
        'วันหยุดตั้งต้น':'วันหยุดตามหัวหน้าประกาศ',
        'ส่วนต่างเวรเดือนนี้':'ส่วนต่างเวรตามแผน',
        'เวรยกมา':'เวรคงค้างยกมา',
        'เวรสะสม':'เวรคงค้างสะสม',
        'วันหยุดยกมา':'วันหยุดคงค้างยกมา',
        'วันหยุดสะสม':'วันหยุดคงค้างสะสม',
        'วันหยุดปัจจุบัน':'วันหยุดตามตารางล่าสุด'
      };
      const old = th.textContent.trim();
      if (names[old]) th.textContent = names[old];
    });
  }
  const priorRender = window.renderBalanceDashboard;
  if (typeof priorRender === 'function') {
    const render = function(...args) {
      if (!loaded && !lastError) {
        load();
        return '<div class="notice soft-notice">กำลังโหลดแผนเวรที่หัวหน้าประกาศ…</div>';
      }
      const html = priorRender.apply(this,args);
      if (lastError && isAdmin()) return '<div class="notice danger-notice">ต้องติดตั้ง SQL ของ v650 เพื่อเก็บยอดตามแผนประกาศอย่างถาวร (ระบบยังแสดงยอดย้อนหลังแบบประมาณอยู่)</div>' + html;
      const key = norm(args[2] || S()?.monthKey).slice(0,7);
      if (!isFairnessMonth(key)) return '<div class="notice soft-notice">เดือนนี้ยังไม่กดบันทึกและประกาศ จึงยังไม่เพิ่มยอดสะสมตามแผนของหัวหน้า</div>' + html;
      if (isAdmin() && !published.has(key)) return '<div class="notice soft-notice">ยอดตามหัวหน้าจัดของเดือนนี้เป็นการประมาณย้อนหลัง เพราะยังไม่มีภาพบันทึก ณ วันที่ประกาศจริง</div>' + html;
      return html;
    };
    window.renderBalanceDashboard = render;
    try { renderBalanceDashboard = render; } catch (_) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.cnmiPerf.observe("patch-v648-published-plan-snapshots.js",() => renameHeaders()).observe(document.getElementById('pageContent') || document.body, {childList:true,subtree:true});
      load();
    }, {once:true});
  } else {
    window.cnmiPerf.observe("patch-v648-published-plan-snapshots.js",() => renameHeaders()).observe(document.getElementById('pageContent') || document.body, {childList:true,subtree:true});
    load();
  }
  window.cnmiV648PublishedPlan = {
    load,takeSnapshot,baseline,isFairnessMonth,published,publishedDaysOff,
    get lastPublication() { return lastPublication; },
    _test:{planRows,baseline,calendarFor,countDaysOff}
  };
  window.cnmiPerf.bootLog("app-patches-v682.js",'[v648] Published plan snapshot ledger enabled');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v648-published-plan-snapshots.js failed",__cnmiPatchError); }
/* ===== END patch-v648-published-plan-snapshots.js ===== */

/* ===== BEGIN patch-v649-published-ledger-continuity-oct-holiday-reset.js ===== */
try {
/* CNMI Staff Planner v649 — published-plan ledger: month N ending = month N+1 opening.
 * No mutation of rosters, trades, payroll or staff records.
 * Management decision: 2026-10-01 starts a NEW HOLIDAY ledger for ALL staff;
 * DUTY ledger is unchanged. Historical published months without an immutable
 * snapshot remain estimates and must never silently become certified records.
 */
(function () {
  'use strict';
  const api = window.cnmiV336ContinuousBalance;
  const mod = api?._test;
  if (!mod || typeof mod.buildBalanceData !== 'function' || window.__CNMI_V649_PUBLISHED_LEDGER__) return;
  window.__CNMI_V649_PUBLISHED_LEDGER__ = true;
  const previous = mod.buildBalanceData;
  const HOLIDAY_START = '2026-10';
  const LEGACY_THROUGH = '2026-10';
  const norm = v => String(v == null ? '' : v);
  const month = v => norm(v).slice(0, 7);
  const numeric = v => Number.isFinite(+v) ? +v : 0;
  const whole = n => { const v = numeric(n); return Math.sign(v) * Math.floor(Math.abs(v) + 0.500000001) || 0; };
  // Median of the published-plan figures, not an arithmetic mean of the group.
  const median = values => {
    const sorted = values.map(numeric).sort((a,b) => a-b);
    const mid = Math.floor(sorted.length/2);
    return !sorted.length ? 0 : sorted.length % 2 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2;
  };
  const groupOf = p => norm(p?.staff_type).trim() === 'เคิก' ? 'เคิก' : 'MT';
  const validMonth = key => /^\d{4}-(0[1-9]|1[0-2])$/.test(key);
  const stateOf = () => { try { return state || window.state || {}; } catch (_) { return window.state || {}; } };
  const publishedApi = () => window.cnmiV648PublishedPlan;
  const monthEnd = key => `${key}-${String(new Date(+key.slice(0,4), +key.slice(5,7), 0).getDate()).padStart(2,'0')}`;
  const nextMonth = key => { const d = new Date(+key.slice(0,4), +key.slice(5,7), 1); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; };
  const firstDate = (p, field) => month(p?.[field]);
  function isExcluded(person) {
    try { return !!isLongTermLeaveStaff(person); }
    catch (_) { return person?.is_long_term_leave === true || person?.maternity_status === true; }
  }
  function statusOf(key) {
    const rosterMonths = stateOf()?.rosterMonths || [];
    const [year, mon] = key.split('-').map(Number);
    const record = rosterMonths.find(r => +r.year === year && +r.month === mon);
    return record ? norm(record.status).toLowerCase() : '';
  }
  function isCreditedMonth(key) {
    const pub = publishedApi();
    if (pub?.published?.has(key)) return true;
    const status = statusOf(key);
    if (status && !['published','locked'].includes(status)) return false;
    // v648+ months without an immutable snapshot cannot be certified. Never
    // accrue from an unpublished month, even if its roster has assignments.
    return key <= LEGACY_THROUGH && (!status || status === 'published' || status === 'locked');
  }
  function completedBaseline(assignments, trades) {
    const pub = publishedApi();
    if (typeof pub?.baseline === 'function') return pub.baseline(assignments, trades);
    return mod.reconstructBaseline(assignments, trades);
  }
  function rosterHistoryFor(key, selected) {
    const h = mod.history || {};
    const saved = (h.assignments || []).filter(r => month(r?.duty_date) <= key);
    // Preserve DB rows if the visible month has not finished lazy loading.
    const hasSelected = (selected || []).some(r => month(r?.duty_date) === key);
    if (!hasSelected) return saved;
    const ids = new Map(saved.filter(r => month(r?.duty_date) !== key)
      .map(r => [norm(r?.id) || `${r?.duty_date}|${r?.duty_code}|${r?.staff_id}`,r]));
    (selected || []).filter(r => month(r?.duty_date) === key).forEach(r =>
      ids.set(norm(r?.id) || `${r?.duty_date}|${r?.duty_code}|${r?.staff_id}`,r));
    return [...ids.values()];
  }
  function getStats(rows) {
    try { return calcFairness((rows || []).filter(r => r?.staff_id)) || {}; }
    catch (_) { return {}; }
  }
  function offDays(id, key, rows) {
    try {
      const stored=publishedApi()?.publishedDaysOff?.(id,key,rows);
      return stored == null ? numeric(calculateDaysOff(id,key,rows)) : numeric(stored);
    } catch (_) { return 0; }
  }
  // Pure ledger builder: every month is computed from that month's published
  // baseline. Unpublished months contribute zero, while carrying forward
  // balances unchanged. Each MONTHLY delta is quantised once to whole units,
  // so displayed ending and next opening are literally identical integers.
  function ledger(people, assignments, trades, key, opts = {}) {
    const eligibleRows = completedBaseline(assignments, trades).filter(r =>
      r?.staff_id && validMonth(month(r.duty_date)) && month(r.duty_date) <= key);
    const grouped = new Map();
    const first = new Map();
    eligibleRows.forEach(r => {
      const k = month(r.duty_date), id = norm(r.staff_id);
      if (!grouped.has(k)) grouped.set(k, []);
      grouped.get(k).push(r);
      if (!first.has(id) || first.get(id) > k) first.set(id,k);
    });
    const credited = opts.isCreditedMonth || isCreditedMonth;
    const dayFn = opts.offDays || offDays;
    const statFn = opts.getStats || getStats;
    const starts = [...grouped.keys()].filter(k => credited(k)).sort();
    let cursor = starts[0] || key;
    const openings = new Map();
    people.forEach(p => openings.set(norm(p.id), {duty:0,holiday:0}));
    const results = new Map();
    for (let i = 0; i < 240 && cursor <= key; i++,cursor=nextMonth(cursor)) {
      const rows = credited(cursor) ? grouped.get(cursor) || [] : [];
      const active = !!rows.length && credited(cursor);
      const stats = active ? statFn(rows) : {};
      const perGroup = new Map();
      for (const label of ['MT','เคิก']) {
        // Historical membership is anchored to first planned assignment,
        // not to the month currently viewed or who buys/sells a shift.
        const team = active ? people.filter(p => groupOf(p) === label &&
          !isExcluded(p) && first.has(norm(p.id)) && first.get(norm(p.id)) <= cursor) : [];
        const dutyValues = team.map(p => numeric(stats[norm(p.id)]?.units));
        const holidayValues = team.map(p => dayFn(p.id,cursor,rows));
        perGroup.set(label,{units:median(dutyValues),days:median(holidayValues),
          team: new Set(team.map(p => norm(p.id)))});
      }
      const perPerson = new Map();
      for (const p of people) {
        const id = norm(p.id), average = perGroup.get(groupOf(p));
        const resetDuty = firstDate(p,'balance_reset_at');
        const resetHoliday = firstDate(p,'holiday_balance_reset_at');
        const holidayStart = resetHoliday > HOLIDAY_START ? resetHoliday : HOLIDAY_START;
        const starting = openings.get(id) || {duty:0,holiday:0};
        // A reset applies at the beginning of its target month, never after
        // counting that month's published schedule.
        const dutyCarry = resetDuty === cursor ? 0 : starting.duty;
        const holidayCarry = cursor === HOLIDAY_START || resetHoliday === cursor ? 0 : starting.holiday;
        const member = active && average.team.has(id) && !isExcluded(p);
        const dutyDelta = member && (!resetDuty || cursor >= resetDuty)
          ? whole(numeric(stats[id]?.units) - average.units) : 0;
        const holidayDelta = member && cursor >= holidayStart
          ? whole(dayFn(p.id,cursor,rows) - average.days) : 0;
        // Historic initial months before the group member's first roster
        // have no delta; never assign debt merely because a month has holidays.
        const duty = dutyCarry + dutyDelta;
        const holiday = holidayCarry + holidayDelta;
        openings.set(id,{duty,holiday});
        perPerson.set(id,{carry:dutyCarry,gap:dutyDelta,cumulative:duty,
          holidayCarry,holidayGap:holidayDelta,holidayCumulative:holiday});
      }
      results.set(cursor,{people:perPerson, averages:perGroup, active});
    }
    return results;
  }
  function corrected(staffList, assignments, key) {
    const original = previous.apply(this, arguments);
    if (!original?.groups?.length || !validMonth(key)) return original;
    const h = mod.history || {};
    if (!h.ready || h.loadedThrough < monthEnd(key)) return original;
    const people = original.groups.flatMap(g => g.rows.map(r => r.person)).filter(Boolean);
    if (!people.length) return original;
    const all = rosterHistoryFor(key,assignments);
    // Legacy trades are only used to reconstruct pre-v648 estimates; immutable
    // snapshots, when present, always replace those estimates.
    const result = ledger(people,all,h.trades || [],key).get(key);
    if (!result) return original;
    return {...original, groups:original.groups.map(group => ({
      ...group, average:result.averages.get(group.label)?.units ?? group.average,
      rows:group.rows.map(row => {
        const values = result.people.get(norm(row.person?.id));
        if (!values) return row;
        const resetDuty = firstDate(row.person,'balance_reset_at');
        const status = isExcluded(row.person) ? 'ลาระยะยาว / ไม่คิดหนี้เวร'
          : resetDuty === key && values.cumulative === 0 ? 'เริ่มนับเวรใหม่เดือนนี้'
          : values.cumulative > 0 ? 'เวรสะสมมากกว่าค่ากลาง'
          : values.cumulative < 0 ? 'เวรสะสมน้อยกว่าค่ากลาง' : 'สมดุลสะสม';
        const tone = isExcluded(row.person) ? 'black' : values.cumulative > 0 ? 'orange'
          : values.cumulative < 0 ? 'blue' : 'green';
        return {...row, fixed:{...row.fixed,...values,status,tone}};
      })
    }))};
  }
  mod.buildBalanceData = corrected;
  window.cnmiV649PublishedLedger = {
    version:'v649', HOLIDAY_START, isCreditedMonth, ledger,
    _test:{whole,median,ledger,rosterHistoryFor,isCreditedMonth}
  };
  // Explain the reset and legacy provenance without ever writing or re-publishing
  // a historical roster. In contrast with the per-person DB resets, this is
  // an explicit global fairness-ledger policy applied to everyone at once.
  const priorRender = window.renderBalanceDashboard;
  if (typeof priorRender === 'function') {
    const shown = function(...args) {
      let html = priorRender.apply(this,args);
      const key = month(args[2] || stateOf()?.monthKey);
      if (!validMonth(key)) return html;
      const note = [];
      if (key === HOLIDAY_START) note.push(
        'เริ่มนับยอดวันหยุดยกมาใหม่สำหรับทุกคนตั้งแต่ 1 ต.ค. 2569 = 0 วัน (ไม่กระทบยอดเวร)');
      if (key === nextMonth(HOLIDAY_START)) note.push(
        'ยอดยกมา พ.ย. ต้องเท่ากับยอดสะสม ต.ค. ของแต่ละคน (แยกเวร/วันหยุด และไม่รวมซื้อขาย)');
      if (!isCreditedMonth(key) && key > LEGACY_THROUGH) {
        // A draft (or a post-v648 published month missing its snapshot)
        // cannot truthfully claim an Admin-confirmed baseline. Do not turn
        // zeros/live assignments into a misleading "confirmed" duty plan.
        html = html.replace(/<td class="v340-baseline-cell"><b>[^<]*<\/b><\/td>/g,
          '<td class="v340-baseline-cell" title="ยังไม่มีข้อมูลแผน ณ วันประกาศ"><b>—</b></td>');
        const status = statusOf(key);
        note.push(['published','locked'].includes(status)
          ? 'ตารางนี้ประกาศแล้วแต่ไม่พบภาพแผน ณ วันที่ประกาศในฐานข้อมูล จึงยังไม่นำยอดเดือนนี้ไปคิดสะสม (ตรวจ SQL และสิทธิ์บันทึกก่อน)'
          : 'เดือนนี้ยังไม่กดบันทึกและประกาศ: ยอดยกมาแสดงตามเดือนก่อน แต่ยังไม่เพิ่มผลต่างของเดือนนี้');
      }
      return (note.length ? `<div class="notice soft-notice v649-ledger-note">${note.join(' • ')}</div>` : '') + html;
    };
    window.renderBalanceDashboard = shown;
    try { renderBalanceDashboard = shown; } catch (_) {}
  }
  console.info('[v649] Published monthly whole-number ledger with October holiday restart');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v649-published-ledger-continuity-oct-holiday-reset.js failed",__cnmiPatchError); }
/* ===== END patch-v649-published-ledger-continuity-oct-holiday-reset.js ===== */

/* ===== BEGIN patch-v650-published-median-trade-ledger.js ===== */
try {
/* CNMI Staff Planner v650: operational totals are separate from the published
 * planning ledger. Includes an explicit, administrator-confirmed plan revision.
 * No OT claim, staff pay, or shift-trade record is edited by this patch.
 */
(function () {
  'use strict';
  if (window.__CNMI_V650_PUBLISHED_MEDIAN_TRADE_LEDGER__) return;
  const partial = window.cnmiV338PartialTradeBalance?._test;
  const api = window.cnmiV648PublishedPlan;
  if (!partial || typeof partial.correctedData !== 'function' || !api) return;
  window.__CNMI_V650_PUBLISHED_MEDIAN_TRADE_LEDGER__ = true;
  const original = partial.correctedData;
  const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
  const norm = v => String(v == null ? '' : v);
  const S = () => { try { return state || window.state || {}; } catch (_) { return window.state || {}; } };
  const month = value => norm(value).slice(0,7);
  const isAdmin = () => norm(S()?.profile?.role).toLowerCase() === 'admin';
  function changeCurrentOnly(staffList,assignments,key) {
    const data = original.apply(this,arguments);
    for (const group of data?.groups || []) for (const row of group.rows || []) {
      const current = row.current || {};
      // These four operational columns are based on the *effective* roster
      // after whole and partial sales (calculated by v338), never on a snapshot.
      const rate = norm(row.person?.staff_type).trim() === 'เคิก' ? 90 : 130;
      current.hours = Math.round(number(current.units) * 8 * 100) / 100;
      current.pay = Math.round(current.hours * rate * 100) / 100;
    }
    return data;
  }
  partial.correctedData = changeCurrentOnly;
  const previousRender = window.renderBalanceDashboard;
  if (typeof previousRender === 'function') {
    const render = function (...args) {
      const html = previousRender.apply(this,args);
      if (!isAdmin() || S()?.page !== 'scheduler') return html;
      const key = month(args[2] || S()?.monthKey);
      const [year, mon] = key.split('-').map(Number);
      const entry = (S()?.rosterMonths || []).find(r => Number(r.year) === year && Number(r.month) === mon);
      if (!['published','locked'].includes(norm(entry?.status).toLowerCase())) return html;
      const hasPlan = api.published?.has(key);
      const message = hasPlan
        ? 'ยอดตามหัวหน้าอ้างอิงประกาศล่าสุด • กด “บันทึกและประกาศ” เพื่อแทนประกาศเดิม • การซื้อขายเวรไม่เปลี่ยนยอดตามแผน'
        : 'เดือนนี้ยังไม่มีภาพแผนที่ยืนยันในฐานข้อมูล • หากเป็นประกาศเดิมให้ตรวจตารางก่อนยืนยันย้อนหลัง';
      return `<div class="notice soft-notice v650-published-plan-actions"><span>${message}</span>${hasPlan?'':` <button type="button" class="tiny-btn soft" data-v650-republish="${key}">ยืนยันตารางประกาศย้อนหลัง</button>`}</div>` + html;
    };
    window.renderBalanceDashboard = render;
    try { renderBalanceDashboard = render; } catch (_) {}
  }
  document.addEventListener('click', async event => {
    const button = event.target?.closest?.('[data-v650-republish]');
    if (!button || !isAdmin() || button.disabled) return;
    const key = norm(button.getAttribute('data-v650-republish'));
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(key)) return;
    const sameMonth = (S()?.rosterMonths || []).some(r =>
      `${r.year}-${String(r.month).padStart(2,'0')}` === key &&
      ['published','locked'].includes(norm(r.status).toLowerCase()));
    if (!sameMonth) return;
    const confirmMessage = api.published?.has(key)
      ? `ยืนยันว่าหัวหน้าได้แก้และประกาศตารางเดือน ${key} ฉบับใหม่จริงหรือไม่?\n\nระบบจะใช้แผนใหม่นี้แทนฉบับเดิมสำหรับส่วนต่างและยอดสะสมตั้งแต่เดือนนี้ไป (การขายเวรยังไม่เปลี่ยนแผน)`
      : `ต้องตรวจเทียบตารางเดือน ${key} กับฉบับที่หัวหน้าประกาศจริงแล้วเท่านั้น\n\nยืนยันบันทึกภาพแผนที่กำลังแสดงอยู่ใช่หรือไม่?`;
    if (!window.confirm(confirmMessage)) return;
    button.disabled = true;
    try {
      if (!await api.takeSnapshot(key,{replace:true})) throw new Error('ไม่พบภาพแผนที่บันทึกแล้ว');
      try { window.showToast?.(`บันทึกแผนประกาศเดือน ${key} แล้ว ยอดสะสมใช้แผนล่าสุด`); } catch (_) {}
      try { window.renderPage?.(); } catch (_) {}
    } catch (error) {
      const msg = norm(error?.message || error);
      window.alert(`บันทึกแผนประกาศไม่สำเร็จ: ${msg}\nตรวจว่าติดตั้ง SQL v650 และเข้าสู่ระบบสิทธิ์ Admin แล้ว`);
    } finally { button.disabled = false; }
  },true);
  const style = document.createElement('style');
  style.textContent = '.v650-published-plan-actions{display:flex;align-items:center;flex-wrap:wrap;gap:10px}.v650-published-plan-actions .tiny-btn{white-space:normal}';
  document.head.appendChild(style);
  window.cnmiV650PublishedMedianLedger = {_test:{changeCurrentOnly}, version:'v650'};
  console.info('[v650] Published median ledger / operational hours and pay / manual plan revision');
})();

} catch (__cnmiPatchError) { console.error("[CNMI v678] patch-v650-published-median-trade-ledger.js failed",__cnmiPatchError); }
/* ===== END patch-v650-published-median-trade-ledger.js ===== */

