/* CNMI Staff Planner V64 - v59 stable + profile/trade polish */
const CFG = window.CNMI_CONFIG || {};
window.__CNMI_CLEAN_COMPONENTS_IN_APP__ = true;
const NAV_ITEMS = [
  { id: 'dashboard', icon: '📊', title: 'ภาพรวมวันนี้', subtitle: 'สรุปภาพรวมทั้งหมดของวันนี้', group: 'staff' },
  { id: 'calendar', icon: '📅', title: 'Calendar กลาง', subtitle: 'รวมลา อบรม ประชุม ออกหน่วย วันหยุด และเวร', group: 'staff' },
  { id: 'leave', icon: '🌿', title: 'แจ้งลา / ไม่รับเวร', subtitle: 'บันทึก แก้ไข ยกเลิก และแนบไฟล์', group: 'staff' },
  { id: 'myProfile', icon: '👤', title: 'ข้อมูลส่วนตัว', subtitle: 'ดูข้อมูลและขอแก้ไขชื่อ/เบอร์โทร', group: 'staff' },
  { id: 'activities', icon: '🗂️', title: 'กิจกรรมหน่วยงาน', subtitle: 'ประชุม อบรม ออกหน่วย ตรวจมาตรฐาน ซ้อม CODE และอื่นๆ', group: 'staff' },
  { id: 'schedule', icon: '📋', title: 'ตารางเวรประจำเดือน', subtitle: 'ดูรายเดือน Export Excel / PDF / Print', group: 'staff' },
  { id: 'tradeRequests', icon: '💸', title: 'คำขอขายเวร', subtitle: 'รอฉันยืนยัน / รอ Admin บันทึก', group: 'staff' },
  { id: 'positionMonthView', icon: '🗓️', title: 'ตารางตำแหน่งกลางวัน รายเดือน', subtitle: 'ดูแผนตำแหน่งกลางวันรายเดือนที่ประกาศแล้ว', group: 'staff' },
  { id: 'positions', icon: '🧪', title: 'ตารางตำแหน่งกลางวัน รายวัน', subtitle: 'ดู/ปรับตำแหน่งประจำวันก่อนเริ่มงาน', group: 'staff' },
  { id: 'ot', icon: '⏱️', title: 'ลงชื่ออยู่เวร / ขอ OT เพิ่ม', subtitle: 'ยืนยันอยู่เวร ขอ OT เพิ่ม และสรุป OT', group: 'staff' },
  { id: 'audit', icon: '🕵️', title: 'Audit Log ล่าสุด', subtitle: 'ประวัติการใช้งานแบบอ่านง่าย กรองรายวันได้', group: 'staff' },
  { id: 'hr', icon: '🧾', title: 'ตรวจสอบ HR', subtitle: 'Admin ตรวจว่าแจ้งใน HR แล้วหรือยัง', group: 'admin' },
  { id: 'hrSummary', icon: '✅', title: 'สรุปตรวจสอบ HR แล้ว', subtitle: 'รายการที่ Admin ตรวจสอบ HR แล้ว ย้อนกลับมาดูได้', group: 'admin' },
  { id: 'scheduler', icon: '🧩', title: 'จัดตารางเวรประจำเดือน', subtitle: 'สร้างร่าง Auto Assign และบันทึกตารางเวรประจำเดือน', group: 'admin' },
  { id: 'positionMonth', icon: '🗓️', title: 'จัดตำแหน่งรายเดือน', subtitle: 'Admin วางแผนรายเดือนก่อนให้อินชาร์จปรับรายวัน', group: 'admin' },
  { id: 'profileRequests', icon: '📝', title: 'คำขอแก้ไขข้อมูลส่วนตัว', subtitle: 'Admin อนุมัติชื่อ/ชื่อเล่น/เบอร์โทร', group: 'admin' },
  { id: 'users', icon: '👥', title: 'ผู้ใช้งานและสิทธิ์', subtitle: 'เพิ่ม/แก้ไขเจ้าหน้าที่ เฉพาะ Admin', group: 'admin' },
  { id: 'eligibility', icon: '✅', title: 'สิทธิ์ตำแหน่งรายวัน', subtitle: 'กำหนดว่าแต่ละคนขึ้นตำแหน่งไหนได้', group: 'admin' }
];
const NAV_GROUPS = [
  { id: 'staff', title: 'เมนู Staff', hint: 'ใช้ประจำวัน', adminOnly: false },
  { id: 'admin', title: 'เมนู Admin', hint: 'ตั้งค่าและจัดการระบบ', adminOnly: true }
];

const LEAVE_TYPES = ['ลาพักผ่อน','ลากิจ','ลาป่วย','ลาคลอด','ไม่รับเวร','อื่นๆ'];
const ACTIVITY_TYPES = ['ประชุม','อบรม','ออกหน่วย','ตรวจมาตรฐาน','ซ้อม CODE','อื่นๆ'];
const ACTIVITY_LOCATIONS = ['ห้องบริจาคโลหิต','คลังเลือด','ห้องบริจาคโลหิต/คลังเลือด','ห้องประชุม 3D','ห้องประชุม ER'];
const OT_REASONS = ['เวรปั่นเลือดหลังเวลา (รอเทียบ LIS)','มาช่วยปั่นเลือด','มาช่วยจ่ายเลือด','มาช่วยออกหน่วย','อยู่ต่อเคลียร์งาน','มาช่วยงาน CQI','อื่นๆ'];
const HR_STATUSES = ['รอตรวจสอบ','ตรวจสอบแล้ว','รอเอกสาร','ยกเลิก'];
const OT_STATUSES = ['รออนุมัติ','อนุมัติ','ไม่อนุมัติ','ส่งกลับแก้ไข'];
const DUTY_COLUMNS = ['ชบด1','ชบด2','ชบด3','ช4A','ช4B','ช3A','ช3B','ช9-เคิก','ช9-MT'];
const DUTY_LABEL = { 'ช4A': 'ช4', 'ช4B': 'ช4', 'ช9-เคิก': 'ช9', 'ช9-MT': 'ช9' };
const DUTY_SLOT_RULES = {
  weekday: [
    { code: 'ชบด1', role: 'MT' },
    { code: 'ชบด2', role: 'MT' },
    { code: 'ชบด3', role: 'เคิก' },
    { code: 'ช4A', role: 'MT_OR_TANG' },
    { code: 'ช4B', role: 'MT_OR_TANG' }
  ],
  holidayWeekday: [
    { code: 'ชบด1', role: 'MT' },
    { code: 'ชบด2', role: 'MT' },
    { code: 'ชบด3', role: 'MT' }
  ],
  saturday: [
    { code: 'ชบด1', role: 'MT' },
    { code: 'ชบด2', role: 'MT' },
    { code: 'ชบด3', role: 'เคิก' },
    { code: 'ช9-เคิก', role: 'เคิก' },
    { code: 'ช3A', role: 'MT' },
    { code: 'ช3B', role: 'MT' },
    { code: 'ช9-MT', role: 'MT' }
  ],
  sunday: [
    { code: 'ชบด1', role: 'MT' },
    { code: 'ชบด2', role: 'MT' },
    { code: 'ชบด3', role: 'MT' },
    { code: 'ช9-เคิก', role: 'เคิก' },
    { code: 'ช3A', role: 'MT' },
    { code: 'ช3B', role: 'MT' },
    { code: 'ช9-MT', role: 'MT' }
  ]
};
const DEFAULT_POSITIONS = [
  { code: 'BB-Report', zone: 'Blood Bank', break_time: '11:00', main_rule: 'MT / น้องใหม่+พี่เลี้ยง', job_desc: 'ออกผล Routine, คล้องเลือด, พิมพ์รายงาน A4, QC LDPRC (Post-storage)' },
  { code: 'BB-Approve', zone: 'Blood Bank', break_time: '12:00', main_rule: 'MT เท่านั้น', job_desc: 'อนุมัติผลใน LIS, รับเลือดเข้า Stock, จ่ายเลือดไม่ด่วน/ด่วน (OR/ER), ปลดเลือด' },
  { code: 'BB-Support', zone: 'Blood Bank', break_time: '11:00', main_rule: 'แตง / แก๊ส / เฟื่อง', job_desc: 'ปั่นเลือด, รับโทรศัพท์, ส่งเลือด, เติมของ, ทำความสะอาดเครื่องมือ, จดอุณหภูมิ' },
  { code: 'BB-Manual+IH-500 (1)', zone: 'Manual', break_time: '11:00', main_rule: 'MT เท่านั้น', job_desc: 'IH-500, เคสเด็กเล็ก, Ab ID, งาน Manual ทั้งหมด' },
  { code: 'BB-Manual+IH-500 (2)', zone: 'Manual', break_time: '12:00', main_rule: 'MT เท่านั้น', job_desc: 'IH-500, เคสเด็กเล็ก, Ab ID, งาน Manual ทั้งหมด' },
  { code: 'DR-Registration', zone: 'Donor Room', break_time: '12:00', main_rule: 'แตง / แก๊ส / เฟื่อง', job_desc: 'ลงทะเบียน, คัดกรองความดัน ชีพจร อุณหภูมิ, จดอุณหภูมิห้อง' },
  { code: 'DR-Finger 1', zone: 'Donor Room', break_time: '12:00', main_rule: 'MT / แตง', job_desc: 'คัดกรอง, สัมภาษณ์, เจาะปลายนิ้ว' },
  { code: 'DR-Finger 2', zone: 'Donor Room', break_time: '12:00', main_rule: 'MT / แตง', job_desc: 'คัดกรอง, สัมภาษณ์, เจาะปลายนิ้ว' },
  { code: 'DR-Preparation', zone: 'Donor Room', break_time: '12:00', main_rule: 'MT / น้องใหม่+พี่เลี้ยง', job_desc: 'แปะ Bag, Pool Plt., จัดการเลือด Infectious +, วัด pH & Adam' },
  { code: 'DR-Main', zone: 'Donor Room', break_time: '12:00', main_rule: 'น้องใหม่ / MT', job_desc: 'เจาะเลือดตัวหลัก ให้น้องใหม่เก็บเคสเพื่อผ่านโปรไวขึ้น' },
  { code: 'DR-Processing', zone: 'Donor Room', break_time: '12:00', main_rule: 'MT เท่านั้น', job_desc: 'Approve แปะถุง, สรุป QC รายเดือน (ถุงเลือด)' },
  { code: 'DR-Support', zone: 'Donor Room', break_time: '12:00', main_rule: 'แตง / แก๊ส / เฟื่อง / MT', job_desc: 'เตรียม Set เจาะ, เติมน้ำดื่ม/ขนม, เช็ดเตียง' }
];

const OUTING_POSITIONS = [
  { code: 'DR-Registration', eligibility_code: 'OUTING:DR-Registration', zone: 'ออกหน่วย', break_time: 'ออกหน่วย', main_rule: 'MT / แตง', job_desc: 'ลงทะเบียน, คัดกรองความดัน ชีพจร อุณหภูมิ' },
  { code: 'DR-Preparation', eligibility_code: 'OUTING:DR-Preparation', zone: 'ออกหน่วย', break_time: 'ออกหน่วย', main_rule: 'มัส', job_desc: 'เตรียม set ดูแลโปรแกรมออกหน่วย กรณีไปหน้างานแล้วเกิดปัญหา ดูแลภาพรวม กลับมาลงทะเบียน' },
  { code: 'DR-Finger 1', eligibility_code: 'OUTING:DR-Finger 1', zone: 'ออกหน่วย', break_time: 'ออกหน่วย', main_rule: 'MT / แตง', job_desc: 'คัดกรอง สัมภาษณ์ เจาะปลายนิ้ว กลับมาปั่นเลือด' },
  { code: 'DR-Finger 2', eligibility_code: 'OUTING:DR-Finger 2', zone: 'ออกหน่วย', break_time: 'ออกหน่วย', main_rule: 'MT / แตง', job_desc: 'คัดกรอง สัมภาษณ์ เจาะปลายนิ้ว กลับมาปั่นเลือด' },
  { code: 'DR-Main 1', eligibility_code: 'OUTING:DR-Main 1', zone: 'ออกหน่วย', break_time: 'ออกหน่วย', main_rule: 'MT / แตง', job_desc: 'เจาะเลือดตัวหลัก กลับมาปั่นเลือด' },
  { code: 'DR-Main', eligibility_code: 'OUTING:DR-Main', zone: 'ออกหน่วย', break_time: 'ออกหน่วย', main_rule: 'MT / แตง', job_desc: 'เจาะเลือดตัวหลัก กลับมาปั่นเลือด' },
  { code: 'DR-Support', eligibility_code: 'OUTING:DR-Support', zone: 'ออกหน่วย', break_time: 'ออกหน่วย', main_rule: 'แก๊ส / เฟื่อง', job_desc: 'เก็บเซตเจาะ เก็บเลือด เตรียมน้ำดื่ม/ขนม เช็ดเตียง เก็บถุงเลือด จดอุณหภูมิห้องก่อนออกหน่วย' }
];

const FALLBACK_POSITION_BASES = [
  { code: 'BB-Float', zone: 'Blood Bank', break_time: 'ตามอินชาร์จ', main_rule: 'MT / เคิก', job_desc: 'ช่วยงาน Blood Bank ตามที่อินชาร์จมอบหมาย' },
  { code: 'DR-Float', zone: 'Donor Room', break_time: 'ตามอินชาร์จ', main_rule: 'MT / เคิก', job_desc: 'ช่วยงาน Donor Room ตามที่อินชาร์จมอบหมาย' },
  { code: 'BB-Probation', zone: 'Blood Bank', break_time: 'ตามพี่เลี้ยง', main_rule: 'น้องใหม่+พี่เลี้ยง', job_desc: 'ฝึก/ช่วยงาน Blood Bank ภายใต้พี่เลี้ยง' },
  { code: 'DR-Probation', zone: 'Donor Room', break_time: 'ตามพี่เลี้ยง', main_rule: 'น้องใหม่+พี่เลี้ยง', job_desc: 'ฝึก/ช่วยงาน Donor Room ภายใต้พี่เลี้ยง' }
];


const ALL_POSITION_TEMPLATES = [...DEFAULT_POSITIONS, ...OUTING_POSITIONS];
const POSITION_TRAINING_STATUSES = ['ใช้งานปกติ','น้องใหม่ / ยังไม่จัดอัตโนมัติ','จัดได้บางตำแหน่ง','งดจัดชั่วคราว'];
const DEFAULT_STAFF_COLORS = {
  'มัส': '#d7f66f',
  'มายด์': '#a9ddff',
  'มาย': '#a9ddff',
  'หนิง': '#d9bdff',
  'หญิง': '#ffc89f',
  'พลอย': '#9fe36a',
  'อัน': '#ff5c9a',
  'ต้า': '#13b5dc',
  'ปอ': '#ff777d',
  'กิ๊ฟ': '#ffe89a',
  'กิ๊บ': '#ffe89a',
  'ไนซ์': '#ffbd6b',
  'บอล': '#75b8c8',
  'แตง': '#f7b8f2',
  'แก๊ส': '#b897ea',
  'เฟื่อง': '#7898e8',
  'แพ็ต': '#cce8a8',
  'อาร์ม': '#b8d3ff',
  'test': '#e8edf3'
};
const STAFF_DISPLAY_ORDER = ['มัส','มาย','มายด์','หนิง','หญิง','พลอย','อัน','ต้า','ปอ','กิ๊ฟ','กิ๊บ','กิฟ','ไนซ์','บอล','แตง','แก๊ส','เฟื่อง'];
function staffOrderIndex(staff) {
  const nick = String(staff?.nickname || '').trim();
  const i = STAFF_DISPLAY_ORDER.indexOf(nick);
  return i >= 0 ? i : 999;
}
function compareStaffOrder(a, b) {
  return staffOrderIndex(a) - staffOrderIndex(b)
    || String(a?.staff_type || '').localeCompare(String(b?.staff_type || ''), 'th')
    || String(a?.nickname || a?.full_name || '').localeCompare(String(b?.nickname || b?.full_name || ''), 'th');
}
function orderedStaff(list = state.staff) {
  return [...(list || [])].sort(compareStaffOrder);
}
let sb = null;
// v639: read-only bridge for additive views; main app owns this state object.
window.cnmiV639CoreState = () => state;
let state = {
  session: null,
  profile: null,
  page: 'dashboard',
  staff: [],
  leaves: [],
  activities: [],
  hrChecks: [],
  rosterMonths: [],
  rosterAssignments: [],
  positions: [],
  attendance: [],
  otRequests: [],
  tradeRequests: [],
  auditLogs: [],
  holidays: [],
  incharges: [],
  positionEligibility: [],
  positionDayStatus: [],
  profileChangeRequests: [],
  eligibilityStaffId: null,
  usersStaffId: null,
  auditDate: todayStr(),
  otApprovalMonthFilter: '',
  otApprovalStatusFilter: 'รออนุมัติ',
  otApprovalSearch: '',
  calendarDate: new Date(),
  calendarView: 'month',
  scheduleMobileView: 'day',
  scheduleSelectedDate: todayStr(),
  tradeFilterStaff: '',
  hrFilterStaff: '',
  hrFilterMonth: '',
  hrSummaryFilterStaff: '',
  hrSummaryFilterMonth: '',
  monthKey: monthKey(new Date()),
  positionMonthKey: monthKey(new Date()),
  positionMonthViewKey: monthKey(new Date()),
  monthPositionDraft: null,
  rosterDraft: null,
  editingLeaveId: null,
  editingActivityId: null,
  busy: false
};


function isMobileView() { return window.matchMedia && window.matchMedia('(max-width: 820px)').matches; }
function niceRoleRateLabel(value) {
  return ({ mt:'เรท MT', kerk:'เรทเคิก', custom:'ตกลงกันเอง', receiver:'คำนวณอัตโนมัติ Cross-Rate', owner:'ตามเรทเจ้าของเวรเดิม' }[value] || value || '-');
}

function isSelfPaidTrade(r) {
  // v189: ยกเลิกโหมด self-paid แยกต่างหาก ทุกข้อมูลใน roster_trade_requests ถือเป็นขายเวรเส้นเดียว
  return false;
}
function selfPaidDutyProxyOptions(date=todayStr()) {
  // v189: ไม่มีรายการลงชื่อแทนจากโหมดแยกต่างหากอีกต่อไป
  return [];
}
function selfPaidTradeNotice() {
  return `<div class="notice soft-notice wide"><b>จำนวนเงินกำหนดเองได้</b><br>ถ้าไม่คิดเงินหรือไม่ได้จ่ายกันเอง ให้เลือกกำหนดจำนวนเงินเองแล้วกรอก 0 บาท เมื่อ Admin บันทึก ระบบจะถือเป็นรายการขายเวรและโอนเวรให้ผู้รับเวร</div>`;
}

function $(id) { return document.getElementById(id); }
function pad(n) { return String(n).padStart(2, '0'); }
function todayStr() { return toDateInput(new Date()); }
function toDateInput(d) { return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
function monthKey(d) { return `${d.getFullYear()}-${pad(d.getMonth()+1)}`; }
function parseDate(s) { const [y,m,d] = String(s).split('-').map(Number); return new Date(y, (m||1)-1, d||1); }
function formatThaiDate(s) { if (!s) return '-'; const d = typeof s === 'string' ? parseDate(s.slice(0,10)) : s; return d.toLocaleDateString('th-TH', { day:'2-digit', month:'short', year:'numeric' }); }

function datesBetween(startDate, endDate) {
  const result = [];
  if (!startDate || !endDate) return result;
  const start = parseDate(String(startDate).slice(0, 10));
  const end = parseDate(String(endDate).slice(0, 10));
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return result;
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const cur = new Date(start);
  while (cur <= end) {
    result.push(toDateInput(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return result;
}
function formatThaiDateTime(s) { if (!s) return '-'; return new Date(s).toLocaleString('th-TH', { dateStyle:'medium', timeStyle:'short' }); }
function escapeHtml(v) { return String(v ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function asArray(v) { return Array.isArray(v) ? v : []; }
function currentStaffId() { return state.profile?.id || null; }
function isAdmin() { return state.profile?.role === 'admin'; }
function staffName(id) { const s = state.staff.find(x => x.id === id); return s ? `${s.nickname || s.full_name || ''}${s.nickname && s.full_name ? ` (${s.full_name})` : ''}` : '-'; }
function staffNick(id) { const s = state.staff.find(x => x.id === id); return s?.nickname || s?.full_name || '-'; }
function staffPhone(id) { const s = state.staff.find(x => x.id === id); return s?.phone || s?.contact_phone || ''; }
function defaultStaffColor(nick) { return DEFAULT_STAFF_COLORS[String(nick || '').trim()] || '#e8f3ff'; }
function staffColor(staffOrId) {
  const s = typeof staffOrId === 'object' ? staffOrId : state.staff.find(x => x.id === staffOrId);
  return s?.color || s?.staff_color || defaultStaffColor(s?.nickname || s?.full_name);
}
function textColorFor(bg) {
  const hex = String(bg || '#e8f3ff').replace('#','');
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return '#203245';
  const r = parseInt(hex.slice(0,2),16), g = parseInt(hex.slice(2,4),16), b = parseInt(hex.slice(4,6),16);
  return ((r*299 + g*587 + b*114) / 1000) > 145 ? '#203245' : '#ffffff';
}
function staffPill(staffId, opts={}) {
  const s = typeof staffId === 'object' ? staffId : state.staff.find(x => x.id === staffId);
  if (!s) return '<span class="muted">-</span>';
  const bg = staffColor(s);
  const fg = textColorFor(bg);
  const label = escapeHtml(s.nickname || s.full_name || '-');
  const cls = opts.button ? 'staff-color-pill staff-pill-btn' : 'staff-color-pill';
  const attrs = opts.attrs || '';
  const title = escapeHtml(s.full_name || s.nickname || '');
  return `<${opts.button ? 'button' : 'span'} class="${cls}" style="--staff-bg:${bg};--staff-fg:${fg}" title="${title}" ${attrs}>${label}</${opts.button ? 'button' : 'span'}>`;
}
function staffType(id) { return state.staff.find(x => x.id === id)?.staff_type || ''; }
function getMonthRange(key) { const [y,m] = key.split('-').map(Number); return { start: `${y}-${pad(m)}-01`, end: toDateInput(new Date(y, m, 0)), y, m }; }
function dateInRange(date, start, end) { return date >= start && date <= end; }
function overlapsDate(row, date) { return row.start_date <= date && row.end_date >= date && (typeof isLeaveEffective !== 'function' || isLeaveEffective(row)); }
function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
function debounce(fn, wait=250) { let t; return (...args) => { clearTimeout(t); t=setTimeout(()=>fn(...args), wait); }; }

// Capture Supabase Auth redirect intent BEFORE Supabase reads/cleans the URL hash.
// V132: GitHub Pages may receive invite/recovery links with #access_token, ?code, or error_description.
// We detect the link at the first page, let Supabase restore the session, then clean the URL back to the app root.
const INITIAL_AUTH_URL = `${window.location.search || ''}${window.location.hash || ''}`;
function appBaseUrl() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  if (window.location.hostname.endsWith('github.io') && parts[0]) return `${window.location.origin}/${parts[0]}/`;
  if (window.location.pathname.includes('/cnmi-saff-planner/')) return `${window.location.origin}/cnmi-saff-planner/`;
  return `${window.location.origin}/`;
}
function getAuthRedirectInfo(raw = INITIAL_AUTH_URL) {
  const text = String(raw || `${window.location.search || ''}${window.location.hash || ''}`);

  // V133: parse query and hash separately. Supabase links can arrive as
  // ?code=..., #access_token=..., #type=recovery, or mixed forms after GitHub Pages 404 fallback.
  const searchParams = new URLSearchParams(window.location.search || '');
  const hashText = String(window.location.hash || '').replace(/^#/, '');
  const hashParams = new URLSearchParams(hashText);
  const rawParams = new URLSearchParams(text.replace(/^#/, '').replace(/^\?/, '').replace('#', '&'));

  const get = (k) => rawParams.get(k) || searchParams.get(k) || hashParams.get(k) || '';
  const type = get('type');
  const mode = get('mode');
  const hasToken = /(^|[?#&])(access_token|refresh_token|code|token_hash)=/i.test(text);
  const hasAuthType = /^(recovery|password_recovery|invite)$/i.test(type);
  // V196: A bare ?mode=recovery is stale metadata after an auth flow, not a real link.
  const isRecovery = hasToken || hasAuthType || (/^(recovery|set-password|update-password)$/i.test(mode) && (hasToken || hasAuthType));
  const error = get('error') || get('error_code') || '';
  const errorDescription = get('error_description') || '';
  return { text, type, mode, hasToken, isRecovery, error, errorDescription, hasError: Boolean(error || errorDescription) };
}
const INITIAL_AUTH_INFO = getAuthRedirectInfo();

// V134: Force password setup mode as early as possible.
// Supabase email links may temporarily create a valid session (SIGNED_IN) before PASSWORD_RECOVERY fires.
// Without this flag, the normal auth guard can treat the session as a complete login and enter the app.
const PASSWORD_SETUP_FORCE_KEY = 'cnmi.forcePasswordSetup.v134';
function setPasswordSetupForced(reason='auth-link') {
  try { window.sessionStorage.setItem(PASSWORD_SETUP_FORCE_KEY, JSON.stringify({ reason, at: Date.now() })); } catch (_) {}
}
function clearPasswordSetupForced() {
  try { window.sessionStorage.removeItem(PASSWORD_SETUP_FORCE_KEY); } catch (_) {}
}
function isPasswordSetupForced() {
  try {
    const raw = window.sessionStorage.getItem(PASSWORD_SETUP_FORCE_KEY);
    if (!raw) return false;

    // V187: กัน flag ตั้งรหัสผ่านค้างจากรอบก่อน แล้วทำให้ Admin ถูกดึงไปหน้า reset password ตอนทำงานปกติ
    const currentUrl = `${window.location.search || ''}${window.location.hash || ''}`;
    const urlHasRealToken = /access_token=|refresh_token=|token_hash=|(^|[?#&])code=/i.test(currentUrl);
    const urlHasAuthType = /type=(recovery|password_recovery|invite)/i.test(currentUrl);
    const urlHasRecoveryIntent = urlHasRealToken || urlHasAuthType;
    let savedAt = 0;
    try { savedAt = Number(JSON.parse(raw)?.at || 0); } catch (_) { savedAt = raw === '1' ? Date.now() : 0; }
    const isExpired = savedAt && (Date.now() - savedAt > 60 * 60 * 1000);
    if (isExpired || !urlHasRecoveryIntent) {
      window.sessionStorage.removeItem(PASSWORD_SETUP_FORCE_KEY);
      return false;
    }
    return true;
  } catch (_) { return false; }
}
if (INITIAL_AUTH_INFO.isRecovery && !INITIAL_AUTH_INFO.hasError) setPasswordSetupForced('initial-auth-url');

let RECOVERY_INTENT = (INITIAL_AUTH_INFO.isRecovery || isPasswordSetupForced()) && !INITIAL_AUTH_INFO.hasError;
// V133: True while Supabase is still converting the email-link hash/query into a session.
// Auth guard must not send the user to normal login during this window.
let AUTH_LINK_PROCESSING = RECOVERY_INTENT;
let AUTH_URL_CLEANED = false;
function cleanAuthUrl(keepRecoveryMode=false) {
  if (!window.history?.replaceState) return;
  const clean = keepRecoveryMode ? `${appBaseUrl()}?mode=recovery` : appBaseUrl();
  window.history.replaceState({}, document.title, clean);
}
async function handleInitialAuthRedirectOnce() {
  const info = getAuthRedirectInfo();
  if (!info.text) return true;

  if (info.hasError) {
    clearCachedAppSession();
    try { await sb?.auth?.signOut(); } catch (_) {}
    RECOVERY_INTENT = false;
    AUTH_LINK_PROCESSING = false;
    cleanAuthUrl(false);
    const msg = decodeURIComponent(String(info.errorDescription || info.error || 'ลิงก์เข้าสู่ระบบหมดอายุหรือไม่สมบูรณ์ กรุณาขอลิงก์ใหม่อีกครั้ง').replace(/\+/g, ' '));
    showLoginPanel();
    showToast(msg.includes('expired') ? 'ลิงก์หมดอายุหรือถูกใช้ไปแล้ว กรุณาขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง' : msg, { tone:'error' });
    return false;
  }

  if (info.isRecovery || info.hasToken) {
    setPasswordSetupForced('auth-link-detected');
    RECOVERY_INTENT = true;
    AUTH_LINK_PROCESSING = true;
    // V133 IMPORTANT: do NOT clean URL here. Supabase must read #access_token / ?code first.
    // The URL is cleaned only after getSession/onAuthStateChange has had time to restore the session.
    if (typeof showResetPasswordPanel === 'function') showResetPasswordPanel();
  }
  return true;
}

async function waitForAuthLinkSession(maxMs = 3500) {
  const started = Date.now();
  const waits = [0, 150, 300, 500, 800, 1200, 1600, 2200, 3000];
  let last = null;
  for (const ms of waits) {
    if (Date.now() - started > maxMs) break;
    if (ms) await new Promise(resolve => setTimeout(resolve, ms));
    try {
      const res = await sb.auth.getSession();
      last = res.data;
      if (res.data?.session) return res.data;
    } catch (_) {}
  }
  return last || { session: null };
}

function finishAuthLinkUrlCleanup() {
  if (!RECOVERY_INTENT || AUTH_URL_CLEANED) return;
  AUTH_URL_CLEANED = true;
  cleanAuthUrl(true);
}

// V39: keep login stable after refresh / mobile sleep.
// Supabase already persists its own token, but this app-level cache prevents a temporary
// profile lookup hiccup from forcing a logout and gives us a safe profile fallback.
const APP_SESSION_CACHE_KEY = 'cnmiDutyAppSession.v39';
const APP_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
function safeStorage() {
  try {
    const k = '__cnmi_storage_test__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return window.localStorage;
  } catch (_) {
    return null;
  }
}
function cacheAppSession() {
  const storage = safeStorage();
  if (!storage || !state.session?.user || !state.profile) return;
  const payload = {
    saved_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + APP_SESSION_TTL_MS).toISOString(),
    user_id: state.session.user.id,
    email: state.session.user.email || state.profile.email || '',
    profile: state.profile
  };
  try { storage.setItem(APP_SESSION_CACHE_KEY, JSON.stringify(payload)); } catch (_) {}
}
function readCachedAppSession(user) {
  const storage = safeStorage();
  if (!storage || !user?.id) return null;
  try {
    const raw = storage.getItem(APP_SESSION_CACHE_KEY);
    if (!raw) return null;
    const payload = JSON.parse(raw);
    if (!payload?.expires_at || new Date(payload.expires_at).getTime() < Date.now()) {
      storage.removeItem(APP_SESSION_CACHE_KEY);
      return null;
    }
    if (payload.user_id !== user.id) return null;
    return payload;
  } catch (_) {
    return null;
  }
}
function clearCachedAppSession() {
  const storage = safeStorage();
  try { storage?.removeItem(APP_SESSION_CACHE_KEY); } catch (_) {}
}

/* =========================================================
   V199 Browser Session Guard + API No-Cache
   - Clear stale browser-side auth/session cache when API returns 401 Unauthorized.
   - Force API requests to no-cache/no-store without touching database schema.
   - Check-and-clean stale Supabase/Auth cache before normal Login screen loads.
   ========================================================= */
const CNMI_SESSION_GUARD_VERSION = 'V199_SESSION_401_NO_CACHE';
const CNMI_NO_CACHE_HEADERS_V199 = {
  'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0'
};
window.CNMI_NO_CACHE_HEADERS_V199 = CNMI_NO_CACHE_HEADERS_V199;

function supabaseProjectRefV199() {
  try { return new URL(CFG.SUPABASE_URL || '').hostname.split('.')[0] || ''; } catch (_) { return ''; }
}
function storageKeyLooksLikeAuthOrAppSessionV199(key) {
  const k = String(key || '');
  const ref = supabaseProjectRefV199();
  return Boolean(
    k === APP_SESSION_CACHE_KEY ||
    k === PASSWORD_SETUP_FORCE_KEY ||
    k === 'cnmi_login_audit_' ||
    k.startsWith('cnmi_') ||
    k.startsWith('cnmi.') ||
    k.startsWith('cnmiDuty') ||
    k.startsWith('CNMI') ||
    k.startsWith('supabase.auth.') ||
    (ref && k.startsWith(`sb-${ref}-`)) ||
    /^sb-[a-z0-9-]+-auth-token/i.test(k)
  );
}
function removeMatchingStorageKeysV199(storage, reason='') {
  if (!storage) return 0;
  let removed = 0;
  try {
    const keys = [];
    for (let i = 0; i < storage.length; i += 1) keys.push(storage.key(i));
    keys.filter(storageKeyLooksLikeAuthOrAppSessionV199).forEach(key => {
      try { storage.removeItem(key); removed += 1; } catch (_) {}
    });
  } catch (_) {}
  if (removed) console.info(`${CNMI_SESSION_GUARD_VERSION}: cleared ${removed} storage keys`, reason || '');
  return removed;
}
function clearBrowserAuthSessionV199(reason='') {
  try { clearCachedAppSession(); } catch (_) {}
  try { removeMatchingStorageKeysV199(window.localStorage, reason); } catch (_) {}
  try { removeMatchingStorageKeysV199(window.sessionStorage, reason); } catch (_) {}
  try { state.session = null; state.profile = null; } catch (_) {}
  try { document.dispatchEvent(new CustomEvent('cnmi:force-clear-view-mode')); } catch (_) {}
}
function authErrorLooksUnauthorizedV199(error) {
  const status = Number(error?.status || error?.code || error?.statusCode || 0);
  const msg = String(error?.message || error?.error_description || error || '').toLowerCase();
  return status === 401 || /unauthorized|jwt expired|invalid jwt|invalid token|refresh_token_not_found|session.*expired|auth session missing/i.test(msg);
}
function currentUrlHasActiveAuthLinkV199() {
  try {
    const info = getAuthRedirectInfo();
    return Boolean(info.isRecovery || info.hasToken || isPasswordRecoveryUrl());
  } catch (_) { return false; }
}
async function handleUnauthorizedResponseV199(response, input) {
  if (!response || response.status !== 401) return;
  if (currentUrlHasActiveAuthLinkV199()) return;
  if (window.__CNMI_HANDLING_401_V199__) return;
  window.__CNMI_HANDLING_401_V199__ = true;
  const url = (() => { try { return typeof input === 'string' ? input : input?.url || ''; } catch (_) { return ''; } })();
  console.warn(`${CNMI_SESSION_GUARD_VERSION}: 401 Unauthorized detected, clearing stale browser session`, url);
  try { await sb?.auth?.signOut?.({ scope: 'local' }); } catch (_) {}
  try {
    if (typeof clearBrowserAuthSessionV200 === 'function') clearBrowserAuthSessionV200('api-401');
    else clearBrowserAuthSessionV199('api-401');
  } catch (_) { clearBrowserAuthSessionV199('api-401'); }
  try { if (typeof exitApp === 'function') exitApp(); else if (typeof showLoginPanel === 'function') showLoginPanel(); } catch (_) {}
  try { showToast('Session หมดอายุหรือข้อมูลเข้าสู่ระบบค้าง ระบบล้างข้อมูลใน Browser แล้ว กรุณาเข้าสู่ระบบใหม่อีกครั้ง', { tone:'error' }); } catch (_) {}
  setTimeout(() => { window.__CNMI_HANDLING_401_V199__ = false; }, 1500);
}
function mergeNoCacheHeadersV199(headers) {
  const merged = new Headers(headers || {});
  Object.entries(CNMI_NO_CACHE_HEADERS_V199).forEach(([k, v]) => merged.set(k, v));
  return merged;
}
function requestUrlV199(input) {
  try { return typeof input === 'string' ? input : input?.url || ''; } catch (_) { return ''; }
}
function shouldAttachNoCacheHeadersV199(input) {
  const url = requestUrlV199(input);
  if (!url) return false;
  // Keep request headers only on Supabase API calls. Cross-origin Apps Script requests must stay simple
  // so the browser does not trigger an OPTIONS preflight that Apps Script may not answer.
  return Boolean(CFG.SUPABASE_URL && url.startsWith(CFG.SUPABASE_URL));
}
(function installNoCacheFetchV199(){
  if (window.__CNMI_NO_CACHE_FETCH_INSTALLED_V199__) return;
  if (typeof window.fetch !== 'function') return;
  const nativeFetch = window.fetch.bind(window);
  window.__CNMI_NATIVE_FETCH_V199__ = nativeFetch;
  window.CNMI_NO_CACHE_FETCH_V199 = async function cnmiNoCacheFetchV199(input, init={}) {
    const opts = { ...(init || {}) };
    opts.cache = 'no-store';
    if (shouldAttachNoCacheHeadersV199(input)) opts.headers = mergeNoCacheHeadersV199(opts.headers);
    const response = await nativeFetch(input, opts);
    if (response?.status === 401) await handleUnauthorizedResponseV199(response, input);
    return response;
  };
  window.fetch = window.CNMI_NO_CACHE_FETCH_V199;
  window.__CNMI_NO_CACHE_FETCH_INSTALLED_V199__ = true;
})();

/* =========================================================
   V304 Persistent Login + Manual Logout
   - Keep Supabase session in localStorage and refresh it automatically.
   - Never log the user out because of inactivity, app close, mobile sleep or page refresh.
   - Logout remains available only from the user's Log Out / Force Clear button.
   - Security exceptions remain: invalid/revoked session and Admin-disabled account.
   - Legacy V200 function names are retained so older patches remain compatible.
   ========================================================= */
const CNMI_SESSION_CLEAN_VERSION_V200 = 'V304_PERSISTENT_SESSION_NO_IDLE_LOGOUT';
const CNMI_IDLE_TIMEOUT_MS_V200 = 0; // V304: disabled; compatibility constant only.
const CNMI_IDLE_EVENTS_V200 = [];   // V304: no activity listeners are installed.
let cnmiIdleTimerV200 = null;
let cnmiIdleInstalledV200 = false;
let cnmiForceRedirectingV200 = false;

function clearBrowserAuthSessionV200(reason='') {
  // V200 intentionally uses full browser storage clearing for the cleanest recovery path.
  // This follows the operational requirement for stuck sessions: clear old browser-side state only.
  try { clearBrowserAuthSessionV199(reason || 'v200-clear'); } catch (_) {}
  try { window.localStorage.clear(); } catch (_) {}
  try { window.sessionStorage.clear(); } catch (_) {}
  try { state.session = null; state.profile = null; state.page = 'dashboard'; } catch (_) {}
  try { document.dispatchEvent(new CustomEvent('cnmi:force-clear-view-mode')); } catch (_) {}
  console.info(`${CNMI_SESSION_CLEAN_VERSION_V200}: browser storage cleared`, reason || '');
}

function isAppSessionActiveV200() {
  try {
    const appVisible = !$('appView')?.classList?.contains('hidden');
    return Boolean(state?.session?.user || state?.profile || appVisible);
  } catch (_) {
    return Boolean(state?.session?.user || state?.profile);
  }
}

function redirectToLoginV200(reason='') {
  try { if (typeof exitApp === 'function') exitApp(); else if (typeof showLoginPanel === 'function') showLoginPanel(); } catch (_) {}
  try { $('authView')?.classList?.remove('hidden'); } catch (_) {}
  try { $('appView')?.classList?.add('hidden'); } catch (_) {}
  try { history.replaceState(null, '', appBaseUrl()); } catch (_) {}
  try {
    const message = reason === 'normal-logout-button'
      ? 'ออกจากระบบแล้ว'
      : 'ล้าง Session ใน Browser แล้ว กรุณาเข้าสู่ระบบใหม่';
    showToast(message, { tone: reason === 'normal-logout-button' ? 'success' : 'error' });
  } catch (_) {}
  // Full reload after storage cleanup prevents old in-memory Supabase/App state from staying alive in the tab.
  setTimeout(() => { try { window.location.replace(appBaseUrl()); } catch (_) {} }, 350);
}

async function forceBrowserLogoutV200(reason='manual-force-clear') {
  if (cnmiForceRedirectingV200) return;
  cnmiForceRedirectingV200 = true;
  try { if (typeof setBusy === 'function') setBusy(true, 'กำลังล้าง Session'); } catch (_) {}
  try { await sb?.auth?.signOut?.({ scope:'local' }); } catch (_) {}
  clearBrowserAuthSessionV200(reason);
  try { if ($('loginEmail')) $('loginEmail').value = ''; } catch (_) {}
  try { if ($('loginPassword')) $('loginPassword').value = ''; } catch (_) {}
  redirectToLoginV200(reason);
  try { if (typeof setBusy === 'function') setBusy(false); } catch (_) {}
  setTimeout(() => { cnmiForceRedirectingV200 = false; }, 1200);
}
window.forceBrowserLogoutV200 = forceBrowserLogoutV200;
window.clearBrowserAuthSessionV200 = clearBrowserAuthSessionV200;

function resetIdleTimerV200() {
  // V304: clear any timer left by an older cached tab, then remain disabled.
  try { if (cnmiIdleTimerV200) clearTimeout(cnmiIdleTimerV200); } catch (_) {}
  cnmiIdleTimerV200 = null;
}

function installIdleTimeoutV200() {
  // V304: intentionally no inactivity timer. Session persists until manual logout,
  // account deactivation, token revocation or browser/app data removal.
  if (cnmiIdleInstalledV200) return;
  cnmiIdleInstalledV200 = true;
  resetIdleTimerV200();
  console.info(`${CNMI_SESSION_CLEAN_VERSION_V200}: inactivity logout disabled`);
}

function ensureForceLogoutButtonV200() {
  try {
    const form = $('loginForm');
    if (!form || document.getElementById('forceClearSessionBtnV200')) return;
    const helper = form.querySelector('.login-helper-text') || form.querySelector('.hint');
    const wrap = document.createElement('div');
    wrap.className = 'force-logout-box-v200';
    wrap.innerHTML = `
      <button id="forceClearSessionBtnV200" class="danger-ghost full-btn" type="button" data-force-logout-v200>
        ล้าง Session ค้าง / Force Logout
      </button>
      <p class="hint">ถ้า Login ไม่ผ่านหรือค้าง ให้กดปุ่มนี้ 1 ครั้ง แล้วเข้าสู่ระบบใหม่</p>
    `;
    if (helper) helper.insertAdjacentElement('afterend', wrap);
    else form.appendChild(wrap);
  } catch (err) {
    console.warn(`${CNMI_SESSION_CLEAN_VERSION_V200}: cannot inject force logout button`, err);
  }
}

document.addEventListener('click', async e => {
  const btn = e.target?.closest?.('[data-force-logout-v200], #forceClearSessionBtnV200');
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();
  if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
  await forceBrowserLogoutV200('manual-force-button');
}, true);

async function checkAndCleanBeforeLoginV199() {
  if (!sb?.auth || currentUrlHasActiveAuthLinkV199()) return { cleaned:false, reason:'auth-link' };
  try {
    const { data, error } = await sb.auth.getSession();
    if (error && authErrorLooksUnauthorizedV199(error)) {
      clearBrowserAuthSessionV199('getSession-unauthorized');
      try { await sb.auth.signOut({ scope:'local' }); } catch (_) {}
      showLoginPanel();
      return { cleaned:true, reason:'getSession-unauthorized' };
    }

    const session = data?.session || null;
    if (!session) {
      clearBrowserAuthSessionV199('no-session-before-login');
      showLoginPanel();
      return { cleaned:false, reason:'no-session' };
    }

    const expiresAtMs = session.expires_at ? Number(session.expires_at) * 1000 : 0;
    if (expiresAtMs && expiresAtMs < Date.now() - 30000) {
      const refreshed = await sb.auth.refreshSession().catch(err => ({ error: err, data: null }));
      if (refreshed?.error || !refreshed?.data?.session) {
        clearBrowserAuthSessionV199('expired-refresh-failed');
        try { await sb.auth.signOut({ scope:'local' }); } catch (_) {}
        showLoginPanel();
        return { cleaned:true, reason:'expired-refresh-failed' };
      }
      state.session = refreshed.data.session;
      return { cleaned:false, reason:'refreshed' };
    }

    const userCheck = await sb.auth.getUser().catch(err => ({ error: err, data: null }));
    if (userCheck?.error && authErrorLooksUnauthorizedV199(userCheck.error)) {
      clearBrowserAuthSessionV199('getUser-unauthorized');
      try { await sb.auth.signOut({ scope:'local' }); } catch (_) {}
      showLoginPanel();
      return { cleaned:true, reason:'getUser-unauthorized' };
    }
    if (!userCheck?.error && !userCheck?.data?.user && session?.access_token) {
      clearBrowserAuthSessionV199('getUser-empty-user');
      try { await sb.auth.signOut({ scope:'local' }); } catch (_) {}
      showLoginPanel();
      return { cleaned:true, reason:'getUser-empty-user' };
    }

    return { cleaned:false, reason:'valid-session' };
  } catch (err) {
    if (authErrorLooksUnauthorizedV199(err)) {
      clearBrowserAuthSessionV199('check-clean-catch-unauthorized');
      try { await sb.auth.signOut({ scope:'local' }); } catch (_) {}
      showLoginPanel();
      return { cleaned:true, reason:'check-clean-catch-unauthorized' };
    }
    console.warn(`${CNMI_SESSION_GUARD_VERSION}: check-and-clean skipped because validation failed`, err);
    return { cleaned:false, reason:'validation-skipped' };
  }
}

function authRedirectUrl(mode='') {
  // V132: Always redirect Supabase Auth links back to the GitHub Pages app root.
  // This avoids /update-password/ or other deep paths becoming 404 on GitHub Pages.
  const base = appBaseUrl();
  return mode ? `${base}?mode=${encodeURIComponent(mode)}` : base;
}

function showToast(msg, opts={}) {
  // V51: ใช้ Pop-up กลางจอแทน toast ล่างจอ เพื่อให้ผู้ใช้งานรู้ชัดว่าระบบบันทึก/แจ้งผลแล้ว
  const text = String(msg || 'ดำเนินการเรียบร้อย');
  const tone = opts.tone || (/(ไม่สำเร็จ|ผิดพลาด|error|กรุณา|ไม่ได้|ไม่พบ|สิทธิ์ไม่พอ|ล้มเหลว)/i.test(text) ? 'error' : 'success');
  const title = opts.title || (tone === 'error' ? 'แจ้งเตือน' : 'สำเร็จ');
  showModal(`
    <div class="app-alert ${tone}">
      <div class="app-alert-icon">${tone === 'error' ? '!' : '✓'}</div>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(text)}</p>
      <div class="confirm-actions"><button class="primary-btn" data-app-alert-ok>ตกลง</button></div>
    </div>
  `, { small:true });
}
function friendlyDbError(error) {
  const msg = String(error?.message || error || '');
  if (msg.includes('null value') && msg.includes('roster_assignments') && msg.includes('id')) return 'บันทึกตารางเวรไม่สำเร็จ เพราะระบบกำลังส่งรหัสรายการเวรว่างอยู่ กรุณารีเฟรชหน้าแล้วกดสร้างร่าง/บันทึกใหม่อีกครั้ง';
  if (msg.includes('violates not-null constraint')) return 'บันทึกไม่สำเร็จ เพราะมีข้อมูลจำเป็นบางช่องว่างอยู่ กรุณาตรวจช่องที่ยังไม่ได้เลือก';
  if (msg.includes('duplicate key')) return 'บันทึกซ้ำกับข้อมูลเดิม กรุณารีเฟรชแล้วลองใหม่';
  if (msg.includes('roster_trade_requests_rate_mode_check') || msg.includes('rate_mode_check') || msg.includes('roster_trade_requests_t_mode_check') || msg.includes('trade_type_check')) return 'ยังส่งคำขอขายเวรไม่ได้ เพราะฐานข้อมูลยังไม่รองรับ rate_mode แบบ Cross-Rate กรุณา Run SQL Patch V188 ก่อน';
  if (msg.includes('row-level security')) return 'สิทธิ์ไม่พอสำหรับบันทึกข้อมูลนี้ กรุณาใช้บัญชี Admin หรืออินชาร์จที่ได้รับสิทธิ์';
  if (msg.includes('admin_upsert_leave_v32') || msg.includes('admin_upsert_leave_v31') || msg.includes('function public.admin_upsert_leave_v32') || msg.includes('function public.admin_upsert_leave_v31')) return 'ยังบันทึกลาแทนไม่ได้ เพราะยังไม่ได้ Run SQL Patch V32 ใน Supabase';
  if (msg.includes('admin_save_leave') || msg.includes('function public.admin_save_leave') || msg.includes('Could not find the function')) return 'ยังบันทึกลาแทนไม่ได้ เพราะยังไม่ได้ Run SQL Patch V32 ใน Supabase';
  if (msg.includes('admin_record_reason') || msg.includes('recorded_by_admin')) return 'ยังบันทึกลาแทนไม่ได้ เพราะฐานข้อมูลยังไม่มีช่องสำหรับ Admin บันทึกแทน กรุณา Run SQL Patch V32';
  return msg || 'เกิดข้อผิดพลาดขณะบันทึกข้อมูล';
}
function setBusy(on, msg='กำลังโหลด') {
  state.busy = on;
  const sync = $('syncStatus');
  if (sync) window.cnmiPerf.text(sync,on ? msg : 'พร้อมใช้งาน');
}
function showModal(html, opts={}) {
  const modal = $('modal');
  const body = $('modalBody');
  if (window.__modalCloseTimerV193) {
    clearTimeout(window.__modalCloseTimerV193);
    window.__modalCloseTimerV193 = null;
  }
  body.innerHTML = html;
  modal.classList.remove('modal-closing', 'modal-ready', 'modal-ot-edit-v193');
  modal.classList.toggle('modal-sm', !!opts.small);
  modal.classList.toggle('modal-lg', !!opts.large);
  if (opts.className) {
    String(opts.className).split(/\s+/).filter(Boolean).forEach(cls => modal.classList.add(cls));
  }
  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => {
    modal.classList.add('modal-ready');
    const card = modal.querySelector('.modal-card');
    if (card) card.scrollTop = 0;
  });
}
function closeModal() {
  const modal = $('modal');
  const body = $('modalBody');
  if (!modal) return;
  const finishClose = () => {
    modal.classList.add('hidden');
    modal.classList.remove('modal-sm','modal-lg','modal-closing','modal-ready','modal-ot-edit-v193');
    if (body) body.innerHTML = '';
    document.body.classList.remove('modal-open');
    window.__modalCloseTimerV193 = null;
  };
  if (modal.classList.contains('hidden')) {
    finishClose();
    return;
  }
  modal.classList.add('modal-closing');
  modal.classList.remove('modal-ready');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    finishClose();
    return;
  }
  if (window.__modalCloseTimerV193) clearTimeout(window.__modalCloseTimerV193);
  window.__modalCloseTimerV193 = setTimeout(finishClose, 190);
}
function confirmDialog(message, title='ยืนยันการทำรายการ') {
  return new Promise(resolve => {
    showModal(`<div class="confirm-box app-confirm"><div class="app-alert-icon warn">?</div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p><div class="confirm-actions"><button class="ghost-btn" data-confirm-no>ยกเลิก</button><button class="primary-btn" data-confirm-yes>ตกลง</button></div></div>`, { small:true });
    const modal = $('modal');
    let settled = false;
    const cleanup = (answer) => {
      if (settled) return;
      settled = true;
      modal.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKeydown);
      closeModal(); resolve(answer);
    };
    const onKeydown = (e) => { if (e.key === 'Escape') { e.preventDefault(); cleanup(false); } };
    const onClick = (e) => {
      if (e.target.closest('[data-confirm-yes]')) cleanup(true);
      if (e.target.closest('[data-confirm-no]') || e.target.id === 'modalClose' || e.target === modal) cleanup(false);
    };
    modal.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeydown);
    requestAnimationFrame(() => modal.querySelector('[data-confirm-yes]')?.focus());
  });
}
function promptDialog(message, title='กรอกข้อมูลเพิ่มเติม', defaultValue='') {
  return new Promise(resolve => {
    showModal(`<div class="confirm-box app-confirm"><h2>${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p><textarea id="promptDialogInput" class="dialog-textarea" placeholder="ถ้ามี">${escapeHtml(defaultValue || '')}</textarea><div class="confirm-actions"><button class="ghost-btn" data-prompt-cancel>ยกเลิก</button><button class="primary-btn" data-prompt-ok>บันทึก</button></div></div>`, { small:true });
    const modal = $('modal');
    const input = $('promptDialogInput');
    setTimeout(() => input?.focus(), 50);
    let settled = false;
    const cleanup = (value) => {
      if (settled) return;
      settled = true;
      modal.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKeydown);
      closeModal(); resolve(value);
    };
    const onKeydown = (e) => { if (e.key === 'Escape') { e.preventDefault(); cleanup(null); } };
    const onClick = (e) => {
      if (e.target.closest('[data-prompt-ok]')) cleanup(input?.value || '');
      if (e.target.closest('[data-prompt-cancel]') || e.target.id === 'modalClose' || e.target === modal) cleanup(null);
    };
    modal.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeydown);
  });
}
function configReady() {
  return CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_URL.includes('YOUR_PROJECT_REF') && !CFG.SUPABASE_ANON_KEY.includes('YOUR_SUPABASE');
}
function requireMahidolEmail(email) {
  const domain = CFG.ALLOWED_DOMAIN || 'mahidol.ac.th';
  return String(email || '').toLowerCase().endsWith('@' + domain.toLowerCase());
}

async function resolveLoginIdentifier(loginId) {
  const raw = String(loginId || '').trim();
  if (!raw) throw new Error('กรุณากรอกชื่อผู้ใช้หรืออีเมล');

  // ถ้ากรอกเป็นอีเมล ให้ใช้ Login ได้ทันที แต่ยังบังคับโดเมน Mahidol
  if (raw.includes('@')) {
    const email = raw.toLowerCase();
    if (!requireMahidolEmail(email)) throw new Error('ใช้ได้เฉพาะอีเมล @mahidol.ac.th');
    return email;
  }

  // ถ้ากรอกเป็นชื่อผู้ใช้สั้น ๆ ให้ไปหา email จริงจาก staff_profiles
  const username = raw.toLowerCase();
  if (!/^[a-zA-Z0-9._-]{2,30}$/.test(username)) {
    throw new Error('ชื่อผู้ใช้ควรเป็นอังกฤษ/ตัวเลข 2–30 ตัว หรือใช้อีเมล Mahidol');
  }

  const { data, error } = await sb
    .from('staff_profiles')
    .select('email, login_name, is_active')
    .eq('login_name', username)
    .maybeSingle();

  if (error) throw new Error(error.message || 'ค้นหาชื่อผู้ใช้ไม่สำเร็จ');
  if (!data || !data.email) throw new Error('ไม่พบชื่อผู้ใช้นี้ กรุณาตรวจสอบกับ Admin');
  if (data.is_active === false) throw new Error('บัญชีนี้ถูกปิดใช้งาน กรุณาติดต่อ Admin');
  if (!requireMahidolEmail(data.email)) throw new Error('บัญชีนี้ไม่ได้ใช้อีเมล Mahidol กรุณาติดต่อ Admin');
  return String(data.email).toLowerCase();
}

async function requestPasswordSetupLink(email) {
  const redirectTo = authRedirectUrl('recovery');

  // Recommended flow: Apps Script holds Supabase service_role key safely, checks staff_profiles whitelist,
  // creates/invites Auth user if needed, then sends password setup/recovery link.
  if (CFG.APP_SCRIPT_URL) {
    const res = await fetch(CFG.APP_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'requestPasswordLink', email, redirectTo })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) throw new Error(data.message || 'ส่งลิงก์ไม่สำเร็จ');
    return data;
  }

  // Fallback if Apps Script is not configured: works only when the Auth user already exists.
  // It still checks staff_profiles first so random emails do not trigger a login flow from our UI.
  const { data: profile, error: profileError } = await sb
    .from('staff_profiles')
    .select('id,email,is_active')
    .ilike('email', email)
    .maybeSingle();
  if (profileError) throw new Error(profileError.message);
  if (!profile || !profile.is_active) return { ok: true, skipped: true };

  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw error;
  return { ok: true };
}
function isPasswordRecoveryUrl() {
  const raw = `${window.location.search || ''}${window.location.hash || ''}`;
  const hasRealToken = /access_token=|refresh_token=|token_hash=|(^|[?#&])code=/i.test(raw);
  const hasAuthType = /type=(recovery|password_recovery|invite)/i.test(raw);
  // V196: ignore bare ?mode=recovery / ?mode=set-password without token or type.
  return RECOVERY_INTENT || hasRealToken || hasAuthType;
}

async function init() {
  // V545: wait for one-time cleanup/reload if an older PWA worker controls the page.
  if (window.CNMI_V545_PWA_RECOVERY) {
    try {
      const recovery = await window.CNMI_V545_PWA_RECOVERY;
      if (recovery?.reloading) return;
    } catch (error) {
      console.warn('[V545] PWA recovery check failed:', error);
    }
  }

  bindGlobalEvents();
  installIdleTimeoutV200();
  ensureForceLogoutButtonV200();
  renderAuthTabs();
  if (!configReady()) {
    $('setupWarning').classList.remove('hidden');
    return;
  }

  // V545: Supabase is the only external dependency required for login.
  // Use cached bundle -> jsDelivr -> unpkg fallback so mobile startup never
  // waits forever on one CDN. Optional export libraries load later.
  if (!window.supabase?.createClient && window.CNMI_DEPENDENCY_READY?.supabase) {
    const loginSubmitV545 = $('loginForm')?.querySelector('button[type="submit"],input[type="submit"]');
    if (loginSubmitV545) loginSubmitV545.disabled = true;
    try {
      setBusy(true, 'กำลังเชื่อมต่อระบบ');
      await window.CNMI_DEPENDENCY_READY.supabase;
      if (loginSubmitV545) loginSubmitV545.disabled = false;
    } catch (err) {
      console.error('[V545] Supabase dependency failed to load', err);
      const warning = $('setupWarning');
      if (warning) {
        warning.classList.remove('hidden');
        warning.innerHTML = '<b>เชื่อมต่อระบบไม่สำเร็จ</b><br>ระบบ Login โหลดไม่ครบจากเครือข่าย กรุณากด “ลองใหม่”<div style="margin-top:10px"><button type="button" class="primary-btn" onclick="location.reload()">ลองใหม่</button></div>';
      }
      setBusy(false);
      return;
    } finally {
      setBusy(false);
    }
  }
  if (!window.supabase?.createClient) {
    const warning = $('setupWarning');
    if (warning) {
      warning.classList.remove('hidden');
      warning.innerHTML = '<b>ยังโหลดระบบ Login ไม่สำเร็จ</b><br>กรุณาตรวจอินเทอร์เน็ตแล้วกด “ลองใหม่”<div style="margin-top:10px"><button type="button" class="primary-btn" onclick="location.reload()">ลองใหม่</button></div>';
    }
    return;
  }

  // V133: Early Hash Check. This runs before any route guard / enterApp decision.
  const recoveryAtPageOpen = RECOVERY_INTENT || getAuthRedirectInfo().isRecovery;

  sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: window.localStorage,
      flowType: 'implicit'
    },
    global: {
      // v673: stamp the real current Staff/Admin UI mode on each PostgREST write.
      // The database audit trigger checks this request header; RLS protects reading.
      fetch: (input, init) => {
        const originalFetch = window.CNMI_NO_CACHE_FETCH_V199 || window.fetch;
        const url = String(typeof input === 'string' ? input : (input?.url || ''));
        const method = String(init?.method || input?.method || 'GET').toUpperCase();
        if (!url.startsWith(CFG.SUPABASE_URL + '/rest/v1/') || !['POST','PATCH','PUT','DELETE'].includes(method)) {
          return originalFetch(input, init);
        }
        const role = String(state?.profile?.role || '').toLowerCase();
        const mode = role === 'admin'
          ? ((typeof window.getViewAsMode === 'function' && window.getViewAsMode() === 'staff') ? 'staff' : 'admin')
          : 'staff';
        const headers = new Headers(init?.headers || input?.headers || {});
        headers.set('x-cnmi-audit-mode', mode);
        return originalFetch(input, { ...(init || {}), headers });
      },
      headers: CNMI_NO_CACHE_HEADERS_V199
    }
  });

  const continueInit = await handleInitialAuthRedirectOnce();
  if (!continueInit) { setBusy(false); return; }

  if (!recoveryAtPageOpen && !RECOVERY_INTENT && !isPasswordRecoveryUrl() && !isPasswordSetupForced()) {
    const cleanResult = await checkAndCleanBeforeLoginV199();
    if (cleanResult.cleaned) { setBusy(false); return; }
  }

  sb.auth.onAuthStateChange((event, session) => {
    const previousUser=state.session?.user?.id;
    state.session = session;

    // V134: Auth email links often emit SIGNED_IN first. During forced password setup,
    // never allow normal enterApp/login routing until the user actually saves a new password.
    if (isPasswordSetupForced() && event !== 'SIGNED_OUT') {
      RECOVERY_INTENT = true;
      AUTH_LINK_PROCESSING = false;
      showResetPasswordPanel();
      finishAuthLinkUrlCleanup();
      setBusy(false);
      return;
    }

    if (event === 'SIGNED_OUT') {
      if (AUTH_LINK_PROCESSING || RECOVERY_INTENT) {
        // Do not let a transient SIGNED_OUT during email-link parsing kick the user back to login.
        showResetPasswordPanel();
        setBusy(false);
        return;
      }
      RECOVERY_INTENT = false;
      exitApp();
      setBusy(false);
      return;
    }

    if (event === 'PASSWORD_RECOVERY' || RECOVERY_INTENT || recoveryAtPageOpen || isPasswordRecoveryUrl()) {
      RECOVERY_INTENT = true;
      AUTH_LINK_PROCESSING = false;
      showResetPasswordPanel();
      finishAuthLinkUrlCleanup();
      setBusy(false);
      return;
    }

    const uid=session?.user?.id;
    if (!uid) return;
    // Auth events can be emitted on focus or token renewal. Updating the session
    // is enough when the same user's application is already open.
    const visible=state.profile && !$('appView').classList.contains('hidden');
    if(visible && previousUser===uid && ['SIGNED_IN','TOKEN_REFRESHED','INITIAL_SESSION'].includes(event)){
      window.cnmiPerf?.note?.('authEventsSkipped'); return;
    }
    // Supabase auth callbacks must return before making further client requests.
    setTimeout(()=>{if(state.session?.user?.id===uid)Promise.resolve(enterApp()).catch(err=>console.warn('Session restore failed',err));},0);
  });

  let data = null;
  if (recoveryAtPageOpen || RECOVERY_INTENT || isPasswordRecoveryUrl() || isPasswordSetupForced()) {
    setPasswordSetupForced('init-recovery-branch');
    RECOVERY_INTENT = true;
    AUTH_LINK_PROCESSING = true;
    showResetPasswordPanel();
    data = await waitForAuthLinkSession();
    state.session = data?.session || null;
    AUTH_LINK_PROCESSING = false;
    finishAuthLinkUrlCleanup();
    showResetPasswordPanel();
    setBusy(false);
    return;
  }

  let sessionRes = await sb.auth.getSession();
  data = sessionRes.data;
  if (!data?.session) {
    for (const waitMs of [200, 500, 900, 1300]) {
      await new Promise(resolve => setTimeout(resolve, waitMs));
      const retry = await sb.auth.getSession();
      if (retry.data?.session) { data = retry.data; break; }
    }
  }
  state.session = data.session;

  if (state.session?.user) await enterApp();
}

document.addEventListener('DOMContentLoaded', init);

function bindGlobalEvents() {
  $('modalClose').addEventListener('click', closeModal);
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('mobileMenuBtn').addEventListener('click', () => { $('sidebar').classList.toggle('open'); document.body.classList.toggle('sidebar-open', $('sidebar').classList.contains('open')); });
  document.addEventListener('click', e => {
    if (window.innerWidth > 820) return;
    const sidebar = $('sidebar');
    const btn = $('mobileMenuBtn');
    if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !btn.contains(e.target)) {
      sidebar.classList.remove('open');
      document.body.classList.remove('sidebar-open');
    }
  });
  $('reloadBtn').addEventListener('click', async () => { await loadAllData(); renderPage(); });
  $('logoutBtn').addEventListener('click', async () => {
    if (sb) { try { await logAuth('LOGOUT'); } catch (_) {} }
    await forceBrowserLogoutV200('normal-logout-button');
  });

  $('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const loginId = $('loginEmail').value.trim();
    const password = $('loginPassword').value;
    setBusy(true, 'กำลังเข้าสู่ระบบ');
    let email = '';
    try {
      email = await resolveLoginIdentifier(loginId);
    } catch (err) {
      setBusy(false);
      return showToast(err.message || 'ไม่พบชื่อผู้ใช้');
    }
    const { error } = await sb.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      const msg = String(error.message || '');
      if (msg.toLowerCase().includes('invalid login credentials')) {
        return showToast('อีเมลหรือรหัสผ่านไม่ถูกต้อง หากเป็นการล็อกอินครั้งแรกหรือลืมรหัสผ่าน ให้ใช้อีเมลมหิดล และรหัสผ่าน CNMI@ ตามด้วยรหัสพนักงาน');
      }
      return showToast(msg);
    }
  });

  $('setupPasswordForm').addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('setupPasswordEmail').value.trim().toLowerCase();
    if (!requireMahidolEmail(email)) return showToast('ใช้ได้เฉพาะอีเมล @mahidol.ac.th');
    setBusy(true, 'กำลังส่งลิงก์ตั้งรหัสผ่านใหม่');
    try {
      const result = await requestPasswordSetupLink(email);
      showToast(result?.sentBy === 'MailApp' ? 'ส่งอีเมลตั้งรหัสผ่านแล้ว กรุณาเช็ก Inbox / Spam' : 'ถ้าอีเมลนี้อยู่ในรายชื่อเจ้าหน้าที่ ระบบจะส่งลิงก์ให้ตั้งรหัสผ่านใหม่');
    } catch (err) {
      showToast(err.message || 'ส่งลิงก์ไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  });

  $('resetPasswordForm').addEventListener('submit', async e => {
    e.preventDefault();
    const loginName = String($('recoveryLoginName')?.value || '').trim();
    const password = $('newPassword').value;
    if (!loginName) return showToast('กรุณาตั้งชื่อผู้ใช้');
    if (!/^[^\s\x00-\x1f]{6,50}$/u.test(loginName)) return showToast('Username อย่างน้อย 6 ตัว ไม่มีช่องว่าง');
    if (!password) return showToast('กรุณากรอกรหัสผ่านใหม่');

    const { data: beforeUpdate } = await sb.auth.getSession();
    const recoveryEmail = beforeUpdate?.session?.user?.email || state.session?.user?.email || '';
    if (!recoveryEmail) return showToast('ลิงก์หมดอายุหรือไม่สมบูรณ์ กรุณาขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง');

    setBusy(true, 'กำลังบันทึกชื่อผู้ใช้และรหัสผ่าน');
    try {
      const r = await sb.rpc('set_initial_login_name_v44', { p_email: recoveryEmail, p_login_name: loginName });
      if (r.error) throw r.error;
      // Consume recovery mode before updateUser emits USER_UPDATED, otherwise this tab may keep showing the reset form.
      RECOVERY_INTENT = false;
      cleanAuthUrl(false);
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw error;
      clearPasswordSetupForced();
      RECOVERY_INTENT = false;
      AUTH_LINK_PROCESSING = false;
      $('resetPasswordForm').classList.add('hidden');
      const { data } = await sb.auth.getSession();
      state.session = data.session;
      showToast('บันทึกชื่อผู้ใช้และรหัสผ่านแล้ว');
      await enterApp();
    } catch (err) {
      setPasswordSetupForced('password-update-failed');
      RECOVERY_INTENT = true;
      showToast(err.message || 'บันทึกไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  });

  document.body.addEventListener('click', handleClick);
  document.body.addEventListener('change', handleChange);
  document.body.addEventListener('submit', handleSubmit);
  document.body.addEventListener('dragstart', handleDragStart);
  document.body.addEventListener('dragover', handleDragOver);
  document.body.addEventListener('dragleave', handleDragLeave);
  document.body.addEventListener('drop', handleDrop);
}

function renderAuthTabs() {
  document.querySelectorAll('.auth-tab').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.auth-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.auth-panel').forEach(p => p.classList.remove('active'));
    const panel = document.getElementById(btn.dataset.authTab + 'Form');
    if (panel) panel.classList.add('active');
  }));
}
function showResetPasswordPanel() {
  $('appView').classList.add('hidden');
  document.querySelectorAll('.auth-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.auth-tab').forEach(b => b.classList.remove('active'));
  $('resetPasswordForm').classList.remove('hidden');
  $('resetPasswordForm').classList.add('active');
  $('authView').classList.remove('hidden');
  if ($('recoveryLoginName')) $('recoveryLoginName').value = '';
  if ($('newPassword')) $('newPassword').value = '';
}

async function enterApp() {
  // V134 failsafe: if this tab came from an invite/reset link, do not enter the app
  // until the resetPasswordForm submits successfully.
  if (isPasswordSetupForced() || RECOVERY_INTENT || isPasswordRecoveryUrl()) {
    showResetPasswordPanel();
    setBusy(false);
    return;
  }
  setBusy(true, 'กำลังโหลดข้อมูล');
  try {
    await loadProfile();
  } catch (err) {
    console.warn('loadProfile failed, trying cached session', err);
    const cached = readCachedAppSession(state.session?.user);
    if (cached?.profile) state.profile = cached.profile;
    else {
      showToast('โหลดข้อมูลผู้ใช้ไม่สำเร็จ แต่ระบบยังไม่ออกจากบัญชีให้เอง กรุณากดรีเฟรชอีกครั้ง');
      setBusy(false);
      return;
    }
  }

  if (state.profile && state.profile.is_active === false) {
    clearCachedAppSession();
    await sb.auth.signOut();
    showToast('บัญชีนี้ถูกปิดใช้งาน กรุณาให้ Admin ตรวจผู้ใช้งานและสิทธิ์');
    setBusy(false);
    return;
  }
  if (!state.profile) {
    const cached = readCachedAppSession(state.session?.user);
    if (cached?.profile) state.profile = cached.profile;
  }
  if (!state.profile) {
    showToast('ไม่พบข้อมูลผู้ใช้ในระบบ กรุณาให้ Admin ตรวจผู้ใช้งานและสิทธิ์');
    setBusy(false);
    return;
  }

  cacheAppSession();
  $('authView').classList.add('hidden');
  $('appView').classList.remove('hidden');
  renderNav();
  try {
    await loadAllData();
  } catch (err) {
    console.warn('loadAllData failed after session restore', err);
    showToast('โหลดข้อมูลบางส่วนไม่สำเร็จ กรุณากดรีเฟรชอีกครั้ง');
  }
  await logAuthOnce();
  renderPage();
  setBusy(false);
}
function exitApp() {
  state.profile = null;
  $('appView').classList.add('hidden');
  showLoginPanel();
  $('authView').classList.remove('hidden');
}

function showLoginPanel() {
  document.querySelectorAll('.auth-panel').forEach(p => {
    p.classList.remove('active');
    if (p.id === 'resetPasswordForm') p.classList.add('hidden');
  });
  document.querySelectorAll('.auth-tab').forEach(b => b.classList.remove('active'));
  const loginForm = $('loginForm');
  if (loginForm) loginForm.classList.add('active');
  const loginTab = document.querySelector('.auth-tab[data-auth-tab="login"]');
  if (loginTab) loginTab.classList.add('active');
}
async function loadProfile() {
  const user = state.session?.user;
  if (!user) return;
  let { data, error } = await sb.from('staff_profiles').select('*').eq('user_id', user.id).maybeSingle();
  if (error) throw new Error(error.message);

  // Some older staff rows were linked by email before user_id was filled.
  // Do not sign out on refresh just because user_id lookup misses once.
  if (!data && user.email) {
    const byEmail = await sb.from('staff_profiles').select('*').ilike('email', user.email).maybeSingle();
    if (byEmail.error) throw new Error(byEmail.error.message);
    data = byEmail.data;
  }

  // V132: older staff rows may have user_id = NULL. Link by authenticated email via SECURITY DEFINER RPC.
  if (data && !data.user_id && user.email) {
    try {
      const linked = await sb.rpc('link_my_staff_profile_v132');
      if (!linked.error && linked.data) data = linked.data;
      else {
        const retry = await sb.from('staff_profiles').select('*').eq('user_id', user.id).maybeSingle();
        if (!retry.error && retry.data) data = retry.data;
      }
    } catch (err) {
      console.warn('link_my_staff_profile_v132 failed', err);
    }
  }

  state.profile = data;
  if (state.profile) cacheAppSession();
}
async function logAuthOnce() {
  const key = 'cnmi_login_audit_' + (state.session?.user?.id || '');
  if (sessionStorage.getItem(key)) return;
  await logAuth('LOGIN');
  sessionStorage.setItem(key, '1');
}
async function logAuth(action) {
  try {
    if (!sb || !state.profile) return;
    await sb.rpc('write_auth_audit', { p_action: action, p_new_data: { userAgent: navigator.userAgent, at: new Date().toISOString() } });
  } catch (err) {
    console.warn('audit auth failed', err);
  }
}

async function loadAllData() {
  if (!state.profile) return;
  const now = new Date();
  const start = toDateInput(new Date(now.getFullYear(), now.getMonth()-2, 1));
  const end = toDateInput(new Date(now.getFullYear(), now.getMonth()+4, 0));
  const yearStart = `${now.getFullYear()}-01-01`;
  const [staff, leaves, activities, rosterMonths, rosterAssignments, positions, attendance, otRequests, tradeRequests, hrChecks, auditLogs, holidays, incharges, positionEligibility, positionDayStatus] = await Promise.all([
    sb.from('staff_profiles').select('*').order('staff_type').order('nickname'),
    sb.from('leave_requests').select('*').gte('end_date', yearStart).lte('start_date', end).order('start_date', { ascending: false }),
    sb.from('activity_events').select('*').gte('end_date', start).lte('start_date', end).order('start_date'),
    sb.from('roster_months').select('*').order('year', { ascending: false }).order('month', { ascending: false }),
    sb.from('roster_assignments').select('*').gte('duty_date', start).lte('duty_date', end).order('duty_date'),
    sb.from('daily_positions').select('*').gte('work_date', start).lte('work_date', end).order('work_date'),
    sb.from('attendance_logs').select('*').gte('duty_date', start).lte('duty_date', end).order('duty_date', { ascending: false }),
    sb.from('ot_requests').select('*').gte('work_date', yearStart).lte('work_date', end).order('work_date', { ascending: false }),
    sb.from('roster_trade_requests').select('*').gte('created_at', `${start}T00:00:00`).order('created_at', { ascending: false }),
    isAdmin() ? sb.from('hr_checks').select('*').order('updated_at', { ascending: false }) : Promise.resolve({ data: [], error: null }),
    // v674: query only public Staff audit rows while viewing as Staff.
    (isAdmin() ? sb.from('audit_logs').select('*') : sb.from('audit_logs').select('*').eq('cnmi_visibility_v673', 'public'))
      .order('created_at', { ascending:false }).limit(250),
    sb.from('public_holidays').select('*').gte('holiday_date', start).lte('holiday_date', end).order('holiday_date'),
    sb.from('monthly_incharges').select('*').gte('month_key', start.slice(0,7)).lte('month_key', end.slice(0,7)).order('month_key', { ascending:false }),
    sb.from('daily_position_eligibility').select('*'),
    sb.from('daily_position_day_status').select('*').gte('work_date', start).lte('work_date', end).order('work_date')
  ]);
  const packs = { staff, leaves, activities, rosterMonths, rosterAssignments, positions, attendance, otRequests, tradeRequests, hrChecks, auditLogs, holidays, incharges, positionEligibility, positionDayStatus };
  Object.entries(packs).forEach(([k,v]) => { if (v.error) throw new Error(`${k}: ${v.error.message}`); });
  state.staff = orderedStaff(staff.data || []);
  state.leaves = leaves.data || [];
  state.activities = activities.data || [];
  state.rosterMonths = rosterMonths.data || [];
  state.rosterAssignments = rosterAssignments.data || [];
  state.positions = positions.data || [];
  state.attendance = attendance.data || [];
  state.otRequests = otRequests.data || [];
  state.tradeRequests = tradeRequests.data || [];
  state.hrChecks = hrChecks.data || [];
  state.auditLogs = auditLogs.data || [];
  state.holidays = holidays.data || [];
  state.incharges = incharges.data || [];
  state.positionEligibility = positionEligibility.data || [];
  state.positionDayStatus = positionDayStatus.data || [];
  await loadProfileChangeRequests();
}

async function loadProfileChangeRequests() {
  const staffId = currentStaffId();
  const email = state.profile?.email || state.session?.user?.email || null;
  const userId = state.session?.user?.id || null;
  const rows = [];
  const seen = new Set();
  const addRows = (arr) => (arr || []).forEach(r => {
    if (!r) return;
    const key = r.id || `${r.staff_id || ''}|${r.requested_by || ''}|${r.field_name || ''}|${r.new_value || ''}|${r.created_at || ''}`;
    if (seen.has(key)) return;
    seen.add(key);
    rows.push(r);
  });

  // V52: ใช้ RPC ใหม่ก่อน แล้วค่อย fallback รุ่นเก่า/direct query
  // สาเหตุที่แก้: บางฐานมีข้อมูลใน profile_change_requests แล้ว แต่หน้าเว็บไม่แสดง เพราะ RLS/RPC รุ่นเก่าคืนค่าว่าง
  const attempts = [
    () => sb.rpc('list_profile_change_requests_v52', { p_staff_id: staffId, p_user_email: email, p_user_id: userId, p_is_admin: isAdmin() }),
    () => sb.rpc('list_profile_change_requests_v51', { p_staff_id: staffId, p_user_email: email, p_is_admin: isAdmin() }),
    () => sb.rpc('list_profile_change_requests_v50', { p_staff_id: staffId, p_user_email: email, p_is_admin: isAdmin() }),
    () => sb.rpc('list_profile_change_requests_v49', { p_staff_id: staffId, p_user_email: email, p_is_admin: isAdmin() }),
    () => sb.rpc('list_profile_change_requests_v47', { p_staff_id: staffId, p_is_admin: isAdmin() }),
    () => isAdmin()
      ? sb.from('profile_change_requests').select('*').order('created_at', { ascending:false })
      : sb.from('profile_change_requests').select('*').or(`staff_id.eq.${staffId},requested_by.eq.${staffId}`).order('created_at', { ascending:false })
  ];

  for (const fn of attempts) {
    try {
      const res = await fn();
      if (res?.error) {
        console.warn('profile change request load skipped:', res.error.message || res.error);
        continue;
      }
      addRows(res.data || []);
      if ((res.data || []).length) break;
    } catch (err) {
      console.warn('profile change request load attempt failed', err);
    }
  }

  rows.sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  state.profileChangeRequests = isAdmin() ? rows : rows.filter(r => String(r.staff_id) === String(staffId) || String(r.requested_by) === String(staffId));
}

function renderNav() {
  $('mainNav').innerHTML = NAV_GROUPS.filter(g => !g.adminOnly || isAdmin()).map(group => {
    const items = NAV_ITEMS.filter(item => item.group === group.id && (!group.adminOnly || isAdmin()));
    if (!items.length) return '';
    return `<div class="nav-section"><div class="nav-section-title"><span>${escapeHtml(group.title)}</span><small>${escapeHtml(group.hint)}</small></div>${items.map(item => `
      <button class="nav-btn ${state.page === item.id ? 'active' : ''}" data-page="${item.id}">
        <span class="nav-emoji">${item.icon}</span><span>${item.title}</span>
      </button>`).join('')}</div>`;
  }).join('');
  $('userMini').innerHTML = `<div class="mini-profile">${staffPill(state.profile)}<br><span>${escapeHtml(state.profile.position || state.profile.role)} • ${escapeHtml(state.profile.role)}</span></div>`;
}
function renderPage() {
  const item = NAV_ITEMS.find(x => x.id === state.page) || NAV_ITEMS[0];
  $('pageTitle').textContent = item.title;
  $('pageSubtitle').textContent = item.subtitle;
  renderNav();
  const content = $('pageContent');
  const pages = {
    dashboard: renderDashboard,
    calendar: renderCalendar,
    leave: renderLeavePage,
    myProfile: renderMyProfilePage,
    activities: renderActivitiesPage,
    hr: renderHrPage,
    hrSummary: renderHrSummaryPage,
    scheduler: renderSchedulerPage,
    schedule: renderMonthlySchedulePage,
    tradeRequests: renderTradeRequestsPage,
    positions: renderPositionsPage,
    ot: renderOtPage,
    audit: renderAuditPage,
    profileRequests: renderProfileRequestsPage,
    users: renderUsersPage,
    eligibility: renderEligibilityPage,
    positionMonth: renderPositionMonthPage,
    positionMonthView: renderPositionMonthViewPage
  };
  content.innerHTML = (pages[state.page] || renderDashboard)();
}

function badge(text, cls='') { return `<span class="badge ${cls}">${escapeHtml(text)}</span>`; }
function activityClass(type) {
  if (type === 'อบรม') return 'blue';
  if (type === 'ประชุม') return 'orange';
  if (type === 'ออกหน่วย') return 'red';
  if (type === 'ตรวจมาตรฐาน') return 'purple';
  if (type === 'ซ้อม CODE') return 'yellow';
  return 'black';
}
function leaveBadgeClass(type) {
  if (type === 'ลาพักผ่อน' || type === 'ลาพักร้อน') return 'green';
  if (type === 'ลากิจ') return 'purple';
  if (type === 'ลาป่วย' || type === 'ลาคลอด') return 'yellow';
  if (type === 'ไม่รับเวร') return 'black';
  return 'blue';
}

function normalizeDateKey(value) {
  if (!value) return '';
  if (typeof value === 'string') {
    const text = value.trim();
    const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) return `${iso[1]}-${pad(iso[2])}-${pad(iso[3])}`;
    const th = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (th) return `${th[3]}-${pad(th[2])}-${pad(th[1])}`;
  }
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return toDateInput(d);
}
function holidayDateKey(row) {
  if (!row) return '';
  if (typeof row === 'string' || row instanceof Date) return normalizeDateKey(row);
  return normalizeDateKey(row.holiday_date || row.date || row.work_date || row.day || row.start_date);
}
function holidayRows() { return Array.isArray(state.holidays) ? state.holidays : []; }
function holidayKeySet() {
  return new Set(holidayRows().map(holidayDateKey).filter(Boolean));
}
function isHolidayDate(date) {
  const key = normalizeDateKey(date);
  return !!key && holidayKeySet().has(key);
}
function holidayName(date) {
  const key = normalizeDateKey(date);
  const row = holidayRows().find(h => holidayDateKey(h) === key);
  if (!row || typeof row === 'string') return row || 'วันหยุดราชการ';
  return String(row.title || row.name || row.holiday_name || 'วันหยุดราชการ').split(':::')[0].trim();
}
function leaveStatusText(row) {
  return String(row?.status || row?.approval_status || 'active').trim();
}
function isLeaveCancellationStatus(row) {
  const st = leaveStatusText(row).toLowerCase();
  return row?.cancellation_requested === true || st === 'รออนุมัติยกเลิก' || st === 'cancel_requested' || st === 'pending_cancel' || st === 'pending_cancellation';
}
function isLeaveFinalInactive(row) {
  const stRaw = leaveStatusText(row);
  const st = stRaw.toLowerCase();
  if (isLeaveCancellationStatus(row)) return false;
  if (['cancelled','canceled','deleted','inactive','void','rejected'].includes(st)) return true;
  if (stRaw === 'ยกเลิกแล้ว' || stRaw === 'ลบทิ้ง' || stRaw === 'ไม่อนุมัติ') return true;
  return false;
}
function isLeaveEffective(row) {
  return !isLeaveFinalInactive(row);
}
function activeLeaveRecordOn(staffId, date) {
  const key = normalizeDateKey(date);
  return state.leaves.find(l => {
    if (String(l?.staff_id) !== String(staffId)) return false;
    if (!isLeaveEffective(l)) return false;
    return overlapsDate(l, key);
  }) || null;
}
function isActiveLeaveOn(staffId, date) {
  return !!activeLeaveRecordOn(staffId, date);
}
function isNoDutyLeaveType(type) {
  return String(type || '').trim() === 'ไม่รับเวร';
}
function leaveDisplayType(l) {
  const value = String(l?.type || l?.leave_type || l?.reason_type || 'ลาอื่นๆ').split(':::')[0].trim();
  return value === 'ลาพักร้อน' ? 'ลาพักผ่อน' : value;
}
function leaveCellClass(type) {
  const t = leaveDisplayType({ type });
  if (t === 'ลากิจ') return 'leave-personal';
  if (t === 'ลาป่วย') return 'leave-sick';
  if (t === 'ลาพักผ่อน' || t === 'ลาพักร้อน') return 'leave-vacation';
  if (t === 'ไม่รับเวร') return 'leave-no-duty';
  return 'leave-other';
}
function leaveCellBadge(l) {
  if (!l) return '';
  const t = leaveDisplayType(l);
  return `<span class="mini-status ${leaveCellClass(t)}">${escapeHtml(t)}</span>`;
}
function isActiveStaff(s) {
  if (!s) return false;
  if (Object.prototype.hasOwnProperty.call(s, 'active')) return s.active === true || String(s.active).toLowerCase() === 'true';
  return s.is_active === true || String(s.is_active).toLowerCase() === 'true';
}
function isRosterStatusEnabled(s) {
  if (!s) return false;
  const v = s.roster_enabled ?? s.duty_enabled ?? s.can_roster ?? s.is_roster_enabled ?? s['สถานะจัดเวร'];
  return v === true || String(v).toLowerCase() === 'true';
}
function isActiveRosterStaff(s) {
  return isActiveStaff(s) && isRosterStatusEnabled(s) && s?.staff_type !== 'แพทย์' && !s?.maternity_status;
}
function isLongTermLeaveStaff(s) {
  if (!s) return false;
  const target = s.targetShifts ?? s.target_shifts ?? s.target_shift_count;
  return s.is_long_term_leave === true || String(s.is_long_term_leave).toLowerCase() === 'true' || Number(target) === 0;
}
function activeRosterStaffIds() {
  return new Set((state.staff || []).filter(isActiveRosterStaff).map(s => String(s.id)));
}
function assignmentBelongsToActiveStaff(a) {
  return !a?.staff_id || activeRosterStaffIds().has(String(a.staff_id));
}
function isDailyPositionEnabled(s) { return s?.daily_position_enabled !== false && isActiveStaff(s) && s?.staff_type !== 'แพทย์' && !s?.maternity_status && s?.position_training_status !== 'งดจัดชั่วคราว' && s?.position_training_status !== 'น้องใหม่ / ยังไม่จัดอัตโนมัติ'; }
function isRosterEnabled(s) { return isActiveRosterStaff(s); }
function eligibilityRecord(staffId, positionCode) { return state.positionEligibility.find(x => x.staff_id === staffId && x.position_code === positionCode); }
function positionEligible(staff, positionCode) {
  if (!staff || !positionCode) return false;
  const rec = eligibilityRecord(staff.id, positionCode);
  return !!rec?.is_eligible;
}
function positionCandidateOk(staff, positionRow, date=todayStr()) {
  const eligibilityKey = positionRow.eligibility_code || positionRow.code || positionRow.position_code;
  return (window.cnmiV697?.eligibleOn ? window.cnmiV697.eligibleOn(staff,date) : isDailyPositionEnabled(staff))
    && !isActiveLeaveOn(staff.id, date)
    && positionRuleOk(staff, positionRow.main_rule)
    && positionEligible(staff, eligibilityKey);
}

function positionBaseCode(code='') {
  return String(code || '').replace(/\s+#\d+$/, '').trim();
}
function positionTemplateByCode(code, date=todayStr()) {
  const base = positionBaseCode(code);
  const list = hasOuting(date) ? [...OUTING_POSITIONS, ...DEFAULT_POSITIONS] : [...DEFAULT_POSITIONS, ...OUTING_POSITIONS];
  return list.find(p => p.code === base) || null;
}
function positionZoneForCode(code, fallback='') {
  return positionTemplateByCode(code)?.zone || fallback || 'รอตรวจสอบ';
}
function positionLabelForCell(code='') {
  return String(code || '').replace(/\s+#\d+$/, '').trim();
}
function rowForStaffPosition(staff, date, template, serialMap) {
  const baseCode = template.code;
  const k = `${date}|${baseCode}`;
  serialMap[k] = (serialMap[k] || 0) + 1;
  // หลัง V22 อนุญาตตำแหน่งเดียวกันมีหลายคนได้ แต่เก็บ code ซ้ำได้แล้วหลังรัน SQL patch
  return {
    work_date: date,
    position_code: baseCode,
    zone: template.zone,
    break_time: template.break_time,
    main_rule: template.main_rule,
    job_desc: template.job_desc,
    staff_id: staff?.id || null,
    updated_by: currentStaffId()
  };
}
function reviewRowForStaff(staff, date, reason='ต้องเลือกตำแหน่งจริง') {
  return {
    work_date: date,
    position_code: 'รอตรวจสอบ',
    zone: 'รอตรวจสอบ',
    break_time: '-',
    main_rule: reason,
    job_desc: 'ระบบยังจัดตำแหน่งให้ไม่ได้ กรุณาให้ Admin/อินชาร์จเลือกตำแหน่งจริง',
    staff_id: staff?.id || null,
    updated_by: currentStaffId()
  };
}
function dailyWorkingStaff(date) {
  return orderedStaff(state.staff.filter(s => (window.cnmiV697?.eligibleOn ? window.cnmiV697.eligibleOn(s,date) : isDailyPositionEnabled(s)) && !isActiveLeaveOn(s.id, date)));
}
function positionSortIndex(code, date=todayStr()) {
  const base = positionBaseCode(code);
  const all = [...OUTING_POSITIONS, ...DEFAULT_POSITIONS, {code:'รอตรวจสอบ'}];
  const i = all.findIndex(p => p.code === base);
  return i >= 0 ? i : 999;
}
function sortPositionRows(rows) {
  return [...rows].sort((a,b) => {
    const da = String(a.work_date||'').localeCompare(String(b.work_date||''));
    if (da) return da;
    const pi = positionSortIndex(a.position_code, a.work_date) - positionSortIndex(b.position_code, b.work_date);
    if (pi) return pi;
    return compareStaffOrder(state.staff.find(s=>s.id===a.staff_id), state.staff.find(s=>s.id===b.staff_id));
  });
}

function positionLoadWeight(positionOrCode) {
  const code = typeof positionOrCode === 'string' ? positionBaseCode(positionOrCode) : positionBaseCode(positionOrCode?.code || positionOrCode?.position_code);
  // ใช้เป็นคะแนนภาระโดยประมาณ ไม่ใช่เงิน/OT จริง เพื่อช่วยเกลี่ยตำแหน่งที่งานหนักหรือผูก QC ไม่ให้กระจุก
  const weights = {
    'BB-Report': 1.25,
    'DR-Processing': 1.25,
    'BB-Approve': 1.15,
    'BB-Manual+IH-500 (1)': 1.15,
    'BB-Manual+IH-500 (2)': 1.15,
    'DR-Main': 1.10,
    'DR-Main 1': 1.10,
    'DR-Main 2': 1.10,
    'DR-Preparation': 1.10,
    'DR-Finger 1': 1.00,
    'DR-Finger 2': 1.00,
    'DR-Registration': 0.95,
    'DR-Support': 0.90,
    'BB-Support': 0.90
  };
  return weights[code] || 1;
}
function recentMonthPositionPenalty(rows, staffId, date, position) {
  let penalty = 0;
  const code = positionBaseCode(position?.code || position?.position_code);
  const zone = position?.zone || positionZoneForCode(code);
  const d0 = parseDate(date);
  for (let i = 1; i <= 5; i++) {
    const d = new Date(d0);
    d.setDate(d0.getDate() - i);
    const ds = toDateInput(d);
    const prev = rows.find(r => r.staff_id === staffId && r.work_date === ds);
    if (!prev) continue;
    const prevCode = positionBaseCode(prev.position_code);
    const prevZone = prev.zone || positionZoneForCode(prevCode);
    if (prevCode === code) penalty += Math.max(0, 36 - (i * 6));
    if (prevZone === zone) penalty += Math.max(0, 12 - (i * 2));
  }
  return penalty;
}
function monthPositionCandidateScore(staff, position, counts, rows, date, options={}) {
  const c = counts[staff.id] || { total:0, byCode:{}, byZone:{}, load:0 };
  const code = positionBaseCode(position.code || position.position_code);
  const zone = position.zone || positionZoneForCode(code);
  const sameCode = c.byCode?.[code] || 0;
  const sameZone = c.byZone?.[zone] || 0;
  const total = c.total || 0;
  const load = c.load || 0;
  const recent = options.ignoreRecent ? 0 : recentMonthPositionPenalty(rows, staff.id, date, position);
  const zonePreferenceBonus = options.preferBloodBank && (zone === 'Blood Bank' || zone === 'Manual') ? -18 : 0;
  const outingBalance = zone === 'ออกหน่วย' ? ((c.byZone?.['ออกหน่วย'] || 0) * 65) : 0;
  // น้ำหนักหลัก: ตำแหน่งเดิม > โซนเดิม > จำนวนวันรวม > ภาระรวม > ความถี่ติดกัน
  return (sameCode * 120) + (sameZone * 34) + (total * 18) + (load * 16) + recent + outingBalance + zonePreferenceBonus + (staffOrderIndex(staff) * 0.01);
}
function supportsRequiredRole(staff, required) {
  if (!required) return true;
  if (required === 'MT_OR_TANG') return staff.staff_type === 'MT' || staff.nickname === 'แตง';
  return staff.staff_type === required;
}
function staffRecord(staffIdOrName) {
  if (!staffIdOrName) return null;
  if (typeof staffIdOrName === 'object') return staffIdOrName;
  const key = String(staffIdOrName).trim();
  return state.staff.find(x => String(x.id) === key || String(x.nickname || '').trim() === key || String(x.full_name || '').trim() === key) || null;
}
function normalizeDutyCodeForRate(dutyCode='') {
  const code = String(dutyCode || '').trim();
  if (['ช4A','ช4B','ช4-MT','ช4'].includes(code)) return 'ช4';
  return code;
}
function isTangStaff(staffIdOrName) {
  const s = staffRecord(staffIdOrName);
  const raw = s ? `${s.nickname || ''} ${s.full_name || ''}` : String(staffIdOrName || '');
  return raw.split(/\s+/).some(x => x.trim() === 'แตง') || String(s?.nickname || '').trim() === 'แตง';
}
function dutyStaffTypeForRate(staffId, dutyCode='') {
  const s = staffRecord(staffId);
  const code = normalizeDutyCodeForRate(dutyCode);
  // เงื่อนไขพิเศษ: แตงเป็นเคิกตามปกติ แต่ถ้าทำ ช3A/ช3B/ช4 ให้คิดเรท MT
  if (isTangStaff(staffId)) return ['ช3A','ช3B','ช4'].includes(code) ? 'MT' : 'เคิก';
  if (!s) return 'MT';
  return s.staff_type === 'เคิก' ? 'เคิก' : 'MT';
}
function getRate(staffIdOrName, dutyCode='', date=todayStr()) {
  const type = dutyStaffTypeForRate(staffIdOrName, dutyCode);
  const publicHoliday = isHolidayDate(date);
  if (type === 'เคิก') return publicHoliday ? 120 : 90;
  return publicHoliday ? 160 : 130;
}
function dutyRatePerHour(staffId, date, dutyCode='') {
  return getRate(staffId, dutyCode, date);
}
function dutyHoursForCode(date, dutyCode='') {
  if (['ช9-เคิก','ช9-MT'].includes(dutyCode)) return 8;
  if (['ช3A','ช3B'].includes(dutyCode)) return 8; // อีก 4 ชม. ต้องรอเทียบ LIS ก่อน ไม่คิดอัตโนมัติ
  if (['ช4A','ช4B'].includes(dutyCode)) return 0; // ช4 ต้องยืนยันเวลาจริงและเทียบ LIS ก่อนคิด OT
  if (['ชบด1','ชบด2','ชบด3'].includes(dutyCode)) return (isWeekend(date) || isHolidayDate(date)) ? 24 : 16;
  return (isWeekend(date) || isHolidayDate(date)) ? 24 : 16;
}
function dutyUnitsForCode(date, dutyCode='') {
  const h = dutyHoursForCode(date, dutyCode);
  if (['ช3A','ช3B'].includes(dutyCode)) return 1;
  if (['ช4A','ช4B'].includes(dutyCode)) return 0;
  return h / 8;
}
function dutyMetrics(a, staffIdOverride=null) {
  const date = a?.duty_date || a;
  const code = a?.duty_code || '';
  const staffId = staffIdOverride || a?.staff_id || null;
  const hours = dutyHoursForCode(date, code);
  const rate = staffId ? dutyRatePerHour(staffId, date, code) : 0;
  const pay = hours * rate;
  return { hours, rate, pay, units: dutyUnitsForCode(date, code), code, publicHoliday: isHolidayDate(date), weekend: isWeekend(date) };
}
function dutyHours(date, dutyCode='') { return dutyHoursForCode(date, dutyCode); }
function dutyAmount(staffId, date, dutyCode='') { return dutyHoursForCode(date, dutyCode) * dutyRatePerHour(staffId, date, dutyCode); }
function shiftPaymentHoursForCode(date, dutyCode='') {
  // ใช้เฉพาะหน้าคำนวณขายเวร: ช4 ให้คำนวณเป็น 8 ชม. เพื่อให้ระบบ Cross-Rate มีมูลค่า แต่ไม่ไปกระทบสมดุลเวรเดิม
  if (normalizeDutyCodeForRate(dutyCode) === 'ช4') return 8;
  return dutyHoursForCode(date, dutyCode);
}
function dutyRateByType(type, date) {
  const publicHoliday = isHolidayDate(date);
  if (type === 'เคิก') return publicHoliday ? 120 : 90;
  return publicHoliday ? 160 : 130;
}
function tradeRateAmount(assignment, staffId, rateMode='receiver') {
  if (!assignment) return 0;
  if (rateMode === 'mt') return shiftPaymentHoursForCode(assignment.duty_date, assignment.duty_code) * dutyRateByType('MT', assignment.duty_date);
  if (rateMode === 'kerk') return shiftPaymentHoursForCode(assignment.duty_date, assignment.duty_code) * dutyRateByType('เคิก', assignment.duty_date);
  const baseStaff = rateMode === 'owner' ? assignment.staff_id : staffId;
  return baseStaff ? dutyMetrics(assignment, baseStaff).pay : 0;
}
function calculateShiftPayment(assignment, sellerStaffId, receiverStaffId, tradeType='ขายเวร', rateMode='receiver') {
  if (!assignment) return { hours:0, adjustedHours:0, sellerRate:0, receiverRate:0, amount:0, sellerType:'-', receiverType:'-', isCrossRate:false, rule:'ไม่พบเวรต้นทาง' };
  tradeType = 'ขายเวร';
  const date = assignment.duty_date;
  const code = assignment.duty_code || '';
  const hours = shiftPaymentHoursForCode(date, code);
  if (rateMode === 'mt' || rateMode === 'kerk') {
    const forcedType = rateMode === 'mt' ? 'MT' : 'เคิก';
    const forcedRate = dutyRateByType(forcedType, date);
    return { hours, adjustedHours:hours, sellerRate:forcedRate, receiverRate:forcedRate, amount:hours * forcedRate, sellerType:forcedType, receiverType:forcedType, isCrossRate:false, rule:`บังคับ${niceRoleRateLabel(rateMode)}` };
  }
  const sellerType = dutyStaffTypeForRate(sellerStaffId, code);
  const receiverType = dutyStaffTypeForRate(receiverStaffId, code);
  const sellerRate = dutyRatePerHour(sellerStaffId, date, code);
  const receiverRate = dutyRatePerHour(receiverStaffId, date, code);
  let adjustedHours = hours;
  let rule = 'คิดตามชั่วโมงจริงของผู้รับเวร';
  if (sellerType === 'เคิก' && receiverType === 'MT' && receiverRate > 0) {
    adjustedHours = hours * (sellerRate / receiverRate);
    rule = 'เคิกขายเวรให้ MT: ปรับชั่วโมงตามส่วนต่างเรทเพื่อคุมงบเท่าเดิม';
  } else if (sellerType === 'MT' && receiverType === 'เคิก') {
    adjustedHours = hours;
    rule = 'MT ขายเวรให้เคิก: เคิกเบิกตามชั่วโมงจริง ไม่ปรับลด';
  }
  const amount = Math.round(adjustedHours * receiverRate);
  return { hours, adjustedHours, sellerRate, receiverRate, amount, sellerType, receiverType, isCrossRate:sellerType !== receiverType, rule };
}
function formatHoursValue(n) {
  const v = Number(n || 0);
  if (!Number.isFinite(v)) return '0';
  return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');
}
function tradePaymentDisplay(r, from, to=null) {
  const amount = Number(r.amount_from || 0);
  let html = `${amount.toLocaleString()} บ.`;
  if (r.rate_mode !== 'custom' && from?.id && r.requester_id && r.receiver_id) {
    const p = calculateShiftPayment(from, r.requester_id, r.receiver_id, 'ขายเวร', r.rate_mode || 'receiver');
    if (p.hours || p.adjustedHours) html += `<br><span class="muted">ชม.จริง ${formatHoursValue(p.hours)} / ชม.เบิก ${formatHoursValue(p.adjustedHours)} • ${p.sellerType}→${p.receiverType}</span>`;
  }
  if (to && Number(r.amount_diff || 0)) html += `<br><span class="muted">ส่วนต่าง ${Number(r.amount_diff || 0).toLocaleString()} บ.</span>`;
  return html;
}
function weekKeyOf(date) {
  const d = parseDate(date);
  const oneJan = new Date(d.getFullYear(),0,1);
  return `${d.getFullYear()}-W${Math.ceil((((d - oneJan) / 86400000) + oneJan.getDay()+1) / 7)}`;
}
function currentInchargeForMonth(key) { return state.incharges.find(x => x.month_key === key)?.staff_id || null; }
function canManagePositions(date=todayStr()) {
  const key = String(date).slice(0,7);
  return isAdmin() || currentInchargeForMonth(key) === currentStaffId();
}
function positionDayStatus(date) { return state.positionDayStatus.find(x => x.work_date === date); }
function positionDayPublished(date) { return positionDayStatus(date)?.status === 'published'; }
function isNoPositionDay(date) { return isWeekend(date) || isHolidayDate(date); }
function positionTemplateForDate(date) {
  if (isNoPositionDay(date)) return [];
  return hasOuting(date) ? OUTING_POSITIONS : DEFAULT_POSITIONS;
}
function hasOuting(date) { return state.activities.some(a => a.event_type === 'ออกหน่วย' && dateInRange(date, a.start_date, a.end_date)); }
function outingParticipants(date) {
  const act = state.activities.find(a => a.event_type === 'ออกหน่วย' && dateInRange(date, a.start_date, a.end_date));
  return act ? asArray(act.participant_ids) : [];
}
function positionRuleOk(staff, rule) {
  if (!staff) return false;
  const nick = staff.nickname || '';
  const type = staff.staff_type || '';
  const text = String(rule || '');
  if (text.includes('มัส')) return nick === 'มัส';
  if (text.includes('MT เท่านั้น')) return type === 'MT';
  // เช่น DR-Support ปกติ: แตง / แก๊ส / เฟื่อง / MT ต้องรับได้ทั้ง MT และเคิก 3 คนนี้
  if (text.includes('MT') && (text.includes('แตง') || text.includes('แก๊ส') || text.includes('เฟื่อง'))) {
    return type === 'MT' || ['แตง','แก๊ส','เฟื่อง'].includes(nick);
  }
  // เช่น DR-Registration ปกติ: แตง / แก๊ส / เฟื่อง
  if (!text.includes('MT') && (text.includes('แตง') || text.includes('แก๊ส') || text.includes('เฟื่อง'))) {
    const allowed = [];
    if (text.includes('แตง')) allowed.push('แตง');
    if (text.includes('แก๊ส')) allowed.push('แก๊ส');
    if (text.includes('เฟื่อง')) allowed.push('เฟื่อง');
    return allowed.includes(nick);
  }
  if (text.includes('เคิก')) return type === 'เคิก';
  if (text.includes('MT')) return type === 'MT';
  return true;
}
function staffOptionList(selected='', filterFn=null) {
  const rows = orderedStaff(state.staff.filter(s => s.is_active && (!filterFn || filterFn(s))));
  const selectedStaff = selected ? state.staff.find(s => s.id === selected) : null;
  if (selectedStaff && !rows.some(s => s.id === selectedStaff.id)) rows.unshift(selectedStaff);
  return rows.map(s => `<option value="${s.id}" ${selected===s.id?'selected':''}>${escapeHtml(s.nickname || s.full_name)} (${escapeHtml(s.staff_type || '-')})</option>`).join('');
}
function renderParticipantCheckboxes(selected=[]) {
  return `<div class="participant-grid">${orderedStaff(state.staff.filter(s=>s.is_active)).map(s => `<label class="check-pill"><input type="checkbox" name="participant_ids" value="${s.id}" ${selected.includes(s.id)?'checked':''}> <span>${escapeHtml(s.nickname || s.full_name)} <small>${escapeHtml(s.staff_type || '')}</small></span></label>`).join('')}</div>`;
}

function dashboardDutySortOrder(date) {
  // หน้า “ภาพรวมวันนี้”: เรียงให้คนหน้างานอ่านตามลำดับเวรจริง
  // วันธรรมดาแสดงกลุ่ม ชบด1/2/3 แล้วตามด้วย ช4/ช4
  // วันเสาร์-อาทิตย์/วันหยุด ถ้ามีเวรพิเศษ ให้เรียง ช3A, ช3B, ช9, ช9 ต่อท้าย
  if (!isWeekend(date) && !isHolidayDate(date)) {
    return ['ชบด1', 'ชบด2', 'ชบด3', 'ช4A', 'ช4B', 'ช3A', 'ช3B', 'ช9-เคิก', 'ช9-MT'];
  }
  return ['ชบด1', 'ชบด2', 'ชบด3', 'ช3A', 'ช3B', 'ช9-เคิก', 'ช9-MT', 'ช4A', 'ช4B'];
}
function sortDashboardDuties(rows, date) {
  const order = dashboardDutySortOrder(date);
  return [...rows].sort((a, b) => {
    const ai = order.indexOf(a.duty_code);
    const bi = order.indexOf(b.duty_code);
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });
}

function renderDashboard() {
  const d = todayStr();
  const thisYear = String(new Date().getFullYear());
  const thisMonth = monthKey(new Date());
  const leavesToday = state.leaves.filter(x => isLeaveEffective(x) && overlapsDate(x, d) && x.type !== 'ไม่รับเวร');
  const noDutyToday = state.leaves.filter(x => isLeaveEffective(x) && overlapsDate(x, d) && x.type === 'ไม่รับเวร');
  const actToday = state.activities.filter(x => dateInRange(d, x.start_date, x.end_date));
  const trainings = actToday.filter(x => x.event_type === 'อบรม');
  const meetings = actToday.filter(x => x.event_type === 'ประชุม');
  const outings = actToday.filter(x => x.event_type === 'ออกหน่วย');
  const todayDuties = sortDashboardDuties(state.rosterAssignments.filter(x => x.duty_date === d), d);
  const leaveThisYear = state.leaves.filter(x => String(x.start_date).startsWith(thisYear) && x.type !== 'ไม่รับเวร' && isLeaveEffective(x));
  const monthOt = state.otRequests.filter(x => x.work_date?.startsWith(thisMonth) && x.status === 'อนุมัติ');
  const otHours = monthOt.reduce((sum, r) => sum + calcOtHours(r), 0);
  const holidayDutyCount = state.rosterAssignments.filter(x => x.duty_date?.startsWith(thisMonth) && isWeekend(x.duty_date) && x.staff_id).length;

  return `
    <div class="grid grid-4">
      ${statCard('คนลาวันนี้', leavesToday.length)}
      ${statCard('คนอบรมวันนี้', trainings.length)}
      ${statCard('คนออกหน่วยวันนี้', outings.length)}
      ${statCard('คนไม่รับเวรวันนี้', noDutyToday.length)}
      ${statCard('กิจกรรมวันนี้', actToday.length)}
      ${statCard('ประชุมวันนี้', meetings.length)}
      ${statCard('เจ้าหน้าที่ทั้งหมด', state.staff.filter(x => x.is_active).length)}
      ${statCard('OT เดือนนี้', `${otHours.toFixed(1)} ชม.`)}
    </div>
    <div class="grid grid-2">
      <div class="card">
        <div class="section-title"><h3>เวรวันนี้</h3><span>${formatThaiDate(d)}</span></div>
        ${todayDuties.length ? `<div class="table-wrap"><table><thead><tr><th>เวร</th><th>ผู้รับผิดชอบ</th><th>ประเภท</th></tr></thead><tbody>
          ${todayDuties.map(r => `<tr><td>${escapeHtml(DUTY_LABEL[r.duty_code] || r.duty_code)}</td><td>${staffPill(r.staff_id)}</td><td>${badge(r.required_role || '-', 'black')}</td></tr>`).join('')}
        </tbody></table></div>` : empty('ยังไม่มีตารางเวรวันนี้')}
      </div>
      <div class="card">
        <div class="section-title"><h3>สถิติ</h3><button class="soft-btn" data-page="schedule">ดูตารางเวร</button></div>
        <div class="grid grid-2">
          ${statCard('คนลาปีนี้', leaveThisYear.length)}
          ${statCard('เวรวันหยุดเดือนนี้', holidayDutyCount)}
        </div>
      </div>
      <div class="card">
        <div class="section-title"><h3>ลา / ไม่รับเวรวันนี้</h3></div>
        ${[...leavesToday, ...noDutyToday].length ? listItems([...leavesToday, ...noDutyToday].map(x => `${staffNick(x.staff_id)} — ${x.type}`)) : empty('วันนี้ไม่มีรายการลา/ไม่รับเวร')}
      </div>
      <div class="card">
        <div class="section-title"><h3>กิจกรรมวันนี้</h3></div>
        ${actToday.length ? listItems(actToday.map(x => `${x.title} — ${x.event_type}`)) : empty('วันนี้ไม่มีกิจกรรม')}
      </div>
    </div>`;
}
function statCard(label, value) { return `<div class="card stat-card"><div class="num">${escapeHtml(value)}</div><div class="label">${escapeHtml(label)}</div></div>`; }
function listItems(items) { return `<div class="week-list">${items.map(x => `<div class="timeline-item"><span>${escapeHtml(x)}</span></div>`).join('')}</div>`; }
function empty(text) { return `<div class="empty-state">${escapeHtml(text)}</div>`; }

function renderCalendar() {
  const title = state.calendarDate.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
  return `
    <div class="card calendar-shell">
      <div class="toolbar">
        <button class="ghost-btn" data-cal-nav="prev">‹ ก่อนหน้า</button>
        <button class="ghost-btn" data-cal-nav="today">วันนี้</button>
        <button class="ghost-btn" data-cal-nav="next">ถัดไป ›</button>
        <b style="font-size:20px; margin-right:auto;">${escapeHtml(title)}</b>
        <button class="${state.calendarView==='day'?'primary-btn':'ghost-btn'}" data-cal-view="day">Day</button>
        <button class="${state.calendarView==='week'?'primary-btn':'ghost-btn'}" data-cal-view="week">Week</button>
        <button class="${state.calendarView==='month'?'primary-btn':'ghost-btn'}" data-cal-view="month">Month</button>
      </div>
      ${state.calendarView === 'month' ? renderCalendarMonth() : state.calendarView === 'week' ? renderCalendarWeek() : renderCalendarDay()}
      <div class="toolbar">
        ${badge('ลาพักผ่อน', 'green')} ${badge('ลากิจ', 'purple')} ${badge('ลาป่วย/ลาคลอด', 'yellow')} ${badge('อบรม', 'blue')} ${badge('ประชุม', 'orange')} ${badge('ออกหน่วย', 'red')} ${badge('เวร', 'black')}
      </div>
    </div>`;
}
function leaveReasonText(l) {
  return String(l?.note || l?.admin_record_reason || '').trim();
}
function calendarEventDetail(e) {
  if (e.type === 'activity' || ['training','meeting','outing','standard','code'].includes(e.type)) {
    const a = e.raw || {};
    const participants = asArray(a.participant_ids).map(id => staffNick(id)).filter(Boolean).join(', ');
    return `${a.note ? `<br><span class="muted">${escapeHtml(a.note)}</span>` : ''}${participants ? `<br><span class="muted">ผู้เข้าร่วม: ${escapeHtml(participants)}</span>` : ''}`;
  }
  const reason = e.reason || (e.raw && (e.raw.note || e.raw.admin_record_reason)) || '';
  return reason ? `<br><span class="muted">เหตุผล: ${escapeHtml(reason)}</span>` : '';
}
function calendarEventColor(e) {
  if (e.type === 'duty') return staffColor(e.raw?.staff_id);
  const map = {
    'leave-vacation':'#dff7ce', 'leave-personal':'#eadbff', 'leave-sick':'#fff3bd', 'leave-other':'#dff0ff', noduty:'#e8edf3',
    training:'#dff0ff', meeting:'#ffe7bd', outing:'#ffd3d8', standard:'#eadbff', code:'#fff3bd', holiday:'#fff3bd', activity:'#edf2f7'
  };
  return map[e.type] || '#edf2f7';
}
function renderCalendarModalRow(e) {
  const bg = calendarEventColor(e);
  const fg = textColorFor(bg);
  const isActivity = ['activity','training','meeting','outing','standard','code'].includes(e.type);
  const isDuty = e.type === 'duty';
  const label = isDuty ? (DUTY_LABEL[e.raw?.duty_code] || e.raw?.duty_code || '') : isActivity ? (e.raw?.event_type || eventText(e.type)) : eventText(e.type);
  const title = isDuty ? `${DUTY_LABEL[e.raw?.duty_code] || e.raw?.duty_code || ''}: ${staffNick(e.raw?.staff_id)}` : e.title;
  return `<div class="calendar-modal-row" style="--event-bg:${bg};--event-fg:${fg}"><div class="event-title"><b>${escapeHtml(title)}</b>${e.hrChecked ? '<span class="badge green hr-checked-badge">✓ ตรวจสอบ HR แล้ว</span>' : ''}</div>${calendarEventDetail(e)}<div><span class="badge event-color-badge" style="background:${bg};color:${fg}">${escapeHtml(label)}</span></div></div>`;
}
function collectCalendarEvents() {
  const events = [];
  state.leaves.filter(isLeaveEffective).forEach(l => {
    const days = daysBetween(l.start_date, l.end_date);
    const hrChecked = isLeaveHrChecked(l.id);
    days.forEach(date => {
      const displayType = leaveDisplayType(l);
      const lt = displayType === 'ลาพักผ่อน' ? 'leave-vacation' : displayType === 'ลากิจ' ? 'leave-personal' : (displayType === 'ลาป่วย' || displayType === 'ลาคลอด') ? 'leave-sick' : displayType === 'ไม่รับเวร' ? 'noduty' : 'leave-other';
      const reason = leaveReasonText(l);
      const reasonSuffix = reason ? ` — ${reason}` : '';
      events.push({ date, type: lt, title: `${displayType}: ${staffNick(l.staff_id)}${reasonSuffix}${hrChecked ? ' ✓ ตรวจ HR แล้ว' : ''}`, raw: l, hrChecked, reason });
    });
  });
  state.activities.forEach(a => {
    const days = daysBetween(a.start_date, a.end_date);
    days.forEach(date => events.push({ date, type: a.event_type === 'อบรม' ? 'training' : a.event_type === 'ประชุม' ? 'meeting' : a.event_type === 'ออกหน่วย' ? 'outing' : a.event_type === 'ตรวจมาตรฐาน' ? 'standard' : a.event_type === 'ซ้อม CODE' ? 'code' : 'activity', title: a.title, raw: a }));
  });
  state.holidays.forEach(h => events.push({ date: h.holiday_date, type: 'holiday', title: `วันหยุดราชการ: ${h.title}`, raw: h }));
  state.rosterAssignments.filter(x => x.staff_id).forEach(r => events.push({ date: r.duty_date, type: 'duty', title: `${DUTY_LABEL[r.duty_code] || r.duty_code}: ${staffNick(r.staff_id)}`, raw: r }));
  return events;
}
function renderCalendarMonth() {
  const events = collectCalendarEvents();
  const d = new Date(state.calendarDate.getFullYear(), state.calendarDate.getMonth(), 1);
  if (window.innerWidth <= 820) return renderCalendarMobileMonth(events, d);
  const first = new Date(d);
  first.setDate(1 - first.getDay());
  const cells = [];
  for (let i=0;i<42;i++) {
    const cur = new Date(first); cur.setDate(first.getDate()+i);
    const ds = toDateInput(cur);
    const evs = events.filter(e => e.date === ds).slice(0,4);
    cells.push(`<div class="calendar-cell ${cur.getMonth()!==state.calendarDate.getMonth()?'other-month':''} ${ds===todayStr()?'today':''}" data-day-detail="${ds}">
      <div class="day-num"><span>${cur.getDate()}</span><button class="tiny-btn" data-day-detail="${ds}">ดู</button></div>
      ${evs.map(e => `<button class="event-pill event-${e.type}" data-day-detail="${ds}">${escapeHtml(e.title)}</button>`).join('')}
      ${events.filter(e => e.date === ds).length > 4 ? `<span class="hint">+${events.filter(e => e.date === ds).length - 4} รายการ</span>` : ''}
    </div>`);
  }
  return `<div class="calendar-grid">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x => `<div class="calendar-dayname">${x}</div>`).join('')}${cells.join('')}</div>`;
}
function renderCalendarMobileMonth(events, monthDate) {
  const y = monthDate.getFullYear();
  const m = monthDate.getMonth() + 1;
  const last = new Date(y, m, 0).getDate();
  const all = !!state.mobileCalendarAll;
  const rows = [];
  const mainTypes = new Set(['duty','holiday','training','meeting','outing','standard','code','activity']);
  for (let day=1; day<=last; day++) {
    const ds = `${y}-${pad(m)}-${pad(day)}`;
    const evs = events.filter(e => e.date === ds);
    if (!all && !evs.length && ds !== todayStr()) continue;
    const main = evs.filter(e => mainTypes.has(e.type));
    const hidden = Math.max(0, evs.length - Math.min(main.length, 3));
    rows.push(`<div class="mobile-day-card compact-calendar-card ${ds===todayStr()?'today':''}" data-day-detail="${ds}">
      <div class="mobile-day-head"><b>${day}</b><span>${parseDate(ds).toLocaleDateString('th-TH', { weekday:'short' })}</span><button class="tiny-btn" data-day-detail="${ds}">ดู</button></div>
      ${main.length ? main.slice(0,3).map(e => `<button class="event-pill event-${e.type}" data-day-detail="${ds}">${escapeHtml(e.title)}</button>`).join('') : (evs.length ? '<span class="hint">มีรายการซ่อนอยู่</span>' : '<span class="hint">ไม่มีรายการ</span>')}
      ${hidden > 0 ? `<button class="mobile-more-count" data-day-detail="${ds}">+${hidden} รายการ</button>` : ''}
    </div>`);
  }
  return `<div class="mobile-calendar-tools"><button class="soft-btn" data-toggle-mobile-calendar>${all ? 'ซ่อนวันที่ไม่มีรายการ' : 'แสดงทุกวัน'}</button><span class="hint">แตะ Card เพื่อดูรายละเอียดทั้งหมด</span></div><div class="mobile-calendar-list compact-calendar-list">${rows.length ? rows.join('') : empty('เดือนนี้ยังไม่มีรายการ')}</div>`;
}
function renderCalendarWeek() {
  const start = new Date(state.calendarDate); start.setDate(start.getDate() - start.getDay());
  return `<div class="week-list">${Array.from({length:7},(_,i)=>{ const d=new Date(start); d.setDate(start.getDate()+i); return renderDayTimeline(toDateInput(d)); }).join('')}</div>`;
}
function renderCalendarDay() { return `<div class="day-list">${renderDayTimeline(toDateInput(state.calendarDate))}</div>`; }
function renderDayTimeline(date) {
  const evs = collectCalendarEvents().filter(e => e.date === date);
  return `<div class="card"><div class="section-title"><h3>${formatThaiDate(date)}</h3><button class="tiny-btn" data-day-detail="${date}">รายละเอียด</button></div>${evs.length ? evs.map(e => `<div class="timeline-item"><span>${escapeHtml(e.title)}${calendarEventDetail(e)}</span><span>${badge(eventText(e.type), eventBadge(e.type))}</span></div>`).join('') : empty('ไม่มีรายการ')}</div>`;
}
function eventText(type) { return ({'leave-vacation':'ลาพักผ่อน','leave-personal':'ลากิจ','leave-sick':'ลาป่วย/ลาคลอด','leave-other':'ลา', noduty:'ไม่รับเวร', training:'อบรม', meeting:'ประชุม', outing:'ออกหน่วย', standard:'ตรวจมาตรฐาน', code:'ซ้อม CODE', holiday:'วันหยุด', duty:'เวร'}[type] || type); }
function eventBadge(type) { return ({'leave-vacation':'green','leave-personal':'purple','leave-sick':'yellow','leave-other':'blue', noduty:'black', training:'blue', meeting:'orange', outing:'red', standard:'purple', code:'yellow', holiday:'yellow', duty:'black'}[type] || 'black'); }
function showDayDetail(date) {
  const evs = collectCalendarEvents().filter(e => e.date === date);
  showModal(`<h2>${formatThaiDate(date)}</h2><div class="calendar-modal-list">${evs.length ? evs.map(renderCalendarModalRow).join('') : empty('ไม่มีรายการในวันนี้')}</div>`);
}

function renderLeavePage() {
  const rows = state.leaves.filter(x => isAdmin() || x.staff_id === currentStaffId());
  const editing = state.editingLeaveId ? state.leaves.find(x => x.id === state.editingLeaveId) : null;
  const selectedStaff = editing?.staff_id || currentStaffId();
  const selectedPhone = editing?.contact_phone || staffPhone(selectedStaff);
  return `
    <div class="grid grid-2">
      <div class="card">
        <div class="section-title"><h3>${editing ? 'แก้ไขรายการ' : 'แจ้งลา / ไม่รับเวร'}</h3>${editing ? '<button class="ghost-btn" data-cancel-edit-leave>ยกเลิกแก้ไข</button>' : ''}</div>
        <form id="leaveForm" class="form-grid">
          ${isAdmin() ? `<label class="wide">บันทึกให้เจ้าหน้าที่ <select name="staff_id" id="leaveStaffSelect" required>${staffOptions(selectedStaff)}</select><span class="hint">Admin เพิ่ม/แก้ไข/ยกเลิกแทน staff ได้ รวมถึงลาย้อนหลัง กรณีเจ้าหน้าที่ไม่สะดวกบันทึกเอง</span></label>` : ''}
          
          <label>ประเภท
            <select name="type" required>${LEAVE_TYPES.map(t => `<option ${leaveDisplayType(editing)===t?'selected':''}>${t}</option>`).join('')}</select>
          </label>
          <label>วันที่เริ่ม <input name="start_date" type="date" value="${editing?.start_date || todayStr()}" required></label>
          <label>วันที่สิ้นสุด <input name="end_date" type="date" value="${editing?.end_date || todayStr()}" required></label>
          <label>ช่วงเวลา
            <select name="leave_period">
              ${['เต็มวัน','ครึ่งเช้า 08:00-12:30','ครึ่งบ่าย 11:30-16:00'].map(v => `<option value="${v}" ${(editing?.leave_period || 'เต็มวัน')===v?'selected':''}>${v}</option>`).join('')}
            </select>
          </label>
          <label>เบอร์ติดต่อระหว่างลา <input name="contact_phone" id="leaveContactPhone" value="${escapeHtml(selectedPhone || '')}" placeholder="ระบบเติมจากข้อมูลเจ้าหน้าที่ให้อัตโนมัติ"></label>
          <label>แนบไฟล์ (ถ้ามี) <input name="file" type="file"><span class="hint">ไม่บังคับแนบไฟล์ ถ้ามีเอกสารค่อยแนบได้</span></label>
          ${isAdmin() ? `<label class="wide">เหตุผลที่ Admin บันทึกแทน / ย้อนหลัง <textarea name="admin_record_reason" placeholder="เช่น น้องไม่สะดวกเข้าระบบ / บันทึกย้อนหลังตามใบลา / แจ้งทางโทรศัพท์">${escapeHtml(editing?.admin_record_reason || '')}</textarea></label>` : ''}
          <label class="wide">หมายเหตุ <textarea name="note" placeholder="ระบุรายละเอียดเพิ่มเติม">${escapeHtml(editing?.note || '')}</textarea></label>
          <div class="notice soft-notice wide">ถ้าวันที่ขอลามีการประกาศตารางตำแหน่งกลางวัน รายวันแล้ว ระบบยังบันทึกได้ แต่จะแจ้งเตือนให้ติดต่ออินชาร์จหรือหัวหน้า เพื่อให้ปรับตำแหน่งหน้างานทันที</div>
          <button class="primary-btn wide" type="submit">${editing ? 'บันทึกการแก้ไข' : 'บันทึกรายการ'}</button>
        </form>
      </div>
      <div class="card">
        <div class="section-title"><h3>รายการของ${isAdmin() ? 'ทุกคน' : 'ฉัน'}</h3></div>
        ${renderLeaveTable(rows)}
      </div>
    </div>`;
}
function renderLeaveTable(rows) {
  if (!rows.length) return empty('ยังไม่มีรายการ');
  const table = `<div class="table-wrap desktop-table leave-desktop-table"><table><thead><tr><th>ชื่อ</th><th>ประเภท</th><th>ช่วงวันที่</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td>${escapeHtml(staffNick(r.staff_id))}${r.recorded_by_admin ? '<br><span class="badge purple">Admin บันทึกแทน</span>' : ''}${leaveCancellationBadge(r)}</td><td>${badge(leaveDisplayType(r), leaveBadgeClass(r.type))}</td><td>${formatThaiDate(r.start_date)} - ${formatThaiDate(r.end_date)}<br><span class="badge blue">${escapeHtml(r.leave_period || 'เต็มวัน')}</span><br><span class="muted">${escapeHtml(r.note || '')}</span>${r.admin_record_reason ? `<br><span class="muted">เหตุผล Admin: ${escapeHtml(r.admin_record_reason)}</span>` : ''}</td><td>${leaveStatusBadge(r)}</td><td><div class="actions">${renderLeaveActions(r)}</div></td></tr>`).join('')}
  </tbody></table></div>`;
  const cards = `<div class="mobile-cards">${rows.map(r => `<div class="mobile-card"><div class="section-title"><h3>${escapeHtml(staffNick(r.staff_id))}</h3>${badge(leaveDisplayType(r), leaveBadgeClass(r.type))}</div><div><b>${formatThaiDate(r.start_date)} - ${formatThaiDate(r.end_date)}</b><br>${badge(r.leave_period || 'เต็มวัน','blue')} ${leaveStatusBadge(r)}</div>${r.recorded_by_admin ? '<span class="badge purple">Admin บันทึกแทน</span>' : ''}${leaveCancellationBadge(r)}<span class="muted">${escapeHtml(r.note || '')}</span><div class="actions">${renderLeaveActions(r)}</div></div>`).join('')}</div>`;
  return table + cards;
}
function isLeaveCancellationRequested(row) {
  return isLeaveCancellationStatus(row);
}
function leaveStatusBadge(row) {
  if (isLeaveCancellationRequested(row)) return badge('รออนุมัติยกเลิก', 'orange');
  return badge(row?.status || 'active', isLeaveFinalInactive(row) ? 'red' : 'green');
}
function leaveCancellationBadge(row) {
  return isLeaveCancellationRequested(row) ? '<br><span class="badge orange">พนักงานขอยกเลิก</span>' : '';
}
function renderLeaveActions(row) {
  if (isAdmin()) {
    const editBtn = canEditOwn(row) ? `<button class="tiny-btn" data-edit-leave="${row.id}">แก้ไข</button>` : '';
    if (isLeaveCancellationRequested(row)) {
      return `${editBtn}<button class="tiny-btn success" data-approve-cancel-leave="${row.id}">อนุมัติยกเลิก</button><button class="tiny-btn warn" data-reject-cancel-leave="${row.id}">ไม่อนุมัติยกเลิก</button><button class="tiny-btn danger" data-delete-leave="${row.id}" title="ลบทิ้งจริง ไม่ใช่วิธีอนุมัติยกเลิก">ลบ</button>`;
    }
    return `${editBtn}<button class="tiny-btn danger" data-delete-leave="${row.id}" title="ลบทิ้งจริง ไม่ใช่วิธีอนุมัติยกเลิก">ลบ</button>`;
  }
  if (row?.staff_id !== currentStaffId() || isLeaveFinalInactive(row)) return '<span class="muted">แก้ไม่ได้</span>';
  if (isLeaveCancellationRequested(row)) return '<span class="badge orange">ส่งคำขอยกเลิกแล้ว</span>';
  const editBtn = canEditOwn(row) ? `<button class="tiny-btn" data-edit-leave="${row.id}">แก้ไข</button>` : '';
  const label = row?.type === 'ไม่รับเวร' ? 'ส่งคำขอยกเลิกไม่รับเวร' : 'ส่งคำขอยกเลิกวันลา';
  return `${editBtn}<button class="tiny-btn warn" data-request-cancel-leave="${row.id}">${label}</button>`;
}
function canEditOwn(row) {
  if (isAdmin() && CFG.ADMIN_BYPASS_LEAVE_CLOSE_RULE !== false) return true;
  return row.staff_id === currentStaffId() && !isLeaveFinalInactive(row) && !isLeaveCancellationRequested(row) && !isBackdatedForStaff(row.start_date) && (row.type !== 'ไม่รับเวร' || !isNoDutyLockedForDate(row.start_date));
}
function isNoDutyLockedForDate(date) {
  if (isAdmin() && CFG.ADMIN_BYPASS_LEAVE_CLOSE_RULE !== false) return false;
  const d = parseDate(date);
  const now = new Date();
  const isCurrentMonth = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  if (!isCurrentMonth) return false;
  const closeDay = Number(CFG.CURRENT_MONTH_CLOSE_DAY || CFG.ROSTER_CLOSE_DAY || 5);
  const close = new Date(d.getFullYear(), d.getMonth(), closeDay, 23, 59, 59);
  return now > close;
}
function isRosterLockedForDate(date) { return isNoDutyLockedForDate(date); }
function isBackdatedForStaff(date) {
  const d = parseDate(date);
  const today = parseDate(todayStr());
  return d < today;
}


function renderMyProfilePage() {
  const p = state.profile || {};
  const myId = currentStaffId();
  const myReqs = (state.profileChangeRequests || []).filter(r => r.staff_id === myId || r.requested_by === myId).slice(0, 10);
  return `<div class="grid grid-2">
    <div class="card">
      <div class="section-title"><div><h3>ข้อมูลส่วนตัว</h3><p class="hint">ข้อมูลจริงใช้จากตารางผู้ใช้งาน ถ้าต้องการแก้ ให้ส่งคำขอให้ Admin อนุมัติ</p></div></div>
      <div class="profile-info-grid">
        <div><span class="muted">ชื่อเล่น</span><b>${escapeHtml(p.nickname || '-')}</b></div>
        <div><span class="muted">ชื่อ-สกุล</span><b>${escapeHtml(p.full_name || '-')}</b></div>
        <div><span class="muted">เบอร์โทร</span><b>${escapeHtml(p.phone || '-')}</b></div>
        <div><span class="muted">Email</span><b>${escapeHtml(p.email || '-')}</b></div>
        <div><span class="muted">ชื่อผู้ใช้</span><b>${escapeHtml(p.login_name || '-')}</b></div>
      </div>
      <form id="profileChangeForm" class="form-grid compact-form">
        <label>ต้องการแก้ไข <select name="field_name" required><option value="phone">เบอร์โทร</option><option value="login_name">ชื่อผู้ใช้</option><option value="nickname">ชื่อเล่น</option><option value="full_name">ชื่อ-สกุล</option></select></label>
        <label>ข้อมูลใหม่ <input name="new_value" required placeholder="กรอกข้อมูลใหม่"></label>
        <label class="wide">เหตุผล/หมายเหตุ <textarea name="note" placeholder="เช่น เปลี่ยนเบอร์โทร / สะกดชื่อผิด"></textarea></label>
        <button class="primary-btn wide" type="submit">ส่งคำขอให้ Admin อนุมัติ</button>
      </form>
    </div>
    <div class="card">
      <div class="section-title"><h3>คำขอล่าสุดของฉัน</h3></div>
      ${myReqs.length ? `<div class="mobile-cards always-cards">${myReqs.map(r => `<div class="mobile-card"><div class="mobile-day-head"><b>${profileFieldLabel(r.field_name)}</b>${badge(profileRequestStatusText(r.status), profileRequestBadge(r.status))}</div><div><b>ค่าเดิม:</b> ${escapeHtml(r.old_value || '-')}</div><div><b>ค่าใหม่:</b> ${escapeHtml(r.new_value || '-')}</div><div class="muted">${formatThaiDateTime(r.created_at)}</div>${r.review_note ? `<div><b>หมายเหตุ Admin:</b> ${escapeHtml(r.review_note)}</div>` : ''}</div>`).join('')}</div>` : empty('ยังไม่มีคำขอ')}
    </div>
  </div>`;
}
function profileFieldLabel(f) { return ({ phone:'เบอร์โทร', login_name:'ชื่อผู้ใช้', nickname:'ชื่อเล่น', full_name:'ชื่อ-สกุล' }[f] || f || '-'); }
function profileRequestStatusText(s) { return ({ pending:'รออนุมัติ', approved:'อนุมัติแล้ว', rejected:'ไม่อนุมัติ' }[s] || s || '-'); }
function profileRequestBadge(s) { return s === 'approved' ? 'green' : s === 'rejected' ? 'red' : 'orange'; }
function renderProfileRequestsPage() {
  if (!isAdmin()) return noPermission();
  const rows = state.profileChangeRequests || [];
  return `<div class="card">
    <div class="section-title"><div><h3>คำขอแก้ไขข้อมูลส่วนตัว</h3><p class="hint">Admin ตรวจคำขอจาก staff ก่อนเปลี่ยนข้อมูลจริงในระบบ</p></div></div>
    ${rows.length ? `<div class="mobile-cards always-cards">${rows.map(r => {
      const st = state.staff.find(s => s.id === r.staff_id) || {};
      return `<div class="mobile-card"><div class="mobile-day-head"><h3>${staffPill(st)}</h3>${badge(profileRequestStatusText(r.status), profileRequestBadge(r.status))}</div>
        <div><b>ขอแก้:</b> ${profileFieldLabel(r.field_name)}</div>
        <div><b>ค่าเดิม:</b> ${escapeHtml(r.old_value || '-')}</div>
        <div><b>ค่าใหม่:</b> ${escapeHtml(r.new_value || '-')}</div>
        <div><b>เหตุผล:</b> ${escapeHtml(r.note || '-')}</div>
        <div class="muted">ส่งเมื่อ ${formatThaiDateTime(r.created_at)}</div>
        ${r.status === 'pending' ? `<div class="actions"><button class="primary-btn" data-approve-profile-request="${r.id}">อนุมัติ</button><button class="ghost-btn danger" data-reject-profile-request="${r.id}">ไม่อนุมัติ</button></div>` : `<div><b>ผู้ตรวจ:</b> ${staffPill(r.reviewed_by)} <span class="muted">${formatThaiDateTime(r.reviewed_at)}</span></div>${r.review_note ? `<div><b>หมายเหตุ:</b> ${escapeHtml(r.review_note)}</div>` : ''}`}
      </div>`;
    }).join('')}</div>` : empty('ยังไม่มีคำขอ')}
  </div>`;
}

function renderActivitiesPage() {
  const rows = state.activities;
  const editing = state.editingActivityId ? state.activities.find(x => x.id === state.editingActivityId) : null;
  return `
    <div class="grid grid-2">
      <div class="card">
        <div class="section-title"><h3>${editing ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรมหน่วยงาน'}</h3>${editing ? '<button class="ghost-btn" data-cancel-edit-activity>ยกเลิกแก้ไข</button>' : ''}</div>
        <form id="activityForm" class="form-grid">
          <label class="wide">รายละเอียดกิจกรรม <input name="title" value="${escapeHtml(editing?.title || '')}" placeholder="เช่น ประชุมทีม / ออกหน่วยที่..." required></label>
          <label>ประเภท <select name="event_type" required>${ACTIVITY_TYPES.map(t => `<option ${editing?.event_type===t?'selected':''}>${t}</option>`).join('')}</select></label>
          <label>สถานที่ <input name="location" list="activityLocationList" value="${escapeHtml(editing?.location || '')}" placeholder="เลือกหรือพิมพ์เอง" required></label><datalist id="activityLocationList">${ACTIVITY_LOCATIONS.map(x => `<option value="${escapeHtml(x)}"></option>`).join('')}</datalist>
          <label>วันที่เริ่ม <input name="start_date" type="date" value="${editing?.start_date || todayStr()}" required></label>
          <label>วันที่สิ้นสุด <input name="end_date" type="date" value="${editing?.end_date || todayStr()}" required></label>
          <label>เวลาเริ่ม <input name="start_time" type="time" value="${editing?.start_time || ''}" required></label>
          <label>เวลาสิ้นสุด <input name="end_time" type="time" value="${editing?.end_time || ''}" required></label>
          <label>ผู้รับผิดชอบ <select name="owner_id" required><option value="">เลือกผู้รับผิดชอบ</option>${staffOptions(editing?.owner_id || currentStaffId())}</select></label>
          <label>เอกสารแนบ <input name="file" type="file"></label>
          <div class="wide"><div class="field-label">ผู้เข้าร่วม</div>${renderParticipantCheckboxes(asArray(editing?.participant_ids))}</div>
          <label class="wide">หมายเหตุเพิ่มเติม <textarea name="note" placeholder="ถ้ามี เช่น จำนวนคน / รายละเอียดเสริม">${escapeHtml(editing?.note || '')}</textarea></label>
          <button class="primary-btn wide" type="submit">${editing ? 'บันทึกการแก้ไข' : 'บันทึกกิจกรรม'}</button>
        </form>
      </div>
      <div class="card">
        <div class="section-title"><h3>กิจกรรมทั้งหมด</h3></div>
        ${renderActivityTable(rows)}
      </div>
    </div>`;
}
function renderActivityTable(rows) {
  if (!rows.length) return empty('ยังไม่มีกิจกรรม');
  const table = `<div class="table-wrap desktop-table"><table><thead><tr><th>รายละเอียดกิจกรรม</th><th>วันเวลา</th><th>สถานที่</th><th>ผู้รับผิดชอบ</th><th>จัดการ</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td><b>${escapeHtml(r.title)}</b><br>${badge(r.event_type, activityClass(r.event_type))}</td><td>${formatThaiDate(r.start_date)} - ${formatThaiDate(r.end_date)}<br><span class="muted">${escapeHtml([r.start_time, r.end_time].filter(Boolean).join(' - '))}</span></td><td>${escapeHtml(r.location || '-')}</td><td>${escapeHtml(staffNick(r.owner_id))}</td><td><div class="actions">
      ${(isAdmin() || r.created_by === currentStaffId() || r.owner_id === currentStaffId()) ? `<button class="tiny-btn" data-edit-activity="${r.id}">แก้ไข</button><button class="tiny-btn danger" data-delete-activity="${r.id}">ลบ</button>` : '<span class="muted">ดูอย่างเดียว</span>'}
    </div></td></tr>`).join('')}
  </tbody></table></div>`;
  const cards = `<div class="mobile-cards">${rows.map(r => `<div class="mobile-card"><div class="section-title"><h3>${escapeHtml(r.title)}</h3>${badge(r.event_type, activityClass(r.event_type))}</div><div>${formatThaiDate(r.start_date)} - ${formatThaiDate(r.end_date)}<br><span class="muted">${escapeHtml([r.start_time, r.end_time].filter(Boolean).join(' - '))}</span></div><div><b>สถานที่:</b> ${escapeHtml(r.location || '-')}</div><div><b>ผู้รับผิดชอบ:</b> ${escapeHtml(staffNick(r.owner_id))}</div><div class="actions">${(isAdmin() || r.created_by === currentStaffId() || r.owner_id === currentStaffId()) ? `<button class="tiny-btn" data-edit-activity="${r.id}">แก้ไข</button><button class="tiny-btn danger" data-delete-activity="${r.id}">ลบ</button>` : '<span class="muted">ดูอย่างเดียว</span>'}</div></div>`).join('')}</div>`;
  return table + cards;
}

function isLeaveHrChecked(leaveId) {
  return state.hrChecks.some(h => h.leave_request_id === leaveId && h.status === 'ตรวจสอบแล้ว');
}
function hrCheckBadgeForLeave(leaveId) {
  return isLeaveHrChecked(leaveId) ? '<span class="badge green">✓ ตรวจสอบ HR แล้ว</span>' : '';
}

function renderHrPage() {
  if (!isAdmin()) return noPermission();
  const staffFilter = state.hrFilterStaff || '';
  const monthFilter = state.hrFilterMonth || state.monthKey;
  const leaveRows = state.leaves
    .filter(x => x.type !== 'ไม่รับเวร' && isLeaveEffective(x) && !isLeaveHrChecked(x.id))
    .filter(x => !staffFilter || x.staff_id === staffFilter)
    .filter(x => !monthFilter || String(x.start_date || '').startsWith(monthFilter) || String(x.end_date || '').startsWith(monthFilter));
  return `<div class="card">
    <div class="section-title"><h3>ตรวจสอบ HR</h3><span class="muted">รายการลาที่ยังไม่ได้ติ๊กว่าแจ้ง HR แล้ว</span></div>
    <div class="toolbar compact-filter">
      <label>คน <select id="hrFilterStaff"><option value="">ทุกคน</option>${orderedStaff(state.staff).map(s => `<option value="${s.id}" ${staffFilter===s.id?'selected':''}>${escapeHtml(s.nickname || s.full_name)}</option>`).join('')}</select></label>
      <label>เดือน <input type="month" id="hrFilterMonth" value="${monthFilter || ''}"></label>
    </div>
    ${leaveRows.length ? `<div class="table-wrap"><table><thead><tr><th>ผู้ลา</th><th>ประเภท/วันที่</th><th>สถานะ HR</th><th>บันทึกตรวจสอบ</th></tr></thead><tbody>
      ${leaveRows.map(l => { const h = state.hrChecks.find(x => x.leave_request_id === l.id) || {}; return `<tr>
        <td>${escapeHtml(staffName(l.staff_id))}</td>
        <td>${badge(leaveDisplayType(l), leaveBadgeClass(l.type))}<br>${formatThaiDate(l.start_date)} - ${formatThaiDate(l.end_date)}<br><span class="muted">เหตุผล: ${escapeHtml(leaveReasonText(l) || '-')}</span></td>
        <td>${badge(h.status || 'รอตรวจสอบ', h.status === 'ตรวจสอบแล้ว' ? 'green' : 'orange')}<br><span class="muted">ผู้ตรวจ: ${h.checked_by ? staffNick(h.checked_by) : '-'}</span></td>
        <td><form class="hr-form form-grid" data-leave-id="${l.id}">
          <label>สถานะ <select name="status">${HR_STATUSES.map(st => `<option ${st===(h.status||'รอตรวจสอบ')?'selected':''}>${st}</option>`).join('')}</select></label>
          <label>วันที่แจ้งใน HR <input type="date" name="hr_reported_date" value="${h.hr_reported_date || ''}"></label>
          <label class="wide">หมายเหตุ <input name="note" value="${escapeHtml(h.note || '')}"></label>
          <button class="primary-btn wide" type="submit">บันทึก</button>
        </form></td>
      </tr>`; }).join('')}
    </tbody></table></div>` : empty('ไม่มีรายการค้างตรวจตามตัวกรองนี้')}
  </div>`;
}

function renderHrSummaryPage() {
  if (!isAdmin()) return noPermission();
  const staffFilter = state.hrSummaryFilterStaff || '';
  const monthFilter = state.hrSummaryFilterMonth || state.monthKey;
  const checkedRows = state.hrChecks
    .filter(h => h.status === 'ตรวจสอบแล้ว')
    .map(h => ({ h, l: state.leaves.find(x => x.id === h.leave_request_id) }))
    .filter(x => x.l)
    .filter(x => !staffFilter || x.l.staff_id === staffFilter)
    .filter(x => !monthFilter || String(x.l.start_date || '').startsWith(monthFilter) || String(x.l.end_date || '').startsWith(monthFilter) || String(x.h.hr_reported_date || '').startsWith(monthFilter));
  return `<div class="card">
    <div class="section-title"><h3>สรุปตรวจสอบ HR แล้ว</h3><span class="muted">ค้นย้อนหลังได้ตามคนหรือเดือน</span></div>
    <div class="toolbar compact-filter">
      <label>คน <select id="hrSummaryFilterStaff"><option value="">ทุกคน</option>${orderedStaff(state.staff).map(s => `<option value="${s.id}" ${staffFilter===s.id?'selected':''}>${escapeHtml(s.nickname || s.full_name)}</option>`).join('')}</select></label>
      <label>เดือน <input type="month" id="hrSummaryFilterMonth" value="${monthFilter || ''}"></label>
    </div>
    ${checkedRows.length ? `<div class="table-wrap desktop-table"><table><thead><tr><th>ผู้ลา</th><th>ประเภท/ช่วงวันที่</th><th>วันที่แจ้งใน HR</th><th>ผู้ตรวจ/เวลาตรวจ</th><th>หมายเหตุ</th><th>ย้อนกลับ</th></tr></thead><tbody>
      ${checkedRows.map(({h,l}) => `<tr><td>${escapeHtml(staffName(l.staff_id))}</td><td>${badge(leaveDisplayType(l), leaveBadgeClass(l.type))}<br>${formatThaiDate(l.start_date)} - ${formatThaiDate(l.end_date)}<br><span class="muted">${escapeHtml(leaveReasonText(l) || '')}</span></td><td>${h.hr_reported_date ? formatThaiDate(h.hr_reported_date) : '-'}</td><td>${staffPill(h.checked_by)}<br><span class="muted">${formatThaiDateTime(h.checked_at)}</span></td><td>${escapeHtml(h.note || '-')}</td><td><button class="tiny-btn danger" data-hr-revert="${h.id}">ย้อนกลับ</button></td></tr>`).join('')}
    </tbody></table></div>
    <div class="mobile-cards">${checkedRows.map(({h,l}) => `<div class="mobile-card"><div class="section-title"><h3>${escapeHtml(staffNick(l.staff_id))}</h3>${badge(leaveDisplayType(l), leaveBadgeClass(l.type))}</div><div>${formatThaiDate(l.start_date)} - ${formatThaiDate(l.end_date)}</div><div><b>เหตุผล:</b> ${escapeHtml(leaveReasonText(l) || '-')}</div><div><b>แจ้งใน HR:</b> ${h.hr_reported_date ? formatThaiDate(h.hr_reported_date) : '-'}</div><div><b>ผู้ตรวจ:</b> ${staffPill(h.checked_by)}<br><span class="muted">${formatThaiDateTime(h.checked_at)}</span></div><div><b>หมายเหตุ:</b> ${escapeHtml(h.note || '-')}</div><div class="actions"><button class="tiny-btn danger" data-hr-revert="${h.id}">ย้อนกลับไปตรวจสอบใหม่</button></div></div>`).join('')}</div>` : empty('ยังไม่มีรายการที่ตรวจสอบ HR แล้วตามตัวกรองนี้')}
  </div>`;
}

function renderSchedulerPage() {
  if (!isAdmin()) return noPermission();
  const { y, m } = getMonthRange(state.monthKey);
  const month = state.rosterMonths.find(x => x.year === y && x.month === m);
  const assignments = getAssignmentsForMonth(state.monthKey).filter(assignmentBelongsToActiveStaff);
  const monthHolidays = state.holidays.filter(h => h.holiday_date?.startsWith(state.monthKey));
  return `<div class="grid">
    <div class="card">
      <div class="toolbar">
        <label>เดือน <input type="month" id="rosterMonthInput" value="${state.monthKey}"></label>
        <button class="ghost-btn" data-generate-roster>สร้างตารางเปล่า</button>
        <button class="soft-btn" data-auto-assign>สร้างร่าง Auto Assign</button>
        <button class="primary-btn" data-save-roster>บันทึก</button>
        <button class="ghost-btn danger" data-clear-roster-month>ล้างข้อมูลเดือนนี้</button>
        <button class="ghost-btn" data-restore-roster-month>ย้อนกลับข้อมูลล่าสุด</button>
        <span>${badge(month?.status || 'ยังไม่สร้าง', month?.status==='published'?'green':month?.status==='locked'?'red':'black')}</span>
      </div>
      <form id="holidayForm" class="form-grid compact-form">
        <label>เพิ่มวันหยุดราชการ <input name="holiday_date" type="date" value="${state.monthKey}-01" required></label>
        <label>ชื่อวันหยุด <input name="title" placeholder="เช่น วันเฉลิมฯ" required></label>
        <button class="soft-btn" type="submit">บันทึกวันหยุด</button>
      </form>
      <div class="hint">Auto Assign จะช่วยเกลี่ยเวรตามกติกาและไม่แตะช่องที่ล็อกไว้</div>
      ${monthHolidays.length ? `<div class="chip-line">${monthHolidays.map(h => `<span class="badge yellow">${formatThaiDate(h.holiday_date)} ${escapeHtml(String(h.title || h.name || h.holiday_name || 'วันหยุดราชการ').split(':::')[0].trim())}</span>`).join('')}</div>` : ''}
    </div>
    <div class="roster-board">
      <div class="card">
        <h3>รายชื่อเจ้าหน้าที่</h3>
        <p class="hint">ลากชื่อไปวางในช่องเวรได้เลย / คนที่ปิดจัดเวรจะไม่ถูก Auto Assign</p>
        <div class="staff-pool">
          ${orderedStaff(state.staff.filter(s => isRosterEnabled(s))).map(s => `<div class="staff-chip" style="--staff-bg:${staffColor(s)};--staff-fg:${textColorFor(staffColor(s))}" draggable="true" data-drag-staff="${s.id}" data-staff-stat="${s.id}" title="กดเพื่อดูสถิติเวร"><span>${escapeHtml(s.nickname || s.full_name)}</span><span>${badge(s.staff_type || '-', s.staff_type==='MT'?'blue':'orange')}</span></div>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="section-title"><h3>ตารางร่าง ${state.monthKey}</h3><button class="tiny-btn" data-show-fairness>ดูสมดุลเวร</button></div>
        ${renderRosterGrid(assignments)}
      </div>
    </div>
  </div>`;
}
function getAssignmentsForMonth(key) {
  if (state.rosterDraft?.monthKey === key) return state.rosterDraft.assignments;
  const { start, end } = getMonthRange(key);
  return state.rosterAssignments.filter(x => x.duty_date >= start && x.duty_date <= end && allowedDutyCodesForDate(x.duty_date).includes(x.duty_code));
}
function generateEmptyAssignments(key) {
  const { y, m } = getMonthRange(key);
  const last = new Date(y, m, 0).getDate();
  const rows = [];
  for (let day=1; day<=last; day++) {
    const date = `${y}-${pad(m)}-${pad(day)}`;
    const rule = dutyRuleForDate(date);
    rule.forEach(slot => rows.push({ _temp_id: uid(), duty_date: date, duty_code: slot.code, required_role: slot.role, staff_id: null, is_locked: false }));
  }
  return rows;
}
function dutyRuleForDate(date) {
  const dow = parseDate(date).getDay();
  if (isHolidayDate(date)) {
    return [
      { code: 'ชบด1', role: 'MT' },
      { code: 'ชบด2', role: 'MT' },
      { code: 'ชบด3', role: dow === 0 ? 'MT' : 'เคิก' }
    ];
  }
  if (dow === 0) return DUTY_SLOT_RULES.sunday;
  if (dow === 6) return DUTY_SLOT_RULES.saturday;
  return DUTY_SLOT_RULES.weekday;
}
function allowedDutyCodesForDate(date) { return dutyRuleForDate(date).map(x => x.code); }
function renderRosterGrid(assignments) {
  if (!assignments.length) return empty('กด “สร้างร่าง Auto Assign” เพื่อเริ่มจัดเวร');
  const { y, m } = getMonthRange(state.monthKey);
  const last = new Date(y, m, 0).getDate();
  const desktopTable = `<div class="table-wrap roster-table-wrap"><table class="roster-table"><thead><tr><th>วันที่</th>${DUTY_COLUMNS.map(c => `<th>${escapeHtml(DUTY_LABEL[c] || c)}</th>`).join('')}</tr></thead><tbody>
    ${Array.from({length:last}, (_,i)=>i+1).map(day => {
      const date = `${y}-${pad(m)}-${pad(day)}`;
      const dow = parseDate(date).toLocaleDateString('th-TH', { weekday:'short' });
      return `<tr><td><b>${day}</b><br><span class="muted">${dow}</span>${isHolidayDate(date) ? `<br><span class="badge yellow">${escapeHtml(holidayName(date))}</span>` : ''}</td>${DUTY_COLUMNS.map(code => {
        if (!allowedDutyCodesForDate(date).includes(code)) return '<td class="muted">-</td>';
        const slot = assignments.find(a => a.duty_date === date && a.duty_code === code);
        if (!slot) return '<td class="muted">-</td>';
        const id = slot.id || slot._temp_id;
        return `<td><div class="roster-slot ${slot.is_locked?'locked':''}" data-drop-slot="${id}">
          <div class="assigned-name">${slot.staff_id ? staffPill(slot.staff_id) : 'ยังไม่จัด'}</div>
          <div class="slot-meta">${escapeHtml(slot.required_role)} ${slot.is_locked?'• locked':''}</div>
          <select class="mobile-roster-select" data-roster-slot-select="${id}" ${slot.is_locked?'disabled':''}><option value="">ยังไม่จัด</option>${staffOptionList(slot.staff_id, st => canStaffWorkSlot(st.id, slot))}</select>
          <div class="actions"><button class="tiny-btn" data-clear-slot="${id}">ล้าง</button><button class="tiny-btn" data-toggle-lock-slot="${id}">${slot.is_locked?'ปลดล็อก':'ล็อก'}</button></div>
        </div></td>`;
      }).join('')}</tr>`;
    }).join('')}
  </tbody></table></div>`;
  return desktopTable + renderRosterMobileGrid(assignments, y, m, last);
}
function renderRosterMobileGrid(assignments, y, m, last) {
  return `<div class="mobile-roster-cards">${Array.from({length:last}, (_,i)=>i+1).map(day => {
    const date = `${y}-${pad(m)}-${pad(day)}`;
    const dow = parseDate(date).toLocaleDateString('th-TH', { weekday:'short' });
    const slots = DUTY_COLUMNS.filter(code => allowedDutyCodesForDate(date).includes(code)).map(code => assignments.find(a => a.duty_date === date && a.duty_code === code)).filter(Boolean);
    return `<div class="mobile-card roster-day-card"><div class="mobile-day-head"><b>${day}</b><span>${dow}</span>${isHolidayDate(date) ? `<span class="badge yellow">${escapeHtml(holidayName(date))}</span>` : ''}</div>${slots.map(slot => {
      const id = slot.id || slot._temp_id;
      return `<div class="mobile-roster-slot"><div><b>${escapeHtml(DUTY_LABEL[slot.duty_code] || slot.duty_code)}</b><br><span class="muted">${escapeHtml(slot.required_role)} ${slot.is_locked?'• locked':''}</span></div><select data-roster-slot-select="${id}" ${slot.is_locked?'disabled':''}><option value="">ยังไม่จัด</option>${staffOptionList(slot.staff_id, st => canStaffWorkSlot(st.id, slot))}</select><div class="actions"><button class="tiny-btn" data-clear-slot="${id}">ล้าง</button><button class="tiny-btn" data-toggle-lock-slot="${id}">${slot.is_locked?'ปลดล็อก':'ล็อก'}</button></div></div>`;
    }).join('')}</div>`;
  }).join('')}</div>`;
}
function showFairness() {
  const assignments = getAssignmentsForMonth(state.monthKey).filter(x => x.staff_id);
  const stats = calcFairness(assignments);
  const hours = Object.values(stats).map(x => x.hours || 0);
  const pays = Object.values(stats).map(x => x.pay || 0);
  const diff = hours.length ? Math.max(...hours) - Math.min(...hours) : 0;
  const payDiff = pays.length ? Math.max(...pays) - Math.min(...pays) : 0;
  showModal(`<h2>ตรวจสมดุลการกระจายเวร ${state.monthKey}</h2><p class="hint">คิดตามเวรตั้งต้น: ชบด วันธรรมดา 16 ชม., ชบด เสาร์/อาทิตย์/นักขัต 24 ชม., ช9 8 ชม., ช3A/ช3B คิดตั้งต้น 8 ชม. ส่วนช4 และชั่วโมงปั่นเลือดเพิ่มให้ยืนยันเวลาแล้วเทียบ LIS ก่อน</p><p class="hint">ส่วนต่างชั่วโมง ${diff.toFixed(1)} ชม. • ส่วนต่างเงินโดยประมาณ ${payDiff.toLocaleString()} บาท</p><div class="table-wrap"><table><thead><tr><th>ชื่อ</th><th>ชม.รวม</th><th>เงินประมาณ</th><th>หน่วยเวร</th><th>ชบด</th><th>ช9</th><th>ช3A/B</th><th>ช4</th><th>จันทร์</th><th>ศุกร์</th><th>วันหยุด/นักขัต</th></tr></thead><tbody>
    ${orderedStaff(state.staff.filter(s=>isRosterEnabled(s))).map(s => { const r = stats[s.id] || {}; return `<tr><td>${staffPill(s)}</td><td>${(r.hours||0).toFixed(1)}</td><td>${(r.pay||0).toLocaleString()}</td><td>${(r.units||0).toFixed(1)}</td><td>${r.chbd||0}</td><td>${r.ch9||0}</td><td>${r.ch3||0}</td><td>${r.ch4||0}</td><td>${r.mon||0}</td><td>${r.fri||0}</td><td>${r.weekend||0}</td></tr>`; }).join('')}
  </tbody></table></div>`);
}
function calcFairness(assignments) {
  const stats = {};
  assignments.forEach(a => {
    if (!a.staff_id) return;
    if (!stats[a.staff_id]) stats[a.staff_id] = { total:0, units:0, mon:0, fri:0, weekend:0, weekday:0, hours:0, pay:0, chbd:0, ch9:0, ch3:0, ch4:0, weekCounts:{} };
    const dow = parseDate(a.duty_date).getDay();
    const m = dutyMetrics(a);
    stats[a.staff_id].total++;
    stats[a.staff_id].hours += m.hours;
    stats[a.staff_id].units += m.units;
    stats[a.staff_id].pay += m.pay;
    if (String(a.duty_code || '').startsWith('ชบด')) stats[a.staff_id].chbd++;
    if (String(a.duty_code || '').startsWith('ช9')) stats[a.staff_id].ch9++;
    if (['ช3A','ช3B'].includes(a.duty_code)) stats[a.staff_id].ch3++;
    if (['ช4A','ช4B'].includes(a.duty_code)) stats[a.staff_id].ch4++;
    const wk = weekKeyOf(a.duty_date);
    stats[a.staff_id].weekCounts[wk] = (stats[a.staff_id].weekCounts[wk] || 0) + 1;
    if (dow === 1) stats[a.staff_id].mon++;
    if (dow === 5) stats[a.staff_id].fri++;
    if (dow === 0 || dow === 6 || isHolidayDate(a.duty_date)) stats[a.staff_id].weekend++;
    else stats[a.staff_id].weekday++;
  });
  return stats;
}

function renderTradeRequestsPage() {
  const assignments = getAssignmentsForMonth(state.monthKey);
  const staffFilter = state.tradeFilterStaff || '';
  const related = state.tradeRequests;
  const pendingMine = related.filter(r => r.status === 'pending' && r.receiver_id === currentStaffId()).length;
  const waitingAdmin = related.filter(r => r.status === 'confirmed').length;
  return `<div class="card"><div class="toolbar compact-filter"><label>เดือน <input type="month" id="scheduleMonthInput" value="${state.monthKey}"></label><label>คน <select id="tradeFilterStaff"><option value="">ทุกคน</option>${orderedStaff(state.staff).map(s => `<option value="${s.id}" ${staffFilter===s.id?'selected':''}>${escapeHtml(s.nickname || s.full_name)}</option>`).join('')}</select></label>${badge(`รอฉันยืนยัน ${pendingMine}`, pendingMine ? 'orange' : 'black')}${badge(`รอ Admin ${waitingAdmin}`, waitingAdmin ? 'blue' : 'black')}</div><div class="notice soft-notice">ทุกคนเห็นคำขอของทุกคนได้ ใช้ตัวกรองเพื่อดูเฉพาะคนหรือเดือนที่ต้องการ</div>${renderDutyTradePanel(assignments)}</div>`;
}

function scheduleMonthDates(key=state.monthKey) {
  const { y, m } = getMonthRange(key);
  const last = new Date(y, m, 0).getDate();
  return Array.from({ length: last }, (_, i) => `${y}-${pad(m)}-${pad(i + 1)}`);
}
function scheduleStaffList() {
  // ตารางเวรอ่านค่าพนักงานแบบตรงที่สุด: active/is_active === true เท่านั้น แล้วเรียงตามลำดับหน้างานเดิม
  return orderedStaff(state.staff.filter(isRosterEnabled));
}
function scheduleAssignmentsForMonth(key=state.monthKey) {
  return getAssignmentsForMonth(key).filter(a => normalizeDateKey(a?.duty_date).startsWith(key) && assignmentBelongsToActiveStaff(a));
}
function dutySortIndex(code) {
  const idx = DUTY_COLUMNS.indexOf(code);
  return idx >= 0 ? idx : 999;
}
function dutyDisplayLabel(code) {
  return DUTY_LABEL[code] || code || '-';
}
function scheduleShiftButton(slot) {
  if (!slot?.staff_id) return '';
  return `<div class="schedule-person-cell">${staffPill(slot.staff_id, { button:true, attrs:`data-staff-stat="${slot.staff_id}" type="button"` })}${renderTradeButton(slot)}</div>`;
}
function renderMonthlySchedulePage() {
  const key = state.monthKey;
  const staffList = scheduleStaffList();
  const assignments = scheduleAssignmentsForMonth(key);
  const active = ['day','person','balance','table'].includes(state.scheduleMobileView) ? state.scheduleMobileView : 'day';
  state.scheduleMobileView = active;
  const content = staffList.length
    ? (active === 'day' ? renderCalendarCardView(staffList, assignments, key)
      : active === 'person' ? renderPersonView(staffList, assignments, key)
      : active === 'balance' ? renderBalanceDashboard(staffList, assignments, key)
      : renderGridView(staffList, assignments, key))
    : empty('ไม่มีรายชื่อเจ้าหน้าที่ที่เปิดใช้งาน');
  return `<div class="card schedule-page-card clean-schedule-page">
    <div class="toolbar no-print">
      <label>เดือน <input type="month" id="scheduleMonthInput" value="${escapeHtml(key)}"></label>
      <button class="ghost-btn" data-export-schedule-excel>Export Excel</button>
      <button class="ghost-btn" data-print-page>Export PDF / พิมพ์</button>
    </div>
    ${renderScheduleTabs(active)}
    <h3 class="print-only">ตารางเวรประจำเดือน ${escapeHtml(key)}</h3>
    <div class="clean-schedule-content">${content}</div>
    ${renderDutyTradePanel(assignments)}
  </div>`;
}
function renderScheduleTabs(active) {
  const tabs = [
    ['day', 'ดูตามวัน'],
    ['person', 'ดูตามคน'],
    ['balance', 'สรุปสมดุลเวร'],
    ['table', 'ตารางทั้งเดือน']
  ];
  return `<div class="clean-schedule-tabs no-print">${tabs.map(([id, label]) => `<button type="button" class="${active === id ? 'primary-btn' : 'ghost-btn'}" data-schedule-mobile-view="${id}">${label}</button>`).join('')}</div>`;
}
function renderCalendarCardView(staffList, assignments, key=state.monthKey) {
  const dates = scheduleMonthDates(key);
  const mobile = isMobileView();
  const defaultDate = todayStr().startsWith(key) ? todayStr() : dates[0];
  const selectedDate = dates.includes(state.scheduleSelectedDate) ? state.scheduleSelectedDate : defaultDate;
  const visibleDates = mobile ? [selectedDate] : dates;
  const controls = mobile ? `<div class="single-day-control no-print"><label>เลือกวันที่ <input type="date" id="scheduleSelectedDate" min="${dates[0]}" max="${dates[dates.length-1]}" value="${selectedDate}"></label><button class="tiny-btn" data-schedule-today>วันนี้</button></div>` : '';
  return `${controls}<div class="clean-calendar-cards ${mobile ? 'single-day-cards' : ''}">${visibleDates.map(date => {
    const d = parseDate(date);
    const rows = assignments
      .filter(a => normalizeDateKey(a.duty_date) === date && a.staff_id)
      .sort((a,b) => dutySortIndex(a.duty_code) - dutySortIndex(b.duty_code));
    const dayOff = isWeekend(date) || isHolidayDate(date);
    return `<section class="clean-day-card ${dayOff ? 'is-offday' : ''}">
      <div class="clean-day-head"><b>${d.getDate()}</b><span>${d.toLocaleDateString('th-TH', { weekday:'short', day:'numeric', month:'short' })}</span>${isHolidayDate(date) ? badge(holidayName(date), 'yellow') : ''}</div>
      ${rows.length ? rows.map(a => `<div class="clean-day-line"><span>${escapeHtml(dutyDisplayLabel(a.duty_code))}</span>${scheduleShiftButton(a)}</div>`).join('') : '<span class="muted">ไม่มีเวร</span>'}
    </section>`;
  }).join('')}</div>`;
}
function renderPersonView(staffList, assignments, key=state.monthKey) {
  const selectedId = state.schedulePersonFilter || staffList[0]?.id || '';
  const selected = staffList.find(st => String(st.id) === String(selectedId)) || staffList[0];
  const renderCard = (st) => {
    const rows = assignments
      .filter(a => String(a.staff_id) === String(st?.id))
      .sort((a,b) => normalizeDateKey(a?.duty_date).localeCompare(normalizeDateKey(b?.duty_date)) || dutySortIndex(a?.duty_code) - dutySortIndex(b?.duty_code));
    return `<section class="clean-person-card" style="--staff-bg:${staffColor(st)};--staff-fg:${textColorFor(staffColor(st))}">
      <button type="button" class="clean-person-head" data-staff-stat="${st?.id}"><b>${escapeHtml(st?.nickname || st?.full_name || '-')}</b><span>${rows.length} เวร</span></button>
      ${rows.length ? rows.map(a => `<div class="clean-person-duty"><span>${formatThaiDate(a?.duty_date)}</span><b>${escapeHtml(dutyDisplayLabel(a?.duty_code))}</b>${renderTradeButton(a)}</div>`).join('') : '<span class="muted">ไม่มีเวรเดือนนี้</span>'}
    </section>`;
  };
  return `<div class="person-filter-mobile no-print"><label>เลือกเจ้าหน้าที่ <select id="schedulePersonFilter">${staffList.map(st => `<option value="${st.id}" ${String(selected?.id)===String(st.id)?'selected':''}>${escapeHtml(st.nickname || st.full_name || '-')}</option>`).join('')}</select></label></div>
  <div class="clean-person-mobile-result">${selected ? renderCard(selected) : empty('ไม่มีเจ้าหน้าที่')}</div>
  <div class="clean-person-list">${staffList.map(renderCard).join('')}</div>`;
}
function hasAnyDutyOn(staffId, date, assignments) {
  const key = normalizeDateKey(date);
  return assignments.some(a => String(a.staff_id) === String(staffId) && normalizeDateKey(a.duty_date) === key);
}
function calculateDaysOff(staffId, key=state.monthKey, assignments=scheduleAssignmentsForMonth(key)) {
  return scheduleMonthDates(key).reduce((sum, date) => {
    // Business Rule v157:
    // 1) Count only calendar off-days: Sat/Sun/Public Holiday.
    // 2) Count only when this staff has no roster shift on that date.
    // 3) Leave / ไม่รับเวร must NOT block counting if conditions 1-2 are true.
    const isCalendarOff = isWeekend(date) || isHolidayDate(date);
    if (!isCalendarOff) return sum;
    const hasDuty = hasAnyDutyOn(staffId, date, assignments);
    if (hasDuty) return sum;
    return sum + 1;
  }, 0);
}
function dutyBalanceGroupLabel(st) {
  return String(st?.staff_type || '').trim() === 'เคิก' ? 'เคิก' : 'MT';
}
function renderBalanceDashboard(staffList, assignments, key=state.monthKey) {
  const rowsWithDuty = (assignments || []).filter(a => a.staff_id);
  const stats = calcFairness(rowsWithDuty);
  const groupOrder = ['MT', 'เคิก'];
  const groups = groupOrder
    .map(label => ({
      label,
      staff: (staffList || []).filter(st => dutyBalanceGroupLabel(st) === label)
    }))
    .filter(g => g.staff.length);

  const renderGroup = (group) => {
    const normalStaff = group.staff.filter(st => !isLongTermLeaveStaff(st));
    const unitsList = normalStaff.map(st => Number(stats[st.id]?.units || 0));
    const avgUnits = unitsList.length ? unitsList.reduce((a,b) => a + b, 0) / unitsList.length : 0;
    const rows = group.staff.map(st => {
      const r = stats[st.id] || {};
      const longTerm = isLongTermLeaveStaff(st);
      const units = Number(r.units || 0);
      const hours = Number(r.hours || 0);
      const pay = Number(r.pay || 0);
      const gap = longTerm ? 0 : units - avgUnits;
      const daysOff = calculateDaysOff(st.id, key, assignments);
      const status = longTerm ? 'ลาระยะยาว / ไม่คิดหนี้เวร' : Math.abs(gap) <= 0.5 ? 'สมดุล' : gap > 0 ? 'เวรมากกว่าเฉลี่ย' : 'เวรน้อยกว่าเฉลี่ย';
      const color = longTerm ? 'black' : Math.abs(gap) <= 0.5 ? 'green' : gap > 0 ? 'orange' : 'blue';
      return { st, units, hours, pay, gap, daysOff, status, color };
    });
    return `<section class="balance-group-section">
      <div class="section-title balance-group-title"><h3>กลุ่ม ${escapeHtml(group.label)}</h3><span>${badge(`ค่าเฉลี่ย ${avgUnits.toFixed(1)} หน่วยเวร`, 'blue')}</span><span class="hint">คิดเฉลี่ยเฉพาะเจ้าหน้าที่ในกลุ่มนี้${normalStaff.length !== group.staff.length ? ' และไม่รวมคนลาระยะยาว' : ''}</span></div>
      <div class="table-wrap"><table class="clean-balance-table"><thead><tr><th>เจ้าหน้าที่</th><th>เวรรวม</th><th>หน่วยเวร</th><th>ชั่วโมงรวม</th><th>เงินประมาณ</th><th>Quota Gap</th><th>OT Balance</th><th>จำนวนวันหยุดสะสม</th><th>สถานะ</th></tr></thead><tbody>
        ${rows.map(r => `<tr><td>${staffPill(r.st)}</td><td>${(assignments || []).filter(a => String(a.staff_id) === String(r.st.id)).length}</td><td>${r.units.toFixed(1)}</td><td>${r.hours.toFixed(1)}</td><td>${r.pay.toLocaleString()}</td><td>${r.gap.toFixed(1)}</td><td>${isLongTermLeaveStaff(r.st) ? '0.0' : r.gap.toFixed(1)}</td><td>${r.daysOff}</td><td>${badge(r.status, r.color)}</td></tr>`).join('')}
      </tbody></table></div>
    </section>`;
  };

  return `<div class="clean-balance-dashboard grouped-balance-dashboard">
    <div class="notice soft-notice">จำนวนวันหยุดสะสม = เสาร์/อาทิตย์/นักขัตฤกษ์ที่เจ้าหน้าที่ไม่มีเวรในระบบ วันหยุดที่มีเวรจะไม่ถูกนับ • ค่าเฉลี่ยแยกตามกลุ่ม MT / เคิก ไม่เอาทุกคนมาหารรวมกัน</div>
    ${groups.length ? groups.map(renderGroup).join('') : empty('ยังไม่มีเจ้าหน้าที่สำหรับคำนวณสมดุลเวร')}
  </div>`;
}
function renderGridView(staffList, assignments, key=state.monthKey) {
  const dates = scheduleMonthDates(key);
  return `<div class="table-wrap clean-grid-wrap"><table id="scheduleTable" class="clean-schedule-grid"><thead><tr><th class="clean-sticky-col">เจ้าหน้าที่</th>${dates.map(date => {
    const d = parseDate(date);
    const off = isWeekend(date) || isHolidayDate(date);
    return `<th class="${off ? 'offday-col' : ''}">${d.getDate()}<br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span></th>`;
  }).join('')}</tr></thead><tbody>${staffList.map(st => {
    const bg = staffColor(st);
    const fg = textColorFor(bg);
    return `<tr><th class="clean-sticky-col clean-staff-cell" style="--staff-bg:${bg};--staff-fg:${fg}"><button type="button" data-staff-stat="${st.id}">${escapeHtml(st.nickname || st.full_name || '-')}</button></th>${dates.map(date => {
      const shifts = assignments
        .filter(a => String(a.staff_id) === String(st.id) && normalizeDateKey(a.duty_date) === date)
        .sort((a,b) => dutySortIndex(a.duty_code) - dutySortIndex(b.duty_code));
      const off = isWeekend(date) || isHolidayDate(date);
      const leave = activeLeaveRecordOn(st.id, date);
      const leaveCls = leave ? leaveCellClass(leaveDisplayType(leave)) : '';
      return `<td class="${off ? 'offday-col' : ''} ${leaveCls}"><div class="clean-cell-stack">${leave ? leaveCellBadge(leave) : ''}${shifts.length ? shifts.map(a => { const attrs = canRequestTrade(a) ? `data-trade-duty="${a.id}"` : `data-staff-stat="${st.id}"`; return `<button type="button" class="clean-shift-pill" style="--staff-bg:${bg};--staff-fg:${fg}" ${attrs}>${escapeHtml(dutyDisplayLabel(a.duty_code))}</button>`; }).join('') : (off && !leave ? '<span class="muted">หยุด</span>' : '')}</div></td>`;
    }).join('')}</tr>`;
  }).join('')}</tbody></table></div>`;
}
function renderScheduleSummary(assignments) {
  return renderBalanceDashboard(scheduleStaffList(), assignments, state.monthKey);
}
function renderReadOnlySchedule(assignments) {
  return renderGridView(scheduleStaffList(), assignments || scheduleAssignmentsForMonth(state.monthKey), state.monthKey);
}

function canRequestTrade(slot) {
  if (!slot?.id || !slot.staff_id) return false;
  return slot.staff_id === currentStaffId() || isAdmin();
}
function renderTradeButton(slot) {
  if (!canRequestTrade(slot)) return '';
  return `<button class="tiny-btn trade-btn" data-trade-duty="${slot.id}">ขายเวร</button>`;
}
function renderDutyTradePanel(assignments) {
  const monthRows = state.tradeRequests.filter(r => {
    // Filter by the actual duty date only. A trade may be requested in July for
    // an August duty, so created_at must never decide which month displays it.
    // tradeAssignmentForDisplay resolves the original duty from the complete
    // loaded roster and falls back to the saved duty snapshot when necessary.
    const dutyAssignment = tradeAssignmentForDisplay(r, assignments);
    return normalizeDateKey(dutyAssignment?.duty_date).startsWith(state.monthKey);
  });
  const staffFilter = state.tradeFilterStaff || '';
  const visible = monthRows.filter(r => !staffFilter || r.requester_id === staffFilter || r.receiver_id === staffFilter);
  if (!visible.length) return `<div class="trade-panel"><h3>คำขอขายเวร</h3>${empty('ยังไม่มีคำขอขายเวรในเดือนนี้')}</div>`;
  return `<div class="trade-panel"><h3>คำขอขายเวร</h3><div class="table-wrap desktop-table"><table><thead><tr><th>ผู้ขายเวร</th><th>ผู้รับเวร</th><th>รายการ</th><th>เงินโดยประมาณ</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>${visible.map(r => renderTradeRow(r, assignments)).join('')}</tbody></table></div>${renderTradeCards(visible, assignments)}</div>`;
}

function tradeSnapshotValue(note, key) {
  const match = String(note || '').match(new RegExp(`\\[${key}=([^\\]]+)\\]`, 'i'));
  if (!match?.[1]) return '';
  try { return decodeURIComponent(match[1]); } catch (_) { return match[1]; }
}

function tradeAssignmentForDisplay(row, assignments=[]) {
  const id = String(row?.from_assignment_id || '');
  const live = (assignments || []).find(a => String(a?.id || '') === id)
    || (state.rosterAssignments || []).find(a => String(a?.id || '') === id);
  if (live) return live;
  const dutyDate = tradeSnapshotValue(row?.note, 'SELL_DATE');
  const dutyCode = tradeSnapshotValue(row?.note, 'SELL_DUTY');
  return dutyDate || dutyCode
    ? { id, duty_date:dutyDate, duty_code:dutyCode, _trade_snapshot:true }
    : null;
}

function tradeDutyDisplay(row, assignments=[]) {
  const from = tradeAssignmentForDisplay(row, assignments);
  if (!from?.duty_date) return '<span class="trade-duty-missing">ไม่พบวันที่เวรเดิม</span>';
  const label = DUTY_LABEL[from.duty_code] || from.duty_code || 'ไม่ระบุเวร';
  const snapshot = from._trade_snapshot ? ' <span class="badge black">ข้อมูลวันที่ที่บันทึกไว้</span>' : '';
  return `${formatThaiDate(from.duty_date)} ${escapeHtml(label)}${snapshot}`;
}
function renderTradeActionButtons(r) {
  const actions = [];
  const receiverActions = r.status === 'pending' && r.receiver_id === currentStaffId();
  if (receiverActions) {
    actions.push(`<button class="tiny-btn" data-trade-status="${r.id}|confirmed">ยืนยัน</button>`);
    actions.push(`<button class="tiny-btn danger" data-trade-status="${r.id}|rejected">ปฏิเสธ</button>`);
  }
  if (isAdmin()) {
    if (['pending','confirmed'].includes(r.status)) {
      const label = r.status === 'pending' ? 'Admin Override' : 'Admin บันทึกขายเวร';
      actions.push(`<button class="tiny-btn" data-trade-apply="${r.id}">${label}</button>`);
    }
    if (r.status !== 'completed') actions.push(`<button class="tiny-btn" data-trade-edit="${r.id}">แก้ไข</button>`);
    actions.push(`<button class="tiny-btn danger" data-trade-delete="${r.id}">ลบ</button>`);
  }
  return actions.length ? actions.join(' ') : '<span class="muted">ไม่มีรายการที่ต้องกดตอนนี้</span>';
}
function renderTradeCards(rows, assignments) {
  return `<div class="mobile-cards trade-mobile-cards">${rows.map(r => {
    const from = tradeAssignmentForDisplay(r, assignments) || {};
    const to = null;
    return `<div class="mobile-card"><div class="section-title"><h3>ขายเวร</h3>${badge(tradeStatusLabel(r.status, r), r.status==='confirmed'?'green':r.status==='rejected'?'red':r.status==='completed'?'blue':'orange')}</div><div><b>ผู้ขายเวร:</b> ${staffPill(r.requester_id)}<br><b>ผู้รับเวร:</b> ${staffPill(r.receiver_id)}</div><div><b>วันที่ / เวร:</b> ${tradeDutyDisplay(r, assignments)}</div><div><b>เงินโดยประมาณ:</b> ${tradePaymentDisplay(r, from, to)}</div><div class="actions">${renderTradeActionButtons(r)}</div></div>`;
  }).join('')}</div>`;
}
function renderTradeRow(r, assignments) {
  const from = tradeAssignmentForDisplay(r, assignments) || {};
  const to = null;
  return `<tr><td>${staffPill(r.requester_id)}</td><td>${staffPill(r.receiver_id)}</td><td>ขายเวร • ${escapeHtml(niceRoleRateLabel(r.rate_mode))}<br><span class="muted">${tradeDutyDisplay(r, assignments)}</span></td><td>${tradePaymentDisplay(r, from, to)}</td><td>${badge(tradeStatusLabel(r.status, r), r.status==='confirmed'?'green':r.status==='rejected'?'red':r.status==='completed'?'blue':'orange')}</td><td>${renderTradeActionButtons(r)}</td></tr>`;
}
function tradeStatusLabel(status, row=null) {
  return ({ pending:'รออีกฝ่ายยืนยัน', confirmed:'ยืนยันแล้ว รอ Admin บันทึก', rejected:'ปฏิเสธ', completed:'บันทึกขายเวรแล้ว' }[status] || status || '-');
}
function renderReadOnlySchedule(assignments) {
  if (!assignments.length) return empty('ยังไม่มีตารางเวรของเดือนนี้');
  const { y, m } = getMonthRange(state.monthKey);
  const last = new Date(y, m, 0).getDate();
  const table = `<div class="table-wrap desktop-schedule-table"><table id="scheduleTable" class="schedule-readable"><thead><tr><th>วันที่</th>${DUTY_COLUMNS.map(c => `<th>${escapeHtml(DUTY_LABEL[c] || c)}</th>`).join('')}</tr></thead><tbody>
    ${Array.from({length:last}, (_,i)=>i+1).map(day => {
      const date = `${y}-${pad(m)}-${pad(day)}`;
      const rowCls = isHolidayDate(date) ? 'holiday-row' : isWeekend(date) ? 'weekend-row' : '';
      return `<tr class="${rowCls}"><td class="date-cell"><b>${day}</b><br><span class="muted">${parseDate(date).toLocaleDateString('th-TH', { weekday:'short' })}</span>${isHolidayDate(date) ? `<br><span class="badge yellow">${escapeHtml(holidayName(date))}</span>` : ''}</td>${DUTY_COLUMNS.map(code => {
        if (!allowedDutyCodesForDate(date).includes(code)) return '<td class="muted">-</td>';
        const slot = assignments.find(a => a.duty_date === date && a.duty_code === code);
        return `<td>${slot?.staff_id ? `<div class="schedule-person-cell">${staffPill(slot.staff_id, { button:true, attrs:`data-staff-stat="${slot.staff_id}" type="button"` })}${renderTradeButton(slot)}</div>` : '-'}</td>`;
      }).join('')}</tr>`;
    }).join('')}
  </tbody></table></div>`;
  return table + `<div class="mobile-schedule-view">${renderMobileScheduleView(assignments)}</div>`;
}
function renderMobileScheduleView(assignments) {
  if (state.scheduleMobileView === 'person') return renderMobileScheduleByPerson(assignments);
  if (state.scheduleMobileView === 'ot') return renderMobileScheduleOt(assignments);
  if (state.scheduleMobileView === 'table') return renderSchedulePersonMatrix(assignments);
  return renderMobileScheduleByDay(assignments);
}
function renderMobileScheduleByDay(assignments) {
  const { y, m } = getMonthRange(state.monthKey);
  const last = new Date(y, m, 0).getDate();
  return `<div class="mobile-schedule-list">${Array.from({length:last}, (_,i)=>i+1).map(day => {
    const date = `${y}-${pad(m)}-${pad(day)}`;
    const slots = DUTY_COLUMNS.map(code => ({ code, slot: assignments.find(a => a.duty_date === date && a.duty_code === code) })).filter(x => allowedDutyCodesForDate(date).includes(x.code) && x.slot?.staff_id);
    return `<div class="schedule-day-card ${isHolidayDate(date)||isWeekend(date)?'weekend-row':''}"><div class="mobile-day-head"><b>${day}</b><span>${parseDate(date).toLocaleDateString('th-TH', { weekday:'short' })}</span>${isHolidayDate(date) ? badge(holidayName(date),'yellow') : ''}</div>${slots.length ? slots.map(({code,slot}) => `<div class="mobile-duty-line"><b>${escapeHtml(DUTY_LABEL[code] || code)}</b><span>${staffPill(slot.staff_id, { button:true, attrs:`data-staff-stat="${slot.staff_id}" type="button"` })}</span>${renderTradeButton(slot)}</div>`).join('') : '<span class="muted">ไม่มีเวร</span>'}</div>`;
  }).join('')}</div>`;
}
function renderMobileScheduleByPerson(assignments) {
  const active = orderedStaff(state.staff.filter(s => isRosterEnabled(s)));
  return `<div class="mobile-schedule-person-list">${active.map(s => {
    const rows = assignments.filter(a => a.staff_id === s.id).sort((a,b)=>String(a.duty_date).localeCompare(String(b.duty_date)));
    return `<div class="schedule-person-card" style="--staff-bg:${staffColor(s)};--staff-fg:${textColorFor(staffColor(s))}"><div class="person-card-head"><b>${escapeHtml(s.nickname || s.full_name)}</b><span>${rows.length} เวร</span></div>${rows.length ? rows.map(a => `<div class="person-duty-line"><span>${formatThaiDate(a.duty_date)}</span><b>${escapeHtml(DUTY_LABEL[a.duty_code] || a.duty_code)}</b>${renderTradeButton(a)}</div>`).join('') : '<span class="muted">ไม่มีเวรเดือนนี้</span>'}</div>`;
  }).join('')}</div>`;
}
function renderMobileScheduleOt(assignments) {
  const stats = calcFairness(assignments.filter(x => x.staff_id));
  const active = orderedStaff(state.staff.filter(s => isRosterEnabled(s)));
  return `<div class="mobile-ot-summary-list">${active.map(s => {
    const r = stats[s.id] || {};
    return `<button class="ot-summary-card" style="--staff-bg:${staffColor(s)};--staff-fg:${textColorFor(staffColor(s))}" data-staff-stat="${s.id}" type="button"><b>${escapeHtml(s.nickname || s.full_name)}</b><span>${(r.units||0).toFixed(1)} หน่วย</span><span>${(r.hours||0).toFixed(0)} ชม.</span><span>${(r.pay||0).toLocaleString()} บ.</span></button>`;
  }).join('')}</div>`;
}
function renderSchedulePersonMatrix(assignments) {
  const { y, m } = getMonthRange(state.monthKey);
  const last = new Date(y, m, 0).getDate();
  const active = orderedStaff(state.staff.filter(s => isRosterEnabled(s)));
  const days = Array.from({length:last}, (_,i)=>i+1);
  return `<div class="table-wrap mobile-schedule-matrix-wrap"><table class="schedule-person-matrix"><thead><tr><th>เจ้าหน้าที่</th>${days.map(day => `<th>${day}<br><span>${parseDate(`${y}-${pad(m)}-${pad(day)}`).toLocaleDateString('th-TH', { weekday:'short' })}</span></th>`).join('')}</tr></thead><tbody>${active.map(s => `<tr><th style="--staff-bg:${staffColor(s)};--staff-fg:${textColorFor(staffColor(s))}">${escapeHtml(s.nickname || s.full_name)}</th>${days.map(day => {
    const date = `${y}-${pad(m)}-${pad(day)}`;
    const row = assignments.find(a => a.staff_id === s.id && a.duty_date === date);
    const cls = isHolidayDate(date) ? 'holiday-cell' : isWeekend(date) ? 'weekend-cell' : '';
    return `<td class="${cls}">${row ? `<b>${escapeHtml(DUTY_LABEL[row.duty_code] || row.duty_code)}</b>${renderTradeButton(row)}` : (isWeekend(date) ? 'WEEKEND' : isHolidayDate(date) ? 'HOLIDAY' : '')}</td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function showStaffStats(staffId) {
  const assignments = getAssignmentsForMonth(state.monthKey).filter(x => x.staff_id === staffId);
  const s = calcFairness(assignments)[staffId] || {};
  const countCode = code => assignments.filter(a => a.duty_code === code).length;
  const countGroup = pred => assignments.filter(pred).length;
  const detail = assignments.slice().sort((a,b)=>String(a.duty_date).localeCompare(String(b.duty_date))).map(a => `<tr><td>${formatThaiDate(a.duty_date)}</td><td>${escapeHtml(DUTY_LABEL[a.duty_code] || a.duty_code)}</td><td>${dutyMetrics(a).hours.toFixed(0)} ชม.</td></tr>`).join('');
  showModal(`<h2>${staffPill(staffId)}</h2><div class="grid grid-2 modal-stat-grid">${statCard('เวรรวม', s.total||0)}${statCard('ชม.รวม', (s.hours||0).toFixed(1))}${statCard('เงินประมาณ', (s.pay||0).toLocaleString())}${statCard('วันหยุดสะสม', calculateDaysOff(staffId, state.monthKey, getAssignmentsForMonth(state.monthKey)))}${statCard('ชบด1', countCode('ชบด1'))}${statCard('ชบด2', countCode('ชบด2'))}${statCard('ชบด3', countCode('ชบด3'))}${statCard('ช3A/ช3B', countGroup(a => a.duty_code === 'ช3A' || a.duty_code === 'ช3B'))}${statCard('ช4', countGroup(a => a.duty_code === 'ช4A' || a.duty_code === 'ช4B'))}${statCard('ช9', countGroup(a => String(a.duty_code).startsWith('ช9')))}</div><div class="compact-detail-table"><table><thead><tr><th>วันที่</th><th>เวร</th><th>ชม.ตั้งต้น</th></tr></thead><tbody>${detail || '<tr><td colspan="3">ยังไม่มีเวรในเดือนนี้</td></tr>'}</tbody></table></div>`);
}


function renderPositionsPage() {
  const date = state.positionDate || todayStr();
  const existingRows = sortPositionRows(state.positions.filter(x => x.work_date === date));
  const template = positionTemplateForDate(date);
  const rows = existingRows.length ? existingRows.map(r => {
    const base = positionTemplateByCode(r.position_code, date) || {};
    return { ...base, ...r, code: r.position_code, position_code: r.position_code || base.code };
  }) : template.map(p => ({ ...p, position_code: p.code, staff_id: null }));
  const canManage = canManagePositions(date);
  const key = date.slice(0,7);
  const incharge = currentInchargeForMonth(key);
  const dayStatus = state.positionDayStatus.find(x => x.work_date === date);
  const isPublished = dayStatus?.status === 'published';
  const noPosition = isNoPositionDay(date);
  return `<div class="card">
    <div class="toolbar">
      <label>วันที่ <input type="date" id="positionDateInput" value="${date}"></label>
      ${isAdmin() ? `<label>อินชาร์จประจำเดือน <select id="inchargeSelect"><option value="">ไม่ระบุ</option>${staffOptions(incharge)}</select></label><button class="soft-btn" data-save-incharge>บันทึกอินชาร์จ</button>` : `<span>${badge('อินชาร์จ: ' + staffNick(incharge), 'blue')}</span>`}
      ${canManage && !noPosition ? '<button class="primary-btn" data-save-positions>บันทึกตำแหน่งวันนี้</button>' : ''}
    </div>
    <div class="notice soft-notice">ตรวจตำแหน่งของวันนี้ให้ตรงกับคนลาและงานจริง แล้วกดบันทึกตำแหน่งวันนี้ หากมีคนลาหลังจากบันทึกแล้ว ให้ปรับหน้างานและบันทึกใหม่อีกครั้ง</div>
    ${noPosition ? `<div class="notice">วันนี้เป็น${isHolidayDate(date) ? 'วันหยุดราชการ' : 'วันเสาร์-อาทิตย์'} จึงไม่ต้องจัดตำแหน่งรายวัน</div>` : ''}
    ${!noPosition && hasOuting(date) ? `<div class="notice">วันนี้มีออกหน่วย: คนที่ถูกติ๊กในกิจกรรมจะถูกจัดลงชุดออกหน่วย ส่วนคนที่เหลือจะถูกเกลี่ยไปตำแหน่งห้อง Blood Bank</div>` : ''}
    ${noPosition ? empty('ไม่มีตารางตำแหน่งกลางวัน รายวันสำหรับวันนี้') : renderDailyPositionList(rows, date, canManage)}
  </div>`;
}
function renderDailyPositionList(rows, date, canManage) {
  const table = `<div class="table-wrap daily-position-table desktop-table"><table><thead><tr><th>โซน</th><th>ตำแหน่ง</th><th>เวลาพัก</th><th>ผู้รับผิดชอบ</th><th>ผู้ปฏิบัติหลัก</th><th>หน้าที่โดยย่อ</th></tr></thead><tbody>
    ${rows.map((r,idx) => {
      const baseCode = positionBaseCode(r.position_code || r.code);
      const base = positionTemplateByCode(baseCode, date) || r;
      return `<tr><td>${escapeHtml(r.zone || base.zone || '')}</td><td><b>${escapeHtml(positionLabelForCell(r.position_code || base.code))}</b></td><td>${escapeHtml(r.break_time || base.break_time || '')}</td><td>${canManage ? `<select data-position-row="${idx}" data-position-code="${escapeHtml(base.code || r.position_code)}" data-position-zone="${escapeHtml(r.zone || base.zone || '')}" data-position-break="${escapeHtml(r.break_time || base.break_time || '')}" data-position-rule="${escapeHtml(r.main_rule || base.main_rule || '')}" data-position-job="${escapeHtml(r.job_desc || base.job_desc || '')}"><option value="">-</option>${staffOptionList(r.staff_id, s => positionBaseCode(r.position_code)==='รอตรวจสอบ' || positionCandidateOk(s, { ...base, code: base.code || r.position_code, position_code: base.code || r.position_code, main_rule: r.main_rule || base.main_rule }, date))}</select>` : `${staffPill(r.staff_id)}`}</td><td>${escapeHtml(r.main_rule || base.main_rule || '')}</td><td>${escapeHtml(r.job_desc || base.job_desc || '')}</td></tr>`;
    }).join('')}
  </tbody></table></div>`;
  const cards = `<div class="mobile-position-list">${rows.map((r,idx) => {
    const baseCode = positionBaseCode(r.position_code || r.code);
    const base = positionTemplateByCode(baseCode, date) || r;
    const select = canManage ? `<select data-position-row="${idx}" data-position-code="${escapeHtml(base.code || r.position_code)}" data-position-zone="${escapeHtml(r.zone || base.zone || '')}" data-position-break="${escapeHtml(r.break_time || base.break_time || '')}" data-position-rule="${escapeHtml(r.main_rule || base.main_rule || '')}" data-position-job="${escapeHtml(r.job_desc || base.job_desc || '')}"><option value="">-</option>${staffOptionList(r.staff_id, s => positionBaseCode(r.position_code)==='รอตรวจสอบ' || positionCandidateOk(s, { ...base, code: base.code || r.position_code, position_code: base.code || r.position_code, main_rule: r.main_rule || base.main_rule }, date))}</select>` : `${staffPill(r.staff_id)}`;
    return `<div class="position-mobile-card"><div class="section-title"><h3>${escapeHtml(positionLabelForCell(r.position_code || base.code))}</h3>${badge(r.zone || base.zone || '-', r.zone === 'ออกหน่วย' ? 'red' : 'blue')}</div><div class="muted">พัก ${escapeHtml(r.break_time || base.break_time || '-')} • ${escapeHtml(r.main_rule || base.main_rule || '')}</div><label>ผู้รับผิดชอบ ${select}</label><p>${escapeHtml(r.job_desc || base.job_desc || '')}</p></div>`;
  }).join('')}</div>`;
  return table + cards;
}

function renderPositionMonthPage() {
  if (!isAdmin()) return noPermission();
  const key = state.positionMonthKey || state.monthKey;
  const { y, m } = getMonthRange(key);
  const last = new Date(y, m, 0).getDate();
  const dates = Array.from({length:last}, (_,i)=>`${y}-${pad(m)}-${pad(i+1)}`);
  const rows = state.monthPositionDraft?.monthKey === key ? state.monthPositionDraft.rows : state.positions.filter(x => x.work_date?.startsWith(key));
  const savedCount = state.positions.filter(x => x.work_date?.startsWith(key)).length;
  const workingDays = dates.filter(d => !isNoPositionDay(d)).length;
  return `<div class="card monthly-position-page">
    <div class="section-title"><div><h3>จัดตำแหน่งรายเดือน ${key}</h3></div></div>
    <div class="toolbar">
      <label>เดือน <input type="month" id="positionMonthInput" value="${key}"></label>
      <button class="soft-btn" data-generate-month-positions>สร้างแผนทั้งเดือน</button>
      <button class="primary-btn" data-save-month-positions>บันทึกแผนทั้งเดือน</button>
      <button class="ghost-btn danger" data-clear-month-positions>ล้างข้อมูลเดือนนี้</button>
      <button class="ghost-btn" data-restore-month-positions>ย้อนกลับข้อมูลล่าสุด</button>
      <span>${badge(`มีข้อมูล ${savedCount} รายการ`, savedCount ? 'green' : 'black')}</span>
      <span>${badge(`วันทำงาน ${workingDays} วัน`, 'blue')}</span>
    </div>
    ${renderMonthPositionSummaryHint(rows, dates)}${renderMonthPositionMatrix(rows, dates)}
  </div>`;
}

function renderPositionMonthViewPage() {
  const key = state.positionMonthViewKey || state.monthKey;
  const { y, m } = getMonthRange(key);
  const last = new Date(y, m, 0).getDate();
  const dates = Array.from({length:last}, (_,i)=>`${y}-${pad(m)}-${pad(i+1)}`);
  const rows = state.positions.filter(x => x.work_date?.startsWith(key));
  const savedCount = rows.length;
  return `<div class="card monthly-position-page readonly-month-position-page">
    <div class="section-title"><div><h3>ตารางตำแหน่งกลางวัน รายเดือน ${key}</h3><p class="hint">ดูแผนตำแหน่งกลางวันรายเดือนที่ประกาศไว้</p></div></div>
    <div class="toolbar">
      <label>เดือน <input type="month" id="positionMonthViewInput" value="${key}"></label>
      <span>${badge(`ข้อมูล ${savedCount} รายการ`, savedCount ? 'green' : 'black')}</span>
      <span>${badge('อ่านอย่างเดียว', 'blue')}</span>
    </div>
    ${renderMonthPositionSummaryHint(rows, dates)}${renderMonthPositionMatrix(rows, dates)}
  </div>`;
}
function renderMonthPositionSummaryHint(rows, dates) {
  if (!rows.length) return '';
  const stats = buildMonthPositionSummary(rows, dates);
  const staffCount = Object.keys(stats).length;
  return `<div class="month-position-summary-hint compact-summary">
    <span>${badge(`มีสรุป ${staffCount} คน`, staffCount ? 'blue' : 'black')}</span>
  </div>`;
}
function buildMonthPositionSummary(rows, dates) {
  const dateSet = new Set(dates || []);
  const summary = {};
  rows.forEach(r => {
    if (!r.staff_id || !r.work_date || (dateSet.size && !dateSet.has(r.work_date))) return;
    if (isNoPositionDay(r.work_date)) return;
    if (isActiveLeaveOn(r.staff_id, r.work_date)) return;
    const st = state.staff.find(s => s.id === r.staff_id);
    if (!st || !isDailyPositionEnabled(st)) return;
    summary[r.staff_id] = summary[r.staff_id] || { zones:{}, positions:{}, dates:new Set(), rows:[] };
    const zone = r.zone || 'ไม่ระบุห้อง';
    const code = r.position_code || 'ไม่ระบุตำแหน่ง';
    summary[r.staff_id].zones[zone] = (summary[r.staff_id].zones[zone] || 0) + 1;
    summary[r.staff_id].positions[code] = (summary[r.staff_id].positions[code] || 0) + 1;
    summary[r.staff_id].dates.add(r.work_date);
    summary[r.staff_id].rows.push(r);
  });
  return summary;
}
function currentMonthPositionContext() {
  const key = state.page === 'positionMonthView' ? (state.positionMonthViewKey || state.monthKey) : (state.positionMonthKey || state.monthKey);
  const { y, m } = getMonthRange(key);
  const last = new Date(y, m, 0).getDate();
  const dates = Array.from({length:last}, (_,i)=>`${y}-${pad(m)}-${pad(i+1)}`);
  const rows = state.monthPositionDraft?.monthKey === key ? state.monthPositionDraft.rows : state.positions.filter(x => x.work_date?.startsWith(key));
  return { key, rows, dates };
}
function showMonthPositionStaffSummary(staffId) {
  const { key, rows, dates } = currentMonthPositionContext();
  const st = state.staff.find(s => s.id === staffId);
  if (!st) return;
  const stats = buildMonthPositionSummary(rows, dates)[staffId] || { zones:{}, positions:{}, dates:new Set(), rows:[] };
  const line = obj => Object.entries(obj).sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0], 'th'));
  const zoneRows = line(stats.zones);
  const positionRows = line(stats.positions);
  const leaveDays = dates.filter(d => isActiveLeaveOn(staffId, d)).length;
  const noPositionDays = dates.filter(d => isNoPositionDay(d)).length;
  const detailRows = stats.rows.slice().sort((a,b)=>a.work_date.localeCompare(b.work_date)).map(r => `<tr><td>${formatThaiDate(r.work_date)}</td><td>${escapeHtml(r.zone || '-')}</td><td>${escapeHtml(r.position_code || '-')}</td></tr>`).join('');
  showModal(`<h2>สรุปตำแหน่งรายเดือน ${key}</h2>
    <div class="staff-summary-head">${staffPill(st)}<span class="muted">คำนวณจากตารางล่าสุด และหักวันที่ลา/ไม่รับเวรแล้ว</span></div>
    <div class="grid grid-3 modal-stat-grid">
      ${statCard('วันที่มีตำแหน่ง', stats.dates.size || 0)}
      ${statCard('จำนวนตำแหน่งรวม', stats.rows.length || 0)}
      ${statCard('วันที่ลา/ไม่รับเวร', leaveDays || 0)}
    </div>
    <div class="grid grid-2 modal-summary-grid">
      <div class="card-lite"><h4>แยกตามห้อง/โซน</h4>${zoneRows.length ? `<table><tbody>${zoneRows.map(([k,v]) => `<tr><td>${escapeHtml(k)}</td><td>${v} วัน</td></tr>`).join('')}</tbody></table>` : empty('ยังไม่มีตำแหน่งในเดือนนี้')}</div>
      <div class="card-lite"><h4>แยกตามตำแหน่ง</h4>${positionRows.length ? `<table><tbody>${positionRows.map(([k,v]) => `<tr><td>${escapeHtml(k)}</td><td>${v} วัน</td></tr>`).join('')}</tbody></table>` : empty('ยังไม่มีตำแหน่งในเดือนนี้')}</div>
    </div>
    <div class="card-lite"><h4>รายละเอียดรายวัน</h4>${detailRows ? `<div class="table-wrap compact-detail-table"><table><thead><tr><th>วันที่</th><th>โซน</th><th>ตำแหน่ง</th></tr></thead><tbody>${detailRows}</tbody></table></div>` : empty('ไม่มีรายการตำแหน่งหลังหักวันลา/วันหยุด')}</div>
    <p class="hint">หมายเหตุ: เดือนนี้มีวัน WEEKEND/HOLIDAY ${noPositionDays} วัน ไม่นับในจำนวนตำแหน่งรายเดือน</p>`);
}
function positionDisplayMap(rows) {
  const map = {};
  rows.forEach(r => {
    if (!r.staff_id) return;
    const key = `${r.staff_id}|${r.work_date}`;
    map[key] = map[key] || [];
    map[key].push(r.position_code || r.code);
  });
  return map;
}
function renderMonthPositionMatrix(rows, dates) {
  if (!rows.length) return empty('ยังไม่มีแผนรายเดือน กด “สร้างแผนทั้งเดือน” ก่อน');
  const byCell = {};
  rows.forEach((r, idx) => {
    if (!r.staff_id || !r.work_date) return;
    const key = `${r.staff_id}|${r.work_date}`;
    byCell[key] = byCell[key] || [];
    byCell[key].push({ ...r, _idx: idx });
  });
  const canEdit = isAdmin() && state.page === 'positionMonth';
  const displayStaff = orderedStaff(state.staff.filter(s => isDailyPositionEnabled(s) || rows.some(r => r.staff_id === s.id)));
  return `<div class="monthly-matrix-wrap">
    <div class="matrix-legend"><span class="legend-box weekend"></span> WEEKEND/HOLIDAY = ไม่จัดตำแหน่ง <span class="legend-box outing"></span> ออกหน่วย <span class="legend-box leave"></span> มีลา/ไม่รับเวร ${canEdit ? '<span class="hint">Admin เลือกตำแหน่งในช่องได้ แล้วกดบันทึกแผนทั้งเดือน</span>' : ''}</div>
    <div class="table-wrap month-position-matrix"><table><thead><tr><th class="sticky-col staff-col">เจ้าหน้าที่</th>${dates.map(date => {
      const d = parseDate(date);
      const cls = isHolidayDate(date) ? 'holiday-head' : isWeekend(date) ? 'weekend-head' : hasOuting(date) ? 'outing-head' : '';
      return `<th class="date-head ${cls}"><b>${d.getDate()}</b><br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span></th>`;
    }).join('')}</tr></thead><tbody>
      ${displayStaff.map(st => `<tr><td class="sticky-col staff-col staff-color-cell" style="background:${staffColor(st)};color:${textColorFor(staffColor(st))}"><button class="staff-summary-trigger" data-month-position-stat="${st.id}" type="button" title="ดูสรุปตำแหน่งรายเดือนของ ${escapeHtml(st.nickname || st.full_name)}"><b>${escapeHtml(st.nickname || st.full_name)}</b><br><small>${escapeHtml(st.staff_type || '')}</small><span>ดูสรุป</span></button></td>${dates.map(date => renderMonthPositionCell(st, date, byCell[`${st.id}|${date}`] || [], canEdit)).join('')}</tr>`).join('')}
    </tbody></table></div>
  </div>`;
}
function renderMonthPositionCell(staff, date, cellRows, canEdit=false) {
  const key = normalizeDateKey(date);
  const isWeekendDay = isWeekend(key);
  const isHolidayDay = isHolidayDate(key);
  if (isWeekendDay || isHolidayDay) {
    return `<td class="matrix-cell no-position-day ${isHolidayDay ? 'holiday-cell' : 'weekend-cell'}"><span>${isHolidayDay ? 'HOLIDAY' : 'WEEKEND'}</span></td>`;
  }
  const leaveRow = activeLeaveRecordOn(staff.id, key);
  const leaveType = leaveDisplayType(leaveRow);
  const leave = !!leaveRow && !isNoDutyLeaveType(leaveType);
  const outing = hasOuting(key);
  const row = cellRows[0] || null;
  const cleanCodes = cellRows.map(r => positionLabelForCell(r.position_code || r.code)).filter(Boolean);
  const cls = `${outing ? 'outing-cell' : ''} ${leave ? 'leave-cell ' + leaveCellClass(leaveType) : ''} ${!cleanCodes.length && !leave ? 'needs-review-cell' : ''}`.trim();
  if (canEdit && !leave) {
    const current = row?.position_code || '';
    return `<td class="matrix-cell ${cls}"><select class="month-position-select" data-month-position-edit="${key}|${staff.id}"><option value="">รอตรวจสอบ</option>${ALL_POSITION_TEMPLATES.map(t => `<option value="${escapeHtml(t.code)}" ${current===t.code?'selected':''}>${escapeHtml(positionLabelForCell(t.code))}</option>`).join('')}</select>${outing ? '<div class="cell-note">ออกหน่วย</div>' : ''}</td>`;
  }
  const text = cleanCodes.length ? cleanCodes.join('<br>') : (leave ? escapeHtml(leaveType) : 'รอตรวจสอบ');
  const leaveMark = leave ? '<div class="cell-note">ลางาน</div>' : '';
  const outingMark = outing && cleanCodes.length ? '<div class="cell-note">ออกหน่วย</div>' : '';
  return `<td class="matrix-cell ${cls}"><span>${text}</span>${leaveMark}${outingMark}</td>`;
}
function ensureMonthPositionDraftForEdit() {
  const key = state.positionMonthKey || state.monthKey;
  if (state.monthPositionDraft?.monthKey === key) return;
  const existing = state.positions.filter(x => x.work_date?.startsWith(key));
  state.monthPositionDraft = { monthKey: key, rows: existing.map(r => ({ ...r })) };
}
function makeMonthPositionRow(date, staffId, code) {
  const base = positionTemplateByCode(code, date) || ALL_POSITION_TEMPLATES.find(t => t.code === code) || {};
  return { work_date: date, position_code: code, zone: base.zone || 'รอตรวจสอบ', break_time: base.break_time || '-', main_rule: base.main_rule || '', job_desc: base.job_desc || '', staff_id: staffId, updated_by: currentStaffId() };
}
function applyMonthPositionEdit(value, encoded) {
  if (!isAdmin()) return;
  const [date, staffId] = String(encoded || '').split('|');
  if (!date || !staffId) return;
  ensureMonthPositionDraftForEdit();
  let rows = state.monthPositionDraft.rows || [];
  const oldRow = rows.find(r => r.work_date === date && r.staff_id === staffId);
  const oldCode = oldRow?.position_code || '';
  const otherRow = value ? rows.find(r => r.work_date === date && r.position_code === value && r.staff_id && r.staff_id !== staffId) : null;
  rows = rows.filter(r => !(r.work_date === date && r.staff_id === staffId));
  if (otherRow && oldCode) {
    rows = rows.filter(r => r !== otherRow);
    rows.push(makeMonthPositionRow(date, otherRow.staff_id, oldCode));
  }
  if (value) rows.push(makeMonthPositionRow(date, staffId, value));
  state.monthPositionDraft.rows = rows;
  rebalanceMonthPositionDraft();
  renderPage();
  showToast(otherRow ? 'สลับตำแหน่งให้แล้ว กดบันทึกแผนทั้งเดือนเพื่อบันทึกจริง' : 'ปรับตำแหน่งในร่างแล้ว กดบันทึกแผนทั้งเดือนเพื่อบันทึกจริง');
}
function rebalanceMonthPositionDraft() {
  if (!state.monthPositionDraft?.rows) return;
  // เวอร์ชันนี้ยังไม่สลับตำแหน่งที่ Admin แก้เองทิ้ง แต่จะเติม/คงสถานะ “รอตรวจสอบ” เพื่อให้ Admin เห็นช่องที่ยังไม่สมดุลชัดเจน
  // รอบถัดไปสามารถต่อยอดเป็น swap อัตโนมัติได้โดยไม่กระทบข้อมูลเดิม
}

function workingPositionStaffIdsForDate(date) {
  return orderedStaff(state.staff)
    .filter(s => isDailyPositionEnabled(s) && !isActiveLeaveOn(s.id, date))
    .map(s => s.id);
}
function createFallbackPositionRow(staff, date, usedCodes, orderNo) {
  const isProbation = String(staff.position_training_status || '').includes('น้องใหม่');
  const isKerk = staff.staff_type === 'เคิก';
  const base = isProbation
    ? FALLBACK_POSITION_BASES[isKerk ? 3 : 2]
    : FALLBACK_POSITION_BASES[(orderNo % 2 === 0) ? 0 : 1];
  let code = base.code;
  let n = 1;
  while (usedCodes.has(code)) {
    n += 1;
    code = `${base.code} ${n}`;
  }
  usedCodes.add(code);
  return {
    work_date: date,
    position_code: code,
    zone: base.zone,
    break_time: base.break_time,
    main_rule: base.main_rule,
    job_desc: base.job_desc,
    staff_id: staff.id,
    updated_by: currentStaffId()
  };
}
function buildMonthlyPositionDraft(key) {
  const { y, m } = getMonthRange(key);
  const last = new Date(y, m, 0).getDate();
  const counts = {};
  const rows = [];
  const weeklyFixed = {};
  const serialMap = {};
  const addCount = (staffId, code) => {
    if (!staffId) return;
    const base = positionBaseCode(code);
    counts[staffId] = counts[staffId] || { total:0, byCode:{}, byZone:{}, load:0 };
    counts[staffId].total++;
    counts[staffId].byCode[base] = (counts[staffId].byCode[base] || 0) + 1;
    counts[staffId].byZone[positionZoneForCode(base)] = (counts[staffId].byZone[positionZoneForCode(base)] || 0) + 1;
    counts[staffId].load = (counts[staffId].load || 0) + positionLoadWeight(base);
  };
  const chooseForPosition = (position, date, pool, used, preferredId=null) => {
    if (preferredId && !used.has(preferredId)) {
      const fs = state.staff.find(x => x.id === preferredId);
      if (pool.some(x => x.id === preferredId) && positionCandidateOk(fs, position, date)) return fs;
    }
    const candidates = pool.filter(st => !used.has(st.id) && positionCandidateOk(st, position, date));
    candidates.sort((a,b) => monthPositionCandidateScore(a, position, counts, rows, date, { ignoreRecent: !!preferredId }) - monthPositionCandidateScore(b, position, counts, rows, date, { ignoreRecent: !!preferredId }) || compareStaffOrder(a,b));
    return candidates[0] || null;
  };
  const choosePositionForStaff = (staff, date, templates, preferBloodBank=false) => {
    const usable = templates.filter(p => positionCandidateOk(staff, p, date));
    if (!usable.length) return null;
    usable.sort((a,b) => {
      const za = a.zone === 'Blood Bank' || a.zone === 'Manual' ? 0 : 1;
      const zb = b.zone === 'Blood Bank' || b.zone === 'Manual' ? 0 : 1;
      if (preferBloodBank && za !== zb) return za - zb;
      return monthPositionCandidateScore(staff, a, counts, rows, date, { preferBloodBank }) - monthPositionCandidateScore(staff, b, counts, rows, date, { preferBloodBank }) || a.code.localeCompare(b.code);
    });
    return usable[0];
  };
  const addRow = (staff, date, position) => {
    if (!staff || !position) return;
    rows.push(rowForStaffPosition(staff, date, position, serialMap));
    addCount(staff.id, position.code);
  };
  for (let day=1; day<=last; day++) {
    const date = `${y}-${pad(m)}-${pad(day)}`;
    if (isNoPositionDay(date)) continue;
    const working = dailyWorkingStaff(date);
    if (!working.length) continue;
    const used = new Set();
    if (hasOuting(date)) {
      const participantIds = new Set(outingParticipants(date));
      const outingPool = working.filter(st => participantIds.has(st.id));
      const roomPool = working.filter(st => !participantIds.has(st.id));

      // 1) คนที่ถูกติ๊กในกิจกรรมออกหน่วย ต้องถูกเฉลี่ยลงชุดออกหน่วยก่อน
      OUTING_POSITIONS.forEach(p => {
        const staff = chooseForPosition(p, date, outingPool, used);
        if (staff) { used.add(staff.id); addRow(staff, date, p); }
      });
      // ถ้าคนออกหน่วยมากกว่าช่องหลัก ให้ยังอยู่ในชุดออกหน่วยจริง ไม่ไป BB
      outingPool.filter(st => !used.has(st.id)).forEach(st => {
        const p = choosePositionForStaff(st, date, OUTING_POSITIONS, false) || OUTING_POSITIONS.find(x => x.code === 'DR-Main') || OUTING_POSITIONS[0];
        used.add(st.id); addRow(st, date, p);
      });

      // 2) คนที่ไม่ได้ไปออกหน่วย ให้เกลี่ยอยู่ห้อง Blood Bank/Manual เท่านั้น
      const bbTemplates = DEFAULT_POSITIONS.filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual');
      roomPool.forEach(st => {
        const p = choosePositionForStaff(st, date, bbTemplates, true);
        if (p) addRow(st, date, p);
        else rows.push(reviewRowForStaff(st, date, 'ไม่พบตำแหน่ง Blood Bank ที่ตรงสิทธิ์/ผู้ปฏิบัติหลัก'));
      });
      continue;
    }

    // วันทำงานปกติ: จัดตำแหน่งหลักก่อน แล้วทุกคนที่เหลือต้องได้ตำแหน่งจริง ไม่ใช้ตำแหน่งเสริมปลอม
    const wk = weekKeyOf(date);
    weeklyFixed[wk] = weeklyFixed[wk] || {};
    ['BB-Report','DR-Processing'].forEach(code => {
      const p = DEFAULT_POSITIONS.find(x => x.code === code);
      if (!p) return;
      if (!weeklyFixed[wk][code]) {
        const chosen = chooseForPosition(p, date, working, used);
        weeklyFixed[wk][code] = chosen?.id || null;
      }
      const staff = chooseForPosition(p, date, working, used, weeklyFixed[wk][code]);
      if (staff) { used.add(staff.id); addRow(staff, date, p); }
    });
    DEFAULT_POSITIONS.filter(p => !['BB-Report','DR-Processing'].includes(p.code)).forEach(p => {
      const staff = chooseForPosition(p, date, working, used);
      if (staff) { used.add(staff.id); addRow(staff, date, p); }
    });
    working.filter(st => !used.has(st.id)).forEach(st => {
      const p = choosePositionForStaff(st, date, DEFAULT_POSITIONS, false);
      if (p) addRow(st, date, p);
      else rows.push(reviewRowForStaff(st, date, 'ไม่พบตำแหน่งที่ตรงสิทธิ์/ผู้ปฏิบัติหลัก'));
    });
  }
  return { monthKey: key, rows };
}

function renderOtPage() {
  const proxyOptions = selfPaidDutyProxyOptions(todayStr());
  const myDuty = state.rosterAssignments.some(x => x.duty_date === todayStr() && x.staff_id === currentStaffId());
  const canCheckIn = myDuty || isAdmin() || proxyOptions.length > 0;
  const mine = state.otRequests.filter(x => x.staff_id === currentStaffId());
  const rows = isAdmin() ? state.otRequests : mine;
  const proxyBox = proxyOptions.length ? `<div class="notice soft-notice compact"><b>วันนี้มีรายการขายเวรแบบกำหนดจำนวนเงินเองที่คุณเป็นคนมาทำแทน</b><br>${proxyOptions.map(x => `ลงชื่อแทนเวรของ ${staffPill(x.assignment.staff_id)} • ${DUTY_LABEL[x.assignment.duty_code] || x.assignment.duty_code}`).join('<br>')}</div>` : '';
  return `<div class="grid grid-2 ot-page">
    <div class="card ot-card">
      <h3>ส่วนที่ 1 ยืนยันวันอยู่เวร</h3>
      <p class="muted">${myDuty ? 'วันนี้มีชื่อคุณในตารางเวร' : proxyOptions.length ? 'วันนี้คุณเป็นผู้มาทำเวรแทนตามรายการขายเวรแบบกำหนดจำนวนเงินเอง' : 'วันนี้ยังไม่พบชื่อคุณในตารางเวร ถ้าลงจริงให้ Admin ตรวจตารางก่อน'}</p>
      ${proxyBox}
      <button class="primary-btn" data-check-in ${(!canCheckIn) ? 'disabled' : ''}>ยืนยันรับ OT / อยู่เวร</button>
      <p class="hint gps-help compact">ระบบยกเลิกการตรวจตำแหน่งแล้ว บันทึกได้ทันที</p>
    </div>
    <div class="card ot-card">
      <h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3>
      <p class="hint compact">ช4 และชั่วโมงเพิ่มของ ช3A/ช3B จะยังไม่คิดอัตโนมัติ ให้บันทึกเวลาจริง แล้ว Admin เทียบ LIS ก่อนอนุมัติ</p>
      <form id="otForm" class="form-grid">
        <label>วันที่ <input name="work_date" type="date" value="${todayStr()}" required></label>
        <label>เวลาสิ้นสุด <input name="end_time" type="time" required></label>
        <label>เหตุผล <select name="reason">${OT_REASONS.map(r => `<option>${r}</option>`).join('')}</select></label>
        <label>รายละเอียด <input name="note" placeholder="เช่น ปั่นเลือดถึง 18:20 / รอเทียบ LIS"></label>
        <button class="primary-btn wide" type="submit">ยืนยันขอ OT เพิ่ม</button>
      </form>
    </div>
    <div class="card wide-card" style="grid-column:1/-1;">
      <div class="section-title"><h3>${isAdmin() ? 'ส่วนที่ 3 อนุมัติ OT' : 'รายการ OT ของฉัน'}</h3>${isAdmin() ? '<button class="ghost-btn" data-export-ot-excel>Export Excel สรุปเดือนนี้</button>' : ''}</div>
      ${renderOtTable(rows)}
    </div>
    <div class="card" style="grid-column:1/-1;">
      <h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">สรุปเฉพาะรายการที่อนุมัติแล้ว</p>${renderOtSummary()}
    </div>
  </div>`;
}

function otReportMonth() {
  return state.otApprovalMonthFilter || state.monthKey || monthKey(new Date());
}
function renderOtFilters() {
  const month = otReportMonth();
  const status = state.otApprovalStatusFilter || 'รออนุมัติ';
  const search = state.otApprovalSearch || '';
  return `<div class="ot-approval-filter no-print">
    <label>ค้นหา <input id="otApprovalSearch" type="search" value="${escapeHtml(search)}" placeholder="ชื่อ / วันที่ / เหตุผล"></label>
    <label>เดือน <input id="otApprovalMonthFilter" type="month" value="${escapeHtml(month)}"></label>
    <label>สถานะ <select id="otApprovalStatusFilter">
      <option value="รออนุมัติ" ${status==='รออนุมัติ'?'selected':''}>รออนุมัติ</option>
      <option value="อนุมัติ" ${status==='อนุมัติ'?'selected':''}>อนุมัติ</option>
      <option value="ไม่อนุมัติ" ${status==='ไม่อนุมัติ'?'selected':''}>ไม่อนุมัติ</option>
      <option value="ส่งกลับแก้ไข" ${status==='ส่งกลับแก้ไข'?'selected':''}>ส่งกลับแก้ไข</option>
      <option value="all" ${status==='all'?'selected':''}>ทั้งหมด</option>
    </select></label>
  </div>`;
}
function filteredOtRows(rows) {
  const month = otReportMonth();
  const status = state.otApprovalStatusFilter || 'รออนุมัติ';
  const search = String(state.otApprovalSearch || '').trim().toLowerCase();
  return rows.filter(r => {
    const workDate = normalizeDateKey(r.work_date);
    if (month && !workDate.startsWith(month)) return false;
    if (status !== 'all' && r.status !== status) return false;
    if (search) {
      const st = state.staff.find(s => String(s.id) === String(r.staff_id));
      const text = `${workDate} ${r.end_time || ''} ${r.reason || ''} ${r.note || ''} ${st?.nickname || ''} ${st?.full_name || ''}`.toLowerCase();
      if (!text.includes(search)) return false;
    }
    return true;
  }).sort((a,b) => normalizeDateKey(b.work_date).localeCompare(normalizeDateKey(a.work_date)) || String(b.created_at || '').localeCompare(String(a.created_at || '')));
}
function renderOtTable(rows) {
  const visible = (isAdmin() ? filteredOtRows(rows) : rows.slice().sort((a,b) => normalizeDateKey(b.work_date).localeCompare(normalizeDateKey(a.work_date)) || String(b.created_at || '').localeCompare(String(a.created_at || ''))));
  const filters = isAdmin() ? renderOtFilters() : '';
  if (!visible.length) return filters + empty(isAdmin() ? 'ยังไม่มีรายการ OT ตามตัวกรองนี้' : 'ยังไม่มีรายการ OT');
  const actionButtons = r => isAdmin() ? `<div class="actions">${OT_STATUSES.filter(s => s !== 'รออนุมัติ').map(s => `<button class="tiny-btn" data-ot-status="${r.id}|${s}">${s}</button>`).join('')}</div>` : '-';
  const statusBadge = r => badge(r.status, r.status==='อนุมัติ'?'green':r.status==='ไม่อนุมัติ'?'red':r.status==='ส่งกลับแก้ไข'?'orange':'black');
  const table = `<div class="table-wrap ot-desktop-table"><table><thead><tr><th>ชื่อ</th><th>วันที่ทำงาน</th><th>เวลาสิ้นสุด</th><th>เหตุผล</th><th>ชั่วโมง</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>
    ${visible.map(r => `<tr><td>${staffPill(r.staff_id)}</td><td>${formatThaiDate(r.work_date)}</td><td>${escapeHtml(r.end_time || '-')}</td><td>${escapeHtml(r.reason || '')}<br><span class="muted">${escapeHtml(r.note || '')}</span></td><td>${calcOtHours(r).toFixed(1)}</td><td>${statusBadge(r)}</td><td>${actionButtons(r)}</td></tr>`).join('')}
  </tbody></table></div>`;
  const cards = `<div class="mobile-cards ot-mobile-cards">${visible.map(r => `<div class="mobile-card"><div class="mobile-day-head">${staffPill(r.staff_id)}${statusBadge(r)}</div><div><b>${formatThaiDate(r.work_date)}</b><br><span class="muted">สิ้นสุด ${escapeHtml(r.end_time || '-')}</span></div><div><b>เหตุผล:</b> ${escapeHtml(r.reason || '')}<br><span class="muted">${escapeHtml(r.note || '')}</span></div><div><b>ชั่วโมง:</b> ${calcOtHours(r).toFixed(1)}</div>${isAdmin() ? `<div class="actions">${OT_STATUSES.filter(s => s !== 'รออนุมัติ').map(s => `<button class="tiny-btn" data-ot-status="${r.id}|${s}">${s}</button>`).join('')}</div>` : ''}</div>`).join('')}</div>`;
  return filters + table + cards;
}
function renderOtSummary() {
  const key = otReportMonth();
  const approved = state.otRequests.filter(x => normalizeDateKey(x.work_date).startsWith(key) && x.status === 'อนุมัติ');
  const map = {};
  approved.forEach(r => {
    const hours = calcOtHours(r);
    if (!Number.isFinite(hours) || hours <= 0) return;
    map[r.staff_id] = map[r.staff_id] || { hours:0, count:0 };
    map[r.staff_id].hours += hours;
    map[r.staff_id].count += 1;
  });
  const rows = Object.entries(map).sort((a,b) => staffNick(a[0]).localeCompare(staffNick(b[0]), 'th'));
  if (!rows.length) return empty('ยังไม่มี OT ที่อนุมัติในเดือนนี้');
  return `<div class="table-wrap"><table id="otSummaryTable"><thead><tr><th>ชื่อ</th><th>ชั่วโมง OT</th><th>จำนวนครั้ง</th></tr></thead><tbody>${rows.map(([id,r]) => `<tr><td>${staffPill(id)}</td><td>${Number(r.hours || 0).toFixed(1)}</td><td>${r.count}</td></tr>`).join('')}</tbody></table></div>`;
}
function otStartHourForDate(date) {
  return (isWeekend(date) || isHolidayDate(date)) ? 17 : 16;
}
function calcOtHours(r) {
  const workDate = normalizeDateKey(r?.work_date);
  if (!workDate) return 0;
  if (String(r?.reason || '').includes('ยืนยันอยู่เวร')) {
    if (String(currentInchargeForMonth(workDate.slice(0,7))) === String(r?.staff_id)) return 8;
    const duties = (state.rosterAssignments || []).filter(a => String(a.staff_id) === String(r?.staff_id) && normalizeDateKey(a.duty_date) === workDate);
    if (duties.length) return duties.reduce((sum, a) => sum + Number(dutyMetrics(a)?.hours || 0), 0);
  }
  const endTime = String(r?.end_time || '').trim();
  if (!endTime) return 0;
  const time = endTime.length === 5 ? `${endTime}:00` : endTime;
  const start = new Date(`${workDate}T${pad(otStartHourForDate(workDate))}:00:00`);
  const end = new Date(`${workDate}T${time}`);
  const hours = (end - start) / 36e5;
  if (!Number.isFinite(hours) || hours < 0) return 0;
  return Math.round(hours * 10) / 10;
}

function getFilteredAuditLogs() {
  if (!state.auditDate) return state.auditLogs;
  return state.auditLogs.filter(a => toDateInput(new Date(a.created_at)) === state.auditDate);
}
function renderAuditPage() {
  const rows = getFilteredAuditLogs();
  const table = rows.length ? `<div class="table-wrap audit-desktop-table"><table><thead><tr><th>เวลา</th><th>ผู้ทำ</th><th>เหตุการณ์</th><th>รายละเอียด</th></tr></thead><tbody>
      ${rows.map(a => `<tr><td>${formatThaiDateTime(a.created_at)}</td><td>${a.actor_id ? staffPill(a.actor_id) : '-'}</td><td>${badge(auditActionLabel(a), auditBadge(a))}</td><td>${escapeHtml(auditSummary(a))}<br><button class="tiny-btn" data-audit-detail="${a.id}">ดูรายละเอียด</button></td></tr>`).join('')}
    </tbody></table></div>` : empty('ยังไม่มี Audit Log ในวันที่เลือก');
  const cards = rows.length ? `<div class="mobile-cards audit-mobile-cards">${rows.map(a => `<div class="mobile-card audit-mobile-card"><div class="mobile-day-head"><b>${formatThaiDateTime(a.created_at)}</b>${badge(auditActionLabel(a), auditBadge(a))}</div><div><b>ผู้ทำ:</b> ${a.actor_id ? staffPill(a.actor_id) : '-'}</div><p>${escapeHtml(auditSummary(a))}</p><button class="tiny-btn" data-audit-detail="${a.id}">ดูรายละเอียด</button></div>`).join('')}</div>` : '';
  return `<div class="card audit-page-card">
    <div class="section-title"><div><h3>Audit Log ล่าสุด</h3><p class="hint">กรองเป็นรายวัน อ่านเป็นภาษาหน้างาน ไม่โชว์ข้อมูลหลังบ้านยาว ๆ ในตารางหลัก</p></div><button class="ghost-btn" data-export-audit-excel>Export Excel</button></div>
    <div class="toolbar audit-toolbar">
      <label>วันที่ <input type="date" id="auditDateInput" value="${state.auditDate || ''}"></label>
      <button class="soft-btn" data-audit-today>วันนี้</button>
      <button class="ghost-btn" data-audit-all>แสดงทั้งหมด</button>
    </div>
    ${table}${cards}
  </div>`;
}

function renderUsersPage() {
  if (!isAdmin()) return noPermission();
  const staffRows = orderedStaff(state.staff);
  if (!staffRows.length) return empty('ยังไม่มีผู้ใช้งาน');
  if (!state.usersStaffId || !staffRows.some(s => s.id === state.usersStaffId)) state.usersStaffId = staffRows[0].id;
  const selected = staffRows.find(s => s.id === state.usersStaffId) || staffRows[0];
  const userForm = (s) => `<div class="admin-user-card admin-user-single-card" data-staff-row="${s.id}">
    <div class="admin-user-head">
      <div class="admin-user-title">${staffPill(s)}<span>${escapeHtml(s.full_name || '')}</span></div>
      <div class="user-password-actions">
        <button class="tiny-btn" data-reset-user-email="${escapeHtml(s.email || '')}" type="button">ส่งลิงก์ reset</button>
        <button class="tiny-btn danger-soft-btn" data-reset-default-password-staff="${escapeHtml(s.id || '')}" type="button">รีเซ็ตรหัสผ่านเป็นค่าเริ่มต้น</button>
      </div>
    </div>
    <div class="admin-user-form">
      <label>สี <input class="color-input" type="color" data-field="staff_color" value="${escapeHtml(staffColor(s))}"></label>
      <label>ชื่อเล่น <input data-field="nickname" value="${escapeHtml(s.nickname || '')}"></label>
      <label>ชื่อ-สกุล <input data-field="full_name" value="${escapeHtml(s.full_name || '')}"></label>
      <label>Email <input data-field="email" value="${escapeHtml(s.email || '')}" placeholder="name@mahidol.ac.th"></label>
      <label>รหัสพนักงาน <input data-field="employee_code" value="${escapeHtml(s.employee_code || '')}"></label>
      <label>เบอร์โทร <input data-field="phone" value="${escapeHtml(s.phone || '')}" placeholder="เบอร์โทร"></label>
      <label>ชื่อผู้ใช้ <input data-field="login_name" value="${escapeHtml(s.login_name || '')}" placeholder="เว้นว่างได้"></label>
      <label>ประเภท <select data-field="staff_type"><option value="">-</option><option ${s.staff_type==='MT'?'selected':''}>MT</option><option ${s.staff_type==='เคิก'?'selected':''}>เคิก</option><option ${s.staff_type==='แพทย์'?'selected':''}>แพทย์</option></select></label>
      <label>ตำแหน่ง <input data-field="position" value="${escapeHtml(s.position || '')}"></label>
      <label>Role <select data-field="role"><option ${s.role==='staff'?'selected':''}>staff</option><option ${s.role==='admin'?'selected':''}>admin</option></select></label>
      <label>Active <select data-field="is_active"><option value="true" ${s.is_active?'selected':''}>true</option><option value="false" ${!s.is_active?'selected':''}>false</option></select></label>
      <label>สถานะจัดเวร <select data-field="roster_enabled"><option value="true" ${s.roster_enabled!==false?'selected':''}>true</option><option value="false" ${s.roster_enabled===false?'selected':''}>false</option></select></label>
      <label class="long-leave-field">สถานะลาระยะยาว <select data-field="is_long_term_leave"><option value="false" ${s.is_long_term_leave===true?'':'selected'}>ปิด / ใช้งานปกติ</option><option value="true" ${s.is_long_term_leave===true?'selected':''}>เปิด / ลาระยะยาว</option></select></label>
      <label>สถานะตำแหน่งรายวัน <select data-field="position_training_status">${POSITION_TRAINING_STATUSES.map(v => `<option value="${escapeHtml(v)}" ${(s.position_training_status || 'ใช้งานปกติ')===v?'selected':''}>${escapeHtml(v)}</option>`).join('')}</select></label>
      <label>Auto ตำแหน่ง <select data-field="daily_position_enabled"><option value="true" ${s.daily_position_enabled!==false?'selected':''}>true</option><option value="false" ${s.daily_position_enabled===false?'selected':''}>false</option></select></label>
      <input type="hidden" data-field="maternity_status" value="${s.maternity_status ? 'true' : 'false'}">
    </div>
    <div class="long-leave-admin-actions">
      <button type="button" class="soft-btn warning" data-v140-reset-balance="${escapeHtml(s.id)}">รีเซ็ตยอดสะสมเป็น 0</button>
      <span class="hint">ใช้ตอนกลับจากลาคลอด/ลาระยะยาว หรือรับพนักงานใหม่ เพื่อเริ่มยอดชดเชยใหม่ที่ 0</span>
    </div>
  </div>`;
  return `<div class="grid eligibility-page users-page-v49">
    <div class="card eligibility-staff-panel">
      <div class="section-title"><h3>เลือกเจ้าหน้าที่</h3></div>
      <label>เจ้าหน้าที่
        <select id="usersStaffSelect">${staffRows.map(s => `<option value="${s.id}" ${selected.id===s.id?'selected':''}>${escapeHtml(s.nickname || s.full_name)} (${escapeHtml(s.staff_type || '-')})</option>`).join('')}</select>
      </label>
      <div class="selected-staff-card" style="--staff-bg:${staffColor(selected)};--staff-fg:${textColorFor(staffColor(selected))}">
        <div class="big-staff-name">${escapeHtml(selected.nickname || selected.full_name)}</div>
        <div>${escapeHtml(selected.full_name || '')}</div>
        <small>${escapeHtml(selected.staff_type || '-')} • ${escapeHtml(selected.role || '-')} • ${selected.is_active ? 'Active' : 'Inactive'}</small>
      </div>
      <details class="add-user-details">
        <summary>เพิ่มผู้ใช้งานใหม่</summary>
        <form id="newStaffForm" class="form-grid compact-form">
          <label>ชื่อเล่น <input name="nickname" required></label>
          <label>ชื่อ-สกุล <input name="full_name" required></label>
          <label>Email Mahidol <input name="email" placeholder="name@mahidol.ac.th" required></label>
          <label>ชื่อผู้ใช้ <input name="login_name" placeholder="เว้นว่างไว้ ให้เจ้าหน้าที่มาตั้งเอง"></label>
          <label>รหัสพนักงาน <input name="employee_code"></label>
          <label>ประเภท <select name="staff_type"><option>MT</option><option>เคิก</option><option>แพทย์</option></select></label>
          <label>ตำแหน่ง <input name="position" value="MT"></label>
          <label>เบอร์โทร <input name="phone" placeholder="เช่น 085-xxx-xxxx"></label>
          <label>Role <select name="role"><option>staff</option><option>admin</option></select></label>
          <label>สีประจำตัว <input name="staff_color" type="color" value="#e8f3ff"></label>
          <button class="primary-btn" type="submit">เพิ่มผู้ใช้งาน</button>
        </form>
      </details>
    </div>
    <div class="card eligibility-position-panel">
      <div class="section-title users-save-title"><div><h3>ข้อมูลและสิทธิ์ของ ${escapeHtml(selected.nickname || selected.full_name)}</h3></div><button class="primary-btn" data-save-staff-users>บันทึกข้อมูลผู้ใช้งาน</button></div>
      ${userForm(selected)}
    </div>
  </div>`;
}

function renderEligibilityPage() {
  if (!isAdmin()) return noPermission();
  const activeStaff = orderedStaff(state.staff.filter(s => s.is_active));
  if (!activeStaff.length) return empty('ยังไม่มีเจ้าหน้าที่ active');
  if (!state.eligibilityStaffId || !activeStaff.some(s => s.id === state.eligibilityStaffId)) state.eligibilityStaffId = activeStaff[0].id;
  const selected = activeStaff.find(s => s.id === state.eligibilityStaffId) || activeStaff[0];
  const grouped = ALL_POSITION_TEMPLATES.reduce((acc, p) => { (acc[p.zone] = acc[p.zone] || []).push(p); return acc; }, {});
  return `<div class="grid eligibility-page">
    <div class="card eligibility-staff-panel">
      <div class="section-title"><h3>เลือกเจ้าหน้าที่</h3></div>
      <label>เจ้าหน้าที่
        <select id="eligibilityStaffSelect">${activeStaff.map(s => `<option value="${s.id}" ${selected.id===s.id?'selected':''}>${escapeHtml(s.nickname || s.full_name)} (${escapeHtml(s.staff_type || '-')})</option>`).join('')}</select>
      </label>
      <div class="selected-staff-card" style="--staff-bg:${staffColor(selected)};--staff-fg:${textColorFor(staffColor(selected))}">
        <div class="big-staff-name">${escapeHtml(selected.nickname || selected.full_name)}</div>
        <div>${escapeHtml(selected.full_name || '')}</div>
        <small>${escapeHtml(selected.staff_type || '-')} • ${escapeHtml(selected.position_training_status || 'ใช้งานปกติ')}</small>
      </div>
    </div>
    <div class="card eligibility-position-panel">
      <div class="section-title">
        <div><h3>สิทธิ์ตำแหน่งรายวันของ ${escapeHtml(selected.nickname || selected.full_name)}</h3><p class="hint">ติ๊กเฉพาะตำแหน่งที่ขึ้นงานได้จริง ระบบ Auto Assign จะใช้ข้อมูลนี้เป็นตัวกรองหลัก</p></div>
        <button class="primary-btn" data-save-position-eligibility>บันทึกสิทธิ์ตำแหน่ง</button>
      </div>
      <div class="position-card-grid">
        ${Object.entries(grouped).map(([zone, positions]) => `<div class="position-zone-card"><h4>${escapeHtml(zone)}</h4>${positions.map(p => {
          const eligibilityKey = p.eligibility_code || p.code;
          const checked = positionEligible(selected, eligibilityKey);
          const ruleOk = positionRuleOk(selected, p.main_rule);
          return `<label class="position-check ${checked?'checked':''} ${ruleOk?'':'rule-mismatch'}">
            <input type="checkbox" data-eligibility data-staff-id="${selected.id}" data-position-code="${escapeHtml(eligibilityKey)}" ${checked?'checked':''}>
            <span><b>${escapeHtml(p.code)}</b><small>${escapeHtml(p.main_rule)}${ruleOk ? '' : ' • ไม่ตรงผู้ปฏิบัติหลัก'}</small><em>${escapeHtml(p.job_desc)}</em></span>
          </label>`;
        }).join('')}</div>`).join('')}
      </div>
    </div>
  </div>`;
}
function renderPositionEligibilityMatrix() { return renderEligibilityPage(); }

function handleGlobalChromeClick(e) {
  if (isMobileView() && document.body.classList.contains('sidebar-open')) {
    const sidebar = $('sidebar');
    const btn = $('mobileMenuBtn');
    if (sidebar && !sidebar.contains(e.target) && btn && !btn.contains(e.target)) {
      sidebar.classList.remove('open');
      document.body.classList.remove('sidebar-open');
    }
  }
}
async function handleSubmit(e) {
  if (e.target.id === 'positionMasterForm') { e.preventDefault(); return; }
  if (e.target.id === 'leaveForm') { e.preventDefault(); await saveLeave(e.target); }
  if (e.target.id === 'activityForm') { e.preventDefault(); await saveActivity(e.target); }
  if (e.target.classList.contains('hr-form')) { e.preventDefault(); await saveHrCheck(e.target); }
  if (e.target.id === 'otForm') { e.preventDefault(); await saveOtRequest(e.target); }
  if (e.target.id === 'dutyTradeForm') { e.preventDefault(); await saveTradeRequest(e.target); }
  if (e.target.id === 'newStaffForm') { e.preventDefault(); await saveNewStaff(e.target); }
  if (e.target.id === 'profileChangeForm') { e.preventDefault(); await saveProfileChangeRequest(e.target); }
  if (e.target.id === 'holidayForm') { e.preventDefault(); await saveHoliday(e.target); }
}
async function handleClick(e) {
  const t = e.target.closest('button, [data-day-detail], [data-staff-stat]');
  if (!t) return;
  if (t.hasAttribute('data-app-alert-ok')) { closeModal(); return; }
  if (t.dataset.page) { state.page = t.dataset.page; $('sidebar').classList.remove('open'); document.body.classList.remove('sidebar-open'); renderPage(); return; }
  if (t.dataset.calView) { state.calendarView = t.dataset.calView; renderPage(); return; }
  if (t.dataset.calNav) { calendarNav(t.dataset.calNav); renderPage(); return; }
  if (t.dataset.dayDetail) { showDayDetail(t.dataset.dayDetail); return; }
  if (t.hasAttribute('data-toggle-mobile-calendar')) { state.mobileCalendarAll = !state.mobileCalendarAll; renderPage(); return; }
  if (t.dataset.editLeave) { state.editingLeaveId = t.dataset.editLeave; renderPage(); return; }
  if (t.hasAttribute('data-cancel-edit-leave')) { state.editingLeaveId = null; renderPage(); return; }
  if (t.dataset.cancelLeave) { await cancelLeave(t.dataset.cancelLeave); return; }
  if (t.dataset.requestCancelLeave) { await requestCancelLeave(t.dataset.requestCancelLeave); return; }
  if (t.dataset.approveCancelLeave) { await approveCancelLeave(t.dataset.approveCancelLeave); return; }
  if (t.dataset.rejectCancelLeave) { await rejectCancelLeave(t.dataset.rejectCancelLeave); return; }
  if (t.dataset.deleteLeave) { await deleteLeave(t.dataset.deleteLeave); return; }
  if (t.dataset.editActivity) { state.editingActivityId = t.dataset.editActivity; renderPage(); return; }
  if (t.hasAttribute('data-cancel-edit-activity')) { state.editingActivityId = null; renderPage(); return; }
  if (t.dataset.deleteActivity) { await deleteActivity(t.dataset.deleteActivity); return; }
  if (t.hasAttribute('data-generate-roster')) { state.rosterDraft = { monthKey: state.monthKey, assignments: generateEmptyAssignments(state.monthKey) }; renderPage(); return; }
  if (t.hasAttribute('data-auto-assign')) { autoAssignRoster(); renderPage(); return; }
  if (t.hasAttribute('data-save-roster')) { await saveRosterDraft('draft'); return; }
  if (t.hasAttribute('data-clear-roster-month')) { await clearRosterMonth(); return; }
  if (t.hasAttribute('data-restore-roster-month')) { state.rosterDraft = null; await loadAllData(); renderPage(); showToast('ย้อนกลับข้อมูลล่าสุดแล้ว'); return; }
  if (t.hasAttribute('data-publish-roster')) { await saveRosterDraft('published'); return; }
  if (t.hasAttribute('data-lock-roster')) { await saveRosterDraft('locked'); return; }
  if (t.dataset.clearSlot) { updateDraftSlot(t.dataset.clearSlot, { staff_id:null }); renderPage(); return; }
  if (t.dataset.toggleLockSlot) { const slot = findDraftSlot(t.dataset.toggleLockSlot); updateDraftSlot(t.dataset.toggleLockSlot, { is_locked: !slot?.is_locked }); renderPage(); return; }
  if (t.dataset.scheduleMobileView) { state.scheduleMobileView = t.dataset.scheduleMobileView; renderPage(); return; }
  if (t.hasAttribute('data-schedule-today')) { state.scheduleSelectedDate = todayStr().startsWith(state.monthKey) ? todayStr() : scheduleMonthDates(state.monthKey)[0]; renderPage(); return; }
  if (t.hasAttribute('data-show-fairness')) { showFairness(); return; }
  if (t.dataset.staffStat) { showStaffStats(t.dataset.staffStat); return; }
  if (t.dataset.monthPositionStat) { showMonthPositionStaffSummary(t.dataset.monthPositionStat); return; }
  if (t.dataset.tradeDuty) { showTradeModal(t.dataset.tradeDuty); return; }
  if (t.dataset.tradeStatus) { const [id,status] = t.dataset.tradeStatus.split('|'); await updateTradeStatus(id,status); return; }
  if (t.dataset.tradeApply) { await applyTradeRequest(t.dataset.tradeApply); return; }
  if (t.dataset.tradeEdit) { editTradeRequest(t.dataset.tradeEdit); return; }
  if (t.dataset.tradeDelete) { await deleteTradeRequest(t.dataset.tradeDelete); return; }
  if (t.hasAttribute('data-export-schedule-excel')) { exportScheduleExcel(); return; }
  if (t.hasAttribute('data-print-page')) { window.print(); return; }
  if (t.hasAttribute('data-auto-positions')) { autoAssignPositions(); return; }
  if (t.hasAttribute('data-save-incharge')) { await saveIncharge(); return; }
  if (t.hasAttribute('data-save-positions')) { await savePositions(); return; }
  if (t.hasAttribute('data-publish-positions')) { await publishPositionsForDay(); return; }
  if (t.hasAttribute('data-generate-month-positions')) { state.monthPositionDraft = buildMonthlyPositionDraft(state.positionMonthKey || state.monthKey); renderPage(); showToast('สร้างแผนตำแหน่งรายเดือนแล้ว ตรวจทานก่อนบันทึก'); return; }
  if (t.hasAttribute('data-save-month-positions')) { await saveMonthlyPositions(); return; }
  if (t.hasAttribute('data-clear-month-positions')) { await clearMonthlyPositions(); return; }
  if (t.hasAttribute('data-restore-month-positions')) { state.monthPositionDraft = null; await loadAllData(); renderPage(); showToast('ย้อนกลับข้อมูลล่าสุดแล้ว'); return; }
  if (t.hasAttribute('data-check-in')) { await checkIn(); return; }
  if (t.dataset.otStatus) { const [id,status] = t.dataset.otStatus.split('|'); await updateOtStatus(id,status); return; }
  if (t.hasAttribute('data-export-ot-excel')) { exportTable('otSummaryTable', `OT_${state.monthKey}.xlsx`); return; }
  if (t.hasAttribute('data-export-audit-excel')) { exportAuditExcel(); return; }
  if (t.hasAttribute('data-audit-today')) { state.auditDate = todayStr(); renderPage(); return; }
  if (t.hasAttribute('data-audit-all')) { state.auditDate = ''; renderPage(); return; }
  if (t.hasAttribute('data-save-staff-users')) { await saveStaffUsers(); return; }
  if (t.hasAttribute('data-save-position-eligibility')) { await savePositionEligibility(); return; }
  if (t.dataset.resetUserEmail !== undefined) { await resetUserPassword(t.dataset.resetUserEmail); return; }
  if (t.dataset.approveProfileRequest) { await reviewProfileChangeRequest(t.dataset.approveProfileRequest, 'approved'); return; }
  if (t.dataset.rejectProfileRequest) { await reviewProfileChangeRequest(t.dataset.rejectProfileRequest, 'rejected'); return; }
  if (t.dataset.hrRevert) { await revertHrCheck(t.dataset.hrRevert); return; }
  if (t.dataset.auditDetail) { showAuditDetail(t.dataset.auditDetail); return; }
}
function handleChange(e) {
  if (e.target.id === 'rosterMonthInput' || e.target.id === 'scheduleMonthInput') { state.monthKey = e.target.value; state.rosterDraft = null; state.scheduleSelectedDate = `${e.target.value}-01`; renderPage(); }
  if (e.target.id === 'positionDateInput') { state.positionDate = e.target.value; renderPage(); }
  if (e.target.id === 'auditDateInput') { state.auditDate = e.target.value; renderPage(); }
  if (e.target.id === 'eligibilityStaffSelect') { state.eligibilityStaffId = e.target.value; renderPage(); }
  if (e.target.id === 'usersStaffSelect') { state.usersStaffId = e.target.value; renderPage(); }
  if (e.target.id === 'positionMonthInput') { state.positionMonthKey = e.target.value; state.monthPositionDraft = null; renderPage(); }
  if (e.target.id === 'positionMonthViewInput') { state.positionMonthViewKey = e.target.value; renderPage(); }
  if (e.target.id === 'tradeFilterStaff') { state.tradeFilterStaff = e.target.value; renderPage(); }
  if (e.target.id === 'schedulePersonFilter') { state.schedulePersonFilter = e.target.value; renderPage(); }
  if (e.target.id === 'scheduleSelectedDate') { state.scheduleSelectedDate = e.target.value || state.scheduleSelectedDate; renderPage(); }
  if (e.target.id === 'hrFilterStaff') { state.hrFilterStaff = e.target.value; renderPage(); }
  if (e.target.id === 'hrFilterMonth') { state.hrFilterMonth = e.target.value; renderPage(); }
  if (e.target.id === 'hrSummaryFilterStaff') { state.hrSummaryFilterStaff = e.target.value; renderPage(); }
  if (e.target.id === 'hrSummaryFilterMonth') { state.hrSummaryFilterMonth = e.target.value; renderPage(); }
  if (e.target.id === 'otApprovalSearch') { state.otApprovalSearch = e.target.value || ''; renderPage(); }
  if (e.target.id === 'otApprovalMonthFilter') { state.otApprovalMonthFilter = e.target.value || state.monthKey; renderPage(); }
  if (e.target.id === 'otApprovalStatusFilter') { state.otApprovalStatusFilter = e.target.value || 'รออนุมัติ'; renderPage(); }
  if (e.target.id === 'leaveStaffSelect') { const inp = document.getElementById('leaveContactPhone'); if (inp && !state.editingLeaveId) inp.value = staffPhone(e.target.value) || ''; }
  if (e.target.dataset.monthPositionEdit) { applyMonthPositionEdit(e.target.value, e.target.dataset.monthPositionEdit); return; }
  if (e.target.id === 'tradeTypeSelect') { updateTradeSwapVisibility(); }
  if (e.target.id === 'tradeReceiverSelect') {
    const sel = document.getElementById('tradeSwapSelect');
    if (sel) Array.from(sel.options).forEach(opt => { if (!opt.value) return; opt.hidden = opt.dataset.owner !== e.target.value; });
    if (sel) sel.value = '';
  }
  if (e.target.dataset.rosterSlotSelect) {
    const id = e.target.dataset.rosterSlotSelect;
    const slot = findDraftSlot(id);
    const staffId = e.target.value || null;
    if (slot?.is_locked) return showToast('ช่องนี้ล็อกอยู่');
    if (staffId && !canStaffWorkSlot(staffId, slot)) {
      if (isConsecutiveRestrictedDuty(slot?.duty_code) && hasAdjacentDuty(staffId, slot.duty_date, getAssignmentsForMonth(state.monthKey), slot)) showToast('คนนี้มีเวร ชบด ติดกับวันก่อน/วันถัดไปแล้ว กรุณาเลือกคนอื่น');
      else showToast('คนนี้ติดลา/ไม่รับเวร หรือประเภทไม่ตรงกับเวร');
      renderPage();
      return;
    }
    updateDraftSlot(id, { staff_id: staffId });
    renderPage();
    return;
  }
}

function handleInput(e) {
  if (e.target.id === 'otApprovalSearch') {
    state.otApprovalSearch = e.target.value || '';
    clearTimeout(state.otApprovalSearchTimer);
    state.otApprovalSearchTimer = setTimeout(() => window.refreshOtApprovalResultsV565?.(e.target), 180);
  }
}
document.addEventListener('input', handleInput, true);

function calendarNav(action) {
  const d = new Date(state.calendarDate);
  if (action === 'today') state.calendarDate = new Date();
  if (action === 'prev') { if (state.calendarView === 'month') d.setMonth(d.getMonth()-1); else d.setDate(d.getDate() - (state.calendarView === 'week' ? 7 : 1)); state.calendarDate = d; }
  if (action === 'next') { if (state.calendarView === 'month') d.setMonth(d.getMonth()+1); else d.setDate(d.getDate() + (state.calendarView === 'week' ? 7 : 1)); state.calendarDate = d; }
}
async function uploadFile(file, folder) {
  if (!file) return null;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${folder}/${currentStaffId()}/${Date.now()}_${safeName}`;
  const { error } = await sb.storage.from('staff-files').upload(path, file, { upsert: false });
  if (error) throw new Error(error.message);
  return path;
}
async function saveLeave(form) {
  const fd = new FormData(form);
  const row = {
    staff_id: isAdmin() ? (fd.get('staff_id') || currentStaffId()) : currentStaffId(),
    type: fd.get('type'),
    start_date: fd.get('start_date'),
    end_date: fd.get('end_date'),
    leave_period: fd.get('leave_period') || 'เต็มวัน',
    note: fd.get('note'),
    contact_phone: fd.get('contact_phone'),
    updated_by: currentStaffId()
  };
  if (isAdmin()) {
    const isBackdated = row.start_date < todayStr();
    row.recorded_by_admin = row.staff_id !== currentStaffId() || isBackdated;
    row.admin_record_reason = String(fd.get('admin_record_reason') || '').trim() || null;
  }
  if (row.end_date < row.start_date) return showToast('วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่ม');
  const requestedDates = datesBetween(row.start_date, row.end_date);
  if (!isAdmin()) {
    if (row.start_date < todayStr()) return showToast('Staff ไม่สามารถบันทึกย้อนหลังได้ กรุณาให้ Admin บันทึกแทน');
    if (row.type === 'ไม่รับเวร' && requestedDates.some(isNoDutyLockedForDate)) {
      return showToast('พ้นกำหนดแก้ไข “ไม่รับเวร” ของเดือนนี้แล้ว กรุณาแจ้งอินชาร์จหรือหัวหน้าให้บันทึกแทน');
    }
  }
  const hasPublishedDay = requestedDates.some(positionDayPublished);
  if (hasPublishedDay && !isAdmin()) {
    row.note = [row.note, '[ระบบเตือน] วันที่ขอลามีการประกาศตารางตำแหน่งแล้ว กรุณาแจ้งอินชาร์จหรือหัวหน้า'].filter(Boolean).join(' | ');
    showToast('วันที่ขอลามีการประกาศตำแหน่งแล้ว กรุณาแจ้งอินชาร์จหรือหัวหน้าเพื่อปรับหน้างาน');
  }
  if (hasPublishedDay && isAdmin()) {
    row.recorded_by_admin = true;
    row.admin_record_reason = row.admin_record_reason || 'Admin บันทึก/แก้ไขรายการหลังประกาศตารางตำแหน่งกลางวัน รายวัน';
  }
  const file = fd.get('file');
  if (file && file.size) row.attachment_path = await uploadFile(file, 'leave');
  setBusy(true, 'กำลังบันทึก');
  const id = state.editingLeaveId;
  let res;
  if (isAdmin()) {
    const adminReason = String(row.admin_record_reason || '').trim();
    if ((row.staff_id !== currentStaffId() || row.start_date < todayStr() || hasPublishedDay) && !adminReason) {
      setBusy(false);
      return showToast('กรุณาระบุเหตุผลที่ Admin บันทึกแทน/ย้อนหลัง เพื่อให้ Audit Log ชัดเจน');
    }
    res = await sb.rpc('admin_upsert_leave_v32', {
      p_id: id || null,
      p_staff_id: row.staff_id,
      p_type: row.type,
      p_start_date: row.start_date,
      p_end_date: row.end_date,
      p_leave_period: row.leave_period,
      p_note: row.note || null,
      p_contact_phone: row.contact_phone || null,
      p_attachment_path: row.attachment_path || null,
      p_admin_record_reason: adminReason || null,
      p_recorded_by_admin: true
    });
    // เผื่อยังไม่ได้ Run patch V32 หรือ RPC มีปัญหา ให้ลองบันทึกตรงผ่าน policy admin เป็น fallback
    if (res.error && (String(res.error.message || '').includes('admin_upsert_leave_v32') || String(res.error.message || '').includes('Could not find the function') || String(res.error.message || '').includes('schema cache'))) {
      const directRow = { ...row, recorded_by_admin: true, admin_record_reason: adminReason || row.admin_record_reason || 'Admin บันทึกแทน', updated_by: currentStaffId() };
      res = id
        ? await sb.from('leave_requests').update(directRow).eq('id', id)
        : await sb.from('leave_requests').insert({ ...directRow, created_by: currentStaffId(), status: 'active' });
    }
  } else {
    res = id ? await sb.from('leave_requests').update(row).eq('id', id) : await sb.from('leave_requests').insert({ ...row, created_by: currentStaffId(), status: 'active' });
  }
  setBusy(false);
  if (res.error) return showToast(friendlyDbError(res.error));
  state.editingLeaveId = null;
  await loadAllData(); renderPage();
  const backdated = isAdmin() && row.start_date < todayStr();
  showToast(backdated ? 'บันทึกลาย้อนหลังแทนเจ้าหน้าที่แล้ว' : 'บันทึกแล้ว');
}
async function cancelLeave(id) {
  if (!isAdmin()) return showToast('Staff ไม่สามารถยกเลิกรายการลาเองได้ กรุณาส่งคำขอยกเลิกวันลา');
  if (!(await confirmDialog('ยืนยันยกเลิกรายการนี้?', 'ยืนยันการยกเลิก'))) return;
  const { error } = await sb.from('leave_requests').update({ status:'cancelled', updated_by: currentStaffId() }).eq('id', id);
  if (error) return showToast(friendlyDbError(error));
  await loadAllData(); renderPage(); showToast('ยกเลิกแล้ว');
}
async function requestCancelLeave(id) {
  const row = state.leaves.find(x => String(x.id) === String(id));
  if (!row || String(row.staff_id) !== String(currentStaffId())) return showToast('ส่งคำขอยกเลิกได้เฉพาะรายการของตัวเอง');
  if (isLeaveFinalInactive(row)) return showToast('รายการนี้ถูกยกเลิกแล้ว');
  if (isLeaveCancellationRequested(row)) return showToast('ส่งคำขอยกเลิกไว้แล้ว รอ Admin พิจารณา');
  const noun = row.type === 'ไม่รับเวร' ? 'ไม่รับเวร' : 'วันลา';
  if (!(await confirmDialog(`ระบบจะไม่ลบรายการ${noun} แต่จะส่งคำขอให้ Admin พิจารณายกเลิก ต้องการดำเนินการใช่ไหม?`, `ส่งคำขอยกเลิก${noun}`))) return;
  const { error } = await sb.from('leave_requests').update({ status:'รออนุมัติยกเลิก', updated_by: currentStaffId() }).eq('id', id).eq('staff_id', currentStaffId());
  if (error) return showToast(friendlyDbError(error));
  await loadAllData(); renderPage(); showToast(row.type === 'ไม่รับเวร' ? 'ส่งคำขอยกเลิกไม่รับเวรแล้ว' : 'ส่งคำขอยกเลิกวันลาแล้ว');
}
function appendLeaveAdminReason(row, action, reason) {
  const previous = String(row?.admin_record_reason || '').trim();
  const by = staffNick(currentStaffId()) || currentStaffId() || 'Admin';
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const text = `${action}: ${String(reason || '-').trim()} (โดย ${by} ${stamp})`;
  return [previous, text].filter(Boolean).join(' | ');
}
async function approveCancelLeave(id) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้นที่อนุมัติการยกเลิกได้');
  const row = state.leaves.find(x => String(x.id) === String(id));
  if (!row) return showToast('ไม่พบรายการนี้');
  if (!isLeaveCancellationRequested(row)) return showToast('รายการนี้ไม่ได้อยู่ในสถานะรออนุมัติยกเลิก');
  const noun = row.type === 'ไม่รับเวร' ? 'รายการไม่รับเวร' : 'รายการลา';
  if (!(await confirmDialog(`ยืนยันอนุมัติยกเลิก${noun}นี้? ระบบจะเปลี่ยนสถานะเป็น cancelled และเก็บประวัติไว้`, 'อนุมัติการยกเลิก'))) return;
  const reason = await promptDialog('เหตุผล/หมายเหตุสำหรับการอนุมัติยกเลิก', 'บันทึกเหตุผล', 'Admin อนุมัติคำขอยกเลิก');
  if (reason === null) return;
  const patch = {
    status: 'cancelled',
    updated_by: currentStaffId(),
    admin_record_reason: appendLeaveAdminReason(row, 'อนุมัติยกเลิก', reason)
  };
  const { error } = await sb.from('leave_requests').update(patch).eq('id', id);
  if (error) return showToast(friendlyDbError(error));
  await loadAllData(); renderPage(); showToast('อนุมัติการยกเลิกแล้ว');
}
async function rejectCancelLeave(id) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้นที่ไม่อนุมัติการยกเลิกได้');
  const row = state.leaves.find(x => String(x.id) === String(id));
  if (!row) return showToast('ไม่พบรายการนี้');
  if (!isLeaveCancellationRequested(row)) return showToast('รายการนี้ไม่ได้อยู่ในสถานะรออนุมัติยกเลิก');
  const noun = row.type === 'ไม่รับเวร' ? 'รายการไม่รับเวร' : 'รายการลา';
  if (!(await confirmDialog(`ยืนยันไม่อนุมัติการยกเลิก${noun}นี้? ระบบจะเปลี่ยนสถานะกลับเป็น active`, 'ไม่อนุมัติการยกเลิก'))) return;
  const reason = await promptDialog('เหตุผล/หมายเหตุสำหรับการไม่อนุมัติยกเลิก', 'บันทึกเหตุผล', 'Admin ไม่อนุมัติคำขอยกเลิก');
  if (reason === null) return;
  const patch = {
    status: 'active',
    updated_by: currentStaffId(),
    admin_record_reason: appendLeaveAdminReason(row, 'ไม่อนุมัติยกเลิก', reason)
  };
  const { error } = await sb.from('leave_requests').update(patch).eq('id', id);
  if (error) return showToast(friendlyDbError(error));
  await loadAllData(); renderPage(); showToast('ไม่อนุมัติการยกเลิก รายการกลับมา active แล้ว');
}
async function deleteLeave(id) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้นที่ลบทิ้งได้');
  if (!(await confirmDialog('ลบทิ้งคือการลบ record ออกจากฐานข้อมูล ไม่ใช่การอนุมัติยกเลิกตามขั้นตอน ต้องการลบทิ้งจริงใช่ไหม?', 'ยืนยันลบทิ้งจริง'))) return;
  const { error } = await sb.from('leave_requests').delete().eq('id', id);
  if (error) return showToast(friendlyDbError(error));
  state.editingLeaveId = null;
  await loadAllData(); renderPage(); showToast('ลบทิ้งแล้ว');
}
async function saveActivity(form) {
  const fd = new FormData(form);
  const participants = Array.from(form.querySelectorAll('input[name="participant_ids"]:checked')).map(o => o.value);
  const row = {
    title: String(fd.get('title') || '').trim(),
    event_type: fd.get('event_type'),
    start_date: fd.get('start_date'),
    end_date: fd.get('end_date'),
    start_time: fd.get('start_time') || null,
    end_time: fd.get('end_time') || null,
    location: String(fd.get('location') || '').trim(),
    note: String(fd.get('note') || '').trim(),
    owner_id: fd.get('owner_id') || currentStaffId(),
    participant_ids: participants,
    updated_by: currentStaffId()
  };
  const requiredMissing = [];
  if (!row.title) requiredMissing.push('รายละเอียดกิจกรรม');
  if (!row.event_type) requiredMissing.push('ประเภท');
  if (!row.location) requiredMissing.push('สถานที่');
  if (!row.start_date) requiredMissing.push('วันที่เริ่ม');
  if (!row.end_date) requiredMissing.push('วันที่สิ้นสุด');
  if (!row.start_time) requiredMissing.push('เวลาเริ่ม');
  if (!row.end_time) requiredMissing.push('เวลาสิ้นสุด');
  if (!row.owner_id) requiredMissing.push('ผู้รับผิดชอบ');
  if (row.event_type === 'ออกหน่วย' && !participants.length) requiredMissing.push('ผู้เข้าร่วมสำหรับออกหน่วย');
  if (requiredMissing.length) return showToast('กรุณากรอก/เลือกให้ครบ ยกเว้นเอกสารแนบ: ' + requiredMissing.join(', '));
  if (row.end_date < row.start_date) return showToast('วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่ม');
  if (row.start_date === row.end_date && row.end_time <= row.start_time) return showToast('เวลาสิ้นสุดต้องมากกว่าเวลาเริ่ม');
  const file = fd.get('file');
  try { if (file && file.size) row.attachment_path = await uploadFile(file, 'activities'); }
  catch (err) { return showToast('อัปโหลดไฟล์แนบไม่สำเร็จ: ' + err.message); }
  const id = state.editingActivityId;
  const res = id ? await sb.from('activity_events').update(row).eq('id', id) : await sb.from('activity_events').insert({ ...row, created_by: currentStaffId() });
  if (res.error) return showToast(friendlyDbError(res.error));
  state.editingActivityId = null;
  await loadAllData(); renderPage(); showToast('บันทึกกิจกรรมแล้ว');
}
async function deleteActivity(id) {
  if (!(await confirmDialog('ลบกิจกรรมนี้?'))) return;
  const { error } = await sb.from('activity_events').delete().eq('id', id);
  if (error) return showToast(error.message);
  await loadAllData(); renderPage(); showToast('ลบแล้ว');
}
async function saveHrCheck(form) {
  const fd = new FormData(form);
  const leaveId = form.dataset.leaveId;
  const existing = state.hrChecks.find(x => x.leave_request_id === leaveId);
  const row = { leave_request_id: leaveId, status: fd.get('status'), hr_reported_date: fd.get('hr_reported_date') || null, note: fd.get('note'), checked_by: currentStaffId(), checked_at: new Date().toISOString() };
  const res = existing ? await sb.from('hr_checks').update(row).eq('id', existing.id) : await sb.from('hr_checks').insert(row);
  if (res.error) return showToast(res.error.message);
  await loadAllData(); renderPage(); showToast('บันทึก HR แล้ว');
}
async function revertHrCheck(id) {
  if (!(await confirmDialog('ย้อนกลับรายการนี้ให้กลับไปตรวจสอบ HR ใหม่?'))) return;
  const { error } = await sb.from('hr_checks').update({ status:'รอตรวจสอบ', checked_by: currentStaffId(), checked_at: new Date().toISOString(), note:'ย้อนกลับให้ตรวจสอบใหม่' }).eq('id', id);
  if (error) return showToast(error.message);
  await loadAllData(); renderPage(); showToast('ย้อนกลับแล้ว');
}

function handleDragStart(e) { const chip = e.target.closest('[data-drag-staff]'); if (chip) e.dataTransfer.setData('staffId', chip.dataset.dragStaff); }
function handleDragOver(e) { const slot = e.target.closest('[data-drop-slot]'); if (slot) { e.preventDefault(); slot.classList.add('drag-over'); } }
function handleDragLeave(e) { const slot = e.target.closest('[data-drop-slot]'); if (slot) slot.classList.remove('drag-over'); }
function handleDrop(e) {
  const slotEl = e.target.closest('[data-drop-slot]');
  if (!slotEl) return;
  e.preventDefault();
  slotEl.classList.remove('drag-over');

  const staffId = e.dataTransfer?.getData('staffId');
  const slotId = slotEl.dataset.dropSlot;
  if (!staffId || !slotId) return;

  const target = findDraftSlot(slotId);
  if (!target) return;
  if (target.is_locked) return showToast('ช่องนี้ล็อกอยู่');
  if (isRosterDropBlocked(target)) return showToast('ช่องนี้เป็นวันหยุด/WEEKEND ที่ปิดไว้ จึงไม่รับการลากวาง');

  const currentAssignments = cloneRosterAssignmentsForDraft();
  const targetForValidation = currentAssignments.find(x => (x.id || x._temp_id) === slotId) || target;
  if (!canStaffWorkSlot(staffId, targetForValidation, currentAssignments)) {
    if (isConsecutiveRestrictedDuty(targetForValidation?.duty_code) && hasAdjacentDuty(staffId, targetForValidation.duty_date, currentAssignments, targetForValidation)) return showToast('คนนี้มีเวร ชบด ติดกับวันก่อน/วันถัดไปแล้ว กรุณาเลือกคนอื่น');
    return showToast('คนนี้ติดลา/ไม่รับเวร หรือประเภทไม่ตรงกับเวร');
  }

  const scrollSnapshot = captureRosterScroll(slotEl);
  updateDraftSlot(slotId, { staff_id: staffId }, currentAssignments);
  renderPage();
  restoreRosterScroll(scrollSnapshot);
}
function captureRosterScroll(slotEl) {
  const wrap = slotEl?.closest('.table-wrap');
  const staffPool = document.querySelector('.staff-pool');
  return {
    windowX: window.scrollX,
    windowY: window.scrollY,
    wrapLeft: wrap ? wrap.scrollLeft : 0,
    wrapTop: wrap ? wrap.scrollTop : 0,
    poolTop: staffPool ? staffPool.scrollTop : 0
  };
}
function restoreRosterScroll(snapshot) {
  requestAnimationFrame(() => {
    window.scrollTo(snapshot.windowX || 0, snapshot.windowY || 0);
    const wrap = document.querySelector('.roster-board .table-wrap');
    if (wrap) {
      wrap.scrollLeft = snapshot.wrapLeft || 0;
      wrap.scrollTop = snapshot.wrapTop || 0;
    }
    const staffPool = document.querySelector('.staff-pool');
    if (staffPool) staffPool.scrollTop = snapshot.poolTop || 0;
  });
}
function cloneDeepPlain(value) {
  try { return structuredClone(value || []); }
  catch (err) { return JSON.parse(JSON.stringify(value || [])); }
}
function cloneRosterAssignmentsForDraft() {
  const source = state.rosterDraft?.monthKey === state.monthKey ? state.rosterDraft.assignments : getAssignmentsForMonth(state.monthKey);
  return cloneDeepPlain(source || []);
}
function findDraftSlot(id) { const a = getAssignmentsForMonth(state.monthKey) || []; return a.find(x => (x.id || x._temp_id) === id); }
function isRosterDropBlocked(slot) {
  if (!slot) return true;
  if (slot.is_locked || slot.is_closed || slot.closed || slot.disabled) return true;
  const allowed = allowedDutyCodesForDate(slot.duty_date || '') || [];
  return !allowed.includes(slot.duty_code);
}
function updateDraftSlot(id, patch, clonedAssignments = null) {
  const assignments = clonedAssignments || cloneRosterAssignmentsForDraft();
  const idx = assignments.findIndex(x => (x.id || x._temp_id) === id);
  if (idx < 0) return false;
  assignments[idx] = { ...assignments[idx], ...patch };
  state.rosterDraft = { monthKey: state.monthKey, assignments };
  return true;
}
function rebalanceRosterAfterManualChange(changedSlotId) {
  if (!state.rosterDraft || state.rosterDraft.monthKey !== state.monthKey) return;
  const assignments = state.rosterDraft.assignments || [];
  const changed = assignments.find(x => (x.id || x._temp_id) === changedSlotId);
  if (!changed?.staff_id) return;
  // ปรับสมดุลแบบไม่ลบสิ่งที่ Admin เพิ่งวาง: ดูช่องว่าง/ช่องที่ยังไม่ล็อก แล้วเติมคนที่ภาระรวมต่ำก่อน
  const counts = calcFairness(assignments.filter(x => x.staff_id));
  assignments.forEach(slot => {
    if (slot.is_locked || slot.staff_id) return;
    const candidates = state.staff
      .filter(s => isRosterEnabled(s) && supportsRequiredRole(s, slot.required_role))
      .filter(s => !activeLeaveRecordOn(s.id, slot.duty_date))
      .filter(s => !hasSameDayDuty(s.id, slot.duty_date, assignments, slot))
      .filter(s => !hasAdjacentDuty(s.id, slot.duty_date, assignments, slot));
    candidates.sort((a,b) => {
      const ca = counts[a.id] || { total:0, hours:0, pay:0, weekend:0 };
      const cb = counts[b.id] || { total:0, hours:0, pay:0, weekend:0 };
      return ((ca.pay||0)-(cb.pay||0)) || ((ca.hours||0)-(cb.hours||0)) || ((ca.weekend||0)-(cb.weekend||0)) || ((ca.total||0)-(cb.total||0)) || compareStaffOrder(a,b);
    });
    if (candidates[0]) {
      slot.staff_id = candidates[0].id;
      const dm = dutyMetrics(slot, candidates[0].id);
      const c = counts[candidates[0].id] = counts[candidates[0].id] || { total:0, hours:0, pay:0, weekend:0 };
      c.total++; c.hours = (c.hours||0)+dm.hours; c.pay = (c.pay||0)+dm.pay;
      if (isWeekend(slot.duty_date) || isHolidayDate(slot.duty_date)) c.weekend = (c.weekend||0)+1;
    }
  });
}

function autoAssignRoster() {
  if (!state.rosterDraft || state.rosterDraft.monthKey !== state.monthKey) state.rosterDraft = { monthKey: state.monthKey, assignments: generateEmptyAssignments(state.monthKey) };
  const assignments = state.rosterDraft.assignments;
  const counts = calcFairness(assignments.filter(x => x.staff_id));
  let blockedByConsecutive = 0;
  let unfilled = 0;
  assignments.forEach(slot => {
    if (slot.is_locked || slot.staff_id) return;
    const wk = weekKeyOf(slot.duty_date);
    const baseCandidates = state.staff.filter(s => isRosterEnabled(s) && supportsRequiredRole(s, slot.required_role) && !activeLeaveRecordOn(s.id, slot.duty_date) && !hasSameDayDuty(s.id, slot.duty_date, assignments, slot));
    const candidates = baseCandidates.filter(s => !hasAdjacentDuty(s.id, slot.duty_date, assignments, slot));
    if (!candidates.length && baseCandidates.length) blockedByConsecutive++;
    candidates.sort((a,b) => {
      const ca = counts[a.id] || { total:0, weekend:0, hours:0, weekCounts:{} };
      const cb = counts[b.id] || { total:0, weekend:0, hours:0, weekCounts:{} };
      return ((ca.pay || 0) - (cb.pay || 0)) || (ca.hours - cb.hours) || ((ca.weekCounts[wk]||0) - (cb.weekCounts[wk]||0)) || (ca.weekend - cb.weekend) || (ca.total - cb.total);
    });
    if (candidates[0]) {
      slot.staff_id = candidates[0].id;
      counts[candidates[0].id] = counts[candidates[0].id] || { total:0, mon:0, fri:0, weekend:0, weekday:0, hours:0, weekCounts:{} };
      const c = counts[candidates[0].id];
      c.total++;
      const dm = dutyMetrics(slot, candidates[0].id);
      c.hours += dm.hours;
      c.units = (c.units || 0) + dm.units;
      c.pay = (c.pay || 0) + dm.pay;
      const wk2 = weekKeyOf(slot.duty_date); c.weekCounts[wk2] = (c.weekCounts[wk2] || 0) + 1;
      if (isWeekend(slot.duty_date) || isHolidayDate(slot.duty_date)) c.weekend++; else c.weekday++;
    } else {
      unfilled++;
    }
  });
  if (unfilled) showToast(`Auto Assign แล้ว แต่เหลือ ${unfilled} ช่องที่ยังจัดไม่ได้ เพราะติดเงื่อนไขลา/ประเภทเวร/ห้าม ชบด ติดกัน`);
  else showToast('Auto Assign แล้ว โดยกันไม่ให้ ชบด1/ชบด2/ชบด3 ติดกัน ส่วน ช4 จัดติดกันได้ตามปกติ');
}
function hasSameDayDuty(staffId, date, assignments = [], excludeSlot = null) {
  const ex = excludeSlot ? (excludeSlot.id || excludeSlot._temp_id) : null;
  const inDraft = (assignments || []).some(a => a.staff_id === staffId && a.duty_date === date && (!ex || (a.id || a._temp_id) !== ex));
  const inSaved = state.rosterAssignments.some(a => a.staff_id === staffId && a.duty_date === date && (!ex || (a.id || a._temp_id) !== ex));
  return inDraft || inSaved;
}
function isConsecutiveRestrictedDuty(code) { return ['ชบด1','ชบด2','ชบด3'].includes(String(code || '')); }
function hasAdjacentDuty(staffId, date, assignments = [], excludeSlot = null) {
  if (excludeSlot && !isConsecutiveRestrictedDuty(excludeSlot.duty_code)) return false;
  const d = parseDate(date);
  const prev = new Date(d); prev.setDate(d.getDate() - 1);
  const next = new Date(d); next.setDate(d.getDate() + 1);
  const prevStr = toDateInput(prev), nextStr = toDateInput(next);
  return hasRestrictedDutyOnDate(staffId, prevStr, assignments, excludeSlot) || hasRestrictedDutyOnDate(staffId, nextStr, assignments, excludeSlot);
}
function hasDutyOnDate(staffId, date, assignments = [], excludeSlot = null) {
  const ex = excludeSlot ? (excludeSlot.id || excludeSlot._temp_id) : null;
  const inDraft = (assignments || []).some(a => a.staff_id === staffId && a.duty_date === date && (!ex || (a.id || a._temp_id) !== ex));
  const inSaved = state.rosterAssignments.some(a => a.staff_id === staffId && a.duty_date === date && (!ex || (a.id || a._temp_id) !== ex));
  return inDraft || inSaved;
}
function hasRestrictedDutyOnDate(staffId, date, assignments = [], excludeSlot = null) {
  const ex = excludeSlot ? (excludeSlot.id || excludeSlot._temp_id) : null;
  const isMatch = a => a && String(a.staff_id) === String(staffId) && normalizeDateKey(a.duty_date) === date && isConsecutiveRestrictedDuty(a.duty_code) && (!ex || (a.id || a._temp_id) !== ex);
  return (assignments || []).some(isMatch) || (state.rosterAssignments || []).some(isMatch);
}
function canStaffWorkSlot(staffId, slot, assignments = getAssignmentsForMonth(state.monthKey)) {
  const s = state.staff.find(x => x.id === staffId);
  if (!isRosterEnabled(s)) return false;
  if (!supportsRequiredRole(s, slot.required_role)) return false;
  const blocked = !!activeLeaveRecordOn(staffId, slot.duty_date);
  if (blocked) return false;
  if (hasSameDayDuty(staffId, slot.duty_date, assignments, slot)) return false;
  if (isConsecutiveRestrictedDuty(slot?.duty_code) && hasAdjacentDuty(staffId, slot.duty_date, assignments, slot)) return false;
  return true;
}
function adjacentDutyPenalty(staffId, date, assignments) {
  return hasAdjacentDuty(staffId, date, assignments) ? 1 : 0;
}
function isWeekend(date) { const d = parseDate(date).getDay(); return d === 0 || d === 6; }

async function clearRosterMonth() {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const key = state.monthKey;
  if (!(await confirmDialog(`ล้างตารางเวรเดือน ${key} ทั้งหมดหรือไม่?`, 'ยืนยันล้างข้อมูล'))) return;
  const { y, m } = getMonthRange(key);
  const month = state.rosterMonths.find(x => x.year === y && x.month === m);
  if (month?.id) {
    const delA = await sb.from('roster_assignments').delete().eq('roster_month_id', month.id);
    if (delA.error) return showToast(friendlyDbError(delA.error));
    const delM = await sb.from('roster_months').delete().eq('id', month.id);
    if (delM.error) return showToast(friendlyDbError(delM.error));
  }
  state.rosterDraft = null;
  await loadAllData();
  renderPage();
  showToast('ล้างตารางเวรเดือนนี้แล้ว');
}

async function clearMonthlyPositions() {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const key = state.positionMonthKey || state.monthKey;
  if (!(await confirmDialog(`ล้างแผนตำแหน่งรายเดือน ${key} ทั้งหมดหรือไม่?`, 'ยืนยันล้างข้อมูล'))) return;
  const { start, end } = getMonthRange(key);
  const del = await sb.from('daily_positions').delete().gte('work_date', start).lte('work_date', end);
  if (del.error) return showToast(friendlyDbError(del.error));
  const st = await sb.from('daily_position_day_status').delete().gte('work_date', start).lte('work_date', end);
  if (st.error) return showToast(friendlyDbError(st.error));
  state.monthPositionDraft = null;
  await loadAllData();
  renderPage();
  showToast('ล้างแผนตำแหน่งเดือนนี้แล้ว');
}

async function saveRosterDraft(status='draft') {
  if (!state.rosterDraft || !state.rosterDraft.assignments.length) return showToast('ยังไม่มีร่างตาราง');
  const { y, m } = getMonthRange(state.monthKey);
  let month = state.rosterMonths.find(x => x.year === y && x.month === m);
  const monthPayload = { year: y, month: m, status, updated_by: currentStaffId() };
  if (!month) {
    const { data, error } = await sb.from('roster_months').insert({ ...monthPayload, created_by: currentStaffId() }).select().single();
    if (error) return showToast(error.message);
    month = data;
  } else {
    const { error } = await sb.from('roster_months').update(monthPayload).eq('id', month.id);
    if (error) return showToast(error.message);
  }
  const rows = state.rosterDraft.assignments.map(a => {
    const row = { roster_month_id: month.id, duty_date: a.duty_date, duty_code: a.duty_code, required_role: a.required_role, staff_id: a.staff_id, is_locked: !!a.is_locked, updated_by: currentStaffId() };
    if (a.id) row.id = a.id;
    return row;
  });
  const { error } = await sb.from('roster_assignments').upsert(rows, { onConflict: 'roster_month_id,duty_date,duty_code' });
  if (error) return showToast(friendlyDbError(error));
  state.rosterDraft = null;
  await loadAllData(); renderPage(); showToast(status === 'published' ? 'ประกาศตารางแล้ว' : status === 'locked' ? 'ล็อกตารางแล้ว' : 'บันทึกร่างแล้ว');
}

async function savePositions() {
  const date = $('positionDateInput')?.value || state.positionDate || todayStr();
  if (!canManagePositions(date)) return showToast('เฉพาะ Admin หรืออินชาร์จประจำเดือนนี้เท่านั้น');
  const selects = Array.from(document.querySelectorAll('[data-position-row]'));
  const rows = selects.map(sel => {
    const code = sel.dataset.positionCode || 'รอตรวจสอบ';
    const base = positionTemplateByCode(code, date) || {};
    return {
      work_date: date,
      position_code: code,
      zone: sel.dataset.positionZone || base.zone || 'รอตรวจสอบ',
      break_time: sel.dataset.positionBreak || base.break_time || '-',
      main_rule: sel.dataset.positionRule || base.main_rule || '',
      job_desc: sel.dataset.positionJob || base.job_desc || '',
      staff_id: sel.value || null,
      updated_by: currentStaffId()
    };
  }).filter(r => r.position_code);
  const del = await sb.from('daily_positions').delete().eq('work_date', date);
  if (del.error) return showToast(friendlyDbError(del.error));
  const { error } = rows.length ? await sb.from('daily_positions').insert(rows) : { error:null };
  if (error) return showToast(friendlyDbError(error));
  await sb.from('daily_position_day_status').upsert({ work_date: date, month_key: date.slice(0,7), status: 'draft', updated_by: currentStaffId() }, { onConflict:'work_date' });
  await loadAllData(); renderPage(); showToast('บันทึกตำแหน่งรายวันแล้ว');
}
async function publishPositionsForDay() {
  const date = $('positionDateInput')?.value || state.positionDate || todayStr();
  if (!canManagePositions(date)) return showToast('เฉพาะ Admin หรืออินชาร์จประจำเดือนนี้เท่านั้น');
  const { error } = await sb.from('daily_position_day_status').upsert({ work_date: date, month_key: date.slice(0,7), status: 'published', published_by: currentStaffId(), published_at: new Date().toISOString(), updated_by: currentStaffId() }, { onConflict:'work_date' });
  if (error) return showToast(friendlyDbError(error));
  await loadAllData(); renderPage(); showToast('ประกาศตารางตำแหน่งวันนี้แล้ว');
}
async function saveMonthlyPositions() {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const key = state.positionMonthKey || state.monthKey;
  if (!state.monthPositionDraft || state.monthPositionDraft.monthKey !== key) state.monthPositionDraft = buildMonthlyPositionDraft(key);
  const rows = state.monthPositionDraft.rows;
  const { start, end } = getMonthRange(key);
  // V22: ลบข้อมูลเดือนนั้นก่อน แล้ว insert แถวที่เห็นในหน้า draft จริง ๆ เพื่อไม่ให้หลังบันทึกกลายเป็นอีกชุดจากข้อมูลเก่าที่ค้างอยู่
  const del = await sb.from('daily_positions').delete().gte('work_date', start).lte('work_date', end);
  if (del.error) return showToast(friendlyDbError(del.error));
  const ins = rows.length ? await sb.from('daily_positions').insert(rows) : { error:null };
  if (ins.error) return showToast(friendlyDbError(ins.error));
  const dates = [...new Set(rows.map(r => r.work_date))];
  const statusRows = dates.map(date => ({ work_date: date, month_key: key, status: 'draft', updated_by: currentStaffId() }));
  const st = statusRows.length ? await sb.from('daily_position_day_status').upsert(statusRows, { onConflict:'work_date' }) : { error:null };
  if (st.error) return showToast(friendlyDbError(st.error));
  state.monthPositionDraft = { monthKey:key, rows };
  await loadAllData();
  state.monthPositionDraft = null;
  renderPage(); showToast('บันทึกแผนตำแหน่งรายเดือนแล้ว ข้อมูลหลังบันทึกจะตรงกับร่างที่เห็นก่อนกดบันทึก');
}
function autoAssignPositions() {
  const date = $('positionDateInput')?.value || state.positionDate || todayStr();
  if (!canManagePositions(date)) return showToast('เฉพาะ Admin หรืออินชาร์จประจำเดือนนี้เท่านั้น');
  const selects = Array.from(document.querySelectorAll('[data-position-row]'));
  const used = new Set(selects.map(s => s.value).filter(Boolean));
  const existing = state.positions.filter(x => x.work_date?.startsWith(date.slice(0,7)) && x.staff_id);
  const counts = {};
  existing.forEach(x => {
    counts[x.staff_id] = counts[x.staff_id] || { total:0, byCode:{} };
    counts[x.staff_id].total++;
    counts[x.staff_id].byCode[x.position_code] = (counts[x.staff_id].byCode[x.position_code] || 0) + 1;
  });
  const participants = new Set(outingParticipants(date));
  selects.forEach(sel => {
    if (sel.value) return;
    const code = sel.dataset.positionCode || 'รอตรวจสอบ';
    const row = { code, position_code: code, main_rule: sel.dataset.positionRule || '', zone: sel.dataset.positionZone || '' };
    let pool = dailyWorkingStaff(date);
    if (hasOuting(date)) {
      const isOuting = String(row.zone).includes('ออกหน่วย');
      pool = pool.filter(s => isOuting ? participants.has(s.id) : !participants.has(s.id));
    }
    const candidates = pool.filter(s => !used.has(s.id) && (code === 'รอตรวจสอบ' || positionCandidateOk(s, row, date)));
    candidates.sort((a,b) => ((counts[a.id]?.byCode?.[code] || 0) - (counts[b.id]?.byCode?.[code] || 0)) || ((counts[a.id]?.total || 0) - (counts[b.id]?.total || 0)) || compareStaffOrder(a,b));
    if (candidates[0]) { sel.value = candidates[0].id; used.add(candidates[0].id); }
  });
  showToast(hasOuting(date) ? 'จัดตำแหน่งออกหน่วยจากผู้เข้าร่วม และจัดคนที่เหลือเข้าห้อง Blood Bank แล้ว' : 'จัดตำแหน่งรายวันอัตโนมัติแล้ว');
}
async function saveIncharge() {
  const date = $('positionDateInput')?.value || todayStr();
  const month_key = date.slice(0,7);
  const staff_id = $('inchargeSelect')?.value || null;
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const { error } = await sb.from('monthly_incharges').upsert({ month_key, staff_id, updated_by: currentStaffId() }, { onConflict:'month_key' });
  if (error) return showToast(error.message);
  await loadAllData(); renderPage(); showToast('บันทึกอินชาร์จประจำเดือนแล้ว');
}
async function saveHoliday(form) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const fd = new FormData(form);
  const row = { holiday_date: fd.get('holiday_date'), title: fd.get('title'), updated_by: currentStaffId() };
  const { error } = await sb.from('public_holidays').upsert(row, { onConflict:'holiday_date' });
  if (error) return showToast(friendlyDbError(error));
  state.rosterDraft = null;
  await loadAllData(); renderPage(); showToast('บันทึกวันหยุดราชการแล้ว');
}
async function checkIn() {
  const pos = await getGps();
  if (!pos.ok) return showGpsHelp(pos.message);
  if (!isInsideGeofence(pos) && CFG.GEOFENCE?.enabled) return showGpsHelp('ไม่ได้อยู่ในพื้นที่โรงพยาบาล');
  const proxyOptions = selfPaidDutyProxyOptions(todayStr());
  let staffIdToLog = currentStaffId();
  let proxyText = '';
  if (!state.rosterAssignments.some(x => x.duty_date === todayStr() && x.staff_id === currentStaffId()) && proxyOptions.length) {
    const pick = proxyOptions[0];
    staffIdToLog = pick.assignment.staff_id;
    proxyText = ` | ลงชื่อแทนโดย ${staffNick(currentStaffId())} จากรายการขายเวรแบบกำหนดจำนวนเงินเอง request:${pick.request.id}`;
  }
  const device = (navigator.userAgent + proxyText).slice(0, 250);
  const { error } = await sb.from('attendance_logs').insert({ staff_id: staffIdToLog, duty_date: todayStr(), check_in_at: new Date().toISOString(), lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, device });
  if (error) return showToast(error.message);
  const alreadyRequested = (state.otRequests || []).some(r => String(r.staff_id) === String(staffIdToLog) && normalizeDateKey(r.work_date) === todayStr() && String(r.reason || '').includes('ยืนยันอยู่เวร'));
  if (!alreadyRequested) {
    const isIncharge = String(currentInchargeForMonth(todayStr().slice(0,7))) === String(staffIdToLog);
    const otRow = { staff_id: staffIdToLog, work_date: todayStr(), end_time: '', reason: 'ยืนยันอยู่เวรตามตาราง', note: isIncharge ? 'ระบบคิด OT อินชาร์จประจำเดือน 8 ชั่วโมงอัตโนมัติ' : 'สร้างจากส่วนที่ 1 ยืนยันอยู่เวร', status: 'รออนุมัติ', lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, device };
    const ot = await sb.from('ot_requests').insert(otRow);
    if (ot.error) showToast(`ลงชื่อสำเร็จ แต่สร้างรายการ OT ไม่สำเร็จ: ${ot.error.message}`, { tone:'error' });
  }
  await loadAllData(); renderPage();
  showToast(proxyText ? 'ยืนยันวันอยู่เวรแทนเจ้าของเวรเดิมและส่งรายการ OT แล้ว' : 'ยืนยันวันอยู่เวรและส่งรายการ OT แล้ว');
}
async function saveOtRequest(form) {
  const pos = await getGps();
  if (!pos.ok) return showGpsHelp(pos.message);
  if (!isInsideGeofence(pos) && CFG.GEOFENCE?.enabled) return showGpsHelp('ไม่ได้อยู่ในพื้นที่โรงพยาบาล');
  const fd = new FormData(form);
  const row = { staff_id: currentStaffId(), work_date: fd.get('work_date'), end_time: fd.get('end_time'), reason: fd.get('reason'), note: fd.get('note'), status: 'รออนุมัติ', lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, device: navigator.userAgent.slice(0, 250) };
  const { error } = await sb.from('ot_requests').insert(row);
  if (error) return showToast(error.message);
  await loadAllData(); renderPage(); showToast('ส่งคำขอ OT เพิ่มแล้ว');
}
async function updateOtStatus(id, status) {
  const { error } = await sb.from('ot_requests').update({ status, reviewed_by: currentStaffId(), reviewed_at: new Date().toISOString() }).eq('id', id);
  if (error) return showToast(error.message);
  await loadAllData(); renderPage(); showToast('อัปเดต OT แล้ว');
}
function showGpsHelp(message) {
  showModal(`<div class="modal-status-icon error">!</div><h2>แจ้งเตือน</h2>
    <p class="modal-message">${escapeHtml(message || 'ไม่ได้อยู่ในพื้นที่โรงพยาบาล')}</p>`);
}
function getGps() {
  // V172: ยกเลิกการใช้ตำแหน่งแล้ว ให้ submit ต่อได้ทันทีโดยไม่เรียก browser permission
  return Promise.resolve({ ok:true, lat:null, lng:null, accuracy:null, locationBypassed:true });
}
function gpsErrorMessage(err) {
  return 'ระบบยกเลิกการตรวจตำแหน่งแล้ว';
}
function isInsideGeofence(pos) {
  // V172: bypass geofence ทุกกรณี เพื่อไม่บล็อกการลงชื่ออยู่เวร/ขอ OT
  return true;
}
function distanceMeters(lat1, lon1, lat2, lon2) {
  const R=6371000, toRad=x=>x*Math.PI/180;
  const dLat=toRad(lat2-lat1), dLon=toRad(lon2-lon1);
  const a=Math.sin(dLat/2)**2 + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)**2;
  return R*2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}



async function saveProfileChangeRequest(form) {
  const fd = new FormData(form);
  const field = fd.get('field_name');
  const newValue = String(fd.get('new_value') || '').trim();
  if (!['phone','login_name','nickname','full_name'].includes(field)) return showToast('เลือกข้อมูลที่ต้องการแก้ไขไม่ถูกต้อง');
  if (field === 'login_name' && !/^[a-zA-Z0-9._-]{1,30}$/.test(newValue)) return showToast('ชื่อผู้ใช้ควรเป็นอังกฤษ/ตัวเลข เช่น user หรือ gift123 หรือ 012345');
  if (!newValue) return showToast('กรุณากรอกข้อมูลใหม่');
  const oldValue = state.profile?.[field] || '';
  if (String(oldValue) === newValue) return showToast('ข้อมูลใหม่เหมือนข้อมูลเดิม');
  setBusy(true, 'กำลังส่งคำขอ');
  const { data, error } = await sb.rpc('submit_profile_change_request_v47', {
    p_field_name: field,
    p_new_value: newValue,
    p_note: fd.get('note') || null
  });
  setBusy(false);
  if (error) return showToast(friendlyDbError(error));
  form.reset();
  await loadAllData();
  if (data && !state.profileChangeRequests.some(r => r.id === data.id)) state.profileChangeRequests.unshift(data);
  renderPage(); showToast('ส่งคำขอให้ Admin แล้ว');
}
async function reviewProfileChangeRequest(id, status) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const req = state.profileChangeRequests.find(r => r.id === id);
  if (!req) return showToast('ไม่พบคำขอ');
  let note = '';
  if (status === 'rejected') {
    note = await promptDialog('เหตุผลที่ไม่อนุมัติ (ถ้ามี)', 'ไม่อนุมัติคำขอ') || '';
  }
  setBusy(true, 'กำลังบันทึกผลตรวจ');
  const { error } = await sb.rpc('review_profile_change_request_v47', {
    p_request_id: id,
    p_status: status,
    p_review_note: note || null
  });
  setBusy(false);
  if (error) return showToast(friendlyDbError(error));
  await loadProfile(); await loadAllData(); renderPage(); showToast(status === 'approved' ? 'อนุมัติและอัปเดตข้อมูลแล้ว' : 'บันทึกไม่อนุมัติแล้ว');
}

async function saveStaffUsers() {
  const rowsById = new Map();
  Array.from(document.querySelectorAll('[data-staff-row]')).forEach(tr => {
    const id = tr.dataset.staffRow;
    if (!id || rowsById.has(id)) return;
    const original = state.staff.find(s => String(s.id) === String(id)) || {};
    const get = field => tr.querySelector(`[data-field="${field}"]`)?.value;
    const valueOr = (field, fallback='') => {
      const v = get(field);
      return v === undefined ? fallback : v;
    };
    rowsById.set(id, {
      id,
      nickname: valueOr('nickname', original.nickname || '') || null,
      full_name: valueOr('full_name', original.full_name || '') || null,
      email: valueOr('email', original.email || '') || null,
      employee_code: valueOr('employee_code', original.employee_code || '') || null,
      phone: valueOr('phone', original.phone || '') || null,
      login_name: valueOr('login_name', original.login_name || '') || null,
      staff_color: valueOr('staff_color', original.staff_color || defaultStaffColor(original.nickname)) || null,
      staff_type: valueOr('staff_type', original.staff_type || '') || null,
      position: valueOr('position', original.position || '') || null,
      role: valueOr('role', original.role || 'staff') || 'staff',
      is_active: valueOr('is_active', original.is_active ? 'true' : 'false') === 'true',
      maternity_status: valueOr('maternity_status', original.maternity_status ? 'true' : 'false') === 'true',
      is_long_term_leave: valueOr('is_long_term_leave', original.is_long_term_leave ? 'true' : 'false') === 'true',
      roster_enabled: valueOr('roster_enabled', original.roster_enabled === false ? 'false' : 'true') !== 'false',
      daily_position_enabled: valueOr('daily_position_enabled', original.daily_position_enabled === false ? 'false' : 'true') !== 'false',
      position_training_status: valueOr('position_training_status', original.position_training_status || 'ใช้งานปกติ') || 'ใช้งานปกติ'
    });
  });
  const rows = Array.from(rowsById.values());
  if (!rows.length) return showToast('ไม่พบข้อมูลผู้ใช้งานให้บันทึก');
  const { error } = await sb.from('staff_profiles').upsert(rows, { onConflict: 'id' });
  if (error) return showToast(friendlyDbError(error));
  await loadAllData(); renderPage(); showToast('บันทึกผู้ใช้งานแล้ว');
}

async function saveNewStaff(form) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const fd = new FormData(form);
  const email = String(fd.get('email') || '').trim().toLowerCase();
  if (!requireMahidolEmail(email)) return showToast('ต้องใช้อีเมล @mahidol.ac.th');
  const row = {
    nickname: fd.get('nickname'),
    full_name: fd.get('full_name'),
    email,
    employee_code: fd.get('employee_code') || null,
    phone: fd.get('phone') || null,
    login_name: String(fd.get('login_name') || '').trim() || null,
    staff_color: fd.get('staff_color') || defaultStaffColor(fd.get('nickname')),
    staff_type: fd.get('staff_type') || null,
    position: fd.get('position') || null,
    role: fd.get('role') || 'staff',
    is_active: true,
    is_long_term_leave: false,
    roster_enabled: true,
    daily_position_enabled: false,
    position_training_status: 'น้องใหม่ / ยังไม่จัดอัตโนมัติ'
  };
  const { error } = await sb.from('staff_profiles').insert(row);
  if (error) return showToast(error.message);
  form.reset();
  await loadAllData(); renderPage(); showToast('เพิ่มผู้ใช้งานใหม่แล้ว ส่งลิงก์ตั้งรหัสผ่านได้เลย');
}

async function savePositionEligibility() {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const checks = Array.from(document.querySelectorAll('[data-eligibility]'));
  const rowMap = new Map();
  checks.forEach(cb => {
    rowMap.set(`${cb.dataset.staffId}|${cb.dataset.positionCode}`, {
      staff_id: cb.dataset.staffId,
      position_code: cb.dataset.positionCode,
      is_eligible: cb.checked,
      updated_by: currentStaffId()
    });
  });
  const rows = Array.from(rowMap.values());
  if (!rows.length) return showToast('ไม่มีข้อมูลสิทธิ์ตำแหน่งให้บันทึก');
  const { error } = await sb.from('daily_position_eligibility').upsert(rows, { onConflict: 'staff_id,position_code' });
  if (error) return showToast(error.message);
  await loadAllData(); renderPage(); showToast('บันทึกสิทธิ์ตำแหน่งรายวันแล้ว');
}
async function resetUserPassword(email) {
  if (!email) return showToast('ยังไม่มีอีเมลของผู้ใช้นี้');
  if (!(await confirmDialog(`ส่งลิงก์ reset password ไปที่ ${email}?`, 'ส่งลิงก์ตั้งรหัสผ่าน'))) return;
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: authRedirectUrl('recovery') });
  if (error) return showToast(error.message);
  showToast('ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว');
}

function showTradeModal(assignmentId, existingRequest=null) {
  const slot = getAssignmentsForMonth(state.monthKey).find(a => a.id === assignmentId) || state.rosterAssignments.find(a => a.id === assignmentId);
  if (!slot) return showToast('ไม่พบเวรนี้ กรุณารีเฟรชหน้า');
  const editing = !!existingRequest?.id;
  const possibleRequester = orderedStaff(state.staff.filter(s => isRosterEnabled(s)));
  const possibleReceiver = orderedStaff(state.staff.filter(s => isRosterEnabled(s) && s.id !== slot.staff_id));
  const requesterValue = editing ? existingRequest.requester_id : '';
  const receiverValue = editing ? existingRequest.receiver_id : '';
  const tradeTypeValue = 'ขายเวร';
  const rateValue = editing ? (existingRequest.rate_mode || 'receiver') : 'receiver';
  const customValue = editing && rateValue === 'custom' ? Number(existingRequest.amount_from || 0) : '';
  const myAmount = calculateShiftPayment(slot, slot.staff_id, slot.staff_id, 'ขายเวร', 'receiver').amount;
  const selectedToId = editing ? (existingRequest.to_assignment_id || '') : '';
  const otherDutyOptions = getAssignmentsForMonth(state.monthKey)
    .filter(a => a.staff_id && a.staff_id !== slot.staff_id)
    .map(a => `<option data-owner="${a.staff_id}" value="${a.id}" ${String(selectedToId)===String(a.id)?'selected':''}>${staffNick(a.staff_id)} — ${formatThaiDate(a.duty_date)} ${DUTY_LABEL[a.duty_code] || a.duty_code} (${dutyMetrics(a).pay.toLocaleString()} บ.)</option>`)
    .join('');
  const requesterControl = isAdmin()
    ? `<label class="wide">ผู้ขายเวร <select name="requester_id" id="tradeRequesterSelect" required><option value="">เลือกผู้ขายเวร</option>${possibleRequester.map(s => `<option value="${s.id}" ${String(requesterValue)===String(s.id)?'selected':''}>${escapeHtml(s.nickname || s.full_name)} (${escapeHtml(s.staff_type || '-')})</option>`).join('')}</select><span class="hint">Admin ต้องเลือกผู้ขายเวรเองทุกครั้ง ระบบจะไม่ใช้ชื่อ Admin เป็นผู้ขายเวรอัตโนมัติ และผู้ขายเวรต้องตรงกับเจ้าของเวรเดิม</span></label>`
    : `<input type="hidden" name="requester_id" value="${slot.staff_id}">`;
  showModal(`<h2>${editing ? 'แก้ไขคำขอขายเวร' : 'ขอขายเวร'}</h2><p class="hint">${formatThaiDate(slot.duty_date)} ${DUTY_LABEL[slot.duty_code] || slot.duty_code} • เจ้าของเวรเดิม ${staffPill(slot.staff_id)} • มูลค่าเวรเดิมประมาณ ${myAmount.toLocaleString()} บาท</p>
    <form id="dutyTradeForm" class="form-grid">
      <input type="hidden" name="from_assignment_id" value="${slot.id}">
      ${editing ? `<input type="hidden" name="trade_request_id" value="${existingRequest.id}">` : ''}
      ${requesterControl}
      <label>ประเภท <select name="trade_type" id="tradeTypeSelect"><option value="ขายเวร" selected>ขายเวร / เบิก OT ผ่าน HR</option></select><span class="hint">กรณีไม่คิดเงินหรือไม่ได้จ่ายกันเอง ให้ใช้จำนวนเงิน 0 บาท</span></label>
      <label>คนที่จะรับเวร <select name="receiver_id" id="tradeReceiverSelect" required><option value="">เลือกคน</option>${possibleReceiver.map(s => `<option value="${s.id}" ${String(receiverValue)===String(s.id)?'selected':''}>${escapeHtml(s.nickname || s.full_name)} (${escapeHtml(s.staff_type || '-')})</option>`).join('')}</select></label>
      <label id="tradeRateWrap">คิดเรท <select name="rate_mode"><option value="receiver" ${rateValue==='receiver'?'selected':''}>คำนวณอัตโนมัติ Cross-Rate ตามผู้รับเวร</option><option value="mt" ${rateValue==='mt'?'selected':''}>บังคับเรท MT</option><option value="kerk" ${rateValue==='kerk'?'selected':''}>บังคับเรทเคิก</option><option value="custom" ${rateValue==='custom'?'selected':''}>กำหนดจำนวนเงินเอง / 0 บาทได้</option></select><span class="hint">อัตโนมัติ: เคิก→MT ปรับชั่วโมงตามเรท, MT→เคิก ใช้ชั่วโมงจริง และแตงใช้ MT เฉพาะ ช3A/ช3B/ช4</span></label>
      <label id="tradeCustomWrap">จำนวนเงินกำหนดเอง <input name="custom_amount" type="number" min="0" step="1" value="${customValue}" placeholder="เช่น 0 หรือ 1000"></label>
      ${selfPaidTradeNotice()}<label class="wide">รายละเอียดข้อตกลง <textarea name="note" placeholder="เช่น เบิกผ่าน HR / ไม่คิดเงินใส่ 0 บาท / หมายเหตุเพิ่มเติม">${escapeHtml(existingRequest?.note || '')}</textarea></label>
      <button class="primary-btn wide" type="submit">${editing ? 'บันทึกการแก้ไข' : 'ส่งคำขอให้อีกฝ่ายยืนยัน'}</button>
    </form>`);
  updateTradeSwapVisibility();
}
function updateTradeSwapVisibility() {
  const rateWrap = document.getElementById('tradeRateWrap');
  const customWrap = document.getElementById('tradeCustomWrap');
  const wrap = document.getElementById('tradeSwapWrap');
  if (wrap) wrap.style.display = 'none';
  if (rateWrap) rateWrap.style.display = '';
  if (customWrap) customWrap.style.display = '';
  const sel = document.getElementById('tradeSwapSelect');
  if (sel) sel.value = '';
}
async function saveTradeRequest(form) {
  const fd = new FormData(form);
  const requestId = fd.get('trade_request_id') || '';
  const fromId = fd.get('from_assignment_id');
  const requesterId = isAdmin() ? fd.get('requester_id') : currentStaffId();
  const receiverId = fd.get('receiver_id');
  const from = getAssignmentsForMonth(state.monthKey).find(a => a.id === fromId) || state.rosterAssignments.find(a => a.id === fromId);
  const to = null;
  if (!from || !receiverId) return showToast('กรุณาเลือกผู้รับเวรให้ครบ');
  if (isAdmin() && !requesterId) return showToast('Admin ต้องเลือกผู้ขายเวรจาก Dropdown ก่อนบันทึก');
  if (!isAdmin() && String(from.staff_id) !== String(currentStaffId())) return showToast('ส่งคำขอได้เฉพาะเวรของตัวเอง');
  if (String(requesterId) !== String(from.staff_id)) return showToast('ผู้ขายเวรต้องตรงกับเจ้าของเวรเดิมของช่องนี้');
  if (String(receiverId) === String(requesterId)) return showToast('ผู้รับเวรต้องไม่ใช่คนเดียวกับผู้ขายเวร');
  const tradeType = 'ขายเวร';
  const rateMode = fd.get('rate_mode') || 'receiver';
  const custom = Number(fd.get('custom_amount') || 0);
  const paymentFrom = calculateShiftPayment(from, requesterId, receiverId, 'ขายเวร', rateMode);
  const amountFrom = rateMode === 'custom' ? custom : paymentFrom.amount;
  const amountTo = 0;
  const existing = requestId ? state.tradeRequests.find(x => String(x.id) === String(requestId)) : null;
  const row = {
    requester_id: requesterId, receiver_id: receiverId, from_assignment_id: fromId, to_assignment_id: null,
    trade_type: 'ขายเวร', rate_mode: rateMode, amount_from: amountFrom, amount_to: amountTo, amount_diff: 0,
    status: existing?.status || 'pending', note: fd.get('note') || null, updated_by: currentStaffId()
  };
  let error;
  if (requestId) {
    ({ error } = await sb.from('roster_trade_requests').update(row).eq('id', requestId));
  } else {
    ({ error } = await sb.from('roster_trade_requests').insert({ ...row, created_by: currentStaffId() }));
  }
  if (error) return showToast(friendlyDbError(error));
  closeModal(); await loadAllData(); renderPage(); showToast(requestId ? 'แก้ไขคำขอขายเวรแล้ว' : 'ส่งคำขอขายเวรแล้ว รออีกฝ่ายกดยืนยัน');
}
async function updateTradeStatus(id, status) {
  const { error } = await sb.from('roster_trade_requests').update({ status, updated_by: currentStaffId(), confirmed_at: status==='confirmed' ? new Date().toISOString() : null }).eq('id', id);
  if (error) return showToast(friendlyDbError(error));
  await loadAllData(); renderPage(); showToast(status === 'confirmed' ? 'ยืนยันคำขอแล้ว' : 'ปฏิเสธคำขอแล้ว');
}
function adminOverrideNote(note='') {
  const marker = '[Admin Override]';
  const raw = String(note || '').trim();
  if (raw.includes(marker)) return raw;
  const stamp = `${marker} ยืนยันแทนคู่กรณีโดย ${staffNick(currentStaffId())} เมื่อ ${new Date().toLocaleString('th-TH')}`;
  return raw ? `${raw}\n${stamp}` : stamp;
}
async function applyTradeRequest(id) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const r = state.tradeRequests.find(x => x.id === id);
  if (!r || !['pending','confirmed'].includes(r.status)) return showToast('คำขอนี้ยังไม่พร้อมให้บันทึก');
  const from = state.rosterAssignments.find(a => a.id === r.from_assignment_id);
  const to = null;
  if (!from) return showToast('ไม่พบเวรต้นทาง');
  const override = r.status === 'pending';
  if (override && !(await confirmDialog('ยืนยันรายการนี้แบบ Admin Override โดยไม่รอคู่กรณีตอบรับ?', 'Admin Override'))) return;

  const completedPatch = { status: 'completed', updated_by: currentStaffId(), confirmed_at: r.confirmed_at || new Date().toISOString() };
  if (override) completedPatch.note = adminOverrideNote(r.note);

  const updates = [];
  updates.push(sb.from('roster_assignments').update({ staff_id: r.receiver_id, updated_by: currentStaffId() }).eq('id', from.id));
  // v189: ระบบเหลือเฉพาะขายเวร จึงไม่สลับเวรจากข้อมูลเก่า แม้ข้อมูลเก่าจะมี to_assignment_id
  const results = await Promise.all(updates);
  const err = results.find(x => x.error)?.error;
  if (err) return showToast(friendlyDbError(err));
  const { error } = await sb.from('roster_trade_requests').update({ ...completedPatch, trade_type:'ขายเวร', to_assignment_id:null, amount_to:0, amount_diff:0 }).eq('id', id);
  if (error) return showToast(friendlyDbError(error));
  await loadAllData(); renderPage(); showToast(override ? 'Admin Override และบันทึกขายเวรแล้ว' : 'บันทึกขายเวรแล้ว');
}
function editTradeRequest(id) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const r = state.tradeRequests.find(x => String(x.id) === String(id));
  if (!r) return showToast('ไม่พบคำขอนี้');
  if (r.status === 'completed') return showToast('รายการที่บันทึกขายเวรแล้วไม่ควรแก้ไขย้อนหลัง ให้ลบ/สร้างรายการใหม่แทน');
  showTradeModal(r.from_assignment_id, r);
}
async function deleteTradeRequest(id) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const r = state.tradeRequests.find(x => String(x.id) === String(id));
  if (!r) return showToast('ไม่พบคำขอนี้');
  if (!(await confirmDialog(`ลบรายการขายเวร ของ ${staffNick(r.requester_id)} → ${staffNick(r.receiver_id)}?`, 'ลบรายการ'))) return;
  const { error } = await sb.from('roster_trade_requests').delete().eq('id', id);
  if (error) return showToast(friendlyDbError(error));
  await loadAllData(); renderPage(); showToast('ลบรายการแล้ว');
}

function staffOptions(selected='') { return orderedStaff(state.staff.filter(s => s.is_active)).map(s => `<option value="${s.id}" ${selected===s.id?'selected':''}>${escapeHtml(s.nickname || s.full_name)} (${escapeHtml(s.staff_type || '-')})</option>`).join(''); }
function daysBetween(start, end) { const out=[]; const d=parseDate(start); const e=parseDate(end); while(d<=e){ out.push(toDateInput(d)); d.setDate(d.getDate()+1); } return out; }
function exportTable(tableId, filename) { const table = document.getElementById(tableId); if (!table) return showToast('ไม่พบตารางสำหรับ Export'); const wb = XLSX.utils.table_to_book(table, { sheet: 'Sheet1' }); XLSX.writeFile(wb, filename); }
function exportScheduleExcel() { exportTable('scheduleTable', `Roster_${state.monthKey}.xlsx`); }
function auditActionLabel(a) {
  const action = String(a.action || '').toUpperCase();
  const table = a.table_name || '';
  if (table === 'auth' && action === 'LOGIN') return 'เข้าสู่ระบบ';
  if (table === 'auth' && action === 'LOGOUT') return 'ออกจากระบบ';
  if (action === 'INSERT') return 'เพิ่มข้อมูล';
  if (action === 'UPDATE') return 'แก้ไขข้อมูล';
  if (action === 'DELETE') return 'ลบข้อมูล';
  return a.action || '-';
}
function auditBadge(a) {
  const action = String(a.action || '').toUpperCase();
  if (action === 'LOGIN') return 'green';
  if (action === 'LOGOUT') return 'black';
  if (action === 'INSERT') return 'blue';
  if (action === 'UPDATE') return 'orange';
  if (action === 'DELETE') return 'red';
  return 'black';
}
function tableLabel(table) {
  return ({
    auth: 'ระบบ Login', staff_profiles: 'ผู้ใช้งานและสิทธิ์', leave_requests: 'แจ้งลา/ไม่รับเวร', activity_events: 'กิจกรรมหน่วยงาน',
    hr_checks: 'ตรวจสอบ HR', roster_months: 'สถานะตารางเวร', roster_assignments: 'ตารางเวร', daily_positions: 'ตารางตำแหน่งกลางวัน รายวัน',
    attendance_logs: 'ลงชื่อเข้าเวร', ot_requests: 'OT', public_holidays: 'วันหยุดราชการ', monthly_incharges: 'อินชาร์จประจำเดือน', daily_position_eligibility: 'สิทธิ์ตำแหน่งรายวัน', daily_position_day_status: 'ประกาศตำแหน่งรายวัน', roster_trade_requests: 'คำขอขายเวร'
  }[table] || table || '-');
}
function auditSummary(a) {
  const n = a.new_data || {}, o = a.old_data || {};
  if (a.table_name === 'auth') return `${auditActionLabel(a)} ${n.at ? 'เมื่อ ' + formatThaiDateTime(n.at) : ''}`;
  if (a.table_name === 'staff_profiles') return `${tableLabel(a.table_name)}: ${n.nickname || o.nickname || n.full_name || o.full_name || '-'}`;
  if (a.table_name === 'leave_requests') return `${tableLabel(a.table_name)}: ${staffNick(n.staff_id || o.staff_id)} ${n.type || o.type || ''} ${formatThaiDate(n.start_date || o.start_date)}-${formatThaiDate(n.end_date || o.end_date)}`;
  if (a.table_name === 'activity_events') return `${tableLabel(a.table_name)}: ${n.title || o.title || '-'}`;
  if (a.table_name === 'roster_assignments') return `${tableLabel(a.table_name)}: ${formatThaiDate(n.duty_date || o.duty_date)} ${DUTY_LABEL[n.duty_code || o.duty_code] || n.duty_code || o.duty_code || ''} → ${staffNick(n.staff_id || o.staff_id)}`;
  if (a.table_name === 'daily_positions') return `${tableLabel(a.table_name)}: ${formatThaiDate(n.work_date || o.work_date)} ${n.position_code || o.position_code || ''} → ${staffNick(n.staff_id || o.staff_id)}`;
  if (a.table_name === 'public_holidays') return `${tableLabel(a.table_name)}: ${formatThaiDate(n.holiday_date || o.holiday_date)} ${n.title || o.title || ''}`;
  if (a.table_name === 'daily_position_eligibility') return `${tableLabel(a.table_name)}: ${staffNick(n.staff_id || o.staff_id)} ${n.position_code || o.position_code || ''} = ${(n.is_eligible ?? o.is_eligible) ? 'เปิด' : 'ปิด'}`;
  if (a.table_name === 'daily_position_day_status') return `${tableLabel(a.table_name)}: ${formatThaiDate(n.work_date || o.work_date)} = ${n.status || o.status || '-'}`;
  if (a.table_name === 'roster_trade_requests') return `${tableLabel(a.table_name)}: ${staffNick(n.requester_id || o.requester_id)} → ${staffNick(n.receiver_id || o.receiver_id)} ขายเวร = ${tradeStatusLabel(n.status || o.status, n.id ? n : o)}`;
  return tableLabel(a.table_name);
}
function exportAuditExcel() {
  const data = getFilteredAuditLogs().map(a => ({ เวลา: a.created_at, ผู้ทำ: staffName(a.actor_id), เหตุการณ์: auditActionLabel(a), เมนู: tableLabel(a.table_name), รายละเอียด: auditSummary(a), record_id: a.record_id }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), 'Audit'); XLSX.writeFile(wb, `Audit_${todayStr()}.xlsx`);
}
function showAuditDetail(id) {
  const a = state.auditLogs.find(x => x.id === id);
  if (!a) return;
  showModal(`<h2>รายละเอียดประวัติ</h2><p><b>${escapeHtml(auditActionLabel(a))}</b> • ${escapeHtml(tableLabel(a.table_name))} • ${formatThaiDateTime(a.created_at)}</p><p>${escapeHtml(auditSummary(a))}</p><details><summary>ข้อมูลเทคนิคสำหรับตรวจสอบย้อนหลัง</summary><div class="grid grid-2"><div><h3>ก่อนแก้ไข</h3><pre>${escapeHtml(JSON.stringify(a.old_data, null, 2))}</pre></div><div><h3>หลังแก้ไข</h3><pre>${escapeHtml(JSON.stringify(a.new_data, null, 2))}</pre></div></div></details>`);
}


/* =========================================================
   V56 hotfix: login username, profile request visibility,
   no-duty limits, safer popups, mobile sidebar polish
   ========================================================= */

function showToast(msg, opts={}) {
  const text = String(msg || 'ดำเนินการเรียบร้อย');
  const errorWords = /(ไม่สำเร็จ|ผิดพลาด|error|กรุณา|ไม่ได้|ไม่พบ|สิทธิ์ไม่พอ|ล้มเหลว|ไม่ถูกต้อง|หมดอายุ|ไม่สมบูรณ์|ปฏิเสธ|denied|invalid|failed|ครบ\s*\d+\s*วัน)/i;
  const tone = opts.tone || (errorWords.test(text) ? 'error' : 'success');
  const title = opts.title || (tone === 'error' ? 'แจ้งเตือน' : 'สำเร็จ');
  showModal(`
    <div class="app-alert ${tone}">
      <div class="app-alert-icon">${tone === 'error' ? '!' : '✓'}</div>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(text)}</p>
      <div class="confirm-actions"><button class="primary-btn" data-app-alert-ok>ตกลง</button></div>
    </div>
  `, { small:true });
}

function authUrlHasExpiredOtp() {
  const raw = `${window.location.search || ''}${window.location.hash || ''}`;
  return /error_code=otp_expired|error=access_denied/i.test(raw);
}

async function resolveLoginIdentifier(loginId) {
  const raw = String(loginId || '').trim();
  if (!raw) throw new Error('กรุณากรอกชื่อผู้ใช้หรืออีเมล');
  if (raw.includes('@')) {
    const email = raw.toLowerCase();
    if (!requireMahidolEmail(email)) throw new Error('ใช้ได้เฉพาะอีเมล @mahidol.ac.th');
    return email;
  }
  const username = raw.toLowerCase();
  if (!/^[a-zA-Z0-9._-]{1,30}$/.test(username)) {
    throw new Error('ชื่อผู้ใช้ใช้ได้เฉพาะอังกฤษ ตัวเลข จุด ขีดกลาง หรือขีดล่าง');
  }
  // ใช้ RPC เป็นหลัก เพราะหน้า Login ยังไม่มี session และ RLS อาจซ่อน staff_profiles จาก anon
  try {
    const r = await sb.rpc('resolve_login_identifier_v56', { p_identifier: username });
    if (!r.error && r.data) return String(r.data).toLowerCase();
  } catch (_) {}

  const { data, error } = await sb
    .from('staff_profiles')
    .select('email, login_name, is_active')
    .eq('login_name', username)
    .limit(2);
  if (error) throw new Error(error.message || 'ค้นหาชื่อผู้ใช้ไม่สำเร็จ');
  const rows = data || [];
  if (!rows.length || !rows[0].email) throw new Error('ไม่พบชื่อผู้ใช้นี้ กรุณาตรวจสอบกับ Admin');
  if (rows.length > 1) throw new Error('ชื่อผู้ใช้นี้ซ้ำในระบบ กรุณาให้ Admin ตรวจผู้ใช้งานและสิทธิ์');
  if (rows[0].is_active === false) throw new Error('บัญชีนี้ถูกปิดใช้งาน กรุณาติดต่อ Admin');
  if (!requireMahidolEmail(rows[0].email)) throw new Error('บัญชีนี้ไม่ได้ใช้อีเมล Mahidol กรุณาติดต่อ Admin');
  return String(rows[0].email).toLowerCase();
}

function normalizeProfileRequest(r) {
  if (!r) return r;
  return {
    ...r,
    id: r.id || r.request_id,
    staff_id: r.staff_id || r.staffId,
    requested_by: r.requested_by || r.requestedBy,
    field_name: r.field_name || r.fieldName,
    old_value: r.old_value ?? r.oldValue ?? '',
    new_value: r.new_value ?? r.newValue ?? '',
    review_note: r.review_note ?? r.reviewNote ?? '',
    reviewed_by: r.reviewed_by || r.reviewedBy,
    reviewed_at: r.reviewed_at || r.reviewedAt,
    created_at: r.created_at || r.createdAt,
    status: r.status || 'pending'
  };
}
function profileRequestBelongsToMe(r) {
  const req = normalizeProfileRequest(r);
  const staffId = String(currentStaffId() || '');
  const userId = String(state.session?.user?.id || '');
  const email = String(state.profile?.email || state.session?.user?.email || '').toLowerCase();
  const requestedByEmail = String(req.requested_by_email || req.email || '').toLowerCase();
  return String(req.staff_id || '') === staffId
    || String(req.requested_by || '') === staffId
    || String(req.requested_by || '') === userId
    || (email && requestedByEmail === email);
}
async function loadProfileChangeRequests() {
  const staffId = currentStaffId();
  const email = state.profile?.email || state.session?.user?.email || null;
  const userId = state.session?.user?.id || null;
  const rows = [];
  const seen = new Set();
  const addRows = (arr) => (arr || []).forEach(row => {
    const r = normalizeProfileRequest(row);
    if (!r) return;
    const key = r.id || `${r.staff_id || ''}|${r.requested_by || ''}|${r.field_name || ''}|${r.new_value || ''}|${r.created_at || ''}`;
    if (seen.has(key)) return;
    seen.add(key);
    rows.push(r);
  });
  const attempts = [
    () => sb.rpc('list_profile_change_requests_v56', { p_staff_id: staffId, p_user_email: email, p_user_id: userId, p_is_admin: isAdmin() }),
    () => sb.rpc('list_profile_change_requests_v52', { p_staff_id: staffId, p_user_email: email, p_user_id: userId, p_is_admin: isAdmin() }),
    () => sb.rpc('list_profile_change_requests_v51', { p_staff_id: staffId, p_user_email: email, p_is_admin: isAdmin() }),
    () => sb.rpc('list_profile_change_requests_v50', { p_staff_id: staffId, p_user_email: email, p_is_admin: isAdmin() }),
    () => isAdmin()
      ? sb.from('profile_change_requests').select('*').order('created_at', { ascending:false })
      : sb.from('profile_change_requests').select('*').or(`staff_id.eq.${staffId},requested_by.eq.${staffId},requested_by.eq.${userId}`).order('created_at', { ascending:false })
  ];
  for (const fn of attempts) {
    try {
      const res = await fn();
      if (res?.error) { console.warn('profile change request load skipped:', res.error.message || res.error); continue; }
      addRows(res.data || []);
      if ((res.data || []).length) break;
    } catch (err) { console.warn('profile change request load attempt failed', err); }
  }
  rows.sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  state.profileChangeRequests = isAdmin() ? rows : rows.filter(profileRequestBelongsToMe);
  console.info('[profile_change_requests v56] rows:', rows.length, 'visible:', state.profileChangeRequests.length, { staffId, userId, email, isAdmin:isAdmin() });
}

function renderMyProfilePage() {
  const p = state.profile || {};
  const myReqs = (state.profileChangeRequests || []).filter(profileRequestBelongsToMe).slice(0, 10);
  return `<div class="grid grid-2 profile-page-grid">
    <div class="card profile-card-readable">
      <div class="section-title"><div><h3>ข้อมูลส่วนตัว</h3><p class="hint">ข้อมูลจริงใช้จากตารางผู้ใช้งาน ถ้าต้องการแก้ ให้ส่งคำขอให้ Admin อนุมัติ</p></div></div>
      <div class="profile-info-grid profile-info-readable">
        <div><span class="muted">ชื่อเล่น</span><b>${escapeHtml(p.nickname || '-')}</b></div>
        <div><span class="muted">ชื่อ-สกุล</span><b>${escapeHtml(p.full_name || '-')}</b></div>
        <div><span class="muted">เบอร์โทร</span><b>${escapeHtml(p.phone || '-')}</b></div>
        <div><span class="muted">Email</span><b>${escapeHtml(p.email || '-')}</b></div>
        <div><span class="muted">ชื่อผู้ใช้</span><b>${escapeHtml(p.login_name || '-')}</b></div>
      </div>
      <form id="profileChangeForm" class="form-grid compact-form">
        <label>ต้องการแก้ไข <select name="field_name" required><option value="phone">เบอร์โทร</option><option value="login_name">ชื่อผู้ใช้</option><option value="nickname">ชื่อเล่น</option><option value="full_name">ชื่อ-สกุล</option></select></label>
        <label>ข้อมูลใหม่ <input name="new_value" required placeholder="กรอกข้อมูลใหม่"></label>
        <label class="wide">เหตุผล/หมายเหตุ <textarea name="note" placeholder="เช่น เปลี่ยนเบอร์โทร / สะกดชื่อผิด"></textarea></label>
        <button class="primary-btn wide" type="submit">ส่งคำขอให้ Admin อนุมัติ</button>
      </form>
    </div>
    <div class="card">
      <div class="section-title"><h3>คำขอล่าสุดของฉัน</h3><button class="ghost-btn" type="button" id="refreshProfileRequestsBtn" onclick="loadAllData().then(renderPage)">รีเฟรช</button></div>
      ${myReqs.length ? `<div class="mobile-cards always-cards">${myReqs.map(raw => { const r = normalizeProfileRequest(raw); return `<div class="mobile-card request-card"><div class="mobile-day-head"><b>${profileFieldLabel(r.field_name)}</b>${badge(profileRequestStatusText(r.status), profileRequestBadge(r.status))}</div>
        <div><b>ค่าเดิม:</b> ${escapeHtml(r.old_value || '-')}</div>
        <div><b>ค่าใหม่:</b> ${escapeHtml(r.new_value || '-')}</div>
        <div><b>เหตุผล:</b> ${escapeHtml(r.note || '-')}</div>
        <div class="muted">ส่งเมื่อ ${formatThaiDateTime(r.created_at)}</div>
        ${r.reviewed_at ? `<div class="muted">ตรวจเมื่อ ${formatThaiDateTime(r.reviewed_at)}</div>` : ''}
      </div>`; }).join('')}</div>` : empty('ยังไม่มีคำขอ')}
    </div>
  </div>`;
}

function renderProfileRequestsPage() {
  if (!isAdmin()) return noPermission();
  const rows = (state.profileChangeRequests || []).map(normalizeProfileRequest).filter(r => r.status === 'pending');
  return `<div class="card">
    <div class="section-title"><div><h3>คำขอแก้ไขข้อมูลส่วนตัว</h3><p class="hint">Admin ตรวจคำขอจาก staff ก่อนเปลี่ยนข้อมูลจริงในระบบ</p></div><button class="ghost-btn" type="button" onclick="loadAllData().then(renderPage)">รีเฟรชคำขอ</button></div>
    ${rows.length ? `<div class="mobile-cards always-cards">${rows.map(r => {
      const st = state.staff.find(s => String(s.id) === String(r.staff_id)) || {};
      return `<div class="mobile-card request-card"><div class="mobile-day-head"><h3>${staffPill(st || r.staff_id)}</h3>${badge(profileRequestStatusText(r.status), profileRequestBadge(r.status))}</div>
        <div><b>ขอแก้:</b> ${profileFieldLabel(r.field_name)}</div>
        <div><b>ค่าเดิม:</b> ${escapeHtml(r.old_value || '-')}</div>
        <div><b>ค่าใหม่:</b> ${escapeHtml(r.new_value || '-')}</div>
        <div><b>เหตุผล:</b> ${escapeHtml(r.note || '-')}</div>
        <div class="muted">ส่งเมื่อ ${formatThaiDateTime(r.created_at)}</div>
        <div class="actions"><button class="primary-btn" data-approve-profile-request="${r.id}">อนุมัติ</button><button class="ghost-btn danger" data-reject-profile-request="${r.id}">ไม่อนุมัติ</button></div>
      </div>`;
    }).join('')}</div>` : empty('ไม่มีคำขอรออนุมัติ')}
  </div>`;
}

function noDutyLimitCounts(staffId, monthKey, excludeId='') {
  const rows = (state.leaves || []).filter(l => l.type === 'ไม่รับเวร' && isLeaveEffective(l) && String(l.staff_id) === String(staffId) && String(l.id || '') !== String(excludeId || ''));
  let weekend = 0, weekday = 0;
  rows.forEach(l => daysBetween(l.start_date, l.end_date).forEach(date => {
    if (!String(date).startsWith(monthKey)) return;
    if (isWeekend(date)) weekend += 1; else weekday += 1;
  }));
  return { weekend, weekday };
}
function noDutyRequestedCounts(start, end, monthKey) {
  let weekend = 0, weekday = 0;
  daysBetween(start, end).forEach(date => {
    if (!String(date).startsWith(monthKey)) return;
    if (isWeekend(date)) weekend += 1; else weekday += 1;
  });
  return { weekend, weekday };
}
function validateNoDutyLimit(row, excludeId='') {
  if (isAdmin()) return null;
  if (row.type !== 'ไม่รับเวร') return null;
  const months = Array.from(new Set(daysBetween(row.start_date, row.end_date).map(d => d.slice(0,7))));
  for (const m of months) {
    const oldCount = noDutyLimitCounts(row.staff_id, m, excludeId);
    const newCount = noDutyRequestedCounts(row.start_date, row.end_date, m);
    if (oldCount.weekend + newCount.weekend > 2) return 'เดือนนี้ไม่รับเวรเสาร์-อาทิตย์ครบ 2 วันแล้ว';
    if (oldCount.weekday + newCount.weekday > 5) return 'เดือนนี้ไม่รับเวรวันธรรมดาครบ 5 วันแล้ว';
  }
  return null;
}

async function saveLeave(form) {
  const fd = new FormData(form);
  const row = {
    staff_id: isAdmin() ? (fd.get('staff_id') || currentStaffId()) : currentStaffId(),
    type: fd.get('type'),
    start_date: fd.get('start_date'),
    end_date: fd.get('end_date'),
    leave_period: fd.get('leave_period') || 'เต็มวัน',
    note: fd.get('note'),
    contact_phone: fd.get('contact_phone'),
    updated_by: currentStaffId()
  };
  if (isAdmin()) {
    const isBackdated = row.start_date < todayStr();
    row.recorded_by_admin = row.staff_id !== currentStaffId() || isBackdated;
    row.admin_record_reason = String(fd.get('admin_record_reason') || '').trim() || null;
  }
  if (row.end_date < row.start_date) return showToast('วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่ม');
  const requestedDates = datesBetween(row.start_date, row.end_date);
  if (!isAdmin()) {
    if (row.start_date < todayStr()) return showToast('Staff ไม่สามารถบันทึกย้อนหลังได้ กรุณาให้ Admin บันทึกแทน');
    if (row.type === 'ไม่รับเวร' && requestedDates.some(isNoDutyLockedForDate)) return showToast('พ้นกำหนดแก้ไข “ไม่รับเวร” ของเดือนนี้แล้ว กรุณาแจ้งอินชาร์จหรือหัวหน้าให้บันทึกแทน');
    const limitMsg = validateNoDutyLimit(row, state.editingLeaveId || '');
    if (limitMsg) return showToast(limitMsg, { tone:'error' });
  }
  const hasPublishedDay = requestedDates.some(positionDayPublished);
  if (hasPublishedDay && !isAdmin()) {
    row.note = [row.note, '[ระบบเตือน] วันที่ขอลามีการประกาศตารางตำแหน่งแล้ว กรุณาแจ้งอินชาร์จหรือหัวหน้า'].filter(Boolean).join(' | ');
    showToast('วันที่ขอลามีการประกาศตำแหน่งแล้ว กรุณาแจ้งอินชาร์จหรือหัวหน้าเพื่อปรับหน้างาน');
  }
  if (hasPublishedDay && isAdmin()) {
    row.recorded_by_admin = true;
    row.admin_record_reason = row.admin_record_reason || 'Admin บันทึก/แก้ไขรายการหลังประกาศตารางตำแหน่งกลางวัน รายวัน';
  }
  const file = fd.get('file');
  if (file && file.size) row.attachment_path = await uploadFile(file, 'leave');
  setBusy(true, 'กำลังบันทึก');
  const id = state.editingLeaveId;
  let res;
  if (isAdmin()) {
    const adminReason = String(row.admin_record_reason || '').trim();
    if ((row.staff_id !== currentStaffId() || row.start_date < todayStr() || hasPublishedDay) && !adminReason) {
      setBusy(false); return showToast('กรุณาระบุเหตุผลที่ Admin บันทึกแทน/ย้อนหลัง เพื่อให้ Audit Log ชัดเจน');
    }
    res = await sb.rpc('admin_upsert_leave_v32', { p_id: id || null, p_staff_id: row.staff_id, p_type: row.type, p_start_date: row.start_date, p_end_date: row.end_date, p_leave_period: row.leave_period, p_note: row.note || null, p_contact_phone: row.contact_phone || null, p_attachment_path: row.attachment_path || null, p_admin_record_reason: adminReason || null, p_recorded_by_admin: true });
    if (res.error && (String(res.error.message || '').includes('admin_upsert_leave_v32') || String(res.error.message || '').includes('Could not find the function') || String(res.error.message || '').includes('schema cache'))) {
      const directRow = { ...row, recorded_by_admin: true, admin_record_reason: adminReason || row.admin_record_reason || 'Admin บันทึกแทน', updated_by: currentStaffId() };
      res = id ? await sb.from('leave_requests').update(directRow).eq('id', id) : await sb.from('leave_requests').insert({ ...directRow, created_by: currentStaffId(), status: 'active' });
    }
  } else {
    res = id ? await sb.from('leave_requests').update(row).eq('id', id) : await sb.from('leave_requests').insert({ ...row, created_by: currentStaffId(), status: 'active' });
  }
  setBusy(false);
  if (res.error) return showToast(friendlyDbError(res.error));
  state.editingLeaveId = null;
  await loadAllData(); renderPage();
  const backdated = isAdmin() && row.start_date < todayStr();
  showToast(backdated ? 'บันทึกลาย้อนหลังแทนเจ้าหน้าที่แล้ว' : 'บันทึกแล้ว');
}

async function saveProfileChangeRequest(form) {
  const fd = new FormData(form);
  const field = fd.get('field_name');
  const newValue = String(fd.get('new_value') || '').trim();
  if (!['phone','login_name','nickname','full_name'].includes(field)) return showToast('เลือกข้อมูลที่ต้องการแก้ไขไม่ถูกต้อง');
  if (field === 'login_name' && !/^[a-zA-Z0-9._-]{1,30}$/.test(newValue)) return showToast('ชื่อผู้ใช้ใช้ได้เฉพาะอังกฤษ ตัวเลข จุด ขีดกลาง หรือขีดล่าง');
  if (!newValue) return showToast('กรุณากรอกข้อมูลใหม่');
  const oldValue = state.profile?.[field] || '';
  if (String(oldValue) === newValue) return showToast('ข้อมูลใหม่เหมือนข้อมูลเดิม');
  setBusy(true, 'กำลังส่งคำขอ');
  let res = await sb.rpc('submit_profile_change_request_v56', { p_field_name: field, p_new_value: newValue, p_note: fd.get('note') || null });
  if (res.error) res = await sb.rpc('submit_profile_change_request_v47', { p_field_name: field, p_new_value: newValue, p_note: fd.get('note') || null });
  setBusy(false);
  if (res.error) return showToast(friendlyDbError(res.error));
  form.reset();
  await loadAllData();
  if (res.data) {
    const d = Array.isArray(res.data) ? res.data[0] : res.data;
    if (d && !state.profileChangeRequests.some(r => r.id === d.id)) state.profileChangeRequests.unshift(normalizeProfileRequest(d));
  }
  renderPage(); showToast('ส่งคำขอให้ Admin แล้ว');
}

async function reviewProfileChangeRequest(id, status) {
  if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
  const req = state.profileChangeRequests.find(r => String(r.id) === String(id));
  if (!req) return showToast('ไม่พบคำขอ');
  let note = '';
  if (status === 'rejected') note = await promptDialog('เหตุผลที่ไม่อนุมัติ (ถ้ามี)', 'ไม่อนุมัติคำขอ') || '';
  setBusy(true, 'กำลังบันทึกผลตรวจ');
  let res = await sb.rpc('review_profile_change_request_v56', { p_request_id: id, p_status: status, p_review_note: note || null });
  if (res.error) res = await sb.rpc('review_profile_change_request_v47', { p_request_id: id, p_status: status, p_review_note: note || null });
  setBusy(false);
  if (res.error) return showToast(friendlyDbError(res.error));
  await loadProfile(); await loadAllData(); renderPage(); showToast(status === 'approved' ? 'อนุมัติและอัปเดตข้อมูลแล้ว' : 'บันทึกไม่อนุมัติแล้ว');
}

// ถ้าเปิดลิงก์ที่ Supabase แจ้งว่า token หมดอายุ ให้บอกตรง ๆ และไม่แสดงเครื่องหมายถูกผิดบริบท
if (authUrlHasExpiredOtp()) {
  setTimeout(() => showToast('ลิงก์นี้หมดอายุหรือถูกใช้ไปแล้ว กรุณาขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง', { tone:'error' }), 700);
}


// V56: override global bindings so hamburger collapses sidebar on desktop and opens drawer on mobile
function bindGlobalEvents() {
  $('modalClose').addEventListener('click', closeModal);
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('mobileMenuBtn').addEventListener('click', () => {
    const sidebar = $('sidebar');
    if (window.innerWidth > 820) {
      document.body.classList.toggle('cnmi-sidebar-hidden');
      sidebar.classList.remove('collapsed');
      document.body.classList.remove('sidebar-collapsed');
      return;
    }
    sidebar.classList.toggle('open');
    document.body.classList.toggle('sidebar-open', sidebar.classList.contains('open'));
  });
  document.addEventListener('click', e => {
    if (window.innerWidth > 820) return;
    const sidebar = $('sidebar');
    const btn = $('mobileMenuBtn');
    if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !btn.contains(e.target)) {
      sidebar.classList.remove('open');
      document.body.classList.remove('sidebar-open');
    }
  });
  $('reloadBtn').addEventListener('click', async () => { await loadAllData(); renderPage(); });
  $('logoutBtn').addEventListener('click', async () => {
    if (sb) { try { await logAuth('LOGOUT'); } catch (_) {} }
    await forceBrowserLogoutV200('normal-logout-button');
  });

  $('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const loginId = $('loginEmail').value.trim();
    const password = $('loginPassword').value;
    setBusy(true, 'กำลังเข้าสู่ระบบ');
    let email = '';
    try { email = await resolveLoginIdentifier(loginId); }
    catch (err) { setBusy(false); return showToast(err.message || 'ไม่พบชื่อผู้ใช้', { tone:'error' }); }
    const { error } = await sb.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      const msg = String(error.message || '');
      if (msg.toLowerCase().includes('invalid login credentials')) {
        const hint = loginId.includes('@')
          ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง หากเป็นการล็อกอินครั้งแรกหรือลืมรหัสผ่าน ให้ใช้อีเมลมหิดล และรหัสผ่าน CNMI@ ตามด้วยรหัสพนักงาน'
          : 'Username/Email นี้มีในระบบแล้ว แต่รหัสผ่านไม่ถูกต้อง หากเป็นการล็อกอินครั้งแรกหรือลืมรหัสผ่าน ให้ใช้อีเมลมหิดล และรหัสผ่าน CNMI@ ตามด้วยรหัสพนักงาน';
        return showToast(hint, { tone:'error' });
      }
      return showToast(msg, { tone:'error' });
    }
  });

  $('setupPasswordForm').addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('setupPasswordEmail').value.trim().toLowerCase();
    if (!requireMahidolEmail(email)) return showToast('ใช้ได้เฉพาะอีเมล @mahidol.ac.th', { tone:'error' });
    setBusy(true, 'กำลังส่งลิงก์ตั้งรหัสผ่านใหม่');
    try {
      const result = await requestPasswordSetupLink(email);
      showToast(result?.sentBy === 'MailApp' ? 'ส่งอีเมลตั้งรหัสผ่านแล้ว กรุณาเช็ก Inbox / Spam' : 'ถ้าอีเมลนี้อยู่ในรายชื่อเจ้าหน้าที่ ระบบจะส่งลิงก์ให้ตั้งรหัสผ่านใหม่');
    } catch (err) { showToast(err.message || 'ส่งลิงก์ไม่สำเร็จ', { tone:'error' }); }
    finally { setBusy(false); }
  });

  $('resetPasswordForm').addEventListener('submit', async e => {
    e.preventDefault();
    const loginName = String($('recoveryLoginName')?.value || '').trim();
    const password = $('newPassword').value;
    if (!loginName) return showToast('กรุณาตั้งชื่อผู้ใช้', { tone:'error' });
    if (!/^[^\s\x00-\x1f]{6,50}$/u.test(loginName)) return showToast('Username อย่างน้อย 6 ตัว ไม่มีช่องว่าง', { tone:'error' });
    if (!password) return showToast('กรุณากรอกรหัสผ่านใหม่', { tone:'error' });
    const { data: beforeUpdate } = await sb.auth.getSession();
    const recoveryEmail = beforeUpdate?.session?.user?.email || state.session?.user?.email || '';
    if (!recoveryEmail) return showToast('ลิงก์หมดอายุหรือไม่สมบูรณ์ กรุณาขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง', { tone:'error' });
    setBusy(true, 'กำลังบันทึกชื่อผู้ใช้และรหัสผ่าน');
    try {
      let r = await sb.rpc('set_initial_login_name_v56', { p_email: recoveryEmail, p_login_name: loginName });
      if (r.error) r = await sb.rpc('set_initial_login_name_v44', { p_email: recoveryEmail, p_login_name: loginName });
      if (r.error) throw r.error;
      RECOVERY_INTENT = false;
      cleanAuthUrl(false);
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw error;
      clearPasswordSetupForced();
      RECOVERY_INTENT = false;
      AUTH_LINK_PROCESSING = false;
      $('resetPasswordForm').classList.add('hidden');
      const { data } = await sb.auth.getSession();
      state.session = data.session;
      showToast('บันทึกชื่อผู้ใช้และรหัสผ่านแล้ว');
      await enterApp();
    } catch (err) {
      setPasswordSetupForced('password-update-failed');
      RECOVERY_INTENT = true;
      showToast(err.message || 'บันทึกไม่สำเร็จ', { tone:'error' });
    } finally { setBusy(false); }
  });

  document.body.addEventListener('click', handleClick);
  document.body.addEventListener('change', handleChange);
  document.body.addEventListener('submit', handleSubmit);
  // V75: keep manual drag/drop active after auth/sidebar override.
  document.body.dataset.v75DndGuard = '1';
  document.body.addEventListener('dragstart', handleDragStart);
  document.body.addEventListener('dragover', handleDragOver);
  document.body.addEventListener('dragleave', handleDragLeave);
  document.body.addEventListener('drop', handleDrop);
}

/* =========================================================
   V57 hotfix: restore profile request display, no-duty quota,
   dashboard duty order, activity list UX, sidebar/logout polish
   ========================================================= */
(function () {
  const VERSION = 'V57';
  const WEEKEND_NO_DUTY_LIMIT = 2;
  const WEEKDAY_NO_DUTY_LIMIT = 5;

  function s(v) { return String(v ?? '').trim(); }
  function low(v) { return s(v).toLowerCase(); }
  function idEq(a,b) { return s(a) && s(a) === s(b); }
  function isPending(r) { return low(r?.status || 'pending') === 'pending'; }
  function isFinal(r) { return ['approved','rejected'].includes(low(r?.status || '')); }
  function statusClass(st) { return low(st) === 'approved' ? 'green' : low(st) === 'rejected' ? 'red' : 'orange'; }
  function statusText(st) { return ({ approved:'อนุมัติแล้ว', rejected:'ไม่อนุมัติ', pending:'รออนุมัติ' }[low(st)] || st || 'รออนุมัติ'); }
  function cleanMonth(v) { return s(v || state.profileSummaryFilterMonth || state.monthKey || monthKey(new Date())); }

  function normalizeProfileStatus(status) {
    const x = low(status || 'pending');
    if (['approved','approve','อนุมัติ','อนุมัติแล้ว'].includes(x)) return 'approved';
    if (['rejected','reject','ไม่อนุมัติ','ปฏิเสธ'].includes(x)) return 'rejected';
    if (['pending','รออนุมัติ','รอตรวจ','รอตรวจสอบ'].includes(x)) return 'pending';
    return x || 'pending';
  }

  function normalizeRequest(row) {
    if (!row) return row;
    return {
      ...row,
      id: row.id || row.request_id,
      staff_id: row.staff_id || row.staffId,
      requested_by: row.requested_by || row.requestedBy,
      requested_by_email: row.requested_by_email || row.email || row.user_email || row.request_email || row.requester_email || row.staff_email,
      staff_email: row.staff_email || row.email || row.user_email || row.request_email || row.requester_email,
      staff_nickname: row.staff_nickname || row.nickname,
      staff_full_name: row.staff_full_name || row.full_name,
      field_name: row.field_name || row.fieldName,
      old_value: row.old_value ?? row.oldValue ?? '',
      new_value: row.new_value ?? row.newValue ?? '',
      note: row.note ?? '',
      status: normalizeProfileStatus(row.status || 'pending'),
      reviewed_by: row.reviewed_by || row.reviewedBy,
      reviewed_at: row.reviewed_at || row.reviewedAt,
      review_note: row.review_note || row.reviewNote || '',
      created_at: row.created_at || row.createdAt
    };
  }

  function requestStaff(row) {
    const r = normalizeRequest(row);
    const emailCandidates = [r.staff_email, r.requested_by_email].map(low).filter(Boolean);
    return (state.staff || []).find(st =>
      idEq(st.id, r.staff_id) || idEq(st.id, r.requested_by) || idEq(st.user_id, r.requested_by) ||
      emailCandidates.includes(low(st.email))
    ) || null;
  }

  function requestIsMine(row) {
    const r = normalizeRequest(row);
    const me = state.profile || {};
    const staffId = s(currentStaffId());
    const userId = s(state.session?.user?.id);
    const email = low(me.email || state.session?.user?.email);
    const st = requestStaff(r);
    return idEq(r.staff_id, staffId) || idEq(r.requested_by, staffId) || idEq(r.requested_by, userId) ||
      idEq(st?.id, staffId) || idEq(st?.user_id, userId) ||
      (!!email && [r.staff_email, r.requested_by_email, st?.email].map(low).includes(email));
  }

  async function rpcRows(name, args) {
    try {
      const res = await sb.rpc(name, args || {});
      if (!res?.error) return res.data || [];
      console.warn(`[${VERSION}] ${name} skipped:`, res.error.message || res.error);
    } catch (err) {
      console.warn(`[${VERSION}] ${name} failed:`, err);
    }
    return [];
  }

  window.loadProfileChangeRequests = async function loadProfileChangeRequestsV57() {
    const staffId = currentStaffId();
    const email = state.profile?.email || state.session?.user?.email || null;
    const userId = state.session?.user?.id || null;
    const admin = isAdmin();
    const collected = [];
    const seen = new Set();
    const add = (arr) => (arr || []).forEach(raw => {
      const r = normalizeRequest(raw);
      if (!r) return;
      const key = r.id || `${r.staff_id || ''}|${r.requested_by || ''}|${r.field_name || ''}|${r.new_value || ''}|${r.created_at || ''}`;
      if (seen.has(key)) return;
      seen.add(key);
      collected.push(r);
    });

    add(await rpcRows('list_profile_change_requests_v57', { p_staff_id: staffId, p_user_email: email, p_user_id: userId, p_is_admin: admin }));
    if (!collected.length) add(await rpcRows('list_profile_change_requests_v56', { p_staff_id: staffId, p_user_email: email, p_user_id: userId, p_is_admin: admin }));
    if (!collected.length) add(await rpcRows('list_profile_change_requests_v54', { p_staff_id: staffId, p_user_email: email, p_user_id: userId, p_is_admin: admin }));
    if (!collected.length) add(await rpcRows('list_profile_change_requests_v52', { p_staff_id: staffId, p_user_email: email, p_user_id: userId, p_is_admin: admin }));
    if (!collected.length) {
      try {
        const q = await sb.from('profile_change_requests').select('*').order('created_at', { ascending:false });
        if (!q.error) add(q.data || []);
        else console.warn(`[${VERSION}] direct profile_change_requests skipped:`, q.error.message || q.error);
      } catch (err) { console.warn(`[${VERSION}] direct profile_change_requests failed`, err); }
    }

    collected.sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    state.profileChangeRequests = admin ? collected : collected.filter(requestIsMine);
    console.info(`[profile_change_requests ${VERSION}] loaded rows:`, collected.length, 'visible:', state.profileChangeRequests.length, { staffId, userId, email, admin });
  };

  function requestCard(row, adminMode=false, summaryMode=false) {
    const r = normalizeRequest(row);
    const st = requestStaff(r);
    const who = st ? staffPill(st) : `<span class="staff-color-pill">${escapeHtml(r.staff_nickname || r.staff_full_name || r.staff_email || r.requested_by_email || 'ไม่พบชื่อผู้ส่ง')}</span>`;
    const action = adminMode && isPending(r) ? `<div class="actions request-actions"><button class="primary-btn" data-approve-profile-request="${r.id}">อนุมัติ</button><button class="ghost-btn danger" data-reject-profile-request="${r.id}">ไม่อนุมัติ</button></div>` : '';
    return `<div class="mobile-card request-card v57-request-card">
      <div class="request-head"><div>${adminMode || summaryMode ? who : `<b>${profileFieldLabel(r.field_name)}</b>`}</div>${badge(statusText(r.status), statusClass(r.status))}</div>
      ${adminMode || summaryMode ? `<div><b>ขอแก้:</b> ${escapeHtml(profileFieldLabel(r.field_name))}</div>` : ''}
      <div><b>ค่าเดิม:</b> ${escapeHtml(r.old_value || '-')}</div>
      <div><b>ค่าใหม่:</b> ${escapeHtml(r.new_value || '-')}</div>
      <div><b>เหตุผล/หมายเหตุ:</b> ${escapeHtml(r.note || '-')}</div>
      <div class="muted">ส่งเมื่อ ${formatThaiDateTime(r.created_at)}</div>
      ${r.reviewed_at ? `<div class="muted">ตรวจเมื่อ ${formatThaiDateTime(r.reviewed_at)} ${r.reviewed_by ? `โดย ${staffPill(r.reviewed_by)}` : ''}</div>` : ''}
      ${r.review_note ? `<div><b>หมายเหตุ Admin:</b> ${escapeHtml(r.review_note)}</div>` : ''}
      ${action}
    </div>`;
  }

  window.renderMyProfilePage = function renderMyProfilePageV57() {
    const p = state.profile || {};
    const myReqs = (state.profileChangeRequests || []).map(normalizeRequest).filter(requestIsMine).slice(0, 20);
    return `<div class="grid grid-2 profile-page-grid v57-profile-page" id="myProfilePage">
      <div class="card profile-card-readable">
        <div class="section-title"><h3>ข้อมูลส่วนตัว</h3></div>
        <p class="hint">ข้อมูลจริงใช้จากตารางผู้ใช้งาน ถ้าต้องการแก้ ให้ส่งคำขอให้ Admin อนุมัติ</p>
        <div class="profile-info-list">
          <div><span>ชื่อเล่น</span><b>${escapeHtml(p.nickname || '-')}</b></div>
          <div><span>ชื่อ-สกุล</span><b>${escapeHtml(p.full_name || '-')}</b></div>
          <div><span>เบอร์โทร</span><b>${escapeHtml(p.phone || '-')}</b></div>
          <div><span>Email</span><b>${escapeHtml(p.email || '-')}</b></div>
          <div><span>ชื่อผู้ใช้</span><b>${escapeHtml(p.login_name || '-')}</b></div>
        </div>
        <form id="profileChangeForm" class="form-grid compact-form">
          <div class="form-grid two-cols">
            <label>ต้องการแก้ไข <select name="field_name" required><option value="phone">เบอร์โทร</option><option value="login_name">ชื่อผู้ใช้</option><option value="nickname">ชื่อเล่น</option><option value="full_name">ชื่อ-สกุล</option></select></label>
            <label>ข้อมูลใหม่ <input name="new_value" required placeholder="กรอกข้อมูลใหม่"></label>
          </div>
          <label>เหตุผล/หมายเหตุ <textarea name="note" placeholder="เช่น เปลี่ยนเบอร์โทร / สะกดชื่อผิด"></textarea></label>
          <button class="primary-btn full-btn" type="submit">ส่งคำขอให้ Admin อนุมัติ</button>
        </form>
      </div>
      <div class="card">
        <div class="section-title"><h3>คำขอล่าสุดของฉัน</h3><button class="ghost-btn" type="button" onclick="loadProfileChangeRequests().then(renderPage)">รีเฟรช</button></div>
        ${myReqs.length ? `<div class="mobile-cards always-cards">${myReqs.map(r => requestCard(r, false, false)).join('')}</div>` : empty('ยังไม่มีคำขอ')}
      </div>
    </div>`;
  };

  window.renderProfileRequestsPage = function renderProfileRequestsPageV57() {
    if (!isAdmin()) return noPermission();
    const rows = (state.profileChangeRequests || []).map(normalizeRequest).filter(isPending);
    return `<div class="card">
      <div class="section-title"><div><h3>คำขอแก้ไขข้อมูลส่วนตัว</h3><p class="hint">แสดงเฉพาะรายการที่รออนุมัติ</p></div><button class="ghost-btn" type="button" onclick="loadProfileChangeRequests().then(renderPage)">รีเฟรชคำขอ</button></div>
      ${rows.length ? `<div class="mobile-cards always-cards v57-request-list">${rows.map(r => requestCard(r, true, false)).join('')}</div>` : empty('ไม่มีคำขอรออนุมัติ')}
    </div>`;
  };

  window.renderProfileRequestSummaryPage = function renderProfileRequestSummaryPageV57() {
    if (!isAdmin()) return noPermission();
    const month = cleanMonth(state.profileSummaryFilterMonth);
    const staff = state.profileSummaryFilterStaff || '';
    const rows = (state.profileChangeRequests || []).map(normalizeRequest)
      .filter(isFinal)
      .filter(r => !month || String(r.reviewed_at || r.created_at || '').slice(0,7) === month)
      .filter(r => !staff || String(r.staff_id) === String(staff) || String(requestStaff(r)?.id) === String(staff));
    return `<div class="card">
      <div class="section-title"><div><h3>สรุปคำขอแก้ไขข้อมูลส่วนตัว</h3><p class="hint">เลือกคน/เดือนก่อน ระบบจะแสดงเฉพาะรายการที่อนุมัติหรือไม่อนุมัติแล้ว</p></div><button class="ghost-btn" type="button" onclick="loadProfileChangeRequests().then(renderPage)">รีเฟรช</button></div>
      <div class="toolbar compact-filter">
        <label>คน <select id="profileSummaryFilterStaff"><option value="">ทุกคน</option>${orderedStaff(state.staff).map(st => `<option value="${st.id}" ${staff===st.id?'selected':''}>${escapeHtml(st.nickname || st.full_name)}</option>`).join('')}</select></label>
        <label>เดือน <input type="month" id="profileSummaryFilterMonth" value="${month}"></label>
      </div>
      ${rows.length ? `<div class="table-wrap"><table><thead><tr><th>คน</th><th>ขอแก้</th><th>ค่าใหม่</th><th>สถานะ</th><th>ผู้ตรวจ/เวลา</th><th>ย้อนกลับ</th></tr></thead><tbody>${rows.map(r => `<tr>
        <td>${requestStaff(r) ? staffPill(requestStaff(r)) : escapeHtml(r.staff_nickname || r.staff_email || '-')}</td>
        <td>${escapeHtml(profileFieldLabel(r.field_name))}<br><span class="muted">เดิม: ${escapeHtml(r.old_value || '-')}</span></td>
        <td>${escapeHtml(r.new_value || '-')}</td>
        <td>${badge(statusText(r.status), statusClass(r.status))}</td>
        <td>${r.reviewed_by ? staffPill(r.reviewed_by) : '-'}<br><span class="muted">${formatThaiDateTime(r.reviewed_at)}</span></td>
        <td>${low(r.status)==='approved' ? `<button class="tiny-btn danger" data-revert-profile-request="${r.id}">ย้อนกลับ</button>` : '-'}</td>
      </tr>`).join('')}</tbody></table></div>` : empty('ไม่พบข้อมูลตามตัวกรอง')}
    </div>`;
  };

  function ensureProfileSummaryNav() {
    for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
      const x = NAV_ITEMS[i] || {};
      if (x.id === 'profileRequestSummary' || x.title === 'สรุปคำขอแก้ไขข้อมูลส่วนตัว') NAV_ITEMS.splice(i, 1);
    }
    const idx = NAV_ITEMS.findIndex(x => x.id === 'profileRequests');
    NAV_ITEMS.splice(idx >= 0 ? idx + 1 : NAV_ITEMS.length, 0, { id:'profileRequestSummary', icon:'📄', title:'สรุปคำขอแก้ไขข้อมูลส่วนตัว', subtitle:'รายการที่อนุมัติ/ไม่อนุมัติแล้ว', group:'admin' });
  }
  ensureProfileSummaryNav();

  window.renderPage = function renderPageV57() {
    const item = NAV_ITEMS.find(x => x.id === state.page) || NAV_ITEMS[0];
    $('pageTitle').textContent = item.title;
    $('pageSubtitle').textContent = item.subtitle;
    renderNav();
    const pages = {
      dashboard: renderDashboard, calendar: renderCalendar, leave: renderLeavePage, myProfile: renderMyProfilePage,
      activities: renderActivitiesPage, hr: renderHrPage, hrSummary: renderHrSummaryPage, scheduler: renderSchedulerPage,
      schedule: renderMonthlySchedulePage, tradeRequests: renderTradeRequestsPage, positions: renderPositionsPage,
      ot: renderOtPage, audit: renderAuditPage, profileRequests: renderProfileRequestsPage,
      profileRequestSummary: renderProfileRequestSummaryPage, users: renderUsersPage, eligibility: renderEligibilityPage,
      positionMonth: renderPositionMonthPage, positionMonthView: renderPositionMonthViewPage
    };
    $('pageContent').innerHTML = (pages[state.page] || renderDashboard)();
  };

  window.resolveLoginIdentifier = async function resolveLoginIdentifierV57(loginId) {
    const raw = s(loginId);
    if (!raw) throw new Error('กรุณากรอกชื่อผู้ใช้หรืออีเมล');

    // The UI's explicit Username mode takes priority, even if the username contains @.
    const usernameMode = document.getElementById('loginForm')?.dataset?.v669LoginMode === 'username';
    // Email login: ส่งเข้า Supabase Auth ตรง ๆ ตามเดิม
    if (raw.includes('@') && !usernameMode) {
      const email = low(raw);
      if (!requireMahidolEmail(email)) throw new Error('ใช้ได้เฉพาะอีเมล @mahidol.ac.th');
      return email;
    }

    // Username login: หา email ที่ผูกกับ login_name ใน staff_profiles ก่อน แล้วค่อยนำ email ไป Auth
    const username = low(raw);
    if (!/^[^\s\x00-\x1f]{1,50}$/u.test(username)) throw new Error('Username ห้ามมีช่องว่างหรืออักขระควบคุม');
    // New literal resolver supports symbols such as %, _, #, @ without LIKE wildcards.
    try {
      const exact = await sb.rpc('resolve_login_identifier_v692',{p_identifier:username});
      if(!exact.error && exact.data) {
        if(!requireMahidolEmail(exact.data))throw new Error('บัญชีนี้ไม่ได้ใช้อีเมล Mahidol กรุณาติดต่อ Admin');
        return low(exact.data);
      }
      if(exact.error && /DUPLICATE_LOGIN_NAME/.test(String(exact.error.message||'')))
        throw new Error('ชื่อผู้ใช้นี้ซ้ำในระบบ กรุณาให้ Admin ตรวจบัญชี');
    } catch(e) {
      if(/ซ้ำในระบบ|ไม่ได้ใช้อีเมล/.test(String(e.message||'')))throw e;
    }

    try {
      const q = await sb
        .from('staff_profiles')
        .select('email, login_name, is_active')
        .eq('login_name', username)
        .limit(2);
      if (!q.error) {
        const rows = q.data || [];
        if (rows.length > 1) throw new Error('ชื่อผู้ใช้นี้ซ้ำในระบบ กรุณาให้ Admin ตรวจผู้ใช้งานและสิทธิ์');
        if (rows.length === 1) {
          const row = rows[0];
          if (row.is_active === false) throw new Error('บัญชีนี้ถูกปิดใช้งาน กรุณาติดต่อ Admin');
          if (!row.email) throw new Error('บัญชีนี้ยังไม่ได้ผูกอีเมล กรุณาติดต่อ Admin');
          if (!requireMahidolEmail(row.email)) throw new Error('บัญชีนี้ไม่ได้ใช้อีเมล Mahidol กรุณาติดต่อ Admin');
          return low(row.email);
        }
      } else {
        console.warn('[login] direct staff_profiles username lookup skipped:', q.error.message || q.error);
      }
    } catch (err) {
      if (err?.message && /ซ้ำ|ถูกปิด|ไม่ได้ผูก|ไม่ได้ใช้อีเมล/i.test(err.message)) throw err;
      console.warn('[login] direct staff_profiles username lookup failed:', err);
    }

    // Fallback สำหรับโปรเจกต์ที่เปิด RLS แล้ว anon อ่าน staff_profiles ไม่ได้
    for (const fn of ['resolve_login_identifier_v57', 'resolve_login_identifier_v56']) {
      try {
        const r = await sb.rpc(fn, { p_identifier: username });
        if (r.error) {
          const rpcMsg = String(r.error.message || '');
          if (/DUPLICATE_LOGIN_NAME/i.test(rpcMsg)) throw new Error('ชื่อผู้ใช้นี้ซ้ำในระบบ กรุณาให้ Admin ตรวจผู้ใช้งานและสิทธิ์');
          if (/ACCOUNT_INACTIVE/i.test(rpcMsg)) throw new Error('บัญชีนี้ถูกปิดใช้งาน กรุณาติดต่อ Admin');
          continue;
        }
        if (r.data) {
          const email = low(r.data);
          if (!requireMahidolEmail(email)) throw new Error('บัญชีนี้ไม่ได้ใช้อีเมล Mahidol กรุณาติดต่อ Admin');
          return email;
        }
      } catch (err) {
        if (err?.message && /ซ้ำ|ถูกปิด|ไม่ได้ใช้อีเมล/i.test(err.message)) throw err;
      }
    }
    throw new Error('ไม่พบชื่อผู้ใช้นี้ กรุณาตรวจสอบกับ Admin');
  };
  try { resolveLoginIdentifier = window.resolveLoginIdentifier; } catch (_) {}

  window.dashboardDutySortOrder = function dashboardDutySortOrderV57(date) {
    if (isHolidayDate(date)) return ['ชบด1','ชบด2','ชบด3'];
    if (isWeekend(date)) return ['ชบด1','ชบด2','ชบด3','ช3A','ช3B','ช9-เคิก','ช9-MT'];
    return ['ชบด1','ชบด2','ชบด3','ช4A','ช4B'];
  };
  window.sortDashboardDuties = function sortDashboardDutiesV57(rows, date) {
    const order = dashboardDutySortOrder(date);
    return [...(rows || [])].filter(r => order.includes(r.duty_code)).sort((a,b) => order.indexOf(a.duty_code) - order.indexOf(b.duty_code));
  };

  window.renderActivitiesPage = function renderActivitiesPageV57() {
    const editing = state.editingActivityId ? state.activities.find(x => x.id === state.editingActivityId) : null;
    const activityMonth = state.activityFilterMonth || state.monthKey || monthKey(new Date());
    const activityType = state.activityFilterType || '';
    const rows = [...(state.activities || [])]
      .filter(r => !activityMonth || String(r.start_date || '').slice(0,7) === activityMonth || String(r.end_date || '').slice(0,7) === activityMonth)
      .filter(r => !activityType || r.event_type === activityType)
      .sort((a,b) => String(a.start_date || '').localeCompare(String(b.start_date || '')) || String(a.start_time || '').localeCompare(String(b.start_time || '')));
    return `<div class="grid grid-2 activities-v57">
      <div class="card">
        <div class="section-title"><h3>${editing ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรมหน่วยงาน'}</h3>${editing ? '<button class="ghost-btn" data-cancel-edit-activity>ยกเลิกแก้ไข</button>' : ''}</div>
        <form id="activityForm" class="form-grid">
          <label class="wide">รายละเอียดกิจกรรม <input name="title" value="${escapeHtml(editing?.title || '')}" placeholder="เช่น ประชุมทีม / ออกหน่วยที่..." required></label>
          <label>ประเภท <select name="event_type" required>${ACTIVITY_TYPES.map(t => `<option ${editing?.event_type===t?'selected':''}>${t}</option>`).join('')}</select></label>
          <label>สถานที่ <input name="location" list="activityLocationList" value="${escapeHtml(editing?.location || '')}" placeholder="เลือกหรือพิมพ์เอง" required></label><datalist id="activityLocationList">${ACTIVITY_LOCATIONS.map(x => `<option value="${escapeHtml(x)}"></option>`).join('')}</datalist>
          <label>วันที่เริ่ม <input name="start_date" type="date" value="${editing?.start_date || todayStr()}" required></label>
          <label>วันที่สิ้นสุด <input name="end_date" type="date" value="${editing?.end_date || todayStr()}" required></label>
          <label>เวลาเริ่ม <input name="start_time" type="time" value="${editing?.start_time || ''}" required></label>
          <label>เวลาสิ้นสุด <input name="end_time" type="time" value="${editing?.end_time || ''}" required></label>
          <label>ผู้รับผิดชอบ <select name="owner_id" required><option value="">เลือกผู้รับผิดชอบ</option>${staffOptions(editing?.owner_id || currentStaffId())}</select></label>
          <label>เอกสารแนบ <input name="file" type="file"></label>
          <div class="wide"><div class="field-label">ผู้เข้าร่วม</div>${renderParticipantCheckboxes(asArray(editing?.participant_ids))}</div>
          <label class="wide">หมายเหตุเพิ่มเติม <textarea name="note" placeholder="ถ้ามี เช่น จำนวนคน / รายละเอียดเสริม">${escapeHtml(editing?.note || '')}</textarea></label>
          <button class="primary-btn wide" type="submit">${editing ? 'บันทึกการแก้ไข' : 'บันทึกกิจกรรม'}</button>
        </form>
      </div>
      <div class="card activity-list-card">
        <div class="section-title"><h3>กิจกรรมทั้งหมด</h3></div>
        <div class="toolbar compact-filter">
          <label>เดือน <input type="month" id="activityFilterMonth" value="${activityMonth}"></label>
          <label>ประเภท <select id="activityFilterType"><option value="">ทุกประเภท</option>${ACTIVITY_TYPES.map(t => `<option value="${t}" ${activityType===t?'selected':''}>${t}</option>`).join('')}</select></label>
        </div>
        ${rows.length ? renderActivityTableV57(rows) : empty('ไม่พบกิจกรรมตามตัวกรอง')}
      </div>
    </div>`;
  };

  function renderActivityTableV57(rows) {
    return `<div class="activity-card-list">${rows.map(r => {
      const participants = asArray(r.participant_ids).map(staffNick).filter(Boolean).join(', ') || '-';
      return `<div class="activity-row-card">
        <div class="activity-row-head"><div><b>${escapeHtml(r.title)}</b><br>${badge(r.event_type, activityClass(r.event_type))}</div><span class="muted">${formatThaiDate(r.start_date)}</span></div>
        <div class="activity-row-detail"><span>เวลา</span><b>${escapeHtml([r.start_time, r.end_time].filter(Boolean).join(' - ') || '-')}</b></div>
        <div class="activity-row-detail"><span>สถานที่</span><b>${escapeHtml(r.location || '-')}</b></div>
        <div class="activity-row-detail"><span>ผู้รับผิดชอบ</span><b>${escapeHtml(staffNick(r.owner_id) || '-')}</b></div>
        <div class="activity-row-detail"><span>ผู้เข้าร่วม</span><b>${escapeHtml(participants)}</b></div>
        <div class="actions">${(isAdmin() || r.created_by === currentStaffId() || r.owner_id === currentStaffId()) ? `<button class="tiny-btn" data-edit-activity="${r.id}">แก้ไข</button><button class="tiny-btn danger" data-delete-activity="${r.id}">ลบ</button>` : '<span class="muted">ดูอย่างเดียว</span>'}</div>
      </div>`;
    }).join('')}</div>`;
  }

  function daysInRange(start, end) { return datesBetween(start, end); }
  function noDutyCountsV57(staffId, mk, excludeId='') {
    let weekend = 0, weekday = 0;
    (state.leaves || []).filter(l => l.type === 'ไม่รับเวร' && isLeaveEffective(l) && idEq(l.staff_id, staffId) && !idEq(l.id, excludeId)).forEach(l => {
      daysInRange(l.start_date, l.end_date).forEach(d => {
        if (String(d).slice(0,7) !== mk) return;
        if (isWeekend(d)) weekend += 1; else weekday += 1;
      });
    });
    return { weekend, weekday };
  }
  function requestedNoDutyCountsV57(row, mk) {
    let weekend = 0, weekday = 0;
    daysInRange(row.start_date, row.end_date).forEach(d => {
      if (String(d).slice(0,7) !== mk) return;
      if (isWeekend(d)) weekend += 1; else weekday += 1;
    });
    return { weekend, weekday };
  }
  window.validateNoDutyLimit = function validateNoDutyLimitV57(row, excludeId='') {
    if (isAdmin() || row.type !== 'ไม่รับเวร') return null;
    const months = Array.from(new Set(daysInRange(row.start_date, row.end_date).map(d => String(d).slice(0,7))));
    for (const mk of months) {
      const oldC = noDutyCountsV57(row.staff_id, mk, excludeId);
      const newC = requestedNoDutyCountsV57(row, mk);
      if (oldC.weekend + newC.weekend > WEEKEND_NO_DUTY_LIMIT) return 'เดือนนี้ไม่รับเวรเสาร์-อาทิตย์ครบ 2 วันแล้ว';
      if (oldC.weekday + newC.weekday > WEEKDAY_NO_DUTY_LIMIT) return 'เดือนนี้ไม่รับเวรวันธรรมดาครบ 5 วันแล้ว';
    }
    return null;
  };

  const oldHandleChange = window.handleChange || handleChange;
  window.handleChange = function handleChangeV57(e) {
    const t = e.target;
    if (t.id === 'profileSummaryFilterStaff') { state.profileSummaryFilterStaff = t.value; renderPage(); return; }
    if (t.id === 'profileSummaryFilterMonth') { state.profileSummaryFilterMonth = t.value; renderPage(); return; }
    if (t.id === 'activityFilterMonth') { state.activityFilterMonth = t.value; renderPage(); return; }
    if (t.id === 'activityFilterType') { state.activityFilterType = t.value; renderPage(); return; }
    return oldHandleChange(e);
  };

  const oldHandleClick = window.handleClick || handleClick;
  window.handleClick = async function handleClickV57(e) {
    const t = e.target.closest('button, [data-page], [data-revert-profile-request]');
    if (t?.dataset?.revertProfileRequest) {
      if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น', { tone:'error' });
      const id = t.dataset.revertProfileRequest;
      const ok = await confirmDialog('ยืนยันย้อนกลับ', 'ย้อนข้อมูลกลับเป็นค่าเดิมของคำขอนี้หรือไม่?');
      if (!ok) return;
      const req = (state.profileChangeRequests || []).map(normalizeRequest).find(r => String(r.id) === String(id));
      if (!req) return showToast('ไม่พบคำขอ', { tone:'error' });
      if (!req.old_value && req.field_name !== 'login_name') return showToast('ไม่มีค่าเดิมสำหรับย้อนกลับ กรุณาแก้ในเมนูผู้ใช้งานและสิทธิ์', { tone:'error' });
      const patch = { updated_at: new Date().toISOString() };
      patch[req.field_name] = req.old_value || null;
      const { error } = await sb.from('staff_profiles').update(patch).eq('id', req.staff_id);
      if (error) return showToast(friendlyDbError(error), { tone:'error' });
      await loadAllData(); renderPage(); showToast('ย้อนกลับข้อมูลแล้ว');
      return;
    }
    return oldHandleClick(e);
  };

  window.showToast = function showToastV57(msg, opts={}) {
    const text = String(msg || 'ดำเนินการเรียบร้อย');
    const errorWords = /(ไม่สำเร็จ|ผิดพลาด|error|กรุณา|ไม่ได้|ไม่พบ|สิทธิ์ไม่พอ|ล้มเหลว|ไม่ถูกต้อง|หมดอายุ|ไม่สมบูรณ์|ปฏิเสธ|denied|invalid|failed|ครบ\s*\d+\s*วัน|ลิงก์)/i;
    const tone = opts.tone || (errorWords.test(text) ? 'error' : 'success');
    const title = opts.title || (tone === 'error' ? 'แจ้งเตือน' : 'สำเร็จ');
    showModal(`<div class="app-alert ${tone}"><div class="app-alert-icon">${tone === 'error' ? '!' : '✓'}</div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p><div class="confirm-actions"><button class="primary-btn" data-app-alert-ok>ตกลง</button></div></div>`, { small:true });
  };

  window.bindGlobalEvents = function bindGlobalEventsV57() {
    $('modalClose').addEventListener('click', closeModal);
    $('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
    $('mobileMenuBtn').addEventListener('click', () => {
      const sidebar = $('sidebar');
      if (window.innerWidth > 820) {
        document.body.classList.toggle('cnmi-sidebar-hidden');
        sidebar.classList.remove('collapsed');
        document.body.classList.remove('sidebar-collapsed');
      } else {
        sidebar.classList.toggle('open');
        document.body.classList.toggle('sidebar-open', sidebar.classList.contains('open'));
      }
    });
    document.addEventListener('click', e => {
      if (window.innerWidth > 820) return;
      const sidebar = $('sidebar'); const btn = $('mobileMenuBtn');
      if (sidebar?.classList.contains('open') && !sidebar.contains(e.target) && btn && !btn.contains(e.target)) {
        sidebar.classList.remove('open'); document.body.classList.remove('sidebar-open');
      }
    });
    $('reloadBtn').addEventListener('click', async () => { await loadAllData(); renderPage(); });
    $('logoutBtn').addEventListener('click', async () => {
      if (sb) { try { await logAuth('LOGOUT'); } catch (_) {} }
      await forceBrowserLogoutV200('normal-logout-button');
    });

    $('loginForm').addEventListener('submit', async e => {
      e.preventDefault();
      const loginId = $('loginEmail').value.trim(); const password = $('loginPassword').value;
      setBusy(true, 'กำลังเข้าสู่ระบบ');
      let email = '';
      try { email = await resolveLoginIdentifier(loginId); }
      catch (err) { setBusy(false); return showToast(err.message || 'ไม่พบชื่อผู้ใช้', { tone:'error' }); }
      const { error } = await sb.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) {
        const msg = String(error.message || '');
        if (msg.toLowerCase().includes('invalid login credentials')) return showToast('อีเมลหรือรหัสผ่านไม่ถูกต้อง หากเป็นการล็อกอินครั้งแรกหรือลืมรหัสผ่าน ให้ใช้อีเมลมหิดล และรหัสผ่าน CNMI@ ตามด้วยรหัสพนักงาน', { tone:'error' });
        return showToast(msg, { tone:'error' });
      }
    });

    $('setupPasswordForm').addEventListener('submit', async e => {
      e.preventDefault();
      const email = $('setupPasswordEmail').value.trim().toLowerCase();
      if (!requireMahidolEmail(email)) return showToast('ใช้ได้เฉพาะอีเมล @mahidol.ac.th', { tone:'error' });
      setBusy(true, 'กำลังส่งลิงก์ตั้งรหัสผ่านใหม่');
      try {
        const result = await requestPasswordSetupLink(email);
        showToast(result?.sentBy === 'MailApp' ? 'ส่งอีเมลตั้งรหัสผ่านแล้ว กรุณาเช็ก Inbox / Spam' : 'ถ้าอีเมลนี้อยู่ในรายชื่อเจ้าหน้าที่ ระบบจะส่งลิงก์ให้ตั้งรหัสผ่านใหม่');
      } catch (err) { showToast(err.message || 'ส่งลิงก์ไม่สำเร็จ', { tone:'error' }); }
      finally { setBusy(false); }
    });

    $('resetPasswordForm').addEventListener('submit', async e => {
      e.preventDefault();
      const loginName = s($('recoveryLoginName')?.value); const password = $('newPassword').value;
      if (!loginName) return showToast('กรุณาตั้งชื่อผู้ใช้', { tone:'error' });
      if (!/^[^\s\x00-\x1f]{6,50}$/u.test(loginName)) return showToast('Username อย่างน้อย 6 ตัว ไม่มีช่องว่าง', { tone:'error' });
      if (!password) return showToast('กรุณากรอกรหัสผ่านใหม่', { tone:'error' });
      const { data: beforeUpdate } = await sb.auth.getSession();
      const recoveryEmail = beforeUpdate?.session?.user?.email || state.session?.user?.email || '';
      if (!recoveryEmail) return showToast('ลิงก์หมดอายุหรือไม่สมบูรณ์ กรุณาขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง', { tone:'error' });
      setBusy(true, 'กำลังบันทึกชื่อผู้ใช้และรหัสผ่าน');
      try {
        let r = await sb.rpc('set_initial_login_name_v56', { p_email: recoveryEmail, p_login_name: loginName });
        if (r.error) r = await sb.rpc('set_initial_login_name_v44', { p_email: recoveryEmail, p_login_name: loginName });
        if (r.error) throw r.error;
        RECOVERY_INTENT = false;
        cleanAuthUrl(false);
        const { error } = await sb.auth.updateUser({ password });
        if (error) throw error;
        clearPasswordSetupForced();
        RECOVERY_INTENT = false;
        AUTH_LINK_PROCESSING = false;
        $('resetPasswordForm').classList.add('hidden');
        const { data } = await sb.auth.getSession(); state.session = data.session;
        showToast('บันทึกชื่อผู้ใช้และรหัสผ่านแล้ว'); await enterApp();
      } catch (err) { setPasswordSetupForced('password-update-failed'); RECOVERY_INTENT = true; showToast(err.message || 'บันทึกไม่สำเร็จ', { tone:'error' }); }
      finally { setBusy(false); }
    });

    document.body.addEventListener('click', handleClick);
    document.body.addEventListener('change', handleChange);
    document.body.addEventListener('submit', handleSubmit);
    // V75: restore drag/drop listeners that were accidentally omitted by later sidebar/login override.
    document.body.dataset.v75DndGuard = '1';
    document.body.addEventListener('dragstart', handleDragStart);
    document.body.addEventListener('dragover', handleDragOver);
    document.body.addEventListener('dragleave', handleDragLeave);
    document.body.addEventListener('drop', handleDrop);
  };
})();
/* V153 targeted SRS patch: exact leave labels, role-position no-duty logic, days-off strict rule, sidebar hide */
(function v153TargetedFixes(){
  function truthy(v) { return v === true || ['true','1','yes','y','active','ใช้งาน','เปิด','จัดเวร'].includes(String(v ?? '').trim().toLowerCase()); }
  function pickLeaveText(row) {
    const candidates = [row?.leave_type, row?.reason_type, row?.leave_category, row?.sub_type, row?.type, row?.reason, row?.note, row?.title]
      .map(v => String(v ?? '').split(':::')[0].trim())
      .filter(Boolean);
    const known = ['ลาป่วย','ลากิจ','ลาพักผ่อน','ลาพักร้อน','ลาคลอด','ไม่รับเวร','ลาอุปสมบท','ลาอบรม','ลาอื่นๆ','อื่นๆ'];
    for (const k of known) {
      const hit = candidates.find(t => t === k || t.includes(k));
      if (hit) return k === 'อื่นๆ' ? 'ลาอื่นๆ' : (k === 'ลาพักร้อน' ? 'ลาพักผ่อน' : k);
    }
    const generic = candidates.find(t => !['ลา/ไม่รับเวร','ลางาน','ลา'].includes(t));
    if (generic) return generic;
    return candidates.includes('ไม่รับเวร') ? 'ไม่รับเวร' : 'ลาอื่นๆ';
  }

  try {
    isActiveStaff = window.isActiveStaff = function isActiveStaffV153(s) {
      if (!s) return false;
      if (Object.prototype.hasOwnProperty.call(s, 'active')) return truthy(s.active);
      if (Object.prototype.hasOwnProperty.call(s, 'is_active')) return truthy(s.is_active);
      return false;
    };
    isRosterStatusEnabled = window.isRosterStatusEnabled = function isRosterStatusEnabledV153(s) {
      if (!s) return false;
      const keys = ['roster_enabled','duty_enabled','can_roster','is_roster_enabled','schedule_enabled','is_schedule_enabled','จัดเวร','สถานะจัดเวร'];
      const key = keys.find(k => Object.prototype.hasOwnProperty.call(s, k));
      return key ? truthy(s[key]) : false;
    };
    isActiveRosterStaff = window.isActiveRosterStaff = function isActiveRosterStaffV153(s) {
      return isActiveStaff(s) && isRosterStatusEnabled(s) && s?.staff_type !== 'แพทย์' && !s?.maternity_status;
    };
    isRosterEnabled = window.isRosterEnabled = function isRosterEnabledV153(s) { return isActiveRosterStaff(s); };
    isDailyPositionEnabled = window.isDailyPositionEnabled = function isDailyPositionEnabledV153(s) {
      return isActiveStaff(s) && s?.staff_type !== 'แพทย์' && !s?.maternity_status && s?.position_training_status !== 'งดจัดชั่วคราว' && s?.position_training_status !== 'น้องใหม่ / ยังไม่จัดอัตโนมัติ';
    };
  } catch (_) {}

  try {
    leaveDisplayType = window.leaveDisplayType = function leaveDisplayTypeV153(row) { return pickLeaveText(row); };
    isNoDutyLeaveType = window.isNoDutyLeaveType = function isNoDutyLeaveTypeV153(typeOrRow) {
      const t = typeof typeOrRow === 'object' ? leaveDisplayType(typeOrRow) : String(typeOrRow || '').split(':::')[0].trim();
      return t === 'ไม่รับเวร';
    };
    leaveCellClass = window.leaveCellClass = function leaveCellClassV153(typeOrRow) {
      const t = typeof typeOrRow === 'object' ? leaveDisplayType(typeOrRow) : String(typeOrRow || '').split(':::')[0].trim();
      if (t === 'ลากิจ') return 'leave-personal';
      if (t === 'ลาป่วย') return 'leave-sick';
      if (t === 'ลาพักผ่อน' || t === 'ลาพักร้อน') return 'leave-vacation';
      if (t === 'ลาคลอด') return 'leave-maternity';
      if (t === 'ไม่รับเวร') return 'leave-no-duty';
      return 'leave-other';
    };
    leaveCellBadge = window.leaveCellBadge = function leaveCellBadgeV153(row) {
      if (!row) return '';
      const t = leaveDisplayType(row);
      return `<span class="mini-status ${leaveCellClass(row)}">${escapeHtml(t)}</span>`;
    };
  } catch (_) {}

  try {
    calculateDaysOff = window.calculateDaysOff = function calculateDaysOffV157(staffId, key=state.monthKey, assignments=scheduleAssignmentsForMonth(key)) {
      return scheduleMonthDates(key).reduce((sum, date) => {
        // ชั้นนอกสุดต้องเป็นประเภทวันเท่านั้น: วันธรรมดาไม่ถูกนับเสมอ
        const isCalendarOff = isWeekend(date) || isHolidayDate(date);
        if (!isCalendarOff) return sum;

        // ถ้ามีเวรใดๆ ในวันหยุดนั้น ห้ามนับเป็นวันหยุดสะสม
        const hasDuty = hasAnyDutyOn(staffId, date, assignments);
        if (hasDuty) return sum;

        // สถานะ ลา / ไม่รับเวร ไม่ขัดขวางการนับ หากเป็นวันหยุดและไม่มีเวร
        return sum + 1;
      }, 0);
    };
  } catch (_) {}

  try {
    renderGridView = window.renderGridView = function renderGridViewV153(staffList, assignments, key=state.monthKey) {
      const dates = scheduleMonthDates(key);
      return `<div class="table-wrap clean-grid-wrap"><table id="scheduleTable" class="clean-schedule-grid"><thead><tr><th class="clean-sticky-col">เจ้าหน้าที่</th>${dates.map(date => {
        const d = parseDate(date);
        const off = isWeekend(date) || isHolidayDate(date);
        const hname = isHolidayDate(date) ? `<br><small>${escapeHtml(holidayName(date))}</small>` : '';
        return `<th class="${off ? 'offday-col' : ''}">${d.getDate()}<br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span>${hname}</th>`;
      }).join('')}</tr></thead><tbody>${(staffList || []).filter(isRosterEnabled).map(st => {
        const bg = staffColor(st);
        const fg = textColorFor(bg);
        return `<tr><th class="clean-sticky-col clean-staff-cell" style="--staff-bg:${bg};--staff-fg:${fg};background:${bg};color:${fg}"><button type="button" data-staff-stat="${st.id}">${escapeHtml(st.nickname || st.full_name || '-')}</button></th>${dates.map(date => {
          const shifts = (assignments || [])
            .filter(a => String(a?.staff_id) === String(st.id) && normalizeDateKey(a?.duty_date) === date)
            .sort((a,b) => dutySortIndex(a?.duty_code) - dutySortIndex(b?.duty_code));
          const off = isWeekend(date) || isHolidayDate(date);
          const leave = activeLeaveRecordOn(st.id, date);
          const leaveCls = leave ? leaveCellClass(leave) : '';
          const leaveHtml = leave ? leaveCellBadge(leave) : '';
          const shiftHtml = shifts.length ? shifts.map(a => {
            const attrs = canRequestTrade(a) ? `data-trade-duty="${a.id}"` : `data-staff-stat="${st.id}"`;
            return `<button type="button" class="clean-shift-pill" style="--staff-bg:${bg};--staff-fg:${fg};background:${bg};color:${fg}" ${attrs}>${escapeHtml(dutyDisplayLabel(a?.duty_code))}</button>`;
          }).join('') : '';
          return `<td class="${off ? 'offday-col' : ''} ${leaveCls}"><div class="clean-cell-stack">${leaveHtml}${shiftHtml}${(!shiftHtml && off && !leave) ? '<span class="muted">หยุด</span>' : ''}</div></td>`;
        }).join('')}</tr>`;
      }).join('')}</tbody></table></div>`;
    };
  } catch (_) {}

  try {
    buildMonthPositionSummary = window.buildMonthPositionSummary = function buildMonthPositionSummaryV153(rows, dates) {
      const dateSet = new Set(dates || []);
      const summary = {};
      (rows || []).forEach(r => {
        if (!r?.staff_id || !r?.work_date || (dateSet.size && !dateSet.has(r.work_date))) return;
        if (isNoPositionDay(r.work_date)) return;
        const leave = activeLeaveRecordOn(r.staff_id, r.work_date);
        if (leave && !isNoDutyLeaveType(leave)) return;
        const st = state.staff.find(s => String(s.id) === String(r.staff_id));
        if (!st || !isDailyPositionEnabled(st)) return;
        summary[r.staff_id] = summary[r.staff_id] || { zones:{}, positions:{}, dates:new Set(), rows:[] };
        const zone = r.zone || 'ไม่ระบุห้อง';
        const code = r.position_code || 'ไม่ระบุตำแหน่ง';
        summary[r.staff_id].zones[zone] = (summary[r.staff_id].zones[zone] || 0) + 1;
        summary[r.staff_id].positions[code] = (summary[r.staff_id].positions[code] || 0) + 1;
        summary[r.staff_id].dates.add(r.work_date);
        summary[r.staff_id].rows.push(r);
      });
      return summary;
    };


    function monthPositionExpectedTemplatesForDate(date) {
      const key = normalizeDateKey(date);
      if (!key || isWeekend(key) || isHolidayDate(key)) return [];
      const list = hasOuting(key)
        ? [...OUTING_POSITIONS, ...DEFAULT_POSITIONS.filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual')]
        : DEFAULT_POSITIONS;
      const seen = new Set();
      const out = [];
      list.forEach(p => {
        const code = positionBaseCode(p?.code || '');
        if (!code || seen.has(code)) return;
        seen.add(code);
        out.push({ ...p, code });
      });
      return out;
    }

    function monthPositionAssignedCodeSet(rows, date) {
      const key = normalizeDateKey(date);
      const assigned = new Set();
      (rows || []).forEach(r => {
        if (normalizeDateKey(r?.work_date) !== key) return;
        if (!r?.staff_id) return;
        const code = positionBaseCode(r?.position_code || r?.code || '');
        if (!code || code === 'รอตรวจสอบ') return;
        assigned.add(code);
      });
      return assigned;
    }

    function monthPositionMissingRolesForDate(rows, date) {
      const expected = monthPositionExpectedTemplatesForDate(date);
      const assigned = monthPositionAssignedCodeSet(rows, date);
      return expected.filter(p => !assigned.has(positionBaseCode(p.code)));
    }

    function renderMonthPositionMissingCell(date, rows) {
      const key = normalizeDateKey(date);
      if (isWeekend(key) || isHolidayDate(key)) return `<th class="missing-role-cell no-position-day">ไม่จัด</th>`;
      const missing = monthPositionMissingRolesForDate(rows, key);
      if (!missing.length) return `<th class="missing-role-cell complete">ครบ</th>`;
      return `<th class="missing-role-cell has-missing">${missing.map(p => `<span>${escapeHtml(positionLabelForCell(p.code))}</span>`).join('')}</th>`;
    }

    renderMonthPositionMatrix = window.renderMonthPositionMatrix = function renderMonthPositionMatrixV153(rows, dates) {
      if (!(rows || []).length) return empty('ยังไม่มีแผนรายเดือน กด “สร้างแผนทั้งเดือน” ก่อน');
      const byCell = {};
      (rows || []).forEach((r, idx) => {
        if (!r?.staff_id || !r?.work_date) return;
        const key = `${r.staff_id}|${r.work_date}`;
        byCell[key] = byCell[key] || [];
        byCell[key].push({ ...r, _idx: idx });
      });
      const canEdit = isAdmin() && state.page === 'positionMonth';
      const displayStaff = orderedStaff(state.staff.filter(s => isDailyPositionEnabled(s) || (rows || []).some(r => String(r?.staff_id) === String(s.id))));
      return `<div class="monthly-matrix-wrap v153-position-matrix v158-position-matrix">
        <div class="matrix-legend"><span class="legend-box weekend"></span> WEEKEND/HOLIDAY = ไม่จัดตำแหน่ง <span class="legend-box outing"></span> ออกหน่วย <span class="legend-box leave"></span> แสดงเฉพาะลางานจริง / ไม่รับเวรยังจัดตำแหน่งได้ ${canEdit ? '<span class="hint">Admin เลือกตำแหน่งในช่องได้ แล้วกดบันทึกแผนทั้งเดือน</span>' : ''}</div>
        <div class="table-wrap month-position-matrix"><table><thead><tr><th class="sticky-col staff-col">เจ้าหน้าที่</th>${(dates || []).map(date => {
          const d = parseDate(date);
          const cls = isHolidayDate(date) ? 'holiday-head' : isWeekend(date) ? 'weekend-head' : hasOuting(date) ? 'outing-head' : '';
          return `<th class="date-head ${cls}"><b>${d.getDate()}</b><br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span></th>`;
        }).join('')}</tr><tr class="missing-role-row"><th class="sticky-col staff-col missing-role-head">ยังขาด</th>${(dates || []).map(date => renderMonthPositionMissingCell(date, rows || [])).join('')}</tr></thead><tbody>
          ${displayStaff.map(st => `<tr><td class="sticky-col staff-col staff-color-cell" style="background:${staffColor(st)};color:${textColorFor(staffColor(st))}"><button class="staff-summary-trigger compact-staff-summary" data-month-position-stat="${st.id}" type="button" title="ดูสรุปตำแหน่งรายเดือนของ ${escapeHtml(st.nickname || st.full_name || '')}"><b>${escapeHtml(st.nickname || st.full_name || '-')}</b><span>(ดูสรุป)</span></button></td>${(dates || []).map(date => renderMonthPositionCell(st, date, byCell[`${st.id}|${date}`] || [], canEdit)).join('')}</tr>`).join('')}
        </tbody></table></div>
      </div>`;
    }

    renderMonthPositionCell = window.renderMonthPositionCell = function renderMonthPositionCellV153(staff, date, cellRows, canEdit=false) {
      const key = normalizeDateKey(date);
      const isWeekendDay = isWeekend(key);
      const isHolidayDay = isHolidayDate(key);
      if (isWeekendDay || isHolidayDay) {
        return `<td class="matrix-cell no-position-day ${isHolidayDay ? 'holiday-cell' : 'weekend-cell'}"><span>${isHolidayDay ? 'HOLIDAY' : 'WEEKEND'}</span></td>`;
      }
      const leaveRow = activeLeaveRecordOn(staff?.id, key);
      const leaveType = leaveDisplayType(leaveRow);
      const isRealLeave = !!leaveRow && !isNoDutyLeaveType(leaveRow);
      const outing = hasOuting(key);
      const row = (cellRows || [])[0] || null;
      const cleanCodes = (cellRows || []).map(r => positionLabelForCell(r?.position_code || r?.code)).filter(Boolean);
      const cls = `${outing ? 'outing-cell' : ''} ${isRealLeave ? 'leave-cell ' + leaveCellClass(leaveRow) : ''} ${!cleanCodes.length && !isRealLeave ? 'needs-review-cell' : ''}`.trim();
      if (canEdit && !isRealLeave) {
        const current = row?.position_code || '';
        const options = monthPositionRoleOptionsForDate(key, current);
        return `<td class="matrix-cell ${cls}"><select class="month-position-select" data-month-position-edit="${key}|${staff?.id}"><option value="">รอตรวจสอบ</option>${options.map(t => `<option value="${escapeHtml(t.code)}" ${current===t.code?'selected':''}>${escapeHtml(positionLabelForCell(t.code))}</option>`).join('')}</select>${outing ? '<div class="cell-note">ออกหน่วย</div>' : ''}</td>`;
      }
      const text = cleanCodes.length ? cleanCodes.join('<br>') : (isRealLeave ? escapeHtml(leaveType) : '');
      const leaveMark = isRealLeave ? '<div class="cell-note">ลางาน</div>' : '';
      const outingMark = outing && cleanCodes.length ? '<div class="cell-note">ออกหน่วย</div>' : '';
      return `<td class="matrix-cell ${cls}">${text ? `<span>${text}</span>` : ''}${leaveMark}${outingMark}</td>`;
    };
  } catch (_) {}

  try {
    const WEEKLY_AUTO_FILL_POSITION_CODES = new Set(['DR-Processing', 'BB-Report']);

    window.monthPositionRoleOptionsForDate = monthPositionRoleOptionsForDate = function monthPositionRoleOptionsForDateV154(date, currentCode='') {
      const isOutingDay = hasOuting(normalizeDateKey(date));
      const allowed = (isOutingDay
        ? [
            ...DEFAULT_POSITIONS.filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual'),
            ...OUTING_POSITIONS
          ]
        : DEFAULT_POSITIONS.filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual' || p.zone === 'Donor Room'));
      const seen = new Set();
      const options = [];
      allowed.forEach(p => {
        if (!p?.code || seen.has(p.code)) return;
        seen.add(p.code);
        options.push(p);
      });
      if (currentCode && !seen.has(currentCode)) {
        const current = positionTemplateByCode(currentCode, date) || ALL_POSITION_TEMPLATES.find(p => p.code === currentCode);
        if (current?.code) options.push(current);
      }
      return options;
    };

    window.isRealMonthlyPositionLeave = isRealMonthlyPositionLeave = function isRealMonthlyPositionLeaveV154(staffId, date) {
      const leave = activeLeaveRecordOn(staffId, normalizeDateKey(date));
      return !!leave && !isNoDutyLeaveType(leave);
    };

    window.weekdayDatesForSameWorkWeek = weekdayDatesForSameWorkWeek = function weekdayDatesForSameWorkWeekV154(date) {
      const base = parseDate(normalizeDateKey(date));
      const day = base.getDay();
      const diffToMonday = day === 0 ? -6 : 1 - day;
      const monday = new Date(base);
      monday.setDate(base.getDate() + diffToMonday);
      return Array.from({ length: 5 }, (_, i) => {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      });
    };

    window.canAutoFillMonthPositionCell = canAutoFillMonthPositionCell = function canAutoFillMonthPositionCellV154(staffId, date) {
      const key = normalizeDateKey(date);
      if (isWeekend(key) || isHolidayDate(key)) return false;
      if (isRealMonthlyPositionLeave(staffId, key)) return false;
      return true;
    };

    window.upsertMonthPositionDraftCell = upsertMonthPositionDraftCell = function upsertMonthPositionDraftCellV154(rows, date, staffId, code) {
      const d = normalizeDateKey(date);
      const sid = String(staffId || '');
      const next = (rows || []).filter(r => !(normalizeDateKey(r?.work_date) === d && String(r?.staff_id || '') === sid));
      if (code) next.push(makeMonthPositionRow(d, staffId, code));
      return next;
    };

    applyMonthPositionEdit = window.applyMonthPositionEdit = function applyMonthPositionEditV154(value, encoded) {
      if (!isAdmin()) return;
      const [dateRaw, staffId] = String(encoded || '').split('|');
      const date = normalizeDateKey(dateRaw);
      if (!date || !staffId) return;
      ensureMonthPositionDraftForEdit();
      let rows = state.monthPositionDraft?.rows || [];
      const selectedCode = String(value || '').trim();
      const isWeeklyAutoFill = WEEKLY_AUTO_FILL_POSITION_CODES.has(selectedCode);
      const targetDates = isWeeklyAutoFill ? weekdayDatesForSameWorkWeek(date) : [date];
      let changed = 0;
      let cleared = 0;
      targetDates.forEach(d => {
        if (!canAutoFillMonthPositionCell(staffId, d)) return;
        if (isWeeklyAutoFill) {
          const before = rows.length;
          rows = rows.filter(r => {
            const sameDate = normalizeDateKey(r?.work_date) === d;
            const samePosition = String(positionBaseCode(r?.position_code || r?.code || '')) === selectedCode;
            const otherStaff = String(r?.staff_id || '') !== String(staffId || '');
            return !(sameDate && samePosition && otherStaff);
          });
          cleared += before - rows.length;
        }
        rows = upsertMonthPositionDraftCell(rows, d, staffId, selectedCode);
        changed += 1;
      });
      state.monthPositionDraft.rows = rows;
      rebalanceMonthPositionDraft();
      renderPage();
      if (isWeeklyAutoFill) {
        showToast(`เติม ${positionLabelForCell(selectedCode)} ให้วันทำงานสัปดาห์นี้แล้ว ${changed} ช่อง${cleared ? ` และเคลียร์ตำแหน่งซ้ำของคนอื่น ${cleared} ช่อง` : ''}`);
      } else {
        showToast('ปรับตำแหน่งในร่างแล้ว กดบันทึกแผนทั้งเดือนเพื่อบันทึกจริง');
      }
    }
  } catch (_) {}

  try {
    const oldBind = window.bindGlobalEvents || bindGlobalEvents;
    bindGlobalEvents = window.bindGlobalEvents = function bindGlobalEventsV153() {
      oldBind();
      const btn = document.getElementById('mobileMenuBtn');
      const sidebar = document.getElementById('sidebar');
      if (!btn || !sidebar || btn.dataset.v153SidebarBound === '1') return;
      btn.dataset.v153SidebarBound = '1';
      btn.addEventListener('click', function(ev) {
        if (window.innerWidth > 820) {
          ev.stopImmediatePropagation();
          document.body.classList.toggle('cnmi-sidebar-hidden');
          sidebar.classList.remove('open','collapsed');
          document.body.classList.remove('sidebar-open','sidebar-collapsed');
          setTimeout(() => window.dispatchEvent(new Event('resize')), 0);
        }
      }, true);
    };
  } catch (_) {}
})();

/* =========================================================
   V159 UI/Interaction patch: compact monthly positions,
   roster slot swap DnD, scroll preservation, leave filters
   ========================================================= */
(function () {
  const VERSION = 'V159';

  function normId(v) { return String(v ?? '').trim(); }
  function safeDateKey(v) { return normalizeDateKey(v || ''); }
  function getSlotId(slot) { return slot ? (slot.id || slot._temp_id || '') : ''; }

  function captureScrollState() {
    const nodes = Array.from(document.querySelectorAll('.table-wrap, .staff-pool, #sidebar'));
    return {
      x: window.scrollX || 0,
      y: window.scrollY || 0,
      nodes: nodes.map((el, idx) => ({ idx, left: el.scrollLeft || 0, top: el.scrollTop || 0 }))
    };
  }

  function restoreScrollState(snapshot) {
    if (!snapshot) return;
    requestAnimationFrame(() => {
      window.scrollTo(snapshot.x || 0, snapshot.y || 0);
      const nodes = Array.from(document.querySelectorAll('.table-wrap, .staff-pool, #sidebar'));
      (snapshot.nodes || []).forEach(s => {
        const el = nodes[s.idx];
        if (!el) return;
        el.scrollLeft = s.left || 0;
        el.scrollTop = s.top || 0;
      });
    });
  }

  function keepScrollAction(t) {
    if (!t) return false;
    const ds = t.dataset || {};
    return t.hasAttribute('data-save-roster')
      || t.hasAttribute('data-publish-roster')
      || t.hasAttribute('data-lock-roster')
      || t.hasAttribute('data-clear-roster-month')
      || t.hasAttribute('data-restore-roster-month')
      || t.hasAttribute('data-generate-roster')
      || t.hasAttribute('data-auto-assign')
      || ds.clearSlot !== undefined
      || ds.toggleLockSlot !== undefined
      || ds.rosterSlotSelect !== undefined
      || t.hasAttribute('data-save-month-positions')
      || t.hasAttribute('data-clear-month-positions')
      || t.hasAttribute('data-restore-month-positions');
  }

  function fiscalYearCE(dateStr) {
    const key = safeDateKey(dateStr);
    if (!key) return new Date().getFullYear() + (new Date().getMonth() + 1 >= 10 ? 1 : 0);
    const d = parseDate(key);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    return m >= 10 ? y + 1 : y;
  }

  function fiscalYearRangeCE(fy) {
    const n = Number(fy);
    return { start: `${n - 1}-10-01`, end: `${n}-09-30` };
  }

  function leaveOverlapsFiscalYear(row, fy) {
    if (!fy) return true;
    const { start, end } = fiscalYearRangeCE(fy);
    const rs = safeDateKey(row?.start_date);
    const re = safeDateKey(row?.end_date || row?.start_date);
    if (!rs || !re) return false;
    return re >= start && rs <= end;
  }

  function fiscalYearOptions(rows) {
    const set = new Set([fiscalYearCE(todayStr())]);
    (rows || []).forEach(r => {
      const a = fiscalYearCE(r.start_date);
      const b = fiscalYearCE(r.end_date || r.start_date);
      for (let y = Math.min(a, b); y <= Math.max(a, b); y++) set.add(y);
    });
    return Array.from(set).sort((a, b) => b - a);
  }

  function filteredLeaveRows(baseRows) {
    const type = state.leaveFilterType || '';
    const fy = state.leaveFilterFiscalYear || '';
    const staffId = state.leaveFilterStaff || '';
    return (baseRows || []).filter(r => {
      if (type && leaveDisplayType(r) !== type) return false;
      if (fy && !leaveOverlapsFiscalYear(r, fy)) return false;
      if (staffId && String(r.staff_id) !== String(staffId)) return false;
      return true;
    });
  }

  function renderLeaveFilterBar(baseRows, adminMode) {
    const types = Array.from(new Set([...(LEAVE_TYPES || []), ...(baseRows || []).map(leaveDisplayType).filter(Boolean)]));
    const fyOptions = fiscalYearOptions(baseRows || []);
    const currentType = state.leaveFilterType || '';
    const currentFy = state.leaveFilterFiscalYear || '';
    const currentStaff = state.leaveFilterStaff || '';
    return `<div class="leave-filter-bar compact-filter">
      <label>ประเภทลา
        <select id="leaveFilterType"><option value="">ทั้งหมด</option>${types.map(t => `<option value="${escapeHtml(t)}" ${currentType === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}</select>
      </label>
      <label>ปีงบประมาณ
        <select id="leaveFilterFiscalYear"><option value="">ทั้งหมด</option>${fyOptions.map(y => `<option value="${y}" ${String(currentFy) === String(y) ? 'selected' : ''}>ปีงบประมาณ ${y + 543}</option>`).join('')}</select>
      </label>
      ${adminMode ? `<label>ชื่อเจ้าหน้าที่
        <select id="leaveFilterStaff"><option value="">ทุกคน</option>${staffOptionList(currentStaff, s => isActiveStaff(s))}</select>
      </label>` : ''}
    </div>`;
  }

  renderLeavePage = window.renderLeavePage = function renderLeavePageV159() {
    const adminMode = isAdmin();
    const baseRows = state.leaves.filter(x => adminMode || x.staff_id === currentStaffId());
    const rows = filteredLeaveRows(baseRows);
    const editing = state.editingLeaveId ? state.leaves.find(x => x.id === state.editingLeaveId) : null;
    const selectedStaff = editing?.staff_id || currentStaffId();
    const selectedPhone = editing?.contact_phone || staffPhone(selectedStaff);
    return `
      <div class="grid grid-2">
        <div class="card">
          <div class="section-title"><h3>${editing ? 'แก้ไขรายการ' : 'แจ้งลา / ไม่รับเวร'}</h3>${editing ? '<button class="ghost-btn" data-cancel-edit-leave>ยกเลิกแก้ไข</button>' : ''}</div>
          <form id="leaveForm" class="form-grid">
            ${adminMode ? `<label class="wide">บันทึกให้เจ้าหน้าที่ <select name="staff_id" id="leaveStaffSelect" required>${staffOptions(selectedStaff)}</select><span class="hint">Admin เพิ่ม/แก้ไข/ยกเลิกแทน staff ได้ รวมถึงลาย้อนหลัง กรณีเจ้าหน้าที่ไม่สะดวกบันทึกเอง</span></label>` : ''}
            <label>ประเภท
              <select name="type" required>${LEAVE_TYPES.map(t => `<option ${leaveDisplayType(editing) === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
            </label>
            <label>วันที่เริ่ม <input name="start_date" type="date" value="${editing?.start_date || todayStr()}" required></label>
            <label>วันที่สิ้นสุด <input name="end_date" type="date" value="${editing?.end_date || todayStr()}" required></label>
            <label>ช่วงเวลา
              <select name="leave_period">
                ${['เต็มวัน','ครึ่งเช้า 08:00-12:30','ครึ่งบ่าย 11:30-16:00'].map(v => `<option value="${v}" ${(editing?.leave_period || 'เต็มวัน') === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </label>
            <label>เบอร์ติดต่อระหว่างลา <input name="contact_phone" id="leaveContactPhone" value="${escapeHtml(selectedPhone || '')}" placeholder="ระบบเติมจากข้อมูลเจ้าหน้าที่ให้อัตโนมัติ"></label>
            <label>แนบไฟล์ (ถ้ามี) <input name="file" type="file"><span class="hint">ไม่บังคับแนบไฟล์ ถ้ามีเอกสารค่อยแนบได้</span></label>
            ${adminMode ? `<label class="wide">เหตุผลที่ Admin บันทึกแทน / ย้อนหลัง <textarea name="admin_record_reason" placeholder="เช่น น้องไม่สะดวกเข้าระบบ / บันทึกย้อนหลังตามใบลา / แจ้งทางโทรศัพท์">${escapeHtml(editing?.admin_record_reason || '')}</textarea></label>` : ''}
            <label class="wide">หมายเหตุ <textarea name="note" placeholder="ระบุรายละเอียดเพิ่มเติม">${escapeHtml(editing?.note || '')}</textarea></label>
            <div class="notice soft-notice wide">ถ้าวันที่ขอลามีการประกาศตารางตำแหน่งกลางวัน รายวันแล้ว ระบบยังบันทึกได้ แต่จะแจ้งเตือนให้ติดต่ออินชาร์จหรือหัวหน้า เพื่อให้ปรับตำแหน่งหน้างานทันที</div>
            <button class="primary-btn wide" type="submit">${editing ? 'บันทึกการแก้ไข' : 'บันทึกรายการ'}</button>
          </form>
        </div>
        <div class="card leave-list-card">
          <div class="section-title"><h3>${adminMode ? 'รายการของทุกคน' : 'ประวัติของฉัน'}</h3><span class="muted">แสดง ${rows.length} / ${baseRows.length} รายการ</span></div>
          ${renderLeaveFilterBar(baseRows, adminMode)}
          ${renderLeaveTable(rows)}
        </div>
      </div>`;
  };

  renderRosterGrid = window.renderRosterGrid = function renderRosterGridV159(assignments) {
    if (!assignments.length) return empty('กด “สร้างร่าง Auto Assign” เพื่อเริ่มจัดเวร');
    const { y, m } = getMonthRange(state.monthKey);
    const last = new Date(y, m, 0).getDate();
    const desktopTable = `<div class="table-wrap roster-table-wrap"><table class="roster-table"><thead><tr><th>วันที่</th>${DUTY_COLUMNS.map(c => `<th>${escapeHtml(DUTY_LABEL[c] || c)}</th>`).join('')}</tr></thead><tbody>
      ${Array.from({ length: last }, (_, i) => i + 1).map(day => {
        const date = `${y}-${pad(m)}-${pad(day)}`;
        const dow = parseDate(date).toLocaleDateString('th-TH', { weekday: 'short' });
        return `<tr><td><b>${day}</b><br><span class="muted">${dow}</span>${isHolidayDate(date) ? `<br><span class="badge yellow">${escapeHtml(holidayName(date))}</span>` : ''}</td>${DUTY_COLUMNS.map(code => {
          if (!allowedDutyCodesForDate(date).includes(code)) return '<td class="muted">-</td>';
          const slot = assignments.find(a => a.duty_date === date && a.duty_code === code);
          if (!slot) return '<td class="muted">-</td>';
          const id = getSlotId(slot);
          const canDrag = slot.staff_id && !slot.is_locked && !isRosterDropBlocked(slot);
          return `<td><div class="roster-slot ${slot.is_locked ? 'locked' : ''} ${slot.staff_id ? 'has-staff' : ''}" data-drop-slot="${id}" ${canDrag ? `draggable="true" data-drag-slot-source="${id}"` : ''}>
            <div class="assigned-name">${slot.staff_id ? staffPill(slot.staff_id) : 'ยังไม่จัด'}</div>
            <div class="slot-meta">${escapeHtml(slot.required_role)} ${slot.is_locked ? '• locked' : ''}${slot.staff_id ? ' • ลากสลับในวันเดียวกันได้' : ''}</div>
            <select class="mobile-roster-select" data-roster-slot-select="${id}" ${slot.is_locked ? 'disabled' : ''}><option value="">ยังไม่จัด</option>${staffOptionList(slot.staff_id, st => canStaffWorkSlot(st.id, slot))}</select>
            <div class="actions"><button class="tiny-btn" data-clear-slot="${id}">ล้าง</button><button class="tiny-btn" data-toggle-lock-slot="${id}">${slot.is_locked ? 'ปลดล็อก' : 'ล็อก'}</button></div>
          </div></td>`;
        }).join('')}</tr>`;
      }).join('')}
    </tbody></table></div>`;
    return desktopTable + renderRosterMobileGrid(assignments, y, m, last);
  };

  function canSwapStaffToSlot(staffId, slot, assignments) {
    if (!staffId) return true;
    const st = state.staff.find(x => String(x.id) === String(staffId));
    if (!isRosterEnabled(st)) return false;
    if (!supportsRequiredRole(st, slot.required_role)) return false;
    if (activeLeaveRecordOn(staffId, slot.duty_date)) return false;
    if (isConsecutiveRestrictedDuty(slot?.duty_code) && hasAdjacentDuty(staffId, slot.duty_date, assignments, slot)) return false;
    return true;
  }

  function swapRosterSlots(sourceId, targetId, targetEl) {
    if (!sourceId || !targetId || String(sourceId) === String(targetId)) return;
    const source = findDraftSlot(sourceId);
    const target = findDraftSlot(targetId);
    if (!source || !target) return;
    if (source.is_locked || target.is_locked) return showToast('ช่องต้นทางหรือปลายทางล็อกอยู่');
    if (isRosterDropBlocked(source) || isRosterDropBlocked(target)) return showToast('ช่องนี้ปิดใช้งาน จึงไม่รับการสลับเวร');
    if (safeDateKey(source.duty_date) !== safeDateKey(target.duty_date)) return showToast('สลับเวรได้เฉพาะช่องที่อยู่วันเดียวกัน');

    const assignments = cloneRosterAssignmentsForDraft();
    const src = assignments.find(x => getSlotId(x) === String(sourceId));
    const dst = assignments.find(x => getSlotId(x) === String(targetId));
    if (!src || !dst) return;
    const sourceStaff = src.staff_id || null;
    const targetStaff = dst.staff_id || null;
    const candidate = assignments.map(a => {
      const id = getSlotId(a);
      if (id === String(sourceId)) return { ...a, staff_id: targetStaff };
      if (id === String(targetId)) return { ...a, staff_id: sourceStaff };
      return { ...a };
    });
    const srcAfter = candidate.find(x => getSlotId(x) === String(sourceId));
    const dstAfter = candidate.find(x => getSlotId(x) === String(targetId));
    if (!canSwapStaffToSlot(sourceStaff, dstAfter, candidate)) return showToast('สลับไม่ได้: เจ้าหน้าที่ต้นทางไม่ตรงประเภทเวร/ติดลา/ติดเวรต่อเนื่อง');
    if (!canSwapStaffToSlot(targetStaff, srcAfter, candidate)) return showToast('สลับไม่ได้: เจ้าหน้าที่ปลายทางไม่ตรงประเภทเวร/ติดลา/ติดเวรต่อเนื่อง');

    const snap = captureRosterScroll(targetEl || document.querySelector(`[data-drop-slot="${targetId}"]`));
    state.rosterDraft = { monthKey: state.monthKey, assignments: candidate };
    renderPage();
    restoreRosterScroll(snap);
    showToast(targetStaff ? 'สลับเวรในวันเดียวกันแล้ว กดบันทึกเพื่อบันทึกจริง' : 'ย้ายเวรไปช่องใหม่แล้ว กดบันทึกเพื่อบันทึกจริง');
  }

  handleDragStart = window.handleDragStart = function handleDragStartV159(e) {
    if (e.target.closest('select, button, input, textarea, a')) return;
    const slot = e.target.closest('[data-drag-slot-source]');
    if (slot) {
      e.dataTransfer.setData('sourceSlotId', slot.dataset.dragSlotSource);
      e.dataTransfer.effectAllowed = 'move';
      slot.classList.add('dragging');
      return;
    }
    const chip = e.target.closest('[data-drag-staff]');
    if (chip) {
      e.dataTransfer.setData('staffId', chip.dataset.dragStaff);
      e.dataTransfer.effectAllowed = 'copyMove';
    }
  };

  handleDragOver = window.handleDragOver = function handleDragOverV159(e) {
    const slot = e.target.closest('[data-drop-slot]');
    if (!slot) return;
    e.preventDefault();
    slot.classList.add('drag-over');
  };

  handleDragLeave = window.handleDragLeave = function handleDragLeaveV159(e) {
    const slot = e.target.closest('[data-drop-slot]');
    if (slot) slot.classList.remove('drag-over');
  };

  handleDrop = window.handleDrop = function handleDropV159(e) {
    const slotEl = e.target.closest('[data-drop-slot]');
    if (!slotEl) return;
    e.preventDefault();
    document.querySelectorAll('.roster-slot.drag-over, .roster-slot.dragging').forEach(el => el.classList.remove('drag-over', 'dragging'));
    const slotId = slotEl.dataset.dropSlot;
    const sourceSlotId = e.dataTransfer?.getData('sourceSlotId');
    if (sourceSlotId) {
      swapRosterSlots(sourceSlotId, slotId, slotEl);
      return;
    }

    const staffId = e.dataTransfer?.getData('staffId');
    if (!staffId || !slotId) return;
    const target = findDraftSlot(slotId);
    if (!target) return;
    if (target.is_locked) return showToast('ช่องนี้ล็อกอยู่');
    if (isRosterDropBlocked(target)) return showToast('ช่องนี้เป็นวันหยุด/WEEKEND ที่ปิดไว้ จึงไม่รับการลากวาง');
    const currentAssignments = cloneRosterAssignmentsForDraft();
    const targetForValidation = currentAssignments.find(x => getSlotId(x) === String(slotId)) || target;
    if (!canStaffWorkSlot(staffId, targetForValidation, currentAssignments)) {
      if (isConsecutiveRestrictedDuty(targetForValidation?.duty_code) && hasAdjacentDuty(staffId, targetForValidation.duty_date, currentAssignments, targetForValidation)) return showToast('คนนี้มีเวร ชบด ติดกับวันก่อน/วันถัดไปแล้ว กรุณาเลือกคนอื่น');
      return showToast('คนนี้ติดลา/ไม่รับเวร หรือประเภทไม่ตรงกับเวร');
    }
    const snap = captureRosterScroll(slotEl);
    updateDraftSlot(slotId, { staff_id: staffId }, currentAssignments);
    renderPage();
    restoreRosterScroll(snap);
  };

  function expectedMonthPositionTemplatesV159(date) {
    const key = safeDateKey(date);
    if (!key || isWeekend(key) || isHolidayDate(key)) return [];
    const source = hasOuting(key)
      ? [...OUTING_POSITIONS, ...DEFAULT_POSITIONS.filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual')]
      : DEFAULT_POSITIONS;
    const seen = new Set();
    const out = [];
    (source || []).forEach(p => {
      const code = positionBaseCode(p?.code || '');
      if (!code || seen.has(code)) return;
      seen.add(code);
      out.push({ ...p, code });
    });
    return out;
  }

  function assignedMonthPositionCodesV159(rows, date) {
    const key = safeDateKey(date);
    const assigned = new Set();
    (rows || []).forEach(r => {
      if (safeDateKey(r?.work_date) !== key || !r?.staff_id) return;
      const code = positionBaseCode(r?.position_code || r?.code || '');
      if (!code || code === 'รอตรวจสอบ') return;
      assigned.add(code);
    });
    return assigned;
  }

  function renderMonthPositionMissingCellV159(date, rows) {
    const key = safeDateKey(date);
    if (isWeekend(key) || isHolidayDate(key)) return `<th class="missing-role-cell no-position-day">ไม่จัด</th>`;
    const assigned = assignedMonthPositionCodesV159(rows, key);
    const missing = expectedMonthPositionTemplatesV159(key).filter(p => !assigned.has(positionBaseCode(p.code)));
    if (!missing.length) return `<th class="missing-role-cell complete">ครบ</th>`;
    return `<th class="missing-role-cell has-missing">${missing.map(p => `<span>${escapeHtml(positionLabelForCell(p.code))}</span>`).join('')}</th>`;
  }

  renderMonthPositionMatrix = window.renderMonthPositionMatrix = function renderMonthPositionMatrixV159(rows, dates) {
    if (!(rows || []).length) return empty('ยังไม่มีแผนรายเดือน กด “สร้างแผนทั้งเดือน” ก่อน');
    const byCell = {};
    (rows || []).forEach((r, idx) => {
      if (!r?.staff_id || !r?.work_date) return;
      const key = `${r.staff_id}|${r.work_date}`;
      byCell[key] = byCell[key] || [];
      byCell[key].push({ ...r, _idx: idx });
    });
    const canEdit = isAdmin() && state.page === 'positionMonth';
    const displayStaff = orderedStaff(state.staff.filter(s => isDailyPositionEnabled(s) || (rows || []).some(r => String(r?.staff_id) === String(s.id))));
    const dateHeads = (dates || []).map(date => {
      const d = parseDate(date);
      const cls = isHolidayDate(date) ? 'holiday-head' : isWeekend(date) ? 'weekend-head' : hasOuting(date) ? 'outing-head' : '';
      return `<th class="date-head ${cls}"><b>${d.getDate()}</b><br><span>${d.toLocaleDateString('th-TH', { weekday: 'short' })}</span></th>`;
    }).join('');
    const missingCells = (dates || []).map(date => renderMonthPositionMissingCellV159(date, rows || [])).join('');
    return `<div class="monthly-matrix-wrap v153-position-matrix v158-position-matrix v159-position-matrix">
      <div class="matrix-legend"><span class="legend-box weekend"></span> WEEKEND/HOLIDAY = ไม่จัดตำแหน่ง <span class="legend-box outing"></span> ออกหน่วย <span class="legend-box leave"></span> แสดงเฉพาะลางานจริง / ไม่รับเวรยังจัดตำแหน่งได้ ${canEdit ? '<span class="hint">Admin เลือกตำแหน่งในช่องได้ แล้วกดบันทึกแผนทั้งเดือน</span>' : ''}</div>
      <div class="table-wrap month-position-matrix"><table><thead>
        <tr><th class="sticky-col staff-col">เจ้าหน้าที่</th><th class="sticky-col summary-col">สรุป</th>${dateHeads}</tr>
        <tr class="missing-role-row"><th class="sticky-col staff-col missing-role-head">ยังขาด</th><th class="sticky-col summary-col missing-role-head">-</th>${missingCells}</tr>
      </thead><tbody>
        ${displayStaff.map(st => {
          const bg = staffColor(st);
          const fg = textColorFor(bg);
          return `<tr>
            <td class="sticky-col staff-col staff-color-cell" style="background:${bg};color:${fg}"><div class="matrix-staff-name"><b>${escapeHtml(st.nickname || st.full_name || '-')}</b><small>${escapeHtml(st.staff_type || '')}</small></div></td>
            <td class="sticky-col summary-col summary-action-cell"><button class="tiny-btn staff-summary-trigger compact-staff-summary" data-month-position-stat="${st.id}" type="button" title="ดูสรุปตำแหน่งรายเดือนของ ${escapeHtml(st.nickname || st.full_name || '')}">ดูสรุป</button></td>
            ${(dates || []).map(date => renderMonthPositionCell(st, date, byCell[`${st.id}|${date}`] || [], canEdit)).join('')}
          </tr>`;
        }).join('')}
      </tbody></table></div>
    </div>`;
  };

  renderMonthPositionCell = window.renderMonthPositionCell = function renderMonthPositionCellV159(staff, date, cellRows, canEdit = false) {
    const key = safeDateKey(date);
    const isWeekendDay = isWeekend(key);
    const isHolidayDay = isHolidayDate(key);
    if (isWeekendDay || isHolidayDay) {
      return `<td class="matrix-cell no-position-day ${isHolidayDay ? 'holiday-cell' : 'weekend-cell'}"><span>${isHolidayDay ? 'HOLIDAY' : 'WEEKEND'}</span></td>`;
    }
    const leaveRow = activeLeaveRecordOn(staff?.id, key);
    const leaveType = leaveDisplayType(leaveRow);
    const isRealLeave = !!leaveRow && !isNoDutyLeaveType(leaveRow);
    const outing = hasOuting(key);
    const row = (cellRows || [])[0] || null;
    const cleanCodes = (cellRows || []).map(r => positionLabelForCell(r?.position_code || r?.code)).filter(Boolean);
    const cls = `${outing ? 'outing-cell' : ''} ${isRealLeave ? 'leave-cell ' + leaveCellClass(leaveRow) : ''} ${!cleanCodes.length && !isRealLeave ? 'needs-review-cell' : ''}`.trim();
    if (canEdit && !isRealLeave) {
      const current = row?.position_code || '';
      const options = monthPositionRoleOptionsForDate(key, current);
      return `<td class="matrix-cell ${cls}"><select class="month-position-select" data-month-position-edit="${key}|${staff?.id}"><option value="">รอตรวจสอบ</option>${options.map(t => `<option value="${escapeHtml(t.code)}" ${current === t.code ? 'selected' : ''}>${escapeHtml(positionLabelForCell(t.code))}</option>`).join('')}</select></td>`;
    }
    const text = cleanCodes.length ? cleanCodes.join('<br>') : (isRealLeave ? escapeHtml(leaveType) : '');
    return `<td class="matrix-cell ${cls}">${text ? `<span>${text}</span>` : ''}</td>`;
  };

  showMonthPositionStaffSummary = window.showMonthPositionStaffSummary = function showMonthPositionStaffSummaryV159(staffId) {
    const { key, rows, dates } = currentMonthPositionContext();
    const st = state.staff.find(s => String(s.id) === String(staffId));
    if (!st) return;
    const stats = buildMonthPositionSummary(rows, dates)[staffId] || { zones: {}, positions: {}, dates: new Set(), rows: [] };
    const line = obj => Object.entries(obj).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'th'));
    const zoneRows = line(stats.zones);
    const positionRows = line(stats.positions);
    const leaveDays = (dates || []).filter(d => (typeof isRealMonthlyPositionLeave === 'function') ? isRealMonthlyPositionLeave(staffId, d) : !!activeLeaveRecordOn(staffId, d)).length;
    const noPositionDays = (dates || []).filter(d => isNoPositionDay(d)).length;
    const detailRows = stats.rows.slice().sort((a, b) => a.work_date.localeCompare(b.work_date)).map(r => `<tr><td>${formatThaiDate(r.work_date)}</td><td>${escapeHtml(r.zone || '-')}</td><td>${escapeHtml(positionLabelForCell(r.position_code || '-'))}</td></tr>`).join('');
    showModal(`<h2>สรุปตำแหน่งรายเดือน ${key}</h2>
      <div class="staff-summary-head">${staffPill(st)}<span class="muted">คำนวณจากตารางล่าสุด และหักเฉพาะวันที่ลางานจริงแล้ว</span></div>
      <div class="grid grid-3 modal-stat-grid">
        ${statCard('วันที่มีตำแหน่ง', stats.dates.size || 0)}
        ${statCard('จำนวนครั้งรวม', stats.rows.length || 0)}
        ${statCard('วันที่ลางานจริง', leaveDays || 0)}
      </div>
      <div class="grid grid-2 modal-summary-grid">
        <div class="card-lite"><h4>แยกตามห้อง/โซน</h4>${zoneRows.length ? `<table><tbody>${zoneRows.map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td>${v} ครั้ง</td></tr>`).join('')}</tbody></table>` : empty('ยังไม่มีตำแหน่งในเดือนนี้')}</div>
        <div class="card-lite"><h4>แยกตามตำแหน่ง</h4>${positionRows.length ? `<table><tbody>${positionRows.map(([k, v]) => `<tr><td>${escapeHtml(positionLabelForCell(k))}</td><td>${v} ครั้ง</td></tr>`).join('')}</tbody></table>` : empty('ยังไม่มีตำแหน่งในเดือนนี้')}</div>
      </div>
      <div class="card-lite"><h4>รายละเอียดรายวัน</h4>${detailRows ? `<div class="table-wrap compact-detail-table"><table><thead><tr><th>วันที่</th><th>โซน</th><th>ตำแหน่ง</th></tr></thead><tbody>${detailRows}</tbody></table></div>` : empty('ไม่มีรายการตำแหน่งหลังหักวันลา/วันหยุด')}</div>
      <p class="hint">หมายเหตุ: เดือนนี้มีวัน WEEKEND/HOLIDAY ${noPositionDays} วัน ไม่นับในจำนวนตำแหน่งรายเดือน</p>`);
  };

  const oldHandleChange = window.handleChange || handleChange;
  handleChange = window.handleChange = function handleChangeV159(e) {
    const t = e.target;
    if (t.id === 'leaveFilterType') { state.leaveFilterType = t.value || ''; renderPage(); return; }
    if (t.id === 'leaveFilterFiscalYear') { state.leaveFilterFiscalYear = t.value || ''; renderPage(); return; }
    if (t.id === 'leaveFilterStaff') { state.leaveFilterStaff = t.value || ''; renderPage(); return; }
    if (t?.dataset?.rosterSlotSelect !== undefined) {
      const snap = captureScrollState();
      const out = oldHandleChange(e);
      restoreScrollState(snap);
      return out;
    }
    return oldHandleChange(e);
  };

  const oldHandleClick = window.handleClick || handleClick;
  handleClick = window.handleClick = async function handleClickV159(e) {
    const t = e.target.closest('button, [data-page], [data-day-detail], [data-staff-stat], [data-revert-profile-request]');
    if (keepScrollAction(t)) {
      e.preventDefault();
      const snap = captureScrollState();
      const out = await oldHandleClick(e);
      restoreScrollState(snap);
      return out;
    }
    return oldHandleClick(e);
  };

  window.cnmiPerf.bootLog("app-v545.js",`[${VERSION}] monthly position compact UI, roster swap DnD, scroll keep, leave filters loaded`);
})();

/* V160 targeted UI + newcomer account settings patch */
(function(){
  const DUTY_MODAL_ORDER_V160 = ['ชบด1','ชบด2','ชบด3','ช4','ช3A','ช3B','ช9-เคิก','ช9-MT','ช9'];
  function dutySortV160(e){
    if (!e || e.type !== 'duty') return 999;
    const code = String(e.raw?.duty_code || '').trim();
    const idx = DUTY_MODAL_ORDER_V160.findIndex(x => code === x || code.startsWith(x));
    return idx < 0 ? 998 : idx;
  }
  const oldShowDayDetail = window.showDayDetail || showDayDetail;
  window.showDayDetail = showDayDetail = function showDayDetailV160(date) {
    const evs = collectCalendarEvents().filter(e => e.date === date).sort((a,b) => dutySortV160(a) - dutySortV160(b));
    showModal(`<h2>${formatThaiDate(date)}</h2><div class="calendar-modal-list">${evs.length ? evs.map(renderCalendarModalRow).join('') : empty('ไม่มีรายการในวันนี้')}</div>`);
  };
  window.renderCalendarMonth = renderCalendarMonth = function renderCalendarMonthV160() {
    const events = collectCalendarEvents();
    const d = new Date(state.calendarDate.getFullYear(), state.calendarDate.getMonth(), 1);
    const first = new Date(d); first.setDate(1 - first.getDay());
    const cells = [];
    for (let i=0;i<42;i++) {
      const cur = new Date(first); cur.setDate(first.getDate()+i);
      const ds = toDateInput(cur);
      const dayEvents = events.filter(e => e.date === ds);
      const evs = dayEvents.slice().sort((a,b) => dutySortV160(a) - dutySortV160(b)).slice(0,5);
      cells.push(`<button type="button" class="calendar-cell calendar-card-cell ${cur.getMonth()!==state.calendarDate.getMonth()?'other-month':''} ${ds===todayStr()?'today':''}" data-day-detail="${ds}">
        <div class="day-num"><span>${cur.getDate()}</span><span class="tiny-btn fake-btn">ดู</span></div>
        ${evs.map(e => `<span class="event-pill event-${e.type}" style="background:${calendarEventColor(e)};color:${textColorFor(calendarEventColor(e))}">${escapeHtml(e.title)}</span>`).join('')}
        ${dayEvents.length > 5 ? `<span class="hint">+${dayEvents.length - 5} รายการ</span>` : ''}
      </button>`);
    }
    return `<div class="calendar-grid calendar-card-grid">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x => `<div class="calendar-dayname">${x}</div>`).join('')}${cells.join('')}</div>`;
  };

  window.renderOtPage = renderOtPage = function renderOtPageV160() {
    const proxyOptions = selfPaidDutyProxyOptions(todayStr());
    const myDuty = state.rosterAssignments.some(x => x.duty_date === todayStr() && x.staff_id === currentStaffId());
    const canCheckIn = myDuty || isAdmin() || proxyOptions.length > 0;
    const mine = state.otRequests.filter(x => x.staff_id === currentStaffId());
    const rows = isAdmin() ? state.otRequests : mine;
    const proxyBox = proxyOptions.length ? `<div class="notice soft-notice compact"><b>วันนี้มีรายการขายเวรแบบกำหนดจำนวนเงินเองที่คุณเป็นคนมาทำแทน</b><br>${proxyOptions.map(x => `ลงชื่อแทนเวรของ ${staffPill(x.assignment.staff_id)} • ${DUTY_LABEL[x.assignment.duty_code] || x.assignment.duty_code}`).join('<br>')}</div>` : '';
    return `<div class="grid grid-2 ot-page">
      <div class="card ot-card">
        <h3>ส่วนที่ 1 ยืนยันวันอยู่เวร</h3>
        <p class="muted">${myDuty ? 'วันนี้มีชื่อคุณในตารางเวร' : proxyOptions.length ? 'วันนี้คุณเป็นผู้มาทำเวรแทนตามรายการขายเวรแบบกำหนดจำนวนเงินเอง' : 'วันนี้ยังไม่พบชื่อคุณในตารางเวร ถ้าลงจริงให้ Admin ตรวจตารางก่อน'}</p>
        ${proxyBox}
        <button class="primary-btn" data-check-in ${(!canCheckIn) ? 'disabled' : ''}>ยืนยันรับ OT / อยู่เวร</button>
      </div>
      <div class="card ot-card">
        <h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3>
        <p class="hint compact">ช4 และชั่วโมงเพิ่มของ ช3A/ช3B จะยังไม่คิดอัตโนมัติ ให้บันทึกเวลาจริง แล้ว Admin เทียบ LIS ก่อนอนุมัติ</p>
        <form id="otForm" class="form-grid">
          <label>วันที่ <input name="work_date" type="date" value="${todayStr()}" required></label>
          <label>ตั้งแต่เวลา (Start time) <input name="start_time" type="time" value="${pad(otStartHourForDate(todayStr()))}:00" required></label>
          <label>ถึงเวลา (End time) <input name="end_time" type="time" required></label>
          <label>เหตุผล <select name="reason">${OT_REASONS.map(r => `<option>${r}</option>`).join('')}</select></label>
          <label class="wide">รายละเอียด <input name="note" placeholder="เช่น ปั่นเลือดถึง 18:20 / รอเทียบ LIS"></label>
          <button class="primary-btn wide" type="submit">ยืนยันขอ OT เพิ่ม</button>
        </form>
      </div>
      <div class="card wide-card" style="grid-column:1/-1;">
        <div class="section-title"><h3>${isAdmin() ? 'ส่วนที่ 3 อนุมัติ OT' : 'รายการ OT ของฉัน'}</h3>${isAdmin() ? '<button class="ghost-btn" data-export-ot-excel>Export Excel สรุปเดือนนี้</button>' : ''}</div>
        ${renderOtTable(rows)}
      </div>
      <div class="card" style="grid-column:1/-1;">
        <h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">สรุปเฉพาะรายการที่อนุมัติแล้ว</p>${renderOtSummary()}
      </div>
    </div>`;
  };
  function noteStartTimeV160(note){ const m = String(note || '').match(/เวลาเริ่ม\s*([0-2]?\d:[0-5]\d)/); return m ? m[1] : ''; }
  window.calcOtHours = calcOtHours = function calcOtHoursV160(r) {
    const workDate = normalizeDateKey(r?.work_date); if (!workDate) return 0;
    if (String(r?.reason || '').includes('ยืนยันอยู่เวร')) {
      if (String(currentInchargeForMonth(workDate.slice(0,7))) === String(r?.staff_id)) return 8;
      const duties = (state.rosterAssignments || []).filter(a => String(a.staff_id) === String(r?.staff_id) && normalizeDateKey(a.duty_date) === workDate);
      if (duties.length) return duties.reduce((sum, a) => sum + Number(dutyMetrics(a)?.hours || 0), 0);
    }
    const endTime = String(r?.end_time || '').trim(); if (!endTime) return 0;
    const startTime = String(r?.start_time || noteStartTimeV160(r?.note) || `${pad(otStartHourForDate(workDate))}:00`).trim();
    const end = new Date(`${workDate}T${endTime.length === 5 ? `${endTime}:00` : endTime}`);
    const start = new Date(`${workDate}T${startTime.length === 5 ? `${startTime}:00` : startTime}`);
    const hours = (end - start) / 36e5;
    if (!Number.isFinite(hours) || hours < 0) return 0;
    return Math.round(hours * 10) / 10;
  };
  window.saveOtRequest = saveOtRequest = async function saveOtRequestV160(form) {
    const pos = await getGps();
    if (!pos.ok) return showGpsHelp(pos.message);
    if (!isInsideGeofence(pos) && CFG.GEOFENCE?.enabled) return showGpsHelp('ไม่ได้อยู่ในพื้นที่โรงพยาบาล');
    const fd = new FormData(form);
    const noteRaw = String(fd.get('note') || '').trim();
    const startTime = String(fd.get('start_time') || '').trim();
    const base = { staff_id: currentStaffId(), work_date: fd.get('work_date'), start_time: startTime, end_time: fd.get('end_time'), reason: fd.get('reason'), note: noteRaw, status: 'รออนุมัติ', lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, device: navigator.userAgent.slice(0, 250) };
    let res = await sb.from('ot_requests').insert(base);
    if (res.error && /start_time|column|schema/i.test(res.error.message || '')) {
      const fallback = { ...base, note: `เวลาเริ่ม ${startTime}${noteRaw ? ' | ' + noteRaw : ''}` };
      delete fallback.start_time;
      res = await sb.from('ot_requests').insert(fallback);
    }
    if (res.error) return showToast(res.error.message, { tone:'error' });
    await loadAllData(); renderPage(); showToast('ส่งคำขอ OT เพิ่มแล้ว');
  };

  window.renderMonthPositionMatrix = renderMonthPositionMatrix = function renderMonthPositionMatrixV160(rows, dates) {
    if (!(rows || []).length) return empty('ยังไม่มีแผนรายเดือน กด “สร้างแผนทั้งเดือน” ก่อน');
    const byCell = {}; (rows || []).forEach((r, idx) => { if (!r?.staff_id || !r?.work_date) return; const key = `${r.staff_id}|${r.work_date}`; (byCell[key] ||= []).push({ ...r, _idx: idx }); });
    const canEdit = isAdmin() && state.page === 'positionMonth';
    const displayStaff = orderedStaff(state.staff.filter(s => isDailyPositionEnabled(s) || (rows || []).some(r => String(r?.staff_id) === String(s.id))));
    const dateHeads = (dates || []).map(date => { const d = parseDate(date); const cls = isHolidayDate(date) ? 'holiday-head' : isWeekend(date) ? 'weekend-head' : hasOuting(date) ? 'outing-head' : ''; return `<th class="date-head ${cls}"><b>${d.getDate()}</b><br><span>${d.toLocaleDateString('th-TH', { weekday: 'short' })}</span></th>`; }).join('');
    const missingCells = (dates || []).map(date => renderMonthPositionMissingCellV159(date, rows || [])).join('');
    return `<div class="monthly-matrix-wrap v153-position-matrix v158-position-matrix v159-position-matrix v160-position-matrix">
      <div class="matrix-legend"><span class="legend-box weekend"></span> WEEKEND/HOLIDAY = ไม่จัดตำแหน่ง <span class="legend-box outing"></span> ออกหน่วย <span class="legend-box leave"></span> แสดงเฉพาะประเภทลา / ไม่รับเวรยังจัดตำแหน่งได้ ${canEdit ? '<span class="hint">Admin เลือกตำแหน่งในช่องได้ แล้วกดบันทึกแผนทั้งเดือน</span>' : ''}</div>
      <div class="table-wrap month-position-matrix"><table><thead>
        <tr><th class="sticky-col staff-col">เจ้าหน้าที่</th><th class="sticky-col summary-col">สรุป</th>${dateHeads}</tr>
        <tr class="missing-role-row"><th class="sticky-col staff-col missing-role-head">ยังขาด</th><th class="sticky-col summary-col missing-role-head">-</th>${missingCells}</tr>
      </thead><tbody>${displayStaff.map(st => { const bg = staffColor(st); const fg = textColorFor(bg); return `<tr><td class="sticky-col staff-col staff-color-cell" style="background:${bg};color:${fg}"><div class="matrix-staff-name"><b>${escapeHtml(st.nickname || st.full_name || '-')}</b><small>${escapeHtml(st.staff_type || '')}</small></div></td><td class="sticky-col summary-col summary-action-cell"><button class="tiny-btn staff-summary-trigger compact-staff-summary" data-month-position-stat="${st.id}" type="button">ดูสรุป</button></td>${(dates || []).map(date => renderMonthPositionCell(st, date, byCell[`${st.id}|${date}`] || [], canEdit)).join('')}</tr>`; }).join('')}</tbody></table></div></div>`;
  };

  const oldGrid = window.renderGridView || renderGridView;
  window.renderGridView = renderGridView = function renderGridViewV160(staffList, assignments, key=state.monthKey) {
    const dates = scheduleMonthDates(key);
    return `<div class="table-wrap clean-grid-wrap"><table id="scheduleTable" class="clean-schedule-grid v160-schedule-grid"><thead><tr><th class="clean-sticky-col clean-staff-head">เจ้าหน้าที่</th><th class="clean-sticky-col clean-summary-head">สรุป</th>${dates.map(date => { const d = parseDate(date); const off = isWeekend(date) || isHolidayDate(date); const hname = isHolidayDate(date) ? `<br><small>${escapeHtml(holidayName(date))}</small>` : ''; return `<th class="${off ? 'offday-col' : ''}">${d.getDate()}<br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span>${hname}</th>`; }).join('')}</tr></thead><tbody>${(staffList || []).filter(isRosterEnabled).map(st => { const bg = staffColor(st); const fg = textColorFor(bg); return `<tr><th class="clean-sticky-col clean-staff-cell" style="--staff-bg:${bg};--staff-fg:${fg};background:${bg};color:${fg}"><b>${escapeHtml(st.nickname || st.full_name || '-')}</b></th><td class="clean-sticky-col clean-summary-cell"><button class="tiny-btn" type="button" data-staff-stat="${st.id}">ดูสรุป</button></td>${dates.map(date => { const shifts = (assignments || []).filter(a => String(a?.staff_id) === String(st.id) && normalizeDateKey(a?.duty_date) === date).sort((a,b) => dutySortIndex(a?.duty_code) - dutySortIndex(b?.duty_code)); const off = isWeekend(date) || isHolidayDate(date); const leave = activeLeaveRecordOn(st.id, date); const leaveCls = leave ? leaveCellClass(leave) : ''; const leaveHtml = leave ? leaveCellBadge(leave) : ''; const shiftHtml = shifts.length ? shifts.map(a => { const attrs = canRequestTrade(a) ? `data-trade-duty="${a.id}"` : `data-staff-stat="${st.id}"`; return `<button type="button" class="clean-shift-pill" style="--staff-bg:${bg};--staff-fg:${fg};background:${bg};color:${fg}" ${attrs}>${escapeHtml(dutyDisplayLabel(a?.duty_code))}</button>`; }).join('') : ''; return `<td class="${off ? 'offday-col' : ''} ${leaveCls}"><div class="clean-cell-stack">${leaveHtml}${shiftHtml}${(!shiftHtml && off && !leave) ? '<span class="muted">หยุด</span>' : ''}</div></td>`; }).join('')}</tr>`; }).join('')}</tbody></table></div>`;
  };

  window.renderMyProfilePage = renderMyProfilePage = function renderMyProfilePageV160() {
    const p = state.profile || {};
    const myReqs = (state.profileChangeRequests || []).map(typeof normalizeRequest === 'function' ? normalizeRequest : x => x).filter(typeof requestIsMine === 'function' ? requestIsMine : profileRequestBelongsToMe).slice(0, 20);
    return `<div class="grid grid-2 profile-page-grid v57-profile-page v160-profile-page" id="myProfilePage">
      <div class="card profile-card-readable"><div class="section-title"><h3>ข้อมูลส่วนตัว</h3></div><div class="profile-info-list"><div><span>ชื่อเล่น</span><b>${escapeHtml(p.nickname || '-')}</b></div><div><span>ชื่อ-สกุล</span><b>${escapeHtml(p.full_name || '-')}</b></div><div><span>เบอร์โทร</span><b>${escapeHtml(p.phone || '-')}</b></div><div><span>Email</span><b>${escapeHtml(p.email || '-')}</b></div><div><span>ชื่อผู้ใช้</span><b>${escapeHtml(p.login_name || '-')}</b></div></div></div>
      <div class="card"><div class="section-title"><h3>ตั้งค่าบัญชี</h3></div><p class="hint">ใช้สำหรับพนักงานใหม่หรือผู้ที่ต้องการเปลี่ยนชื่อผู้ใช้/รหัสผ่านด้วยตัวเองหลัง Login</p><form id="directAccountForm" class="form-grid compact-form"><label>Username ใหม่ <input name="login_name" value="${escapeHtml(p.login_name || '')}" placeholder="เช่น gift123"></label><label>Password ใหม่ <input name="password" type="password" placeholder="เว้นว่างถ้าไม่เปลี่ยน"></label><label>ยืนยัน Password ใหม่ <input name="password2" type="password" placeholder="กรอกซ้ำ"></label><button class="primary-btn wide" type="submit">บันทึก Username / Password</button></form></div>
      <div class="card"><div class="section-title"><h3>ขอแก้ไขข้อมูลอื่น</h3></div><form id="profileChangeForm" class="form-grid compact-form"><div class="form-grid two-cols"><label>ต้องการแก้ไข <select name="field_name" required><option value="phone">เบอร์โทร</option><option value="nickname">ชื่อเล่น</option><option value="full_name">ชื่อ-สกุล</option></select></label><label>ข้อมูลใหม่ <input name="new_value" required placeholder="กรอกข้อมูลใหม่"></label></div><label>เหตุผล/หมายเหตุ <textarea name="note" placeholder="เช่น เปลี่ยนเบอร์โทร / สะกดชื่อผิด"></textarea></label><button class="primary-btn full-btn" type="submit">ส่งคำขอให้ Admin อนุมัติ</button></form></div>
      <div class="card"><div class="section-title"><h3>คำขอล่าสุดของฉัน</h3><button class="ghost-btn" type="button" onclick="loadProfileChangeRequests().then(renderPage)">รีเฟรช</button></div>${myReqs.length ? `<div class="mobile-cards always-cards">${myReqs.map(r => (typeof requestCard === 'function' ? requestCard(r, false, false) : `<div class="mobile-card"><b>${escapeHtml(r.field_name || '-')}</b></div>`)).join('')}</div>` : empty('ยังไม่มีคำขอ')}</div>
    </div>`;
  };
  async function saveDirectAccountV160(form){
    const fd = new FormData(form);
    const loginName = String(fd.get('login_name') || '').trim().toLowerCase();
    const password = String(fd.get('password') || '');
    const password2 = String(fd.get('password2') || '');
    if (loginName && !/^[^\s\x00-\x1f]{6,50}$/u.test(loginName)) return showToast('Username ต้องมีอย่างน้อย 6 ตัวและไม่มีช่องว่าง', { tone:'error' });
    if (password || password2) { if (password.length < 6) return showToast('Password อย่างน้อย 6 ตัวอักษร', { tone:'error' }); if (password !== password2) return showToast('Password ไม่ตรงกัน', { tone:'error' }); }
    if (loginName && loginName !== String(state.profile?.login_name || '').toLowerCase()) {
      const res = await sb.rpc('set_initial_login_name_v692', { p_login_name: loginName });
      if (res.error) return showToast(res.error.message || 'บันทึก Username ไม่สำเร็จ', { tone:'error' });
    }
    if (password) { const r = await sb.auth.updateUser({ password }); if (r.error) return showToast(r.error.message, { tone:'error' }); }
    await loadAllData(); renderPage(); showToast('บันทึกข้อมูลบัญชีแล้ว');
  }
  document.addEventListener('submit', function(e){ if (e.target && e.target.id === 'directAccountForm') { e.preventDefault(); saveDirectAccountV160(e.target); } }, true);
})();

/* =========================
   V161 Admin-created Auth User + Force First Login Setup
   ========================= */
(function(){
  const V161_DEFAULT_PREFIX = 'CNMI@';
  const v161OriginalEnterApp = enterApp;
  const v161OriginalRenderNav = renderNav;
  const v161OriginalRenderPage = renderPage;

  function v161DefaultPassword(employeeCode){
    // V165: รหัสผ่านเริ่มต้นต้องเป็น CNMI@ + รหัสพนักงานเสมอ
    // ไม่อิง CFG.DEFAULT_PASSWORD_MODE แล้ว เพราะคอนฟิกเก่าอาจทำให้ตั้งเป็นรหัสพนักงานล้วน
    const code = String(employeeCode || '').trim();
    if (!code) return '';
    return `${V161_DEFAULT_PREFIX}${code}`;
  }
  window.v161DefaultPassword = v161DefaultPassword;

  function v161IsFirstLoginProfile(){
    const p = state.profile || {};
    return p.is_first_login === true || p.must_change_password === true || p.force_password_change === true;
  }
  window.v161IsFirstLoginProfile = v161IsFirstLoginProfile;

  function v161AccountSetupHtml(){
    const p = state.profile || {};
    const recommended = String(p.login_name || p.employee_code || '').trim().toLowerCase();
    return `<div class="force-setup-shell">
      <div class="card force-setup-card">
        <div class="section-title"><div><h3>ตั้งค่า Username / Password ก่อนเริ่มใช้งาน</h3><p class="hint">บัญชีนี้เป็นการเข้าใช้งานครั้งแรกด้วยรหัสผ่านเริ่มต้น ระบบจึงบังคับให้เปลี่ยนรหัสผ่านก่อนเข้าเมนูอื่น</p></div></div>
        <div class="profile-info-list compact-info"><div><span>ชื่อ</span><b>${escapeHtml(p.nickname || p.full_name || '-')}</b></div><div><span>Email</span><b>${escapeHtml(p.email || '-')}</b></div><div><span>รหัสพนักงาน</span><b>${escapeHtml(p.employee_code || '-')}</b></div></div>
        <form id="v161ForceAccountForm" class="form-grid compact-form">
          <label>Username ใหม่ <input name="login_name" value="${escapeHtml(recommended)}" placeholder="เช่น gift123 หรือรหัสพนักงาน" autocomplete="username" required></label>
          <label>Password ใหม่ <input name="password" type="password" placeholder="อย่างน้อย 6 ตัวอักษร" autocomplete="new-password" required></label>
          <label>ยืนยัน Password ใหม่ <input name="password2" type="password" placeholder="กรอกซ้ำ" autocomplete="new-password" required></label>
          <button class="primary-btn wide" type="submit">บันทึกและเริ่มใช้งาน</button>
        </form>
        <p class="hint">หลังบันทึกสำเร็จ ระบบจะปลดล็อกเมนูทั้งหมดอัตโนมัติ</p>
      </div>
    </div>`;
  }

  async function v161SaveForcedAccount(form){
    const fd = new FormData(form);
    const loginName = String(fd.get('login_name') || '').trim().toLowerCase();
    const password = String(fd.get('password') || '');
    const password2 = String(fd.get('password2') || '');
    if (!loginName) return showToast('กรุณาตั้ง Username', { tone:'error' });
    if (!/^[^\s\x00-\x1f]{6,50}$/u.test(loginName)) return showToast('Username ต้องมีอย่างน้อย 6 ตัว ไม่เกิน 50 ตัว และไม่มีช่องว่าง', { tone:'error' });
    if (password.length < 6) return showToast('Password อย่างน้อย 6 ตัวอักษร', { tone:'error' });
    if (password !== password2) return showToast('Password ไม่ตรงกัน', { tone:'error' });
    if (password === v161DefaultPassword(state.profile?.employee_code)) return showToast('รหัสผ่านใหม่ต้องไม่ซ้ำรหัสเริ่มต้น', { tone:'error' });
    setBusy(true, 'กำลังบันทึก Username / Password');
    try {
      const loginUpdate = await sb.rpc('set_initial_login_name_v692', { p_login_name: loginName });
      if(loginUpdate.error) throw loginUpdate.error;
      const authUpdate = await sb.auth.updateUser({ password });
      if (authUpdate.error) throw authUpdate.error;
      const profileUpdate = await sb.from('staff_profiles').update({ is_first_login:false, must_change_password:false, force_password_change:false, first_login_completed_at:new Date().toISOString() }).eq('id', state.profile.id);
      if (profileUpdate.error) {
        console.warn('V161 first-login flag update failed; continuing after password change', profileUpdate.error);
      }
      await loadProfile();
      await loadAllData();
      renderNav();
      renderPage();
      showToast('ตั้งค่า Username / Password สำเร็จ');
    } catch (err) {
      showToast(err.message || 'บันทึกไม่สำเร็จ', { tone:'error' });
    } finally { setBusy(false); }
  }
  window.v161SaveForcedAccount = v161SaveForcedAccount;

  enterApp = async function enterAppV161(){
    if (isPasswordSetupForced() || RECOVERY_INTENT || isPasswordRecoveryUrl()) {
      showResetPasswordPanel(); setBusy(false); return;
    }
    setBusy(true, 'กำลังโหลดข้อมูลผู้ใช้');
    try { await loadProfile(); }
    catch (err) { console.warn('V161 loadProfile failed', err); showToast('โหลดข้อมูลผู้ใช้ไม่สำเร็จ กรุณากดรีเฟรชอีกครั้ง', { tone:'error' }); setBusy(false); return; }
    if (!state.profile) { showToast('ไม่พบข้อมูลผู้ใช้ในระบบ กรุณาให้ Admin ตรวจผู้ใช้งานและสิทธิ์', { tone:'error' }); setBusy(false); return; }
    if (state.profile.is_active === false) { await sb.auth.signOut(); showToast('บัญชีนี้ถูกปิดใช้งาน กรุณาให้ Admin ตรวจผู้ใช้งานและสิทธิ์', { tone:'error' }); setBusy(false); return; }
    if (v161IsFirstLoginProfile()) {
      $('authView').classList.add('hidden');
      $('appView').classList.remove('hidden');
      const nav = $('mainNav'); if (nav) nav.innerHTML = `<div class="nav-force-note">ต้องตั้งค่า Username / Password ก่อน</div>`;
      const mini = $('userMini'); if (mini) mini.innerHTML = `<b>${escapeHtml(state.profile.nickname || state.profile.full_name || '-')}</b><small>First Login</small>`;
      const title = $('pageTitle'); if (title) title.textContent = 'ตั้งค่า Username / Password';
      const subtitle = $('pageSubtitle'); if (subtitle) subtitle.textContent = 'เข้าใช้งานครั้งแรก';
      const content = $('pageContent'); if (content) content.innerHTML = v161AccountSetupHtml();
      setBusy(false); return;
    }
    await v161OriginalEnterApp();
  };
  window.enterApp = enterApp;

  renderNav = function renderNavV161(){
    if (v161IsFirstLoginProfile()) {
      const nav = $('mainNav'); if (nav) nav.innerHTML = `<div class="nav-force-note">ต้องตั้งค่า Username / Password ก่อน</div>`;
      return;
    }
    return v161OriginalRenderNav();
  };
  window.renderNav = renderNav;

  renderPage = function renderPageV161(){
    if (v161IsFirstLoginProfile()) {
      const title = $('pageTitle'); if (title) title.textContent = 'ตั้งค่า Username / Password';
      const subtitle = $('pageSubtitle'); if (subtitle) subtitle.textContent = 'เข้าใช้งานครั้งแรก';
      const content = $('pageContent'); if (content) content.innerHTML = v161AccountSetupHtml();
      return;
    }
    return v161OriginalRenderPage();
  };
  window.renderPage = renderPage;

  saveNewStaff = async function saveNewStaffV161(form){
    if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น', { tone:'error' });
    const fd = new FormData(form);
    const email = String(fd.get('email') || '').trim().toLowerCase();
    const employeeCode = String(fd.get('employee_code') || '').trim();
    if (!requireMahidolEmail(email)) return showToast('ต้องใช้อีเมล @mahidol.ac.th', { tone:'error' });
    if (!employeeCode) return showToast('กรุณากรอกรหัสพนักงาน เพื่อใช้สร้างรหัสผ่านเริ่มต้น', { tone:'error' });
    const defaultPassword = v161DefaultPassword(employeeCode);
    const row = {
      nickname: String(fd.get('nickname') || '').trim(),
      full_name: String(fd.get('full_name') || '').trim(),
      email,
      employee_code: employeeCode,
      phone: String(fd.get('phone') || '').trim() || null,
      login_name: String(fd.get('login_name') || '').trim().toLowerCase() || null,
      staff_color: fd.get('staff_color') || defaultStaffColor(fd.get('nickname')),
      staff_type: fd.get('staff_type') || null,
      position: fd.get('position') || null,
      role: fd.get('role') || 'staff',
      is_active: true,
      is_first_login: true,
      must_change_password: true,
      is_long_term_leave: false,
      roster_enabled: true,
      daily_position_enabled: false,
      position_training_status: 'น้องใหม่ / ยังไม่จัดอัตโนมัติ'
    };
    if (!CFG.APP_SCRIPT_URL) {
      return showToast('ยังไม่ได้ตั้งค่า APP_SCRIPT_URL จึงสร้าง Supabase Auth User จากหน้าเว็บไม่ได้อย่างปลอดภัย กรุณาติดตั้ง Apps Script V161 ก่อน', { tone:'error' });
    }
    setBusy(true, 'กำลังสร้าง Staff Profile และ Supabase Auth User');
    try {
      const res = await fetch(CFG.APP_SCRIPT_URL, {
        method:'POST',
        headers:{ 'Content-Type':'text/plain;charset=utf-8' },
        body: JSON.stringify({ action:'adminCreateStaffUser', staff: row, defaultPassword, actorEmail: state.profile?.email || null, accessToken: state.session?.access_token || null })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) throw new Error(data.message || 'สร้างบัญชีไม่สำเร็จ');
      form.reset();
      await loadAllData(); renderPage();
      showToast(`เพิ่มผู้ใช้งานและสร้าง Auth User แล้ว รหัสผ่านเริ่มต้น: ${defaultPassword}`);
    } catch (err) {
      showToast(err.message || 'สร้างบัญชีไม่สำเร็จ', { tone:'error' });
    } finally { setBusy(false); }
  };
  window.saveNewStaff = saveNewStaff;

  document.addEventListener('submit', function(e){
    if (e.target && e.target.id === 'v161ForceAccountForm') { e.preventDefault(); v161SaveForcedAccount(e.target); }
  }, true);
})();


/* =========================
   V162 Login Single Form + Account Settings + Safe Position Table Render
   ========================= */
(function(){
  'use strict';
  const V162_LOGIN_HELPER = 'สำหรับการล็อกอินครั้งแรก หรือ ลืมรหัสผ่าน กรุณาใช้อีเมลมหิดล ส่วนรหัสผ่านคือ CNMI@ ตามด้วยรหัสพนักงาน';

  function v162Esc(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function v162$(id){ return document.getElementById(id); }
  function v162IsRecoveryMode(){
    try {
      const raw = String(location.search || '') + String(location.hash || '');
      const hasRealToken = /access_token=|refresh_token=|token_hash=|(^|[?#&])code=/i.test(raw);
      const hasAuthType = /type=(recovery|password_recovery|invite)/i.test(raw);
      return !!(typeof RECOVERY_INTENT !== 'undefined' && RECOVERY_INTENT) ||
        !!(typeof isPasswordSetupForced === 'function' && isPasswordSetupForced()) ||
        hasRealToken || hasAuthType;
    } catch (_) { return false; }
  }
  function v162ApplySingleLoginUi(){
    try {
      const tabs = document.querySelector('.auth-tabs');
      if (tabs) { tabs.classList.add('hidden'); tabs.setAttribute('aria-hidden','true'); }
      const loginForm = v162$('loginForm');
      const setupForm = v162$('setupPasswordForm');
      const resetForm = v162$('resetPasswordForm');
      const loginInput = v162$('loginEmail');
      const pwInput = v162$('loginPassword');
      const title = document.querySelector('.auth-card h1');
      const subtitle = document.querySelector('.auth-card > p.muted');
      if (loginInput) {
        loginInput.setAttribute('type','text');
        loginInput.setAttribute('placeholder','Username หรือ name@mahidol.ac.th');
        loginInput.setAttribute('autocomplete','username');
        loginInput.removeAttribute('pattern');
        loginInput.removeAttribute('inputmode');
        const label = loginInput.closest('label');
        if (label) {
          const textNode = Array.from(label.childNodes || []).find(n => n.nodeType === Node.TEXT_NODE && String(n.textContent || '').trim());
          if (textNode) textNode.textContent = 'Username หรือ อีเมล Mahidol\n          ';
        }
      }
      if (pwInput) pwInput.setAttribute('placeholder','เช่น CNMI@รหัสพนักงาน');
      if (subtitle && !v162IsRecoveryMode()) subtitle.textContent = 'กรอก Username หรือ อีเมล Mahidol และ Password เพื่อเข้าสู่ระบบ';
      if (title && !v162IsRecoveryMode()) title.textContent = 'ระบบเวรและกิจกรรมหน่วยงาน';
      if (setupForm) { setupForm.classList.add('hidden'); setupForm.classList.remove('active'); setupForm.setAttribute('aria-hidden','true'); }
      if (!v162IsRecoveryMode() && loginForm) {
        loginForm.classList.remove('hidden'); loginForm.classList.add('active');
        if (resetForm) resetForm.classList.add('hidden');
        let helper = loginForm.querySelector('.login-helper-text');
        if (!helper) {
          helper = document.createElement('p');
          helper.className = 'hint login-helper-text';
          loginForm.appendChild(helper);
        }
        helper.textContent = V162_LOGIN_HELPER;
      }
    } catch (err) { console.warn('V162 login UI normalize skipped', err); }
  }

  const oldRenderAuthTabs = (typeof window.renderAuthTabs === 'function') ? window.renderAuthTabs : (typeof renderAuthTabs === 'function' ? renderAuthTabs : null);
  if (oldRenderAuthTabs) {
    window.renderAuthTabs = function renderAuthTabsV162(){
      const out = oldRenderAuthTabs.apply(this, arguments);
      v162ApplySingleLoginUi();
      return out;
    };
    try { renderAuthTabs = window.renderAuthTabs; } catch (_) {}
  }
  const oldShowLoginPanel = (typeof window.showLoginPanel === 'function') ? window.showLoginPanel : (typeof showLoginPanel === 'function' ? showLoginPanel : null);
  if (oldShowLoginPanel) {
    window.showLoginPanel = function showLoginPanelV162(){
      const out = oldShowLoginPanel.apply(this, arguments);
      v162ApplySingleLoginUi();
      return out;
    };
    try { showLoginPanel = window.showLoginPanel; } catch (_) {}
  }
  document.addEventListener('DOMContentLoaded', v162ApplySingleLoginUi);
  setTimeout(v162ApplySingleLoginUi, 0);
  setTimeout(v162ApplySingleLoginUi, 400);

  function v162EnsureAccountMenu(){
    if (!Array.isArray(window.NAV_ITEMS) && typeof NAV_ITEMS === 'undefined') return;
    const list = (typeof NAV_ITEMS !== 'undefined') ? NAV_ITEMS : window.NAV_ITEMS;
    if (!Array.isArray(list)) return;
    const old = list.find(x => x && x.id === 'accountSettings');
    if (old) {
      old.title = 'ตั้งค่าบัญชี';
      old.subtitle = 'เปลี่ยน Username และ Password ของตัวเอง';
      old.group = 'staff';
      old.icon = '🔐';
      return;
    }
    const item = { id:'accountSettings', icon:'🔐', title:'ตั้งค่าบัญชี', subtitle:'เปลี่ยน Username และ Password ของตัวเอง', group:'staff' };
    const idx = list.findIndex(x => x && x.id === 'myProfile');
    list.splice(idx >= 0 ? idx + 1 : 4, 0, item);
  }
  window.v162EnsureAccountMenu = v162EnsureAccountMenu;

  function v162RenderAccountSettingsPage(){
    const p = state.profile || {};
    return `<div class="grid grid-2 account-settings-page v162-account-settings">
      <div class="card profile-card-readable">
        <div class="section-title"><h3>ข้อมูลบัญชีปัจจุบัน</h3></div>
        <div class="profile-info-list">
          <div><span>ชื่อเล่น</span><b>${v162Esc(p.nickname || '-')}</b></div>
          <div><span>ชื่อ-สกุล</span><b>${v162Esc(p.full_name || '-')}</b></div>
          <div><span>Email</span><b>${v162Esc(p.email || '-')}</b></div>
          <div><span>Username</span><b>${v162Esc(p.login_name || '-')}</b></div>
        </div>
      </div>
      <div class="card">
        <div class="section-title"><div><h3>ตั้งค่าบัญชี</h3><p class="hint">ใช้เปลี่ยน Username หรือ Password ได้เองหลังล็อกอิน ไม่ต้องรอรอบบังคับเปลี่ยนครั้งแรก</p></div></div>
        <form id="directAccountForm" class="form-grid compact-form">
          <label>Username ใหม่
            <input name="login_name" value="${v162Esc(p.login_name || '')}" placeholder="เช่น gift123 หรือรหัสพนักงาน" autocomplete="username">
            <span class="hint">ใช้ตัวอักษรอังกฤษ ตัวเลข จุด ขีดกลาง หรือขีดล่าง</span>
          </label>
          <label>Password ใหม่
            <input name="password" type="password" placeholder="เว้นว่างถ้าไม่เปลี่ยน" autocomplete="new-password">
          </label>
          <label>ยืนยัน Password ใหม่
            <input name="password2" type="password" placeholder="กรอกซ้ำ" autocomplete="new-password">
          </label>
          <button class="primary-btn wide" type="submit">บันทึก Username / Password</button>
        </form>
        <p class="hint">ถ้าเปลี่ยนเฉพาะ Username ให้เว้นช่อง Password ว่างไว้ได้</p>
      </div>
    </div>`;
  }
  window.renderAccountSettingsPage = v162RenderAccountSettingsPage;

  const oldRenderNav = (typeof window.renderNav === 'function') ? window.renderNav : (typeof renderNav === 'function' ? renderNav : null);
  if (oldRenderNav) {
    window.renderNav = function renderNavV162(){
      v162EnsureAccountMenu();
      return oldRenderNav.apply(this, arguments);
    };
    try { renderNav = window.renderNav; } catch (_) {}
  }
  const oldRenderPage = (typeof window.renderPage === 'function') ? window.renderPage : (typeof renderPage === 'function' ? renderPage : null);
  if (oldRenderPage) {
    window.renderPage = function renderPageV162(){
      v162EnsureAccountMenu();
      if (typeof v161IsFirstLoginProfile === 'function' && v161IsFirstLoginProfile()) return oldRenderPage.apply(this, arguments);
      if (state && state.page === 'accountSettings') {
        const item = (typeof NAV_ITEMS !== 'undefined' ? NAV_ITEMS : []).find(x => x.id === 'accountSettings') || {};
        const title = v162$('pageTitle'); if (title) title.textContent = item.title || 'ตั้งค่าบัญชี';
        const subtitle = v162$('pageSubtitle'); if (subtitle) subtitle.textContent = item.subtitle || 'เปลี่ยน Username และ Password ของตัวเอง';
        try { renderNav(); } catch (_) {}
        const content = v162$('pageContent'); if (content) content.innerHTML = v162RenderAccountSettingsPage();
        return;
      }
      return oldRenderPage.apply(this, arguments);
    };
    try { renderPage = window.renderPage; } catch (_) {}
  }
  v162EnsureAccountMenu();

  function v162ActiveLeaveIndex(dates){
    const dateSet = new Set(dates || []);
    const out = new Map();
    const leaves = Array.isArray(state.leaves) ? state.leaves : [];
    leaves.forEach(l => {
      const staffId = String(l?.staff_id || '');
      if (!staffId) return;
      const status = String(l?.status || l?.approval_status || 'active').toLowerCase();
      if (typeof isLeaveEffective === 'function' ? !isLeaveEffective(l) : /(cancelled|canceled|reject|delete|ไม่อนุมัติ)/i.test(status)) return;
      (dates || []).forEach(d => {
        if (dateSet.size && !dateSet.has(d)) return;
        try { if (!overlapsDate(l, d)) return; } catch (_) { return; }
        const key = `${staffId}|${d}`;
        if (!out.has(key)) out.set(key, l);
      });
    });
    return out;
  }
  function v162DateMeta(dates){
    const meta = {};
    (dates || []).forEach(d => {
      meta[d] = {
        weekend: isWeekend(d),
        holiday: isHolidayDate(d),
        outing: hasOuting(d)
      };
    });
    return meta;
  }
  function v162LeaveText(row){
    if (!row) return '';
    try { return leaveDisplayType(row); } catch (_) { return String(row.type || row.leave_type || 'ลาอื่นๆ').split(':::')[0].trim(); }
  }
  function v162IsNoDuty(row){
    try { return isNoDutyLeaveType(row); } catch (_) { return v162LeaveText(row) === 'ไม่รับเวร'; }
  }
  function v162PositionOptions(date, current){
    try { if (typeof monthPositionRoleOptionsForDate === 'function') return monthPositionRoleOptionsForDate(date, current) || []; } catch (_) {}
    const list = hasOuting(date) ? [...DEFAULT_POSITIONS.filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual'), ...OUTING_POSITIONS] : DEFAULT_POSITIONS;
    const seen = new Set();
    const out = [];
    (list || []).forEach(p => { if (p?.code && !seen.has(p.code)) { seen.add(p.code); out.push(p); } });
    return out;
  }
  function v162ExpectedTemplates(date){
    const key = normalizeDateKey(date);
    if (!key || isWeekend(key) || isHolidayDate(key)) return [];
    const source = hasOuting(key)
      ? [...OUTING_POSITIONS, ...DEFAULT_POSITIONS.filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual')]
      : DEFAULT_POSITIONS;
    const seen = new Set();
    return (source || []).filter(p => {
      const code = positionBaseCode(p?.code || '');
      if (!code || seen.has(code)) return false;
      seen.add(code);
      return true;
    });
  }
  function v162MissingCell(date, assignedByDate){
    const key = normalizeDateKey(date);
    if (isWeekend(key) || isHolidayDate(key)) return `<th class="missing-role-cell no-position-day">ไม่จัด</th>`;
    const assigned = assignedByDate.get(key) || new Set();
    const missing = v162ExpectedTemplates(key).filter(p => !assigned.has(positionBaseCode(p.code)));
    if (!missing.length) return `<th class="missing-role-cell complete">ครบ</th>`;
    return `<th class="missing-role-cell has-missing">${missing.map(p => `<span>${v162Esc(positionLabelForCell(p.code))}</span>`).join('')}</th>`;
  }
  function v162MonthCell(staff, date, cellRows, canEdit, ctx){
    const key = normalizeDateKey(date);
    const meta = ctx.meta[key] || {};
    if (meta.weekend || meta.holiday) {
      return `<td class="matrix-cell no-position-day ${meta.holiday ? 'holiday-cell' : 'weekend-cell'}"><span>${meta.holiday ? 'HOLIDAY' : 'WEEKEND'}</span></td>`;
    }
    const leaveRow = ctx.leaveIndex.get(`${String(staff?.id || '')}|${key}`) || null;
    const isRealLeave = !!leaveRow && !v162IsNoDuty(leaveRow);
    const leaveType = v162LeaveText(leaveRow);
    const row = (cellRows || [])[0] || null;
    const cleanCodes = (cellRows || []).map(r => positionLabelForCell(r?.position_code || r?.code)).filter(Boolean);
    const cls = `${meta.outing ? 'outing-cell' : ''} ${isRealLeave ? 'leave-cell ' + leaveCellClass(leaveRow) : ''} ${!cleanCodes.length && !isRealLeave ? 'needs-review-cell' : ''}`.trim();
    if (canEdit && !isRealLeave) {
      const current = row?.position_code || '';
      const options = v162PositionOptions(key, current);
      return `<td class="matrix-cell ${cls}"><select class="month-position-select" data-month-position-edit="${key}|${v162Esc(staff?.id || '')}"><option value="">รอตรวจสอบ</option>${options.map(t => `<option value="${v162Esc(t.code)}" ${current===t.code?'selected':''}>${v162Esc(positionLabelForCell(t.code))}</option>`).join('')}</select></td>`;
    }
    const text = cleanCodes.length ? cleanCodes.join('<br>') : (isRealLeave ? v162Esc(leaveType) : '');
    return `<td class="matrix-cell ${cls}">${text ? `<span>${text}</span>` : ''}</td>`;
  }

  const oldRenderMonthPositionMatrix = (typeof window.renderMonthPositionMatrix === 'function') ? window.renderMonthPositionMatrix : (typeof renderMonthPositionMatrix === 'function' ? renderMonthPositionMatrix : null);
  window.renderMonthPositionMatrix = function renderMonthPositionMatrixV162(rows, dates){
    try {
      rows = Array.isArray(rows) ? rows : [];
      dates = Array.isArray(dates) ? dates : [];
      if (!rows.length) return empty('ยังไม่มีแผนรายเดือน กด “สร้างแผนทั้งเดือน” ก่อน');
      const byCell = Object.create(null);
      const assignedByDate = new Map();
      rows.forEach((r, idx) => {
        const sid = String(r?.staff_id || '');
        const d = normalizeDateKey(r?.work_date);
        if (!sid || !d) return;
        const key = `${sid}|${d}`;
        (byCell[key] ||= []).push({ ...r, _idx: idx });
        const code = positionBaseCode(r?.position_code || r?.code || '');
        if (code && code !== 'รอตรวจสอบ') {
          if (!assignedByDate.has(d)) assignedByDate.set(d, new Set());
          assignedByDate.get(d).add(code);
        }
      });
      const rowStaffIds = new Set(rows.map(r => String(r?.staff_id || '')).filter(Boolean));
      const displayStaff = orderedStaff((state.staff || []).filter(s => isDailyPositionEnabled(s) || rowStaffIds.has(String(s.id))));
      const canEdit = isAdmin() && state.page === 'positionMonth';
      const ctx = { leaveIndex: v162ActiveLeaveIndex(dates), meta: v162DateMeta(dates) };
      const dateHeads = dates.map(date => {
        const d = parseDate(date);
        const mt = ctx.meta[date] || {};
        const cls = mt.holiday ? 'holiday-head' : mt.weekend ? 'weekend-head' : mt.outing ? 'outing-head' : '';
        return `<th class="date-head ${cls}"><b>${d.getDate()}</b><br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span></th>`;
      }).join('');
      const missingCells = dates.map(date => v162MissingCell(date, assignedByDate)).join('');
      return `<div class="monthly-matrix-wrap v153-position-matrix v158-position-matrix v159-position-matrix v160-position-matrix v162-position-matrix">
        <div class="matrix-legend"><span class="legend-box weekend"></span> WEEKEND/HOLIDAY = ไม่จัดตำแหน่ง <span class="legend-box outing"></span> ออกหน่วย <span class="legend-box leave"></span> แสดงเฉพาะประเภทลา / ไม่รับเวรยังจัดตำแหน่งได้ ${canEdit ? '<span class="hint">Admin เลือกตำแหน่งในช่องได้ แล้วกดบันทึกแผนทั้งเดือน</span>' : ''}</div>
        <div class="table-wrap month-position-matrix"><table><thead>
          <tr><th class="sticky-col staff-col">เจ้าหน้าที่</th><th class="sticky-col summary-col">สรุป</th>${dateHeads}</tr>
          <tr class="missing-role-row"><th class="sticky-col staff-col missing-role-head">ยังขาด</th><th class="sticky-col summary-col missing-role-head">-</th>${missingCells}</tr>
        </thead><tbody>${displayStaff.map(st => {
          const bg = staffColor(st); const fg = textColorFor(bg);
          return `<tr><td class="sticky-col staff-col staff-color-cell" style="background:${v162Esc(bg)};color:${v162Esc(fg)}"><div class="matrix-staff-name"><b>${v162Esc(st.nickname || st.full_name || '-')}</b><small>${v162Esc(st.staff_type || '')}</small></div></td><td class="sticky-col summary-col summary-action-cell"><button class="tiny-btn staff-summary-trigger compact-staff-summary" data-month-position-stat="${v162Esc(st.id)}" type="button">ดูสรุป</button></td>${dates.map(date => v162MonthCell(st, date, byCell[`${st.id}|${date}`] || [], canEdit, ctx)).join('')}</tr>`;
        }).join('')}</tbody></table></div></div>`;
    } catch (err) {
      console.error('V162 renderMonthPositionMatrix failed', err);
      if (oldRenderMonthPositionMatrix) {
        try { return oldRenderMonthPositionMatrix.apply(this, arguments); } catch (_) {}
      }
      return `<div class="notice error-notice">โหลดตารางตำแหน่งกลางวันรายเดือนไม่สำเร็จ: ${v162Esc(err.message || err)}</div>`;
    }
  };
  try { renderMonthPositionMatrix = window.renderMonthPositionMatrix; } catch (_) {}

  function v162StaffOptionList(selectedId, predicate){
    let staff = [];
    try { staff = orderedStaff((state.staff || []).filter(s => !predicate || predicate(s))); }
    catch (_) { staff = state.staff || []; }
    const selected = selectedId ? (state.staff || []).find(s => String(s.id) === String(selectedId)) : null;
    if (selected && !staff.some(s => String(s.id) === String(selected.id))) staff = [selected, ...staff];
    return staff.map(s => `<option value="${v162Esc(s.id)}" ${String(s.id)===String(selectedId || '')?'selected':''}>${v162Esc(s.nickname || s.full_name || s.email || '-')}</option>`).join('');
  }
  function v162DailySelect(row, idx, date){
    const baseCode = positionBaseCode(row.position_code || row.code);
    const base = positionTemplateByCode(baseCode, date) || row;
    const code = base.code || row.position_code || row.code || 'รอตรวจสอบ';
    const rule = row.main_rule || base.main_rule || '';
    const positionForCheck = { ...base, code, position_code: code, main_rule: rule };
    const opts = v162StaffOptionList(row.staff_id, s => baseCode === 'รอตรวจสอบ' || positionCandidateOk(s, positionForCheck, date));
    return `<select data-position-row="${idx}" data-position-code="${v162Esc(code)}" data-position-zone="${v162Esc(row.zone || base.zone || '')}" data-position-break="${v162Esc(row.break_time || base.break_time || '')}" data-position-rule="${v162Esc(rule)}" data-position-job="${v162Esc(row.job_desc || base.job_desc || '')}"><option value="">-</option>${opts}</select>`;
  }
  const oldRenderPositionsPage = (typeof window.renderPositionsPage === 'function') ? window.renderPositionsPage : (typeof renderPositionsPage === 'function' ? renderPositionsPage : null);
  window.renderPositionsPage = function renderPositionsPageV162(){
    try {
      const date = state.positionDate || todayStr();
      const existingRows = sortPositionRows((state.positions || []).filter(x => normalizeDateKey(x.work_date) === date));
      const template = positionTemplateForDate(date) || [];
      const rows = existingRows.length ? existingRows.map(r => {
        const base = positionTemplateByCode(r.position_code, date) || {};
        return { ...base, ...r, code: r.position_code, position_code: r.position_code || base.code };
      }) : template.map(p => ({ ...p, position_code: p.code, staff_id: null }));
      const canManage = canManagePositions(date);
      const key = date.slice(0,7);
      const incharge = currentInchargeForMonth(key);
      const dayStatus = (state.positionDayStatus || []).find(x => normalizeDateKey(x.work_date) === date);
      const isPublished = dayStatus?.status === 'published';
      const noPosition = isNoPositionDay(date);
      const rowHtml = rows.map((r,idx) => {
        const baseCode = positionBaseCode(r.position_code || r.code);
        const base = positionTemplateByCode(baseCode, date) || r;
        const select = canManage ? v162DailySelect(r, idx, date) : staffPill(r.staff_id);
        const label = positionLabelForCell(r.position_code || base.code);
        const zone = r.zone || base.zone || '';
        return `<tr><td>${v162Esc(zone)}</td><td><b>${v162Esc(label)}</b></td><td>${v162Esc(r.break_time || base.break_time || '')}</td><td>${select}</td><td>${v162Esc(r.main_rule || base.main_rule || '')}</td><td>${v162Esc(r.job_desc || base.job_desc || '')}</td></tr>`;
      }).join('');
      const cardHtml = rows.map((r,idx) => {
        const baseCode = positionBaseCode(r.position_code || r.code);
        const base = positionTemplateByCode(baseCode, date) || r;
        const select = canManage ? v162DailySelect(r, idx, date) : staffPill(r.staff_id);
        return `<div class="position-mobile-card"><div class="section-title"><h3>${v162Esc(positionLabelForCell(r.position_code || base.code))}</h3>${badge(r.zone || base.zone || '-', (r.zone || base.zone) === 'ออกหน่วย' ? 'red' : 'blue')}</div><div class="muted">พัก ${v162Esc(r.break_time || base.break_time || '-')} • ${v162Esc(r.main_rule || base.main_rule || '')}</div><label>ผู้รับผิดชอบ ${select}</label><p>${v162Esc(r.job_desc || base.job_desc || '')}</p></div>`;
      }).join('');
      const table = `<div class="table-wrap daily-position-table desktop-table v162-daily-position-table"><table><thead><tr><th>โซน</th><th>ตำแหน่ง</th><th>เวลาพัก</th><th>ผู้รับผิดชอบ</th><th>ผู้ปฏิบัติหลัก</th><th>หน้าที่โดยย่อ</th></tr></thead><tbody>${rowHtml}</tbody></table></div><div class="mobile-position-list">${cardHtml}</div>`;
      return `<div class="card v162-positions-page">
        <div class="toolbar">
          <label>วันที่ <input type="date" id="positionDateInput" value="${v162Esc(date)}"></label>
          ${isAdmin() ? `<label>อินชาร์จประจำเดือน <select id="inchargeSelect"><option value="">ไม่ระบุ</option>${staffOptions(incharge)}</select></label><button class="soft-btn" data-save-incharge>บันทึกอินชาร์จ</button>` : `<span>${badge('อินชาร์จ: ' + staffNick(incharge), 'blue')}</span>`}
          ${canManage && !noPosition ? '<button class="primary-btn" data-save-positions>บันทึกตำแหน่งวันนี้</button>' : ''}
          ${isPublished ? '<span class="badge green">ประกาศแล้ว</span>' : '<span class="badge orange">ร่าง</span>'}
        </div>
        <div class="notice soft-notice">ตรวจตำแหน่งของวันนี้ให้ตรงกับคนลาและงานจริง แล้วกดบันทึกตำแหน่งวันนี้ หากมีคนลาหลังจากบันทึกแล้ว ให้ปรับหน้างานและบันทึกใหม่อีกครั้ง</div>
        ${noPosition ? `<div class="notice">วันนี้เป็น${isHolidayDate(date) ? 'วันหยุดราชการ' : 'วันเสาร์-อาทิตย์'} จึงไม่ต้องจัดตำแหน่งรายวัน</div>` : ''}
        ${!noPosition && hasOuting(date) ? `<div class="notice">วันนี้มีออกหน่วย: คนที่ถูกติ๊กในกิจกรรมจะถูกจัดลงชุดออกหน่วย ส่วนคนที่เหลือจะถูกเกลี่ยไปตำแหน่งห้อง Blood Bank</div>` : ''}
        ${noPosition ? empty('ไม่มีตารางตำแหน่งกลางวัน รายวันสำหรับวันนี้') : table}
      </div>`;
    } catch (err) {
      console.error('V162 renderPositionsPage failed', err);
      if (oldRenderPositionsPage) {
        try { return oldRenderPositionsPage.apply(this, arguments); } catch (_) {}
      }
      return `<div class="notice error-notice">โหลดตารางตำแหน่งกลางวัน รายวันไม่สำเร็จ: ${v162Esc(err.message || err)}</div>`;
    }
  };
  try { renderPositionsPage = window.renderPositionsPage; } catch (_) {}

  const oldRenderPositionMonthPage = (typeof window.renderPositionMonthPage === 'function') ? window.renderPositionMonthPage : (typeof renderPositionMonthPage === 'function' ? renderPositionMonthPage : null);
  if (oldRenderPositionMonthPage) {
    window.renderPositionMonthPage = function renderPositionMonthPageV162(){ return oldRenderPositionMonthPage.apply(this, arguments); };
    try { renderPositionMonthPage = window.renderPositionMonthPage; } catch (_) {}
  }
})();

/* V162b: safe roster schedule grid render to prevent sticky/summary layout freeze */
(function(){
  'use strict';
  function esc(v){ try { return escapeHtml(v == null ? '' : String(v)); } catch(_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); } }
  function leaveIndexForDates(staffList, dates){
    const out = new Map();
    const ids = new Set((staffList || []).map(s => String(s.id)));
    (state.leaves || []).forEach(l => {
      const sid = String(l?.staff_id || '');
      if (!ids.has(sid)) return;
      const status = String(l?.status || l?.approval_status || 'active').toLowerCase();
      if (typeof isLeaveEffective === 'function' ? !isLeaveEffective(l) : /(cancelled|canceled|reject|delete|ไม่อนุมัติ)/i.test(status)) return;
      (dates || []).forEach(d => {
        try { if (overlapsDate(l, d) && !out.has(`${sid}|${d}`)) out.set(`${sid}|${d}`, l); } catch(_) {}
      });
    });
    return out;
  }
  const oldRenderGridView = (typeof window.renderGridView === 'function') ? window.renderGridView : (typeof renderGridView === 'function' ? renderGridView : null);
  window.renderGridView = function renderGridViewV162(staffList, assignments, key=state.monthKey){
    try {
      const dates = scheduleMonthDates(key);
      staffList = (staffList || []).filter(isRosterEnabled);
      assignments = assignments || [];
      const byCell = Object.create(null);
      assignments.forEach(a => {
        const sid = String(a?.staff_id || '');
        const d = normalizeDateKey(a?.duty_date);
        if (!sid || !d) return;
        const k = `${sid}|${d}`;
        (byCell[k] ||= []).push(a);
      });
      Object.values(byCell).forEach(list => list.sort((a,b) => dutySortIndex(a?.duty_code) - dutySortIndex(b?.duty_code)));
      const leaveIdx = leaveIndexForDates(staffList, dates);
      const heads = dates.map(date => {
        const d = parseDate(date);
        const off = isWeekend(date) || isHolidayDate(date);
        const hname = isHolidayDate(date) ? `<br><small>${esc(holidayName(date))}</small>` : '';
        return `<th class="${off ? 'offday-col' : ''}">${d.getDate()}<br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span>${hname}</th>`;
      }).join('');
      const body = staffList.map(st => {
        const bg = staffColor(st); const fg = textColorFor(bg);
        const cells = dates.map(date => {
          const shifts = byCell[`${st.id}|${date}`] || [];
          const off = isWeekend(date) || isHolidayDate(date);
          const leave = leaveIdx.get(`${String(st.id)}|${date}`) || null;
          const leaveCls = leave ? leaveCellClass(leave) : '';
          const leaveHtml = leave ? leaveCellBadge(leave) : '';
          const shiftHtml = shifts.map(a => {
            const attrs = canRequestTrade(a) ? `data-trade-duty="${esc(a.id)}"` : `data-staff-stat="${esc(st.id)}"`;
            return `<button type="button" class="clean-shift-pill" style="--staff-bg:${esc(bg)};--staff-fg:${esc(fg)};background:${esc(bg)};color:${esc(fg)}" ${attrs}>${esc(dutyDisplayLabel(a?.duty_code))}</button>`;
          }).join('');
          return `<td class="${off ? 'offday-col' : ''} ${leaveCls}"><div class="clean-cell-stack">${leaveHtml}${shiftHtml}${(!shiftHtml && off && !leave) ? '<span class="muted">หยุด</span>' : ''}</div></td>`;
        }).join('');
        return `<tr><th class="clean-sticky-col clean-staff-cell" style="--staff-bg:${esc(bg)};--staff-fg:${esc(fg)};background:${esc(bg)};color:${esc(fg)}"><b>${esc(st.nickname || st.full_name || '-')}</b></th><td class="clean-summary-cell"><button class="tiny-btn" type="button" data-staff-stat="${esc(st.id)}">ดูสรุป</button></td>${cells}</tr>`;
      }).join('');
      return `<div class="table-wrap clean-grid-wrap"><table id="scheduleTable" class="clean-schedule-grid v160-schedule-grid v162-schedule-grid"><thead><tr><th class="clean-sticky-col clean-staff-head">เจ้าหน้าที่</th><th class="clean-summary-head">สรุป</th>${heads}</tr></thead><tbody>${body}</tbody></table></div>`;
    } catch (err) {
      console.error('V162 renderGridView failed', err);
      if (oldRenderGridView) { try { return oldRenderGridView.apply(this, arguments); } catch(_) {} }
      return `<div class="notice error-notice">โหลดตารางเวรไม่สำเร็จ: ${esc(err.message || err)}</div>`;
    }
  };
  try { renderGridView = window.renderGridView; } catch(_) {}
})();

/* =========================
   V163 Account menu merge + Attendance backfill/Admin mode + Export RBAC
   ========================= */
(function(){
  'use strict';
  const VERSION_V163 = 'V163_ACCOUNT_PROFILE_OT_RBAC';

  function esc(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function removeAccountSettingsMenu(){
    try {
      if (!Array.isArray(NAV_ITEMS)) return;
      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        if (NAV_ITEMS[i] && NAV_ITEMS[i].id === 'accountSettings') NAV_ITEMS.splice(i, 1);
      }
      const profileItem = NAV_ITEMS.find(x => x && x.id === 'myProfile');
      if (profileItem) {
        profileItem.title = 'ข้อมูลส่วนตัว';
        profileItem.subtitle = 'ดูข้อมูล ส่งคำขอแก้ไข และเปลี่ยน Username/Password';
      }
    } catch (err) { console.warn(`${VERSION_V163} remove menu skipped`, err); }
  }
  window.v163RemoveAccountSettingsMenu = removeAccountSettingsMenu;

  function activeStaffOptions(selectedId){
    let rows = [];
    try { rows = orderedStaff((state.staff || []).filter(s => s && s.is_active !== false)); }
    catch (_) { rows = state.staff || []; }
    return rows.map(s => `<option value="${esc(s.id)}" ${String(s.id) === String(selectedId || '') ? 'selected' : ''}>${esc(s.nickname || s.full_name || s.email || '-')} ${s.staff_type ? `(${esc(s.staff_type)})` : ''}</option>`).join('');
  }
  function dutyTypeOptions(selected=''){
    const opts = [
      ['','เลือกตามตารางเวร / ไม่ระบุ'],
      ['ชบด1','ชบด1'], ['ชบด2','ชบด2'], ['ชบด3','ชบด3'],
      ['ช4A','ช4'], ['ช3A','ช3A'], ['ช3B','ช3B'],
      ['ช9-เคิก','ช9-เคิก'], ['ช9-MT','ช9-MT'], ['manual','อื่น ๆ / ระบุจำนวนเวลาเอง']
    ];
    return opts.map(([v,t]) => `<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(t)}</option>`).join('');
  }
  function timeNowShort(){
    const d = new Date();
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  function rosterDutiesFor(staffId, date){
    const key = normalizeDateKey(date);
    return (state.rosterAssignments || []).filter(a => String(a?.staff_id) === String(staffId) && normalizeDateKey(a?.duty_date) === key);
  }
  function alreadyAttendance(staffId, date){
    const key = normalizeDateKey(date);
    return (state.attendance || []).some(a => String(a?.staff_id) === String(staffId) && normalizeDateKey(a?.duty_date) === key);
  }
  function manualHoursFromNote(note){
    const m = String(note || '').match(/จำนวนเวลา\s*([0-9]+(?:\.[0-9]+)?)\s*ชั่วโมง/);
    if (!m) return null;
    const n = Number(m[1]);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }
  function hoursBetween(date, startTime, endTime){
    const key = normalizeDateKey(date);
    if (!key || !startTime || !endTime) return 0;
    const start = new Date(`${key}T${String(startTime).length === 5 ? `${startTime}:00` : startTime}`);
    let end = new Date(`${key}T${String(endTime).length === 5 ? `${endTime}:00` : endTime}`);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return 0;
    if (end < start) end = new Date(end.getTime() + 24 * 36e5);
    const h = (end - start) / 36e5;
    return Number.isFinite(h) && h >= 0 ? Math.round(h * 10) / 10 : 0;
  }

  const previousCalcOtHours = (typeof window.calcOtHours === 'function') ? window.calcOtHours : (typeof calcOtHours === 'function' ? calcOtHours : null);
  window.calcOtHours = calcOtHours = function calcOtHoursV163(row){
    try {
      const manual = manualHoursFromNote(row?.note);
      if (manual !== null && String(row?.reason || '').includes('ยืนยันอยู่เวร')) return manual;
      const workDate = normalizeDateKey(row?.work_date);
      const startTime = String(row?.start_time || '').trim();
      const endTime = String(row?.end_time || '').trim();
      if (String(row?.reason || '').includes('ยืนยันอยู่เวร') && startTime && endTime && !rosterDutiesFor(row?.staff_id, workDate).length) {
        return hoursBetween(workDate, startTime, endTime);
      }
      if (previousCalcOtHours) return previousCalcOtHours(row);
      return hoursBetween(workDate, startTime || `${pad(otStartHourForDate(workDate))}:00`, endTime);
    } catch (err) {
      console.warn(`${VERSION_V163} calcOtHours fallback`, err);
      return previousCalcOtHours ? previousCalcOtHours(row) : 0;
    }
  };

  window.renderNav = renderNav = function renderNavV163(){
    removeAccountSettingsMenu();
    if (typeof v161IsFirstLoginProfile === 'function' && v161IsFirstLoginProfile()) {
      const nav = $('mainNav'); if (nav) nav.innerHTML = `<div class="nav-force-note">ต้องตั้งค่า Username / Password ก่อน</div>`;
      return;
    }
    const nav = $('mainNav');
    if (nav) {
      nav.innerHTML = (NAV_GROUPS || []).map(group => {
        const items = (NAV_ITEMS || []).filter(item => item.group === group.id && (!group.adminOnly || isAdmin()) && item.id !== 'accountSettings');
        if (!items.length) return '';
        return `<div class="nav-section"><div class="nav-section-title"><span>${esc(group.title)}</span><small>${esc(group.hint)}</small></div>${items.map(item => `
          <button class="nav-btn ${state.page === item.id ? 'active' : ''}" data-page="${esc(item.id)}">
            <span class="nav-emoji">${esc(item.icon)}</span><span>${esc(item.title)}</span>
          </button>`).join('')}</div>`;
      }).join('');
    }
    const mini = $('userMini');
    if (mini && state.profile) mini.innerHTML = `<div class="mini-profile">${staffPill(state.profile)}<br><span>${esc(state.profile.position || state.profile.role || '-')} • ${esc(state.profile.role || '-')}</span></div>`;
  };

  window.renderMyProfilePage = renderMyProfilePage = function renderMyProfilePageV163(){
    const p = state.profile || {};
    const normalize = (typeof normalizeRequest === 'function') ? normalizeRequest : (x => x);
    const belongs = (typeof requestIsMine === 'function') ? requestIsMine : (typeof profileRequestBelongsToMe === 'function' ? profileRequestBelongsToMe : (() => true));
    const reqs = (state.profileChangeRequests || []).map(normalize).filter(belongs).slice(0, 20);
    return `<div class="grid grid-2 profile-page-grid v57-profile-page v160-profile-page v163-profile-page" id="myProfilePage">
      <div class="card profile-card-readable">
        <div class="section-title"><div><h3>ข้อมูลส่วนตัว</h3><p class="hint">แสดงข้อมูลจากตารางผู้ใช้งานจริงในระบบ</p></div></div>
        <div class="profile-info-list">
          <div><span>ชื่อเล่น</span><b>${esc(p.nickname || '-')}</b></div>
          <div><span>ชื่อ-สกุล</span><b>${esc(p.full_name || '-')}</b></div>
          <div><span>รหัสพนักงาน</span><b>${esc(p.employee_code || '-')}</b></div>
          <div><span>เบอร์โทร</span><b>${esc(p.phone || '-')}</b></div>
          <div><span>Email</span><b>${esc(p.email || '-')}</b></div>
          <div><span>Username</span><b>${esc(p.login_name || '-')}</b></div>
          <div><span>ประเภทเจ้าหน้าที่</span><b>${esc(p.staff_type || '-')}</b></div>
          <div><span>ตำแหน่ง/สิทธิ์</span><b>${esc(p.position || '-')} / ${esc(p.role || '-')}</b></div>
        </div>
      </div>
      <div class="card account-settings-card">
        <div class="section-title"><div><h3>ตั้งค่าบัญชี</h3><p class="hint">รวมไว้ในหน้าเดียวกับข้อมูลส่วนตัว เพื่อลดเมนูซ้ำซ้อน</p></div></div>
        <form id="directAccountForm" class="form-grid compact-form">
          <label>Username ใหม่ <input name="login_name" value="${esc(p.login_name || '')}" placeholder="เช่น gift123 หรือรหัสพนักงาน" autocomplete="username"><span class="hint">Username อย่างน้อย 6 ตัว ใช้ตัวเลข ตัวอักษร หรืออักขระพิเศษได้ โดยไม่เว้นวรรค</span></label>
          <label>Password ใหม่ <input name="password" type="password" placeholder="เว้นว่างถ้าไม่เปลี่ยน" autocomplete="new-password"></label>
          <label>ยืนยัน Password ใหม่ <input name="password2" type="password" placeholder="กรอกซ้ำ" autocomplete="new-password"></label>
          <button class="primary-btn wide" type="submit">บันทึก Username / Password</button>
        </form>
      </div>
      <div class="card">
        <div class="section-title"><div><h3>ขอแก้ไขข้อมูลอื่น</h3><p class="hint">ข้อมูลที่ต้องให้ Admin ตรวจ เช่น เบอร์โทร ชื่อเล่น ชื่อ-สกุล</p></div></div>
        <form id="profileChangeForm" class="form-grid compact-form">
          <div class="form-grid two-cols"><label>ต้องการแก้ไข <select name="field_name" required><option value="phone">เบอร์โทร</option><option value="nickname">ชื่อเล่น</option><option value="full_name">ชื่อ-สกุล</option></select></label><label>ข้อมูลใหม่ <input name="new_value" required placeholder="กรอกข้อมูลใหม่"></label></div>
          <label>เหตุผล/หมายเหตุ <textarea name="note" placeholder="เช่น เปลี่ยนเบอร์โทร / สะกดชื่อผิด"></textarea></label>
          <button class="primary-btn full-btn" type="submit">ส่งคำขอให้ Admin อนุมัติ</button>
        </form>
      </div>
      <div class="card">
        <div class="section-title"><h3>คำขอล่าสุดของฉัน</h3><button class="ghost-btn" type="button" onclick="loadProfileChangeRequests().then(renderPage)">รีเฟรช</button></div>
        ${reqs.length ? `<div class="mobile-cards always-cards">${reqs.map(r => (typeof requestCard === 'function' ? requestCard(r, false, false) : `<div class="mobile-card"><b>${esc(profileFieldLabel(r.field_name || '-'))}</b></div>`)).join('')}</div>` : empty('ยังไม่มีคำขอ')}
      </div>
    </div>`;
  };


  function forceAccountSetupHtmlV163(){
    const p = state.profile || {};
    const recommended = String(p.login_name || p.employee_code || '').trim().toLowerCase();
    return `<div class="force-setup-shell">
      <div class="card force-setup-card">
        <div class="section-title"><div><h3>ตั้งค่า Username / Password ก่อนเริ่มใช้งาน</h3><p class="hint">บัญชีนี้เป็นการเข้าใช้งานครั้งแรกด้วยรหัสผ่านเริ่มต้น ระบบจึงบังคับให้เปลี่ยนรหัสผ่านก่อนเข้าเมนูอื่น</p></div></div>
        <div class="profile-info-list compact-info"><div><span>ชื่อ</span><b>${esc(p.nickname || p.full_name || '-')}</b></div><div><span>Email</span><b>${esc(p.email || '-')}</b></div><div><span>รหัสพนักงาน</span><b>${esc(p.employee_code || '-')}</b></div></div>
        <form id="v161ForceAccountForm" class="form-grid compact-form">
          <label>Username ใหม่ <input name="login_name" value="${esc(recommended)}" placeholder="เช่น gift123 หรือรหัสพนักงาน" autocomplete="username" required></label>
          <label>Password ใหม่ <input name="password" type="password" placeholder="อย่างน้อย 6 ตัวอักษร" autocomplete="new-password" required></label>
          <label>ยืนยัน Password ใหม่ <input name="password2" type="password" placeholder="กรอกซ้ำ" autocomplete="new-password" required></label>
          <button class="primary-btn wide" type="submit">บันทึกและเริ่มใช้งาน</button>
        </form>
        <p class="hint">หลังบันทึกสำเร็จ ระบบจะปลดล็อกเมนูทั้งหมดอัตโนมัติ</p>
      </div>
    </div>`;
  }

  window.renderPage = renderPage = function renderPageV163(){
    removeAccountSettingsMenu();
    if (state.page === 'accountSettings') state.page = 'myProfile';
    if (typeof v161IsFirstLoginProfile === 'function' && v161IsFirstLoginProfile()) {
      const title = $('pageTitle'); if (title) title.textContent = 'ตั้งค่า Username / Password';
      const subtitle = $('pageSubtitle'); if (subtitle) subtitle.textContent = 'เข้าใช้งานครั้งแรก';
      renderNav();
      const content = $('pageContent'); if (content) content.innerHTML = forceAccountSetupHtmlV163();
      return;
    }
    const item = (NAV_ITEMS || []).find(x => x.id === state.page) || (NAV_ITEMS || [])[0] || { title:'', subtitle:'' };
    const title = $('pageTitle'); if (title) title.textContent = item.title || '';
    const subtitle = $('pageSubtitle'); if (subtitle) subtitle.textContent = item.subtitle || '';
    renderNav();
    const pages = {
      dashboard: renderDashboard,
      calendar: renderCalendar,
      leave: renderLeavePage,
      myProfile: renderMyProfilePage,
      activities: renderActivitiesPage,
      hr: renderHrPage,
      hrSummary: renderHrSummaryPage,
      scheduler: renderSchedulerPage,
      schedule: renderMonthlySchedulePage,
      tradeRequests: renderTradeRequestsPage,
      positions: renderPositionsPage,
      ot: renderOtPage,
      audit: renderAuditPage,
      profileRequests: renderProfileRequestsPage,
      profileRequestSummary: (typeof renderProfileRequestSummaryPage === 'function' ? renderProfileRequestSummaryPage : renderProfileRequestsPage),
      users: renderUsersPage,
      eligibility: renderEligibilityPage,
      positionMonth: renderPositionMonthPage,
      positionMonthView: renderPositionMonthViewPage
    };
    const content = $('pageContent');
    if (content) content.innerHTML = (pages[state.page] || renderDashboard)();
  };

  window.renderOtPage = renderOtPage = function renderOtPageV163(){
    const today = todayStr();
    const proxyOptions = selfPaidDutyProxyOptions(today);
    const myDutyToday = rosterDutiesForV165(currentStaffId(), today).length > 0;
    const myLoggedToday = alreadyAttendanceV165(currentStaffId(), today);
    const mine = (state.otRequests || []).filter(x => String(x.staff_id) === String(currentStaffId()));
    const rows = isAdmin() ? (state.otRequests || []) : mine;
    const proxyBox = proxyOptions.length ? `<div class="notice soft-notice compact"><b>วันนี้มีรายการขายเวรแบบกำหนดจำนวนเงินเองที่คุณเป็นคนมาทำแทน</b><br>${proxyOptions.map(x => `ลงชื่อแทนเวรของ ${staffPill(x.assignment.staff_id)} • ${esc(DUTY_LABEL[x.assignment.duty_code] || x.assignment.duty_code)}`).join('<br>')}</div>` : '';
    const staffMode = isAdmin() ? `<div class="form-grid two-cols admin-checkin-fields"><label>เลือกชื่อเจ้าหน้าที่ <select name="staff_id" required>${activeStaffOptionsV165(currentStaffId())}</select></label><label>เลือกประเภทเวร <select name="duty_code">${dutyTypeOptionsV165()}</select></label><label>จำนวนเวลา OT (ชั่วโมง) <input name="manual_hours" type="number" min="0" max="24" step="0.5" placeholder="เช่น 8 / 16 / 24"></label><label>หมายเหตุ Admin <input name="admin_note" placeholder="เช่น ลงย้อนหลังแทนน้อง"></label></div>` : '';
    return `<div class="grid grid-2 ot-page v163-ot-page">
      <div class="card ot-card">
        <h3>ส่วนที่ 1 ยืนยันวันอยู่เวร</h3>
        <p class="muted">${isAdmin() ? 'Admin สามารถลงเวลาแทนเจ้าหน้าที่ และระบุประเภทเวร/จำนวนเวลาได้' : (myDutyToday ? 'วันนี้มีชื่อคุณในตารางเวร' : proxyOptions.length ? 'วันนี้คุณเป็นผู้มาทำเวรแทนตามรายการขายเวรแบบกำหนดจำนวนเงินเอง' : 'เลือกวันที่และเวลาจริงที่ทำงาน หากไม่พบชื่อในตาราง ระบบจะแจ้งให้ตรวจสอบ')}</p>
        ${myLoggedToday ? `<div class="notice soft-notice compact">วันนี้มีบันทึกลงชื่ออยู่เวรแล้ว</div>` : ''}
        ${proxyBox}
        <form id="attendanceForm" class="form-grid compact-form attendance-form">
          <div class="form-grid two-cols v170-checkin-fields" data-v170-last-start="${esc(today)}">
            <label>วันที่อยู่เวร <input name="duty_date" type="date" value="${esc(today)}" required></label>
            <label>เวลาเริ่มทำงาน <input name="start_time" type="time" value="${pad(otStartHourForDate(today))}:00" required></label>
            <label>วันที่สิ้นสุด <input name="end_date" type="date" value="${esc(today)}" required></label>
            <label>เวลาสิ้นสุด <input name="end_time" type="time" value="${esc(timeNowShort())}" required></label>
          </div>
          ${staffMode}
          <button class="primary-btn wide" type="submit">ยืนยันรับ OT / อยู่เวร</button>
        </form>
        <p class="hint gps-help compact">ระบบยกเลิกการตรวจตำแหน่งแล้ว บันทึกได้ทันที และรองรับการบันทึกย้อนหลังตามเวลาจริง</p>
      </div>
      <div class="card ot-card">
        <h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3>
        <p class="hint compact">ช4 และชั่วโมงเพิ่มของ ช3A/ช3B จะยังไม่คิดอัตโนมัติ ให้บันทึกเวลาจริง แล้ว Admin เทียบ LIS ก่อนอนุมัติ</p>
        <form id="otForm" class="form-grid">
          <label>วันที่ <input name="work_date" type="date" value="${esc(today)}" required></label>
          <label>ตั้งแต่เวลา (Start time) <input name="start_time" type="time" value="${pad(otStartHourForDate(today))}:00" required></label>
          <label>ถึงเวลา (End time) <input name="end_time" type="time" required></label>
          <label>เหตุผล <select name="reason">${OT_REASONS.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
          <label class="wide">รายละเอียด <input name="note" placeholder="เช่น ปั่นเลือดถึง 18:20 / รอเทียบ LIS"></label>
          <button class="primary-btn wide" type="submit">ยืนยันขอ OT เพิ่ม</button>
        </form>
      </div>
      <div class="card wide-card" style="grid-column:1/-1;">
        <div class="section-title"><h3>${isAdmin() ? 'ส่วนที่ 3 อนุมัติ OT' : 'รายการ OT ของฉัน'}</h3>${isAdmin() ? '<button class="ghost-btn" data-export-ot-excel>Export Excel สรุปเดือนนี้</button>' : ''}</div>
        ${renderOtTable(rows)}
      </div>
      <div class="card" style="grid-column:1/-1;">
        <h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">สรุปเฉพาะรายการที่อนุมัติแล้ว</p>${renderOtSummary()}
      </div>
    </div>`;
  };

  async function saveAttendanceV163(form){
    const fd = new FormData(form);
    const dutyDate = normalizeDateKey(fd.get('duty_date'));
    const endDate = normalizeDateKey(fd.get('end_date')) || dutyDate;
    const startTime = String(fd.get('start_time') || '').trim();
    const endTime = String(fd.get('end_time') || '').trim();
    let staffId = isAdmin() ? String(fd.get('staff_id') || '') : String(currentStaffId() || '');
    const dutyCodeFromForm = String(fd.get('duty_code') || '').trim();
    const manualHoursRaw = String(fd.get('manual_hours') || '').trim();
    const manualHours = manualHoursRaw === '' ? null : Number(manualHoursRaw);
    const adminNote = String(fd.get('admin_note') || '').trim();

    if (!dutyDate) return showToast('กรุณาเลือกวันที่อยู่เวร', { tone:'error' });
    if (!endDate) return showToast('กรุณาเลือกวันที่สิ้นสุด', { tone:'error' });
    if (!startTime || !endTime) return showToast('กรุณาระบุเวลาเริ่มทำงานและเวลาสิ้นสุด', { tone:'error' });
    if (!staffId) return showToast('กรุณาเลือกเจ้าหน้าที่', { tone:'error' });

    const normalizeTime = (t) => String(t || '').trim().length === 5 ? `${String(t).trim()}:00` : String(t || '').trim();
    const startDateTime = new Date(`${dutyDate}T${normalizeTime(startTime)}`);
    const endDateTime = new Date(`${endDate}T${normalizeTime(endTime)}`);
    if (!Number.isFinite(startDateTime.getTime()) || !Number.isFinite(endDateTime.getTime())) return showToast('รูปแบบวันที่/เวลาไม่ถูกต้อง', { tone:'error' });
    if (endDateTime <= startDateTime) return showToast('วันที่/เวลาสิ้นสุดต้องมากกว่าจุดเริ่มต้น', { tone:'error' });

    const calculatedHours = Math.round(((endDateTime - startDateTime) / 36e5) * 10) / 10;
    if (!Number.isFinite(calculatedHours) || calculatedHours <= 0) return showToast('คำนวณชั่วโมงอยู่เวรไม่ได้ กรุณาตรวจวันที่/เวลาอีกครั้ง', { tone:'error' });
    if (calculatedHours > 48) return showToast('ช่วงเวลาที่บันทึกยาวเกิน 48 ชั่วโมง กรุณาตรวจวันที่/เวลาอีกครั้ง', { tone:'error' });
    if (manualHours !== null && (!Number.isFinite(manualHours) || manualHours < 0 || manualHours > 24)) return showToast('จำนวนเวลา OT ต้องอยู่ระหว่าง 0–24 ชั่วโมง', { tone:'error' });

    let duties = rosterDutiesFor(staffId, dutyDate);
    let proxyText = '';
    if (!isAdmin()) {
      if (!duties.length) {
        const proxy = selfPaidDutyProxyOptions(dutyDate)[0];
        if (proxy?.assignment?.staff_id) {
          staffId = proxy.assignment.staff_id;
          duties = rosterDutiesFor(staffId, dutyDate);
          proxyText = `ลงชื่อแทนโดย ${staffNick(currentStaffId())} จากรายการขายเวรแบบกำหนดจำนวนเงินเอง request:${proxy.request.id}`;
        } else {
          return showToast('ยังไม่พบชื่อคุณในตารางเวรของวันที่เลือก กรุณาให้ Admin ตรวจตารางก่อน', { tone:'error' });
        }
      }
    }

    const pos = await getGps();
    if (!pos.ok) return showGpsHelp(pos.message);
    if (!isInsideGeofence(pos) && CFG.GEOFENCE?.enabled) return showGpsHelp('ไม่ได้อยู่ในพื้นที่โรงพยาบาล');

    const chosenDuty = dutyCodeFromForm || (duties[0]?.duty_code || '');
    const deviceInfo = [
      navigator.userAgent,
      `V173 cross-day attendance`,
      `start ${dutyDate} ${startTime}`,
      `end ${endDate} ${endTime}`,
      proxyText,
      isAdmin() ? `admin:${staffNick(currentStaffId())}` : ''
    ].filter(Boolean).join(' | ').slice(0, 250);

    const attendancePayload = {
      staff_id: staffId,
      duty_date: dutyDate,
      check_in_at: startDateTime.toISOString(),
      lat: pos.lat,
      lng: pos.lng,
      accuracy: pos.accuracy,
      device: deviceInfo
    };

    // V186: ข้อความในคอลัมน์ “เหตุผล” ต้องเหลือเฉพาะ ประเภทเวร + จำนวนเวลา OT + หมายเหตุ
    // ไม่เก็บ/ไม่แสดงคำว่า Admin บันทึกแทน, HR_HOURS หรือข้อความซ้ำซ้อนในช่องเหตุผล
    const chosenDutyLabel = chosenDuty ? String(chosenDuty) : '';
    const displayHours = manualHours !== null ? manualHours : calculatedHours;
    const noteParts = [
      chosenDutyLabel ? `ประเภทเวร: ${chosenDutyLabel}` : '',
      Number.isFinite(Number(displayHours)) ? `จำนวนเวลา OT: ${Math.round(Number(displayHours) * 10) / 10} ชั่วโมง` : '',
      adminNote ? `หมายเหตุ: ${adminNote}` : ''
    ];

    const otBase = {
      staff_id: staffId,
      work_date: dutyDate,
      end_date: endDate,
      start_time: startTime,
      end_time: endTime,
      reason: isAdmin() ? 'ยืนยันอยู่เวรโดย Admin' : 'ยืนยันอยู่เวรตามตาราง',
      note: noteParts.join(' | '),
      status: 'รออนุมัติ',
      lat: pos.lat,
      lng: pos.lng,
      accuracy: pos.accuracy,
      device: deviceInfo
    };

    const isSchemaColumnError = (err) => /end_date|start_time|column|schema|cache/i.test(err?.message || '');
    async function writeOtRow(payload, existingId){
      const attempts = [];
      attempts.push({ ...payload });

      // V176: fallback สำหรับฐานข้อมูลเก่าต้องไม่เอา start/end date/time ไปซ่อนไว้ใน note อีก
      const noEndDate = { ...payload };
      delete noEndDate.end_date;
      attempts.push(noEndDate);

      const noStartOrEndDate = { ...payload };
      delete noStartOrEndDate.start_time;
      delete noStartOrEndDate.end_date;
      attempts.push(noStartOrEndDate);

      let lastError = null;
      for (const attempt of attempts) {
        const res = existingId
          ? await sb.from('ot_requests').update(attempt).eq('id', existingId)
          : await sb.from('ot_requests').insert(attempt);
        if (!res.error) return res;
        lastError = res.error;
        if (!isSchemaColumnError(res.error)) break;
      }
      throw new Error(`สร้าง/อัปเดตรายการ OT ไม่สำเร็จ: ${lastError?.message || 'ไม่ทราบสาเหตุ'}`);
    }

    setBusy(true, 'กำลังบันทึกการอยู่เวร');
    try {
      // V173: ถ้าวันนี้เคยลงชื่อไว้แล้ว ให้ UPDATE แถวเดิมแทนการ INSERT ซ้ำ
      // เพื่อให้ข้อความ “วันนี้มีบันทึกลงชื่ออยู่เวรแล้ว” ไม่บล็อกการแก้ไขช่วงเวลา 24 ชม.
      const existingAttendance = await sb.from('attendance_logs')
        .select('id')
        .eq('staff_id', staffId)
        .eq('duty_date', dutyDate)
        .limit(1);
      if (existingAttendance.error) throw new Error(`ตรวจสอบบันทึกลงชื่อเดิมไม่สำเร็จ: ${existingAttendance.error.message}`);

      const existingAttendanceId = existingAttendance.data?.[0]?.id;
      const attendanceWrite = existingAttendanceId
        ? await sb.from('attendance_logs').update(attendancePayload).eq('id', existingAttendanceId)
        : await sb.from('attendance_logs').insert(attendancePayload);
      if (attendanceWrite.error) throw new Error(`บันทึกการลงชื่ออยู่เวรไม่สำเร็จ: ${attendanceWrite.error.message}`);

      // V173: รายการ OT จากส่วนที่ 1 ต้องมีเสมอ ถ้ามีอยู่แล้วให้ UPDATE ไม่ใช่ข้ามแล้วขึ้นสำเร็จ
      const existingOt = await sb.from('ot_requests')
        .select('id,status')
        .eq('staff_id', staffId)
        .eq('work_date', dutyDate)
        .ilike('reason', '%ยืนยันอยู่เวร%')
        .limit(1);
      if (existingOt.error) throw new Error(`ตรวจสอบรายการ OT เดิมไม่สำเร็จ: ${existingOt.error.message}`);

      await writeOtRow(otBase, existingOt.data?.[0]?.id || null);

      // V173: Re-fetch ทันทีหลังเขียนฐานข้อมูลสำเร็จ และตรวจว่ารายการ OT อ่านกลับมาได้จริง
      await loadAllData();
      const synced = (state.otRequests || []).some(r => String(r.staff_id) === String(staffId) && normalizeDateKey(r.work_date) === dutyDate && String(r.reason || '').includes('ยืนยันอยู่เวร'));
      if (!synced) {
        const verify = await sb.from('ot_requests')
          .select('*')
          .eq('staff_id', staffId)
          .eq('work_date', dutyDate)
          .ilike('reason', '%ยืนยันอยู่เวร%')
          .limit(1);
        if (verify.error) throw new Error(`บันทึกแล้ว แต่รีเฟรชรายการ OT ไม่สำเร็จ: ${verify.error.message}`);
        if (verify.data?.length) {
          state.otRequests = [verify.data[0], ...(state.otRequests || []).filter(r => String(r.id) !== String(verify.data[0].id))];
        } else {
          throw new Error('บันทึกแล้ว แต่ยังไม่พบรายการ OT ที่สร้าง/อัปเดต กรุณาตรวจสอบสิทธิ์ RLS หรือการเชื่อมต่อฐานข้อมูล');
        }
      }

      renderPage();
      showToast(existingAttendanceId ? 'อัปเดตเวลายืนยันอยู่เวรและรายการ OT แล้ว' : (proxyText ? 'ยืนยันวันอยู่เวรแทนเจ้าของเวรเดิมและส่งรายการ OT แล้ว' : 'ยืนยันวันอยู่เวรและส่งรายการ OT แล้ว'));
    } catch (err) {
      console.error('V173 saveAttendance failed', err);
      showToast(err.message || 'บันทึกการอยู่เวรไม่สำเร็จ', { tone:'error' });
    } finally { setBusy(false); }
  }

  window.saveAttendanceV163 = saveAttendanceV163;

  document.addEventListener('submit', function(e){
    if (e.target && e.target.id === 'attendanceForm') {
      e.preventDefault();
      saveAttendanceV163(e.target);
    }
  }, true);

  document.addEventListener('click', function(e){
    const t = e.target && e.target.closest ? e.target.closest('[data-export-ot-excel]') : null;
    if (t && !isAdmin()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      showToast('Export Excel สรุป OT ใช้ได้เฉพาะ Admin เท่านั้น', { tone:'error' });
    }
  }, true);

  removeAccountSettingsMenu();
})();


/* =========================
   V165 Default Password Hardening + Responsive Account/OT Layout
   ========================= */
(function(){
  'use strict';
  const V165_DEFAULT_PREFIX = 'CNMI@';

  function esc165(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function normalizeEmployeeCodeV165(v){ return String(v || '').trim(); }
  function defaultPasswordV165(employeeCode){
    const code = normalizeEmployeeCodeV165(employeeCode);
    return code ? `${V165_DEFAULT_PREFIX}${code}` : '';
  }
  window.v161DefaultPassword = window.v165DefaultPassword = defaultPasswordV165;

  function normalizePasswordForLoginV165(raw){
    const original = String(raw || '');
    const trimmed = original.trim();
    if (/^cnmi@/i.test(trimmed)) return V165_DEFAULT_PREFIX + trimmed.slice(trimmed.indexOf('@') + 1).trim();
    return original;
  }
  window.normalizePasswordForLoginV165 = normalizePasswordForLoginV165;

  function activeStaffOptionsV165(selectedId){
    let rows = [];
    try { rows = orderedStaff((state.staff || []).filter(st => st && st.is_active !== false)); }
    catch (_) { rows = (state.staff || []).filter(st => st && st.is_active !== false); }
    return rows.map(st => `<option value="${esc165(st.id)}" ${String(st.id) === String(selectedId || '') ? 'selected' : ''}>${esc165(st.nickname || st.full_name || st.email || '-')} ${st.staff_type ? `(${esc165(st.staff_type)})` : ''}</option>`).join('');
  }
  function dutyTypeOptionsV165(selected=''){
    const opts = [
      ['','เลือกตามตารางเวร / ไม่ระบุ'],
      ['ชบด1','ชบด1'], ['ชบด2','ชบด2'], ['ชบด3','ชบด3'],
      ['ช4A','ช4'], ['ช3A','ช3A'], ['ช3B','ช3B'],
      ['ช9-เคิก','ช9-เคิก'], ['ช9-MT','ช9-MT'], ['manual','อื่น ๆ / ระบุจำนวนเวลาเอง']
    ];
    return opts.map(([v,t]) => `<option value="${esc165(v)}" ${String(v)===String(selected)?'selected':''}>${esc165(t)}</option>`).join('');
  }
  function timeNowShortV165(){
    const d = new Date();
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  function rosterDutiesForV165(staffId, date){
    const key = normalizeDateKey(date);
    return (state.rosterAssignments || []).filter(a => String(a?.staff_id) === String(staffId) && normalizeDateKey(a?.duty_date) === key);
  }
  function alreadyAttendanceV165(staffId, date){
    const key = normalizeDateKey(date);
    return (state.attendance || []).some(a => String(a?.staff_id) === String(staffId) && normalizeDateKey(a?.duty_date) === key);
  }

  const oldBind = window.bindGlobalEvents || (typeof bindGlobalEvents === 'function' ? bindGlobalEvents : null);
  if (oldBind) {
    window.bindGlobalEvents = bindGlobalEvents = function bindGlobalEventsV165(){
      oldBind.apply(this, arguments);
      const form = document.getElementById('loginForm');
      if (form && form.dataset.v165LoginBound !== '1') {
        form.dataset.v165LoginBound = '1';
        form.addEventListener('submit', async function(e){
          e.preventDefault();
          e.stopImmediatePropagation();
          const loginInput = document.getElementById('loginEmail');
          const passwordInput = document.getElementById('loginPassword');
          const loginId = String(loginInput?.value || '').trim();
          const password = normalizePasswordForLoginV165(passwordInput?.value || '');
          setBusy(true, 'กำลังเข้าสู่ระบบ');
          let email = '';
          try { email = await resolveLoginIdentifier(loginId); }
          catch (err) { setBusy(false); return showToast(err.message || 'ไม่พบชื่อผู้ใช้', { tone:'error' }); }
          const { error } = await sb.auth.signInWithPassword({ email, password });
          setBusy(false);
          if (error) {
            const msg = String(error.message || '');
            if (msg.toLowerCase().includes('invalid login credentials')) {
              return showToast('อีเมล/Username หรือรหัสผ่านไม่ถูกต้อง หากเป็นผู้ใช้ใหม่ให้ใช้รหัสผ่านเริ่มต้น CNMI@ ตามด้วยรหัสพนักงาน เช่น CNMI@123456', { tone:'error' });
            }
            return showToast(msg, { tone:'error' });
          }
        }, true);
      }
    };
  }

  const oldRenderProfile = window.renderMyProfilePage || (typeof renderMyProfilePage === 'function' ? renderMyProfilePage : null);
  if (oldRenderProfile) {
    window.renderMyProfilePage = renderMyProfilePage = function renderMyProfilePageV165(){
      const p = state.profile || {};
      const normalize = (typeof normalizeRequest === 'function') ? normalizeRequest : (x => x);
      const belongs = (typeof requestIsMine === 'function') ? requestIsMine : (typeof profileRequestBelongsToMe === 'function' ? profileRequestBelongsToMe : (() => true));
      const reqs = (state.profileChangeRequests || []).map(normalize).filter(belongs).slice(0, 20);
      return `<div class="grid grid-2 profile-page-grid v57-profile-page v160-profile-page v163-profile-page v165-profile-page" id="myProfilePage">
        <div class="card profile-card-readable">
          <div class="section-title"><div><h3>ข้อมูลส่วนตัว</h3><p class="hint">แสดงข้อมูลจากตารางผู้ใช้งานจริงในระบบ</p></div></div>
          <div class="profile-info-list v165-profile-info">
            <div><span>ชื่อเล่น</span><b>${esc165(p.nickname || '-')}</b></div>
            <div><span>ชื่อ-สกุล</span><b>${esc165(p.full_name || '-')}</b></div>
            <div><span>รหัสพนักงาน</span><b>${esc165(p.employee_code || '-')}</b></div>
            <div><span>เบอร์โทร</span><b>${esc165(p.phone || '-')}</b></div>
            <div><span>Email</span><b>${esc165(p.email || '-')}</b></div>
            <div><span>Username</span><b>${esc165(p.login_name || '-')}</b></div>
            <div><span>ประเภทเจ้าหน้าที่</span><b>${esc165(p.staff_type || '-')}</b></div>
            <div><span>ตำแหน่ง/สิทธิ์</span><b>${esc165(p.position || '-')} / ${esc165(p.role || '-')}</b></div>
          </div>
        </div>
        <div class="card account-settings-card v165-account-settings-card">
          <div class="section-title"><div><h3>ตั้งค่าบัญชี</h3><p class="hint">รวมไว้ในหน้าเดียวกับข้อมูลส่วนตัว เพื่อลดเมนูซ้ำซ้อน</p></div></div>
          <form id="directAccountForm" class="form-grid compact-form account-form-grid v165-account-form">
            <label>Username ใหม่ <input name="login_name" value="${esc165(p.login_name || '')}" placeholder="เช่น gift123 หรือรหัสพนักงาน" autocomplete="username"><span class="hint">Username อย่างน้อย 6 ตัว ใช้ตัวเลข ตัวอักษร หรืออักขระพิเศษได้ โดยไม่เว้นวรรค</span></label>
            <label>Password ใหม่ <input name="password" type="password" placeholder="เว้นว่างถ้าไม่เปลี่ยน" autocomplete="new-password"></label>
            <label>ยืนยัน Password ใหม่ <input name="password2" type="password" placeholder="กรอกซ้ำ" autocomplete="new-password"></label>
            <button class="primary-btn wide" type="submit">บันทึก Username / Password</button>
          </form>
        </div>
        <div class="card v165-request-card">
          <div class="section-title"><div><h3>ขอแก้ไขข้อมูลอื่น</h3><p class="hint">ข้อมูลที่ต้องให้ Admin ตรวจ เช่น เบอร์โทร ชื่อเล่น ชื่อ-สกุล</p></div></div>
          <form id="profileChangeForm" class="form-grid compact-form v165-profile-change-form">
            <div class="form-grid two-cols"><label>ต้องการแก้ไข <select name="field_name" required><option value="phone">เบอร์โทร</option><option value="nickname">ชื่อเล่น</option><option value="full_name">ชื่อ-สกุล</option></select></label><label>ข้อมูลใหม่ <input name="new_value" required placeholder="กรอกข้อมูลใหม่"></label></div>
            <label>เหตุผล/หมายเหตุ <textarea name="note" placeholder="เช่น เปลี่ยนเบอร์โทร / สะกดชื่อผิด"></textarea></label>
            <button class="primary-btn full-btn" type="submit">ส่งคำขอให้ Admin อนุมัติ</button>
          </form>
        </div>
        <div class="card v165-request-list-card">
          <div class="section-title"><h3>คำขอล่าสุดของฉัน</h3><button class="ghost-btn" type="button" onclick="loadProfileChangeRequests().then(renderPage)">รีเฟรช</button></div>
          ${reqs.length ? `<div class="mobile-cards always-cards">${reqs.map(r => (typeof requestCard === 'function' ? requestCard(r, false, false) : `<div class="mobile-card"><b>${esc165(profileFieldLabel(r.field_name || '-'))}</b></div>`)).join('')}</div>` : empty('ยังไม่มีคำขอ')}
        </div>
      </div>`;
    };
  }

  window.renderOtPage = renderOtPage = function renderOtPageV165(){
    const today = todayStr();
    const proxyOptions = selfPaidDutyProxyOptions(today);
    const myDutyToday = rosterDutiesForV165(currentStaffId(), today).length > 0;
    const myLoggedToday = alreadyAttendanceV165(currentStaffId(), today);
    const mine = (state.otRequests || []).filter(x => String(x.staff_id) === String(currentStaffId()));
    const rows = isAdmin() ? (state.otRequests || []) : mine;
    const proxyBox = proxyOptions.length ? `<div class="notice soft-notice compact"><b>วันนี้มีรายการขายเวรแบบกำหนดจำนวนเงินเองที่คุณเป็นคนมาทำแทน</b><br>${proxyOptions.map(x => `ลงชื่อแทนเวรของ ${staffPill(x.assignment.staff_id)} • ${esc165(DUTY_LABEL[x.assignment.duty_code] || x.assignment.duty_code)}`).join('<br>')}</div>` : '';
    const staffMode = isAdmin() ? `<div class="admin-checkin-fields v165-admin-checkin-fields"><label>เลือกชื่อเจ้าหน้าที่ <select name="staff_id" required>${activeStaffOptionsV165(currentStaffId())}</select></label><label>เลือกประเภทเวร <select name="duty_code">${dutyTypeOptionsV165()}</select></label><label>จำนวนเวลา OT (ชั่วโมง) <input name="manual_hours" type="number" min="0" max="24" step="0.5" placeholder="เช่น 8 / 16 / 24"></label><label>หมายเหตุ Admin <input name="admin_note" placeholder="เช่น ลงย้อนหลังแทนน้อง"></label></div>` : '';
    return `<div class="grid grid-2 ot-page v163-ot-page v165-ot-page">
      <div class="card ot-card">
        <h3>ส่วนที่ 1 ยืนยันวันอยู่เวร</h3>
        <p class="muted">${isAdmin() ? 'Admin สามารถลงเวลาแทนเจ้าหน้าที่ และระบุประเภทเวร/จำนวนเวลาได้' : (myDutyToday ? 'วันนี้มีชื่อคุณในตารางเวร' : proxyOptions.length ? 'วันนี้คุณเป็นผู้มาทำเวรแทนตามรายการขายเวรแบบกำหนดจำนวนเงินเอง' : 'เลือกวันที่และเวลาจริงที่ทำงาน หากไม่พบชื่อในตาราง ระบบจะแจ้งให้ตรวจสอบ')}</p>
        ${myLoggedToday ? `<div class="notice soft-notice compact">วันนี้มีบันทึกลงชื่ออยู่เวรแล้ว</div>` : ''}
        ${proxyBox}
        <form id="attendanceForm" class="form-grid compact-form attendance-form v165-attendance-form">
          <div class="v165-checkin-fields v170-checkin-fields" data-v170-last-start="${esc165(today)}">
            <label>วันที่อยู่เวร <input name="duty_date" type="date" value="${esc165(today)}" required></label>
            <label>เวลาเริ่มทำงาน <input name="start_time" type="time" value="${pad(otStartHourForDate(today))}:00" required></label>
            <label>วันที่สิ้นสุด <input name="end_date" type="date" value="${esc165(today)}" required></label>
            <label>เวลาสิ้นสุด <input name="end_time" type="time" value="${esc165(timeNowShortV165())}" required></label>
          </div>
          ${staffMode}
          <button class="primary-btn wide" type="submit">ยืนยันรับ OT / อยู่เวร</button>
        </form>
        <p class="hint gps-help compact">ระบบยกเลิกการตรวจตำแหน่งแล้ว บันทึกได้ทันที และรองรับการบันทึกย้อนหลังตามเวลาจริง</p>
      </div>
      <div class="card ot-card">
        <h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3>
        <p class="hint compact">ช4 และชั่วโมงเพิ่มของ ช3A/ช3B จะยังไม่คิดอัตโนมัติ ให้บันทึกเวลาจริง แล้ว Admin เทียบ LIS ก่อนอนุมัติ</p>
        <form id="otForm" class="form-grid v165-ot-extra-form">
          <label>วันที่ <input name="work_date" type="date" value="${esc165(today)}" required></label>
          <label>ตั้งแต่เวลา (Start time) <input name="start_time" type="time" value="${pad(otStartHourForDate(today))}:00" required></label>
          <label>ถึงเวลา (End time) <input name="end_time" type="time" required></label>
          <label>เหตุผล <select name="reason">${OT_REASONS.map(r => `<option>${esc165(r)}</option>`).join('')}</select></label>
          <label class="wide">รายละเอียด <input name="note" placeholder="เช่น ปั่นเลือดถึง 18:20 / รอเทียบ LIS"></label>
          <button class="primary-btn wide" type="submit">ยืนยันขอ OT เพิ่ม</button>
        </form>
      </div>
      <div class="card wide-card" style="grid-column:1/-1;">
        <div class="section-title"><h3>${isAdmin() ? 'ส่วนที่ 3 อนุมัติ OT' : 'รายการ OT ของฉัน'}</h3>${isAdmin() ? '<button class="ghost-btn" data-export-ot-excel>Export Excel สรุปเดือนนี้</button>' : ''}</div>
        ${renderOtTable(rows)}
      </div>
      <div class="card" style="grid-column:1/-1;">
        <h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">สรุปเฉพาะรายการที่อนุมัติแล้ว</p>${renderOtSummary()}
      </div>
    </div>`;
  };
})();


/* =========================
   V166 Default Password Reset + Password Toggle + OT Render Guard
   ========================= */
(function(){
  'use strict';
  function esc166(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function defaultPasswordPreviewV166(staff){
    const code = String(staff?.employee_code || '').trim();
    return code ? `CNMI@${code}` : '';
  }
  window.resetUserPasswordToDefault = async function resetUserPasswordToDefaultV166(staffId){
    if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น', { tone:'error' });
    const staff = (state.staff || []).find(st => String(st.id) === String(staffId));
    if (!staff) return showToast('ไม่พบข้อมูลเจ้าหน้าที่', { tone:'error' });
    if (!staff.email) return showToast('เจ้าหน้าที่คนนี้ยังไม่มีอีเมล', { tone:'error' });
    if (!staff.employee_code) return showToast('เจ้าหน้าที่คนนี้ยังไม่มีรหัสพนักงาน จึงรีเซ็ตรหัสเริ่มต้นไม่ได้', { tone:'error' });
    if (!CFG.APP_SCRIPT_URL) return showToast('ยังไม่ได้ตั้งค่า APP_SCRIPT_URL จึงรีเซ็ตรหัสผ่านผ่าน Backend ไม่ได้', { tone:'error' });
    const initialPassword = defaultPasswordPreviewV166(staff);
    const ok = await confirmDialog(`รีเซ็ตรหัสผ่านของ ${staff.nickname || staff.full_name || staff.email} เป็นค่าเริ่มต้น ${initialPassword} และบังคับให้เปลี่ยนรหัสหลัง Login?`, 'รีเซ็ตรหัสผ่านเป็นค่าเริ่มต้น');
    if (!ok) return;
    setBusy(true, 'กำลังรีเซ็ตรหัสผ่านเป็นค่าเริ่มต้น');
    try {
      const res = await fetch(CFG.APP_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'adminResetStaffDefaultPassword',
          staffId: staff.id,
          email: staff.email,
          accessToken: state.session?.access_token || null
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) throw new Error(data.message || 'รีเซ็ตรหัสผ่านไม่สำเร็จ');
      await loadAllData();
      renderPage();
      showToast(`รีเซ็ตรหัสผ่านแล้ว: ${data.initial_password_rule || initialPassword}`);
    } catch (err) {
      showToast(err.message || 'รีเซ็ตรหัสผ่านไม่สำเร็จ', { tone:'error' });
    } finally {
      setBusy(false);
    }
  };

  document.addEventListener('click', function(e){
    const resetBtn = e.target && e.target.closest ? e.target.closest('[data-reset-default-password-staff]') : null;
    if (resetBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.resetUserPasswordToDefault(resetBtn.dataset.resetDefaultPasswordStaff);
      return;
    }
    const toggle = e.target && e.target.closest ? e.target.closest('[data-toggle-password]') : null;
    if (!toggle) return;
    const input = document.getElementById(toggle.dataset.togglePassword);
    if (!input) return;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', show ? 'true' : 'false');
    toggle.setAttribute('aria-label', show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน');
    toggle.textContent = show ? '🙈' : '👁';
  }, true);

  const previousRenderOtPageV166 = window.renderOtPage || (typeof renderOtPage === 'function' ? renderOtPage : null);
  if (previousRenderOtPageV166) {
    window.renderOtPage = renderOtPage = function renderOtPageGuardedV166(){
      try {
        return previousRenderOtPageV166.apply(this, arguments);
      } catch (err) {
        console.error('V166 renderOtPage failed; fallback to safe OT page', err);
        const today = todayStr();
        const mine = (state.otRequests || []).filter(x => String(x.staff_id) === String(currentStaffId()));
        const rows = isAdmin() ? (state.otRequests || []) : mine;
        return `<div class="grid grid-2 ot-page v165-ot-page v166-ot-page">
          <div class="card ot-card"><h3>ส่วนที่ 1 ยืนยันวันอยู่เวร</h3><form id="attendanceForm" class="form-grid compact-form attendance-form v165-attendance-form"><div class="v165-checkin-fields v170-checkin-fields" data-v170-last-start="${esc166(today)}"><label>วันที่อยู่เวร <input name="duty_date" type="date" value="${esc166(today)}" required></label><label>เวลาเริ่มทำงาน <input name="start_time" type="time" value="${pad(otStartHourForDate(today))}:00" required></label><label>วันที่สิ้นสุด <input name="end_date" type="date" value="${esc166(today)}" required></label><label>เวลาสิ้นสุด <input name="end_time" type="time" required></label></div><button class="primary-btn wide" type="submit">ยืนยันรับ OT / อยู่เวร</button></form><p class="hint gps-help compact">โหมดสำรอง: ยังลงชื่ออยู่เวรได้โดยไม่ต้องเปิดตำแหน่ง</p></div>
          <div class="card ot-card"><h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3><form id="otForm" class="form-grid v165-ot-extra-form"><label>วันที่ <input name="work_date" type="date" value="${esc166(today)}" required></label><label>ตั้งแต่เวลา <input name="start_time" type="time" value="${pad(otStartHourForDate(today))}:00" required></label><label>ถึงเวลา <input name="end_time" type="time" required></label><label>เหตุผล <select name="reason">${OT_REASONS.map(r => `<option>${esc166(r)}</option>`).join('')}</select></label><label class="wide">รายละเอียด <input name="note"></label><button class="primary-btn wide" type="submit">ยืนยันขอ OT เพิ่ม</button></form></div>
          <div class="card wide-card" style="grid-column:1/-1;"><div class="section-title"><h3>${isAdmin() ? 'ส่วนที่ 3 อนุมัติ OT' : 'รายการ OT ของฉัน'}</h3>${isAdmin() ? '<button class="ghost-btn" data-export-ot-excel>Export Excel สรุปเดือนนี้</button>' : ''}</div>${renderOtTable(rows)}</div>
          <div class="card" style="grid-column:1/-1;"><h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">สรุปเฉพาะรายการที่อนุมัติแล้ว</p>${renderOtSummary()}</div>
        </div>`;
      }
    };
  }
})();

/* =========================
   V167 Global Role Switcher (View As...) for Admin
   ========================= */
(function(){
  'use strict';
  const STORAGE_PREFIX = 'cnmi_view_as_mode_';
  const STAFF_PAGE_AFTER_ADMIN_MODE = 'ot';

  function esc167(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function storage167(){
    try { return window.localStorage || null; } catch (_) { return null; }
  }
  function isActualAdminV167(){
    return String(state?.profile?.role || '').toLowerCase() === 'admin';
  }
  function userKeyV167(){
    const id = state?.session?.user?.id || state?.profile?.user_id || state?.profile?.id || state?.profile?.email || 'guest';
    return `${STORAGE_PREFIX}${id}`;
  }
  function normalizeModeV167(mode){
    return String(mode || '').toLowerCase() === 'staff' ? 'staff' : 'admin';
  }
  function readModeV167(){
    if (!isActualAdminV167()) return 'staff';
    const saved = storage167()?.getItem(userKeyV167());
    return normalizeModeV167(saved || state.viewAsMode || 'admin');
  }
  function writeModeV167(mode){
    if (!isActualAdminV167()) return;
    const normalized = normalizeModeV167(mode);
    state.viewAsMode = normalized;
    try { storage167()?.setItem(userKeyV167(), normalized); } catch (_) {}
  }
  function clearModeV167(){
    try { storage167()?.removeItem(userKeyV167()); } catch (_) {}
    state.viewAsMode = 'admin';
  }
  function currentModeV167(){
    const mode = readModeV167();
    state.viewAsMode = mode;
    return mode;
  }
  function isAdminPageV167(pageId){
    return !!(NAV_ITEMS || []).find(item => item.id === pageId && item.group === 'admin');
  }
  function closeSwitcherV167(){
    document.querySelectorAll('[data-view-as-menu]').forEach(el => el.classList.add('hidden'));
  }

  window.isActualAdmin = window.isActualAdminV167 = isActualAdminV167;
  window.getViewAsMode = window.getViewAsModeV167 = currentModeV167;
  window.clearViewAsMode = window.clearViewAsModeV167 = clearModeV167;

  // Override global permission helper: actual Admin + selected view mode = Admin.
  window.isAdmin = isAdmin = function isAdminV167(){
    return isActualAdminV167() && currentModeV167() === 'admin';
  };

  const previousRenderNavV167 = window.renderNav || (typeof renderNav === 'function' ? renderNav : null);
  window.renderNav = renderNav = function renderNavV167(){
    if (previousRenderNavV167) previousRenderNavV167.apply(this, arguments);
    const mini = document.getElementById('userMini');
    if (!mini || !state.profile) return;
    if (typeof v161IsFirstLoginProfile === 'function' && v161IsFirstLoginProfile()) return;

    const roleText = `${state.profile.position || state.profile.role || '-'} • ${state.profile.role || '-'}`;
    if (!isActualAdminV167()) {
      mini.innerHTML = `<div class="mini-profile">${staffPill(state.profile)}<br><span>${esc167(roleText)}</span></div>`;
      return;
    }

    const mode = currentModeV167();
    const isStaffMode = mode === 'staff';
    mini.innerHTML = `<div class="view-as-wrap">
      <button class="view-as-toggle" type="button" data-view-as-toggle aria-expanded="false" title="คลิกเพื่อสลับโหมดการใช้งาน">
        <span class="view-as-user">${staffPill(state.profile)}<small>${esc167(roleText)}</small></span>
        <span class="view-as-badge ${isStaffMode ? 'staff' : 'admin'}">${isStaffMode ? 'Staff mode' : 'Admin mode'}</span>
        <span class="view-as-chevron">▾</span>
      </button>
      <div class="view-as-menu hidden" data-view-as-menu>
        <button type="button" class="view-as-option ${isStaffMode ? 'active' : ''}" data-view-as-mode="staff"><b>🟢 โหมดผู้ใช้งานทั่วไป</b><small>ซ่อนเมนู Admin และใช้ฟอร์มแบบ Staff</small></button>
        <button type="button" class="view-as-option ${!isStaffMode ? 'active' : ''}" data-view-as-mode="admin"><b>🔴 โหมดผู้ดูแลระบบ</b><small>เปิดเมนูและสิทธิ์ Admin ทั้งหมด</small></button>
      </div>
    </div>`;
  };

  const previousRenderPageV167 = window.renderPage || (typeof renderPage === 'function' ? renderPage : null);
  window.renderPage = renderPage = function renderPageV167(){
    if (!isAdmin() && isAdminPageV167(state.page)) state.page = STAFF_PAGE_AFTER_ADMIN_MODE;
    if (previousRenderPageV167) return previousRenderPageV167.apply(this, arguments);
  };

  window.setViewAsMode = window.setViewAsModeV167 = async function setViewAsModeV167(mode){
    if (!isActualAdminV167()) return showToast('เฉพาะ Admin เท่านั้นที่สลับโหมดได้', { tone:'error' });
    const next = normalizeModeV167(mode);
    const prev = currentModeV167();
    writeModeV167(next);
    closeSwitcherV167();
    if (next === 'staff' && isAdminPageV167(state.page)) state.page = STAFF_PAGE_AFTER_ADMIN_MODE;
    setBusy(true, next === 'admin' ? 'กำลังเปิดโหมด Admin' : 'กำลังเปิดโหมด Staff');
    try {
      // Switching back to Admin may need admin-only rows that were not loaded while viewing as Staff.
      if (next === 'admin' && prev !== 'admin') {
        await loadAllData();
        if (typeof loadProfileChangeRequests === 'function') await loadProfileChangeRequests();
      }
      if (next === 'staff' && prev !== 'staff') {
        // Never retain Admin-mode rows in the Staff-view audit cache.
        // Refresh just the public audit rows, rather than reloading all app data.
        state.auditLogs = (state.auditLogs || []).filter(a =>
          a?.cnmi_visibility_v673 === 'public' && a?.cnmi_actor_mode_v673 === 'staff');
        const staffAudit = await sb.from('audit_logs').select('*')
          .eq('cnmi_visibility_v673', 'public')
          .eq('cnmi_actor_mode_v673', 'staff')
          .order('created_at', { ascending:false }).limit(250);
        if (staffAudit.error) throw staffAudit.error;
        state.auditLogs = staffAudit.data || [];
      }
      renderPage();
      showToast(next === 'admin' ? 'เปิดโหมดผู้ดูแลระบบแล้ว' : 'เปิดโหมดผู้ใช้งานทั่วไปแล้ว');
    } catch (err) {
      console.warn('V167 role switch reload failed', err);
      renderPage();
      showToast('สลับโหมดแล้ว แต่โหลดข้อมูลบางส่วนไม่สำเร็จ กรุณากดรีเฟรช', { tone:'error' });
    } finally {
      setBusy(false);
    }
  };

  document.addEventListener('click', function(e){
    const logoutBtn = e.target && e.target.closest ? e.target.closest('#logoutBtn') : null;
    if (logoutBtn) {
      clearModeV167();
      return;
    }

    const toggle = e.target && e.target.closest ? e.target.closest('[data-view-as-toggle]') : null;
    if (toggle) {
      e.preventDefault();
      e.stopPropagation();
      if (!isActualAdminV167()) return;
      const wrap = toggle.closest('.view-as-wrap');
      const menu = wrap ? wrap.querySelector('[data-view-as-menu]') : null;
      const willOpen = menu?.classList.contains('hidden');
      closeSwitcherV167();
      if (menu && willOpen) {
        menu.classList.remove('hidden');
        toggle.setAttribute('aria-expanded', 'true');
      }
      return;
    }

    const option = e.target && e.target.closest ? e.target.closest('[data-view-as-mode]') : null;
    if (option) {
      e.preventDefault();
      e.stopPropagation();
      window.setViewAsModeV167(option.dataset.viewAsMode);
      return;
    }

    if (!e.target.closest || !e.target.closest('.view-as-wrap')) closeSwitcherV167();
  }, true);

  // When auth signs out without the visible button path, avoid carrying Staff mode into a fresh login.
  document.addEventListener('cnmi:force-clear-view-mode', clearModeV167);
})();

/* =========================
   V168 Preserve table scroll after re-render
   - Keeps scrollLeft/scrollTop for wide monthly/daily tables after select/save/reload actions.
   - Avoids the UX jump back to top-left when popup success modal is closed.
   ========================= */
(function(){
  'use strict';
  const TABLE_SCROLL_SELECTORS_V168 = [
    '.month-position-matrix',
    '.daily-position-table',
    '.monthly-schedule-table',
    '.schedule-table-wrap',
    '.roster-board .table-wrap',
    '.monthly-position-page .table-wrap',
    '.readonly-month-position-page .table-wrap',
    '.table-wrap',
    '.staff-pool'
  ];

  function qsaV168(selector){
    try { return Array.from(document.querySelectorAll(selector)); }
    catch (_) { return []; }
  }

  function isScrollableV168(el){
    if (!el) return false;
    return el.scrollLeft || el.scrollTop || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
  }

  function contextKeyV168(){
    const p = state || {};
    return [
      p.page || '',
      p.monthKey || '',
      p.positionMonthKey || '',
      p.positionMonthViewKey || '',
      p.positionDate || '',
      p.scheduleMobileView || '',
      p.tradeFilterStaff || '',
      p.schedulePersonFilter || ''
    ].join('|');
  }

  function captureTableScrollV168(){
    const seen = new Set();
    const items = [];
    TABLE_SCROLL_SELECTORS_V168.forEach(selector => {
      const matches = qsaV168(selector);
      matches.forEach((el, index) => {
        if (!el || seen.has(el) || !isScrollableV168(el)) return;
        seen.add(el);
        items.push({ selector, index, left: el.scrollLeft || 0, top: el.scrollTop || 0 });
      });
    });
    return {
      context: contextKeyV168(),
      windowX: window.scrollX || 0,
      windowY: window.scrollY || 0,
      items
    };
  }

  function restoreTableScrollV168(snapshot){
    if (!snapshot || snapshot.context !== contextKeyV168()) return;
    const apply = () => {
      if (snapshot.context !== contextKeyV168()) return;
      try { window.scrollTo(snapshot.windowX || 0, snapshot.windowY || 0); } catch (_) {}
      (snapshot.items || []).forEach(item => {
        const el = qsaV168(item.selector)[item.index];
        if (!el) return;
        el.scrollLeft = item.left || 0;
        el.scrollTop = item.top || 0;
      });
    };
    requestAnimationFrame(() => {
      apply();
      requestAnimationFrame(apply);
      setTimeout(apply, 0);
      setTimeout(apply, 80);
    });
  }

  window.captureTableScrollV168 = captureTableScrollV168;
  window.restoreTableScrollV168 = restoreTableScrollV168;
  window.withPreservedTableScrollV168 = function withPreservedTableScrollV168(fn){
    const snapshot = captureTableScrollV168();
    const result = typeof fn === 'function' ? fn() : undefined;
    restoreTableScrollV168(snapshot);
    return result;
  };

  const previousRenderPageV168 = window.renderPage || (typeof renderPage === 'function' ? renderPage : null);
  if (previousRenderPageV168) {
    window.renderPage = renderPage = function renderPageV168(){
      const snapshot = captureTableScrollV168();
      const result = previousRenderPageV168.apply(this, arguments);
      restoreTableScrollV168(snapshot);
      return result;
    };
  }

  // Extra guard for the monthly position dropdown: keep the exact horizontal/vertical point
  // even when the edit triggers a full table refresh and then opens the success modal.
  const previousApplyMonthPositionEditV168 = window.applyMonthPositionEdit || (typeof applyMonthPositionEdit === 'function' ? applyMonthPositionEdit : null);
  if (previousApplyMonthPositionEditV168) {
    window.applyMonthPositionEdit = applyMonthPositionEdit = function applyMonthPositionEditV168(){
      const snapshot = captureTableScrollV168();
      const result = previousApplyMonthPositionEditV168.apply(this, arguments);
      restoreTableScrollV168(snapshot);
      return result;
    };
  }
})();


/* =========================
   V169 Monthly Position Overview + QC Rotation Tracker
   - Adds overview buttons to Admin monthly position toolbar.
   - Shows zone summary, position summary with sticky staff column, and weekly QC rotation tracking.
   ========================= */
(function(){
  'use strict';

  const ZONE_COLUMNS_V169 = ['Manual', 'Blood Bank', 'Donor Room', 'ออกหน่วย'];
  const QC_POSITION_CODES_V169 = ['BB-Report', 'DR-Processing'];

  function escV169(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function normDateV169(v){
    try { return normalizeDateKey(v); } catch (_) { return String(v || '').slice(0, 10); }
  }
  function codeV169(row){
    const raw = row?.position_code || row?.code || '';
    try { return positionBaseCode(raw); } catch (_) { return String(raw || '').replace(/\s+#\d+$/, '').trim(); }
  }
  function staffIdV169(v){ return String(v == null ? '' : v); }
  function monthDatesV169(key){
    const { y, m } = getMonthRange(key);
    const last = new Date(y, m, 0).getDate();
    return Array.from({ length:last }, (_, i) => `${y}-${pad(m)}-${pad(i + 1)}`);
  }
  function activePositionStaffV169(rows){
    const rowStaff = new Set((rows || []).map(r => staffIdV169(r?.staff_id)).filter(Boolean));
    return orderedStaff((state.staff || []).filter(s => isDailyPositionEnabled(s) || rowStaff.has(staffIdV169(s.id))));
  }
  function realMonthlyLeaveV169(staffId, date){
    try {
      const leave = activeLeaveRecordOn(staffId, date);
      return !!leave && !isNoDutyLeaveType(leave);
    } catch (_) { return false; }
  }
  function usablePositionRowV169(row, dateSet){
    const date = normDateV169(row?.work_date);
    const sid = staffIdV169(row?.staff_id);
    if (!sid || !date) return false;
    if (dateSet && dateSet.size && !dateSet.has(date)) return false;
    try { if (isNoPositionDay(date)) return false; } catch (_) {}
    if (realMonthlyLeaveV169(sid, date)) return false;
    const st = (state.staff || []).find(s => staffIdV169(s.id) === sid);
    if (!st || !isDailyPositionEnabled(st)) return false;
    const code = codeV169(row);
    return !!code && code !== 'รอตรวจสอบ';
  }
  function currentMonthContextV169(){
    const key = state.page === 'positionMonthView' ? (state.positionMonthViewKey || state.monthKey) : (state.positionMonthKey || state.monthKey);
    const dates = monthDatesV169(key);
    const rows = state.monthPositionDraft?.monthKey === key ? (state.monthPositionDraft.rows || []) : (state.positions || []).filter(x => normDateV169(x?.work_date).startsWith(key));
    return { key, dates, rows };
  }
  function templateForRowV169(row){
    const code = codeV169(row);
    try { return positionTemplateByCode(code, normDateV169(row?.work_date)) || (ALL_POSITION_TEMPLATES || []).find(p => p.code === code) || null; }
    catch (_) { return null; }
  }
  function zoneForRowV169(row){
    const code = codeV169(row);
    const tpl = templateForRowV169(row);
    const zone = String(row?.zone || tpl?.zone || '').trim();
    if (zone === 'ออกหน่วย') return 'ออกหน่วย';
    if (zone === 'Manual' || /^BB-Manual/i.test(code) || code.toLowerCase().includes('manual')) return 'Manual';
    if (code.startsWith('BB-')) return 'Blood Bank';
    if (code.startsWith('DR-')) return 'Donor Room';
    if (ZONE_COLUMNS_V169.includes(zone)) return zone;
    return 'Blood Bank';
  }
  function positionColumnsV169(rows){
    const map = new Map();
    (ALL_POSITION_TEMPLATES || []).forEach(p => {
      const code = codeV169(p);
      if (code && code !== 'รอตรวจสอบ' && !map.has(code)) map.set(code, positionLabelForCell(code));
    });
    (rows || []).forEach(r => {
      const code = codeV169(r);
      if (code && code !== 'รอตรวจสอบ' && !map.has(code)) map.set(code, positionLabelForCell(code));
    });
    return Array.from(map.keys());
  }
  function buildOverviewStatsV169(rows, dates){
    const dateSet = new Set(dates || []);
    const staffStats = new Map();
    const ensure = (sid) => {
      if (!staffStats.has(sid)) {
        staffStats.set(sid, {
          zones: Object.fromEntries(ZONE_COLUMNS_V169.map(z => [z, 0])),
          positions: {},
          total: 0
        });
      }
      return staffStats.get(sid);
    };
    (rows || []).forEach(row => {
      if (!usablePositionRowV169(row, dateSet)) return;
      const sid = staffIdV169(row.staff_id);
      const stat = ensure(sid);
      const zone = zoneForRowV169(row);
      const code = codeV169(row);
      if (!stat.zones[zone] && stat.zones[zone] !== 0) stat.zones[zone] = 0;
      stat.zones[zone] += 1;
      stat.positions[code] = (stat.positions[code] || 0) + 1;
      stat.total += 1;
    });
    return staffStats;
  }
  function renderNumberCellV169(value){
    const n = Number(value || 0);
    return `<td class="num-cell ${n ? 'has-count' : 'zero-count'}">${n || ''}</td>`;
  }
  function renderPositionOverviewModalV169(){
    const { key, rows, dates } = currentMonthContextV169();
    const stats = buildOverviewStatsV169(rows, dates);
    const staffList = activePositionStaffV169(rows);
    const positionCols = positionColumnsV169(rows);
    const zoneBody = staffList.map(st => {
      const stat = stats.get(staffIdV169(st.id)) || { zones:{}, total:0 };
      return `<tr><th class="sticky-name-col">${staffPill(st)}</th>${ZONE_COLUMNS_V169.map(z => renderNumberCellV169(stat.zones?.[z] || 0)).join('')}<td class="num-cell total-cell">${stat.total || ''}</td></tr>`;
    }).join('');
    const posBody = staffList.map(st => {
      const stat = stats.get(staffIdV169(st.id)) || { positions:{} };
      return `<tr><th class="sticky-name-col">${staffPill(st)}</th>${positionCols.map(code => renderNumberCellV169(stat.positions?.[code] || 0)).join('')}</tr>`;
    }).join('');
    const totalAssigned = Array.from(stats.values()).reduce((sum, s) => sum + (s.total || 0), 0);
    showModal(`<div class="v169-overview-modal">
      <div class="section-title"><div><h2>ภาพรวมจัดตำแหน่ง ${escV169(key)}</h2><p class="hint">นับจากแผนเดือนปัจจุบัน${state.monthPositionDraft?.monthKey === key ? ' (รวมร่างที่กำลังแก้ไข ยังไม่บันทึก)' : ''} และหักวันหยุด/วันลาจริงแล้ว</p></div>${badge(`รวม ${totalAssigned} ตำแหน่ง`, totalAssigned ? 'blue' : 'black')}</div>
      <div class="card-lite overview-block">
        <h4>ตารางที่ 1: สรุปแยกตามห้อง/โซน</h4>
        <div class="table-wrap v169-overview-table zone-summary-table"><table><thead><tr><th class="sticky-name-col">ชื่อเจ้าหน้าที่</th>${ZONE_COLUMNS_V169.map(z => `<th>${escV169(z)}</th>`).join('')}<th>รวม</th></tr></thead><tbody>${zoneBody || `<tr><td colspan="${ZONE_COLUMNS_V169.length + 2}">ยังไม่มีข้อมูลตำแหน่งในเดือนนี้</td></tr>`}</tbody></table></div>
      </div>
      <div class="card-lite overview-block">
        <h4>ตารางที่ 2: สรุปแยกตามตำแหน่ง (รายบุคคล)</h4>
        <p class="hint">คอลัมน์ชื่อเจ้าหน้าที่ถูกล็อกไว้ด้านซ้าย เลื่อนแนวนอนได้โดยชื่อไม่หาย</p>
        <div class="table-wrap v169-overview-table position-summary-table"><table><thead><tr><th class="sticky-name-col">ชื่อเจ้าหน้าที่</th>${positionCols.map(code => `<th>${escV169(positionLabelForCell(code))}</th>`).join('')}</tr></thead><tbody>${posBody || `<tr><td colspan="${positionCols.length + 1}">ยังไม่มีข้อมูลตำแหน่งในเดือนนี้</td></tr>`}</tbody></table></div>
      </div>
    </div>`, { large:true });
  }

  function dateKeyV169(d){ return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function weekStartKeyV169(date){
    const d = parseDate(normDateV169(date));
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return dateKeyV169(d);
  }
  function shortDateV169(date){
    try { return parseDate(date).toLocaleDateString('th-TH', { day:'numeric', month:'short' }); }
    catch (_) { return String(date || '').slice(5); }
  }
  function monthWeeksV169(dates){
    const groups = new Map();
    (dates || []).forEach(date => {
      const key = weekStartKeyV169(date);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(date);
    });
    return Array.from(groups.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([key, ds], idx) => ({
      key,
      index: idx + 1,
      dates: ds,
      label: `Week ${idx + 1}`,
      range: `${shortDateV169(ds[0])} - ${shortDateV169(ds[ds.length - 1])}`
    }));
  }
  function buildQcStatsV169(rows, dates){
    const dateSet = new Set(dates || []);
    const weeks = monthWeeksV169(dates || []);
    const weekMap = new Map(weeks.map(w => [w.key, w]));
    const staffStats = new Map();
    const detailsByWeek = new Map(weeks.map(w => [w.key, Object.fromEntries(QC_POSITION_CODES_V169.map(c => [c, []]))]));
    const ensureStaff = (sid) => {
      if (!staffStats.has(sid)) {
        staffStats.set(sid, { total:0, byCode:{}, weeks:Object.fromEntries(weeks.map(w => [w.key, { total:0, byCode:{}, details:[] }])) });
      }
      return staffStats.get(sid);
    };
    (rows || []).forEach(row => {
      if (!usablePositionRowV169(row, dateSet)) return;
      const code = codeV169(row);
      if (!QC_POSITION_CODES_V169.includes(code)) return;
      const date = normDateV169(row.work_date);
      const weekKey = weekStartKeyV169(date);
      if (!weekMap.has(weekKey)) return;
      const sid = staffIdV169(row.staff_id);
      const st = (state.staff || []).find(s => staffIdV169(s.id) === sid);
      const stat = ensureStaff(sid);
      const weekStat = stat.weeks[weekKey];
      stat.total += 1;
      stat.byCode[code] = (stat.byCode[code] || 0) + 1;
      weekStat.total += 1;
      weekStat.byCode[code] = (weekStat.byCode[code] || 0) + 1;
      weekStat.details.push({ code, date });
      const detailMap = detailsByWeek.get(weekKey);
      if (detailMap) detailMap[code].push({ date, staff: st, sid });
    });
    return { weeks, staffStats, detailsByWeek };
  }
  function qcWeekCellV169(weekStat){
    if (!weekStat || !weekStat.total) return '<td class="qc-empty">-</td>';
    return `<td class="qc-week-cell">${QC_POSITION_CODES_V169.map(code => {
      const n = weekStat.byCode?.[code] || 0;
      return n ? `<span>${escV169(code)} <b>${n}</b></span>` : '';
    }).filter(Boolean).join('')}</td>`;
  }
  function qcDetailListV169(items){
    if (!items || !items.length) return '<span class="muted">-</span>';
    return items.slice().sort((a,b) => a.date.localeCompare(b.date) || (a.staff?.nickname || '').localeCompare(b.staff?.nickname || '', 'th'))
      .map(x => `<div class="qc-detail-line"><b>${shortDateV169(x.date)}</b> ${x.staff ? staffPill(x.staff) : escV169(x.sid)}</div>`).join('');
  }
  function renderQcRotationModalV169(){
    const { key, rows, dates } = currentMonthContextV169();
    const { weeks, staffStats, detailsByWeek } = buildQcStatsV169(rows, dates);
    const staffList = activePositionStaffV169(rows);
    const totalQc = Array.from(staffStats.values()).reduce((sum, s) => sum + (s.total || 0), 0);
    const staffBody = staffList.map(st => {
      const stat = staffStats.get(staffIdV169(st.id)) || { total:0, weeks:{} };
      const totalCls = stat.total ? 'has-count' : 'zero-count';
      return `<tr><th class="sticky-name-col">${staffPill(st)}</th><td class="num-cell total-cell ${totalCls}">${stat.total || ''}</td>${weeks.map(w => qcWeekCellV169(stat.weeks?.[w.key])).join('')}</tr>`;
    }).join('');
    const weeklyBody = weeks.map(w => {
      const detail = detailsByWeek.get(w.key) || {};
      const weekTotal = QC_POSITION_CODES_V169.reduce((sum, code) => sum + (detail[code]?.length || 0), 0);
      return `<tr><th>${escV169(w.label)}<br><small>${escV169(w.range)}</small></th>${QC_POSITION_CODES_V169.map(code => `<td>${qcDetailListV169(detail[code])}</td>`).join('')}<td class="num-cell total-cell">${weekTotal || ''}</td></tr>`;
    }).join('');
    showModal(`<div class="v169-qc-modal">
      <div class="section-title"><div><h2>ติดตามการหมุนเวียน QC ${escV169(key)}</h2><p class="hint">ติดตามเฉพาะตำแหน่ง BB-Report และ DR-Processing เพื่อดูความทั่วถึงรายสัปดาห์</p></div>${badge(`QC รวม ${totalQc} ครั้ง`, totalQc ? 'green' : 'black')}</div>
      <div class="card-lite overview-block">
        <h4>ยอดสะสมรวมต่อบุคคล + แยกรายสัปดาห์</h4>
        <div class="table-wrap v169-overview-table qc-staff-table"><table><thead><tr><th class="sticky-name-col">ชื่อเจ้าหน้าที่</th><th>ยอดสะสมรวม</th>${weeks.map(w => `<th>${escV169(w.label)}<br><small>${escV169(w.range)}</small></th>`).join('')}</tr></thead><tbody>${staffBody || `<tr><td colspan="${weeks.length + 2}">ยังไม่มีข้อมูล QC ในเดือนนี้</td></tr>`}</tbody></table></div>
      </div>
      <div class="card-lite overview-block">
        <h4>รายละเอียดว่าแต่ละสัปดาห์ใครลงตำแหน่ง QC</h4>
        <div class="table-wrap v169-overview-table qc-detail-table"><table><thead><tr><th>สัปดาห์</th><th>BB-Report</th><th>DR-Processing</th><th>รวม</th></tr></thead><tbody>${weeklyBody || '<tr><td colspan="4">ยังไม่มีข้อมูลรายสัปดาห์</td></tr>'}</tbody></table></div>
      </div>
    </div>`, { large:true });
  }

  const oldRenderPositionMonthPageV169 = window.renderPositionMonthPage || (typeof renderPositionMonthPage === 'function' ? renderPositionMonthPage : null);
  if (oldRenderPositionMonthPageV169) {
    window.renderPositionMonthPage = renderPositionMonthPage = function renderPositionMonthPageV169(){
      let html = oldRenderPositionMonthPageV169.apply(this, arguments);
      if (String(html || '').includes('data-position-month-overview-v169')) return html;
      const buttons = '<button class="soft-btn" data-position-month-overview-v169>ดูภาพรวมจัดตำแหน่ง</button><button class="soft-btn qc-rotation-btn" data-qc-rotation-v169>ติดตามการหมุนเวียน QC</button>';
      html = String(html || '');
      if (html.match(/<button[^>]*data-restore-month-positions[^>]*>[\s\S]*?<\/button>/)) {
        return html.replace(/(<button[^>]*data-restore-month-positions[^>]*>[\s\S]*?<\/button>)/, `$1${buttons}`);
      }
      return html.replace(/(<div class="toolbar">)/, `$1${buttons}`);
    };
  }

  document.addEventListener('click', function(e){
    const overviewBtn = e.target?.closest?.('[data-position-month-overview-v169]');
    if (overviewBtn) {
      e.preventDefault();
      e.stopPropagation();
      renderPositionOverviewModalV169();
      return;
    }
    const qcBtn = e.target?.closest?.('[data-qc-rotation-v169]');
    if (qcBtn) {
      e.preventDefault();
      e.stopPropagation();
      renderQcRotationModalV169();
    }
  }, true);

  window.renderPositionOverviewModalV169 = renderPositionOverviewModalV169;
  window.renderQcRotationModalV169 = renderQcRotationModalV169;
})();


/* =========================
   V170 OT End Date + Cross-day Attendance Hours
   ========================= */
(function(){
  'use strict';
  const VERSION_V170 = 'V170_OT_END_DATE_CROSS_DAY';

  function esc170(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function noteStartTimeV170(note){
    const m = String(note || '').match(/เวลาเริ่ม\s*([0-2]?\d:[0-5]\d)/);
    return m ? m[1] : '';
  }
  function noteEndDateV170(note){
    const m = String(note || '').match(/วันที่สิ้นสุด\s*(\d{4}-\d{2}-\d{2})/);
    return m ? normalizeDateKey(m[1]) : '';
  }
  function noteManualHoursV170(note){
    const m = String(note || '').match(/จำนวนเวลา\s*([0-9]+(?:\.[0-9]+)?)\s*ชั่วโมง/);
    if (!m) return null;
    const n = Number(m[1]);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }
  function normalizeTimeV170(time){
    const t = String(time || '').trim();
    if (!t) return '';
    return t.length === 5 ? `${t}:00` : t;
  }
  function calcDateTimeHoursV170(startDate, startTime, endDate, endTime, allowLegacyRoll){
    const sDate = normalizeDateKey(startDate);
    const eDate = normalizeDateKey(endDate) || sDate;
    const sTime = normalizeTimeV170(startTime);
    const eTime = normalizeTimeV170(endTime);
    if (!sDate || !eDate || !sTime || !eTime) return 0;
    const start = new Date(`${sDate}T${sTime}`);
    let end = new Date(`${eDate}T${eTime}`);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return 0;
    if (end < start && allowLegacyRoll) end = new Date(end.getTime() + 24 * 36e5);
    const hours = (end - start) / 36e5;
    if (!Number.isFinite(hours) || hours < 0) return 0;
    return Math.round(hours * 10) / 10;
  }
  function otEndDateV170(row){
    return normalizeDateKey(row?.end_date) || noteEndDateV170(row?.note) || normalizeDateKey(row?.work_date);
  }
  function otTimeTextV170(row){
    const startDate = normalizeDateKey(row?.work_date);
    const endDate = otEndDateV170(row);
    const startTime = String(row?.start_time || noteStartTimeV170(row?.note) || '').trim();
    const endTime = String(row?.end_time || '').trim();
    const startText = startTime ? `${formatThaiDate(startDate)} ${esc170(startTime)}` : formatThaiDate(startDate);
    const endText = endTime ? `${formatThaiDate(endDate)} ${esc170(endTime)}` : formatThaiDate(endDate);
    return `${startText}<br><span class="muted">ถึง ${endText}</span>`;
  }

  const previousCalcOtHoursV170 = window.calcOtHours || (typeof calcOtHours === 'function' ? calcOtHours : null);
  window.calcOtHours = calcOtHours = function calcOtHoursV170(row){
    try {
      const workDate = normalizeDateKey(row?.work_date);
      if (!workDate) return 0;
      const manual = noteManualHoursV170(row?.note);
      if (manual !== null && String(row?.reason || '').includes('ยืนยันอยู่เวร')) return manual;
      const startTime = String(row?.start_time || noteStartTimeV170(row?.note) || '').trim();
      const endTime = String(row?.end_time || '').trim();
      const explicitEndDate = normalizeDateKey(row?.end_date) || noteEndDateV170(row?.note);
      const endDate = explicitEndDate || workDate;
      if (startTime && endTime) {
        const hours = calcDateTimeHoursV170(workDate, startTime, endDate, endTime, !explicitEndDate);
        if (hours > 0) return hours;
      }
      return previousCalcOtHoursV170 ? previousCalcOtHoursV170(row) : 0;
    } catch (err) {
      console.warn(`${VERSION_V170} calc fallback`, err);
      return previousCalcOtHoursV170 ? previousCalcOtHoursV170(row) : 0;
    }
  };

  const previousRenderOtTableV170 = window.renderOtTable || (typeof renderOtTable === 'function' ? renderOtTable : null);
  window.renderOtTable = renderOtTable = function renderOtTableV170(rows){
    try {
      const visible = (isAdmin() ? filteredOtRows(rows) : rows.slice().sort((a,b) => normalizeDateKey(b.work_date).localeCompare(normalizeDateKey(a.work_date)) || String(b.created_at || '').localeCompare(String(a.created_at || ''))));
      const filters = isAdmin() ? renderOtFilters() : '';
      if (!visible.length) return filters + empty(isAdmin() ? 'ยังไม่มีรายการ OT ตามตัวกรองนี้' : 'ยังไม่มีรายการ OT');
      const actionButtons = r => isAdmin() ? `<div class="actions">${OT_STATUSES.filter(s => s !== 'รออนุมัติ').map(s => `<button class="tiny-btn" data-ot-status="${r.id}|${s}">${s}</button>`).join('')}</div>` : '-';
      const statusBadgeLocal = r => badge(r.status, r.status==='อนุมัติ'?'green':r.status==='ไม่อนุมัติ'?'red':r.status==='ส่งกลับแก้ไข'?'orange':'black');
      const table = `<div class="table-wrap ot-desktop-table"><table><thead><tr><th>ชื่อ</th><th>ช่วงเวลาทำงาน</th><th>เหตุผล</th><th>ชั่วโมง</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>
        ${visible.map(r => `<tr><td>${staffPill(r.staff_id)}</td><td>${otTimeTextV170(r)}</td><td>${esc170(r.reason || '')}<br><span class="muted">${esc170(r.note || '')}</span></td><td>${calcOtHours(r).toFixed(1)}</td><td>${statusBadgeLocal(r)}</td><td>${actionButtons(r)}</td></tr>`).join('')}
      </tbody></table></div>`;
      const cards = `<div class="mobile-cards ot-mobile-cards">${visible.map(r => `<div class="mobile-card"><div class="mobile-day-head">${staffPill(r.staff_id)}${statusBadgeLocal(r)}</div><div><b>ช่วงเวลาทำงาน</b><br>${otTimeTextV170(r)}</div><div><b>เหตุผล:</b> ${esc170(r.reason || '')}<br><span class="muted">${esc170(r.note || '')}</span></div><div><b>ชั่วโมง:</b> ${calcOtHours(r).toFixed(1)}</div>${isAdmin() ? `<div class="actions">${OT_STATUSES.filter(s => s !== 'รออนุมัติ').map(s => `<button class="tiny-btn" data-ot-status="${r.id}|${s}">${s}</button>`).join('')}</div>` : ''}</div>`).join('')}</div>`;
      return filters + table + cards;
    } catch (err) {
      console.warn(`${VERSION_V170} table fallback`, err);
      return previousRenderOtTableV170 ? previousRenderOtTableV170(rows) : empty('แสดงตาราง OT ไม่สำเร็จ');
    }
  };

  function syncAttendanceEndDateV170(form){
    if (!form) return;
    const start = form.querySelector('input[name="duty_date"]');
    const end = form.querySelector('input[name="end_date"]');
    if (!start || !end) return;
    const oldStart = form.dataset.v170LastStart || start.defaultValue || '';
    if (!end.value || end.value === oldStart) end.value = start.value || '';
    form.dataset.v170LastStart = start.value || '';
  }
  document.addEventListener('change', function(e){
    const input = e.target?.closest?.('#attendanceForm input[name="duty_date"]');
    if (!input) return;
    syncAttendanceEndDateV170(input.form);
  }, true);

  window.v170OtEndDateHelpers = { otEndDateV170, calcDateTimeHoursV170, noteEndDateV170 };
})();

/* =========================
   V171 OT Default Times + Weekend Helper + Sticky Overview Names
   - Section 1 defaults: start 08:00, end date D+1, end 08:00.
   - Section 2 defaults: start time follows selected date via otStartHourForDate().
   - Adds OT reason: มาช่วยงาน เสาร์-อาทิตย์.
   ========================= */
(function(){
  'use strict';
  const VERSION_V171 = 'V171_OT_DEFAULT_TIME_STICKY_NAME';
  const WEEKEND_HELP_REASON_V171 = 'มาช่วยงาน เสาร์-อาทิตย์';

  function esc171(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function datePlusDaysV171(date, days){
    const key = normalizeDateKey(date) || todayStr();
    const d = parseDate(key);
    d.setDate(d.getDate() + Number(days || 0));
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function defaultOtExtraStartTimeV171(date){
    const key = normalizeDateKey(date) || todayStr();
    // ใช้ helper เดิมของระบบ เพื่อไม่ให้ logic วันหยุดราชการเดิมเสีย
    return `${pad(otStartHourForDate(key))}:00`;
  }
  function addWeekendHelpReasonV171(){
    try {
      if (!Array.isArray(OT_REASONS) || OT_REASONS.includes(WEEKEND_HELP_REASON_V171)) return;
      const otherIdx = OT_REASONS.findIndex(r => String(r).trim() === 'อื่นๆ');
      if (otherIdx >= 0) OT_REASONS.splice(otherIdx, 0, WEEKEND_HELP_REASON_V171);
      else OT_REASONS.push(WEEKEND_HELP_REASON_V171);
    } catch (err) { console.warn(`${VERSION_V171} reason patch skipped`, err); }
  }
  function replaceInputValueV171(html, inputName, value){
    const safeValue = esc171(value);
    const re = new RegExp(`(<input\\b(?=[^>]*\\bname=["']${inputName}["'])(?=[^>]*\\btype=["'](?:time|date)["'])[^>]*?)>`, 'i');
    return String(html || '').replace(re, (whole, open) => {
      if (/\svalue=["'][^"']*["']/i.test(open)) return `${open.replace(/\svalue=["'][^"']*["']/i, ` value="${safeValue}"`)}>`;
      return `${open} value="${safeValue}">`;
    });
  }
  function tuneAttendanceFormV171(formHtml){
    const today = todayStr();
    const tomorrow = datePlusDaysV171(today, 1);
    let out = String(formHtml || '');
    out = replaceInputValueV171(out, 'start_time', '08:00');
    out = replaceInputValueV171(out, 'end_date', tomorrow);
    out = replaceInputValueV171(out, 'end_time', '08:00');
    out = out.replace(/data-v170-last-start="[^"]*"/i, `data-v170-last-start="${esc171(today)}" data-v171-last-start="${esc171(today)}" data-v171-last-end-default="${esc171(tomorrow)}"`);
    if (!/data-v171-last-start=/i.test(out)) {
      out = out.replace(/(<div\b[^>]*class="[^"]*v170-checkin-fields[^"]*"[^>]*)>/i, `$1 data-v171-last-start="${esc171(today)}" data-v171-last-end-default="${esc171(tomorrow)}">`);
    }
    return out;
  }
  function tuneOtExtraFormV171(formHtml){
    const today = todayStr();
    let out = String(formHtml || '');
    out = replaceInputValueV171(out, 'start_time', defaultOtExtraStartTimeV171(today));
    return out;
  }
  function tuneOtHtmlV171(html){
    let out = String(html || '');
    out = out.replace(/<form\s+id="attendanceForm"[\s\S]*?<\/form>/i, m => tuneAttendanceFormV171(m));
    out = out.replace(/<form\s+id="otForm"[\s\S]*?<\/form>/i, m => tuneOtExtraFormV171(m));
    return out;
  }

  const previousRenderOtPageV171 = window.renderOtPage || (typeof renderOtPage === 'function' ? renderOtPage : null);
  if (previousRenderOtPageV171) {
    window.renderOtPage = renderOtPage = function renderOtPageV171(){
      addWeekendHelpReasonV171();
      return tuneOtHtmlV171(previousRenderOtPageV171.apply(this, arguments));
    };
  } else {
    addWeekendHelpReasonV171();
  }

  function syncAttendanceDefaultsV171(form){
    if (!form) return;
    const box = form.querySelector('.v170-checkin-fields') || form;
    const startDateInput = form.querySelector('input[name="duty_date"]');
    const startTimeInput = form.querySelector('input[name="start_time"]');
    const endDateInput = form.querySelector('input[name="end_date"]');
    const endTimeInput = form.querySelector('input[name="end_time"]');
    const startDate = normalizeDateKey(startDateInput?.value) || todayStr();
    const nextDate = datePlusDaysV171(startDate, 1);
    const oldStart = box.dataset.v171LastStart || startDateInput?.defaultValue || todayStr();
    const oldDefaultEnd = box.dataset.v171LastEndDefault || datePlusDaysV171(oldStart, 1);
    if (endDateInput && (!endDateInput.value || endDateInput.value === oldDefaultEnd || endDateInput.value === oldStart || endDateInput.value === startDate)) {
      endDateInput.value = nextDate;
    }
    if (startTimeInput && !startTimeInput.value) startTimeInput.value = '08:00';
    if (endTimeInput && !endTimeInput.value) endTimeInput.value = '08:00';
    box.dataset.v171LastStart = startDate;
    box.dataset.v171LastEndDefault = nextDate;
  }
  function syncOtExtraStartTimeV171(form){
    if (!form) return;
    const dateInput = form.querySelector('input[name="work_date"]');
    const startTimeInput = form.querySelector('input[name="start_time"]');
    if (!dateInput || !startTimeInput) return;
    startTimeInput.value = defaultOtExtraStartTimeV171(dateInput.value || todayStr());
  }

  document.addEventListener('change', function(e){
    const attendanceDate = e.target?.closest?.('#attendanceForm input[name="duty_date"]');
    if (attendanceDate) {
      syncAttendanceDefaultsV171(attendanceDate.form);
      return;
    }
    const otDate = e.target?.closest?.('#otForm input[name="work_date"]');
    if (otDate) syncOtExtraStartTimeV171(otDate.form);
  }, true);

  document.addEventListener('DOMContentLoaded', function(){
    addWeekendHelpReasonV171();
    syncAttendanceDefaultsV171(document.getElementById('attendanceForm'));
    syncOtExtraStartTimeV171(document.getElementById('otForm'));
  });

  window.v171OtDefaultHelpers = { datePlusDaysV171, defaultOtExtraStartTimeV171, syncAttendanceDefaultsV171, syncOtExtraStartTimeV171 };
})();


/* =========================
   V172 Remove Location Check for Attendance/OT
   - No browser location call.
   - Attendance and OT submit continue without permission prompt.
   ========================= */
(function(){
  'use strict';
  const VERSION_V172 = 'V172_NO_LOCATION_PERMISSION';
  function noLocationPayloadV172(){
    return { ok:true, lat:null, lng:null, accuracy:null, locationBypassed:true };
  }
  window.getGps = getGps = function getGpsBypassedV172(){
    return Promise.resolve(noLocationPayloadV172());
  };
  window.isInsideGeofence = isInsideGeofence = function isInsideGeofenceBypassedV172(){
    return true;
  };
  window.gpsErrorMessage = gpsErrorMessage = function gpsErrorMessageBypassedV172(){
    return 'ระบบยกเลิกการตรวจตำแหน่งแล้ว';
  };
  document.addEventListener('DOMContentLoaded', function(){
    document.querySelectorAll('.gps-help').forEach(el => {
      const text = String(el.textContent || '');
      if (/GPS|Location|ตำแหน่ง/.test(text)) el.textContent = 'ระบบยกเลิกการตรวจตำแหน่งแล้ว สามารถบันทึกได้ทันที';
    });
  });
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V172} loaded`);
})();

/* =========================
   V174 Smart Month Save / Auto-initialize
   - Save monthly roster even if roster_months record is missing.
   - Save monthly positions from current draft/screen and auto-build if user forgot to click create.
   - Prevents blocking error: ต้องสร้างข้อมูลเริ่มต้นก่อนบันทึก
   ========================= */
(function(){
  'use strict';
  const VERSION_V174 = 'V174_SMART_MONTH_SAVE_AUTO_INIT';

  function toastV174(message){
    try { showToast(message); } catch (_) { console.warn(message); }
  }
  function safeErrV174(error){
    try { return friendlyDbError(error); } catch (_) { return error?.message || String(error || 'เกิดข้อผิดพลาด'); }
  }
  function normIdV174(v){ return String(v ?? '').trim(); }
  function getMonthRangeSafeV174(key){
    try { return getMonthRange(key); }
    catch (_) {
      const [yy, mm] = String(key || monthKey(new Date())).split('-').map(Number);
      const lastDay = new Date(yy, mm, 0).getDate();
      return { y: yy, m: mm, start: `${yy}-${pad(mm)}-01`, end: `${yy}-${pad(mm)}-${pad(lastDay)}` };
    }
  }
  function dedupeByV174(rows, keyFn){
    const map = new Map();
    (rows || []).forEach(row => {
      const k = keyFn(row);
      if (!k) return;
      map.set(k, row);
    });
    return Array.from(map.values());
  }

  async function selectRosterMonthV174(y, m){
    const res = await sb.from('roster_months').select('*').eq('year', y).eq('month', m).limit(1);
    if (res.error) return { data:null, error:res.error };
    return { data:Array.isArray(res.data) ? (res.data[0] || null) : null, error:null };
  }

  async function ensureRosterMonthV174(key, status){
    const { y, m } = getMonthRangeSafeV174(key);
    const existingState = (state.rosterMonths || []).find(x => Number(x.year) === Number(y) && Number(x.month) === Number(m));
    const payload = { year:y, month:m, status, updated_by: currentStaffId() };

    if (existingState?.id) {
      const upd = await sb.from('roster_months').update(payload).eq('id', existingState.id).select('*').single();
      if (!upd.error && upd.data) return { data:upd.data, autoCreated:false, error:null };
      const refetch = await selectRosterMonthV174(y, m);
      if (refetch.data?.id) return { data:refetch.data, autoCreated:false, error:null };
      if (upd.error) return { data:null, autoCreated:false, error:upd.error };
    }

    const fetched = await selectRosterMonthV174(y, m);
    if (fetched.error) return { data:null, autoCreated:false, error:fetched.error };
    if (fetched.data?.id) {
      const upd = await sb.from('roster_months').update(payload).eq('id', fetched.data.id).select('*').single();
      if (upd.error) return { data:null, autoCreated:false, error:upd.error };
      return { data:upd.data || fetched.data, autoCreated:false, error:null };
    }

    const insPayload = { ...payload, created_by: currentStaffId() };
    let ins = await sb.from('roster_months').insert(insPayload).select('*').single();
    if (!ins.error && ins.data) return { data:ins.data, autoCreated:true, error:null };

    // Race-condition guard: another client may have created the month between select and insert.
    const retry = await selectRosterMonthV174(y, m);
    if (retry.data?.id) {
      const upd = await sb.from('roster_months').update(payload).eq('id', retry.data.id).select('*').single();
      if (upd.error) return { data:null, autoCreated:false, error:upd.error };
      return { data:upd.data || retry.data, autoCreated:false, error:null };
    }
    return { data:null, autoCreated:false, error:ins.error };
  }

  function currentRosterRowsFromScreenV174(key){
    let rows = [];
    try {
      if (state.rosterDraft?.monthKey === key && Array.isArray(state.rosterDraft.assignments) && state.rosterDraft.assignments.length) {
        rows = state.rosterDraft.assignments.map(r => ({ ...r }));
      } else {
        rows = (typeof getAssignmentsForMonth === 'function' ? getAssignmentsForMonth(key) : [])
          .filter(Boolean)
          .map(r => ({ ...r }));
      }
    } catch (_) { rows = []; }

    if (!rows.length) {
      try { rows = generateEmptyAssignments(key).map(r => ({ ...r })); } catch (_) { rows = []; }
    }

    const byId = new Map(rows.map(r => [normIdV174(r.id || r._temp_id), r]).filter(([id]) => !!id));
    document.querySelectorAll('[data-roster-slot-select]').forEach(sel => {
      const id = normIdV174(sel.dataset.rosterSlotSelect);
      if (!id || !byId.has(id)) return;
      byId.get(id).staff_id = sel.value || null;
    });
    return rows;
  }

  window.saveRosterDraft = saveRosterDraft = async function saveRosterDraftV174(status='draft'){
    if (!isAdmin()) return toastV174('เฉพาะ Admin เท่านั้น');
    const key = state.monthKey || monthKey(new Date());
    const sourceRows = currentRosterRowsFromScreenV174(key);
    if (!sourceRows.length) return toastV174('ยังไม่มีโครงตารางสำหรับเดือนนี้');

    const monthResult = await ensureRosterMonthV174(key, status);
    if (monthResult.error || !monthResult.data?.id) return toastV174(safeErrV174(monthResult.error || 'สร้างข้อมูลเดือนนี้ไม่สำเร็จ'));
    const month = monthResult.data;

    const rows = dedupeByV174(sourceRows, a => `${normalizeDateKey(a?.duty_date)}|${a?.duty_code || ''}`)
      .filter(a => a?.duty_date && a?.duty_code)
      .map(a => {
        const row = {
          roster_month_id: month.id,
          duty_date: normalizeDateKey(a.duty_date),
          duty_code: a.duty_code,
          required_role: a.required_role || dutyRuleForDate(a.duty_date).find(x => x.code === a.duty_code)?.role || '',
          staff_id: a.staff_id || null,
          is_locked: !!a.is_locked,
          updated_by: currentStaffId()
        };
        if (a.id) row.id = a.id;
        return row;
      });

    const up = rows.length ? await sb.from('roster_assignments').upsert(rows, { onConflict:'roster_month_id,duty_date,duty_code' }) : { error:null };
    if (up.error) return toastV174(safeErrV174(up.error));

    state.rosterDraft = null;
    await loadAllData();
    renderPage();
    const autoMsg = monthResult.autoCreated ? ' ระบบสร้างข้อมูลเริ่มต้นของเดือนนี้ให้อัตโนมัติแล้ว' : '';
    toastV174((status === 'published' ? 'ประกาศตารางแล้ว' : status === 'locked' ? 'ล็อกตารางแล้ว' : 'บันทึกร่างแล้ว') + autoMsg);
  };

  function monthlyPositionRowsFromScreenV174(key){
    const screenRows = [];
    document.querySelectorAll('[data-month-position-edit]').forEach(sel => {
      const [dateRaw, staffIdRaw] = String(sel.dataset.monthPositionEdit || '').split('|');
      const date = normalizeDateKey(dateRaw);
      const staffId = normIdV174(staffIdRaw);
      const code = String(sel.value || '').trim();
      if (!date || !staffId || !code) return;
      screenRows.push(makeMonthPositionRow(date, staffId, code));
    });
    if (screenRows.length) return screenRows;
    if (state.monthPositionDraft?.monthKey === key && Array.isArray(state.monthPositionDraft.rows) && state.monthPositionDraft.rows.length) {
      return state.monthPositionDraft.rows.map(r => ({ ...r, updated_by: currentStaffId() }));
    }
    const saved = (state.positions || []).filter(r => normalizeDateKey(r?.work_date).startsWith(key));
    if (saved.length) return saved.map(r => ({ ...r, updated_by: currentStaffId() }));
    try {
      const draft = buildMonthlyPositionDraft(key);
      return (draft.rows || []).map(r => ({ ...r, updated_by: currentStaffId() }));
    } catch (_) { return []; }
  }

  window.saveMonthlyPositions = saveMonthlyPositions = async function saveMonthlyPositionsV174(){
    if (!isAdmin()) return toastV174('เฉพาะ Admin เท่านั้น');
    const key = state.positionMonthKey || state.monthKey || monthKey(new Date());
    const { start, end } = getMonthRangeSafeV174(key);
    const rows = dedupeByV174(monthlyPositionRowsFromScreenV174(key), r => `${normalizeDateKey(r?.work_date)}|${normIdV174(r?.staff_id)}|${r?.position_code || ''}`)
      .filter(r => normalizeDateKey(r?.work_date).startsWith(key) && r?.position_code && r?.staff_id)
      .map(r => ({
        work_date: normalizeDateKey(r.work_date),
        position_code: r.position_code,
        zone: r.zone || positionTemplateByCode(r.position_code, r.work_date)?.zone || 'รอตรวจสอบ',
        break_time: r.break_time || positionTemplateByCode(r.position_code, r.work_date)?.break_time || '-',
        main_rule: r.main_rule || positionTemplateByCode(r.position_code, r.work_date)?.main_rule || '',
        job_desc: r.job_desc || positionTemplateByCode(r.position_code, r.work_date)?.job_desc || '',
        staff_id: r.staff_id,
        updated_by: currentStaffId()
      }));

    if (!rows.length) return toastV174('ยังไม่มีข้อมูลตำแหน่งให้บันทึก ระบบไม่พบร่างบนหน้าจอ');

    // Save the visible month as a snapshot. This preserves cleared cells by removing old rows first,
    // while still auto-initializing rows when the user forgot to press “สร้างแผนทั้งเดือน”.
    const del = await sb.from('daily_positions').delete().gte('work_date', start).lte('work_date', end);
    if (del.error) return toastV174(safeErrV174(del.error));
    const ins = await sb.from('daily_positions').insert(rows);
    if (ins.error) return toastV174(safeErrV174(ins.error));

    const dates = [...new Set(rows.map(r => r.work_date))];
    const statusRows = dates.map(date => ({ work_date: date, month_key:key, status:'draft', updated_by:currentStaffId() }));
    if (statusRows.length) {
      const st = await sb.from('daily_position_day_status').upsert(statusRows, { onConflict:'work_date' });
      if (st.error) return toastV174(safeErrV174(st.error));
    }

    state.monthPositionDraft = null;
    await loadAllData();
    renderPage();
    toastV174('บันทึกแผนตำแหน่งรายเดือนแล้ว หากยังไม่มีข้อมูลเริ่มต้น ระบบสร้างจากร่างบนหน้าจอให้อัตโนมัติ');
  };

  const oldRenderPositionMonthPageV174 = window.renderPositionMonthPage || (typeof renderPositionMonthPage === 'function' ? renderPositionMonthPage : null);
  if (oldRenderPositionMonthPageV174) {
    window.renderPositionMonthPage = renderPositionMonthPage = function renderPositionMonthPageV174(){
      let html = String(oldRenderPositionMonthPageV174.apply(this, arguments) || '');
      if (html.includes('v174-save-mode-note')) return html;
      const note = '<div class="notice soft-notice compact v174-save-mode-note">โหมดบันทึกใหม่: ถ้าลืมกด “สร้างแผนทั้งเดือน” ปุ่มบันทึกจะสร้างข้อมูลเริ่มต้นจากร่างบนหน้าจอให้อัตโนมัติ ไม่บล็อกงานที่จัดไว้แล้ว</div>';
      return html.replace(/(<\/div>\s*<div class="monthly-matrix-wrap)/, `${note}$1`).replace(/(<\/div>\s*<div class="empty-state)/, `${note}$1`);
    };
  }

  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V174} loaded`);
})();


/* =========================
   V176 Compact OT Reason Text
   - Stop duplicating time/date/hour details in OT reason display.
   - Sanitize old rows that already contain legacy note text.
   - V177: Staff can delete own rejected OT rows.
   ========================= */
(function(){
  'use strict';
  const VERSION_V176 = 'V176_COMPACT_OT_REASON_TEXT';

  function esc176(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function norm176(v){ return String(v == null ? '' : v).trim(); }
  function isAttendanceOt176(row){
    const reason = norm176(row?.reason);
    const note = norm176(row?.note);
    return /ยืนยันอยู่เวร/.test(reason) || /ยืนยันอยู่เวร|บันทึกแทนโดย\s*Admin|Admin\s*บันทึกแทนโดย|สร้างจากส่วนที่\s*1/i.test(note);
  }
  function noteTokens176(note){
    return norm176(note).split('|').map(x => x.trim()).filter(Boolean);
  }
  function isLegacyTimeToken176(token){
    return /^(วันที่เริ่ม|วันที่อยู่เวร|วันที่สิ้นสุด|เวลาเริ่ม|เวลาสิ้นสุด|ชั่วโมงคำนวณ|จำนวนเวลา)\b/i.test(norm176(token));
  }
  function cleanDutyCode176(value){
    let code = norm176(value).replace(/^ประเภทเวร\s*:*/i, '').trim();
    code = code.replace(/^[:：]\s*/, '').trim();
    return code;
  }
  function dutyFromNote176(note){
    for (const token of noteTokens176(note)) {
      const m = token.match(/^ประเภทเวร\s*:?[\s]*(.+)$/i);
      if (m && norm176(m[1])) return cleanDutyCode176(m[1]);
    }
    const m = norm176(note).match(/ประเภทเวร\s*:?[\s]*([^|]+)/i);
    return m ? cleanDutyCode176(m[1]) : '';
  }
  function dutyCodeForCalc176(note){
    const raw = dutyFromNote176(note);
    if (!raw) return '';
    if (raw === 'ช9') return 'ช9-MT';
    if (raw === 'ช4') return 'ช4A';
    return raw;
  }
  function adminRecorder176(note){
    for (const token of noteTokens176(note)) {
      let m = token.match(/^บันทึกแทนโดย\s*Admin\s*\(([^)]+)\)/i);
      if (m && norm176(m[1])) return norm176(m[1]);
      m = token.match(/^Admin\s*บันทึกแทนโดย\s*(.+)$/i);
      if (m && norm176(m[1])) return norm176(m[1]);
    }
    return '';
  }
  function cleanMemoText176(value){
    let text = norm176(value);
    if (!text) return '';
    text = text.replace(/^หมายเหตุ\s*:\s*/i, '').trim();
    text = text.replace(/บันทึกแทนโดย\s*Admin\s*\([^)]+\)/ig, '');
    text = text.replace(/บันทึกแทนโดย\s*Admin/ig, '');
    text = text.replace(/Admin\s*บันทึกแทนโดย\s*[^|]+/ig, '');
    text = text.replace(/HR_HOURS\s*=\s*\d+(?:\.\d+)?/ig, '');
    text = text.replace(/ประเภทเวร\s*:\s*[^|]+?(?=(?:จำนวนเวลา\s*OT|หมายเหตุ\s*:|$))/ig, '');
    text = text.replace(/จำนวนเวลา\s*OT\s*:?\s*\d+(?:\.\d+)?\s*ชั่วโมง?/ig, '');
    text = text.replace(/ชั่วโมงที่ต้องการเบิก\s*:?\s*\d+(?:\.\d+)?\s*ชั่วโมง?/ig, '');
    text = text.replace(/รอบเบิก\s+\d{4}-\d{2}-\d{2}\s+ถึง\s+\d{4}-\d{2}-\d{2}/ig, '');
    text = text.replace(/^ยืนยันอยู่เวรตามตาราง(?:\s*\([^)]*\))?/i, '');
    text = text.replace(/^สร้างจากส่วนที่\s*1/i, '');
    text = text.replace(/^หมายเหตุ\s*:\s*/i, '').trim();
    text = text.replace(/\s*\|\s*/g, ' | ');
    text = text.replace(/^\|+|\|+$/g, '').trim();
    text = text.replace(/\s{2,}/g, ' ').trim();
    return text;
  }
  function adminMemo176(note){
    const out = [];
    for (const token of noteTokens176(note)) {
      const t = norm176(token);
      if (!t) continue;
      const cleaned = cleanMemoText176(t);
      if (!cleaned) continue;
      if (isLegacyTimeToken176(t) && cleaned === t) continue;
      out.push(cleaned);
    }
    return out.join(' | ');
  }
  function formatOtHours176(value){
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return '';
    const rounded = Math.round(n * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
  }
  function hoursFromOtText176(row){
    const text = `${row?.note || ''} | ${row?.reason || ''}`;
    let m = text.match(/จำนวนเวลา\s*OT\s*:?\s*(\d+(?:\.\d+)?)/i);
    if (m) return Number(m[1]);
    m = text.match(/HR_HOURS\s*=\s*(\d+(?:\.\d+)?)/i);
    if (m) return Number(m[1]);
    m = text.match(/ชั่วโมงที่ต้องการเบิก\s*:?\s*(\d+(?:\.\d+)?)/i);
    if (m) return Number(m[1]);
    const direct = Number(row?.manual_hours ?? row?.requested_hours ?? row?.hours ?? NaN);
    if (Number.isFinite(direct) && direct > 0) return direct;
    try {
      if (typeof calcOtHours === 'function') {
        const h = Number(calcOtHours(row));
        if (Number.isFinite(h) && h > 0) return h;
      }
    } catch (_) {}
    return null;
  }
  function cleanNonAttendanceNote176(note){
    return noteTokens176(note)
      .map(cleanMemoText176)
      .filter(Boolean)
      .join(' | ');
  }
  function compactOtReasonText176(row){
    if (!isAttendanceOt176(row)) {
      return { main: norm176(row?.reason) || '-', detail: cleanNonAttendanceNote176(row?.note) };
    }
    const note = norm176(row?.note);
    const duty = dutyFromNote176(note);
    const hours = formatOtHours176(hoursFromOtText176(row));
    const memo = adminMemo176(note);
    const parts = [
      `ประเภทเวร: ${duty || '-'}`,
      hours ? `จำนวนเวลา OT: ${hours} ชั่วโมง` : '',
      `หมายเหตุ: ${memo || '-'}`
    ].filter(Boolean);
    return { main: parts.join(' | '), detail: '' };
  }
  function otEndDate176(row){
    if (typeof normalizeDateKey !== 'function') return norm176(row?.end_date || row?.work_date);
    const fromColumn = normalizeDateKey(row?.end_date);
    if (fromColumn) return fromColumn;
    const m = norm176(row?.note).match(/วันที่สิ้นสุด\s*(\d{4}-\d{2}-\d{2})/);
    return m ? normalizeDateKey(m[1]) : normalizeDateKey(row?.work_date);
  }
  function noteStartTime176(note){
    const m = norm176(note).match(/เวลาเริ่ม\s*([0-2]?\d:[0-5]\d)/);
    return m ? m[1] : '';
  }
  function otTimeText176(row){
    const startDate = normalizeDateKey(row?.work_date);
    const endDate = otEndDate176(row) || startDate;
    const startTime = norm176(row?.start_time || noteStartTime176(row?.note));
    const endTime = norm176(row?.end_time);
    const startText = startTime ? `${formatThaiDate(startDate)} ${esc176(startTime)}` : formatThaiDate(startDate);
    const endText = endTime ? `${formatThaiDate(endDate)} ${esc176(endTime)}` : formatThaiDate(endDate);
    return `${startText}<br><span class="muted">ถึง ${endText}</span>`;
  }
  function reasonHtml176(row){
    const text = compactOtReasonText176(row);
    return `${esc176(text.main || '-')}${text.detail ? `<br><span class="muted">${esc176(text.detail)}</span>` : ''}`;
  }

  // V179: normalize rejected OT status before delete. Some rows may carry trailing spaces
  // or a backend status alias, while the UI still shows them as rejected.
  function normalizeOtStatusV179(value){
    return norm176(value).replace(/\s+/g, ' ').trim();
  }
  function isRejectedStatusV179(value){
    const s = normalizeOtStatusV179(value).toLowerCase();
    return s === 'ไม่อนุมัติ'
      || s === 'ไม่อนุมัติแล้ว'
      || s === 'rejected'
      || s === 'reject'
      || s === 'denied'
      || s === 'not_approved'
      || s === 'not approved';
  }
  function isRejectedOt176(row){
    return isRejectedStatusV179(row?.status);
  }
  function canDeleteRejectedOt176(row){
    return !isAdmin() && isRejectedOt176(row) && String(row?.staff_id || '') === String(currentStaffId() || '');
  }
  function isMissingRpcV179(error){
    const msg = String(error?.message || error?.details || error?.hint || error || '');
    const code = String(error?.code || '');
    return code === 'PGRST202'
      || /could not find.*function/i.test(msg)
      || /function .*delete_own_rejected_ot_v179.*does not exist/i.test(msg)
      || /schema cache/i.test(msg);
  }
  function otDeleteErrorTextV179(error){
    const raw = String(error?.message || error || '').trim();
    if (!raw) return 'ลบรายการ OT ไม่สำเร็จ';
    if (/row-level security|permission denied|not authorized|violates row-level security/i.test(raw)) {
      return 'ฐานข้อมูลยังไม่อนุญาตให้ Staff ลบรายการ OT สถานะ “ไม่อนุมัติ” กรุณารันไฟล์ supabase_v179_staff_delete_rejected_ot_fix.sql ใน Supabase SQL Editor';
    }
    if (raw.includes('ไม่สามารถลบรายการ OT ที่อนุมัติ') || raw.includes('สถานะที่ไม่อนุญาตให้ลบ')) {
      return 'ฐานข้อมูลยังมี Validation เดิมที่บล็อกการลบอยู่ กรุณารันไฟล์ supabase_v179_staff_delete_rejected_ot_fix.sql แล้วทดสอบใหม่';
    }
    return raw;
  }
  function deleteRejectedOtButton176(row){
    return `<button class="tiny-btn danger" type="button" data-delete-rejected-ot="${esc176(row?.id)}" title="ลบรายการ OT ที่ไม่อนุมัติ">ลบ</button>`;
  }
  function otActionButtons176(row){
    if (isAdmin()) {
      return `<div class="actions">${OT_STATUSES.filter(s => s !== 'รออนุมัติ').map(s => `<button class="tiny-btn" data-ot-status="${row.id}|${s}">${s}</button>`).join('')}</div>`;
    }
    return canDeleteRejectedOt176(row) ? `<div class="actions">${deleteRejectedOtButton176(row)}</div>` : '-';
  }
  async function deleteRejectedOt176(id){
    const localRow = (state.otRequests || []).find(r => String(r.id) === String(id));
    if (!localRow) return showToast('ไม่พบรายการ OT นี้ กรุณารีเฟรชหน้าอีกครั้ง', { tone:'error' });
    if (!canDeleteRejectedOt176(localRow)) return showToast('ลบได้เฉพาะรายการ OT ของตัวเองที่มีสถานะ “ไม่อนุมัติ” เท่านั้น', { tone:'error' });

    const ok = typeof confirmDialog === 'function'
      ? await confirmDialog('คุณต้องการลบรายการที่ไม่อนุมัตินี้ใช่หรือไม่?', 'ยืนยันลบรายการ OT')
      : window.confirm('คุณต้องการลบรายการที่ไม่อนุมัตินี้ใช่หรือไม่?');
    if (!ok) return;

    const staffId = currentStaffId();
    let serverRow = localRow;

    // Re-check the current DB row before deleting. This prevents accidentally deleting a row
    // that was approved after the page was loaded.
    try {
      const check = await sb.from('ot_requests')
        .select('id,staff_id,status')
        .eq('id', id)
        .eq('staff_id', staffId)
        .maybeSingle();
      if (check.error) throw check.error;
      if (!check.data) return showToast('ไม่พบรายการ OT ที่ลบได้ หรือรายการนี้ไม่ได้เป็นของคุณ', { tone:'error' });
      serverRow = check.data;
    } catch (err) {
      return showToast(`ตรวจสอบรายการ OT ก่อนลบไม่สำเร็จ: ${otDeleteErrorTextV179(err)}`, { tone:'error' });
    }

    if (!isRejectedStatusV179(serverRow.status)) {
      return showToast('ไม่สามารถลบรายการ OT ที่อนุมัติ หรืออยู่ในสถานะที่ไม่อนุญาตให้ลบได้', { tone:'error' });
    }

    // Preferred path: DB-side validation/RLS patch V179. If the SQL has not been run yet,
    // fall back to direct delete with the current status value, still guarded by RLS.
    let rpcError = null;
    try {
      const rpc = await sb.rpc('delete_own_rejected_ot_v179', { p_ot_id: id });
      if (!rpc.error) {
        const deleted = Number(rpc.data?.deleted || (rpc.data?.ok ? 1 : 0));
        if (deleted > 0) {
          state.otRequests = (state.otRequests || []).filter(r => String(r.id) !== String(id));
          await loadAllData();
          renderPage();
          return showToast('ลบรายการ OT ที่ไม่อนุมัติแล้ว');
        }
      } else if (!isMissingRpcV179(rpc.error)) {
        rpcError = rpc.error;
      }
    } catch (err) {
      if (!isMissingRpcV179(err)) rpcError = err;
    }

    const { data, error } = await sb.from('ot_requests')
      .delete()
      .eq('id', id)
      .eq('staff_id', staffId)
      .eq('status', serverRow.status)
      .select('id');

    if (error) {
      const msg = otDeleteErrorTextV179(error || rpcError);
      return showToast(`ลบรายการ OT ไม่สำเร็จ: ${msg}`, { tone:'error' });
    }
    if (!data || !data.length) {
      const msg = rpcError ? otDeleteErrorTextV179(rpcError) : 'ไม่พบรายการ OT ที่ลบได้ หรือสิทธิ์ฐานข้อมูลยังไม่อนุญาตให้ลบ กรุณารันไฟล์ supabase_v179_staff_delete_rejected_ot_fix.sql';
      return showToast(msg, { tone:'error' });
    }

    state.otRequests = (state.otRequests || []).filter(r => String(r.id) !== String(id));
    await loadAllData();
    renderPage();
    showToast('ลบรายการ OT ที่ไม่อนุมัติแล้ว');
  }

  document.addEventListener('click', function(e){
    const btn = e.target && e.target.closest ? e.target.closest('[data-delete-rejected-ot]') : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    deleteRejectedOt176(btn.dataset.deleteRejectedOt);
  }, true);

  const previousCalcOtHoursV176 = window.calcOtHours || (typeof calcOtHours === 'function' ? calcOtHours : null);
  window.calcOtHours = calcOtHours = function calcOtHoursV176(row){
    try {
      const workDate = normalizeDateKey(row?.work_date);
      if (workDate && isAttendanceOt176(row)) {
        const dutyCode = dutyCodeForCalc176(row?.note);
        if (dutyCode && dutyCode !== 'manual' && typeof dutyHoursForCode === 'function') {
          const h = Number(dutyHoursForCode(workDate, dutyCode));
          if (Number.isFinite(h) && h > 0) return h;
        }
      }
    } catch (err) { console.warn(`${VERSION_V176} calc compact duty fallback`, err); }
    return previousCalcOtHoursV176 ? previousCalcOtHoursV176(row) : 0;
  };

  const previousRenderOtTableV176 = window.renderOtTable || (typeof renderOtTable === 'function' ? renderOtTable : null);
  window.renderOtTable = renderOtTable = function renderOtTableV176(rows){
    try {
      const visible = (isAdmin()
        ? filteredOtRows(rows)
        : rows.slice().sort((a,b) => normalizeDateKey(b.work_date).localeCompare(normalizeDateKey(a.work_date)) || String(b.created_at || '').localeCompare(String(a.created_at || ''))));
      const filters = isAdmin() ? renderOtFilters() : '';
      if (!visible.length) return filters + empty(isAdmin() ? 'ยังไม่มีรายการ OT ตามตัวกรองนี้' : 'ยังไม่มีรายการ OT');
      const actionButtons = r => otActionButtons176(r);
      const statusBadgeLocal = r => badge(r.status, r.status==='อนุมัติ'?'green':r.status==='ไม่อนุมัติ'?'red':r.status==='ส่งกลับแก้ไข'?'orange':'black');
      const table = `<div class="table-wrap ot-desktop-table"><table><thead><tr><th>ชื่อ</th><th>ช่วงเวลาทำงาน</th><th>เหตุผล</th><th>ชั่วโมง</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>
        ${visible.map(r => `<tr><td>${staffPill(r.staff_id)}</td><td>${otTimeText176(r)}</td><td>${reasonHtml176(r)}</td><td>${calcOtHours(r).toFixed(1)}</td><td>${statusBadgeLocal(r)}</td><td>${actionButtons(r)}</td></tr>`).join('')}
      </tbody></table></div>`;
      const cards = `<div class="mobile-cards ot-mobile-cards">${visible.map(r => `<div class="mobile-card"><div class="mobile-day-head">${staffPill(r.staff_id)}${statusBadgeLocal(r)}</div><div><b>ช่วงเวลาทำงาน</b><br>${otTimeText176(r)}</div><div><b>เหตุผล:</b> ${reasonHtml176(r)}</div><div><b>ชั่วโมง:</b> ${calcOtHours(r).toFixed(1)}</div>${otActionButtons176(r) !== '-' ? otActionButtons176(r) : ''}</div>`).join('')}</div>`;
      return filters + table + cards;
    } catch (err) {
      console.warn(`${VERSION_V176} table fallback`, err);
      return previousRenderOtTableV176 ? previousRenderOtTableV176(rows) : empty('แสดงตาราง OT ไม่สำเร็จ');
    }
  };

  window.v176OtReasonHelpers = { compactOtReasonText176, dutyFromNote176, isAttendanceOt176 };
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V176} loaded`);
})();


/* =========================
   V179 OT Delete Validation + Strong Freeze First Column
   ========================= */
(function(){
  'use strict';
  const VERSION_V179 = 'V179_OT_DELETE_AND_FREEZE_FIX';

  function applyFreezeFirstColumnV179(root){
    const scope = root || document;
    const wrappers = scope.querySelectorAll
      ? scope.querySelectorAll('.v169-overview-modal .v169-overview-table, .v169-qc-modal .v169-overview-table')
      : [];
    wrappers.forEach(wrap => {
      wrap.classList.add('table-responsive', 'v179-freeze-table');
      wrap.style.overflowX = 'auto';
      wrap.style.overflowY = 'auto';
      wrap.style.maxWidth = '100%';
      wrap.style.position = 'relative';
      wrap.style.backgroundColor = '#ffffff';
      const table = wrap.querySelector('table');
      if (table) {
        table.style.borderCollapse = 'separate';
        table.style.borderSpacing = '0';
        table.style.width = 'max-content';
        table.style.minWidth = '100%';
      }
      wrap.querySelectorAll('tr').forEach(tr => {
        const cell = tr.children && tr.children.length ? tr.children[0] : null;
        if (!cell) return;
        const isHead = !!cell.closest('thead');
        cell.classList.add('sticky-name-col', 'v179-sticky-first-col');
        cell.style.position = 'sticky';
        cell.style.left = '0px';
        cell.style.backgroundColor = isHead ? '#f6f9fc' : '#ffffff';
        cell.style.zIndex = isHead ? '90' : '70';
        cell.style.boxShadow = '10px 0 20px rgba(15, 35, 52, .10)';
        cell.style.borderRight = '1px solid rgba(23, 53, 77, .14)';
        if (isHead) cell.style.top = '0px';
      });
    });
  }

  document.addEventListener('click', function(e){
    const isOverview = e.target?.closest?.('[data-position-month-overview-v169]');
    const isQc = e.target?.closest?.('[data-qc-rotation-v169]');
    if (!isOverview && !isQc) return;
    requestAnimationFrame(() => applyFreezeFirstColumnV179(document));
    setTimeout(() => applyFreezeFirstColumnV179(document), 80);
  }, true);

  const previousShowModalV179 = window.showModal || (typeof showModal === 'function' ? showModal : null);
  if (previousShowModalV179) {
    window.showModal = showModal = function showModalV179(html, opts){
      const result = previousShowModalV179.call(this, html, opts || {});
      requestAnimationFrame(() => applyFreezeFirstColumnV179(document));
      return result;
    };
  }

  window.applyFreezeFirstColumnV179 = applyFreezeFirstColumnV179;
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V179} loaded`);
})();

/* =========================
   V180 HR Dummy OT Export + Admin OT Compact Forms
   - HR export cycle: 16 current month to 15 next month.
   - Dummy shift generator: 8h slots, compresses adjacent slots into 16h rows, blocks leave dates, keeps max 16h/person/day, balances 3-5 people/shift.
   - Admin mode OT forms: compact fields and real-time hours calculation.
   ========================= */
(function(){
  'use strict';
  const VERSION_V180 = 'V180_HR_DUMMY_EXPORT_ADMIN_OT_UI';
  const HR_HOURS_TOKEN = 'HR_HOURS=';
  const SLOT_META_V180 = [
    { key:'00-08', start:'0:00', end:'8:00', hours:8, idx:0 },
    { key:'08-16', start:'8:00', end:'16:00', hours:8, idx:1 },
    { key:'16-00', start:'16:00', end:'0:00', hours:8, idx:2 }
  ];

  function esc180(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function safePad180(v, len=2){
    try { return pad(v); } catch (_) { return String(v).padStart(len, '0'); }
  }
  function dateObj180(dateKey){
    try { return parseDate(dateKey); }
    catch (_) {
      const [y,m,d] = String(dateKey || '').split('-').map(Number);
      return new Date(y || 2000, (m || 1) - 1, d || 1);
    }
  }
  function dateKey180(d){
    return `${d.getFullYear()}-${safePad180(d.getMonth()+1)}-${safePad180(d.getDate())}`;
  }
  function addDays180(dateKey, days){
    const d = dateObj180(normalizeDateKey(dateKey) || todayStr());
    d.setDate(d.getDate() + Number(days || 0));
    return dateKey180(d);
  }
  function nextMonthKey180(key){
    const [y,m] = String(key || monthKey(new Date())).split('-').map(Number);
    const d = new Date(y || new Date().getFullYear(), (m || 1), 1);
    return `${d.getFullYear()}-${safePad180(d.getMonth()+1)}`;
  }
  function reportMonth180(){
    try { return otReportMonth() || state.monthKey || monthKey(new Date()); }
    catch (_) { return state.monthKey || monthKey(new Date()); }
  }
  function hrCycleRange180(month){
    const key = month || reportMonth180();
    const start = `${key}-16`;
    const end = `${nextMonthKey180(key)}-15`;
    return { month:key, start, end };
  }
  function dateList180(start, end){
    const out = [];
    let d = dateObj180(start);
    const stop = dateObj180(end).getTime();
    for (let i=0; i<45 && d.getTime() <= stop; i++) {
      out.push(dateKey180(d));
      d.setDate(d.getDate()+1);
    }
    return out;
  }
  function timeToMinutes180(t){
    const m = String(t || '').match(/^(\d{1,2}):(\d{2})/);
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  }
  function calcDateTimeHours180(startDate, startTime, endDate, endTime){
    const sDate = normalizeDateKey(startDate) || todayStr();
    let eDate = normalizeDateKey(endDate) || sDate;
    const sMin = timeToMinutes180(startTime);
    const eMin = timeToMinutes180(endTime);
    if (sMin == null || eMin == null) return 0;
    let start = new Date(`${sDate}T${String(startTime).length === 5 ? `${startTime}:00` : startTime}`);
    let end = new Date(`${eDate}T${String(endTime).length === 5 ? `${endTime}:00` : endTime}`);
    if (end <= start) {
      eDate = addDays180(sDate, 1);
      end = new Date(`${eDate}T${String(endTime).length === 5 ? `${endTime}:00` : endTime}`);
    }
    const h = (end - start) / 36e5;
    return Number.isFinite(h) && h > 0 ? Math.round(h * 10) / 10 : 0;
  }
  function explicitHoursFromText180(text){
    const raw = String(text || '');
    const token = raw.match(/HR_HOURS\s*=\s*(\d+(?:\.\d+)?)/i);
    if (token) return Number(token[1]);
    const th = raw.match(/(?:จำนวนเวลา\s*OT|ชั่วโมงที่ต้องการเบิก|ชั่วโมงเบิก|จำนวนชั่วโมง|manual\s*hours)\s*[:=]?\s*(\d+(?:\.\d+)?)/i);
    return th ? Number(th[1]) : null;
  }
  function explicitHoursFromRow180(row){
    const fromField = Number(row?.manual_hours ?? row?.requested_hours ?? row?.hours ?? NaN);
    if (Number.isFinite(fromField) && fromField > 0) return fromField;
    const parsed = explicitHoursFromText180(`${row?.note || ''} ${row?.reason || ''}`);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }

  const previousCalcOtHoursV180 = window.calcOtHours || (typeof calcOtHours === 'function' ? calcOtHours : null);
  window.calcOtHours = calcOtHours = function calcOtHoursV180(row){
    const explicit = explicitHoursFromRow180(row);
    if (explicit !== null) return Math.round(explicit * 10) / 10;
    return previousCalcOtHoursV180 ? previousCalcOtHoursV180(row) : 0;
  };

  function activeStaffList180(){
    const list = (state.staff || []).filter(s => {
      const activeOk = Object.prototype.hasOwnProperty.call(s, 'active') ? (s.active === true || String(s.active).toLowerCase() === 'true') : true;
      const scheduleOk = Object.prototype.hasOwnProperty.call(s, 'schedule') ? (s.schedule === true || String(s.schedule).toLowerCase() === 'true') : true;
      const role = String(s.role || s.position || '').toLowerCase();
      return activeOk && scheduleOk && !role.includes('physician') && !String(s.staff_type || '').includes('แพทย์');
    });
    try { return orderedStaff(list); }
    catch (_) { return list.sort((a,b) => String(a.nickname || a.full_name || '').localeCompare(String(b.nickname || b.full_name || ''), 'th')); }
  }
  function staffOptions180(selectedId){
    return activeStaffList180().map(s => `<option value="${esc180(s.id)}" ${String(s.id)===String(selectedId)?'selected':''}>${esc180(s.nickname || s.full_name || s.email || s.id)}</option>`).join('');
  }
  function dutyOptions180(selected=''){
    const codes = (typeof DUTY_COLUMNS !== 'undefined' && Array.isArray(DUTY_COLUMNS)) ? DUTY_COLUMNS : ['ชบด1','ชบด2','ชบด3','ช4A','ช4B','ช3A','ช3B','ช9-เคิก','ช9-MT'];
    return codes.map(code => `<option value="${esc180(code)}" ${String(code)===String(selected)?'selected':''}>${esc180((typeof DUTY_LABEL !== 'undefined' && DUTY_LABEL[code]) || code)}</option>`).join('');
  }
  function reasonOptions180(){
    const reasons = Array.isArray(OT_REASONS) ? OT_REASONS : ['เวรปั่นเลือด','อื่นๆ'];
    return reasons.map(r => `<option value="${esc180(r)}">${esc180(r)}</option>`).join('');
  }
  function hrCycleHint180(){
    const r = hrCycleRange180(reportMonth180());
    return `รอบเบิก HR: ${formatThaiDate(r.start)} - ${formatThaiDate(r.end)}`;
  }

  const previousRenderOtPageV180 = window.renderOtPage || (typeof renderOtPage === 'function' ? renderOtPage : null);
  window.renderOtPage = renderOtPage = function renderOtPageV180(){
    if (!isAdmin()) {
      const html = previousRenderOtPageV180 ? previousRenderOtPageV180.apply(this, arguments) : '';
      return html;
    }
    const today = todayStr();
    const tomorrow = addDays180(today, 1);
    const rows = state.otRequests || [];
    return `<div class="grid grid-2 ot-page v180-ot-page">
      <div class="card ot-card v180-admin-card">
        <h3>ส่วนที่ 1 ยืนยันวันอยู่เวร</h3>
        <p class="muted">Admin บันทึกแทนเจ้าหน้าที่ โดยระบบคำนวณชั่วโมงจากเวลาเริ่ม-สิ้นสุดแบบ Real-time</p>
        <form id="attendanceAdminFormV180" class="form-grid compact-form attendance-form v180-admin-attendance-form">
          <label>เลือกชื่อเจ้าหน้าที่ <select name="staff_id" required>${staffOptions180(currentStaffId())}</select></label>
          <label>เลือกประเภทเวร <select name="duty_code" required>${dutyOptions180()}</select></label>
          <label>วันที่อยู่เวร <input name="duty_date" type="date" value="${esc180(today)}" required></label>
          <label>เวลาเริ่มทำงาน <input name="start_time" type="time" value="08:00" required></label>
          <label>วันที่สิ้นสุด <input name="end_date" type="date" value="${esc180(tomorrow)}" required></label>
          <label>เวลาสิ้นสุด <input name="end_time" type="time" value="08:00" required></label>
          <label>จำนวนเวลา OT (ชั่วโมง) <input name="manual_hours" class="v180-calculated-hours" type="number" min="0" max="48" step="0.5" value="24" readonly required></label>
          <label>หมายเหตุ Admin <input name="admin_note" placeholder="เช่น ลงย้อนหลังแทนน้อง"></label>
          <button class="primary-btn wide" type="submit">ยืนยันรับ OT / อยู่เวร</button>
        </form>
      </div>
      <div class="card ot-card v180-admin-card">
        <h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3>
        <p class="hint compact">โหมด Admin ใช้บันทึกยอดชั่วโมงที่ต้องการเบิกโดยตรง ระบบจะเก็บไว้เป็นรายการ OT รออนุมัติ</p>
        <form id="otForm" class="form-grid v180-admin-ot-extra-form" data-admin-simple="1">
          <label>เลือกชื่อเจ้าหน้าที่ <select name="staff_id" required>${staffOptions180(currentStaffId())}</select></label>
          <label>ชั่วโมงที่ต้องการเบิก <input name="requested_hours" type="number" min="0.5" max="240" step="0.5" placeholder="เช่น 8 / 16 / 176" required></label>
          <label class="wide">เหตุผล <textarea name="reason" rows="3" placeholder="เช่น เวรปั่นเลือด / งานเร่งด่วน / ปรับยอดเบิก OT" required></textarea></label>
          <button class="primary-btn wide" type="submit">ยืนยันขอ OT เพิ่ม</button>
        </form>
      </div>
      <div class="card wide-card" style="grid-column:1/-1;">
        <div class="section-title"><h3>ส่วนที่ 3 อนุมัติ OT</h3><button class="ghost-btn" data-export-ot-excel>Export Excel สรุปเดือนนี้</button></div>
        ${renderOtTable(rows)}
      </div>
      <div class="card" style="grid-column:1/-1;">
        <div class="section-title"><div><h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">สรุปเฉพาะรายการที่อนุมัติแล้ว • ${esc180(hrCycleHint180())}</p></div><button class="primary-btn" data-export-ot-hr-excel>Export Excel สำหรับเบิกเงิน</button></div>
        ${renderOtSummary()}
      </div>
    </div>`;
  };

  function syncAdminAttendanceHours180(form){
    if (!form) return;
    const dutyDate = form.querySelector('[name="duty_date"]')?.value || todayStr();
    const startTime = form.querySelector('[name="start_time"]')?.value || '08:00';
    const endDateInput = form.querySelector('[name="end_date"]');
    const endTime = form.querySelector('[name="end_time"]')?.value || '08:00';
    let endDate = endDateInput?.value || dutyDate;
    const h = calcDateTimeHours180(dutyDate, startTime, endDate, endTime);
    const sMin = timeToMinutes180(startTime);
    const eMin = timeToMinutes180(endTime);
    if (endDateInput && normalizeDateKey(endDate) === normalizeDateKey(dutyDate) && sMin != null && eMin != null && eMin <= sMin) {
      endDateInput.value = addDays180(dutyDate, 1);
    }
    const inp = form.querySelector('[name="manual_hours"]');
    if (inp) inp.value = h ? String(h) : '';
  }
  window.syncAdminAttendanceHoursV180 = syncAdminAttendanceHours180;

  async function writeOtWithFallback180(payload, existingId){
    const attempts = [];
    attempts.push({ ...payload });
    const noEndDate = { ...payload }; delete noEndDate.end_date; attempts.push(noEndDate);
    const noStart = { ...payload }; delete noStart.start_time; delete noStart.end_date; attempts.push(noStart);
    let lastError = null;
    for (const attempt of attempts) {
      const res = existingId
        ? await sb.from('ot_requests').update(attempt).eq('id', existingId)
        : await sb.from('ot_requests').insert(attempt);
      if (!res.error) return res;
      lastError = res.error;
      if (!/end_date|start_time|column|schema|cache/i.test(String(res.error?.message || ''))) break;
    }
    throw new Error(lastError?.message || 'บันทึกรายการ OT ไม่สำเร็จ');
  }

  async function saveAdminAttendance180(form){
    if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น', { tone:'error' });
    syncAdminAttendanceHours180(form);
    const fd = new FormData(form);
    const staffId = String(fd.get('staff_id') || '').trim();
    const dutyCode = String(fd.get('duty_code') || '').trim();
    const dutyDate = normalizeDateKey(fd.get('duty_date'));
    const startTime = String(fd.get('start_time') || '').trim();
    let endDate = normalizeDateKey(fd.get('end_date')) || dutyDate;
    const endTime = String(fd.get('end_time') || '').trim();
    const adminNote = String(fd.get('admin_note') || '').trim();
    const hours = calcDateTimeHours180(dutyDate, startTime, endDate, endTime);
    if (!staffId) return showToast('กรุณาเลือกเจ้าหน้าที่', { tone:'error' });
    if (!dutyCode) return showToast('กรุณาเลือกประเภทเวร', { tone:'error' });
    if (!dutyDate || !startTime || !endTime) return showToast('กรุณาระบุวันที่และเวลาให้ครบ', { tone:'error' });
    if (!Number.isFinite(hours) || hours <= 0) return showToast('คำนวณชั่วโมง OT ไม่ได้ กรุณาตรวจวันที่/เวลา', { tone:'error' });
    if (hours > 48) return showToast('ช่วงเวลายาวเกิน 48 ชั่วโมง กรุณาตรวจวันที่/เวลาอีกครั้ง', { tone:'error' });
    const start = new Date(`${dutyDate}T${startTime.length === 5 ? `${startTime}:00` : startTime}`);
    let end = new Date(`${endDate}T${endTime.length === 5 ? `${endTime}:00` : endTime}`);
    if (end <= start) {
      endDate = addDays180(dutyDate, 1);
      end = new Date(`${endDate}T${endTime.length === 5 ? `${endTime}:00` : endTime}`);
    }
    const pos = await getGps();
    if (!pos.ok) return showGpsHelp(pos.message);
    const deviceInfo = [navigator.userAgent, VERSION_V180, `admin:${staffNick(currentStaffId())}`, `start ${dutyDate} ${startTime}`, `end ${endDate} ${endTime}`].filter(Boolean).join(' | ').slice(0,250);
    const attendancePayload = { staff_id: staffId, duty_date: dutyDate, check_in_at: start.toISOString(), lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, device: deviceInfo };
    const note = [`ประเภทเวร: ${dutyCode}`, `จำนวนเวลา OT: ${hours} ชั่วโมง`, adminNote ? `หมายเหตุ: ${adminNote}` : ''].filter(Boolean).join(' | ');
    const otPayload = { staff_id: staffId, work_date: dutyDate, end_date: endDate, start_time: startTime, end_time: endTime, reason: 'ยืนยันอยู่เวรโดย Admin', note, status:'รออนุมัติ', lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, device: deviceInfo };
    setBusy(true, 'กำลังบันทึก Admin OT');
    try {
      const existingAttendance = await sb.from('attendance_logs').select('id').eq('staff_id', staffId).eq('duty_date', dutyDate).limit(1);
      if (existingAttendance.error) throw new Error(existingAttendance.error.message);
      const attId = existingAttendance.data?.[0]?.id || null;
      const attWrite = attId ? await sb.from('attendance_logs').update(attendancePayload).eq('id', attId) : await sb.from('attendance_logs').insert(attendancePayload);
      if (attWrite.error) throw new Error(attWrite.error.message);
      const existingOt = await sb.from('ot_requests').select('id,status').eq('staff_id', staffId).eq('work_date', dutyDate).ilike('reason', '%ยืนยันอยู่เวร%').limit(1);
      if (existingOt.error) throw new Error(existingOt.error.message);
      await writeOtWithFallback180(otPayload, existingOt.data?.[0]?.id || null);
      await loadAllData();
      renderPage();
      showToast(attId ? 'อัปเดตเวลายืนยันอยู่เวรและรายการ OT แล้ว' : 'บันทึกยืนยันอยู่เวรโดย Admin แล้ว');
    } catch (err) {
      console.error(`${VERSION_V180} saveAdminAttendance failed`, err);
      showToast(err.message || 'บันทึก Admin OT ไม่สำเร็จ', { tone:'error' });
    } finally { setBusy(false); }
  }

  const previousSaveOtRequestV180 = window.saveOtRequest || (typeof saveOtRequest === 'function' ? saveOtRequest : null);
  window.saveOtRequest = saveOtRequest = async function saveOtRequestV180(form){
    if (!isAdmin() || !form?.dataset?.adminSimple) {
      return previousSaveOtRequestV180 ? previousSaveOtRequestV180(form) : undefined;
    }
    const fd = new FormData(form);
    const staffId = String(fd.get('staff_id') || '').trim();
    const hours = Number(fd.get('requested_hours'));
    const reason = String(fd.get('reason') || '').trim();
    if (!staffId) return showToast('กรุณาเลือกเจ้าหน้าที่', { tone:'error' });
    if (!Number.isFinite(hours) || hours <= 0) return showToast('กรุณาระบุชั่วโมงที่ต้องการเบิกให้ถูกต้อง', { tone:'error' });
    if (!reason) return showToast('กรุณาระบุเหตุผล', { tone:'error' });
    const cycle = hrCycleRange180(reportMonth180());
    const workDate = cycle.start;
    const note = [`จำนวนเวลา OT: ${hours} ชั่วโมง`, `รอบเบิก ${cycle.start} ถึง ${cycle.end}`].join(' | ');
    const pos = await getGps();
    const payload = { staff_id: staffId, work_date: workDate, start_time:'00:00', end_time:'00:00', reason, note, status:'รออนุมัติ', lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, device: `${navigator.userAgent} | ${VERSION_V180} admin simple OT`.slice(0,250) };
    setBusy(true, 'กำลังบันทึก OT เพิ่ม');
    try {
      const res = await sb.from('ot_requests').insert(payload);
      if (res.error) {
        const fallback = { ...payload };
        delete fallback.start_time;
        const res2 = await sb.from('ot_requests').insert(fallback);
        if (res2.error) throw new Error(res2.error.message);
      }
      await loadAllData();
      renderPage();
      showToast('บันทึกคำขอ OT เพิ่มโดย Admin แล้ว');
    } catch (err) {
      showToast(err.message || 'บันทึก OT เพิ่มไม่สำเร็จ', { tone:'error' });
    } finally { setBusy(false); }
  };

  function approvedRowsInHrCycle180(month){
    const c = hrCycleRange180(month);
    return (state.otRequests || []).filter(r => {
      const d = normalizeDateKey(r.work_date);
      return r.status === 'อนุมัติ' && d && d >= c.start && d <= c.end;
    });
  }
  function employeeCode180(staffId){
    const s = (state.staff || []).find(x => String(x.id) === String(staffId)) || {};
    const raw = String(s.employee_code || s.emp_code || s.code || '').replace(/\D/g, '');
    return raw ? raw.padStart(7, '0') : String(staffId || '').replace(/\D/g, '').padStart(7, '0').slice(-7);
  }
  function isLeaveType180(l){
    const type = String(l?.type || l?.leave_type || '').trim();
    if (!type || type === 'ไม่รับเวร') return false;
    return type.includes('ลา') || /leave|vacation|sick|personal/i.test(type);
  }
  function isActiveLeaveStatus180(l){
    const st = String(l?.status || '').toLowerCase();
    if (typeof isLeaveEffective === 'function' ? !isLeaveEffective(l) : /reject|cancelled|canceled|ไม่อนุมัติ/.test(st)) return false;
    return true;
  }
  function staffHasLeaveOnDate180(staffId, date){
    const d = normalizeDateKey(date);
    return (state.leaves || []).some(l => {
      if (String(l.staff_id) !== String(staffId)) return false;
      if (!isLeaveType180(l) || !isActiveLeaveStatus180(l)) return false;
      const s = normalizeDateKey(l.start_date || l.leave_date || l.date);
      const e = normalizeDateKey(l.end_date || l.start_date || l.leave_date || l.date);
      return s && e && d >= s && d <= e;
    });
  }
  function initCountMap180(dates){
    const counts = {};
    dates.forEach(d => { counts[d] = {}; SLOT_META_V180.forEach(s => counts[d][s.key] = new Set()); });
    return counts;
  }
  function staffDaySlots180(assignments, staffId, date){
    const keys = assignments.filter(a => String(a.staff_id) === String(staffId) && a.date === date).map(a => a.slotKey);
    return new Set(keys);
  }
  function canAssignSlot180(assignments, counts, staffId, date, slotKey){
    if (staffHasLeaveOnDate180(staffId, date)) return false;
    if (counts?.[date]?.[slotKey]?.has(staffId)) return false;
    const set = staffDaySlots180(assignments, staffId, date);
    if (set.has(slotKey)) return false;
    if (set.size >= 2) return false;
    if (set.size === 1) {
      const oldIdx = SLOT_META_V180.find(s => set.has(s.key))?.idx;
      const newIdx = SLOT_META_V180.find(s => s.key === slotKey)?.idx;
      if (oldIdx == null || newIdx == null || Math.abs(oldIdx - newIdx) !== 1) return false;
    }
    return true;
  }
  function pickStaffForSlot180(remaining, assignments, counts, date, slotKey){
    const candidates = Object.entries(remaining)
      .filter(([,h]) => h >= 8)
      .map(([staff_id,h]) => ({ staff_id, h }))
      .filter(x => canAssignSlot180(assignments, counts, x.staff_id, date, slotKey));
    candidates.sort((a,b) => (b.h - a.h) || ((staffDaySlots180(assignments, a.staff_id, date).size) - (staffDaySlots180(assignments, b.staff_id, date).size)) || staffNick(a.staff_id).localeCompare(staffNick(b.staff_id), 'th'));
    return candidates[0]?.staff_id || null;
  }
  function addSlotAssignment180(assignments, counts, remaining, staffId, date, slot){
    assignments.push({ staff_id: staffId, date, slotKey: slot.key, start: slot.start, end: slot.end, hours: 8 });
    counts[date][slot.key].add(staffId);
    remaining[staffId] = Math.round((remaining[staffId] - 8) * 10) / 10;
  }
  function compressAssignments180(assignments){
    const by = {};
    assignments.forEach(a => {
      const k = `${a.staff_id}|${a.date}`;
      by[k] = by[k] || [];
      by[k].push(a);
    });
    const rows = [];
    Object.values(by).forEach(list => {
      list.sort((a,b) => SLOT_META_V180.find(s => s.key === a.slotKey).idx - SLOT_META_V180.find(s => s.key === b.slotKey).idx);
      if (list.length === 2) {
        const keys = list.map(x => x.slotKey).join(',');
        if (keys === '00-08,08-16') rows.push({ staff_id:list[0].staff_id, date:list[0].date, start:'0:00', end:'16:00', hours:16 });
        else if (keys === '08-16,16-00') rows.push({ staff_id:list[0].staff_id, date:list[0].date, start:'8:00', end:'0:00', hours:16 });
        else list.forEach(x => rows.push(x));
      } else {
        list.forEach(x => rows.push(x));
      }
    });
    return rows.sort((a,b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start) || staffNick(a.staff_id).localeCompare(staffNick(b.staff_id), 'th'));
  }
  function allocateDummyShifts180(totals, month){
    const cycle = hrCycleRange180(month);
    const dates = dateList180(cycle.start, cycle.end);
    const counts = initCountMap180(dates);
    const remaining = { ...totals };
    const assignments = [];
    const totalStart = Object.values(remaining).reduce((s,h) => s + Number(h || 0), 0);
    const invalid = Object.entries(remaining).filter(([,h]) => Math.abs((Number(h || 0) % 8)) > 0.001).map(([id,h]) => `${staffNick(id)} ${h} ชม.`);
    if (invalid.length) return { ok:false, message:`ยอดชั่วโมงต้องหาร 8 ลงตัวก่อน Export: ${invalid.join(', ')}` };

    // Phase 1: เติม slot ที่ยังน้อยกว่า 3 คนก่อน ตามลำดับวันและรอบเวร
    let guard = 0;
    while (Object.values(remaining).some(h => h >= 8) && guard++ < 5000) {
      let placed = false;
      for (const date of dates) {
        for (const slot of SLOT_META_V180) {
          while (counts[date][slot.key].size < 3) {
            const staffId = pickStaffForSlot180(remaining, assignments, counts, date, slot.key);
            if (!staffId) break;
            addSlotAssignment180(assignments, counts, remaining, staffId, date, slot);
            placed = true;
            if (!Object.values(remaining).some(h => h >= 8)) break;
          }
          if (!Object.values(remaining).some(h => h >= 8)) break;
        }
        if (!Object.values(remaining).some(h => h >= 8)) break;
      }
      if (!placed) break;
    }

    // Phase 2: ถ้ายังมีชั่วโมงเหลือ ให้หยอดเฉพาะ slot ที่ยังไม่เกิน 5 คน และกระจายไปช่องที่คนน้อยสุดก่อน
    guard = 0;
    while (Object.values(remaining).some(h => h >= 8) && guard++ < 5000) {
      const slotOrder = [];
      dates.forEach(date => SLOT_META_V180.forEach(slot => slotOrder.push({ date, slot, count: counts[date][slot.key].size })));
      slotOrder.sort((a,b) => (a.count - b.count) || a.date.localeCompare(b.date) || a.slot.idx - b.slot.idx);
      let placed = false;
      for (const item of slotOrder) {
        if (counts[item.date][item.slot.key].size >= 5) continue;
        const staffId = pickStaffForSlot180(remaining, assignments, counts, item.date, item.slot.key);
        if (!staffId) continue;
        addSlotAssignment180(assignments, counts, remaining, staffId, item.date, item.slot);
        placed = true;
        break;
      }
      if (!placed) {
        const left = Object.entries(remaining).filter(([,h]) => h >= 8).map(([id,h]) => `${staffNick(id)} เหลือ ${h} ชม.`).join(', ');
        return { ok:false, message:`จัดเวรดัมมี่ไม่ครบ เพราะติดเงื่อนไขวันลา/ไม่เกิน 16 ชม./คน/วัน หรือจำนวนคนต่อรอบเวรเต็มแล้ว: ${left}` };
      }
    }
    const leftHours = Object.values(remaining).reduce((s,h) => s + Number(h || 0), 0);
    if (Math.round(leftHours * 10) / 10 !== 0) return { ok:false, message:'จัดชั่วโมง OT ได้ไม่ครบพอดี กรุณาตรวจยอดชั่วโมงรวมอีกครั้ง' };
    const rows = compressAssignments180(assignments);
    const rowHours = rows.reduce((s,r) => s + Number(r.hours || 0), 0);
    if (Math.round(rowHours * 10) / 10 !== Math.round(totalStart * 10) / 10) return { ok:false, message:'ยอดชั่วโมงหลังจัด Dummy Shift ไม่ตรงกับยอดตั้งต้น' };
    return { ok:true, rows, cycle, counts };
  }
  function buildHrDummyExportRows180(month){
    const rows = approvedRowsInHrCycle180(month);
    const totals = {};
    rows.forEach(r => {
      const h = Number(calcOtHours(r));
      if (!Number.isFinite(h) || h <= 0) return;
      totals[r.staff_id] = Math.round(((totals[r.staff_id] || 0) + h) * 10) / 10;
    });
    if (!Object.keys(totals).length) return { ok:false, message:'ยังไม่มี OT ที่อนุมัติแล้วในรอบเบิกนี้' };
    const allocated = allocateDummyShifts180(totals, month);
    if (!allocated.ok) return allocated;
    const data = allocated.rows.map(r => ({
      no: employeeCode180(r.staff_id),
      'วันที่': Number(String(r.date).slice(-2)),
      'เวลาเข้า': r.start,
      'เวลาออก': r.end
    }));
    return { ok:true, data, allocated, totals };
  }
  function exportHrDummyExcel180(){
    if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น', { tone:'error' });
    if (typeof XLSX === 'undefined') return showToast('ไม่พบไลบรารี XLSX สำหรับ Export Excel', { tone:'error' });
    const month = reportMonth180();
    const result = buildHrDummyExportRows180(month);
    if (!result.ok) return showToast(result.message, { tone:'error' });
    const ws = XLSX.utils.json_to_sheet(result.data, { header:['no','วันที่','เวลาเข้า','เวลาออก'] });
    for (let r=2; r <= result.data.length + 1; r++) {
      const cell = ws[`A${r}`];
      if (cell) { cell.t = 's'; cell.z = '@'; }
    }
    ws['!cols'] = [{ wch:12 }, { wch:8 }, { wch:12 }, { wch:12 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'HR_OT');
    const c = result.allocated.cycle;
    XLSX.writeFile(wb, `HR_OT_${c.start}_to_${c.end}.xlsx`);
    showToast(`Export Excel สำหรับเบิกเงินแล้ว (${result.data.length} รายการ)`);
  }

  document.addEventListener('submit', function(e){
    const form = e.target;
    if (form && form.id === 'attendanceAdminFormV180') {
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      saveAdminAttendance180(form);
    }
  }, true);
  document.addEventListener('input', function(e){
    const form = e.target?.closest?.('#attendanceAdminFormV180');
    if (form && ['duty_date','start_time','end_date','end_time'].includes(e.target.name)) syncAdminAttendanceHours180(form);
  }, true);
  document.addEventListener('change', function(e){
    const form = e.target?.closest?.('#attendanceAdminFormV180');
    if (form && ['duty_date','start_time','end_date','end_time'].includes(e.target.name)) syncAdminAttendanceHours180(form);
  }, true);
  document.addEventListener('click', function(e){
    const btn = e.target?.closest?.('[data-export-ot-hr-excel]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    exportHrDummyExcel180();
  }, true);
  document.addEventListener('DOMContentLoaded', function(){
    syncAdminAttendanceHours180(document.getElementById('attendanceAdminFormV180'));
  });

  window.v180HrDummyExport = { hrCycleRange180, buildHrDummyExportRows180, allocateDummyShifts180, exportHrDummyExcel180, explicitHoursFromRow180 };
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V180} loaded`);
})();

/* V180B: make Admin OT summary match HR cycle used by the HR export button */
(function(){
  'use strict';
  const previousRenderOtSummaryV180B = window.renderOtSummary || (typeof renderOtSummary === 'function' ? renderOtSummary : null);
  function esc180b(v){ try { return escapeHtml(v == null ? '' : String(v)); } catch (_) { return String(v ?? ''); } }
  function pad180b(v){ try { return pad(v); } catch (_) { return String(v).padStart(2,'0'); } }
  function nextMonthKey180b(key){
    const [y,m] = String(key || '').split('-').map(Number);
    const d = new Date(y || new Date().getFullYear(), (m || 1), 1);
    return `${d.getFullYear()}-${pad180b(d.getMonth()+1)}`;
  }
  function reportMonth180b(){
    try { return otReportMonth() || state.monthKey || monthKey(new Date()); }
    catch (_) { return state.monthKey || monthKey(new Date()); }
  }
  function cycle180b(){ const key = reportMonth180b(); return { key, start:`${key}-16`, end:`${nextMonthKey180b(key)}-15` }; }
  window.renderOtSummary = renderOtSummary = function renderOtSummaryV180B(){
    if (!isAdmin()) return previousRenderOtSummaryV180B ? previousRenderOtSummaryV180B() : '';
    const c = cycle180b();
    const approved = (state.otRequests || []).filter(x => {
      const d = normalizeDateKey(x.work_date);
      return x.status === 'อนุมัติ' && d && d >= c.start && d <= c.end;
    });
    const map = {};
    approved.forEach(r => {
      const hours = Number(calcOtHours(r));
      if (!Number.isFinite(hours) || hours <= 0) return;
      map[r.staff_id] = map[r.staff_id] || { hours:0, count:0 };
      map[r.staff_id].hours = Math.round((map[r.staff_id].hours + hours) * 10) / 10;
      map[r.staff_id].count += 1;
    });
    const rows = Object.entries(map).sort((a,b) => staffNick(a[0]).localeCompare(staffNick(b[0]), 'th'));
    if (!rows.length) return empty(`ยังไม่มี OT ที่อนุมัติในรอบเบิก ${formatThaiDate(c.start)} - ${formatThaiDate(c.end)}`);
    return `<div class="table-wrap"><table id="otSummaryTable"><thead><tr><th>ชื่อ</th><th>ชั่วโมง OT</th><th>จำนวนครั้ง</th><th>รอบเบิก</th></tr></thead><tbody>${rows.map(([id,r]) => `<tr><td>${staffPill(id)}</td><td>${Number(r.hours || 0).toFixed(1)}</td><td>${r.count}</td><td>${esc180b(formatThaiDate(c.start))} - ${esc180b(formatThaiDate(c.end))}</td></tr>`).join('')}</tbody></table></div>`;
  };
})();

/* =========================
   V181 OT Claim History + Pending Summary + HR Export Claim Status
   - Section 4 shows approved OT with claim_status Pending only, without date limitation.
   - HR Export uses only Pending rows inside HR cycle 16-current-month to 15-next-month, then marks exported rows as Claimed with batch ID.
   - New Claim History page with row-level and batch-level Revert.
   - loadAllData refreshes all OT rows without date window so old approved OT is not hidden from Section 4.
   ========================= */
(function(){
  'use strict';
  const VERSION_V181 = 'V181_OT_CLAIM_HISTORY_PENDING_EXPORT';
  const CLAIM_PENDING = 'Pending';
  const CLAIM_CLAIMED = 'Claimed';
  const HR_HOURS_TOKEN_V181 = 'HR_HOURS=';
  const SLOT_META_V181 = [
    { key:'00-08', start:'0:00', end:'8:00', hours:8, idx:0 },
    { key:'08-16', start:'8:00', end:'16:00', hours:8, idx:1 },
    { key:'16-00', start:'16:00', end:'0:00', hours:8, idx:2 }
  ];

  function esc181(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function pad181(v, len=2){
    try { return pad(v); } catch (_) { return String(v).padStart(len, '0'); }
  }
  function normalize181(v){
    try { return normalizeDateKey(v); } catch (_) { return String(v || '').slice(0,10); }
  }
  function dateObj181(dateKey){
    try { return parseDate(dateKey); }
    catch (_) {
      const [y,m,d] = String(dateKey || '').split('-').map(Number);
      return new Date(y || 2000, (m || 1) - 1, d || 1);
    }
  }
  function dateKey181(d){ return `${d.getFullYear()}-${pad181(d.getMonth()+1)}-${pad181(d.getDate())}`; }
  function addDays181(dateKey, days){
    const d = dateObj181(normalize181(dateKey) || (typeof todayStr === 'function' ? todayStr() : dateKey181(new Date())));
    d.setDate(d.getDate() + Number(days || 0));
    return dateKey181(d);
  }
  function nextMonthKey181(key){
    const [y,m] = String(key || '').split('-').map(Number);
    const d = new Date(y || new Date().getFullYear(), (m || 1), 1);
    return `${d.getFullYear()}-${pad181(d.getMonth()+1)}`;
  }
  function reportMonth181(){
    try { return otReportMonth() || state.monthKey || monthKey(new Date()); }
    catch (_) { return state.monthKey || monthKey(new Date()); }
  }
  function hrCycleRange181(month){
    const key = month || reportMonth181();
    return { month:key, start:`${key}-16`, end:`${nextMonthKey181(key)}-15` };
  }
  function dateList181(start, end){
    const out = [];
    let d = dateObj181(start);
    const stop = dateObj181(end).getTime();
    for (let i=0; i<45 && d.getTime() <= stop; i++) {
      out.push(dateKey181(d));
      d.setDate(d.getDate()+1);
    }
    return out;
  }
  function timeToMinutes181(t){
    const m = String(t || '').match(/^(\d{1,2}):(\d{2})/);
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  }
  function calcDateTimeHours181(startDate, startTime, endDate, endTime){
    const sDate = normalize181(startDate) || (typeof todayStr === 'function' ? todayStr() : dateKey181(new Date()));
    let eDate = normalize181(endDate) || sDate;
    const sMin = timeToMinutes181(startTime);
    const eMin = timeToMinutes181(endTime);
    if (sMin == null || eMin == null) return 0;
    const sTime = String(startTime || '').length === 5 ? `${startTime}:00` : startTime;
    const eTime = String(endTime || '').length === 5 ? `${endTime}:00` : endTime;
    let start = new Date(`${sDate}T${sTime}`);
    let end = new Date(`${eDate}T${eTime}`);
    if (end <= start) {
      eDate = addDays181(sDate, 1);
      end = new Date(`${eDate}T${eTime}`);
    }
    const h = (end - start) / 36e5;
    return Number.isFinite(h) && h > 0 ? Math.round(h * 10) / 10 : 0;
  }
  function explicitHoursFromText181(text){
    const raw = String(text || '');
    const token = raw.match(/HR_HOURS\s*=\s*(\d+(?:\.\d+)?)/i);
    if (token) return Number(token[1]);
    const th = raw.match(/(?:จำนวนเวลา\s*OT|ชั่วโมงที่ต้องการเบิก|ชั่วโมงเบิก|จำนวนชั่วโมง|manual\s*hours)\s*[:=]?\s*(\d+(?:\.\d+)?)/i);
    return th ? Number(th[1]) : null;
  }
  function explicitHoursFromRow181(row){
    const fromField = Number(row?.manual_hours ?? row?.requested_hours ?? row?.hours ?? NaN);
    if (Number.isFinite(fromField) && fromField > 0) return fromField;
    const parsed = explicitHoursFromText181(`${row?.note || ''} ${row?.reason || ''}`);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  const previousCalcOtHoursV181 = window.calcOtHours || (typeof calcOtHours === 'function' ? calcOtHours : null);
  window.calcOtHours = calcOtHours = function calcOtHoursV181(row){
    const explicit = explicitHoursFromRow181(row);
    if (explicit !== null) return Math.round(explicit * 10) / 10;
    return previousCalcOtHoursV181 ? previousCalcOtHoursV181(row) : 0;
  };

  function claimStatus181(row){
    const raw = row?.claim_status;
    if (raw == null || String(raw).trim() === '') return CLAIM_PENDING;
    const s = String(raw).trim().toLowerCase();
    if (s === 'claimed' || s === 'เบิกแล้ว') return CLAIM_CLAIMED;
    return CLAIM_PENDING;
  }
  function isApproved181(row){ return String(row?.status || '').trim() === 'อนุมัติ'; }
  function isPendingClaim181(row){ return isApproved181(row) && claimStatus181(row) === CLAIM_PENDING; }
  function isClaimed181(row){ return isApproved181(row) && claimStatus181(row) === CLAIM_CLAIMED; }
  function formatMaybeThaiDate181(dateKey){
    try { return formatThaiDate(dateKey); } catch (_) { return dateKey || '-'; }
  }
  function hrCycleHint181(){
    const r = hrCycleRange181(reportMonth181());
    return `รอบ Export HR: ${formatMaybeThaiDate181(r.start)} - ${formatMaybeThaiDate181(r.end)}`;
  }

  function activeStaffList181(){
    const list = (state.staff || []).filter(s => {
      const activeOk = Object.prototype.hasOwnProperty.call(s, 'active') ? (s.active === true || String(s.active).toLowerCase() === 'true') : (s.is_active !== false && String(s.is_active).toLowerCase() !== 'false');
      const scheduleOk = Object.prototype.hasOwnProperty.call(s, 'schedule') ? (s.schedule === true || String(s.schedule).toLowerCase() === 'true') : true;
      const role = String(s.role || s.position || '').toLowerCase();
      return activeOk && scheduleOk && !role.includes('physician') && !String(s.staff_type || '').includes('แพทย์');
    });
    try { return orderedStaff(list); }
    catch (_) { return list.sort((a,b) => String(a.nickname || a.full_name || '').localeCompare(String(b.nickname || b.full_name || ''), 'th')); }
  }
  function staffOptions181(selectedId){
    return activeStaffList181().map(s => `<option value="${esc181(s.id)}" ${String(s.id)===String(selectedId)?'selected':''}>${esc181(s.nickname || s.full_name || s.email || s.id)}</option>`).join('');
  }
  function dutyOptions181(selected=''){
    const codes = (typeof DUTY_COLUMNS !== 'undefined' && Array.isArray(DUTY_COLUMNS)) ? DUTY_COLUMNS : ['ชบด1','ชบด2','ชบด3','ช4A','ช4B','ช3A','ช3B','ช9-เคิก','ช9-MT'];
    return codes.map(code => `<option value="${esc181(code)}" ${String(code)===String(selected)?'selected':''}>${esc181((typeof DUTY_LABEL !== 'undefined' && DUTY_LABEL[code]) || code)}</option>`).join('');
  }

  const previousLoadAllDataV181 = window.loadAllData || (typeof loadAllData === 'function' ? loadAllData : null);
  if (previousLoadAllDataV181) {
    window.loadAllData = loadAllData = async function loadAllDataV181(){
      await previousLoadAllDataV181.apply(this, arguments);
      if (!state.profile || !sb) return;
      try {
        const res = await sb.from('ot_requests').select('*').order('work_date', { ascending:false });
        if (res.error) throw res.error;
        state.otRequests = res.data || [];
      } catch (err) {
        console.warn(`${VERSION_V181}: full OT load failed; keeping previous OT window`, err);
      }
    };
  }

  function pendingApprovedRows181(){ return (state.otRequests || []).filter(isPendingClaim181); }
  function claimedApprovedRows181(){ return (state.otRequests || []).filter(isClaimed181); }
  function pendingApprovedRowsInCycle181(month){
    const c = hrCycleRange181(month);
    return pendingApprovedRows181().filter(r => {
      const d = normalize181(r.work_date);
      return d && d >= c.start && d <= c.end;
    });
  }

  window.renderOtSummary = renderOtSummary = function renderOtSummaryV181(){
    const approved = pendingApprovedRows181();
    const map = {};
    approved.forEach(r => {
      const h = Number(calcOtHours(r));
      if (!Number.isFinite(h) || h <= 0) return;
      const id = r.staff_id || '-';
      map[id] = map[id] || { hours:0, count:0, minDate:'', maxDate:'' };
      map[id].hours = Math.round((map[id].hours + h) * 10) / 10;
      map[id].count += 1;
      const d = normalize181(r.work_date);
      if (d) {
        if (!map[id].minDate || d < map[id].minDate) map[id].minDate = d;
        if (!map[id].maxDate || d > map[id].maxDate) map[id].maxDate = d;
      }
    });
    const rows = Object.entries(map).sort((a,b) => staffNick(a[0]).localeCompare(staffNick(b[0]), 'th'));
    if (!rows.length) return empty('ยังไม่มี OT สถานะอนุมัติที่รอเบิก (Pending)');
    return `<div class="table-wrap v181-pending-summary"><table id="otSummaryTable"><thead><tr><th>ชื่อ</th><th>ชั่วโมง OT Pending</th><th>จำนวนรายการ</th><th>ช่วงวันที่ของรายการ</th><th>สถานะเบิก</th></tr></thead><tbody>${rows.map(([id,r]) => `<tr><td>${staffPill(id)}</td><td>${Number(r.hours || 0).toFixed(1)}</td><td>${r.count}</td><td>${esc181(r.minDate ? `${formatMaybeThaiDate181(r.minDate)} - ${formatMaybeThaiDate181(r.maxDate)}` : '-')}</td><td><span class="badge yellow">Pending</span></td></tr>`).join('')}</tbody></table></div>`;
  };

  const previousRenderOtPageV181 = window.renderOtPage || (typeof renderOtPage === 'function' ? renderOtPage : null);
  window.renderOtPage = renderOtPage = function renderOtPageV181(){
    if (!isAdmin()) return previousRenderOtPageV181 ? previousRenderOtPageV181.apply(this, arguments) : '';
    const today = (typeof todayStr === 'function' ? todayStr() : dateKey181(new Date()));
    const tomorrow = addDays181(today, 1);
    const rows = state.otRequests || [];
    const c = hrCycleRange181(reportMonth181());
    const pendingInCycleCount = pendingApprovedRowsInCycle181(reportMonth181()).length;
    return `<div class="grid grid-2 ot-page v181-ot-page">
      <div class="card ot-card v181-admin-card">
        <h3>ส่วนที่ 1 ยืนยันวันอยู่เวร</h3>
        <p class="muted">Admin บันทึกแทนเจ้าหน้าที่ โดยระบบคำนวณชั่วโมงจากเวลาเริ่ม-สิ้นสุดแบบ Real-time</p>
        <form id="attendanceAdminFormV180" class="form-grid compact-form attendance-form v181-admin-attendance-form">
          <label>เลือกชื่อเจ้าหน้าที่ <select name="staff_id" required>${staffOptions181(currentStaffId())}</select></label>
          <label>เลือกประเภทเวร <select name="duty_code" required>${dutyOptions181()}</select></label>
          <label>วันที่อยู่เวร <input name="duty_date" type="date" value="${esc181(today)}" required></label>
          <label>เวลาเริ่มทำงาน <input name="start_time" type="time" value="08:00" required></label>
          <label>วันที่สิ้นสุด <input name="end_date" type="date" value="${esc181(tomorrow)}" required></label>
          <label>เวลาสิ้นสุด <input name="end_time" type="time" value="08:00" required></label>
          <label>จำนวนเวลา OT (ชั่วโมง) <input name="manual_hours" class="v180-calculated-hours" type="number" min="0" max="48" step="0.5" value="24" readonly required></label>
          <label>หมายเหตุ Admin <input name="admin_note" placeholder="เช่น ลงย้อนหลังแทนน้อง"></label>
          <button class="primary-btn wide" type="submit">ยืนยันรับ OT / อยู่เวร</button>
        </form>
      </div>
      <div class="card ot-card v181-admin-card">
        <h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3>
        <p class="hint compact">โหมด Admin ใช้บันทึกยอดชั่วโมงที่ต้องการเบิกโดยตรง ระบบจะเก็บไว้เป็นรายการ OT รออนุมัติ</p>
        <form id="otForm" class="form-grid v181-admin-ot-extra-form" data-admin-simple="1">
          <label>เลือกชื่อเจ้าหน้าที่ <select name="staff_id" required>${staffOptions181(currentStaffId())}</select></label>
          <label>ชั่วโมงที่ต้องการเบิก <input name="requested_hours" type="number" min="0.5" max="240" step="0.5" placeholder="เช่น 8 / 16 / 176" required></label>
          <label class="wide">เหตุผล <textarea name="reason" rows="3" placeholder="เช่น เวรปั่นเลือด / งานเร่งด่วน / ปรับยอดเบิก OT" required></textarea></label>
          <button class="primary-btn wide" type="submit">ยืนยันขอ OT เพิ่ม</button>
        </form>
      </div>
      <div class="card wide-card" style="grid-column:1/-1;">
        <div class="section-title"><h3>ส่วนที่ 3 อนุมัติ OT</h3><button class="ghost-btn" data-export-ot-excel>Export Excel สรุปเดือนนี้</button></div>
        ${renderOtTable(rows)}
      </div>
      <div class="card" style="grid-column:1/-1;">
        <div class="section-title"><div><h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">แสดงเฉพาะรายการที่อนุมัติแล้วและยังไม่เบิก (Pending) โดยไม่จำกัดช่วงวันที่ • ${esc181(hrCycleHint181())} • ในรอบนี้มี ${pendingInCycleCount} รายการพร้อม Export</p></div><div class="actions"><button class="ghost-btn" data-page="claimHistory">ประวัติการเบิก</button><button class="primary-btn" data-export-ot-hr-excel-v181>Export Excel สำหรับเบิกเงิน</button></div></div>
        ${renderOtSummary()}
      </div>
    </div>`;
  };

  function createClaimBatchId181(){
    const d = new Date();
    return `${d.getFullYear()}${pad181(d.getMonth()+1)}${pad181(d.getDate())}-${pad181(d.getHours())}${pad181(d.getMinutes())}${pad181(d.getSeconds())}`;
  }
  function employeeCode181(staffId){
    const s = (state.staff || []).find(x => String(x.id) === String(staffId)) || {};
    const raw = String(s.employee_code || s.emp_code || s.code || '').replace(/\D/g, '');
    return raw ? raw.padStart(7, '0') : String(staffId || '').replace(/\D/g, '').padStart(7, '0').slice(-7);
  }
  function isLeaveType181(l){
    const type = String(l?.type || l?.leave_type || '').trim();
    if (!type || type === 'ไม่รับเวร') return false;
    return type.includes('ลา') || /leave|vacation|sick|personal/i.test(type);
  }
  function isActiveLeaveStatus181(l){
    const st = String(l?.status || '').toLowerCase();
    return (typeof isLeaveEffective === 'function') ? isLeaveEffective(l) : !/reject|cancelled|canceled|ไม่อนุมัติ/.test(st);
  }
  function staffHasLeaveOnDate181(staffId, date){
    const d = normalize181(date);
    return (state.leaves || []).some(l => {
      if (String(l.staff_id) !== String(staffId)) return false;
      if (!isLeaveType181(l) || !isActiveLeaveStatus181(l)) return false;
      const s = normalize181(l.start_date || l.leave_date || l.date);
      const e = normalize181(l.end_date || l.start_date || l.leave_date || l.date);
      return s && e && d >= s && d <= e;
    });
  }
  function initCountMap181(dates){
    const counts = {};
    dates.forEach(d => { counts[d] = {}; SLOT_META_V181.forEach(s => counts[d][s.key] = new Set()); });
    return counts;
  }
  function staffDaySlots181(assignments, staffId, date){
    return new Set(assignments.filter(a => String(a.staff_id) === String(staffId) && a.date === date).map(a => a.slotKey));
  }
  function canAssignSlot181(assignments, counts, staffId, date, slotKey){
    if (staffHasLeaveOnDate181(staffId, date)) return false;
    if (counts?.[date]?.[slotKey]?.has(staffId)) return false;
    const set = staffDaySlots181(assignments, staffId, date);
    if (set.has(slotKey)) return false;
    if (set.size >= 2) return false;
    if (set.size === 1) {
      const oldIdx = SLOT_META_V181.find(s => set.has(s.key))?.idx;
      const newIdx = SLOT_META_V181.find(s => s.key === slotKey)?.idx;
      if (oldIdx == null || newIdx == null || Math.abs(oldIdx - newIdx) !== 1) return false;
    }
    return true;
  }
  function pickStaffForSlot181(remaining, assignments, counts, date, slotKey){
    const candidates = Object.entries(remaining)
      .filter(([,h]) => h >= 8)
      .map(([staff_id,h]) => ({ staff_id, h }))
      .filter(x => canAssignSlot181(assignments, counts, x.staff_id, date, slotKey));
    candidates.sort((a,b) => (b.h - a.h) || (staffDaySlots181(assignments, a.staff_id, date).size - staffDaySlots181(assignments, b.staff_id, date).size) || staffNick(a.staff_id).localeCompare(staffNick(b.staff_id), 'th'));
    return candidates[0]?.staff_id || null;
  }
  function addSlotAssignment181(assignments, counts, remaining, staffId, date, slot){
    assignments.push({ staff_id: staffId, date, slotKey: slot.key, start: slot.start, end: slot.end, hours: 8 });
    counts[date][slot.key].add(staffId);
    remaining[staffId] = Math.round((remaining[staffId] - 8) * 10) / 10;
  }
  function compressAssignments181(assignments){
    const by = {};
    assignments.forEach(a => {
      const k = `${a.staff_id}|${a.date}`;
      by[k] = by[k] || [];
      by[k].push(a);
    });
    const rows = [];
    Object.values(by).forEach(list => {
      list.sort((a,b) => SLOT_META_V181.find(s => s.key === a.slotKey).idx - SLOT_META_V181.find(s => s.key === b.slotKey).idx);
      if (list.length === 2) {
        const keys = list.map(x => x.slotKey).join(',');
        if (keys === '00-08,08-16') rows.push({ staff_id:list[0].staff_id, date:list[0].date, start:'0:00', end:'16:00', hours:16 });
        else if (keys === '08-16,16-00') rows.push({ staff_id:list[0].staff_id, date:list[0].date, start:'8:00', end:'0:00', hours:16 });
        else list.forEach(x => rows.push(x));
      } else list.forEach(x => rows.push(x));
    });
    return rows.sort((a,b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start) || staffNick(a.staff_id).localeCompare(staffNick(b.staff_id), 'th'));
  }
  function allocateDummyShifts181(totals, month){
    const cycle = hrCycleRange181(month);
    const dates = dateList181(cycle.start, cycle.end);
    const counts = initCountMap181(dates);
    const remaining = { ...totals };
    const assignments = [];
    const totalStart = Object.values(remaining).reduce((s,h) => s + Number(h || 0), 0);
    const invalid = Object.entries(remaining).filter(([,h]) => Math.abs((Number(h || 0) % 8)) > 0.001).map(([id,h]) => `${staffNick(id)} ${h} ชม.`);
    if (invalid.length) return { ok:false, message:`ยอดชั่วโมงต้องหาร 8 ลงตัวก่อน Export: ${invalid.join(', ')}` };

    let guard = 0;
    while (Object.values(remaining).some(h => h >= 8) && guard++ < 5000) {
      let placed = false;
      for (const date of dates) {
        for (const slot of SLOT_META_V181) {
          while (counts[date][slot.key].size < 3) {
            const staffId = pickStaffForSlot181(remaining, assignments, counts, date, slot.key);
            if (!staffId) break;
            addSlotAssignment181(assignments, counts, remaining, staffId, date, slot);
            placed = true;
            if (!Object.values(remaining).some(h => h >= 8)) break;
          }
          if (!Object.values(remaining).some(h => h >= 8)) break;
        }
        if (!Object.values(remaining).some(h => h >= 8)) break;
      }
      if (!placed) break;
    }

    guard = 0;
    while (Object.values(remaining).some(h => h >= 8) && guard++ < 5000) {
      const slotOrder = [];
      dates.forEach(date => SLOT_META_V181.forEach(slot => slotOrder.push({ date, slot, count: counts[date][slot.key].size })));
      slotOrder.sort((a,b) => (a.count - b.count) || a.date.localeCompare(b.date) || a.slot.idx - b.slot.idx);
      let placed = false;
      for (const item of slotOrder) {
        if (counts[item.date][item.slot.key].size >= 5) continue;
        const staffId = pickStaffForSlot181(remaining, assignments, counts, item.date, item.slot.key);
        if (!staffId) continue;
        addSlotAssignment181(assignments, counts, remaining, staffId, item.date, item.slot);
        placed = true;
        break;
      }
      if (!placed) {
        const left = Object.entries(remaining).filter(([,h]) => h >= 8).map(([id,h]) => `${staffNick(id)} เหลือ ${h} ชม.`).join(', ');
        return { ok:false, message:`จัดเวรดัมมี่ไม่ครบ เพราะติดเงื่อนไขวันลา/ไม่เกิน 16 ชม./คน/วัน หรือจำนวนคนต่อรอบเวรเต็มแล้ว: ${left}` };
      }
    }
    const leftHours = Object.values(remaining).reduce((s,h) => s + Number(h || 0), 0);
    if (Math.round(leftHours * 10) / 10 !== 0) return { ok:false, message:'จัดชั่วโมง OT ได้ไม่ครบพอดี กรุณาตรวจยอดชั่วโมงรวมอีกครั้ง' };
    const rows = compressAssignments181(assignments);
    const rowHours = rows.reduce((s,r) => s + Number(r.hours || 0), 0);
    if (Math.round(rowHours * 10) / 10 !== Math.round(totalStart * 10) / 10) return { ok:false, message:'ยอดชั่วโมงหลังจัด Dummy Shift ไม่ตรงกับยอดตั้งต้น' };
    return { ok:true, rows, cycle, counts };
  }
  function buildHrDummyExportRows181(month){
    const sourceRows = pendingApprovedRowsInCycle181(month);
    const totals = {};
    sourceRows.forEach(r => {
      const h = Number(calcOtHours(r));
      if (!Number.isFinite(h) || h <= 0) return;
      totals[r.staff_id] = Math.round(((totals[r.staff_id] || 0) + h) * 10) / 10;
    });
    if (!Object.keys(totals).length) return { ok:false, message:'ยังไม่มี OT Pending ที่อนุมัติแล้วในรอบเบิกนี้' };
    const allocated = allocateDummyShifts181(totals, month);
    if (!allocated.ok) return allocated;
    const data = allocated.rows.map(r => ({
      no: employeeCode181(r.staff_id),
      'วันที่': Number(String(r.date).slice(-2)),
      'เวลาเข้า': r.start,
      'เวลาออก': r.end
    }));
    return { ok:true, data, allocated, totals, sourceRows };
  }
  async function markOtClaimed181(ids, batchId){
    const payload = { claim_status: CLAIM_CLAIMED, claim_batch_id: batchId, claimed_at: new Date().toISOString(), claimed_by: currentStaffId() };
    const res = await sb.from('ot_requests').update(payload).in('id', ids);
    if (res.error) throw new Error(claimSqlErrorMessage181(res.error));
    return res;
  }
  function claimSqlErrorMessage181(err){
    const msg = String(err?.message || err || '');
    if (/claim_status|claim_batch_id|claimed_at|claimed_by|column|schema cache/i.test(msg)) {
      return 'ฐานข้อมูลยังไม่มีคอลัมน์ Claim History กรุณารันไฟล์ supabase_v181_ot_claim_history.sql ใน Supabase SQL Editor ก่อนใช้งาน Export/Revert';
    }
    return msg || 'อัปเดตสถานะการเบิกไม่สำเร็จ';
  }
  async function exportHrDummyExcel181(){
    if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น', { tone:'error' });
    if (typeof XLSX === 'undefined') return showToast('ไม่พบไลบรารี XLSX สำหรับ Export Excel', { tone:'error' });
    const month = reportMonth181();
    const result = buildHrDummyExportRows181(month);
    if (!result.ok) return showToast(result.message, { tone:'error' });
    const ids = [...new Set((result.sourceRows || []).map(r => r.id).filter(Boolean))];
    if (!ids.length) return showToast('ไม่พบ ID รายการ OT สำหรับเปลี่ยนสถานะ Claim', { tone:'error' });
    const batchId = createClaimBatchId181();
    setBusy(true, 'กำลัง Export และบันทึกสถานะ Claim');
    try {
      await markOtClaimed181(ids, batchId);
      const ws = XLSX.utils.json_to_sheet(result.data, { header:['no','วันที่','เวลาเข้า','เวลาออก'] });
      for (let r=2; r <= result.data.length + 1; r++) {
        const cell = ws[`A${r}`];
        if (cell) { cell.t = 's'; cell.z = '@'; }
      }
      ws['!cols'] = [{ wch:12 }, { wch:8 }, { wch:12 }, { wch:12 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'HR_OT');
      const c = result.allocated.cycle;
      XLSX.writeFile(wb, `HR_OT_${batchId}_${c.start}_to_${c.end}.xlsx`);
      await loadAllData();
      renderPage();
      showToast(`Export Excel แล้ว และบันทึก Batch ${batchId} เป็น Claimed (${ids.length} รายการ OT / ${result.data.length} แถว Excel)`);
    } catch (err) {
      console.error(`${VERSION_V181} export failed`, err);
      showToast(err.message || 'Export Excel ไม่สำเร็จ', { tone:'error' });
    } finally { setBusy(false); }
  }

  function claimedBatches181(){
    const groups = {};
    claimedApprovedRows181().forEach(r => {
      const batch = r.claim_batch_id || 'ไม่พบ Batch ID';
      groups[batch] = groups[batch] || { rows:[], hours:0, minDate:'', maxDate:'', claimedAt:'' };
      groups[batch].rows.push(r);
      const h = Number(calcOtHours(r));
      if (Number.isFinite(h)) groups[batch].hours = Math.round((groups[batch].hours + h) * 10) / 10;
      const d = normalize181(r.work_date);
      if (d) {
        if (!groups[batch].minDate || d < groups[batch].minDate) groups[batch].minDate = d;
        if (!groups[batch].maxDate || d > groups[batch].maxDate) groups[batch].maxDate = d;
      }
      if (r.claimed_at && (!groups[batch].claimedAt || String(r.claimed_at) > String(groups[batch].claimedAt))) groups[batch].claimedAt = r.claimed_at;
    });
    return Object.entries(groups).sort((a,b) => String(b[1].claimedAt || b[0]).localeCompare(String(a[1].claimedAt || a[0])));
  }
  function renderClaimHistoryPage181(){
    if (!isAdmin()) return empty('เฉพาะ Admin เท่านั้น');
    const batches = claimedBatches181();
    const allCount = batches.reduce((sum, [,g]) => sum + g.rows.length, 0);
    const allHours = batches.reduce((sum, [,g]) => sum + g.hours, 0);
    if (!batches.length) {
      return `<div class="card"><div class="section-title"><div><h3>ประวัติการเบิก OT</h3><p class="hint">รายการที่ Export แล้วจะมาอยู่หน้านี้ และสามารถ Revert กลับเป็น Pending ได้</p></div><button class="ghost-btn" data-page="ot">กลับไปส่วนที่ 4</button></div>${empty('ยังไม่มีรายการ Claimed')}</div>`;
    }
    return `<div class="grid grid-1 v181-claim-history">
      <div class="card"><div class="section-title"><div><h3>ประวัติการเบิก OT</h3><p class="hint">รวม ${allCount} รายการ • ${allHours.toFixed(1)} ชั่วโมง • กด Revert เพื่อส่งกลับไป Pending ในส่วนที่ 4</p></div><button class="ghost-btn" data-page="ot">กลับไปส่วนที่ 4</button></div></div>
      ${batches.map(([batch,g]) => {
        const rows = [...g.rows].sort((a,b) => String(b.work_date || '').localeCompare(String(a.work_date || '')) || staffNick(a.staff_id).localeCompare(staffNick(b.staff_id), 'th'));
        return `<div class="card v181-claim-batch">
          <div class="section-title"><div><h3>Batch ${esc181(batch)}</h3><p class="hint">${rows.length} รายการ • ${Number(g.hours || 0).toFixed(1)} ชั่วโมง • วันที่ OT ${esc181(g.minDate ? `${formatMaybeThaiDate181(g.minDate)} - ${formatMaybeThaiDate181(g.maxDate)}` : '-')} • Export เมื่อ ${esc181(g.claimedAt ? new Date(g.claimedAt).toLocaleString('th-TH') : '-')}</p></div><button class="danger-btn" data-revert-claim-batch="${esc181(batch)}">Revert ทั้ง Batch</button></div>
          <div class="table-wrap"><table><thead><tr><th>วันที่ OT</th><th>เจ้าหน้าที่</th><th>ชั่วโมง</th><th>เหตุผล</th><th>สถานะเบิก</th><th>จัดการ</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc181(formatMaybeThaiDate181(normalize181(r.work_date)))}</td><td>${staffPill(r.staff_id)}</td><td>${Number(calcOtHours(r) || 0).toFixed(1)}</td><td>${esc181(r.reason || '-')}</td><td><span class="badge green">Claimed</span></td><td><button class="tiny-btn danger" data-revert-claim-row="${esc181(r.id)}">Revert</button></td></tr>`).join('')}</tbody></table></div>
        </div>`;
      }).join('')}
    </div>`;
  }

  async function revertClaimRows181(ids){
    if (!ids.length) return showToast('ไม่พบรายการที่ต้อง Revert', { tone:'error' });
    const ok = typeof confirmDialog === 'function'
      ? await confirmDialog(`ต้องการ Revert ${ids.length} รายการกลับเป็น Pending ใช่หรือไม่?`, 'ยืนยัน Revert')
      : window.confirm(`ต้องการ Revert ${ids.length} รายการกลับเป็น Pending ใช่หรือไม่?`);
    if (!ok) return;
    setBusy(true, 'กำลัง Revert Claim');
    try {
      const res = await sb.from('ot_requests').update({ claim_status: CLAIM_PENDING, claim_batch_id: null, claimed_at: null, claimed_by: null }).in('id', ids);
      if (res.error) throw new Error(claimSqlErrorMessage181(res.error));
      await loadAllData();
      renderPage();
      showToast(`Revert กลับเป็น Pending แล้ว ${ids.length} รายการ`);
    } catch (err) {
      showToast(err.message || 'Revert ไม่สำเร็จ', { tone:'error' });
    } finally { setBusy(false); }
  }
  async function revertClaimBatch181(batchId){
    const ids = claimedApprovedRows181().filter(r => String(r.claim_batch_id || 'ไม่พบ Batch ID') === String(batchId)).map(r => r.id).filter(Boolean);
    await revertClaimRows181(ids);
  }

  if (Array.isArray(NAV_ITEMS) && !NAV_ITEMS.some(x => x.id === 'claimHistory')) {
    const otIdx = NAV_ITEMS.findIndex(x => x.id === 'ot');
    NAV_ITEMS.splice(otIdx >= 0 ? otIdx + 1 : NAV_ITEMS.length, 0, { id:'claimHistory', icon:'🧾', title:'ประวัติการเบิก OT', subtitle:'รายการ Claimed และ Revert กลับ Pending', group:'admin' });
  }

  const previousRenderPageV181 = window.renderPage || (typeof renderPage === 'function' ? renderPage : null);
  window.renderPage = renderPage = function renderPageV181(){
    if (state.page !== 'claimHistory') return previousRenderPageV181 ? previousRenderPageV181.apply(this, arguments) : undefined;
    const item = NAV_ITEMS.find(x => x.id === state.page) || { title:'ประวัติการเบิก OT', subtitle:'รายการ Claimed และ Revert กลับ Pending' };
    const title = $('pageTitle'); if (title) title.textContent = item.title;
    const subtitle = $('pageSubtitle'); if (subtitle) subtitle.textContent = item.subtitle;
    renderNav();
    const content = $('pageContent'); if (content) content.innerHTML = renderClaimHistoryPage181();
  };

  document.addEventListener('click', async function(e){
    const exportBtn = e.target?.closest?.('[data-export-ot-hr-excel-v181]');
    if (exportBtn) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      await exportHrDummyExcel181();
      return;
    }
    const rowBtn = e.target?.closest?.('[data-revert-claim-row]');
    if (rowBtn) {
      e.preventDefault();
      e.stopPropagation();
      await revertClaimRows181([rowBtn.getAttribute('data-revert-claim-row')]);
      return;
    }
    const batchBtn = e.target?.closest?.('[data-revert-claim-batch]');
    if (batchBtn) {
      e.preventDefault();
      e.stopPropagation();
      await revertClaimBatch181(batchBtn.getAttribute('data-revert-claim-batch'));
    }
  }, true);

  document.addEventListener('input', function(e){
    const form = e.target?.closest?.('#attendanceAdminFormV180');
    if (!form || !['duty_date','start_time','end_date','end_time'].includes(e.target.name)) return;
    const dutyDate = form.querySelector('[name="duty_date"]')?.value || (typeof todayStr === 'function' ? todayStr() : dateKey181(new Date()));
    const startTime = form.querySelector('[name="start_time"]')?.value || '08:00';
    const endDateInput = form.querySelector('[name="end_date"]');
    const endTime = form.querySelector('[name="end_time"]')?.value || '08:00';
    const h = calcDateTimeHours181(dutyDate, startTime, endDateInput?.value || dutyDate, endTime);
    const sMin = timeToMinutes181(startTime);
    const eMin = timeToMinutes181(endTime);
    if (endDateInput && normalize181(endDateInput.value) === normalize181(dutyDate) && sMin != null && eMin != null && eMin <= sMin) endDateInput.value = addDays181(dutyDate, 1);
    const inp = form.querySelector('[name="manual_hours"]');
    if (inp) inp.value = h ? String(h) : '';
  }, true);

  window.v181OtClaim = { hrCycleRange181, buildHrDummyExportRows181, allocateDummyShifts181, exportHrDummyExcel181, renderClaimHistoryPage181 };
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V181} loaded`);
})();

/* =========================
   V182 Dynamic Daily Position Management
   - Admin CRUD for position catalog
   - Eligibility / daily / monthly position pages render from database first
   - Fallback to legacy hard-coded templates if SQL table has not been created yet
   ========================= */
(function(){
  'use strict';
  const VERSION_V182 = 'V182_DYNAMIC_POSITION_MANAGEMENT';
  const POSITION_ZONES_V182 = ['Blood Bank', 'Manual', 'Donor Room', 'ออกหน่วย'];

  function esc182(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function truthy182(v){ return v === true || ['true','1','yes','y','active','เปิด','ใช้งาน'].includes(String(v ?? '').trim().toLowerCase()); }
  function normBool182(v, fallback=true){ if (v == null || v === '') return fallback; return truthy182(v); }
  function normNum182(v, fallback=999){ const n = Number(v); return Number.isFinite(n) ? n : fallback; }
  function safeToast182(msg, opts){ try { showToast(msg, opts); } catch (_) { console.warn(msg); } }
  function clearStaleRecoveryGuard182(context='position-management') {
    try {
      const rawUrl = `${window.location.search || ''}${window.location.hash || ''}`;
      const appVisible = !$('appView')?.classList?.contains('hidden');
      const hasRealAuthLink = /type=(password_recovery|invite|signup)|access_token=|refresh_token=|token_hash=|(^|[?#&])code=/i.test(rawUrl);
      const hasRecoveryMarker = /type=recovery|mode=(recovery|set-password|update-password)/i.test(rawUrl);

      const clearAllRecoveryFlags = () => {
        try { if (typeof clearPasswordSetupForced === 'function') clearPasswordSetupForced(); } catch (_) {}
        try { RECOVERY_INTENT = false; } catch (_) {}
        try { AUTH_LINK_PROCESSING = false; } catch (_) {}
        try { window.RECOVERY_INTENT = false; } catch (_) {}
        try { window.AUTH_LINK_PROCESSING = false; } catch (_) {}
        try { window.CNMI_AUTH_LINK_INTENT = false; } catch (_) {}
        try { window.CNMI_REQUIRE_PASSWORD_UPDATE = false; } catch (_) {}
        ['cnmi.forcePasswordSetup.v134','cnmi.forcePasswordSetup.v135','cnmi.forcePasswordSetup.v136','cnmi.forcePasswordSetup.v138'].forEach(k => {
          try { sessionStorage.removeItem(k); } catch (_) {}
          try { localStorage.removeItem(k); } catch (_) {}
        });
        try { document.documentElement.classList.remove('v136-auth-link'); } catch (_) {}
      };

      // V196: clear every historical forced-recovery flag, not only the V134 flag.
      // Older v136/v138 patch files also set CNMI_* globals and sessionStorage keys.
      if (appVisible && (!hasRealAuthLink || hasRecoveryMarker)) {
        clearAllRecoveryFlags();
        if (hasRecoveryMarker && !hasRealAuthLink) {
          try {
            if (window.history?.replaceState) window.history.replaceState({}, document.title, (typeof appBaseUrl === 'function' ? appBaseUrl() : window.location.pathname));
          } catch (_) {}
        }
      }
    } catch (err) { console.warn(`${VERSION_V182}: clear stale recovery guard skipped`, context, err); }
  }

  async function ensureAdminSessionForPosition182(){
    clearStaleRecoveryGuard182('before-position-save');
    if (!sb?.auth?.getSession) return true;
    const { data, error } = await sb.auth.getSession();
    if (error) { safeToast182('ตรวจสอบ Session ไม่สำเร็จ: ' + friendly182(error), { tone:'error' }); return false; }
    if (!data?.session?.user) { safeToast182('Session หมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง', { tone:'error' }); return false; }
    state.session = data.session;
    if (!state.profile) {
      try { await loadProfile(); }
      catch (err) { safeToast182('โหลดสิทธิ์ผู้ใช้ไม่สำเร็จ: ' + friendly182(err), { tone:'error' }); return false; }
    }
    clearStaleRecoveryGuard182('after-session-check');
    if (!isAdmin()) { safeToast182('เฉพาะ Admin เท่านั้น', { tone:'error' }); return false; }
    return true;
  }

  function friendly182(error){ try { return friendlyDbError(error); } catch (_) { return error?.message || String(error || 'เกิดข้อผิดพลาด'); } }
  function isOutingRow182(row){ return row?.is_outing === true || String(row?.zone || '').trim() === 'ออกหน่วย' || String(row?.eligibility_code || '').startsWith('OUTING:'); }
  function defaultEligibilityCode182(row){ return isOutingRow182(row) ? `OUTING:${String(row?.code || '').trim()}` : (String(row?.code || '').trim() || null); }

  function normalizePositionMaster182(row, idx=0, source='db'){
    const code = String(row?.code || row?.position_code || '').trim();
    const zone = String(row?.zone || row?.category || (isOutingRow182(row) ? 'ออกหน่วย' : '') || 'Blood Bank').trim();
    const isOuting = row?.is_outing != null ? normBool182(row.is_outing, false) : zone === 'ออกหน่วย' || String(row?.eligibility_code || '').startsWith('OUTING:');
    const active = row?.is_active != null ? normBool182(row.is_active, true) : !row?.deleted_at;
    return {
      ...row,
      id: row?.id || `${source}:${isOuting ? 'outing' : 'normal'}:${code}`,
      code,
      eligibility_code: String(row?.eligibility_code || '').trim() || (isOuting ? `OUTING:${code}` : code),
      zone: zone || (isOuting ? 'ออกหน่วย' : 'Blood Bank'),
      break_time: String(row?.break_time || '').trim() || '-',
      main_rule: String(row?.main_rule || '').trim() || '',
      job_desc: String(row?.job_desc || '').trim() || '',
      is_outing: isOuting,
      is_active: active,
      sort_order: normNum182(row?.sort_order, idx + 1),
      _source: source
    };
  }

  function seedPositionCatalog182(){
    const normal = (typeof DEFAULT_POSITIONS !== 'undefined' ? DEFAULT_POSITIONS : []).map((p, i) => normalizePositionMaster182({ ...p, is_outing:false, is_active:true, sort_order:i + 1 }, i, 'seed'));
    const offset = normal.length;
    const outing = (typeof OUTING_POSITIONS !== 'undefined' ? OUTING_POSITIONS : []).map((p, i) => normalizePositionMaster182({ ...p, is_outing:true, is_active:true, sort_order:offset + i + 1 }, offset + i, 'seed'));
    return [...normal, ...outing];
  }

  function sortPositionCatalog182(list){
    const zoneRank = z => {
      const i = POSITION_ZONES_V182.indexOf(String(z || ''));
      return i >= 0 ? i : 99;
    };
    return [...(list || [])].sort((a,b) => zoneRank(a.zone) - zoneRank(b.zone) || (a.sort_order - b.sort_order) || String(a.code).localeCompare(String(b.code), 'th'));
  }

  function rawPositionCatalog182(){
    if (state.positionMastersLoaded && Array.isArray(state.positionMasters)) {
      return sortPositionCatalog182(state.positionMasters.map((p,i) => normalizePositionMaster182(p, i, 'db')));
    }
    return sortPositionCatalog182(seedPositionCatalog182());
  }

  function positionCatalog182(options={}){
    const includeInactive = !!options.includeInactive;
    const rows = rawPositionCatalog182();
    return includeInactive ? rows : rows.filter(p => p.is_active !== false && !p.deleted_at && p.code);
  }
  function nextSortOrderForZone182(zone, isOuting=false){
    const targetZone = isOuting || String(zone || '').trim() === 'ออกหน่วย' ? 'ออกหน่วย' : (String(zone || '').trim() || 'Blood Bank');
    const sameZone = positionCatalog182({ includeInactive:true }).filter(p => {
      const pZone = isOutingRow182(p) ? 'ออกหน่วย' : (String(p.zone || '').trim() || 'Blood Bank');
      return pZone === targetZone;
    });
    const maxOrder = sameZone.reduce((max, p) => Math.max(max, normNum182(p.sort_order, 0)), 0);
    return maxOrder + 1;
  }
  function normalPositions182(){ return positionCatalog182().filter(p => !p.is_outing && p.zone !== 'ออกหน่วย'); }
  function outingPositions182(){ return positionCatalog182().filter(p => p.is_outing || p.zone === 'ออกหน่วย'); }
  function allActivePositions182(){ return positionCatalog182(); }
  function templatesForDate182(date){
    const key = typeof normalizeDateKey === 'function' ? normalizeDateKey(date) : String(date || '');
    try { if (isNoPositionDay(key)) return []; } catch (_) {}
    return (typeof hasOuting === 'function' && hasOuting(key)) ? outingPositions182() : normalPositions182();
  }
  function monthOptionsForDate182(date, currentCode=''){
    const key = typeof normalizeDateKey === 'function' ? normalizeDateKey(date) : String(date || '');
    let allowed = [];
    try {
      if (isWeekend(key) || isHolidayDate(key)) allowed = [];
      else if (hasOuting(key)) allowed = [...normalPositions182().filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual'), ...outingPositions182()];
      else allowed = normalPositions182();
    } catch (_) { allowed = normalPositions182(); }
    const seen = new Set();
    const out = [];
    allowed.forEach(p => { if (p?.code && !seen.has(`${p.code}|${p.is_outing}`)) { seen.add(`${p.code}|${p.is_outing}`); out.push(p); } });
    const current = String(currentCode || '').trim();
    if (current && !out.some(p => p.code === current)) {
      const row = templateByCode182(current, key, true);
      if (row?.code) out.push(row);
    }
    return out;
  }
  function templateByCode182(code, date, includeInactive=false){
    const base = typeof positionBaseCode === 'function' ? positionBaseCode(code) : String(code || '').trim();
    if (!base) return null;
    const list = (includeInactive ? positionCatalog182({ includeInactive:true }) : allActivePositions182());
    const key = date || (typeof todayStr === 'function' ? todayStr() : '');
    const outingFirst = (() => { try { return hasOuting(key); } catch (_) { return false; } })();
    const preferred = outingFirst ? [...list.filter(isOutingRow182), ...list.filter(p => !isOutingRow182(p))] : [...list.filter(p => !isOutingRow182(p)), ...list.filter(isOutingRow182)];
    return preferred.find(p => p.code === base || p.eligibility_code === base) || null;
  }

  window.cnmiPositionCatalogV182 = { positionCatalog182, normalPositions182, outingPositions182, monthOptionsForDate182 };

  if (Array.isArray(NAV_ITEMS) && !NAV_ITEMS.some(x => x.id === 'positionManagement')) {
    const idx = NAV_ITEMS.findIndex(x => x.id === 'eligibility');
    NAV_ITEMS.splice(idx >= 0 ? idx : NAV_ITEMS.length, 0, {
      id:'positionManagement', icon:'🧭', title:'จัดการตำแหน่ง', subtitle:'เพิ่ม/แก้ไข/ปิดใช้งานตำแหน่งรายวัน', group:'admin'
    });
  }

  async function refreshPositionMasters182(options={}){
    if (!sb || !state.profile) return [];
    try {
      const res = await sb.from('daily_position_masters').select('*').order('sort_order', { ascending:true }).order('zone', { ascending:true }).order('code', { ascending:true });
      if (res.error) throw res.error;
      state.positionMasters = res.data || [];
      state.positionMastersLoaded = true;
      state.positionMasterLoadError = '';
      return state.positionMasters;
    } catch (err) {
      state.positionMastersLoaded = false;
      state.positionMasterLoadError = err?.message || String(err || 'โหลดตำแหน่งไม่สำเร็จ');
      if (!options.silent) console.warn(`${VERSION_V182}: daily_position_masters load failed`, err);
      return [];
    }
  }

  const previousLoadAllDataV182 = window.loadAllData || (typeof loadAllData === 'function' ? loadAllData : null);
  if (previousLoadAllDataV182) {
    window.loadAllData = loadAllData = async function loadAllDataV182(){
      await previousLoadAllDataV182.apply(this, arguments);
      await refreshPositionMasters182({ silent:true });
    };
  }

  window.positionTemplateForDate = positionTemplateForDate = function positionTemplateForDateV182(date){ return templatesForDate182(date); };
  window.positionTemplateByCode = positionTemplateByCode = function positionTemplateByCodeV182(code, date){ return templateByCode182(code, date, false); };
  window.positionZoneForCode = positionZoneForCode = function positionZoneForCodeV182(code, fallback=''){
    return templateByCode182(code, (typeof todayStr === 'function' ? todayStr() : ''), false)?.zone || fallback || 'รอตรวจสอบ';
  };
  window.positionSortIndex = positionSortIndex = function positionSortIndexV182(code, date){
    const base = typeof positionBaseCode === 'function' ? positionBaseCode(code) : String(code || '').trim();
    const list = [...templatesForDate182(date), { code:'รอตรวจสอบ', sort_order:9999 }];
    const i = list.findIndex(p => p.code === base || p.eligibility_code === base);
    return i >= 0 ? i : 9999;
  };
  window.monthPositionRoleOptionsForDate = monthPositionRoleOptionsForDate = function monthPositionRoleOptionsForDateV182(date, currentCode=''){
    return monthOptionsForDate182(date, currentCode);
  };
  window.makeMonthPositionRow = makeMonthPositionRow = function makeMonthPositionRowV182(date, staffId, code){
    const base = templateByCode182(code, date, true) || {};
    return { work_date: date, position_code: code, zone: base.zone || 'รอตรวจสอบ', break_time: base.break_time || '-', main_rule: base.main_rule || '', job_desc: base.job_desc || '', staff_id: staffId, updated_by: currentStaffId() };
  };

  function renderPositionManagementPage182(){
    if (!isAdmin()) return noPermission();
    const rows = positionCatalog182({ includeInactive:true });
    const editId = String(state.editingPositionMasterId || '');
    const editing = rows.find(r => String(r.id) === editId) || null;
    const isDbReady = !!state.positionMastersLoaded;
    const grouped = rows.reduce((acc, p) => { (acc[p.zone || 'อื่นๆ'] = acc[p.zone || 'อื่นๆ'] || []).push(p); return acc; }, {});
    const formOpen = !!editing || !!state.showPositionMasterForm;
    const selectedZone = editing?.zone || 'Blood Bank';
    const optionZones = POSITION_ZONES_V182.map(z => `<option value="${esc182(z)}" ${selectedZone===z?'selected':''}>${esc182(z)}</option>`).join('');
    const formTitle = editing ? `แก้ไขตำแหน่ง: ${esc182(editing.code)}` : 'เพิ่มตำแหน่งใหม่';
    const dbWarning = !isDbReady ? `<div class="notice error-notice compact"><b>ยังไม่ได้เชื่อมตาราง daily_position_masters</b><br>ตอนนี้ระบบแสดงตำแหน่งเดิมแบบ fallback ชั่วคราว ถ้าต้องการเพิ่ม/แก้ไข/ลบ ให้รันไฟล์ <code>supabase_v182_position_management.sql</code> ใน Supabase SQL Editor ก่อน</div>` : '';
    const visibleNextOrder = editing ? normNum182(editing.sort_order, 1) : nextSortOrderForZone182(selectedZone, selectedZone === 'ออกหน่วย');
    const listHtml = Object.entries(grouped).map(([zone, list]) => `<div class="position-master-zone"><div class="section-title"><h3>${esc182(zone)}</h3><span class="badge blue">${list.length} ตำแหน่ง</span></div><div class="table-wrap compact-table"><table><thead><tr><th>ลำดับ</th><th>Code</th><th>ประเภท</th><th>เวลาพัก</th><th>ผู้ปฏิบัติหลัก</th><th>รายละเอียด</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>${list.map((p, idx) => `<tr class="${p.is_active === false || p.deleted_at ? 'inactive-row' : ''}"><td title="sort_order: ${esc182(p.sort_order)}">${idx + 1}</td><td><b>${esc182(p.code)}</b>${p.eligibility_code && p.eligibility_code !== p.code ? `<br><small>${esc182(p.eligibility_code)}</small>` : ''}</td><td>${p.is_outing ? badge('ออกหน่วย', 'red') : badge('ปกติ', 'blue')}</td><td>${esc182(p.break_time || '-')}</td><td>${esc182(p.main_rule || '-')}</td><td>${esc182(p.job_desc || '-')}</td><td>${p.is_active === false || p.deleted_at ? badge('ปิดใช้งาน', 'orange') : badge('ใช้งาน', 'green')}</td><td><div class="actions"><button class="tiny-btn" data-edit-position-master="${esc182(p.id)}">แก้ไข</button>${p.is_active === false || p.deleted_at ? `<button class="tiny-btn" data-restore-position-master="${esc182(p.id)}">เปิดใช้</button>` : `<button class="tiny-btn danger-soft-btn" data-delete-position-master="${esc182(p.id)}">ลบ</button>`}</div></td></tr>`).join('')}</tbody></table></div></div>`).join('');
    return `<div class="position-management-page">
      <div class="card wide-card position-management-header-card">
        <div class="section-title"><div><h2>จัดการตำแหน่งรายวัน</h2><p class="hint">ตำแหน่งที่เปิดใช้งานจะถูกส่งต่อไปหน้า “สิทธิ์ตำแหน่งรายวัน”, “ตารางตำแหน่งกลางวัน รายวัน” และ “จัดตำแหน่งรายเดือน” อัตโนมัติ</p></div><div class="position-management-actions"><button class="primary-btn" data-add-position-master>เพิ่มตำแหน่งใหม่</button><button class="ghost-btn" data-refresh-position-masters>รีเฟรชจากฐานข้อมูล</button></div></div>
        ${dbWarning}
      </div>

      <details class="card position-collapse-card position-master-form-card" ${formOpen ? 'open' : ''}>
        <summary><span><b>${formTitle}</b><small>${editing ? 'แก้ข้อมูลตำแหน่งเดิม โดยคงลำดับเดิมไว้' : 'ฟอร์มจะเปิดเมื่อกดเพิ่มตำแหน่งใหม่'}</small></span>${editing ? '<button class="ghost-btn" data-cancel-position-master-edit type="button">ยกเลิกแก้ไข</button>' : ''}</summary>
        <form id="positionMasterForm" class="form-grid compact-form" action="javascript:void(0)" autocomplete="off">
          <input type="hidden" name="id" value="${esc182(editing?.id || '')}">
          <label>รหัสตำแหน่ง / Code <input name="code" value="${esc182(editing?.code || '')}" placeholder="เช่น BB-Report" required></label>
          <label>หมวดหมู่ <select name="zone">${optionZones}</select></label>
          <label>ประเภท <select name="is_outing"><option value="false" ${editing?.is_outing ? '' : 'selected'}>ตำแหน่งปกติ</option><option value="true" ${editing?.is_outing ? 'selected' : ''}>ตำแหน่งออกหน่วย</option></select></label>
          <label>เวลาพัก <input name="break_time" value="${esc182(editing?.break_time || '')}" placeholder="เช่น 11:00 / ออกหน่วย"></label>
          <label>Eligibility Code <input name="eligibility_code" value="${esc182(editing?.eligibility_code || '')}" placeholder="เว้นว่างได้ / ออกหน่วยจะใช้ OUTING:Code"></label>
          <label>สถานะ <select name="is_active"><option value="true" ${editing?.is_active === false ? '' : 'selected'}>ใช้งาน</option><option value="false" ${editing?.is_active === false ? 'selected' : ''}>ปิดใช้งาน</option></select></label>
          <label class="wide">ผู้ปฏิบัติหลัก <input name="main_rule" value="${esc182(editing?.main_rule || '')}" placeholder="เช่น MT เท่านั้น / แตง / แก๊ส / เฟื่อง"></label>
          <label class="wide">รายละเอียดหน้าที่ <textarea name="job_desc" rows="4" placeholder="อธิบายงานของตำแหน่งนี้">${esc182(editing?.job_desc || '')}</textarea></label>
          <details class="wide position-advanced-options">
            <summary>ตัวเลือกขั้นสูง: ลำดับจริงที่ใช้จัดเรียง</summary>
            <label>ลำดับจริงในฐานข้อมูล <input name="sort_order" type="number" value="${esc182(visibleNextOrder)}" min="1" step="1" ${editing ? '' : 'readonly'}></label>
            <p class="hint">การเพิ่มตำแหน่งใหม่ ระบบจะคำนวณลำดับในหมวดเดียวกันให้อัตโนมัติ ส่วนหน้าแสดงรายการจะแสดงเป็น 1, 2, 3 เพื่ออ่านง่าย</p>
          </details>
          <button class="primary-btn wide" type="submit" ${!isDbReady ? 'disabled' : ''}>${editing ? 'บันทึกการแก้ไข' : 'เพิ่มตำแหน่ง'}</button>
        </form>
        <p class="hint">แนะนำ: การ “ลบ” จะเป็นการปิดใช้งาน เพื่อไม่ทำลายประวัติตำแหน่งรายเดือน/รายวันที่เคยบันทึกไว้</p>
      </details>

      <details class="card position-collapse-card position-master-note-card">
        <summary><span><b>โครงสร้างข้อมูลที่ใช้</b><small>ข้อมูลเสริมสำหรับตรวจสอบฐานข้อมูล</small></span></summary>
        <div class="profile-info-list compact-info"><div><span>ตารางหลัก</span><b>daily_position_masters</b></div><div><span>ตัวเชื่อมสิทธิ์</span><b>daily_position_eligibility.position_code</b></div><div><span>ตัวใช้งานจริง</span><b>daily_positions.position_code</b></div></div>
        <p class="hint">สำหรับตำแหน่งออกหน่วย ระบบจะใช้ Eligibility Code เช่น <code>OUTING:DR-Registration</code> เพื่อแยกสิทธิ์ออกจากตำแหน่งห้องบริจาคปกติ แม้ Code หลักจะชื่อเดียวกัน</p>
      </details>

      <div class="card wide-card position-master-list-card"><div class="section-title"><h3>รายการตำแหน่งทั้งหมด</h3><span class="badge black">${rows.length} รายการ</span></div>${rows.length ? listHtml : empty('ยังไม่มีรายการตำแหน่ง')}</div>
    </div>`;
  }

  async function savePositionMaster182(form){
    if (!(await ensureAdminSessionForPosition182())) return;
    if (!state.positionMastersLoaded) return safeToast182('ยังไม่ได้รัน SQL สร้างตาราง daily_position_masters', { tone:'error' });
    const fd = new FormData(form);
    const id = String(fd.get('id') || '').trim();
    const existing = id ? positionCatalog182({ includeInactive:true }).find(p => String(p.id) === id) : null;
    const code = String(fd.get('code') || '').trim();
    const zone = String(fd.get('zone') || '').trim() || 'Blood Bank';
    const isOuting = String(fd.get('is_outing')) === 'true' || zone === 'ออกหน่วย';
    const finalZone = isOuting ? 'ออกหน่วย' : zone;
    const isActive = String(fd.get('is_active')) !== 'false';
    if (!code) return safeToast182('กรุณากรอกรหัสตำแหน่ง');
    const payload = {
      code,
      zone: finalZone,
      is_outing: isOuting,
      break_time: String(fd.get('break_time') || '').trim() || '-',
      main_rule: String(fd.get('main_rule') || '').trim() || null,
      job_desc: String(fd.get('job_desc') || '').trim() || null,
      sort_order: id ? normNum182(fd.get('sort_order'), normNum182(existing?.sort_order, 999)) : nextSortOrderForZone182(finalZone, isOuting),
      is_active: isActive,
      deleted_at: isActive ? null : new Date().toISOString(),
      updated_by: currentStaffId()
    };
    const elig = String(fd.get('eligibility_code') || '').trim();
    payload.eligibility_code = elig || (isOuting ? `OUTING:${code}` : null);
    if (!id) payload.created_by = currentStaffId();
    setBusy(true, id ? 'กำลังบันทึกการแก้ไขตำแหน่ง' : 'กำลังเพิ่มตำแหน่งใหม่');
    const res = id
      ? await sb.from('daily_position_masters').update(payload).eq('id', id).select('id').maybeSingle()
      : await sb.from('daily_position_masters').insert(payload).select('id').maybeSingle();
    setBusy(false);
    if (res.error) return safeToast182(friendly182(res.error), { tone:'error' });
    clearStaleRecoveryGuard182('after-position-save');
    state.page = 'positionManagement';
    state.editingPositionMasterId = null;
    state.showPositionMasterForm = false;
    await refreshPositionMasters182();
    renderPage();
    safeToast182(id ? 'บันทึกการแก้ไขตำแหน่งแล้ว' : 'เพิ่มตำแหน่งใหม่แล้ว');
  }

  async function softDeletePositionMaster182(id){
    if (!isAdmin()) return safeToast182('เฉพาะ Admin เท่านั้น');
    const row = positionCatalog182({ includeInactive:true }).find(p => String(p.id) === String(id));
    if (!row) return safeToast182('ไม่พบตำแหน่ง');
    const ok = await confirmDialog(`ลบ/ปิดใช้งานตำแหน่ง ${row.code}?`, 'ยืนยันลบตำแหน่ง');
    if (!ok) return;
    const res = await sb.from('daily_position_masters').update({ is_active:false, deleted_at:new Date().toISOString(), updated_by:currentStaffId() }).eq('id', id);
    if (res.error) return safeToast182(friendly182(res.error), { tone:'error' });
    await refreshPositionMasters182();
    renderPage();
    safeToast182('ปิดใช้งานตำแหน่งแล้ว');
  }

  async function restorePositionMaster182(id){
    if (!isAdmin()) return safeToast182('เฉพาะ Admin เท่านั้น');
    const res = await sb.from('daily_position_masters').update({ is_active:true, deleted_at:null, updated_by:currentStaffId() }).eq('id', id);
    if (res.error) return safeToast182(friendly182(res.error), { tone:'error' });
    await refreshPositionMasters182();
    renderPage();
    safeToast182('เปิดใช้งานตำแหน่งแล้ว');
  }

  window.renderEligibilityPage = renderEligibilityPage = function renderEligibilityPageV182(){
    if (!isAdmin()) return noPermission();
    const activeStaff = orderedStaff((state.staff || []).filter(s => s.is_active));
    if (!activeStaff.length) return empty('ยังไม่มีเจ้าหน้าที่ active');
    if (!state.eligibilityStaffId || !activeStaff.some(s => s.id === state.eligibilityStaffId)) state.eligibilityStaffId = activeStaff[0].id;
    const selected = activeStaff.find(s => s.id === state.eligibilityStaffId) || activeStaff[0];
    const grouped = allActivePositions182().reduce((acc, p) => { (acc[p.zone] = acc[p.zone] || []).push(p); return acc; }, {});
    const dbWarning = state.positionMasterLoadError ? `<div class="notice error-notice compact">ยังใช้ตำแหน่ง fallback เพราะโหลด <code>daily_position_masters</code> ไม่สำเร็จ: ${esc182(state.positionMasterLoadError)}</div>` : '';
    return `<div class="grid eligibility-page v182-eligibility-page">
      <div class="card eligibility-staff-panel">
        <div class="section-title"><h3>เลือกเจ้าหน้าที่</h3></div>
        <label>เจ้าหน้าที่ <select id="eligibilityStaffSelect">${activeStaff.map(s => `<option value="${esc182(s.id)}" ${selected.id===s.id?'selected':''}>${esc182(s.nickname || s.full_name)} (${esc182(s.staff_type || '-')})</option>`).join('')}</select></label>
        <div class="selected-staff-card" style="--staff-bg:${staffColor(selected)};--staff-fg:${textColorFor(staffColor(selected))}"><div class="big-staff-name">${esc182(selected.nickname || selected.full_name)}</div><div>${esc182(selected.full_name || '')}</div><small>${esc182(selected.staff_type || '-')} • ${esc182(selected.position_training_status || 'ใช้งานปกติ')}</small></div>
      </div>
      <div class="card eligibility-position-panel">
        <div class="section-title"><div><h3>สิทธิ์ตำแหน่งรายวันของ ${esc182(selected.nickname || selected.full_name)}</h3><p class="hint">ข้อมูลตำแหน่งมาจากหน้า “จัดการตำแหน่ง” แบบ Dynamic</p></div><button class="primary-btn" data-save-position-eligibility>บันทึกสิทธิ์ตำแหน่ง</button></div>
        ${dbWarning}
        <div class="position-card-grid">${Object.entries(grouped).map(([zone, positions]) => `<div class="position-zone-card"><h4>${esc182(zone)}</h4>${positions.map(p => { const eligibilityKey = p.eligibility_code || p.code; const checked = positionEligible(selected, eligibilityKey); const ruleOk = positionRuleOk(selected, p.main_rule); return `<label class="position-check ${checked?'checked':''} ${ruleOk?'':'rule-mismatch'}"><input type="checkbox" data-eligibility data-staff-id="${esc182(selected.id)}" data-position-code="${esc182(eligibilityKey)}" ${checked?'checked':''}><span><b>${esc182(p.code)}</b><small>${esc182(p.main_rule || '-')}${p.is_outing ? ' • ออกหน่วย' : ''}${ruleOk ? '' : ' • ไม่ตรงผู้ปฏิบัติหลัก'}</small><em>${esc182(p.job_desc)}</em></span></label>`; }).join('')}</div>`).join('')}</div>
      </div>
    </div>`;
  };
  window.renderPositionEligibilityMatrix = renderPositionEligibilityMatrix = function renderPositionEligibilityMatrixV182(){ return renderEligibilityPage(); };

  function expectedTemplatesForDate182(date){ return monthOptionsForDate182(date).filter(p => p.code); }
  function v182LeaveText(row){ try { return leaveDisplayType(row); } catch (_) { return String(row?.type || row?.leave_type || 'ลาอื่นๆ').split(':::')[0].trim(); } }
  function v182IsNoDuty(row){ try { return isNoDutyLeaveType(row); } catch (_) { return v182LeaveText(row) === 'ไม่รับเวร'; } }
  function activeLeaveIndexForDates182(dates){
    const out = new Map();
    (state.leaves || []).forEach(l => {
      const sid = String(l?.staff_id || '');
      if (!sid) return;
      if (typeof isLeaveEffective === 'function' && !isLeaveEffective(l)) return;
      (dates || []).forEach(d => { try { if (overlapsDate(l, d) && !out.has(`${sid}|${d}`)) out.set(`${sid}|${d}`, l); } catch (_) {} });
    });
    return out;
  }
  function missingCell182(date, assignedByDate){
    const key = normalizeDateKey(date);
    try { if (isWeekend(key) || isHolidayDate(key)) return `<th class="missing-role-cell no-position-day">ไม่จัด</th>`; } catch (_) {}
    const assigned = assignedByDate.get(key) || new Set();
    const missing = expectedTemplatesForDate182(key).filter(p => !assigned.has(positionBaseCode(p.code)));
    if (!missing.length) return `<th class="missing-role-cell complete">ครบ</th>`;
    return `<th class="missing-role-cell has-missing">${missing.map(p => `<span>${esc182(positionLabelForCell(p.code))}</span>`).join('')}</th>`;
  }
  function renderMonthCell182(staff, date, cellRows, canEdit, leaveIndex){
    const key = normalizeDateKey(date);
    if (isWeekend(key) || isHolidayDate(key)) return `<td class="matrix-cell no-position-day ${isHolidayDate(key) ? 'holiday-cell' : 'weekend-cell'}"><span>${isHolidayDate(key) ? 'HOLIDAY' : 'WEEKEND'}</span></td>`;
    const leaveRow = leaveIndex.get(`${String(staff?.id || '')}|${key}`) || null;
    const isRealLeave = !!leaveRow && !v182IsNoDuty(leaveRow);
    const row = (cellRows || [])[0] || null;
    const cleanCodes = (cellRows || []).map(r => positionLabelForCell(r?.position_code || r?.code)).filter(Boolean);
    const outing = hasOuting(key);
    const cls = `${outing ? 'outing-cell' : ''} ${isRealLeave ? 'leave-cell ' + leaveCellClass(leaveRow) : ''} ${!cleanCodes.length && !isRealLeave ? 'needs-review-cell' : ''}`.trim();
    if (canEdit && !isRealLeave) {
      const current = row?.position_code || '';
      const options = monthOptionsForDate182(key, current);
      return `<td class="matrix-cell ${cls}"><select class="month-position-select" data-month-position-edit="${esc182(key)}|${esc182(staff?.id || '')}"><option value="">รอตรวจสอบ</option>${options.map(t => `<option value="${esc182(t.code)}" ${current===t.code?'selected':''}>${esc182(positionLabelForCell(t.code))}</option>`).join('')}</select>${outing ? '<div class="cell-note">ออกหน่วย</div>' : ''}</td>`;
    }
    const text = cleanCodes.length ? cleanCodes.join(' / ') : (isRealLeave ? v182LeaveText(leaveRow) : '');
    const safeText = text ? esc182(text) : '';
    return `<td class="matrix-cell ${cls}">${safeText ? `<span title="${safeText}">${safeText}</span>` : ''}${outing && cleanCodes.length ? '<div class="cell-note">ออกหน่วย</div>' : ''}</td>`;
  }
  window.renderMonthPositionMatrix = renderMonthPositionMatrix = function renderMonthPositionMatrixV182(rows, dates){
    rows = Array.isArray(rows) ? rows : [];
    dates = Array.isArray(dates) ? dates : [];
    if (!rows.length) return empty('ยังไม่มีแผนรายเดือน กด “สร้างแผนทั้งเดือน” ก่อน');
    const byCell = Object.create(null);
    const assignedByDate = new Map();
    rows.forEach((r, idx) => {
      const sid = String(r?.staff_id || '');
      const d = normalizeDateKey(r?.work_date);
      if (!sid || !d) return;
      (byCell[`${sid}|${d}`] ||= []).push({ ...r, _idx: idx });
      const code = positionBaseCode(r?.position_code || r?.code || '');
      if (code && code !== 'รอตรวจสอบ') { if (!assignedByDate.has(d)) assignedByDate.set(d, new Set()); assignedByDate.get(d).add(code); }
    });
    const rowStaffIds = new Set(rows.map(r => String(r?.staff_id || '')).filter(Boolean));
    const displayStaff = orderedStaff((state.staff || []).filter(s => isDailyPositionEnabled(s) || rowStaffIds.has(String(s.id))));
    const canEdit = isAdmin() && state.page === 'positionMonth';
    const leaveIndex = activeLeaveIndexForDates182(dates);
    const dateHeads = dates.map(date => { const d = parseDate(date); const cls = isHolidayDate(date) ? 'holiday-head' : isWeekend(date) ? 'weekend-head' : hasOuting(date) ? 'outing-head' : ''; return `<th class="date-head ${cls}"><b>${d.getDate()}</b><br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span></th>`; }).join('');
    const missingCells = dates.map(date => missingCell182(date, assignedByDate)).join('');
    return `<div class="monthly-matrix-wrap v182-position-matrix"><div class="matrix-legend"><span class="legend-box weekend"></span> WEEKEND/HOLIDAY = ไม่จัดตำแหน่ง <span class="legend-box outing"></span> ออกหน่วย <span class="legend-box leave"></span> ตำแหน่งมาจากหน้า “จัดการตำแหน่ง” ${canEdit ? '<span class="hint">Admin เลือกตำแหน่งในช่องได้ แล้วกดบันทึกแผนทั้งเดือน</span>' : ''}</div><div class="table-wrap month-position-matrix"><table><thead><tr><th class="sticky-col staff-col">เจ้าหน้าที่</th><th class="sticky-col summary-col">สรุป</th>${dateHeads}</tr><tr class="missing-role-row"><th class="sticky-col staff-col missing-role-head">ยังขาด</th><th class="sticky-col summary-col missing-role-head">-</th>${missingCells}</tr></thead><tbody>${displayStaff.map(st => { const bg = staffColor(st); const fg = textColorFor(bg); return `<tr><td class="sticky-col staff-col staff-color-cell" style="background:${esc182(bg)};color:${esc182(fg)}"><div class="matrix-staff-name"><b>${esc182(st.nickname || st.full_name || '-')}</b><small>${esc182(st.staff_type || '')}</small></div></td><td class="sticky-col summary-col summary-action-cell"><button class="tiny-btn staff-summary-trigger compact-staff-summary" data-month-position-stat="${esc182(st.id)}" type="button">ดูสรุป</button></td>${dates.map(date => renderMonthCell182(st, date, byCell[`${st.id}|${date}`] || [], canEdit, leaveIndex)).join('')}</tr>`; }).join('')}</tbody></table></div></div>`;
  };

  window.buildMonthlyPositionDraft = buildMonthlyPositionDraft = function buildMonthlyPositionDraftV182(key){
    const { y, m, last } = getMonthRange(key);
    const rows = [];
    const counts = {};
    const weeklyFixed = {};
    const serialMap = {};
    const addCount = (staffId, code) => {
      if (!staffId) return;
      const base = positionBaseCode(code);
      counts[staffId] = counts[staffId] || { total:0, byCode:{}, byZone:{}, load:0 };
      counts[staffId].total++;
      counts[staffId].byCode[base] = (counts[staffId].byCode[base] || 0) + 1;
      counts[staffId].byZone[positionZoneForCode(base)] = (counts[staffId].byZone[positionZoneForCode(base)] || 0) + 1;
      counts[staffId].load = (counts[staffId].load || 0) + positionLoadWeight(base);
    };
    const chooseForPosition = (position, date, pool, used, preferredId=null) => {
      if (preferredId && !used.has(preferredId)) {
        const fs = state.staff.find(x => x.id === preferredId);
        if (pool.some(x => x.id === preferredId) && positionCandidateOk(fs, position, date)) return fs;
      }
      const candidates = pool.filter(st => !used.has(st.id) && positionCandidateOk(st, position, date));
      candidates.sort((a,b) => monthPositionCandidateScore(a, position, counts, rows, date, { ignoreRecent: !!preferredId }) - monthPositionCandidateScore(b, position, counts, rows, date, { ignoreRecent: !!preferredId }) || compareStaffOrder(a,b));
      return candidates[0] || null;
    };
    const choosePositionForStaff = (staff, date, templates, preferBloodBank=false) => {
      const usable = templates.filter(p => positionCandidateOk(staff, p, date));
      if (!usable.length) return null;
      usable.sort((a,b) => { const za = a.zone === 'Blood Bank' || a.zone === 'Manual' ? 0 : 1; const zb = b.zone === 'Blood Bank' || b.zone === 'Manual' ? 0 : 1; if (preferBloodBank && za !== zb) return za - zb; return monthPositionCandidateScore(staff, a, counts, rows, date, { preferBloodBank }) - monthPositionCandidateScore(staff, b, counts, rows, date, { preferBloodBank }) || String(a.code).localeCompare(String(b.code), 'th'); });
      return usable[0];
    };
    const addRow = (staff, date, position) => { if (!staff || !position) return; rows.push(rowForStaffPosition(staff, date, position, serialMap)); addCount(staff.id, position.code); };
    for (let day = 1; day <= last; day++) {
      const date = `${y}-${pad(m)}-${pad(day)}`;
      if (isNoPositionDay(date)) continue;
      const working = dailyWorkingStaff(date);
      if (!working.length) continue;
      const used = new Set();
      const normal = normalPositions182();
      const outing = outingPositions182();
      if (hasOuting(date)) {
        const participantIds = new Set(outingParticipants(date));
        const outingPool = working.filter(st => participantIds.has(st.id));
        const roomPool = working.filter(st => !participantIds.has(st.id));
        outing.forEach(p => { const staff = chooseForPosition(p, date, outingPool, used); if (staff) { used.add(staff.id); addRow(staff, date, p); } });
        outingPool.filter(st => !used.has(st.id)).forEach(st => { const p = choosePositionForStaff(st, date, outing, false) || outing.find(x => x.code === 'DR-Main') || outing[0]; used.add(st.id); addRow(st, date, p); });
        const bbTemplates = normal.filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual');
        roomPool.forEach(st => { const p = choosePositionForStaff(st, date, bbTemplates, true); if (p) addRow(st, date, p); else rows.push(reviewRowForStaff(st, date, 'ไม่พบตำแหน่ง Blood Bank ที่ตรงสิทธิ์/ผู้ปฏิบัติหลัก')); });
        continue;
      }
      const wk = weekKeyOf(date);
      weeklyFixed[wk] = weeklyFixed[wk] || {};
      ['BB-Report','DR-Processing'].forEach(code => {
        const p = normal.find(x => x.code === code);
        if (!p) return;
        if (!weeklyFixed[wk][code]) { const chosen = chooseForPosition(p, date, working, used); weeklyFixed[wk][code] = chosen?.id || null; }
        const staff = chooseForPosition(p, date, working, used, weeklyFixed[wk][code]);
        if (staff) { used.add(staff.id); addRow(staff, date, p); }
      });
      normal.filter(p => !['BB-Report','DR-Processing'].includes(p.code)).forEach(p => { const staff = chooseForPosition(p, date, working, used); if (staff) { used.add(staff.id); addRow(staff, date, p); } });
      working.filter(st => !used.has(st.id)).forEach(st => { const p = choosePositionForStaff(st, date, normal, false); if (p) addRow(st, date, p); else rows.push(reviewRowForStaff(st, date, 'ไม่พบตำแหน่งที่ตรงสิทธิ์/ผู้ปฏิบัติหลัก')); });
    }
    return { monthKey:key, rows };
  };

  const previousRenderPageV182 = window.renderPage || (typeof renderPage === 'function' ? renderPage : null);
  window.renderPage = renderPage = function renderPageV182(){
    if (state.page !== 'positionManagement') return previousRenderPageV182 ? previousRenderPageV182.apply(this, arguments) : undefined;
    const item = NAV_ITEMS.find(x => x.id === state.page) || { title:'จัดการตำแหน่ง', subtitle:'เพิ่ม/แก้ไข/ปิดใช้งานตำแหน่งรายวัน' };
    const title = $('pageTitle'); if (title) title.textContent = item.title;
    const subtitle = $('pageSubtitle'); if (subtitle) subtitle.textContent = item.subtitle;
    renderNav();
    const content = $('pageContent'); if (content) content.innerHTML = renderPositionManagementPage182();
  };

  document.addEventListener('click', async function(e){
    const nav = e.target?.closest?.('[data-page]');
    if (nav && ['positionManagement','eligibility','positions','positionMonth','positionMonthView'].includes(nav.getAttribute('data-page'))) {
      e.preventDefault(); e.stopPropagation(); if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      state.page = nav.getAttribute('data-page');
      const sidebar = $('sidebar'); if (sidebar) sidebar.classList.remove('open');
      document.body.classList.remove('sidebar-open');
      await refreshPositionMasters182({ silent:true });
      renderPage();
      return;
    }
    const refresh = e.target?.closest?.('[data-refresh-position-masters]');
    if (refresh) { e.preventDefault(); e.stopPropagation(); await refreshPositionMasters182(); renderPage(); safeToast182('รีเฟรชรายการตำแหน่งแล้ว'); return; }
    const add = e.target?.closest?.('[data-add-position-master]');
    if (add) { e.preventDefault(); e.stopPropagation(); state.editingPositionMasterId = null; state.showPositionMasterForm = true; renderPage(); return; }
    const edit = e.target?.closest?.('[data-edit-position-master]');
    if (edit) { e.preventDefault(); e.stopPropagation(); state.editingPositionMasterId = edit.getAttribute('data-edit-position-master'); state.showPositionMasterForm = true; renderPage(); return; }
    const cancel = e.target?.closest?.('[data-cancel-position-master-edit]');
    if (cancel) { e.preventDefault(); e.stopPropagation(); state.editingPositionMasterId = null; state.showPositionMasterForm = false; renderPage(); return; }
    const del = e.target?.closest?.('[data-delete-position-master]');
    if (del) { e.preventDefault(); e.stopPropagation(); await softDeletePositionMaster182(del.getAttribute('data-delete-position-master')); return; }
    const restore = e.target?.closest?.('[data-restore-position-master]');
    if (restore) { e.preventDefault(); e.stopPropagation(); await restorePositionMaster182(restore.getAttribute('data-restore-position-master')); return; }
  }, true);

  document.addEventListener('submit', async function(e){
    if (e.target?.id === 'positionMasterForm') {
      e.preventDefault(); e.stopPropagation(); if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      clearStaleRecoveryGuard182('position-master-submit');
      await savePositionMaster182(e.target);
      return;
    }
  }, true);

  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V182} loaded`);
})();

/* =========================
   V183 OT Approval Date Range Filter
   - Replace Section 3 month picker with Start Date / End Date filter.
   - Empty dates show all rows; default is the current month to keep the list manageable.
   ========================= */
(function(){
  'use strict';
  const VERSION_V183 = 'V183_OT_APPROVAL_DATE_RANGE_FILTER';

  function esc183(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function currentMonthRange183(){
    try { return getMonthRange(monthKey(new Date())); }
    catch (_) {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const last = new Date(y, d.getMonth() + 1, 0).getDate();
      return { start:`${y}-${m}-01`, end:`${y}-${m}-${String(last).padStart(2, '0')}` };
    }
  }
  function normalize183(v){
    try { return normalizeDateKey(v); }
    catch (_) { return String(v || '').slice(0, 10); }
  }
  function ensureOtDateDefaults183(){
    const r = currentMonthRange183();
    if (typeof state.otApprovalStartDate === 'undefined') state.otApprovalStartDate = r.start;
    if (typeof state.otApprovalEndDate === 'undefined') state.otApprovalEndDate = r.end;
  }
  function otApprovalDateRange183(){
    ensureOtDateDefaults183();
    let start = normalize183(state.otApprovalStartDate || '');
    let end = normalize183(state.otApprovalEndDate || '');
    if (start && end && start > end) [start, end] = [end, start];
    return { start, end };
  }
  function setOtThisMonth183(){
    const r = currentMonthRange183();
    state.otApprovalStartDate = r.start;
    state.otApprovalEndDate = r.end;
  }
  function clearOtDateRange183(){
    state.otApprovalStartDate = '';
    state.otApprovalEndDate = '';
  }

  ensureOtDateDefaults183();

  window.renderOtFilters = renderOtFilters = function renderOtFiltersV183(){
    ensureOtDateDefaults183();
    const status = state.otApprovalStatusFilter || 'รออนุมัติ';
    const search = state.otApprovalSearch || '';
    const start = state.otApprovalStartDate || '';
    const end = state.otApprovalEndDate || '';
    return `<div class="ot-approval-filter no-print v183-ot-date-filter">
      <label>ค้นหา <input id="otApprovalSearch" type="search" value="${esc183(search)}" placeholder="ชื่อ / วันที่ / เหตุผล"></label>
      <label>ตั้งแต่วันที่ <input id="otApprovalStartDate" type="date" value="${esc183(start)}"></label>
      <label>ถึงวันที่ <input id="otApprovalEndDate" type="date" value="${esc183(end)}"></label>
      <label>สถานะ <select id="otApprovalStatusFilter">
        <option value="รออนุมัติ" ${status==='รออนุมัติ'?'selected':''}>รออนุมัติ</option>
        <option value="อนุมัติ" ${status==='อนุมัติ'?'selected':''}>อนุมัติ</option>
        <option value="ไม่อนุมัติ" ${status==='ไม่อนุมัติ'?'selected':''}>ไม่อนุมัติ</option>
        <option value="ส่งกลับแก้ไข" ${status==='ส่งกลับแก้ไข'?'selected':''}>ส่งกลับแก้ไข</option>
        <option value="all" ${status==='all'?'selected':''}>ทั้งหมด</option>
      </select></label>
      <div class="ot-filter-actions">
        <button type="button" class="soft-btn" data-ot-filter-this-month>เดือนนี้</button>
        <button type="button" class="ghost-btn" data-ot-filter-all>แสดงทั้งหมด</button>
      </div>
      <p class="hint ot-filter-hint">ตัวกรองช่วงวันที่เทียบจาก “วันที่ทำ OT” ถ้าล้างวันที่ทั้งสองช่อง ระบบจะแสดงรายการทั้งหมด</p>
    </div>`;
  };

  window.filteredOtRows = filteredOtRows = function filteredOtRowsV183(rows){
    const { start, end } = otApprovalDateRange183();
    const status = state.otApprovalStatusFilter || 'รออนุมัติ';
    const search = String(state.otApprovalSearch || '').trim().toLowerCase();
    return (rows || []).filter(r => {
      const workDate = normalize183(r?.work_date);
      if (start && (!workDate || workDate < start)) return false;
      if (end && (!workDate || workDate > end)) return false;
      if (status !== 'all' && r.status !== status) return false;
      if (search) {
        const st = (state.staff || []).find(s => String(s.id) === String(r.staff_id));
        const text = `${workDate} ${r.end_time || ''} ${r.reason || ''} ${r.note || ''} ${st?.nickname || ''} ${st?.full_name || ''}`.toLowerCase();
        if (!text.includes(search)) return false;
      }
      return true;
    }).sort((a,b) => normalize183(b?.work_date).localeCompare(normalize183(a?.work_date)) || String(b?.created_at || '').localeCompare(String(a?.created_at || '')));
  };

  function refreshOtApprovalResultsV565(t){
    // The select, dates and search box stay mounted; only the rows change.
    const filter = t?.closest?.('.ot-approval-filter');
    const panel = filter?.parentElement;
    if (!panel || typeof renderOtTable !== 'function') return;
    const holder = document.createElement('div');
    holder.innerHTML = renderOtTable(state.otRequests || []);
    holder.querySelector('.ot-approval-filter')?.remove();
    let sibling = filter.nextSibling;
    while (sibling) { const next = sibling.nextSibling; sibling.remove(); sibling = next; }
    while (holder.firstChild) panel.appendChild(holder.firstChild);
  }
  window.refreshOtApprovalResultsV565 = refreshOtApprovalResultsV565;
  document.addEventListener('change', function(e){
    const t = e.target;
    if (!t || !['otApprovalStartDate', 'otApprovalEndDate', 'otApprovalStatusFilter', 'otApprovalSearch'].includes(t.id)) return;
    e.stopImmediatePropagation();
    if (t.id === 'otApprovalStatusFilter') state.otApprovalStatusFilter = t.value;
    if (t.id === 'otApprovalSearch') state.otApprovalSearch = t.value;
    state.otApprovalStartDate = document.getElementById('otApprovalStartDate')?.value || '';
    state.otApprovalEndDate = document.getElementById('otApprovalEndDate')?.value || '';
    refreshOtApprovalResultsV565(t);
  }, true);

  document.addEventListener('click', function(e){
    const btn = e.target?.closest?.('[data-ot-filter-this-month], [data-ot-filter-all]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    if (btn.hasAttribute('data-ot-filter-this-month')) setOtThisMonth183();
    if (btn.hasAttribute('data-ot-filter-all')) clearOtDateRange183();
    renderPage();
  }, true);

  window.v183OtApprovalFilter = { otApprovalDateRange183, setOtThisMonth183, clearOtDateRange183 };
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V183} loaded`);
})();

/* =========================
   V190 HR Rate Normalization
   - Convert public-holiday OT hours into equivalent normal-rate HR hours.
   - MT: 130/160, เคิก: 90/120.
   - แตง uses MT rate only for ช3A/ช3B/ช4; otherwise เคิก.
   - Section 3 / Section 4 show both actual hours and HR billing hours.
   - HR export uses normalized hours and supports fractional-hour dummy shifts.
   ========================= */
(function(){
  'use strict';
  const VERSION_V190 = 'V190_HR_RATE_NORMALIZATION';
  const NORMAL_RATE_V190 = { MT:130, 'เคิก':90 };
  const HOLIDAY_RATE_V190 = { MT:160, 'เคิก':120 };

  function esc190(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function pad190(v, len=2){
    try { return pad(v); } catch (_) { return String(v).padStart(len, '0'); }
  }
  function normalizeDate190(v){
    try { return normalizeDateKey(v); }
    catch (_) { return String(v || '').slice(0, 10); }
  }
  function round2V190(v){
    const n = Number(v || 0);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  }
  function formatHours190(v, digits=2){
    const n = Number(v || 0);
    if (!Number.isFinite(n)) return '0';
    const rounded = Math.round(n * Math.pow(10, digits)) / Math.pow(10, digits);
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(digits).replace(/0+$/,'').replace(/\.$/,'');
  }
  function dateObj190(dateKey){
    try { return parseDate(dateKey); }
    catch (_) {
      const [y,m,d] = String(dateKey || '').split('-').map(Number);
      return new Date(y || 2000, (m || 1) - 1, d || 1);
    }
  }
  function dateKey190(d){ return `${d.getFullYear()}-${pad190(d.getMonth()+1)}-${pad190(d.getDate())}`; }
  function addDays190(dateKey, days){
    const d = dateObj190(normalizeDate190(dateKey));
    d.setDate(d.getDate() + Number(days || 0));
    return dateKey190(d);
  }
  function nextMonthKey190(key){
    const [y,m] = String(key || '').split('-').map(Number);
    const d = new Date(y || new Date().getFullYear(), (m || 1), 1);
    return `${d.getFullYear()}-${pad190(d.getMonth()+1)}`;
  }
  function reportMonth190(){
    try { return otReportMonth() || state.monthKey || monthKey(new Date()); }
    catch (_) { return state.monthKey || dateKey190(new Date()).slice(0,7); }
  }
  function hrCycleRange190(month){
    const key = month || reportMonth190();
    return { month:key, start:`${key}-16`, end:`${nextMonthKey190(key)}-15` };
  }
  function dateList190(start, end){
    const out = [];
    let d = dateObj190(start);
    const e = dateObj190(end);
    let guard = 0;
    while (d <= e && guard++ < 370) {
      out.push(dateKey190(d));
      d.setDate(d.getDate() + 1);
    }
    return out;
  }
  function staffRecord190(staffIdOrName){
    try {
      if (typeof staffRecord === 'function') return staffRecord(staffIdOrName);
    } catch (_) {}
    if (!staffIdOrName) return null;
    if (typeof staffIdOrName === 'object') return staffIdOrName;
    const key = String(staffIdOrName).trim();
    return (state.staff || []).find(x => String(x.id) === key || String(x.nickname || '').trim() === key || String(x.full_name || '').trim() === key) || null;
  }
  function staffDisplay190(staffIdOrName){
    const s = staffRecord190(staffIdOrName);
    return s ? (s.nickname || s.full_name || s.email || s.id || '-') : String(staffIdOrName || '-');
  }
  function employeeCode190(staffId){
    const s = staffRecord190(staffId) || {};
    const raw = String(s.employee_code || s.emp_code || s.code || '').replace(/\D/g, '');
    return raw ? raw.padStart(7, '0') : String(staffId || '').replace(/\D/g, '').padStart(7, '0').slice(-7);
  }
  function normalizedDutyCode190(shiftType=''){
    let code = String(shiftType || '').trim();
    if (!code) return '';
    code = code.replace(/^ประเภทเวร\s*:*/i, '').trim();
    if (['ช4A','ช4B','ช4-MT','ช4'].includes(code)) return 'ช4';
    if (code === 'ช9') return 'ช9-MT';
    return code;
  }
  function isTang190(staffIdOrName){
    const s = staffRecord190(staffIdOrName);
    const raw = s ? `${s.nickname || ''} ${s.full_name || ''}` : String(staffIdOrName || '');
    return raw.split(/\s+/).some(x => x.trim() === 'แตง') || String(s?.nickname || '').trim() === 'แตง';
  }
  function rateTypeForStaff190(staffIdOrName, shiftType=''){
    const code = normalizedDutyCode190(shiftType);
    try {
      if (typeof dutyStaffTypeForRate === 'function') return dutyStaffTypeForRate(staffIdOrName, code);
    } catch (_) {}
    const s = staffRecord190(staffIdOrName);
    if (isTang190(staffIdOrName)) return ['ช3A','ช3B','ช4'].includes(code) ? 'MT' : 'เคิก';
    return String(s?.staff_type || '').trim() === 'เคิก' ? 'เคิก' : 'MT';
  }
  function isPublicHoliday190(date){
    try { return !!isHolidayDate(date); }
    catch (_) { return false; }
  }

  function normalizeHours(staffName, shiftType, date, actualHours){
    const actual = round2V190(Number(actualHours || 0));
    const rateType = rateTypeForStaff190(staffName, shiftType);
    const normalRate = NORMAL_RATE_V190[rateType] || NORMAL_RATE_V190.MT;
    const holidayRate = HOLIDAY_RATE_V190[rateType] || HOLIDAY_RATE_V190.MT;
    const publicHoliday = isPublicHoliday190(date);
    const hrHours = actual > 0 ? round2V190(publicHoliday ? (actual * holidayRate) / normalRate : actual) : 0;
    return {
      staffName: staffDisplay190(staffName),
      shiftType: normalizedDutyCode190(shiftType) || String(shiftType || ''),
      date: normalizeDate190(date),
      actualHours: actual,
      hrHours,
      normalRate,
      holidayRate,
      appliedRate: publicHoliday ? holidayRate : normalRate,
      rateType,
      isHoliday: publicHoliday,
      multiplier: normalRate ? round2V190((publicHoliday ? holidayRate : normalRate) / normalRate) : 1
    };
  }

  function noteTokens190(note){ return String(note || '').split('|').map(x => x.trim()).filter(Boolean); }
  function shiftTypeFromText190(text){
    const raw = String(text || '');
    for (const token of noteTokens190(raw)) {
      const m = token.match(/^ประเภทเวร\s*:?\s*(.+)$/i);
      if (m && String(m[1] || '').trim()) return normalizedDutyCode190(m[1]);
    }
    const m = raw.match(/ประเภทเวร\s*:?\s*([^|\n]+)/i);
    if (m && String(m[1] || '').trim()) return normalizedDutyCode190(m[1]);
    const known = ['ชบด1','ชบด2','ชบด3','ช4A','ช4B','ช4','ช3A','ช3B','ช9-เคิก','ช9-MT','ช9'];
    return known.find(code => raw.includes(code)) || '';
  }
  function explicitShiftTypeFromRow190(row){
    const direct = row?.duty_code || row?.shift_type || row?.shift_code || row?.ot_type || '';
    if (direct) return normalizedDutyCode190(direct);
    return shiftTypeFromText190(`${row?.note || ''} | ${row?.reason || ''}`);
  }
  function isAttendanceRow190(row){
    return /ยืนยันอยู่เวร/.test(String(row?.reason || '')) || /ยืนยันอยู่เวร|ประเภทเวร/i.test(String(row?.note || ''));
  }
  function rosterDutiesForRow190(row){
    const d = normalizeDate190(row?.work_date);
    if (!d) return [];
    return (state.rosterAssignments || [])
      .filter(a => String(a.staff_id) === String(row?.staff_id) && normalizeDate190(a.duty_date) === d && a.duty_code)
      .sort((a,b) => String(a.duty_code || '').localeCompare(String(b.duty_code || ''), 'th'));
  }
  function actualHoursForDuty190(date, dutyCode){
    try {
      const h = Number(dutyHoursForCode(date, dutyCode));
      return Number.isFinite(h) && h > 0 ? h : 0;
    } catch (_) { return 0; }
  }
  function otNormalizationBreakdown190(row){
    const workDate = normalizeDate190(row?.work_date);
    const actual = round2V190(Number(calcOtHours(row) || 0));
    if (!workDate || actual <= 0) return { actualHours:0, hrHours:0, segments:[], shiftType:'', rateType:'', isHoliday:false };

    const explicitShift = explicitShiftTypeFromRow190(row);
    if (explicitShift) {
      const n = normalizeHours(row?.staff_id, explicitShift, workDate, actual);
      return { actualHours:n.actualHours, hrHours:n.hrHours, segments:[n], shiftType:n.shiftType, rateType:n.rateType, isHoliday:n.isHoliday };
    }

    if (isAttendanceRow190(row)) {
      const duties = rosterDutiesForRow190(row);
      if (duties.length) {
        const segments = duties.map(a => normalizeHours(row?.staff_id, a.duty_code, workDate, actualHoursForDuty190(workDate, a.duty_code))).filter(x => x.actualHours > 0);
        const segActual = round2V190(segments.reduce((s,x) => s + x.actualHours, 0));
        if (segments.length && Math.abs(segActual - actual) <= 0.11) {
          return {
            actualHours:segActual,
            hrHours:round2V190(segments.reduce((s,x) => s + x.hrHours, 0)),
            segments,
            shiftType:segments.length === 1 ? segments[0].shiftType : 'หลายเวร',
            rateType:[...new Set(segments.map(x => x.rateType))].join('/'),
            isHoliday:segments.some(x => x.isHoliday)
          };
        }
      }
    }

    const n = normalizeHours(row?.staff_id, '', workDate, actual);
    return { actualHours:n.actualHours, hrHours:n.hrHours, segments:[n], shiftType:n.shiftType || '-', rateType:n.rateType, isHoliday:n.isHoliday };
  }
  function effectiveOtNormalizationBreakdown190(row){
    try {
      const override = window.v190HrRateNormalization?.otNormalizationBreakdown190;
      if (typeof override === 'function' && override !== otNormalizationBreakdown190 && override !== effectiveOtNormalizationBreakdown190) {
        const result = override(row);
        if (result && Number.isFinite(Number(result.hrHours))) return result;
      }
    } catch (error) {
      console.warn('V353 effective OT normalization fallback', error);
    }
    return otNormalizationBreakdown190(row);
  }
  function cleanReasonHtml190(row){
    try {
      const helpers = window.v176OtReasonHelpers;
      if (helpers?.compactOtReasonText176) {
        const t = helpers.compactOtReasonText176(row);
        return `${esc190(t.main || '-')}${t.detail ? `<br><span class="muted">${esc190(t.detail)}</span>` : ''}`;
      }
    } catch (_) {}
    return `${esc190(row?.reason || '-')}${row?.note ? `<br><span class="muted">${esc190(row.note)}</span>` : ''}`;
  }
  function otEndDate190(row){
    const fromColumn = normalizeDate190(row?.end_date);
    if (fromColumn) return fromColumn;
    const m = String(row?.note || '').match(/วันที่สิ้นสุด\s*(\d{4}-\d{2}-\d{2})/);
    return m ? normalizeDate190(m[1]) : normalizeDate190(row?.work_date);
  }
  function noteStartTime190(note){
    const m = String(note || '').match(/เวลาเริ่ม\s*([0-2]?\d:[0-5]\d)/);
    return m ? m[1] : '';
  }
  function otTimeText190(row){
    const startDate = normalizeDate190(row?.work_date);
    const endDate = otEndDate190(row) || startDate;
    const startTime = String(row?.start_time || noteStartTime190(row?.note) || '').trim();
    const endTime = String(row?.end_time || '').trim();
    const startText = startTime ? `${formatThaiDate(startDate)} ${esc190(startTime)}` : formatThaiDate(startDate);
    const endText = endTime ? `${formatThaiDate(endDate)} ${esc190(endTime)}` : formatThaiDate(endDate);
    return `${startText}<br><span class="muted">ถึง ${endText}</span>`;
  }
  function isRejectedStatus190(value){
    const s = String(value == null ? '' : value).replace(/\s+/g, ' ').trim().toLowerCase();
    return ['ไม่อนุมัติ','ไม่อนุมัติแล้ว','rejected','reject','denied','not_approved','not approved'].includes(s);
  }
  function otActionButtons190(row){
    if (isAdmin()) return `<div class="actions">${OT_STATUSES.filter(s => s !== 'รออนุมัติ').map(s => `<button class="tiny-btn" data-ot-status="${row.id}|${s}">${s}</button>`).join('')}</div>`;
    if (isRejectedStatus190(row?.status) && String(row?.staff_id || '') === String(currentStaffId() || '')) {
      return `<div class="actions"><button class="tiny-btn danger" type="button" data-delete-rejected-ot="${esc190(row?.id)}">ลบ</button></div>`;
    }
    return '-';
  }
  function statusBadge190(row){
    const s = row?.status || '-';
    return badge(s, s === 'อนุมัติ' ? 'green' : s === 'ไม่อนุมัติ' ? 'red' : s === 'ส่งกลับแก้ไข' ? 'orange' : 'black');
  }
  function hourCells190(row){
    const n = effectiveOtNormalizationBreakdown190(row);
    const changed = Math.abs(Number(n.hrHours || 0) - Number(n.actualHours || 0)) > 0.004;
    const normalizeBadge = n.helperInfo
      ? '<br><span class="badge blue">แปลงตามเรทช่องที่ลงชื่อ</span>'
      : n.tradeInfo
        ? '<br><span class="badge purple">แปลงตามเรทที่ซื้อ</span>'
        : '<br><span class="badge yellow">Normalize นักขัต</span>';
    const detail = changed
      ? `<br><span class="muted">${esc190(n.rateType || '-')} ${n.segments?.[0]?.normalRate || ''}→${n.segments?.[0]?.holidayRate || ''} บ./ชม.</span>`
      : `<br><span class="muted">${esc190(n.rateType || '-')} เรทปกติ</span>`;
    return {
      actual:`<b>${formatHours190(n.actualHours, 1)}</b>`,
      hr:`<b>${formatHours190(n.hrHours, 2)}</b>${changed ? normalizeBadge : detail}`,
      mobile:`<b>ชั่วโมงจริง:</b> ${formatHours190(n.actualHours, 1)}<br><b>ชั่วโมงเบิก HR:</b> ${formatHours190(n.hrHours, 2)}${changed ? ` ${normalizeBadge.replace('<br>','')}` : ''}`
    };
  }

  const previousRenderOtTableV190 = window.renderOtTable || (typeof renderOtTable === 'function' ? renderOtTable : null);
  window.renderOtTable = renderOtTable = function renderOtTableV190(rows){
    try {
      const visible = (isAdmin()
        ? filteredOtRows(rows)
        : (rows || []).slice().sort((a,b) => normalizeDate190(b?.work_date).localeCompare(normalizeDate190(a?.work_date)) || String(b?.created_at || '').localeCompare(String(a?.created_at || ''))));
      const filters = isAdmin() ? renderOtFilters() : '';
      if (!visible.length) return filters + empty(isAdmin() ? 'ยังไม่มีรายการ OT ตามตัวกรองนี้' : 'ยังไม่มีรายการ OT');
      const tableRows = visible.map(r => {
        const h = hourCells190(r);
        return `<tr><td>${staffPill(r.staff_id)}</td><td>${otTimeText190(r)}</td><td>${cleanReasonHtml190(r)}</td><td>${h.actual}</td><td>${h.hr}</td><td>${statusBadge190(r)}</td><td>${otActionButtons190(r)}</td></tr>`;
      }).join('');
      const table = `<div class="table-wrap ot-desktop-table v190-ot-table"><table><thead><tr><th>ชื่อ</th><th>ช่วงเวลาทำงาน</th><th>เหตุผล</th><th>ชั่วโมงจริง</th><th>ชั่วโมงเบิก HR</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>${tableRows}</tbody></table></div>`;
      const cards = `<div class="mobile-cards ot-mobile-cards v190-ot-cards">${visible.map(r => {
        const h = hourCells190(r);
        const actions = otActionButtons190(r);
        return `<div class="mobile-card"><div class="mobile-day-head">${staffPill(r.staff_id)}${statusBadge190(r)}</div><div><b>ช่วงเวลาทำงาน</b><br>${otTimeText190(r)}</div><div><b>เหตุผล:</b> ${cleanReasonHtml190(r)}</div><div>${h.mobile}</div>${actions !== '-' ? actions : ''}</div>`;
      }).join('')}</div>`;
      return filters + table + cards;
    } catch (err) {
      console.warn(`${VERSION_V190} renderOtTable fallback`, err);
      return previousRenderOtTableV190 ? previousRenderOtTableV190(rows) : empty('แสดงตาราง OT ไม่สำเร็จ');
    }
  };

  function claimStatus190(row){
    const raw = row?.claim_status;
    if (raw == null || String(raw).trim() === '') return 'Pending';
    const s = String(raw).trim().toLowerCase();
    return (s === 'claimed' || s === 'เบิกแล้ว') ? 'Claimed' : 'Pending';
  }
  function isPendingApproved190(row){ return String(row?.status || '').trim() === 'อนุมัติ' && claimStatus190(row) === 'Pending'; }
  function pendingApprovedRows190(){ return (state.otRequests || []).filter(isPendingApproved190); }
  function pendingApprovedRowsInCycle190(month){
    const c = hrCycleRange190(month);
    return pendingApprovedRows190().filter(r => {
      const d = normalizeDate190(r?.work_date);
      return d && d >= c.start && d <= c.end;
    });
  }

  window.renderOtSummary = renderOtSummary = function renderOtSummaryV190(){
    const approved = pendingApprovedRows190();
    const map = {};
    approved.forEach(r => {
      const n = effectiveOtNormalizationBreakdown190(r);
      if (!Number.isFinite(n.actualHours) || n.actualHours <= 0) return;
      const id = r.staff_id || '-';
      map[id] = map[id] || { actual:0, hr:0, count:0, minDate:'', maxDate:'', holidayCount:0 };
      map[id].actual = round2V190(map[id].actual + n.actualHours);
      map[id].hr = round2V190(map[id].hr + n.hrHours);
      map[id].count += 1;
      if (n.isHoliday) map[id].holidayCount += 1;
      const d = normalizeDate190(r.work_date);
      if (d) {
        if (!map[id].minDate || d < map[id].minDate) map[id].minDate = d;
        if (!map[id].maxDate || d > map[id].maxDate) map[id].maxDate = d;
      }
    });
    const rows = Object.entries(map).sort((a,b) => staffNick(a[0]).localeCompare(staffNick(b[0]), 'th'));
    if (!rows.length) return empty('ยังไม่มี OT สถานะอนุมัติที่รอเบิก (Pending)');
    return `<div class="table-wrap v181-pending-summary v190-pending-summary"><table id="otSummaryTable"><thead><tr><th>ชื่อ</th><th>ชั่วโมงจริง Pending</th><th>ชั่วโมงเบิก HR</th><th>จำนวนรายการ</th><th>รายการนักขัต</th><th>ช่วงวันที่ของรายการ</th><th>สถานะเบิก</th></tr></thead><tbody>${rows.map(([id,r]) => `<tr><td>${staffPill(id)}</td><td>${formatHours190(r.actual, 1)}</td><td><b>${formatHours190(r.hr, 2)}</b></td><td>${r.count}</td><td>${r.holidayCount}</td><td>${esc190(r.minDate ? `${formatThaiDate(r.minDate)} - ${formatThaiDate(r.maxDate)}` : '-')}</td><td><span class="badge yellow">Pending</span></td></tr>`).join('')}</tbody></table></div>`;
  };

  function staffHasLeaveOnDate190(staffId, date){
    const d = normalizeDate190(date);
    return (state.leaves || []).some(l => {
      if (String(l.staff_id) !== String(staffId)) return false;
      const type = String(l.type || l.leave_type || '').trim();
      if (!type || type === 'ไม่รับเวร') return false;
      const st = String(l.status || '').toLowerCase();
      if (typeof isLeaveEffective === 'function' ? !isLeaveEffective(l) : /reject|cancelled|canceled|ไม่อนุมัติ/.test(st)) return false;
      const s = normalizeDate190(l.start_date || l.leave_date || l.date);
      const e = normalizeDate190(l.end_date || l.start_date || l.leave_date || l.date);
      return s && e && d >= s && d <= e;
    });
  }
  function minutesToTime190(minutes){
    const total = Math.max(0, Math.round(Number(minutes || 0)));
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    return `${hh}:${pad190(mm)}`;
  }
  function allocateNormalizedDummyRows190(totals, month){
    const cycle = hrCycleRange190(month);
    const dates = dateList190(cycle.start, cycle.end);
    const rows = [];
    const problems = [];
    Object.entries(totals).sort((a,b) => staffNick(a[0]).localeCompare(staffNick(b[0]), 'th')).forEach(([staffId, hours]) => {
      let remaining = Math.round(Number(hours || 0) * 60);
      let guard = 0;
      while (remaining > 0 && guard++ < 1000) {
        const usedDates = new Set(rows.filter(r => String(r.staff_id) === String(staffId)).map(r => r.date));
        const date = dates.find(d => !usedDates.has(d) && !staffHasLeaveOnDate190(staffId, d)) || dates.find(d => !usedDates.has(d)) || dates[(guard - 1) % Math.max(1, dates.length)];
        if (!date) break;
        const chunk = Math.min(remaining, 16 * 60);
        rows.push({ staff_id:staffId, date, start:'0:00', end:minutesToTime190(chunk), hours:round2V190(chunk / 60) });
        remaining -= chunk;
      }
      if (remaining > 0) problems.push(`${staffNick(staffId)} เหลือ ${formatHours190(remaining / 60, 2)} ชม.`);
    });
    if (problems.length) return { ok:false, message:`จัด Dummy Shift จากชั่วโมง HR ไม่ครบ: ${problems.join(', ')}` };
    rows.sort((a,b) => a.date.localeCompare(b.date) || staffNick(a.staff_id).localeCompare(staffNick(b.staff_id), 'th') || a.start.localeCompare(b.start));
    return { ok:true, rows, cycle };
  }
  function exportSummaryRows190(sourceRows){
    return sourceRows.map(r => {
      const n = effectiveOtNormalizationBreakdown190(r);
      return {
        no: employeeCode190(r.staff_id),
        'ชื่อ': staffDisplay190(r.staff_id),
        'วันที่ OT': normalizeDate190(r.work_date),
        'ประเภทเวร': n.shiftType || '-',
        'กลุ่มเรท': n.rateType || '-',
        'วันนักขัตฤกษ์': n.isHoliday ? 'ใช่' : 'ไม่ใช่',
        'ชั่วโมงจริง': n.actualHours,
        'เรทปกติ': n.segments?.[0]?.normalRate || NORMAL_RATE_V190[n.rateType] || '',
        'เรทนักขัต': n.segments?.[0]?.holidayRate || HOLIDAY_RATE_V190[n.rateType] || '',
        'ชั่วโมงเบิก HR': n.hrHours,
        'เหตุผล': String(r.reason || ''),
        'หมายเหตุ': String(r.note || '')
      };
    });
  }
  function buildHrNormalizedExportRows190(month){
    const sourceRows = pendingApprovedRowsInCycle190(month);
    const totals = {};
    const actualTotals = {};
    sourceRows.forEach(r => {
      const n = effectiveOtNormalizationBreakdown190(r);
      if (!Number.isFinite(n.hrHours) || n.hrHours <= 0) return;
      totals[r.staff_id] = round2V190((totals[r.staff_id] || 0) + n.hrHours);
      actualTotals[r.staff_id] = round2V190((actualTotals[r.staff_id] || 0) + n.actualHours);
    });
    if (!Object.keys(totals).length) return { ok:false, message:'ยังไม่มี OT Pending ที่อนุมัติแล้วในรอบเบิกนี้' };
    const allocated = allocateNormalizedDummyRows190(totals, month);
    if (!allocated.ok) return allocated;
    const data = allocated.rows.map(r => ({
      no: employeeCode190(r.staff_id),
      'วันที่': Number(String(r.date).slice(-2)),
      'เวลาเข้า': r.start,
      'เวลาออก': r.end
    }));
    const staffTotals = Object.entries(totals).sort((a,b) => staffNick(a[0]).localeCompare(staffNick(b[0]), 'th')).map(([staffId, hrHours]) => ({
      no: employeeCode190(staffId),
      'ชื่อ': staffDisplay190(staffId),
      'ชั่วโมงจริงรวม': actualTotals[staffId] || 0,
      'ชั่วโมงเบิก HR รวม': hrHours
    }));
    return { ok:true, data, allocated, totals, actualTotals, sourceRows, summaryRows:exportSummaryRows190(sourceRows), staffTotals };
  }
  function claimSqlErrorText190(err){
    const msg = String(err?.message || err || '');
    if (/claim_status|claim_batch_id|claimed_at|claimed_by|column|schema cache/i.test(msg)) return 'ฐานข้อมูลยังไม่มีคอลัมน์ Claim History กรุณารันไฟล์ supabase_v181_ot_claim_history.sql ใน Supabase SQL Editor ก่อนใช้งาน Export/Revert';
    return msg || 'อัปเดตสถานะการเบิกไม่สำเร็จ';
  }
  function createClaimBatchId190(){
    const d = new Date();
    return `${d.getFullYear()}${pad190(d.getMonth()+1)}${pad190(d.getDate())}-${pad190(d.getHours())}${pad190(d.getMinutes())}${pad190(d.getSeconds())}`;
  }
  async function markOtClaimed190(ids, batchId){
    const payload = { claim_status:'Claimed', claim_batch_id:batchId, claimed_at:new Date().toISOString(), claimed_by:currentStaffId() };
    const res = await sb.from('ot_requests').update(payload).in('id', ids);
    if (res.error) throw new Error(claimSqlErrorText190(res.error));
    return res;
  }
  async function exportHrNormalizedExcel190(){
    if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น', { tone:'error' });
    if (typeof XLSX === 'undefined') return showToast('ไม่พบไลบรารี XLSX สำหรับ Export Excel', { tone:'error' });
    const month = reportMonth190();
    const result = buildHrNormalizedExportRows190(month);
    if (!result.ok) return showToast(result.message, { tone:'error' });
    const ids = [...new Set((result.sourceRows || []).map(r => r.id).filter(Boolean))];
    if (!ids.length) return showToast('ไม่พบ ID รายการ OT สำหรับเปลี่ยนสถานะ Claim', { tone:'error' });
    const batchId = createClaimBatchId190();
    setBusy(true, 'กำลัง Export HR แบบ Normalize ชั่วโมงนักขัต');
    try {
      const ws = XLSX.utils.json_to_sheet(result.data, { header:['no','วันที่','เวลาเข้า','เวลาออก'] });
      for (let r=2; r <= result.data.length + 1; r++) {
        const cell = ws[`A${r}`];
        if (cell) { cell.t = 's'; cell.z = '@'; }
      }
      ws['!cols'] = [{ wch:12 }, { wch:8 }, { wch:12 }, { wch:12 }];
      const summary = XLSX.utils.json_to_sheet(result.summaryRows, { header:['no','ชื่อ','วันที่ OT','ประเภทเวร','กลุ่มเรท','วันนักขัตฤกษ์','ชั่วโมงจริง','เรทปกติ','เรทนักขัต','ชั่วโมงเบิก HR','เหตุผล','หมายเหตุ'] });
      summary['!cols'] = [{wch:12},{wch:16},{wch:12},{wch:12},{wch:10},{wch:14},{wch:12},{wch:10},{wch:10},{wch:14},{wch:28},{wch:42}];
      const totalSheet = XLSX.utils.json_to_sheet(result.staffTotals, { header:['no','ชื่อ','ชั่วโมงจริงรวม','ชั่วโมงเบิก HR รวม'] });
      totalSheet['!cols'] = [{wch:12},{wch:16},{wch:16},{wch:18}];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'HR_OT');
      XLSX.utils.book_append_sheet(wb, summary, 'Normalization_Summary');
      XLSX.utils.book_append_sheet(wb, totalSheet, 'Staff_Total');
      const c = result.allocated.cycle;
      XLSX.writeFile(wb, `HR_OT_NORMALIZED_${batchId}_${c.start}_to_${c.end}.xlsx`);
      await markOtClaimed190(ids, batchId);
      await loadAllData();
      renderPage();
      const actualTotal = Object.values(result.actualTotals).reduce((s,h) => s + Number(h || 0), 0);
      const hrTotal = Object.values(result.totals).reduce((s,h) => s + Number(h || 0), 0);
      showToast(`Export HR แบบ Normalize แล้ว: จริง ${formatHours190(actualTotal, 1)} ชม. → เบิก HR ${formatHours190(hrTotal, 2)} ชม. / Batch ${batchId}`);
    } catch (err) {
      console.error(`${VERSION_V190} export failed`, err);
      showToast(err.message || 'Export Excel ไม่สำเร็จ', { tone:'error' });
    } finally { setBusy(false); }
  }

  // ดักก่อน listener V181 ที่ document capture เพราะ V181 มี stopImmediatePropagation()
  window.addEventListener('click', async function(e){
    const btn = e.target?.closest?.('[data-export-ot-hr-excel-v181]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    await exportHrNormalizedExcel190();
  }, true);

  window.normalizeHours = normalizeHours;
  window.v190HrRateNormalization = { normalizeHours, otNormalizationBreakdown190, buildHrNormalizedExportRows190, exportHrNormalizedExcel190 };
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V190} loaded`);
})();

/* =========================
   V191 OT Approval RBAC + Admin Edit/Delete
   - Staff Section 3 always shows only own OT rows and never shows Admin approval buttons.
   - Admin Section 3 shows every OT row with Edit/Delete + existing approval actions.
   - Editing approved rows requires resetting approval back to pending; claimed/exported rows are protected.
   - V192 hotfix: OT edit popup submit is fully prevented from native page refresh / login redirect.
   ========================= */
(function(){
  'use strict';
  const VERSION_V191 = 'V191_OT_APPROVAL_RBAC_ADMIN_EDIT_DELETE';

  function esc191(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function normDate191(v){
    try { return normalizeDateKey(v); }
    catch (_) { return String(v || '').slice(0,10); }
  }
  function round191(v, digits=1){
    const n = Number(v || 0);
    if (!Number.isFinite(n)) return 0;
    const m = Math.pow(10, digits);
    return Math.round(n * m) / m;
  }
  function isActualAdmin191(){
    try { return typeof isActualAdmin === 'function' ? isActualAdmin() : String(state?.profile?.role || '').toLowerCase() === 'admin'; }
    catch (_) { return false; }
  }
  function isAdminMode191(){
    try { return typeof isAdmin === 'function' && isAdmin(); }
    catch (_) { return false; }
  }
  function currentSid191(){
    try { return currentStaffId(); } catch (_) { return state?.profile?.id || ''; }
  }
  function claimStatus191(row){
    const raw = row?.claim_status;
    if (raw == null || String(raw).trim() === '') return 'Pending';
    const s = String(raw).trim().toLowerCase();
    return (s === 'claimed' || s === 'เบิกแล้ว') ? 'Claimed' : 'Pending';
  }
  function isClaimed191(row){ return claimStatus191(row) === 'Claimed'; }
  function statusText191(row){ return String(row?.status || '').trim(); }
  function isApproved191(row){ return statusText191(row) === 'อนุมัติ'; }
  function isRejected191(row){
    const s = statusText191(row).replace(/\s+/g, ' ').toLowerCase();
    return ['ไม่อนุมัติ','ไม่อนุมัติแล้ว','rejected','reject','denied','not_approved','not approved'].includes(s);
  }
  function canStaffEdit191(row){
    const owner = String(row?.staff_id || '') === String(currentSid191() || '');
    return owner && !isApproved191(row) && !isClaimed191(row);
  }
  function canAdminEdit191(row){ return isAdminMode191() && !isClaimed191(row); }
  function canAdminDelete191(row){ return isAdminMode191() && !isClaimed191(row); }
  function findOtRow191(id){ return (state.otRequests || []).find(r => String(r.id) === String(id)); }
  function noteStartTime191(note){
    const m = String(note || '').match(/เวลาเริ่ม\s*([0-2]?\d:[0-5]\d)/);
    return m ? m[1] : '';
  }
  function noteEndDate191(note){
    const m = String(note || '').match(/วันที่สิ้นสุด\s*(\d{4}-\d{2}-\d{2})/);
    return m ? normDate191(m[1]) : '';
  }
  function explicitHours191(row){
    const field = Number(row?.manual_hours ?? row?.requested_hours ?? row?.hours ?? NaN);
    if (Number.isFinite(field) && field > 0) return field;
    const raw = `${row?.note || ''} ${row?.reason || ''}`;
    const token = raw.match(/HR_HOURS\s*=\s*(\d+(?:\.\d+)?)/i);
    if (token) return Number(token[1]);
    const th = raw.match(/(?:จำนวนเวลา\s*OT|ชั่วโมงที่ต้องการเบิก|ชั่วโมงเบิก|จำนวนชั่วโมง|manual\s*hours)\s*[:=]?\s*(\d+(?:\.\d+)?)/i);
    if (th) return Number(th[1]);
    try {
      const h = Number(calcOtHours(row));
      return Number.isFinite(h) && h > 0 ? h : 0;
    } catch (_) { return 0; }
  }
  function endDate191(row){ return normDate191(row?.end_date) || noteEndDate191(row?.note) || normDate191(row?.work_date); }
  function timeText191(row){
    const sDate = normDate191(row?.work_date);
    const eDate = endDate191(row) || sDate;
    const sTime = String(row?.start_time || noteStartTime191(row?.note) || '').trim();
    const eTime = String(row?.end_time || '').trim();
    const st = sTime ? `${formatThaiDate(sDate)} ${esc191(sTime)}` : formatThaiDate(sDate);
    const et = eTime ? `${formatThaiDate(eDate)} ${esc191(eTime)}` : formatThaiDate(eDate);
    return `${st}<br><span class="muted">ถึง ${et}</span>`;
  }
  function stripGeneratedNote191(note){
    return String(note || '')
      .split('|')
      .map(x => x.trim())
      .filter(Boolean)
      .filter(x => !/^HR_HOURS\s*=/i.test(x))
      .filter(x => !/^จำนวนเวลา\s*OT\s*:?/i.test(x))
      .filter(x => !/^ชั่วโมงที่ต้องการเบิก\s*:?/i.test(x))
      .join(' | ');
  }
  function buildNote191(hours, note){
    const h = round191(hours, 2);
    const clean = stripGeneratedNote191(note);
    return [`จำนวนเวลา OT: ${h} ชั่วโมง`, clean].filter(Boolean).join(' | ');
  }
  function reasonHtml191(row){
    try {
      const helpers = window.v176OtReasonHelpers;
      if (helpers?.compactOtReasonText176) {
        const t = helpers.compactOtReasonText176(row);
        return `${esc191(t.main || '-')}${t.detail ? `<br><span class="muted">${esc191(t.detail)}</span>` : ''}`;
      }
    } catch (_) {}
    return `${esc191(row?.reason || '-')}${row?.note ? `<br><span class="muted">${esc191(row.note)}</span>` : ''}`;
  }
  function statusBadge191(row){
    const s = row?.status || '-';
    const status = badge(s, s === 'อนุมัติ' ? 'green' : s === 'ไม่อนุมัติ' ? 'red' : s === 'ส่งกลับแก้ไข' ? 'orange' : 'black');
    return `${status}${isClaimed191(row) ? '<br><span class="badge yellow">Exported</span>' : ''}`;
  }
  function hourCells191(row){
    const actual = round191(explicitHours191(row), 1);
    let hr = actual;
    let breakdown = null;
    try {
      const n = window.v190HrRateNormalization?.otNormalizationBreakdown190?.(row);
      if (n && Number.isFinite(Number(n.hrHours))) { hr = Number(n.hrHours); breakdown = n; }
    } catch (_) {}
    const changed = Math.abs(Number(hr || 0) - Number(actual || 0)) > 0.004;
    const changedLabel = breakdown?.helperInfo
      ? 'แปลงตามเรทช่องที่ลงชื่อ'
      : breakdown?.tradeInfo
        ? 'แปลงตามเรทที่ซื้อ'
        : 'Normalize';
    const changedTone = breakdown?.helperInfo ? 'blue' : breakdown?.tradeInfo ? 'purple' : 'yellow';
    return {
      actual:`<b>${round191(actual, 1).toFixed(1)}</b>`,
      hr:`<b>${round191(hr, 2).toFixed(2)}</b>${changed ? `<br><span class="badge ${changedTone}">${changedLabel}</span>` : ''}`,
      mobile:`<b>ชั่วโมงจริง:</b> ${round191(actual, 1).toFixed(1)}<br><b>ชั่วโมงเบิก HR:</b> ${round191(hr, 2).toFixed(2)}${changed ? ` <span class="badge ${changedTone}">${changedLabel}</span>` : ''}`
    };
  }
  function statusActions191(row){
    if (!Array.isArray(OT_STATUSES)) return '';
    return `<div class="actions v191-status-actions">${OT_STATUSES.filter(s => s !== 'รออนุมัติ').map(s => `<button class="tiny-btn" type="button" data-ot-status="${esc191(row.id)}|${esc191(s)}">${esc191(s)}</button>`).join('')}</div>`;
  }
  function adminActionButtons191(row){
    const editDisabled = canAdminEdit191(row) ? '' : 'disabled';
    const deleteDisabled = canAdminDelete191(row) ? '' : 'disabled';
    const guardTitle = isClaimed191(row) ? 'รายการนี้ Export HR แล้ว ห้ามแก้ไข/ลบ' : 'แก้ไขรายการ OT';
    return `<div class="actions v191-ot-actions">
      <button class="tiny-btn icon-btn" type="button" data-edit-ot="${esc191(row.id)}" ${editDisabled} title="${esc191(guardTitle)}">✏️</button>
      <button class="tiny-btn icon-btn danger" type="button" data-delete-ot-admin="${esc191(row.id)}" ${deleteDisabled} title="${isClaimed191(row) ? 'รายการนี้ Export HR แล้ว ห้ามลบ' : 'ลบรายการ OT'}">🗑️</button>
      ${statusActions191(row)}
    </div>`;
  }
  function staffActionButtons191(row){
    const buttons = [];
    if (canStaffEdit191(row)) buttons.push(`<button class="tiny-btn" type="button" data-edit-ot="${esc191(row.id)}">แก้ไข</button>`);
    if (isRejected191(row) && String(row?.staff_id || '') === String(currentSid191() || '')) buttons.push(`<button class="tiny-btn danger" type="button" data-delete-rejected-ot="${esc191(row.id)}">ลบ</button>`);
    return buttons.length ? `<div class="actions v191-ot-actions">${buttons.join('')}</div>` : '-';
  }
  function actionButtons191(row){ return isAdminMode191() ? adminActionButtons191(row) : staffActionButtons191(row); }
  function visibleRows191(rows){
    const source = Array.isArray(rows) ? rows : (state.otRequests || []);
    const currentId = currentSid191();
    const base = isAdminMode191()
      ? (typeof filteredOtRows === 'function' ? filteredOtRows(source) : source)
      : source.filter(r => String(r?.staff_id || '') === String(currentId || ''));
    return base.slice().sort((a,b) => normDate191(b?.work_date).localeCompare(normDate191(a?.work_date)) || String(b?.created_at || '').localeCompare(String(a?.created_at || '')));
  }

  const previousRenderOtTableV191 = window.renderOtTable || (typeof renderOtTable === 'function' ? renderOtTable : null);
  window.renderOtTable = renderOtTable = function renderOtTableV191(rows){
    try {
      const visible = visibleRows191(rows);
      const filters = isAdminMode191() ? (typeof renderOtFilters === 'function' ? renderOtFilters() : '') : '';
      if (!visible.length) return filters + empty(isAdminMode191() ? 'ยังไม่มีรายการ OT ตามตัวกรองนี้' : 'ยังไม่มีรายการ OT ของฉัน');
      const tableRows = visible.map(r => {
        const h = hourCells191(r);
        return `<tr><td>${staffPill(r.staff_id)}</td><td>${timeText191(r)}</td><td>${reasonHtml191(r)}</td><td>${h.actual}</td><td>${h.hr}</td><td>${statusBadge191(r)}</td><td>${actionButtons191(r)}</td></tr>`;
      }).join('');
      const table = `<div class="table-wrap ot-desktop-table v190-ot-table v191-ot-table"><table><thead><tr><th>ชื่อ</th><th>ช่วงเวลาทำงาน</th><th>เหตุผล</th><th>ชั่วโมงจริง</th><th>ชั่วโมงเบิก HR</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>${tableRows}</tbody></table></div>`;
      const cards = `<div class="mobile-cards ot-mobile-cards v190-ot-cards v191-ot-cards">${visible.map(r => {
        const h = hourCells191(r);
        const actions = actionButtons191(r);
        return `<div class="mobile-card"><div class="mobile-day-head">${staffPill(r.staff_id)}${statusBadge191(r)}</div><div><b>ช่วงเวลาทำงาน</b><br>${timeText191(r)}</div><div><b>เหตุผล:</b> ${reasonHtml191(r)}</div><div>${h.mobile}</div>${actions !== '-' ? actions : ''}</div>`;
      }).join('')}</div>`;
      return filters + table + cards;
    } catch (err) {
      console.warn(`${VERSION_V191} renderOtTable fallback`, err);
      return previousRenderOtTableV191 ? previousRenderOtTableV191(rows) : empty('แสดงตาราง OT ไม่สำเร็จ');
    }
  };

  const previousLoadAllDataV191 = window.loadAllData || (typeof loadAllData === 'function' ? loadAllData : null);
  if (previousLoadAllDataV191) {
    window.loadAllData = loadAllData = async function loadAllDataV191(){
      await previousLoadAllDataV191.apply(this, arguments);
      if (!state?.profile || !sb || isActualAdmin191()) return;
      const sid = currentSid191();
      if (!sid) return;
      try {
        const res = await sb.from('ot_requests').select('*').eq('staff_id', sid).order('work_date', { ascending:false });
        if (!res.error) state.otRequests = res.data || [];
      } catch (err) {
        console.warn(`${VERSION_V191}: staff-only OT fetch failed; render filter still protects UI`, err);
      }
    };
  }

  function staffOptions191(selectedId){
    const list = (state.staff || []).filter(s => {
      const activeOk = Object.prototype.hasOwnProperty.call(s, 'active') ? (s.active === true || String(s.active).toLowerCase() === 'true') : (s.is_active !== false && String(s.is_active).toLowerCase() !== 'false');
      return activeOk;
    });
    let ordered = list;
    try { ordered = orderedStaff(list); } catch (_) { ordered = list.sort((a,b) => String(a.nickname || '').localeCompare(String(b.nickname || ''), 'th')); }
    return ordered.map(s => `<option value="${esc191(s.id)}" ${String(s.id)===String(selectedId)?'selected':''}>${esc191(s.nickname || s.full_name || s.email || s.id)}</option>`).join('');
  }
  function modalNotice191(row){
    if (isClaimed191(row)) return `<div class="notice error-notice compact"><b>รายการนี้ Export HR แล้ว</b><br>ระบบล็อกไม่ให้แก้ไข/ลบ เพื่อไม่ให้ยอดเบิก HR เพี้ยน ต้อง Revert Claim History ก่อนจึงจะแก้ได้</div>`;
    if (isApproved191(row)) return `<div class="notice soft-notice compact"><b>รายการนี้อนุมัติแล้ว</b><br>หากแก้ไข ระบบจะปรับสถานะกลับเป็น “รออนุมัติ” เพื่อให้ตรวจซ้ำก่อนนำไปเบิก HR</div>`;
    return '';
  }
  function hoursFromDateTime191(form){
    const sDate = normDate191(form.querySelector('[name="work_date"]')?.value);
    let eDate = normDate191(form.querySelector('[name="end_date"]')?.value) || sDate;
    const sTime = form.querySelector('[name="start_time"]')?.value || '';
    const eTime = form.querySelector('[name="end_time"]')?.value || '';
    if (!sDate || !sTime || !eTime) return 0;
    const start = new Date(`${sDate}T${sTime.length === 5 ? `${sTime}:00` : sTime}`);
    let end = new Date(`${eDate}T${eTime.length === 5 ? `${eTime}:00` : eTime}`);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return 0;
    if (end <= start) {
      const d = new Date(start.getTime());
      d.setDate(d.getDate() + 1);
      eDate = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const endDateInput = form.querySelector('[name="end_date"]');
      if (endDateInput) endDateInput.value = eDate;
      end = new Date(`${eDate}T${eTime.length === 5 ? `${eTime}:00` : eTime}`);
    }
    const h = (end - start) / 36e5;
    return Number.isFinite(h) && h > 0 ? round191(h, 2) : 0;
  }
  function syncEditHours191(form){
    if (!form) return;
    const auto = hoursFromDateTime191(form);
    const input = form.querySelector('[name="requested_hours"]');
    const hint = form.querySelector('[data-v191-hours-hint]');
    if (auto > 0 && input && (!input.dataset.userEdited || input.value === '' || Number(input.value) === Number(input.dataset.lastAuto || NaN))) {
      input.value = String(auto);
      input.dataset.lastAuto = String(auto);
    }
    if (hint) hint.textContent = auto > 0 ? `คำนวณจากช่วงเวลาได้ ${auto} ชั่วโมง` : 'กรอกจำนวนชั่วโมงเองได้ หากเป็นรายการปรับยอดเบิก';
  }
  function openEditOtModal191(id){
    const row = findOtRow191(id);
    if (!row) return showToast('ไม่พบรายการ OT นี้ กรุณารีเฟรชหน้าอีกครั้ง', { tone:'error' });
    const admin = isAdminMode191();
    if (!admin && !canStaffEdit191(row)) return showToast('แก้ไขได้เฉพาะรายการของตัวเองที่ยังไม่อนุมัติ', { tone:'error' });
    if (admin && isClaimed191(row)) return showToast('รายการนี้ Export HR แล้ว ต้อง Revert Claim History ก่อนแก้ไข', { tone:'error' });
    const disabled = isClaimed191(row) ? 'disabled' : '';
    const workDate = normDate191(row.work_date) || todayStr();
    const eDate = endDate191(row) || workDate;
    const startTime = String(row.start_time || noteStartTime191(row.note) || '00:00').slice(0,5);
    const endTime = String(row.end_time || '00:00').slice(0,5);
    const hours = explicitHours191(row);
    const note = stripGeneratedNote191(row.note || '');
    const staffField = admin
      ? `<label>ชื่อผู้ขอ <select name="staff_id" ${disabled} required>${staffOptions191(row.staff_id)}</select></label>`
      : `<label>ชื่อผู้ขอ <input value="${esc191(staffNick(row.staff_id))}" disabled><input type="hidden" name="staff_id" value="${esc191(row.staff_id)}"></label>`;
    const approvedGuard = isApproved191(row) && !isClaimed191(row)
      ? `<label class="wide v191-approval-reset"><input type="checkbox" name="reset_approval" required> ยืนยันให้ระบบปรับสถานะกลับเป็น “รออนุมัติ” หลังบันทึกการแก้ไข</label>`
      : '';
    showModal(`<div class="v191-ot-edit-modal">
      <h2>แก้ไขรายการ OT</h2>
      ${modalNotice191(row)}
      <form id="otEditFormV191" class="form-grid compact-form" action="javascript:void(0)" onsubmit="return false;">
        <input type="hidden" name="id" value="${esc191(row.id)}">
        ${staffField}
        <label>วันที่เริ่ม/วันที่ทำ OT <input name="work_date" type="date" value="${esc191(workDate)}" ${disabled} required></label>
        <label>เวลาเริ่ม <input name="start_time" type="time" value="${esc191(startTime)}" ${disabled}></label>
        <label>วันที่สิ้นสุด <input name="end_date" type="date" value="${esc191(eDate)}" ${disabled}></label>
        <label>เวลาสิ้นสุด <input name="end_time" type="time" value="${esc191(endTime)}" ${disabled}></label>
        <label>จำนวนชั่วโมงจริง <input name="requested_hours" type="number" min="0" max="240" step="0.01" value="${esc191(hours || '')}" ${disabled} required><span class="hint" data-v191-hours-hint></span></label>
        <label class="wide">เหตุผล <textarea name="reason" rows="3" ${disabled} required>${esc191(row.reason || '')}</textarea></label>
        <label class="wide">รายละเอียด/หมายเหตุ <textarea name="note" rows="3" ${disabled} placeholder="เช่น ลงย้อนหลังแทนน้อง / รอเทียบ LIS">${esc191(note)}</textarea></label>
        ${approvedGuard}
        <div class="actions wide modal-form-actions"><button type="button" class="ghost-btn" onclick="closeModal()">ยกเลิก</button>${isClaimed191(row) ? '' : '<button class="primary-btn" type="button" data-save-ot-edit-v191>บันทึกการแก้ไข</button>'}</div>
      </form>
    </div>`, { large:true, className:'modal-ot-edit-v193' });
    setTimeout(() => syncEditHours191(document.getElementById('otEditFormV191')), 30);
  }
  async function ensureActiveSession191(){
    try {
      if (!sb?.auth?.getSession) return;
      const { data, error } = await sb.auth.getSession();
      if (error) throw error;
      const session = data?.session || null;
      if (!session?.access_token) throw new Error('Session หมดอายุ กรุณาบันทึกงานค้างไว้แล้วเข้าสู่ระบบใหม่');
      state.session = session;
      if (session.user && state.user !== session.user) state.user = session.user;
    } catch (err) {
      throw new Error(err?.message || 'ตรวจสอบ Session ไม่สำเร็จ');
    }
  }
  async function updateOtWithFallback191(id, payload){
    const attempts = [];
    attempts.push({ ...payload });
    const noEnd = { ...payload }; delete noEnd.end_date; attempts.push(noEnd);
    const noStart = { ...payload }; delete noStart.start_time; delete noStart.end_date; attempts.push(noStart);
    let lastError = null;
    for (const p of attempts) {
      const res = await sb.from('ot_requests').update(p).eq('id', id).select('id').maybeSingle();
      if (!res.error) return res;
      lastError = res.error;
      if (!/end_date|start_time|column|schema cache/i.test(String(res.error?.message || ''))) break;
    }
    throw lastError || new Error('บันทึกการแก้ไข OT ไม่สำเร็จ');
  }
  async function saveEditOt191(form){
    const fd = new FormData(form);
    const id = String(fd.get('id') || '').trim();
    const row = findOtRow191(id);
    if (!row) return showToast('ไม่พบรายการ OT นี้ กรุณารีเฟรชหน้าอีกครั้ง', { tone:'error' });
    const admin = isAdminMode191();
    if (!admin && !canStaffEdit191(row)) return showToast('แก้ไขได้เฉพาะรายการของตัวเองที่ยังไม่อนุมัติ', { tone:'error' });
    if (isClaimed191(row)) return showToast('รายการนี้ Export HR แล้ว ต้อง Revert Claim History ก่อนแก้ไข', { tone:'error' });
    if (isApproved191(row) && fd.get('reset_approval') !== 'on') return showToast('กรุณายืนยันการปรับสถานะกลับเป็นรออนุมัติ', { tone:'error' });
    const staffId = admin ? String(fd.get('staff_id') || '').trim() : String(row.staff_id || '');
    const workDate = normDate191(fd.get('work_date'));
    const endDate = normDate191(fd.get('end_date')) || workDate;
    const startTime = String(fd.get('start_time') || '').trim();
    const endTime = String(fd.get('end_time') || '').trim();
    const hours = Number(fd.get('requested_hours'));
    const reason = String(fd.get('reason') || '').trim();
    const noteText = String(fd.get('note') || '').trim();
    // V591: persist the Admin-selected OT rate in the same atomic save as the OT edit.
    // Do not rely on a later click/timer patch: V221 may normalize attendance rows immediately.
    const rateElV591 = form.querySelector('[name="rate_type_v479"]');
    const oldRateMatchV591 = String(`${row?.note || ''} ${row?.device || ''}`).match(/\[OT_RATE_TYPE=(MT|CLERK)\]/i);
    const rateOverrideV591 = rateElV591
      ? (String(rateElV591.value || 'MT').toUpperCase() === 'CLERK' ? 'CLERK' : 'MT')
      : (oldRateMatchV591 ? String(oldRateMatchV591[1]).toUpperCase() : '');
    const stripRateV591 = (value) => String(value || '').replace(/\[OT_RATE_TYPE=(MT|CLERK)\]/ig, '').replace(/^\s*\|\s*|\s*\|\s*$/g, '').trim();
    const noteCoreV591 = stripRateV591(noteText);
    const savedNoteTextV591 = rateOverrideV591 ? `[OT_RATE_TYPE=${rateOverrideV591}]${noteCoreV591 ? ` | ${noteCoreV591}` : ''}` : noteText;
    const deviceCoreV591 = stripRateV591(row?.device || '');
    const savedDeviceV591 = rateOverrideV591 ? `[OT_RATE_TYPE=${rateOverrideV591}]${deviceCoreV591 ? ` | ${deviceCoreV591}` : ''}` : String(row?.device || '');
    if (!staffId) return showToast('กรุณาเลือกชื่อผู้ขอ', { tone:'error' });
    if (!workDate) return showToast('กรุณาระบุวันที่ทำ OT', { tone:'error' });
    if (!Number.isFinite(hours) || hours < 0) return showToast('กรุณาระบุจำนวนชั่วโมงให้ถูกต้อง', { tone:'error' });
    if (!reason) return showToast('กรุณาระบุเหตุผล', { tone:'error' });
    const payload = {
      staff_id: staffId,
      work_date: workDate,
      start_time: startTime || null,
      end_date: endDate || workDate,
      end_time: endTime || null,
      reason,
      note: buildNote191(hours, savedNoteTextV591),
      device: `${savedDeviceV591}${savedDeviceV591 ? ' | ' : ''}edited ${VERSION_V191} by ${staffNick(currentSid191())}`.slice(0,250)
    };
    if (!admin || isApproved191(row) || isRejected191(row) || statusText191(row) === 'ส่งกลับแก้ไข') {
      payload.status = 'รออนุมัติ';
      payload.reviewed_by = null;
      payload.reviewed_at = null;
    }
    const pageBeforeSave = state?.page || 'ot';
    setBusy(true, 'กำลังบันทึกการแก้ไข OT');
    try {
      await ensureActiveSession191();
      await updateOtWithFallback191(id, payload);
      try { window.alert('บันทึกสำเร็จ'); } catch (_) {}
      closeModal();
      await loadAllData();
      state.page = pageBeforeSave;
      renderPage();
    } catch (err) {
      const msg = String(err?.message || err || '');
      const friendly = /row-level security|permission/i.test(msg)
        ? 'สิทธิ์ฐานข้อมูลยังไม่อนุญาตให้แก้ไข OT กรุณารันไฟล์ supabase_v191_ot_admin_rbac.sql ใน Supabase SQL Editor'
        : msg;
      showToast(friendly, { tone:'error' });
    } finally { setBusy(false); }
  }
  async function deleteAdminOt191(id){
    if (!isAdminMode191()) return showToast('เฉพาะ Admin เท่านั้น', { tone:'error' });
    const row = findOtRow191(id);
    if (!row) return showToast('ไม่พบรายการ OT นี้ กรุณารีเฟรชหน้าอีกครั้ง', { tone:'error' });
    if (isClaimed191(row)) return showToast('รายการนี้ Export HR แล้ว ต้อง Revert Claim History ก่อนลบ', { tone:'error' });
    const msg = isApproved191(row)
      ? `รายการ OT ของ ${staffNick(row.staff_id)} วันที่ ${formatThaiDate(normDate191(row.work_date))} อนุมัติแล้ว หากลบ ยอด Pending สำหรับเบิก HR จะเปลี่ยน ต้องการลบจริงหรือไม่?`
      : `ลบรายการ OT ของ ${staffNick(row.staff_id)} วันที่ ${formatThaiDate(normDate191(row.work_date))} ใช่หรือไม่?`;
    const ok = await confirmDialog(msg, isApproved191(row) ? 'ยืนยันลบรายการที่อนุมัติแล้ว' : 'ยืนยันลบรายการ OT');
    if (!ok) return;
    setBusy(true, 'กำลังลบรายการ OT');
    try {
      const res = await sb.from('ot_requests').delete().eq('id', id);
      if (res.error) throw res.error;
      await loadAllData();
      renderPage();
      showToast('ลบรายการ OT แล้ว');
    } catch (err) {
      const msg2 = String(err?.message || err || '');
      const friendly = /row-level security|permission/i.test(msg2)
        ? 'สิทธิ์ฐานข้อมูลยังไม่อนุญาตให้ Admin ลบ OT กรุณารันไฟล์ supabase_v191_ot_admin_rbac.sql ใน Supabase SQL Editor'
        : msg2;
      showToast(friendly, { tone:'error' });
    } finally { setBusy(false); }
  }

  window.openEditModal = window.openEditOtModal = openEditOtModal191;

  document.addEventListener('click', async function(e){
    const saveBtn = e.target?.closest?.('[data-save-ot-edit-v191]');
    if (saveBtn) {
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      const form = saveBtn.closest('#otEditFormV191');
      if (!form) return showToast('ไม่พบฟอร์มแก้ไข OT กรุณาปิด Popup แล้วเปิดใหม่', { tone:'error' });
      if (typeof form.reportValidity === 'function' && !form.reportValidity()) return;
      await saveEditOt191(form);
      return;
    }
    const editBtn = e.target?.closest?.('[data-edit-ot]');
    if (editBtn) {
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      openEditOtModal191(editBtn.getAttribute('data-edit-ot'));
      return;
    }
    const delBtn = e.target?.closest?.('[data-delete-ot-admin]');
    if (delBtn) {
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      await deleteAdminOt191(delBtn.getAttribute('data-delete-ot-admin'));
      return;
    }
  }, true);

  document.addEventListener('submit', async function(e){
    if (e.target?.id !== 'otEditFormV191') return;
    e.preventDefault(); e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    await saveEditOt191(e.target);
  }, true);

  document.addEventListener('input', function(e){
    const form = e.target?.closest?.('#otEditFormV191');
    if (!form) return;
    if (e.target.name === 'requested_hours') e.target.dataset.userEdited = '1';
    if (['work_date','start_time','end_date','end_time'].includes(e.target.name)) syncEditHours191(form);
  }, true);
  document.addEventListener('change', function(e){
    const form = e.target?.closest?.('#otEditFormV191');
    if (form && ['work_date','start_time','end_date','end_time'].includes(e.target.name)) syncEditHours191(form);
  }, true);

  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V191} loaded`);
})();

/* =========================================================
   V201 Mobile UI patch
   - Calendar กลางบนมือถือแสดงเป็น Grid 7 วันเต็มจอทันที ไม่เป็น list/column และไม่ต้องเลื่อนแนวนอน
   - จำกัดจำนวนรายการใน cell มือถือให้กระชับ พร้อม +จำนวนรายการที่เหลือ และยังแตะ cell เพื่อดู popup รายละเอียดได้เหมือนเดิม
   ========================================================= */
(function(){
  const VERSION_V201 = 'V201_MOBILE_CALENDAR_BALANCE_SCROLL';
  const DUTY_ORDER_V201 = ['ชบด1','ชบด2','ชบด3','ช4','ช3A','ช3B','ช9-เคิก','ช9-MT','ช9'];
  function dutySortV201(e) {
    if (!e || e.type !== 'duty') return 999;
    const code = String(e.raw?.duty_code || '').trim();
    const idx = DUTY_ORDER_V201.findIndex(x => code === x || code.startsWith(x));
    return idx < 0 ? 998 : idx;
  }
  function calendarSortV201(a, b) {
    const da = dutySortV201(a);
    const db = dutySortV201(b);
    if (da !== db) return da - db;
    const typeOrder = { duty: 1, holiday: 2, training: 3, meeting: 4, outing: 5, standard: 6, code: 7, activity: 8 };
    return (typeOrder[a?.type] || 50) - (typeOrder[b?.type] || 50);
  }
  window.renderCalendarMonth = renderCalendarMonth = function renderCalendarMonthV201() {
    const events = collectCalendarEvents();
    const d = new Date(state.calendarDate.getFullYear(), state.calendarDate.getMonth(), 1);
    const first = new Date(d);
    first.setDate(1 - first.getDay());
    const mobile = typeof window !== 'undefined' && window.innerWidth <= 820;
    const visibleLimit = mobile ? 3 : 5;
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const cur = new Date(first);
      cur.setDate(first.getDate() + i);
      const ds = toDateInput(cur);
      const dayEvents = events.filter(e => e.date === ds).sort(calendarSortV201);
      const shown = dayEvents.slice(0, visibleLimit);
      cells.push(`<button type="button" class="calendar-cell calendar-card-cell ${cur.getMonth() !== state.calendarDate.getMonth() ? 'other-month' : ''} ${ds === todayStr() ? 'today' : ''}" data-day-detail="${ds}">
        <div class="day-num"><span>${cur.getDate()}</span><span class="tiny-btn fake-btn">ดู</span></div>
        ${shown.map(e => `<span class="event-pill event-${e.type}" style="background:${calendarEventColor(e)};color:${textColorFor(calendarEventColor(e))}">${escapeHtml(e.title)}</span>`).join('')}
        ${dayEvents.length > visibleLimit ? `<span class="hint">+${dayEvents.length - visibleLimit} รายการ</span>` : ''}
      </button>`);
    }
    return `<div class="calendar-grid calendar-card-grid ${mobile ? 'calendar-mobile-seven' : ''}">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x => `<div class="calendar-dayname">${x}</div>`).join('')}${cells.join('')}</div>`;
  };
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V201} loaded`);
})();


/* V202 Leave/No-duty cancellation approval workflow */
(function(){
  const VERSION_V202 = 'V202_LEAVE_CANCEL_APPROVAL';
  try {
    window.leaveStatusText = leaveStatusText;
    window.isLeaveCancellationStatus = isLeaveCancellationStatus;
    window.isLeaveFinalInactive = isLeaveFinalInactive;
    window.isLeaveEffective = isLeaveEffective;
    window.approveCancelLeave = approveCancelLeave;
    window.rejectCancelLeave = rejectCancelLeave;
    window.renderLeaveActions = renderLeaveActions;
    window.activeLeaveRecordOn = activeLeaveRecordOn;
  } catch (_) {}
  window.cnmiPerf.bootLog("app-v545.js",`[${VERSION_V202}] leave/no-duty cancellation approve/reject buttons loaded`);
})();

/* V203 Dynamic Thai fiscal year logic for Leave + Calendar */
(function(){
  const VERSION_V203 = 'V203_DYNAMIC_FISCAL_YEAR_LEAVE_CALENDAR';

  function pad2V203(n) { return String(n).padStart(2, '0'); }

  function parseLocalDateV203(value) {
    if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate());
    const text = String(value || '').slice(0, 10);
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (!Number.isFinite(y) || !Number.isFinite(mo) || !Number.isFinite(d)) return null;
    const out = new Date(y, mo - 1, d);
    if (out.getFullYear() !== y || out.getMonth() !== mo - 1 || out.getDate() !== d) return null;
    return out;
  }

  function dateKeyV203(value) {
    const d = parseLocalDateV203(value);
    if (!d) return '';
    return `${d.getFullYear()}-${pad2V203(d.getMonth() + 1)}-${pad2V203(d.getDate())}`;
  }

  function thaiDateSlashV203(value) {
    const d = parseLocalDateV203(value);
    if (!d) return '-';
    return `${pad2V203(d.getDate())}/${pad2V203(d.getMonth() + 1)}/${d.getFullYear() + 543}`;
  }

  function getThaiFiscalYearInfoV203(baseDate) {
    const base = parseLocalDateV203(baseDate || new Date()) || new Date();
    const ceYear = base.getFullYear();
    const month = base.getMonth() + 1;
    const currentFiscalYearCE = month >= 10 ? ceYear + 1 : ceYear;
    const nextFiscalYearCE = currentFiscalYearCE + 1;
    const currentStart = `${currentFiscalYearCE - 1}-10-01`;
    const currentEnd = `${currentFiscalYearCE}-09-30`;
    const nextStart = `${nextFiscalYearCE - 1}-10-01`;
    const nextEnd = `${nextFiscalYearCE}-09-30`;
    return {
      currentFiscalYearCE,
      nextFiscalYearCE,
      currentFiscalYearBE: currentFiscalYearCE + 543,
      nextFiscalYearBE: nextFiscalYearCE + 543,
      currentFiscalYear: currentFiscalYearCE + 543,
      nextFiscalYear: nextFiscalYearCE + 543,
      currentStart,
      currentEnd,
      nextStart,
      nextEnd,
      calendarQueryStart: currentStart,
      calendarQueryEnd: nextEnd,
      maxLeaveDate: nextEnd,
      maxLeaveDateThai: thaiDateSlashV203(nextEnd)
    };
  }

  function fiscalLimitMessageV203(info) {
    return `ไม่สามารถบันทึกการลาเกินวันที่ ${info.maxLeaveDateThai} ซึ่งเป็นวันสิ้นสุดของปีงบประมาณถัดไปได้`;
  }

  function addOrReplaceAttrV203(tag, attrName, attrValue) {
    const attr = `${attrName}="${String(attrValue).replace(/"/g, '&quot;')}"`;
    const re = new RegExp(`\\s${attrName}="[^"]*"`, 'i');
    if (re.test(tag)) return tag.replace(re, ` ${attr}`);
    return tag.replace(/>$/, ` ${attr}>`);
  }

  function applyFiscalMaxToLeaveFormHtmlV203(html) {
    const info = getThaiFiscalYearInfoV203();
    let out = String(html || '');
    out = out.replace(/<input\s+name="start_date"\s+type="date"[^>]*>/i, tag => addOrReplaceAttrV203(tag, 'max', info.maxLeaveDate));
    out = out.replace(/<input\s+name="end_date"\s+type="date"[^>]*>/i, tag => addOrReplaceAttrV203(tag, 'max', info.maxLeaveDate));
    if (!out.includes('data-v203-fiscal-leave-note')) {
      const note = `<div class="notice soft-notice wide" data-v203-fiscal-leave-note>ระบบเปิดให้บันทึกการลาถึง ${info.maxLeaveDateThai} (สิ้นปีงบประมาณ ${info.nextFiscalYearBE}) และจะปรับช่วงปีงบประมาณให้อัตโนมัติทุกวันที่ 1 ตุลาคม</div>`;
      out = out.replace(/<button class="primary-btn wide" type="submit">/i, `${note}<button class="primary-btn wide" type="submit">`);
    }
    return out;
  }

  window.getThaiFiscalYearInfo = getThaiFiscalYearInfoV203;
  window.getFiscalYearInfo = getThaiFiscalYearInfoV203;
  window.parseLocalDateKey = dateKeyV203;

  const previousRenderLeavePageV203 = window.renderLeavePage || (typeof renderLeavePage === 'function' ? renderLeavePage : null);
  if (previousRenderLeavePageV203) {
    window.renderLeavePage = renderLeavePage = function renderLeavePageV203() {
      return applyFiscalMaxToLeaveFormHtmlV203(previousRenderLeavePageV203.apply(this, arguments));
    };
  }

  function validateLeaveFiscalLimitV203(form, options = {}) {
    const info = getThaiFiscalYearInfoV203();
    const startInput = form?.querySelector?.('input[name="start_date"]');
    const endInput = form?.querySelector?.('input[name="end_date"]');
    if (startInput) startInput.max = info.maxLeaveDate;
    if (endInput) endInput.max = info.maxLeaveDate;
    const start = dateKeyV203(startInput?.value || '');
    const end = dateKeyV203(endInput?.value || '');
    const overLimit = (!!start && start > info.maxLeaveDate) || (!!end && end > info.maxLeaveDate);
    const msg = overLimit ? fiscalLimitMessageV203(info) : '';
    [startInput, endInput].forEach(input => {
      if (input && typeof input.setCustomValidity === 'function') input.setCustomValidity(msg);
    });
    if (overLimit && options.toast !== false && typeof showToast === 'function') showToast(msg);
    return !overLimit;
  }

  const previousSaveLeaveV203 = window.saveLeave || (typeof saveLeave === 'function' ? saveLeave : null);
  if (previousSaveLeaveV203) {
    window.saveLeave = saveLeave = async function saveLeaveV203(form) {
      if (!validateLeaveFiscalLimitV203(form, { toast: true })) return;
      return previousSaveLeaveV203.apply(this, arguments);
    };
  }

  document.addEventListener('change', function(e){
    const form = e.target?.closest?.('#leaveForm');
    if (!form || !['start_date', 'end_date'].includes(e.target?.name)) return;
    validateLeaveFiscalLimitV203(form, { toast: true });
  }, true);

  document.addEventListener('input', function(e){
    const form = e.target?.closest?.('#leaveForm');
    if (!form || !['start_date', 'end_date'].includes(e.target?.name)) return;
    validateLeaveFiscalLimitV203(form, { toast: false });
  }, true);

  async function queryCalendarFiscalWindowV203() {
    if (!state?.profile || !sb) return;
    const info = getThaiFiscalYearInfoV203();
    const start = info.calendarQueryStart;
    const end = info.calendarQueryEnd;
    const startMonth = start.slice(0, 7);
    const endMonth = end.slice(0, 7);
    const requests = {
      leaves: sb.from('leave_requests').select('*').gte('end_date', start).lte('start_date', end).order('start_date', { ascending: false }),
      activities: sb.from('activity_events').select('*').gte('end_date', start).lte('start_date', end).order('start_date'),
      rosterAssignments: sb.from('roster_assignments').select('*').gte('duty_date', start).lte('duty_date', end).order('duty_date'),
      positions: sb.from('daily_positions').select('*').gte('work_date', start).lte('work_date', end).order('work_date'),
      attendance: sb.from('attendance_logs').select('*').gte('duty_date', start).lte('duty_date', end).order('duty_date', { ascending: false }),
      holidays: sb.from('public_holidays').select('*').gte('holiday_date', start).lte('holiday_date', end).order('holiday_date'),
      incharges: sb.from('monthly_incharges').select('*').gte('month_key', startMonth).lte('month_key', endMonth).order('month_key', { ascending: false }),
      positionDayStatus: sb.from('daily_position_day_status').select('*').gte('work_date', start).lte('work_date', end).order('work_date')
    };
    if (typeof isAdmin === 'function' && isAdmin()) {
      requests.hrChecks = sb.from('hr_checks').select('*').order('updated_at', { ascending: false });
    }
    const entries = Object.entries(requests);
    const results = await Promise.all(entries.map(([, req]) => req));
    results.forEach((res, idx) => {
      const key = entries[idx][0];
      if (res.error) throw new Error(`${key}: ${res.error.message}`);
      state[key] = res.data || [];
    });
    state.fiscalYearWindow = info;
  }

  const previousLoadAllDataV203 = window.loadAllData || (typeof loadAllData === 'function' ? loadAllData : null);
  if (previousLoadAllDataV203) {
    window.loadAllData = loadAllData = async function loadAllDataV203() {
      await previousLoadAllDataV203.apply(this, arguments);
      await queryCalendarFiscalWindowV203();
    };
  }

  console.info(`[${VERSION_V203}] dynamic fiscal year max leave date + fiscal calendar window loaded`, getThaiFiscalYearInfoV203());
})();

/* =========================================================
   V205 OT Summary Money + Carry Forward + Partial Sell Shift
   - สรุป OT รายเดือน: เพิ่มเงินที่ได้รับ + OT ทบไปรอบหน้า
   - คำขอขายเวร: เลือกขายเฉพาะช่วง เช้า/บ่าย/ดึก/บ่ายดึก/ดึกเช้า ได้
   - ลดความสับสน Cross-rate: เลือกขายเรท MT / เคิก / กำหนดเอง เป็นหลัก
   ========================================================= */
(function(){
  'use strict';
  const VERSION_V205 = 'V205_OT_MONEY_CARRY_PARTIAL_TRADE';

  const TRADE_PARTS_V205 = {
    full: { label:'ขายทั้งเวร', short:'ทั้งเวร', hours:null },
    morning: { label:'ขายแค่เช้า', short:'เช้า', hours:8 },
    afternoon: { label:'ขายแค่บ่าย', short:'บ่าย', hours:8 },
    night: { label:'ขายแค่ดึก', short:'ดึก', hours:8 },
    afternoon_night: { label:'ขายแค่บ่ายดึก', short:'บ่ายดึก', hours:16 },
    night_morning: { label:'ขายแค่ดึกเช้า', short:'ดึกเช้า', hours:16 }
  };

  function esc205(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function round205(value, digits=2){
    const n = Number(value || 0);
    if (!Number.isFinite(n)) return 0;
    const m = Math.pow(10, digits);
    return Math.round(n * m) / m;
  }
  function formatHours205(value, digits=2){
    const n = round205(value, digits);
    if (Math.abs(n) < 0.005) return '0';
    return Number.isInteger(n) ? String(n) : n.toFixed(digits).replace(/0+$/,'').replace(/\.$/,'');
  }
  function formatMoney205(value){
    const n = Number(value || 0);
    if (!Number.isFinite(n)) return '0 บ.';
    const rounded = Math.round(n * 100) / 100;
    return `${rounded.toLocaleString('th-TH', { minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2, maximumFractionDigits: 2 })} บ.`;
  }
  function normalizeDate205(value){
    try { return normalizeDateKey(value); }
    catch (_) { return String(value || '').slice(0, 10); }
  }
  function staffRecord205(staffId){
    try {
      return (state.staff || []).find(s => String(s.id) === String(staffId) || String(s.nickname || '').trim() === String(staffId).trim() || String(s.full_name || '').trim() === String(staffId).trim()) || null;
    } catch (_) { return null; }
  }
  function staffBaseType205(staffId){
    const s = staffRecord205(staffId);
    return String(s?.staff_type || '').trim() === 'เคิก' ? 'เคิก' : 'MT';
  }
  function staffBaseRate205(staffId){ return staffBaseType205(staffId) === 'เคิก' ? 90 : 130; }
  function otCarry205(hrHours){
    const centiHours = Math.round(Number(hrHours || 0) * 100);
    if (!Number.isFinite(centiHours) || centiHours <= 0) return 0;
    return round205((centiHours % 800) / 100, 2);
  }
  function claimStatus205(row){
    const raw = row?.claim_status;
    if (raw == null || String(raw).trim() === '') return 'Pending';
    const s = String(raw).trim().toLowerCase();
    return (s === 'claimed' || s === 'เบิกแล้ว') ? 'Claimed' : 'Pending';
  }
  function isPendingApproved205(row){ return String(row?.status || '').trim() === 'อนุมัติ' && claimStatus205(row) === 'Pending'; }
  function otBreakdown205(row){
    try {
      const n = window.v190HrRateNormalization?.otNormalizationBreakdown190?.(row);
      if (n && Number.isFinite(Number(n.hrHours))) return n;
    } catch (_) {}
    let actual = 0;
    try { actual = Number(calcOtHours(row) || 0); } catch (_) { actual = Number(row?.manual_hours || row?.hours || 0); }
    return { actualHours:round205(actual, 2), hrHours:round205(actual, 2), isHoliday:false };
  }

  window.renderOtSummary = renderOtSummary = function renderOtSummaryV205(){
    const approved = (state.otRequests || []).filter(isPendingApproved205);
    const map = {};
    approved.forEach(r => {
      const n = otBreakdown205(r);
      if (!Number.isFinite(Number(n.actualHours)) || Number(n.actualHours) <= 0) return;
      const id = r.staff_id || '-';
      map[id] = map[id] || { actual:0, hr:0, money:0, carry:0, count:0, minDate:'', maxDate:'', holidayCount:0, rate:staffBaseRate205(id), rateType:staffBaseType205(id) };
      map[id].actual = round205(map[id].actual + Number(n.actualHours || 0), 2);
      map[id].hr = round205(map[id].hr + Number(n.hrHours || 0), 2);
      map[id].count += 1;
      if (n.isHoliday) map[id].holidayCount += 1;
      const d = normalizeDate205(r.work_date);
      if (d) {
        if (!map[id].minDate || d < map[id].minDate) map[id].minDate = d;
        if (!map[id].maxDate || d > map[id].maxDate) map[id].maxDate = d;
      }
    });
    Object.keys(map).forEach(id => {
      map[id].money = round205(map[id].hr * map[id].rate, 2);
      map[id].carry = otCarry205(map[id].hr);
    });
    const rows = Object.entries(map).sort((a,b) => {
      try { return staffNick(a[0]).localeCompare(staffNick(b[0]), 'th'); }
      catch (_) { return String(a[0]).localeCompare(String(b[0]), 'th'); }
    });
    if (!rows.length) return empty('ยังไม่มี OT สถานะอนุมัติที่รอเบิก (Pending)');
    return `<div class="table-wrap v181-pending-summary v190-pending-summary v205-pending-summary"><table id="otSummaryTable"><thead><tr><th>ชื่อ</th><th>ชั่วโมงจริง Pending</th><th>ชั่วโมงเบิก HR</th><th>คำนวณเป็นเงิน</th><th>OT ทบไปรอบหน้า</th><th>จำนวนรายการ</th><th>รายการนักขัต</th><th>ช่วงวันที่ของรายการ</th><th>สถานะเบิก</th></tr></thead><tbody>${rows.map(([id,r]) => `<tr><td>${staffPill(id)}</td><td>${formatHours205(r.actual, 1)}</td><td><b>${formatHours205(r.hr, 2)}</b></td><td><b>${formatMoney205(r.money)}</b><br><span class="muted">${esc205(r.rateType)} ${r.rate} บ./ชม.</span></td><td><b>${formatHours205(r.carry, 2)}</b></td><td>${r.count}</td><td>${r.holidayCount}</td><td>${esc205(r.minDate ? `${formatThaiDate(r.minDate)} - ${formatThaiDate(r.maxDate)}` : '-')}</td><td><span class="badge yellow">Pending</span></td></tr>`).join('')}</tbody></table></div>`;
  };

  const previousNiceRoleRateLabelV205 = window.niceRoleRateLabel || (typeof niceRoleRateLabel === 'function' ? niceRoleRateLabel : null);
  window.niceRoleRateLabel = niceRoleRateLabel = function niceRoleRateLabelV205(value){
    return ({ mt:'ขายเรท MT', kerk:'ขายเรทเคิก', custom:'กำหนดจำนวนเงินเอง', receiver:'อัตโนมัติเดิม', owner:'ตามเรทเจ้าของเวรเดิม' }[value] || (previousNiceRoleRateLabelV205 ? previousNiceRoleRateLabelV205(value) : value) || '-');
  };

  window.selfPaidTradeNotice = selfPaidTradeNotice = function selfPaidTradeNoticeV205(){
    return `<div class="notice soft-notice wide"><b>เลือกช่วงขายเวรได้</b><br>ถ้าเลือก “ขายทั้งเวร” เมื่อ Admin บันทึก ระบบจะโอนเวรทั้งช่องให้ผู้รับเวรเหมือนเดิม แต่ถ้าเลือกขายเฉพาะช่วง เช่น เช้า/บ่าย/ดึก ระบบจะบันทึกเป็นรายการขายเฉพาะช่วงและไม่ย้ายเจ้าของเวรทั้งช่อง เพื่อไม่ให้ตารางเวรหลักเพี้ยน</div>`;
  };

  function assignmentFullHours205(assignment){
    if (!assignment) return 0;
    try {
      const h = Number(shiftPaymentHoursForCode(assignment.duty_date, assignment.duty_code));
      if (Number.isFinite(h) && h > 0) return h;
    } catch (_) {}
    try {
      const h = Number(dutyHoursForCode(assignment.duty_date, assignment.duty_code));
      if (Number.isFinite(h) && h > 0) return h;
    } catch (_) {}
    return 0;
  }
  function tradePartFromNote205(note){
    const m = String(note || '').match(/\[SELL_PART=([a-z_]+)\]/i);
    const key = m ? String(m[1]).toLowerCase() : 'full';
    return TRADE_PARTS_V205[key] ? key : 'full';
  }
  function tradePartHours205(part, assignment){
    const full = assignmentFullHours205(assignment);
    const cfg = TRADE_PARTS_V205[part] || TRADE_PARTS_V205.full;
    if (part === 'full') return full || 0;
    const requested = Number(cfg.hours || 0);
    return full > 0 ? Math.min(requested, full) : requested;
  }
  function tradePartLabel205(part, assignment){
    const key = TRADE_PARTS_V205[part] ? part : 'full';
    return `${TRADE_PARTS_V205[key].label} (${formatHours205(tradePartHours205(key, assignment), 1)} ชม.)`;
  }
  function stripTradeMarkers205(note){
    return String(note || '')
      .replace(/\s*\[SELL_PART=[a-z_]+\]\s*/ig, ' ')
      .replace(/\s*\[SELL_HOURS=\d+(?:\.\d+)?\]\s*/ig, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
  function buildTradeNote205(part, assignment, note){
    const clean = stripTradeMarkers205(note);
    const marker = `[SELL_PART=${part}] [SELL_HOURS=${formatHours205(tradePartHours205(part, assignment), 2)}]`;
    return clean ? `${marker} ${clean}` : marker;
  }
  function defaultRateMode205(sellerId, assignment){
    let type = 'MT';
    try { type = dutyStaffTypeForRate(sellerId, assignment?.duty_code || '') || staffBaseType205(sellerId); }
    catch (_) { type = staffBaseType205(sellerId); }
    return type === 'เคิก' ? 'kerk' : 'mt';
  }
  function forcedRate205(mode, date){
    try {
      if (mode === 'kerk') return dutyRateByType('เคิก', date);
      return dutyRateByType('MT', date);
    } catch (_) {
      const holiday = typeof isHolidayDate === 'function' ? isHolidayDate(date) : false;
      if (mode === 'kerk') return holiday ? 120 : 90;
      return holiday ? 160 : 130;
    }
  }
  const previousCalculateShiftPaymentV205 = window.calculateShiftPayment || (typeof calculateShiftPayment === 'function' ? calculateShiftPayment : null);
  function calculateTradePaymentV205(assignment, sellerStaffId, receiverStaffId, rateMode='mt', part='full', customAmount=0){
    const hours = tradePartHours205(part, assignment);
    const date = assignment?.duty_date || '';
    if (rateMode === 'custom') return { hours, adjustedHours:hours, rate:0, amount:Number(customAmount || 0), rateLabel:'กำหนดเอง', sellerType:'-', receiverType:'-', isCrossRate:false };
    if (rateMode === 'mt' || rateMode === 'kerk') {
      const rate = forcedRate205(rateMode, date);
      return { hours, adjustedHours:hours, rate, amount:Math.round(hours * rate), rateLabel:rateMode === 'kerk' ? 'เคิก' : 'MT', sellerType:rateMode === 'kerk' ? 'เคิก' : 'MT', receiverType:rateMode === 'kerk' ? 'เคิก' : 'MT', isCrossRate:false };
    }
    if (previousCalculateShiftPaymentV205) {
      const fullHours = assignmentFullHours205(assignment) || hours || 1;
      const base = previousCalculateShiftPaymentV205(assignment, sellerStaffId, receiverStaffId, 'ขายเวร', rateMode);
      const ratio = fullHours ? (hours / fullHours) : 1;
      return { ...base, hours, adjustedHours:round205(Number(base.adjustedHours || hours) * ratio, 2), amount:Math.round(Number(base.amount || 0) * ratio), rateLabel:niceRoleRateLabel(rateMode) };
    }
    const rate = forcedRate205('mt', date);
    return { hours, adjustedHours:hours, rate, amount:Math.round(hours * rate), rateLabel:'MT', sellerType:'MT', receiverType:'MT', isCrossRate:false };
  }

  window.tradePaymentDisplay = tradePaymentDisplay = function tradePaymentDisplayV205(r, from, to=null){
    const part = tradePartFromNote205(r?.note);
    const p = calculateTradePaymentV205(from, r?.requester_id, r?.receiver_id, r?.rate_mode || 'mt', part, r?.amount_from || 0);
    const amount = Number(r?.amount_from ?? p.amount ?? 0);
    let html = `${formatMoney205(amount)}`;
    html += `<br><span class="muted">${esc205(tradePartLabel205(part, from))} • ชม.เบิก ${formatHours205(p.adjustedHours || p.hours, 2)} • ${esc205(niceRoleRateLabel(r?.rate_mode || 'mt'))}</span>`;
    if (to && Number(r?.amount_diff || 0)) html += `<br><span class="muted">ส่วนต่าง ${Number(r.amount_diff || 0).toLocaleString()} บ.</span>`;
    return html;
  };

  function tradePartOptions205(selected, assignment){
    return Object.entries(TRADE_PARTS_V205).map(([key, cfg]) => `<option value="${key}" ${key === selected ? 'selected' : ''}>${esc205(cfg.label)} (${formatHours205(tradePartHours205(key, assignment), 1)} ชม.)</option>`).join('');
  }
  function tradeRateOptions205(selected){
    const legacy = (selected === 'receiver' || selected === 'owner') ? `<option value="${esc205(selected)}" selected>รายการเดิม: ${esc205(niceRoleRateLabel(selected))}</option>` : '';
    return `${legacy}<option value="mt" ${selected==='mt'?'selected':''}>ขายเรท MT</option><option value="kerk" ${selected==='kerk'?'selected':''}>ขายเรทเคิก</option><option value="custom" ${selected==='custom'?'selected':''}>กำหนดจำนวนเงินเอง / 0 บาทได้</option>`;
  }

  window.showTradeModal = showTradeModal = function showTradeModalV205(assignmentId, existingRequest=null){
    const slot = getAssignmentsForMonth(state.monthKey).find(a => a.id === assignmentId) || state.rosterAssignments.find(a => a.id === assignmentId);
    if (!slot) return showToast('ไม่พบเวรนี้ กรุณารีเฟรชหน้า');
    const editing = !!existingRequest?.id;
    const possibleRequester = orderedStaff(state.staff.filter(s => isRosterEnabled(s)));
    const possibleReceiver = orderedStaff(state.staff.filter(s => isRosterEnabled(s) && s.id !== slot.staff_id));
    const requesterValue = editing ? existingRequest.requester_id : '';
    const receiverValue = editing ? existingRequest.receiver_id : '';
    const partValue = editing ? tradePartFromNote205(existingRequest.note) : 'full';
    const rateValue = editing ? (existingRequest.rate_mode || defaultRateMode205(slot.staff_id, slot)) : defaultRateMode205(slot.staff_id, slot);
    const customValue = editing && rateValue === 'custom' ? Number(existingRequest.amount_from || 0) : '';
    const fullAmount = calculateTradePaymentV205(slot, slot.staff_id, slot.staff_id, defaultRateMode205(slot.staff_id, slot), 'full').amount;
    const requesterControl = isAdmin()
      ? `<label class="wide">ผู้ขายเวร <select name="requester_id" id="tradeRequesterSelect" required><option value="">เลือกผู้ขายเวร</option>${possibleRequester.map(s => `<option value="${esc205(s.id)}" ${String(requesterValue)===String(s.id)?'selected':''}>${esc205(s.nickname || s.full_name)} (${esc205(s.staff_type || '-')})</option>`).join('')}</select><span class="hint">Admin ต้องเลือกผู้ขายเวรเองทุกครั้ง และผู้ขายเวรต้องตรงกับเจ้าของเวรเดิม</span></label>`
      : `<input type="hidden" name="requester_id" value="${esc205(slot.staff_id)}">`;
    showModal(`<h2>${editing ? 'แก้ไขคำขอขายเวร' : 'ขอขายเวร'}</h2><p class="hint">${formatThaiDate(slot.duty_date)} ${esc205(DUTY_LABEL[slot.duty_code] || slot.duty_code)} • เจ้าของเวรเดิม ${staffPill(slot.staff_id)} • มูลค่าเต็มเวรประมาณ ${formatMoney205(fullAmount)}</p>
      <form id="dutyTradeForm" class="form-grid" data-v205-trade-form="1" data-assignment-id="${esc205(slot.id)}">
        <input type="hidden" name="from_assignment_id" value="${esc205(slot.id)}">
        ${editing ? `<input type="hidden" name="trade_request_id" value="${esc205(existingRequest.id)}">` : ''}
        ${requesterControl}
        <label>ประเภท <select name="trade_type" id="tradeTypeSelect"><option value="ขายเวร" selected>ขายเวร / เบิก OT ผ่าน HR</option></select><span class="hint">ระบบนี้ใช้รายการขายเวรเท่านั้น</span></label>
        <label>คนที่จะรับเวร <select name="receiver_id" id="tradeReceiverSelect" required><option value="">เลือกคน</option>${possibleReceiver.map(s => `<option value="${esc205(s.id)}" ${String(receiverValue)===String(s.id)?'selected':''}>${esc205(s.nickname || s.full_name)} (${esc205(s.staff_type || '-')})</option>`).join('')}</select></label>
        <label class="wide">ช่วงที่ขาย <select name="sell_part" id="tradeSellPartSelect">${tradePartOptions205(partValue, slot)}</select><span class="hint">ขายเฉพาะช่วงจะไม่โอนเวรทั้งช่องในตารางหลัก เพื่อป้องกันตารางเพี้ยน</span></label>
        <label id="tradeRateWrap">คิดเรท <select name="rate_mode" id="tradeRateSelect">${tradeRateOptions205(rateValue)}</select><span class="hint">เลือกขายเรท MT หรือขายเรทเคิกโดยตรง แทน Cross-rate อัตโนมัติ</span></label>
        <label id="tradeCustomWrap">จำนวนเงินกำหนดเอง <input name="custom_amount" id="tradeCustomAmount" type="number" min="0" step="1" value="${esc205(customValue)}" placeholder="เช่น 0 หรือ 1000"></label>
        <div class="notice soft-notice wide" id="tradeEstimateV205">กำลังคำนวณ...</div>
        ${selfPaidTradeNotice()}
        <label class="wide">รายละเอียดข้อตกลง <textarea name="note" placeholder="เช่น เบิกผ่าน HR / ไม่คิดเงินใส่ 0 บาท / หมายเหตุเพิ่มเติม">${esc205(stripTradeMarkers205(existingRequest?.note || ''))}</textarea></label>
        <button class="primary-btn wide" type="submit">${editing ? 'บันทึกการแก้ไข' : 'ส่งคำขอให้อีกฝ่ายยืนยัน'}</button>
      </form>`, { large:true });
    setTimeout(() => updateTradeEstimateV205(document.getElementById('dutyTradeForm')), 20);
  };

  function updateTradeEstimateV205(form){
    if (!form) return;
    const slotId = form.querySelector('[name="from_assignment_id"]')?.value || form.dataset.assignmentId;
    const slot = getAssignmentsForMonth(state.monthKey).find(a => String(a.id) === String(slotId)) || state.rosterAssignments.find(a => String(a.id) === String(slotId));
    const receiverId = form.querySelector('[name="receiver_id"]')?.value || slot?.staff_id;
    const requesterId = (isAdmin() ? form.querySelector('[name="requester_id"]')?.value : currentStaffId()) || slot?.staff_id;
    const part = form.querySelector('[name="sell_part"]')?.value || 'full';
    const rateMode = form.querySelector('[name="rate_mode"]')?.value || defaultRateMode205(requesterId, slot);
    const custom = Number(form.querySelector('[name="custom_amount"]')?.value || 0);
    const p = calculateTradePaymentV205(slot, requesterId, receiverId, rateMode, part, custom);
    const el = form.querySelector('#tradeEstimateV205');
    if (el) el.innerHTML = `<b>ประมาณการ:</b> ${esc205(tradePartLabel205(part, slot))} • ${esc205(niceRoleRateLabel(rateMode))} • ชั่วโมงเบิก ${formatHours205(p.adjustedHours || p.hours, 2)} ชม. • เงิน ${formatMoney205(p.amount)}`;
    const customWrap = form.querySelector('#tradeCustomWrap');
    if (customWrap) customWrap.style.display = rateMode === 'custom' ? '' : 'none';
  }

  window.saveTradeRequest = saveTradeRequest = async function saveTradeRequestV205(form){
    const fd = new FormData(form);
    const requestId = fd.get('trade_request_id') || '';
    const fromId = fd.get('from_assignment_id');
    const requesterId = isAdmin() ? fd.get('requester_id') : currentStaffId();
    const receiverId = fd.get('receiver_id');
    const from = getAssignmentsForMonth(state.monthKey).find(a => String(a.id) === String(fromId)) || state.rosterAssignments.find(a => String(a.id) === String(fromId));
    if (!from || !receiverId) return showToast('กรุณาเลือกผู้รับเวรให้ครบ');
    if (isAdmin() && !requesterId) return showToast('Admin ต้องเลือกผู้ขายเวรจาก Dropdown ก่อนบันทึก');
    if (!isAdmin() && String(from.staff_id) !== String(currentStaffId())) return showToast('ส่งคำขอได้เฉพาะเวรของตัวเอง');
    if (String(requesterId) !== String(from.staff_id)) return showToast('ผู้ขายเวรต้องตรงกับเจ้าของเวรเดิมของช่องนี้');
    if (String(receiverId) === String(requesterId)) return showToast('ผู้รับเวรต้องไม่ใช่คนเดียวกับผู้ขายเวร');
    const sellPart = TRADE_PARTS_V205[fd.get('sell_part')] ? String(fd.get('sell_part')) : 'full';
    const rateMode = fd.get('rate_mode') || defaultRateMode205(requesterId, from);
    const custom = Number(fd.get('custom_amount') || 0);
    const p = calculateTradePaymentV205(from, requesterId, receiverId, rateMode, sellPart, custom);
    const amountFrom = rateMode === 'custom' ? custom : p.amount;
    const existing = requestId ? state.tradeRequests.find(x => String(x.id) === String(requestId)) : null;
    const row = {
      requester_id: requesterId,
      receiver_id: receiverId,
      from_assignment_id: fromId,
      to_assignment_id: null,
      trade_type: 'ขายเวร',
      rate_mode: rateMode,
      amount_from: amountFrom,
      amount_to: 0,
      amount_diff: 0,
      status: existing?.status || 'pending',
      note: buildTradeNote205(sellPart, from, fd.get('note') || ''),
      updated_by: currentStaffId()
    };
    let error;
    if (requestId) ({ error } = await sb.from('roster_trade_requests').update(row).eq('id', requestId));
    else ({ error } = await sb.from('roster_trade_requests').insert({ ...row, created_by: currentStaffId() }));
    if (error) return showToast(friendlyDbError(error));
    closeModal();
    await loadAllData();
    renderPage();
    showToast(requestId ? 'แก้ไขคำขอขายเวรแล้ว' : 'ส่งคำขอขายเวรแล้ว รออีกฝ่ายกดยืนยัน');
  };

  window.applyTradeRequest = applyTradeRequest = async function applyTradeRequestV205(id){
    if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
    const r = state.tradeRequests.find(x => String(x.id) === String(id));
    if (!r || !['pending','confirmed'].includes(r.status)) return showToast('คำขอนี้ยังไม่พร้อมให้บันทึก');
    const from = state.rosterAssignments.find(a => String(a.id) === String(r.from_assignment_id));
    if (!from) return showToast('ไม่พบเวรต้นทาง');
    const sellPart = tradePartFromNote205(r.note);
    const partial = sellPart !== 'full';
    const override = r.status === 'pending';
    if (override && !(await confirmDialog('ยืนยันรายการนี้แบบ Admin Override โดยไม่รอคู่กรณีตอบรับ?', 'Admin Override'))) return;
    const completedPatch = { status:'completed', updated_by:currentStaffId(), confirmed_at:r.confirmed_at || new Date().toISOString() };
    if (override) completedPatch.note = adminOverrideNote(r.note);
    if (!partial) {
      const res = await sb.from('roster_assignments').update({ staff_id:r.receiver_id, updated_by:currentStaffId() }).eq('id', from.id);
      if (res.error) return showToast(friendlyDbError(res.error));
    }
    const { error } = await sb.from('roster_trade_requests').update({ ...completedPatch, trade_type:'ขายเวร', to_assignment_id:null, amount_to:0, amount_diff:0 }).eq('id', id);
    if (error) return showToast(friendlyDbError(error));
    await loadAllData();
    renderPage();
    showToast(partial ? 'บันทึกขายเวรเฉพาะช่วงแล้ว โดยไม่ย้ายเจ้าของเวรทั้งช่อง' : (override ? 'Admin Override และบันทึกขายเวรแล้ว' : 'บันทึกขายเวรแล้ว'));
  };

  document.addEventListener('input', function(e){
    const form = e.target?.closest?.('#dutyTradeForm[data-v205-trade-form="1"]');
    if (!form) return;
    if (['sell_part','rate_mode','custom_amount','receiver_id','requester_id'].includes(e.target?.name)) updateTradeEstimateV205(form);
  }, true);
  document.addEventListener('change', function(e){
    const form = e.target?.closest?.('#dutyTradeForm[data-v205-trade-form="1"]');
    if (!form) return;
    if (['sell_part','rate_mode','custom_amount','receiver_id','requester_id'].includes(e.target?.name)) updateTradeEstimateV205(form);
  }, true);

  window.v205OtMoneyAndPartialTrade = {
    staffBaseRate205,
    otCarry205,
    tradePartFromNote205,
    tradePartHours205,
    calculateTradePaymentV205,
    stripTradeMarkers205
  };
  window.cnmiPerf.bootLog("app-v545.js",`[${VERSION_V205}] loaded`);
})();

/* V206 Staff My Duty Today + My Month OT Guide
   - Staff sees today's roster duty directly on OT page.
   - Staff sees only their own monthly duty checklist with confirmation/LIS status.
   - ช3A / ช3B are composite duties: auto-confirm the ช9-like 8h base, while the ช4-like extra time stays manual.
   - ช4 remains manual-time only and must NOT auto-create 8h OT from check-in.
   - Schedule page gets a "ดูเฉพาะเวรของฉัน" toggle.
*/
(function(){
  const VERSION_V206 = 'V206_MY_DUTY_TODAY_MONTH_OT_GUIDE';
  const previousRenderOtPageV206 = window.renderOtPage || (typeof renderOtPage === 'function' ? renderOtPage : null);
  const previousCheckInV206 = window.checkIn || (typeof checkIn === 'function' ? checkIn : null);
  const previousCalcOtHoursV206 = window.calcOtHours || (typeof calcOtHours === 'function' ? calcOtHours : null);
  const previousRenderMonthlySchedulePageV206 = window.renderMonthlySchedulePage || (typeof renderMonthlySchedulePage === 'function' ? renderMonthlySchedulePage : null);

  function esc206(v){
    try { return escapeHtml(v); }
    catch (_) { return String(v ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
  }
  function norm206(v){
    try { return normalizeDateKey(v); }
    catch (_) { return String(v || '').slice(0,10); }
  }
  function today206(){
    try { return todayStr(); }
    catch (_) { return new Date().toISOString().slice(0,10); }
  }
  function month206(d=today206()){
    try { return monthKey(new Date(`${d}T00:00:00`)); }
    catch (_) { return String(d || today206()).slice(0,7); }
  }
  function label206(code){
    return (typeof DUTY_LABEL !== 'undefined' && DUTY_LABEL?.[code]) || code || '-';
  }
  function dutyCode206(a){ return String(a?.duty_code || '').trim(); }
  function isManualTimeDuty206(code){
    const c = String(code || '').trim();
    return c === 'ช4' || c === 'ช4A' || c === 'ช4B';
  }
  function isAutoCheckInDuty206(code){
    const c = String(code || '').trim();
    return !!c && !isManualTimeDuty206(c);
  }
  function isAttendanceReason206(row){
    return String(row?.reason || '').includes('ยืนยันอยู่เวร');
  }
  function currentSid206(){
    try { return currentStaffId(); }
    catch (_) { return state?.profile?.id || ''; }
  }
  function myDutiesOn206(staffId, date){
    const d = norm206(date);
    return (state.rosterAssignments || [])
      .filter(a => String(a?.staff_id || '') === String(staffId || '') && norm206(a?.duty_date) === d)
      .sort((a,b) => {
        try { return dutySortIndex(a?.duty_code) - dutySortIndex(b?.duty_code); }
        catch (_) { return String(a?.duty_code || '').localeCompare(String(b?.duty_code || ''), 'th'); }
      });
  }
  function hasAttendance206(staffId, date){
    const d = norm206(date);
    return (state.attendance || []).some(a => String(a?.staff_id || '') === String(staffId || '') && norm206(a?.duty_date) === d);
  }
  function attendanceOtRows206(staffId, date){
    const d = norm206(date);
    return (state.otRequests || []).filter(r => String(r?.staff_id || '') === String(staffId || '') && norm206(r?.work_date) === d && isAttendanceReason206(r));
  }
  function extraOtRows206(staffId, date){
    const d = norm206(date);
    return (state.otRequests || []).filter(r => String(r?.staff_id || '') === String(staffId || '') && norm206(r?.work_date) === d && !isAttendanceReason206(r));
  }
  function firstLatest206(rows){
    return (rows || []).slice().sort((a,b) => String(b?.created_at || '').localeCompare(String(a?.created_at || '')))[0] || null;
  }
  function statusClass206(text){
    if (/อนุมัติแล้ว|ยืนยันแล้ว/.test(text)) return 'green';
    if (/ไม่อนุมัติ|ตีกลับ|ส่งกลับ/.test(text)) return 'red';
    if (/รอ|ต้องบันทึก/.test(text)) return 'orange';
    return 'black';
  }
  function badge206(text, cls){
    try { return badge(text, cls || statusClass206(text)); }
    catch (_) { return `<span class="badge ${cls || statusClass206(text)}">${esc206(text)}</span>`; }
  }
  function attendanceStatusText206(staffId, date){
    const ot = firstLatest206(attendanceOtRows206(staffId, date));
    if (ot) {
      const s = String(ot.status || '').trim();
      if (s === 'อนุมัติ') return 'อนุมัติแล้ว';
      if (s === 'ไม่อนุมัติ') return 'ไม่อนุมัติ';
      if (s === 'ส่งกลับแก้ไข') return 'ส่งกลับแก้ไข';
      return 'ยืนยันแล้ว / รออนุมัติ';
    }
    if (hasAttendance206(staffId, date)) return 'ยืนยันแล้ว';
    return 'ยังไม่ได้ยืนยัน';
  }
  function manualStatusText206(staffId, date){
    const ot = firstLatest206(extraOtRows206(staffId, date));
    if (!ot) return 'ต้องบันทึกเวลาจริง';
    const s = String(ot.status || '').trim();
    if (s === 'อนุมัติ') return 'อนุมัติแล้ว';
    if (s === 'ไม่อนุมัติ') return 'ไม่อนุมัติ';
    if (s === 'ส่งกลับแก้ไข') return 'ส่งกลับแก้ไข';
    return 'รอ Admin เทียบ LIS';
  }
  function timeOfExtraOt206(staffId, date){
    const ot = firstLatest206(extraOtRows206(staffId, date));
    const start = String(ot?.start_time || '').trim() || `${pad(otStartHourForDate(norm206(date)))}:00`;
    const end = String(ot?.end_time || '').trim() || 'เวลาจริงที่บันทึก';
    return `${esc206(start)} - ${esc206(end)}`;
  }
  function dutyTimeText206(a){
    const code = dutyCode206(a);
    if (isManualTimeDuty206(code)) return timeOfExtraOt206(a.staff_id, a.duty_date);
    if (code === 'ชบด1' || code === 'ชบด2' || code === 'ชบด3') return '08:00 - 08:00';
    let h = 0;
    try { h = Number(dutyMetrics(a)?.hours || 0); } catch (_) {}
    return h ? `ตามตารางเวร (${h.toFixed(0)} ชม.)` : 'ตามตารางเวร';
  }
  function rowStatusForDuty206(a){
    const code = dutyCode206(a);
    return isManualTimeDuty206(code) ? manualStatusText206(a.staff_id, a.duty_date) : attendanceStatusText206(a.staff_id, a.duty_date);
  }
  function statusHintForDuty206(a){
    const code = dutyCode206(a);
    if (isManualTimeDuty206(code)) return 'ช4 / ช3A / ช3B ต้องบันทึกเวลาจริงก่อน แล้วรอ Admin เทียบ LIS';
    return 'เวรหลัก กดปุ่มยืนยันอยู่เวรเมื่อมาปฏิบัติงานจริง';
  }
  function explicitHours206(row){
    const raw = `${row?.note || ''} ${row?.reason || ''}`;
    const patterns = [
      /HR_HOURS\s*=\s*(\d+(?:\.\d+)?)/i,
      /จำนวนเวลา\s*OT\s*[:=]?\s*(\d+(?:\.\d+)?)\s*ชั่วโมง/i,
      /จำนวนเวลา\s*(\d+(?:\.\d+)?)\s*ชั่วโมง/i,
      /ชั่วโมงที่ต้องการเบิก\s*[:=]?\s*(\d+(?:\.\d+)?)/i
    ];
    for (const p of patterns) {
      const m = raw.match(p);
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n >= 0) return n;
      }
    }
    const fields = [row?.manual_hours, row?.requested_hours, row?.hours];
    for (const f of fields) {
      const n = Number(f);
      if (Number.isFinite(n) && n > 0) return n;
    }
    return null;
  }
  function renderTodayDutyCard206(){
    const sid = currentSid206();
    const today = today206();
    const duties = myDutiesOn206(sid, today);
    const proxyOptions = (typeof selfPaidDutyProxyOptions === 'function' ? selfPaidDutyProxyOptions(today) : []) || [];
    const autoDuties = duties.filter(a => isAutoCheckInDuty206(a?.duty_code));
    const manualDuties = duties.filter(a => isManualTimeDuty206(a?.duty_code));
    const statusText = autoDuties.length ? attendanceStatusText206(sid, today) : (manualDuties.length ? 'ต้องบันทึกเวลาจริง' : 'ไม่มีเวรที่ต้องยืนยัน');
    const already = /ยืนยันแล้ว|อนุมัติแล้ว|รออนุมัติ/.test(statusText);
    const canCheckIn = autoDuties.length > 0 && !already;
    const labels = duties.map(a => label206(a?.duty_code));
    const proxyBox = proxyOptions.length ? `<div class="notice soft-notice compact"><b>วันนี้มีรายการขายเวรแบบกำหนดจำนวนเงินเองที่คุณเป็นคนมาทำแทน</b><br>${proxyOptions.map(x => `ลงชื่อแทนเวรของ ${staffPill(x.assignment.staff_id)} • ${esc206(label206(x.assignment.duty_code))}`).join('<br>')}</div>` : '';
    const manualNotice = manualDuties.length ? `<div class="notice soft-notice compact"><b>หมายเหตุ:</b> ${esc206(manualDuties.map(a => label206(a.duty_code)).join(', '))} จะไม่คิด OT อัตโนมัติ ให้กรอกเวลาจริงในฟอร์ม “ขอ OT เพิ่ม / เวรปั่นเลือด” แล้วรอ Admin เทียบ LIS</div>` : '';
    const emptyMessage = !duties.length && !proxyOptions.length ? `<div class="my-duty-empty"><b>วันนี้คุณไม่มีเวรที่ต้องยืนยัน</b><span class="muted">ถ้ามีการอยู่ต่อ/ปั่นเลือดจริง ให้ใช้ฟอร์มขอ OT เพิ่มด้านขวา</span></div>` : '';
    const dutyDetail = duties.length ? `<div class="my-duty-detail">
      <div><span class="muted">วันนี้คุณมีเวร</span><b>${esc206(labels.join(' / '))}</b></div>
      <div><span class="muted">เวลา</span><b>${esc206(autoDuties.length ? dutyTimeText206(autoDuties[0]) : dutyTimeText206(duties[0]))}</b></div>
      <div><span class="muted">สถานะ</span>${badge206(statusText, statusClass206(statusText))}</div>
    </div>` : '';
    return `<div class="card ot-card my-duty-today-card">
      <div class="section-title"><div><h3>ส่วนที่ 1 เวรของฉันวันนี้</h3><p class="hint">เปิดหน้านี้แล้วรู้ทันทีว่าวันนี้ต้องแตะยืนยันไหม</p></div></div>
      ${emptyMessage}${dutyDetail}${manualNotice}${proxyBox}
      <button class="primary-btn" data-check-in ${canCheckIn ? '' : 'disabled'}>${already ? 'ลงชื่ออยู่เวรวันนี้แล้ว' : (manualDuties.length && !autoDuties.length ? 'ใช้ฟอร์มขอ OT เพิ่มด้านขวา' : 'ยืนยันอยู่เวร')}</button>
      <p class="hint gps-help compact">ระบบยกเลิกการตรวจตำแหน่งแล้ว บันทึกได้ทันที</p>
    </div>`;
  }
  function renderMyMonthDuties206(){
    const sid = currentSid206();
    const key = state.myDutyMonthFilter || state.monthKey || month206();
    const assignments = (state.rosterAssignments || [])
      .filter(a => String(a?.staff_id || '') === String(sid || '') && norm206(a?.duty_date).startsWith(key))
      .sort((a,b) => norm206(a?.duty_date).localeCompare(norm206(b?.duty_date)) || String(a?.duty_code || '').localeCompare(String(b?.duty_code || ''), 'th'));
    const rows = assignments.map(a => {
      const st = rowStatusForDuty206(a);
      return `<tr><td>${formatThaiDate(norm206(a.duty_date))}</td><td><b>${esc206(label206(a.duty_code))}</b></td><td>${esc206(dutyTimeText206(a))}</td><td>${badge206(st, statusClass206(st))}<br><span class="muted">${esc206(statusHintForDuty206(a))}</span></td></tr>`;
    }).join('');
    const cards = assignments.map(a => {
      const st = rowStatusForDuty206(a);
      return `<div class="mobile-card my-duty-month-card"><div class="mobile-day-head"><b>${formatThaiDate(norm206(a.duty_date))}</b>${badge206(st, statusClass206(st))}</div><div><b>เวร:</b> ${esc206(label206(a.duty_code))}</div><div><b>เวลา:</b> ${esc206(dutyTimeText206(a))}</div><span class="muted">${esc206(statusHintForDuty206(a))}</span></div>`;
    }).join('');
    return `<div class="card wide-card my-duty-month-section" style="grid-column:1/-1;">
      <div class="section-title"><div><h3>เวรของฉันเดือนนี้</h3><p class="hint">แสดงเฉพาะเวรของเจ้าของบัญชี ไม่ต้องไล่หาในตารางใหญ่</p></div><label class="no-print my-duty-month-filter">เดือน <input type="month" id="myDutyMonthFilter" value="${esc206(key)}"></label></div>
      ${assignments.length ? `<div class="table-wrap my-duty-month-table"><table><thead><tr><th>วันที่</th><th>เวร</th><th>เวลา</th><th>สถานะ</th></tr></thead><tbody>${rows}</tbody></table></div><div class="mobile-cards my-duty-month-cards">${cards}</div>` : empty('ยังไม่มีเวรของฉันในเดือนนี้')}
    </div>`;
  }

  window.calcOtHours = calcOtHours = function calcOtHoursV206(row){
    try {
      if (isAttendanceReason206(row)) {
        const explicit = explicitHours206(row);
        if (explicit !== null) return Math.round(Number(explicit) * 100) / 100;
        const workDate = norm206(row?.work_date);
        if (String(currentInchargeForMonth(workDate.slice(0,7))) === String(row?.staff_id)) return 8;
        const duties = myDutiesOn206(row?.staff_id, workDate).filter(a => isAutoCheckInDuty206(a?.duty_code));
        if (duties.length) {
          const total = duties.reduce((sum, a) => {
            try { return sum + Number(dutyMetrics(a)?.hours || 0); }
            catch (_) { return sum; }
          }, 0);
          return Math.round(total * 100) / 100;
        }
        const onlyManual = myDutiesOn206(row?.staff_id, workDate).some(a => isManualTimeDuty206(a?.duty_code));
        if (onlyManual) return 0;
      }
    } catch (err) { console.warn(`${VERSION_V206} calcOtHours guarded fallback`, err); }
    return previousCalcOtHoursV206 ? previousCalcOtHoursV206(row) : 0;
  };

  window.renderOtPage = renderOtPage = function renderOtPageV206(){
    if (typeof isAdmin === 'function' && isAdmin()) {
      return previousRenderOtPageV206 ? previousRenderOtPageV206.apply(this, arguments) : '';
    }
    const today = today206();
    const mine = (state.otRequests || []).filter(x => String(x?.staff_id || '') === String(currentSid206() || ''));
    return `<div class="grid grid-2 ot-page v206-ot-page">
      ${renderTodayDutyCard206()}
      <div class="card ot-card">
        <h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3>
        <p class="hint compact">ช4 และชั่วโมงเพิ่มของ ช3A/ช3B จะยังไม่คิดอัตโนมัติ ให้บันทึกเวลาจริง แล้ว Admin เทียบ LIS ก่อนอนุมัติ</p>
        <form id="otForm" class="form-grid">
          <label>วันที่ <input name="work_date" type="date" value="${esc206(today)}" required></label>
          <label>ตั้งแต่เวลา (Start time) <input name="start_time" type="time" value="${pad(otStartHourForDate(today))}:00" required></label>
          <label>ถึงเวลา (End time) <input name="end_time" type="time" required></label>
          <label>เหตุผล <select name="reason">${(OT_REASONS || []).map(r => `<option value="${esc206(r)}">${esc206(r)}</option>`).join('')}</select></label>
          <label class="wide">รายละเอียด <input name="note" placeholder="เช่น ปั่นเลือดถึง 18:20 / รอเทียบ LIS"></label>
          <button class="primary-btn wide" type="submit">ยืนยันขอ OT เพิ่ม</button>
        </form>
      </div>
      ${renderMyMonthDuties206()}
      <div class="card wide-card" style="grid-column:1/-1;">
        <div class="section-title"><h3>รายการ OT ของฉัน</h3></div>
        ${renderOtTable(mine)}
      </div>
      <div class="card" style="grid-column:1/-1;">
        <h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">สรุปเฉพาะรายการที่อนุมัติแล้วและยังไม่เบิก</p>${renderOtSummary()}
      </div>
    </div>`;
  };

  window.checkIn = checkIn = async function checkInV206(){
    const today = today206();
    const sid = currentSid206();
    const duties = myDutiesOn206(sid, today);
    const autoDuties = duties.filter(a => isAutoCheckInDuty206(a?.duty_code));
    const manualDuties = duties.filter(a => isManualTimeDuty206(a?.duty_code));
    const proxyOptions = (typeof selfPaidDutyProxyOptions === 'function' ? selfPaidDutyProxyOptions(today) : []) || [];
    const autoProxyOptions = proxyOptions.filter(x => isAutoCheckInDuty206(x?.assignment?.duty_code));
    if (!autoDuties.length && !autoProxyOptions.length) {
      if (manualDuties.length) return showToast('วันนี้มีเฉพาะ ช4 / ช3A / ช3B ให้บันทึกเวลาจริงในฟอร์มขอ OT เพิ่ม แล้วรอ Admin เทียบ LIS');
      return showToast('วันนี้คุณไม่มีเวรที่ต้องยืนยัน');
    }
    if (hasAttendance206(sid, today) || attendanceOtRows206(sid, today).length) return showToast('ลงชื่ออยู่เวรวันนี้แล้ว');
    const pos = await getGps();
    if (!pos.ok) return showGpsHelp(pos.message);
    if (!isInsideGeofence(pos) && CFG.GEOFENCE?.enabled) return showGpsHelp('ไม่ได้อยู่ในพื้นที่โรงพยาบาล');
    let staffIdToLog = sid;
    let proxyText = '';
    if (!autoDuties.length && autoProxyOptions.length) {
      const pick = autoProxyOptions[0];
      staffIdToLog = pick.assignment.staff_id;
      proxyText = ` | ลงชื่อแทนโดย ${staffNick(sid)} จากรายการขายเวรแบบกำหนดจำนวนเงินเอง request:${pick.request.id}`;
    }
    const device = (navigator.userAgent + proxyText + ` | ${VERSION_V206}`).slice(0, 250);
    const { error } = await sb.from('attendance_logs').insert({ staff_id: staffIdToLog, duty_date: today, check_in_at: new Date().toISOString(), lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, device });
    if (error) return showToast(error.message, { tone:'error' });
    const alreadyRequested = (state.otRequests || []).some(r => String(r.staff_id) === String(staffIdToLog) && norm206(r.work_date) === today && isAttendanceReason206(r));
    if (!alreadyRequested) {
      const isIncharge = String(currentInchargeForMonth(today.slice(0,7))) === String(staffIdToLog);
      const dutyLabels = autoDuties.length ? autoDuties.map(a => label206(a.duty_code)).join(', ') : 'เวรแทน';
      const note = isIncharge ? 'ระบบคิด OT อินชาร์จประจำเดือน 8 ชั่วโมงอัตโนมัติ' : `สร้างจากส่วนที่ 1 ยืนยันอยู่เวร | เวรที่คิดอัตโนมัติ: ${dutyLabels}`;
      const otRow = { staff_id: staffIdToLog, work_date: today, end_time: '', reason: 'ยืนยันอยู่เวรตามตาราง', note, status: 'รออนุมัติ', lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, device };
      const ot = await sb.from('ot_requests').insert(otRow);
      if (ot.error) showToast(`ลงชื่อสำเร็จ แต่สร้างรายการ OT ไม่สำเร็จ: ${ot.error.message}`, { tone:'error' });
    }
    await loadAllData(); renderPage();
    showToast(proxyText ? 'ยืนยันวันอยู่เวรแทนเจ้าของเวรเดิมและส่งรายการ OT แล้ว' : 'ยืนยันวันอยู่เวรและส่งรายการ OT แล้ว');
  };

  window.renderMonthlySchedulePage = renderMonthlySchedulePage = function renderMonthlySchedulePageV206(){
    try {
      const key = state.monthKey;
      const onlyMine = !!state.scheduleOnlyMine;
      let staffList = scheduleStaffList();
      let assignments = scheduleAssignmentsForMonth(key);
      if (onlyMine) {
        const sid = currentSid206();
        staffList = staffList.filter(s => String(s.id) === String(sid));
        assignments = assignments.filter(a => String(a.staff_id) === String(sid));
        if (!state.schedulePersonFilter || String(state.schedulePersonFilter) !== String(sid)) state.schedulePersonFilter = sid;
      }
      const active = ['day','person','balance','table'].includes(state.scheduleMobileView) ? state.scheduleMobileView : 'day';
      state.scheduleMobileView = active;
      const content = staffList.length
        ? (active === 'day' ? renderCalendarCardView(staffList, assignments, key)
          : active === 'person' ? renderPersonView(staffList, assignments, key)
          : active === 'balance' ? renderBalanceDashboard(staffList, assignments, key)
          : renderGridView(staffList, assignments, key))
        : empty('ไม่มีรายชื่อเจ้าหน้าที่ที่เปิดใช้งาน');
      return `<div class="card schedule-page-card clean-schedule-page v206-schedule-page">
        <div class="toolbar no-print">
          <label>เดือน <input type="month" id="scheduleMonthInput" value="${esc206(key)}"></label>
          <button class="${onlyMine ? 'primary-btn' : 'ghost-btn'}" type="button" data-only-my-schedule>${onlyMine ? 'แสดงทุกคน' : 'ดูเฉพาะเวรของฉัน'}</button>
          <button class="ghost-btn" data-export-schedule-excel>Export Excel</button>
          <button class="ghost-btn" data-print-page>Export PDF / พิมพ์</button>
        </div>
        ${renderScheduleTabs(active)}
        <h3 class="print-only">ตารางเวรประจำเดือน ${esc206(key)}</h3>
        <div class="clean-schedule-content">${content}</div>
        ${onlyMine ? '' : renderDutyTradePanel(assignments)}
      </div>`;
    } catch (err) {
      console.warn(`${VERSION_V206} schedule fallback`, err);
      return previousRenderMonthlySchedulePageV206 ? previousRenderMonthlySchedulePageV206.apply(this, arguments) : empty('แสดงตารางเวรไม่สำเร็จ');
    }
  };

  document.addEventListener('change', function(e){
    if (e.target?.id === 'myDutyMonthFilter') {
      state.myDutyMonthFilter = e.target.value || month206();
      renderPage();
    }
  }, true);
  document.addEventListener('click', function(e){
    const btn = e.target?.closest?.('[data-only-my-schedule]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    state.scheduleOnlyMine = !state.scheduleOnlyMine;
    renderPage();
  }, true);

  window.v206MyDutyTools = { isManualTimeDuty206, isAutoCheckInDuty206, myDutiesOn206, attendanceStatusText206, manualStatusText206 };
  window.cnmiPerf.bootLog("app-v545.js",`[${VERSION_V206}] loaded`);
})();

/* V207 Daily Position de-duplicate blank slots + clearer duplicate slot labels
   - Removes empty duplicate rows in the daily position view (same position/zone/break/rule/job with no staff).
   - Keeps multiple filled rows when the same position really has more than one responsible staff.
   - Adds a small slot label when a position appears more than once, so it does not look like a UI overlap.
*/
(function(){
  const VERSION_V207 = 'V207_DAILY_POSITION_DEDUP_VIEW';

  function safeArr207(v){ return Array.isArray(v) ? v : []; }
  function baseCode207(row, date){
    try { return positionBaseCode(row?.position_code || row?.code || ''); }
    catch (_) { return String(row?.position_code || row?.code || '').replace(/\s+#\d+$/, '').trim(); }
  }
  function template207(row, date){
    const base = baseCode207(row, date);
    try { return positionTemplateByCode(base, date) || row || {}; }
    catch (_) { return row || {}; }
  }
  function key207(row, date){
    const base = template207(row, date);
    const code = base.code || row?.position_code || row?.code || '';
    return [
      String(code || '').trim(),
      String(row?.zone || base.zone || '').trim(),
      String(row?.break_time || base.break_time || '').trim(),
      String(row?.main_rule || base.main_rule || '').trim(),
      String(row?.job_desc || base.job_desc || '').trim()
    ].join('||');
  }
  function normalizeRows207(rows, date){
    const groups = new Map();
    safeArr207(rows).forEach((row) => {
      const k = key207(row, date);
      if (!groups.has(k)) groups.set(k, { filled: [], blank: null });
      const g = groups.get(k);
      if (row?.staff_id) g.filled.push(row);
      else if (!g.blank) g.blank = row;
    });
    const out = [];
    groups.forEach(g => {
      if (g.filled.length) out.push(...g.filled);
      else if (g.blank) out.push(g.blank);
    });
    try { return sortPositionRows(out); }
    catch (_) { return out; }
  }
  function slotInfo207(rows, row, date, index){
    const k = key207(row, date);
    const same = rows.filter(x => key207(x, date) === k);
    if (same.length <= 1) return '';
    const n = same.indexOf(row) + 1;
    return `<br><small class="muted">ช่องที่ ${n}</small>`;
  }
  function esc207(v){
    try { return escapeHtml(v); }
    catch (_) { return String(v ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
  }

  window.normalizeDailyPositionRows = normalizeRows207;

  window.renderDailyPositionList = renderDailyPositionList = function renderDailyPositionListV207(rows, date, canManage) {
    const cleanRows = normalizeRows207(rows, date);
    const table = `<div class="table-wrap daily-position-table desktop-table"><table><thead><tr><th>โซน</th><th>ตำแหน่ง</th><th>เวลาพัก</th><th>ผู้รับผิดชอบ</th><th>ผู้ปฏิบัติหลัก</th><th>หน้าที่โดยย่อ</th></tr></thead><tbody>
      ${cleanRows.map((r,idx) => {
        const baseCode = baseCode207(r, date);
        const base = template207(r, date);
        const code = base.code || r.position_code;
        const label = positionLabelForCell(r.position_code || base.code || '');
        const slot = slotInfo207(cleanRows, r, date, idx);
        const select = canManage
          ? `<select data-position-row="${idx}" data-position-code="${esc207(code)}" data-position-zone="${esc207(r.zone || base.zone || '')}" data-position-break="${esc207(r.break_time || base.break_time || '')}" data-position-rule="${esc207(r.main_rule || base.main_rule || '')}" data-position-job="${esc207(r.job_desc || base.job_desc || '')}"><option value="">-</option>${staffOptionList(r.staff_id, s => baseCode207(r, date)==='รอตรวจสอบ' || positionCandidateOk(s, { ...base, code, position_code: code, main_rule: r.main_rule || base.main_rule }, date))}</select>`
          : `${staffPill(r.staff_id)}`;
        return `<tr><td>${esc207(r.zone || base.zone || '')}</td><td><b>${esc207(label)}</b>${slot}</td><td>${esc207(r.break_time || base.break_time || '')}</td><td>${select}</td><td>${esc207(r.main_rule || base.main_rule || '')}</td><td>${esc207(r.job_desc || base.job_desc || '')}</td></tr>`;
      }).join('')}
    </tbody></table></div>`;
    const cards = `<div class="mobile-position-list">${cleanRows.map((r,idx) => {
      const base = template207(r, date);
      const code = base.code || r.position_code;
      const label = positionLabelForCell(r.position_code || base.code || '');
      const slot = slotInfo207(cleanRows, r, date, idx).replace('<br>', ' ');
      const select = canManage
        ? `<select data-position-row="${idx}" data-position-code="${esc207(code)}" data-position-zone="${esc207(r.zone || base.zone || '')}" data-position-break="${esc207(r.break_time || base.break_time || '')}" data-position-rule="${esc207(r.main_rule || base.main_rule || '')}" data-position-job="${esc207(r.job_desc || base.job_desc || '')}"><option value="">-</option>${staffOptionList(r.staff_id, s => baseCode207(r, date)==='รอตรวจสอบ' || positionCandidateOk(s, { ...base, code, position_code: code, main_rule: r.main_rule || base.main_rule }, date))}</select>`
        : `${staffPill(r.staff_id)}`;
      return `<div class="position-mobile-card"><div class="section-title"><h3>${esc207(label)}${slot}</h3>${badge(r.zone || base.zone || '-', r.zone === 'ออกหน่วย' ? 'red' : 'blue')}</div><div class="muted">พัก ${esc207(r.break_time || base.break_time || '-')} • ${esc207(r.main_rule || base.main_rule || '')}</div><label>ผู้รับผิดชอบ ${select}</label><p>${esc207(r.job_desc || base.job_desc || '')}</p></div>`;
    }).join('')}</div>`;
    return `${table}${cards}`;
  };

  window.cnmiPerf.bootLog("app-v545.js",`[${VERSION_V207}] loaded`);
})();
/* =========================================================
   V208 Staff OT Summary + Scheduler/Daily Position Stability
   - Staff can see the OT monthly summary of all staff when RPC is installed.
   - Daily position page de-duplicates saved blank rows and saves only one layout.
   - Admin roster page renders one layout only to reduce freezing on slower PCs.
   ========================================================= */
(function(){
  'use strict';
  const VERSION_V208 = 'V208_OT_SUMMARY_ALL_SCHEDULER_POSITION_FIX';

  function esc208(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function isMobile208(){
    try { return window.matchMedia && window.matchMedia('(max-width: 768px)').matches; }
    catch (_) { return false; }
  }
  function round208(value, digits=2){
    const n = Number(value || 0);
    if (!Number.isFinite(n)) return 0;
    const m = Math.pow(10, digits);
    return Math.round(n * m) / m;
  }
  function formatHours208(value, digits=2){
    const n = round208(value, digits);
    if (Math.abs(n) < 0.005) return '0';
    return Number.isInteger(n) ? String(n) : n.toFixed(digits).replace(/0+$/,'').replace(/\.$/,'');
  }
  function formatMoney208(value){
    const n = Number(value || 0);
    if (!Number.isFinite(n)) return '0 บ.';
    const rounded = round208(n, 2);
    return `${rounded.toLocaleString('th-TH', { minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2, maximumFractionDigits: 2 })} บ.`;
  }
  function normDate208(v){
    try { return normalizeDateKey(v); }
    catch (_) { return String(v || '').slice(0, 10); }
  }
  function claimStatus208(row){
    const raw = row?.claim_status;
    if (raw == null || String(raw).trim() === '') return 'Pending';
    const s = String(raw).trim().toLowerCase();
    return (s === 'claimed' || s === 'เบิกแล้ว') ? 'Claimed' : 'Pending';
  }
  function isPendingApproved208(row){ return String(row?.status || '').trim() === 'อนุมัติ' && claimStatus208(row) === 'Pending'; }
  function staffRec208(staffId){
    try { return (state.staff || []).find(s => String(s.id) === String(staffId)); }
    catch (_) { return null; }
  }
  function staffType208(staffId, fallback){
    const s = staffRec208(staffId);
    const raw = String(fallback || s?.staff_type || '').trim();
    return raw === 'เคิก' ? 'เคิก' : 'MT';
  }
  function staffRate208(staffId, fallbackType){ return staffType208(staffId, fallbackType) === 'เคิก' ? 90 : 130; }
  function carry208(hrHours){
    const centi = Math.round(Number(hrHours || 0) * 100);
    if (!Number.isFinite(centi) || centi <= 0) return 0;
    return round208((centi % 800) / 100, 2);
  }
  function breakdown208(row){
    try {
      const n = window.v190HrRateNormalization?.otNormalizationBreakdown190?.(row);
      if (n && Number.isFinite(Number(n.hrHours))) return n;
    } catch (_) {}
    let actual = 0;
    try { actual = Number(calcOtHours(row) || 0); } catch (_) { actual = Number(row?.manual_hours || row?.requested_hours || row?.hours || 0); }
    return { actualHours:round208(actual, 2), hrHours:round208(actual, 2), isHoliday:false };
  }
  function localOtSummaryRows208(){
    const map = {};
    (state.otRequests || []).filter(isPendingApproved208).forEach(r => {
      const n = breakdown208(r);
      if (!Number.isFinite(Number(n.actualHours)) || Number(n.actualHours) <= 0) return;
      const id = r.staff_id || '-';
      map[id] = map[id] || { staff_id:id, actual_hours:0, hr_hours:0, money:0, carry_hours:0, request_count:0, holiday_count:0, min_date:'', max_date:'', rate_type:staffType208(id), rate:staffRate208(id) };
      map[id].actual_hours = round208(map[id].actual_hours + Number(n.actualHours || 0), 2);
      map[id].hr_hours = round208(map[id].hr_hours + Number(n.hrHours || 0), 2);
      map[id].request_count += 1;
      if (n.isHoliday) map[id].holiday_count += 1;
      const d = normDate208(r.work_date);
      if (d) {
        if (!map[id].min_date || d < map[id].min_date) map[id].min_date = d;
        if (!map[id].max_date || d > map[id].max_date) map[id].max_date = d;
      }
    });
    Object.values(map).forEach(r => {
      r.rate_type = staffType208(r.staff_id, r.rate_type);
      r.rate = Number(r.rate || staffRate208(r.staff_id, r.rate_type));
      r.money = round208(Number(r.hr_hours || 0) * r.rate, 2);
      r.carry_hours = carry208(r.hr_hours);
    });
    return Object.values(map);
  }
  async function loadOtSummaryAll208(){
    if (!state?.profile || !sb) return;
    try {
      const res = await sb.rpc('get_ot_pending_summary_all_v208');
      if (res.error) throw res.error;
      state.otSummaryAllRowsV208 = Array.isArray(res.data) ? res.data : [];
      state.otSummaryAllRowsV208Source = 'rpc';
    } catch (err) {
      // Without the SQL patch, normal staff will only have their own OT rows due to RLS.
      state.otSummaryAllRowsV208 = localOtSummaryRows208();
      state.otSummaryAllRowsV208Source = 'local';
      console.warn(`${VERSION_V208}: RPC summary unavailable; using visible OT rows only`, err);
    }
  }

  const previousLoadAllDataV208 = window.loadAllData || (typeof loadAllData === 'function' ? loadAllData : null);
  if (previousLoadAllDataV208) {
    window.loadAllData = loadAllData = async function loadAllDataV208(){
      await previousLoadAllDataV208.apply(this, arguments);
      await loadOtSummaryAll208();
    };
  }

  window.renderOtSummary = renderOtSummary = function renderOtSummaryV208(){
    const rpcRows = (Array.isArray(state.otSummaryAllRowsV208) ? state.otSummaryAllRowsV208 : []).map(r => ({ ...r }));
    const localRows = localOtSummaryRows208();
    // V353: RPC V208 รู้เพียงประเภทบุคลากร แต่ไม่รู้ช่อง Clerk/คนเจาะที่ลงชื่อ
    // จึงใช้ผลคำนวณจากรายการ OT ที่หน้าเว็บมองเห็นมาทับสรุปของบุคลากรคนนั้น
    const localByStaff = new Map(localRows.map(r => [String(r.staff_id || r.staffId || r.id || ''), r]));
    const rows = rpcRows.length ? rpcRows.map(r => {
      const staffId = String(r.staff_id || r.staffId || r.id || '');
      return localByStaff.has(staffId) ? { ...r, ...localByStaff.get(staffId), _v353_recalculated:true } : r;
    }) : localRows.slice();
    localRows.forEach(r => {
      const staffId = String(r.staff_id || r.staffId || r.id || '');
      if (!rows.some(x => String(x.staff_id || x.staffId || x.id || '') === staffId)) rows.push({ ...r, _v353_recalculated:true });
    });
    rows.forEach(r => {
      r.staff_id = r.staff_id || r.staffId || r.id || '-';
      r.actual_hours = round208(r.actual_hours ?? r.actual ?? 0, 2);
      r.hr_hours = round208(r.hr_hours ?? r.hr ?? 0, 2);
      r.rate_type = staffType208(r.staff_id, r.rate_type);
      r.rate = Number(r.rate || staffRate208(r.staff_id, r.rate_type));
      r.money = round208(r.money ?? (r.hr_hours * r.rate), 2);
      r.carry_hours = round208(r.carry_hours ?? r.carry ?? carry208(r.hr_hours), 2);
      r.request_count = Number(r.request_count ?? r.count ?? 0);
      r.holiday_count = Number(r.holiday_count ?? r.holidayCount ?? 0);
      r.min_date = normDate208(r.min_date || r.minDate || '');
      r.max_date = normDate208(r.max_date || r.maxDate || '');
    });
    rows.sort((a,b) => {
      try { return staffNick(a.staff_id).localeCompare(staffNick(b.staff_id), 'th'); }
      catch (_) { return String(a.staff_id).localeCompare(String(b.staff_id), 'th'); }
    });
    if (!rows.length) return empty('ยังไม่มี OT สถานะอนุมัติที่รอเบิก (Pending)');
    const sourceHint = state.otSummaryAllRowsV208Source === 'local' && !(typeof isAdmin === 'function' && isAdmin())
      ? '<div class="notice soft-notice compact">หมายเหตุ: ถ้ายังไม่รันไฟล์ SQL V208 บัญชี Staff อาจเห็นเฉพาะข้อมูลที่ RLS อนุญาต ให้รัน supabase_v208_staff_ot_summary_all.sql เพื่อเปิดสรุปของทุกคนแบบ Aggregate</div>'
      : '';
    return `${sourceHint}<div class="table-wrap v181-pending-summary v190-pending-summary v205-pending-summary v208-pending-summary"><table id="otSummaryTable"><thead><tr><th>ชื่อ</th><th>ชั่วโมงจริง Pending</th><th>ชั่วโมงเบิก HR</th><th>คำนวณเป็นเงิน</th><th>OT ทบไปรอบหน้า</th><th>จำนวนรายการ</th><th>รายการนักขัต</th><th>ช่วงวันที่ของรายการ</th><th>สถานะเบิก</th></tr></thead><tbody>${rows.map(r => `<tr><td>${staffPill(r.staff_id)}</td><td>${formatHours208(r.actual_hours, 1)}</td><td><b>${formatHours208(r.hr_hours, 2)}</b></td><td><b>${formatMoney208(r.money)}</b><br><span class="muted">${esc208(r.rate_type)} ${r.rate} บ./ชม.</span></td><td><b>${formatHours208(r.carry_hours, 2)}</b></td><td>${r.request_count}</td><td>${r.holiday_count}</td><td>${esc208(r.min_date ? `${formatThaiDate(r.min_date)} - ${formatThaiDate(r.max_date || r.min_date)}` : '-')}</td><td><span class="badge yellow">Pending</span></td></tr>`).join('')}</tbody></table></div>`;
  };

  // -------- Daily position de-dup + single-layout save --------
  function posBaseCode208(row, date){
    try { return positionBaseCode(row?.position_code || row?.code || ''); }
    catch (_) { return String(row?.position_code || row?.code || '').replace(/\s+#\d+$/, '').trim(); }
  }
  function posTemplate208(row, date){
    const code = posBaseCode208(row, date);
    try { return positionTemplateByCode(code, date) || row || {}; }
    catch (_) { return row || {}; }
  }
  function logicalPositionKey208(row, date){
    const base = posTemplate208(row, date);
    const code = posBaseCode208(row, date) || base.code || '';
    const zone = String(row?.zone || base.zone || '').trim();
    const br = String(row?.break_time || base.break_time || '').trim();
    return `${code}||${zone}||${br}`;
  }
  function normalizeDailyRows208(rows, date){
    const groups = new Map();
    (Array.isArray(rows) ? rows : []).forEach((row, idx) => {
      const k = logicalPositionKey208(row, date);
      if (!groups.has(k)) groups.set(k, { filled:[], blanks:[], firstIdx:idx });
      const g = groups.get(k);
      if (row?.staff_id) g.filled.push(row); else g.blanks.push(row);
    });
    const out = [];
    groups.forEach(g => {
      if (g.filled.length) {
        const seenStaff = new Set();
        g.filled.forEach(row => {
          const staffKey = String(row?.staff_id || '');
          if (staffKey && seenStaff.has(staffKey)) return;
          if (staffKey) seenStaff.add(staffKey);
          out.push(row);
        });
      }
      else if (g.blanks.length) out.push(g.blanks[0]);
    });
    try { return sortPositionRows(out); }
    catch (_) { return out; }
  }
  window.normalizeDailyPositionRows = normalizeDailyRows208;

  window.renderDailyPositionList = renderDailyPositionList = function renderDailyPositionListV208(rows, date, canManage){
    const cleanRows = normalizeDailyRows208(rows, date);
    const rowHtml = (r, idx, layout) => {
      const base = posTemplate208(r, date);
      const code = base.code || posBaseCode208(r, date) || r.position_code || 'รอตรวจสอบ';
      const label = positionLabelForCell(r.position_code || base.code || code);
      const zone = r.zone || base.zone || '';
      const breakTime = r.break_time || base.break_time || '';
      const rule = r.main_rule || base.main_rule || '';
      const job = r.job_desc || base.job_desc || '';
      const isDuplicateFilled = cleanRows.filter(x => logicalPositionKey208(x, date) === logicalPositionKey208(r, date)).length > 1;
      const slot = isDuplicateFilled ? `<br><small class="muted">คนที่ ${cleanRows.filter(x => logicalPositionKey208(x, date) === logicalPositionKey208(r, date)).indexOf(r) + 1}</small>` : '';
      const select = canManage
        ? `<select data-position-row="${idx}" data-position-code="${esc208(code)}" data-position-zone="${esc208(zone)}" data-position-break="${esc208(breakTime)}" data-position-rule="${esc208(rule)}" data-position-job="${esc208(job)}" data-position-layout-item="${layout}"><option value="">-</option>${staffOptionList(r.staff_id, s => posBaseCode208(r, date)==='รอตรวจสอบ' || positionCandidateOk(s, { ...base, code, position_code:code, main_rule:rule, eligibility_code:base.eligibility_code }, date))}</select>`
        : `${staffPill(r.staff_id)}`;
      if (layout === 'desktop') return `<tr><td>${esc208(zone)}</td><td><b>${esc208(label)}</b>${slot}</td><td>${esc208(breakTime)}</td><td>${select}</td><td>${esc208(rule)}</td><td>${esc208(job)}</td></tr>`;
      return `<div class="position-mobile-card"><div class="section-title"><h3>${esc208(label)}${slot.replace('<br>',' ')}</h3>${badge(zone || '-', zone === 'ออกหน่วย' ? 'red' : 'blue')}</div><div class="muted">พัก ${esc208(breakTime || '-')} • ${esc208(rule)}</div><label>ผู้รับผิดชอบ ${select}</label><p>${esc208(job)}</p></div>`;
    };
    const table = `<div class="table-wrap daily-position-table desktop-table" data-position-layout="desktop"><table><thead><tr><th>โซน</th><th>ตำแหน่ง</th><th>เวลาพัก</th><th>ผู้รับผิดชอบ</th><th>ผู้ปฏิบัติหลัก</th><th>หน้าที่โดยย่อ</th></tr></thead><tbody>${cleanRows.map((r,i) => rowHtml(r,i,'desktop')).join('')}</tbody></table></div>`;
    const cards = `<div class="mobile-position-list" data-position-layout="mobile">${cleanRows.map((r,i) => rowHtml(r,i,'mobile')).join('')}</div>`;
    return table + cards;
  };

  window.savePositions = savePositions = async function savePositionsV208(){
    const date = document.getElementById('positionDateInput')?.value || state.positionDate || todayStr();
    if (!canManagePositions(date)) return showToast('เฉพาะ Admin หรืออินชาร์จประจำเดือนนี้เท่านั้น');
    const preferred = isMobile208() ? 'mobile' : 'desktop';
    let selects = Array.from(document.querySelectorAll(`[data-position-layout="${preferred}"] [data-position-row]`));
    if (!selects.length) selects = Array.from(document.querySelectorAll('[data-position-row]'));
    const seen = new Set();
    selects = selects.filter(sel => {
      const k = sel.dataset.positionRow || `${sel.dataset.positionCode}|${sel.dataset.positionZone}|${sel.dataset.positionBreak}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    const rowsRaw = selects.map(sel => {
      const code = sel.dataset.positionCode || 'รอตรวจสอบ';
      const base = positionTemplateByCode(code, date) || {};
      return {
        work_date: date,
        position_code: code,
        zone: sel.dataset.positionZone || base.zone || 'รอตรวจสอบ',
        break_time: sel.dataset.positionBreak || base.break_time || '-',
        main_rule: sel.dataset.positionRule || base.main_rule || '',
        job_desc: sel.dataset.positionJob || base.job_desc || '',
        staff_id: sel.value || null,
        updated_by: currentStaffId()
      };
    }).filter(r => r.position_code);
    const rows = normalizeDailyRows208(rowsRaw, date).map(r => ({
      work_date: r.work_date,
      position_code: r.position_code,
      zone: r.zone,
      break_time: r.break_time,
      main_rule: r.main_rule,
      job_desc: r.job_desc,
      staff_id: r.staff_id || null,
      updated_by: r.updated_by || currentStaffId()
    }));
    const del = await sb.from('daily_positions').delete().eq('work_date', date);
    if (del.error) return showToast(friendlyDbError(del.error));
    const ins = rows.length ? await sb.from('daily_positions').insert(rows) : { error:null };
    if (ins.error) return showToast(friendlyDbError(ins.error));
    await sb.from('daily_position_day_status').upsert({ work_date:date, month_key:date.slice(0,7), status:'draft', updated_by:currentStaffId() }, { onConflict:'work_date' });
    await loadAllData();
    renderPage();
    showToast('บันทึกตำแหน่งรายวันแล้ว และลบแถวว่างซ้ำออกแล้ว');
  };

  // -------- Roster grid: render only desktop OR mobile to reduce admin page freeze --------
  function rosterSlotId208(slot){
    try { if (typeof getSlotId === 'function') return getSlotId(slot); } catch (_) {}
    return slot?.id || slot?._temp_id || `${slot?.duty_date}|${slot?.duty_code}`;
  }
  const previousRenderRosterGridV208 = window.renderRosterGrid || (typeof renderRosterGrid === 'function' ? renderRosterGrid : null);
  window.renderRosterGrid = renderRosterGrid = function renderRosterGridV208(assignments){
    try {
      if (!assignments || !assignments.length) return empty('กด “สร้างร่าง Auto Assign” เพื่อเริ่มจัดเวร');
      const { y, m } = getMonthRange(state.monthKey);
      const last = new Date(y, m, 0).getDate();
      if (isMobile208() && typeof renderRosterMobileGrid === 'function') return renderRosterMobileGrid(assignments, y, m, last);
      const dates = Array.from({length:last}, (_,i)=>`${y}-${pad(m)}-${pad(i+1)}`);
      return `<div class="table-wrap roster-table-wrap v208-roster-table-wrap"><table class="roster-table"><thead><tr><th>วันที่</th>${DUTY_COLUMNS.map(c => `<th>${esc208(DUTY_LABEL[c] || c)}</th>`).join('')}</tr></thead><tbody>${dates.map(date => {
        const day = Number(date.slice(8,10));
        const dow = parseDate(date).toLocaleDateString('th-TH', { weekday:'short' });
        return `<tr><td><b>${day}</b><br><span class="muted">${dow}</span>${isHolidayDate(date) ? `<br><span class="badge yellow">${esc208(holidayName(date))}</span>` : ''}</td>${DUTY_COLUMNS.map(code => {
          if (!allowedDutyCodesForDate(date).includes(code)) return '<td class="muted">-</td>';
          const slot = assignments.find(a => normDate208(a.duty_date) === date && a.duty_code === code);
          if (!slot) return '<td class="muted">-</td>';
          const id = rosterSlotId208(slot);
          const canDrag = slot.staff_id && !slot.is_locked && !(typeof isRosterDropBlocked === 'function' && isRosterDropBlocked(slot));
          return `<td><div class="roster-slot ${slot.is_locked?'locked':''} ${slot.staff_id?'has-staff':''}" data-drop-slot="${esc208(id)}" ${canDrag ? `draggable="true" data-drag-slot-source="${esc208(id)}"` : ''}>
            <div class="assigned-name">${slot.staff_id ? staffPill(slot.staff_id) : 'ยังไม่จัด'}</div>
            <div class="slot-meta">${esc208(slot.required_role)} ${slot.is_locked?'• locked':''}</div>
            <select class="mobile-roster-select" data-roster-slot-select="${esc208(id)}" ${slot.is_locked?'disabled':''}><option value="">ยังไม่จัด</option>${staffOptionList(slot.staff_id, st => canStaffWorkSlot(st.id, slot))}</select>
            <div class="actions"><button class="tiny-btn" type="button" data-clear-slot="${esc208(id)}">ล้าง</button><button class="tiny-btn" type="button" data-toggle-lock-slot="${esc208(id)}">${slot.is_locked?'ปลดล็อก':'ล็อก'}</button></div>
          </div></td>`;
        }).join('')}</tr>`;
      }).join('')}</tbody></table></div>`;
    } catch (err) {
      console.warn(`${VERSION_V208}: renderRosterGrid fallback`, err);
      return previousRenderRosterGridV208 ? previousRenderRosterGridV208(assignments) : empty('แสดงตารางเวรไม่สำเร็จ');
    }
  };

  const previousRenderSchedulerPageV208 = window.renderSchedulerPage || (typeof renderSchedulerPage === 'function' ? renderSchedulerPage : null);
  if (previousRenderSchedulerPageV208) {
    window.renderSchedulerPage = renderSchedulerPage = function renderSchedulerPageV208(){
      try { return previousRenderSchedulerPageV208.apply(this, arguments); }
      catch (err) {
        console.error(`${VERSION_V208}: scheduler failed`, err);
        return `<div class="card"><h3>จัดตารางเวร</h3>${empty('หน้า Admin โหลดไม่สำเร็จ กรุณากดรีเฟรชหรือเลือกเดือนใหม่')}</div>`;
      }
    };
  }

  window.cnmiPerf.bootLog("app-v545.js",`[${VERSION_V208}] loaded`);
})();
/* =========================================================
   V209 ช4 / งานปั่นเลือด confirmation flow
   - ช4 ไม่สร้าง OT/HR 8 ชม. อัตโนมัติ
   - Staff ปิดรายการค้างได้ด้วย “ทำ ช4 เอง” หรือ “มีคนอยู่แทน / ไม่เบิก”
   - คนที่อยู่แทนต้องกรอก OT เพิ่มตามเวลาจริงเอง
   ========================================================= */
(function(){
  'use strict';
  const VERSION_V209 = 'V209_CH4_COVER_CONFIRMATION_NO_AUTO_OT';
  const CH4_CONFIRM_TABLE_V209 = 'shift_confirmations';

  const previousLoadAllDataV209 = window.loadAllData || (typeof loadAllData === 'function' ? loadAllData : null);
  const previousRenderOtPageV209 = window.renderOtPage || (typeof renderOtPage === 'function' ? renderOtPage : null);
  const previousCalcOtHoursV209 = window.calcOtHours || (typeof calcOtHours === 'function' ? calcOtHours : null);

  function esc209(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function norm209(v){
    try { return normalizeDateKey(v); }
    catch (_) { return String(v || '').slice(0,10); }
  }
  function today209(){
    try { return todayStr(); }
    catch (_) { return new Date().toISOString().slice(0,10); }
  }
  function month209(d=today209()){
    try { return monthKey(new Date(`${d}T00:00:00`)); }
    catch (_) { return String(d || today209()).slice(0,7); }
  }
  function label209(code){
    return (typeof DUTY_LABEL !== 'undefined' && DUTY_LABEL?.[code]) || code || '-';
  }
  function currentSid209(){
    try { return currentStaffId(); }
    catch (_) { return state?.profile?.id || ''; }
  }
  function badge209(text, cls){
    try { return badge(text, cls || statusClass209(text)); }
    catch (_) { return `<span class="badge ${esc209(cls || statusClass209(text))}">${esc209(text)}</span>`; }
  }
  function statusClass209(text){
    if (/ทำเองแล้ว|อยู่แทนแล้ว|ยืนยันแล้ว|อนุมัติแล้ว/.test(String(text))) return 'green';
    if (/ไม่อนุมัติ|ตีกลับ|ส่งกลับ/.test(String(text))) return 'red';
    if (/รอ|ยังไม่|ต้อง/.test(String(text))) return 'orange';
    return 'black';
  }
  function isCh4209(code){
    const c = String(code || '').trim();
    return c === 'ช4' || c === 'ช4A' || c === 'ช4B' || c === 'ช4-MT';
  }
  function isCh3Manual209(code){
    // V251: ช3A/ช3B = ช9 (เวรหลัก 8 ชม.) + ช4 (เวลาส่วนเพิ่มตามจริง)
    // จึงต้องกดยืนยันเวรหลักได้ ไม่จัดเป็น manual-only อีกต่อไป
    return false;
  }
  function isAutoCheckInDuty209(code){
    return !!String(code || '').trim() && !isCh4209(code) && !isCh3Manual209(code);
  }
  function activeStaff209(){
    const list = Array.isArray(state.staff) ? state.staff.filter(s => {
      const activeOk = Object.prototype.hasOwnProperty.call(s, 'active') ? (s.active === true || String(s.active).toLowerCase() === 'true') : (s.is_active !== false && String(s.is_active).toLowerCase() !== 'false');
      const scheduleOk = Object.prototype.hasOwnProperty.call(s, 'schedule') ? (s.schedule === true || String(s.schedule).toLowerCase() === 'true') : true;
      const role = String(s.role || s.position || '').toLowerCase();
      return activeOk && scheduleOk && !role.includes('physician') && !String(s.staff_type || '').includes('แพทย์');
    }) : [];
    try { return orderedStaff(list); }
    catch (_) { return list.sort((a,b) => String(a.nickname || a.full_name || '').localeCompare(String(b.nickname || b.full_name || ''), 'th')); }
  }
  function staffOptions209(selectedId='', excludeId=''){
    return activeStaff209()
      .filter(s => String(s.id) !== String(excludeId || ''))
      .map(s => `<option value="${esc209(s.id)}" ${String(s.id)===String(selectedId)?'selected':''}>${esc209(s.nickname || s.full_name || s.email || s.id)}</option>`)
      .join('');
  }
  function ch4AssignmentsFor209(staffId, date){
    const d = norm209(date);
    return (state.rosterAssignments || [])
      .filter(a => String(a?.staff_id || '') === String(staffId || '') && norm209(a?.duty_date) === d && isCh4209(a?.duty_code))
      .sort((a,b) => String(a?.duty_code || '').localeCompare(String(b?.duty_code || ''), 'th'));
  }
  function dutiesOn209(staffId, date){
    const d = norm209(date);
    return (state.rosterAssignments || [])
      .filter(a => String(a?.staff_id || '') === String(staffId || '') && norm209(a?.duty_date) === d)
      .sort((a,b) => {
        try { return dutySortIndex(a?.duty_code) - dutySortIndex(b?.duty_code); }
        catch (_) { return String(a?.duty_code || '').localeCompare(String(b?.duty_code || ''), 'th'); }
      });
  }
  function assignmentKey209(a){
    return [a?.id || '', norm209(a?.duty_date), a?.staff_id || '', a?.duty_code || ''].map(x => String(x || '').replace(/\|/g, '')).join('|');
  }
  function findCh4Assignment209(key){
    const parts = String(key || '').split('|');
    const [id, date, staffId, dutyCode] = parts;
    return (state.rosterAssignments || []).find(a => {
      if (!isCh4209(a?.duty_code)) return false;
      if (id && String(a?.id || '') === id) return true;
      return norm209(a?.duty_date) === date && String(a?.staff_id || '') === staffId && String(a?.duty_code || '') === dutyCode;
    }) || null;
  }
  function confirmRows209(){ return Array.isArray(state.shiftConfirmations) ? state.shiftConfirmations : []; }
  function confirmationFor209(a){
    const date = norm209(a?.duty_date || a?.work_date);
    const owner = String(a?.staff_id || a?.owner_staff_id || '');
    const code = String(a?.duty_code || a?.shift_type || '');
    const aid = String(a?.id || a?.roster_assignment_id || '');
    return confirmRows209()
      .slice()
      .sort((x,y) => String(y?.updated_at || y?.confirmed_at || y?.covered_at || '').localeCompare(String(x?.updated_at || x?.confirmed_at || x?.covered_at || '')))
      .find(r => {
        const rDate = norm209(r?.work_date || r?.duty_date);
        const rOwner = String(r?.owner_staff_id || r?.staff_id || '');
        const rCode = String(r?.duty_code || r?.shift_type || '');
        const rAid = String(r?.roster_assignment_id || '');
        if (aid && rAid && rAid === aid) return true;
        return rDate === date && rOwner === owner && (rCode === code || (isCh4209(rCode) && isCh4209(code)));
      }) || null;
  }
  function ch4StatusText209(a){
    const rec = confirmationFor209(a);
    const st = String(rec?.status || '').trim();
    if (st === 'completed_self' || st === 'confirmed_self') return 'ทำเองแล้ว';
    if (st === 'covered_by_other') return `มีคนอยู่แทนแล้ว: ${staffNick(rec?.covered_by_staff_id)}`;
    return 'ยังไม่ยืนยัน';
  }
  function ch4Closed209(a){
    const st = String(confirmationFor209(a)?.status || '').trim();
    return st === 'completed_self' || st === 'confirmed_self' || st === 'covered_by_other';
  }
  function hasAttendance209(staffId, date){
    const d = norm209(date);
    return (state.attendance || []).some(a => String(a?.staff_id || '') === String(staffId || '') && norm209(a?.duty_date) === d);
  }
  function isAttendanceReason209(row){ return String(row?.reason || '').includes('ยืนยันอยู่เวร'); }
  function attendanceOtRows209(staffId, date){
    const d = norm209(date);
    return (state.otRequests || []).filter(r => String(r?.staff_id || '') === String(staffId || '') && norm209(r?.work_date) === d && isAttendanceReason209(r));
  }
  function extraOtRows209(staffId, date){
    const d = norm209(date);
    return (state.otRequests || []).filter(r => String(r?.staff_id || '') === String(staffId || '') && norm209(r?.work_date) === d && !isAttendanceReason209(r));
  }
  function firstLatest209(rows){
    return (rows || []).slice().sort((a,b) => String(b?.created_at || '').localeCompare(String(a?.created_at || '')))[0] || null;
  }
  function attendanceStatusText209(staffId, date){
    const ot = firstLatest209(attendanceOtRows209(staffId, date));
    if (ot) {
      const s = String(ot.status || '').trim();
      if (s === 'อนุมัติ') return 'อนุมัติแล้ว';
      if (s === 'ไม่อนุมัติ') return 'ไม่อนุมัติ';
      if (s === 'ส่งกลับแก้ไข') return 'ส่งกลับแก้ไข';
      return 'ยืนยันแล้ว / รออนุมัติ';
    }
    if (hasAttendance209(staffId, date)) return 'ยืนยันแล้ว';
    return 'ยังไม่ได้ยืนยัน';
  }
  function manualStatusText209(staffId, date){
    const ot = firstLatest209(extraOtRows209(staffId, date));
    if (!ot) return 'ต้องบันทึกเวลาจริง';
    const s = String(ot.status || '').trim();
    if (s === 'อนุมัติ') return 'อนุมัติแล้ว';
    if (s === 'ไม่อนุมัติ') return 'ไม่อนุมัติ';
    if (s === 'ส่งกลับแก้ไข') return 'ส่งกลับแก้ไข';
    return 'รอ Admin เทียบ LIS';
  }
  function timeOfExtraOt209(staffId, date){
    const ot = firstLatest209(extraOtRows209(staffId, date));
    const start = String(ot?.start_time || '').trim() || `${pad(otStartHourForDate(norm209(date)))}:00`;
    const end = String(ot?.end_time || '').trim() || 'เวลาจริงที่บันทึก';
    return `${esc209(start)} - ${esc209(end)}`;
  }
  function dutyTimeText209(a){
    const code = String(a?.duty_code || '').trim();
    if (isCh4209(code)) return 'ช4 / งานปั่นเลือด — ไม่คิด 8 ชม. อัตโนมัติ';
    if (isCh3Manual209(code)) return timeOfExtraOt209(a.staff_id, a.duty_date);
    if (code === 'ชบด1' || code === 'ชบด2' || code === 'ชบด3') return '08:00 - 08:00';
    let h = 0;
    try { h = Number(dutyMetrics(a)?.hours || 0); } catch (_) {}
    return h ? `ตามตารางเวร (${h.toFixed(0)} ชม.)` : 'ตามตารางเวร';
  }
  function rowStatusForDuty209(a){
    const code = String(a?.duty_code || '').trim();
    if (isCh4209(code)) return ch4StatusText209(a);
    if (isCh3Manual209(code)) return manualStatusText209(a.staff_id, a.duty_date);
    return attendanceStatusText209(a.staff_id, a.duty_date);
  }
  function statusHintForDuty209(a){
    const code = String(a?.duty_code || '').trim();
    if (isCh4209(code)) return 'ช4 ใช้ปุ่มทำเอง/มีคนอยู่แทน เพื่อปิดรายการค้าง และไม่สร้าง OT 8 ชม. อัตโนมัติ';
    if (isCh3Manual209(code)) return 'ช3A / ช3B ต้องบันทึกเวลาจริงก่อน แล้วรอ Admin เทียบ LIS';
    return 'เวรหลัก กดปุ่มยืนยันอยู่เวรเมื่อมาปฏิบัติงานจริง';
  }
  function explicitHours209(row){
    const raw = `${row?.note || ''} ${row?.reason || ''}`;
    const patterns = [
      /HR_HOURS\s*=\s*(\d+(?:\.\d+)?)/i,
      /จำนวนเวลา\s*OT\s*[:=]?\s*(\d+(?:\.\d+)?)\s*ชั่วโมง/i,
      /จำนวนเวลา\s*(\d+(?:\.\d+)?)\s*ชั่วโมง/i,
      /ชั่วโมงที่ต้องการเบิก\s*[:=]?\s*(\d+(?:\.\d+)?)/i
    ];
    for (const p of patterns) {
      const m = raw.match(p);
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n >= 0) return n;
      }
    }
    const fields = [row?.manual_hours, row?.requested_hours, row?.hours];
    for (const f of fields) {
      const n = Number(f);
      if (Number.isFinite(n) && n > 0) return n;
    }
    return null;
  }

  async function loadCh4Confirmations209(){
    if (!state?.profile || !sb) return;
    const start = (() => {
      try { const d = new Date(); d.setMonth(d.getMonth() - 2); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-01`; }
      catch (_) { return `${month209()}-01`; }
    })();
    const end = (() => {
      try { const d = new Date(); d.setMonth(d.getMonth() + 14); const lastDay = new Date(d.getFullYear(), d.getMonth()+1, 0).getDate(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(lastDay)}`; }
      catch (_) { return `${Number(month209().slice(0,4))+1}-12-31`; }
    })();
    try {
      const res = await sb.from(CH4_CONFIRM_TABLE_V209).select('*').gte('work_date', start).lte('work_date', end).order('work_date', { ascending:false });
      if (res.error) throw res.error;
      state.shiftConfirmations = res.data || [];
      state.shiftConfirmationReadyV209 = true;
    } catch (err) {
      state.shiftConfirmations = [];
      state.shiftConfirmationReadyV209 = false;
      console.warn(`${VERSION_V209}: ${CH4_CONFIRM_TABLE_V209} not available; run supabase_v209_ch4_shift_confirmations.sql`, err);
    }
  }
  if (previousLoadAllDataV209) {
    window.loadAllData = loadAllData = async function loadAllDataV209(){
      await previousLoadAllDataV209.apply(this, arguments);
      await loadCh4Confirmations209();
    };
  }

  function ch4DbNotice209(){
    if (state.shiftConfirmationReadyV209 !== false) return '';
    return `<div class="notice error-notice compact"><b>ยังไม่ได้เปิดตารางบันทึกสถานะ ช4</b><br>ให้ Admin รันไฟล์ <code>supabase_v209_ch4_shift_confirmations.sql</code> ใน Supabase SQL Editor ก่อนใช้ปุ่ม “ทำ ช4 เอง / มีคนอยู่แทน”</div>`;
  }
  function renderCh4ActionButtons209(a){
    if (ch4Closed209(a)) return `<button class="ghost-btn" type="button" disabled>ปิดรายการแล้ว</button>`;
    const key = esc209(assignmentKey209(a));
    return `<div class="actions ch4-actions"><button class="primary-btn" type="button" data-ch4-self="${key}">ทำ ช4 เอง</button><button class="ghost-btn" type="button" data-ch4-cover="${key}">มีคนอยู่แทน / ไม่เบิก</button></div>`;
  }
  function renderCh4TodayCard209(ch4Duties){
    if (!ch4Duties.length) return '';
    return `<div class="notice soft-notice compact ch4-duty-today-box"><b>ช4 / งานปั่นเลือด</b><br><span class="muted">ช4 ไม่สร้าง OT 8 ชม. อัตโนมัติ ถ้าจะเบิกให้กรอกเวลาจริงในส่วนที่ 2</span>${ch4DbNotice209()}<div class="ch4-duty-list">${ch4Duties.map(a => {
      const st = ch4StatusText209(a);
      return `<div class="ch4-duty-item"><div><b>${esc209(label209(a.duty_code))}</b> <span class="muted">${esc209(norm209(a.duty_date))}</span><br>${badge209(st, statusClass209(st))}</div>${renderCh4ActionButtons209(a)}</div>`;
    }).join('')}</div></div>`;
  }
  function renderTodayDutyCard209(){
    const sid = currentSid209();
    const today = today209();
    const duties = dutiesOn209(sid, today);
    const ch4Duties = duties.filter(a => isCh4209(a?.duty_code));
    const ch3ManualDuties = duties.filter(a => isCh3Manual209(a?.duty_code));
    const autoDuties = duties.filter(a => isAutoCheckInDuty209(a?.duty_code));
    const proxyOptions = (typeof selfPaidDutyProxyOptions === 'function' ? selfPaidDutyProxyOptions(today) : []) || [];
    const autoProxyOptions = proxyOptions.filter(x => isAutoCheckInDuty209(x?.assignment?.duty_code));
    const statusText = autoDuties.length ? attendanceStatusText209(sid, today) : (ch3ManualDuties.length ? 'ต้องบันทึกเวลาจริง' : (ch4Duties.length ? 'มีเฉพาะ ช4' : 'ไม่มีเวรที่ต้องยืนยัน'));
    const already = /ยืนยันแล้ว|อนุมัติแล้ว|รออนุมัติ/.test(statusText);
    const canCheckIn = (autoDuties.length > 0 || autoProxyOptions.length > 0) && !already;
    const nonCh4Labels = duties.filter(a => !isCh4209(a?.duty_code)).map(a => label209(a?.duty_code));
    const proxyBox = proxyOptions.length ? `<div class="notice soft-notice compact"><b>วันนี้มีรายการขายเวรแบบกำหนดจำนวนเงินเองที่คุณเป็นคนมาทำแทน</b><br>${proxyOptions.map(x => `ลงชื่อแทนเวรของ ${staffPill(x.assignment.staff_id)} • ${esc209(label209(x.assignment.duty_code))}`).join('<br>')}</div>` : '';
    const manualNotice = ch3ManualDuties.length ? `<div class="notice soft-notice compact"><b>หมายเหตุ:</b> ${esc209(ch3ManualDuties.map(a => label209(a.duty_code)).join(', '))} จะไม่คิด OT อัตโนมัติ ให้กรอกเวลาจริงในฟอร์ม “ขอ OT เพิ่ม / เวรปั่นเลือด” แล้วรอ Admin เทียบ LIS</div>` : '';
    const emptyMessage = !duties.length && !proxyOptions.length ? `<div class="my-duty-empty"><b>วันนี้คุณไม่มีเวรที่ต้องยืนยัน</b><span class="muted">ถ้ามีการอยู่ต่อ/ปั่นเลือดจริง ให้ใช้ฟอร์มขอ OT เพิ่มด้านขวา</span></div>` : '';
    const dutyDetail = (autoDuties.length || ch3ManualDuties.length) ? `<div class="my-duty-detail">
      <div><span class="muted">วันนี้คุณมีเวร</span><b>${esc209(nonCh4Labels.join(' / '))}</b></div>
      <div><span class="muted">เวลา</span><b>${esc209(autoDuties.length ? dutyTimeText209(autoDuties[0]) : dutyTimeText209(ch3ManualDuties[0]))}</b></div>
      <div><span class="muted">สถานะ</span>${badge209(statusText, statusClass209(statusText))}</div>
    </div>` : '';
    return `<div class="card ot-card my-duty-today-card v209-my-duty-card">
      <div class="section-title"><div><h3>ส่วนที่ 1 เวรของฉันวันนี้</h3><p class="hint">ชบด/ช9 ใช้ปุ่มยืนยันเวร ส่วน ช4 ใช้ปุ่มแยกด้านล่าง</p></div></div>
      ${emptyMessage}${dutyDetail}${manualNotice}${renderCh4TodayCard209(ch4Duties)}${proxyBox}
      <button class="primary-btn" data-check-in ${canCheckIn ? '' : 'disabled'}>${already ? 'ลงชื่ออยู่เวรวันนี้แล้ว' : (autoDuties.length || autoProxyOptions.length ? 'ยืนยันอยู่เวร' : 'ไม่มีเวรหลักที่ต้องแตะยืนยัน')}</button>
      <p class="hint gps-help compact">ระบบยกเลิกการตรวจตำแหน่งแล้ว บันทึกได้ทันที • ช4 ไม่สร้าง OT อัตโนมัติ</p>
    </div>`;
  }
  function renderMyMonthDuties209(){
    const sid = currentSid209();
    const key = state.myDutyMonthFilter || state.monthKey || month209();
    const assignments = (state.rosterAssignments || [])
      .filter(a => String(a?.staff_id || '') === String(sid || '') && norm209(a?.duty_date).startsWith(key))
      .sort((a,b) => norm209(a?.duty_date).localeCompare(norm209(b?.duty_date)) || String(a?.duty_code || '').localeCompare(String(b?.duty_code || ''), 'th'));
    const rows = assignments.map(a => {
      const st = rowStatusForDuty209(a);
      return `<tr><td>${formatThaiDate(norm209(a.duty_date))}</td><td><b>${esc209(label209(a.duty_code))}</b></td><td>${esc209(dutyTimeText209(a))}</td><td>${badge209(st, statusClass209(st))}<br><span class="muted">${esc209(statusHintForDuty209(a))}</span></td></tr>`;
    }).join('');
    const cards = assignments.map(a => {
      const st = rowStatusForDuty209(a);
      return `<div class="mobile-card my-duty-month-card"><div class="mobile-day-head"><b>${formatThaiDate(norm209(a.duty_date))}</b>${badge209(st, statusClass209(st))}</div><div><b>เวร:</b> ${esc209(label209(a.duty_code))}</div><div><b>เวลา:</b> ${esc209(dutyTimeText209(a))}</div><span class="muted">${esc209(statusHintForDuty209(a))}</span></div>`;
    }).join('');
    return `<div class="card wide-card my-duty-month-section" style="grid-column:1/-1;">
      <div class="section-title"><div><h3>เวรของฉันเดือนนี้</h3><p class="hint">ช4 แสดงสถานะทำเอง/มีคนอยู่แทน และไม่ผูกกับ OT 8 ชม. อัตโนมัติ</p></div><label class="no-print my-duty-month-filter">เดือน <input type="month" id="myDutyMonthFilter" value="${esc209(key)}"></label></div>
      ${assignments.length ? `<div class="table-wrap my-duty-month-table"><table><thead><tr><th>วันที่</th><th>เวร</th><th>เวลา</th><th>สถานะ</th></tr></thead><tbody>${rows}</tbody></table></div><div class="mobile-cards my-duty-month-cards">${cards}</div>` : empty('ยังไม่มีเวรของฉันในเดือนนี้')}
    </div>`;
  }
  function renderAdminCh4StatusCard209(){
    if (!(typeof isAdmin === 'function' && isAdmin())) return '';
    const key = state.ch4AdminMonthFilter || state.monthKey || month209();
    const ch4Rows = (state.rosterAssignments || [])
      .filter(a => norm209(a?.duty_date).startsWith(key) && isCh4209(a?.duty_code))
      .sort((a,b) => norm209(a?.duty_date).localeCompare(norm209(b?.duty_date)) || staffNick(a?.staff_id).localeCompare(staffNick(b?.staff_id), 'th'));
    const body = ch4Rows.length ? ch4Rows.map(a => {
      const rec = confirmationFor209(a);
      const st = ch4StatusText209(a);
      const note = rec?.covered_note || rec?.note || '';
      return `<tr><td>${formatThaiDate(norm209(a.duty_date))}</td><td>${staffPill(a.staff_id)}</td><td><b>${esc209(label209(a.duty_code))}</b></td><td>${badge209(st, statusClass209(st))}</td><td>${rec?.covered_by_staff_id ? staffPill(rec.covered_by_staff_id) : '-'}</td><td>${esc209(note || '-')}</td></tr>`;
    }).join('') : `<tr><td colspan="6">ไม่มีรายการ ช4 ในเดือนนี้</td></tr>`;
    return `<div class="card wide-card v209-admin-ch4-card" style="grid-column:1/-1;">
      <div class="section-title"><div><h3>สถานะ ช4 / งานปั่นเลือด</h3><p class="hint">Admin ใช้ดูว่า ช4 ยังไม่ยืนยัน / ทำเองแล้ว / มีคนอยู่แทนแล้ว โดยไม่สร้าง OT 8 ชม. อัตโนมัติ</p></div><label>เดือน <input id="ch4AdminMonthFilter" type="month" value="${esc209(key)}"></label></div>
      ${ch4DbNotice209()}
      <div class="table-wrap"><table><thead><tr><th>วันที่</th><th>เจ้าของ ช4</th><th>เวร</th><th>สถานะ</th><th>คนอยู่แทน</th><th>หมายเหตุ</th></tr></thead><tbody>${body}</tbody></table></div>
    </div>`;
  }

  window.calcOtHours = calcOtHours = function calcOtHoursV209(row){
    try {
      if (isAttendanceReason209(row)) {
        const explicit = explicitHours209(row);
        if (explicit !== null) return Math.round(Number(explicit) * 100) / 100;
        const workDate = norm209(row?.work_date);
        const duties = dutiesOn209(row?.staff_id, workDate);
        const auto = duties.filter(a => isAutoCheckInDuty209(a?.duty_code));
        if (!auto.length && duties.some(a => isCh4209(a?.duty_code))) return 0;
      }
    } catch (err) { console.warn(`${VERSION_V209} calc guard fallback`, err); }
    return previousCalcOtHoursV209 ? previousCalcOtHoursV209(row) : 0;
  };

  window.renderOtPage = renderOtPage = function renderOtPageV209(){
    if (typeof isAdmin === 'function' && isAdmin()) {
      const base = previousRenderOtPageV209 ? previousRenderOtPageV209.apply(this, arguments) : '';
      return `${base}${renderAdminCh4StatusCard209()}`;
    }
    const today = today209();
    const mine = (state.otRequests || []).filter(x => String(x?.staff_id || '') === String(currentSid209() || ''));
    return `<div class="grid grid-2 ot-page v206-ot-page v209-ot-page">
      ${renderTodayDutyCard209()}
      <div class="card ot-card">
        <h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3>
        <p class="hint compact">ใช้สำหรับคนที่ทำ ช4 แทน/ปั่นเลือดจริง โดยกรอกเวลาเริ่ม-สิ้นสุดจริงเท่านั้น ไม่ผูกกับ 8 ชั่วโมงอัตโนมัติ</p>
        <form id="otForm" class="form-grid">
          <label>วันที่ <input name="work_date" type="date" value="${esc209(today)}" required></label>
          <label>ตั้งแต่เวลา (Start time) <input name="start_time" type="time" value="${pad(otStartHourForDate(today))}:00" required></label>
          <label>ถึงเวลา (End time) <input name="end_time" type="time" required></label>
          <label>เหตุผล <select name="reason">${(OT_REASONS || []).map(r => `<option value="${esc209(r)}">${esc209(r)}</option>`).join('')}</select></label>
          <label class="wide">รายละเอียด <input name="note" placeholder="เช่น อยู่แทน ช4 ของ... / ปั่นเลือดถึง 18:20 / รอเทียบ LIS"></label>
          <button class="primary-btn wide" type="submit">ยืนยันขอ OT เพิ่ม</button>
        </form>
      </div>
      ${renderMyMonthDuties209()}
      <div class="card wide-card" style="grid-column:1/-1;">
        <div class="section-title"><h3>รายการ OT ของฉัน</h3></div>
        ${renderOtTable(mine)}
      </div>
      <div class="card" style="grid-column:1/-1;">
        <h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">สรุปเฉพาะรายการที่อนุมัติแล้วและยังไม่เบิก</p>${renderOtSummary()}
      </div>
    </div>`;
  };

  async function saveCh4Confirmation209(assignment, status, coveredByStaffId='', note=''){
    if (!assignment) return showToast('ไม่พบรายการ ช4 นี้ กรุณารีเฟรชหน้า', { tone:'error' });
    if (!state.shiftConfirmationReadyV209) return showToast('ยังไม่ได้รัน SQL สำหรับตารางบันทึกสถานะ ช4: supabase_v209_ch4_shift_confirmations.sql', { tone:'error' });
    const now = new Date().toISOString();
    const coveredBy = coveredByStaffId || null;
    const coveredName = coveredBy ? staffNick(coveredBy) : null;
    const payload = {
      roster_assignment_id: assignment.id || null,
      shift_type: 'ช4',
      duty_code: assignment.duty_code || 'ช4',
      work_date: norm209(assignment.duty_date),
      owner_staff_id: assignment.staff_id,
      status,
      covered_by_staff_id: coveredBy,
      covered_by_name: coveredName,
      covered_note: note || null,
      note: note || null,
      confirmed_at: now,
      covered_at: status === 'covered_by_other' ? now : null,
      updated_by: currentSid209()
    };
    const attempts = [
      { ...payload },
      (() => { const p = { ...payload }; delete p.covered_by_name; return p; })(),
      (() => { const p = { ...payload }; delete p.roster_assignment_id; delete p.covered_by_name; return p; })()
    ];
    let lastErr = null;
    for (const p of attempts) {
      try {
        const res = await sb.from(CH4_CONFIRM_TABLE_V209).upsert(p, { onConflict:'work_date,owner_staff_id,duty_code' }).select('*').maybeSingle();
        if (!res.error) return res.data || p;
        lastErr = res.error;
        if (!/column|schema|cache|constraint|conflict/i.test(String(res.error?.message || ''))) break;
      } catch (err) { lastErr = err; }
    }
    throw lastErr || new Error('บันทึกสถานะ ช4 ไม่สำเร็จ');
  }
  async function confirmCh4Self209(key){
    const assignment = findCh4Assignment209(key);
    const ok = typeof confirmDialog === 'function'
      ? await confirmDialog('บันทึกว่าคุณทำ ช4 เองใช่ไหม? ระบบจะไม่สร้าง OT 8 ชม. อัตโนมัติ หากต้องการเบิกให้กรอกเวลาจริงในส่วนที่ 2', 'ยืนยันทำ ช4 เอง')
      : window.confirm('บันทึกว่าคุณทำ ช4 เองใช่ไหม?');
    if (!ok) return;
    setBusy(true, 'กำลังบันทึกสถานะ ช4');
    try {
      await saveCh4Confirmation209(assignment, 'completed_self', '', 'ทำ ช4 เอง');
      await loadAllData(); renderPage();
      showToast('บันทึกว่าทำ ช4 เองแล้ว หากต้องการเบิก OT ให้กรอกเวลาจริงในส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด');
    } catch (err) {
      console.error(`${VERSION_V209} confirm self failed`, err);
      showToast(friendlyDbError ? friendlyDbError(err) : (err?.message || 'บันทึกสถานะ ช4 ไม่สำเร็จ'), { tone:'error' });
    } finally { setBusy(false); }
  }
  function showCh4CoverModal209(key){
    const assignment = findCh4Assignment209(key);
    if (!assignment) return showToast('ไม่พบรายการ ช4 นี้ กรุณารีเฟรชหน้า', { tone:'error' });
    const html = `<div class="v209-ch4-cover-modal"><h2>มีคนอยู่แทน / ไม่เบิก</h2>
      <p class="hint">รายการนี้จะปิดค้างของเจ้าของ ช4 แต่จะไม่สร้าง OT ให้ใคร คนที่อยู่แทนต้องกรอก OT เพิ่มตามเวลาจริงเอง</p>
      <form id="ch4CoverFormV209" class="form-grid">
        <input type="hidden" name="assignment_key" value="${esc209(key)}">
        <label>เจ้าของ ช4 <input value="${esc209(staffNick(assignment.staff_id))}" disabled></label>
        <label>วันที่ <input value="${esc209(norm209(assignment.duty_date))}" disabled></label>
        <label class="wide">ผู้ที่อยู่แทน <select name="covered_by_staff_id" required><option value="">เลือกคนที่อยู่แทน</option>${staffOptions209('', assignment.staff_id)}</select></label>
        <label class="wide">หมายเหตุ <textarea name="covered_note" rows="3" placeholder="เช่น ปั่นเลือดแทน / อยู่แทนช่วงเย็น"></textarea></label>
        <div class="actions wide"><button class="ghost-btn" type="button" data-close-modal>ยกเลิก</button><button class="primary-btn" type="submit">บันทึกว่ามีคนอยู่แทน</button></div>
      </form></div>`;
    showModal(html, { small:true });
  }
  async function saveCh4CoverForm209(form){
    const fd = new FormData(form);
    const key = String(fd.get('assignment_key') || '');
    const assignment = findCh4Assignment209(key);
    const coveredBy = String(fd.get('covered_by_staff_id') || '').trim();
    const note = String(fd.get('covered_note') || '').trim();
    if (!assignment) return showToast('ไม่พบรายการ ช4 นี้ กรุณารีเฟรชหน้า', { tone:'error' });
    if (!coveredBy) return showToast('กรุณาเลือกผู้ที่อยู่แทน', { tone:'error' });
    setBusy(true, 'กำลังบันทึกคนอยู่แทน');
    try {
      await saveCh4Confirmation209(assignment, 'covered_by_other', coveredBy, note || `มีคนอยู่แทน: ${staffNick(coveredBy)}`);
      closeModal();
      await loadAllData(); renderPage();
      showToast(`ปิดรายการ ช4 แล้ว: ${staffNick(coveredBy)} อยู่แทน / ไม่สร้าง OT อัตโนมัติ`);
    } catch (err) {
      console.error(`${VERSION_V209} cover failed`, err);
      showToast(friendlyDbError ? friendlyDbError(err) : (err?.message || 'บันทึกคนอยู่แทนไม่สำเร็จ'), { tone:'error' });
    } finally { setBusy(false); }
  }

  document.addEventListener('click', function(e){
    const selfBtn = e.target?.closest?.('[data-ch4-self]');
    if (selfBtn) {
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      confirmCh4Self209(selfBtn.getAttribute('data-ch4-self'));
      return;
    }
    const coverBtn = e.target?.closest?.('[data-ch4-cover]');
    if (coverBtn) {
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      showCh4CoverModal209(coverBtn.getAttribute('data-ch4-cover'));
      return;
    }
    if (e.target?.closest?.('[data-close-modal]')) {
      e.preventDefault();
      closeModal();
    }
  }, true);

  document.addEventListener('submit', function(e){
    if (e.target?.id !== 'ch4CoverFormV209') return;
    e.preventDefault(); e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    saveCh4CoverForm209(e.target);
  }, true);

  document.addEventListener('change', function(e){
    if (e.target?.id === 'ch4AdminMonthFilter') {
      state.ch4AdminMonthFilter = e.target.value || month209();
      renderPage();
    }
  }, true);

  window.v209Ch4Tools = { isCh4209, ch4StatusText209, confirmationFor209, saveCh4Confirmation209 };
  window.cnmiPerf.bootLog("app-v545.js",`[${VERSION_V209}] loaded`);
})();

/* =========================
   V211 Scheduler Sidebar Hard Navigation Fix
   - Runs from app.js before external V197/V204 patch files.
   - Handles the “จัดตารางเวร” sidebar click at window-capture level before older patches can stop the event.
   - Navigates first, then refreshes duty eligibility in the background so a slow Supabase query cannot make the UI look frozen.
   ========================= */
(function(){
  'use strict';
  const VERSION_V211 = 'V211_SCHEDULER_SIDEBAR_HARD_NAV_FIX';
  if (window.__CNMI_V211_SCHEDULER_HARD_NAV__) return;
  window.__CNMI_V211_SCHEDULER_HARD_NAV__ = true;

  function safeToast211(message, tone){
    try {
      if (typeof showToast === 'function') showToast(message, tone ? { tone } : undefined);
      else console.info(message);
    } catch (_) {
      console.info(message);
    }
  }

  function closeSidebar211(){
    try {
      const sidebar = typeof $ === 'function' ? $('sidebar') : document.getElementById('sidebar');
      if (sidebar) sidebar.classList.remove('open');
      document.body.classList.remove('sidebar-open');
    } catch (_) {}
  }

  function renderSchedulerNow211(){
    try {
      if (!window.__CNMI_V211_SCHEDULER_LAST_CLICK__ || Date.now() - window.__CNMI_V211_SCHEDULER_LAST_CLICK__ > 250) {
        window.__CNMI_V211_SCHEDULER_LAST_CLICK__ = Date.now();
      }
      state.page = 'scheduler';
      closeSidebar211();
      if (typeof renderPage === 'function') renderPage();
      console.info(`${VERSION_V211}: scheduler page rendered`);
      return true;
    } catch (err) {
      console.error(`${VERSION_V211}: cannot render scheduler page`, err);
      safeToast211('เปิดหน้าจัดตารางเวรไม่สำเร็จ กรุณาดู Error สีแดงใน Console', 'error');
      return false;
    }
  }

  function refreshDutyEligibilityInBackground211(){
    window.setTimeout(async function(){
      const refreshFn = window.refreshDutyEligibilityFromDbV197;
      if (typeof refreshFn !== 'function') {
        console.warn(`${VERSION_V211}: refreshDutyEligibilityFromDbV197 not ready; skipped background refresh`);
        return;
      }
      let timer = null;
      try {
        const result = await Promise.race([
          refreshFn({ clearDraft:true, toast:false }),
          new Promise(resolve => { timer = window.setTimeout(() => resolve('__timeout__'), 3500); })
        ]);
        if (timer) window.clearTimeout(timer);
        if (result === '__timeout__') {
          console.warn(`${VERSION_V211}: duty eligibility refresh timeout; scheduler still usable with cached data`);
          safeToast211('เปิดหน้าจัดตารางเวรแล้ว แต่โหลดสิทธิ์เวรล่าสุดช้า ระบบใช้ข้อมูลเดิมก่อน');
          return;
        }
        if (state.page === 'scheduler' && typeof renderPage === 'function') renderPage();
        console.info(`${VERSION_V211}: duty eligibility refreshed after scheduler open`);
      } catch (err) {
        if (timer) window.clearTimeout(timer);
        console.warn(`${VERSION_V211}: duty eligibility refresh failed`, err);
        safeToast211('เปิดหน้าจัดตารางเวรแล้ว แต่โหลดสิทธิ์เวรล่าสุดไม่สำเร็จ ระบบใช้ข้อมูลเดิมก่อน', 'error');
      }
    }, 0);
  }

  function onSchedulerNavClick211(e){
    const nav = e.target && e.target.closest && e.target.closest('[data-page="scheduler"]');
    if (!nav) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    if (renderSchedulerNow211()) refreshDutyEligibilityInBackground211();
  }

  // Register in app.js before the older external V197 listener is loaded.
  window.addEventListener('click', onSchedulerNavClick211, true);
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V211} loaded`);
})();

/* =========================
   V212 Position Management Save + Fast Navigation Diagnostics
   - Exposes the real Supabase client for Console checks: window.supabaseClient / window.sbClient / cnmiSupabaseHealth()
   - Opens Admin > จัดการตำแหน่ง immediately, then refreshes position masters in the background.
   - Saves position master form from window-capture before older submit handlers can swallow the event.
   - Shows/logs Supabase errors instead of appearing as “กดแล้วเงียบ”.
   ========================= */
(function(){
  'use strict';
  const VERSION_V212 = 'V212_POSITION_SAVE_FAST_NAV_DIAGNOSTICS';
  if (window.__CNMI_V212_POSITION_SAVE_FAST_NAV__) return;
  window.__CNMI_V212_POSITION_SAVE_FAST_NAV__ = true;

  const esc212 = (v) => {
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  };
  const toast212 = (msg, tone) => {
    try { if (typeof showToast === 'function') showToast(msg, tone ? { tone } : undefined); else console.info(msg); }
    catch (_) { console.info(msg); }
  };
  const friendly212 = (err) => {
    try { return friendlyDbError(err); }
    catch (_) { return err?.message || err?.details || err?.hint || String(err || 'เกิดข้อผิดพลาด'); }
  };
  const closeSidebar212 = () => {
    try { const sidebar = typeof $ === 'function' ? $('sidebar') : document.getElementById('sidebar'); if (sidebar) sidebar.classList.remove('open'); } catch (_) {}
    try { document.body.classList.remove('sidebar-open'); } catch (_) {}
  };
  const withTimeout212 = (promise, ms, label='operation') => new Promise((resolve, reject) => {
    let done = false;
    const timer = window.setTimeout(() => {
      if (done) return;
      done = true;
      reject(new Error(`${label} timed out after ${ms} ms`));
    }, ms);
    Promise.resolve(promise).then(v => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      resolve(v);
    }, err => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      reject(err);
    });
  });

  function exposeClient212(){
    try {
      if (typeof sb !== 'undefined' && sb) {
        window.supabaseClient = sb;
        window.sbClient = sb;
        // Intentionally do not overwrite window.supabase because that is the Supabase SDK namespace.
      }
    } catch (_) {}
  }

  window.cnmiSupabaseHealth = async function cnmiSupabaseHealth(){
    exposeClient212();
    const client = window.supabaseClient || (typeof sb !== 'undefined' ? sb : null);
    if (!client) {
      console.error(`${VERSION_V212}: Supabase client is not ready. Check config.js and @supabase/supabase-js loading.`);
      return { ok:false, reason:'supabase client not ready' };
    }
    const started = performance.now();
    const out = { ok:true, checks:{}, ms:0 };
    try {
      const session = await client.auth.getSession();
      out.checks.session = { ok:!session.error, hasUser:!!session.data?.session?.user, email:session.data?.session?.user?.email || '' };
      const staff = await withTimeout212(client.from('staff_profiles').select('id,role,email').limit(1), 8000, 'staff_profiles health check');
      out.checks.staff_profiles = { ok:!staff.error, status:staff.status || null, rows:(staff.data || []).length, error:staff.error || null };
      const masters = await withTimeout212(client.from('daily_position_masters').select('id', { count:'exact', head:true }), 8000, 'daily_position_masters health check');
      out.checks.daily_position_masters = { ok:!masters.error, status:masters.status || null, count:masters.count, error:masters.error || null };
      const elig = await withTimeout212(client.from('daily_position_eligibility').select('id', { count:'exact', head:true }), 8000, 'daily_position_eligibility health check');
      out.checks.daily_position_eligibility = { ok:!elig.error, status:elig.status || null, count:elig.count, error:elig.error || null };
    } catch (err) {
      out.ok = false;
      out.error = err?.message || String(err);
      console.error(`${VERSION_V212}: health check failed`, err);
    }
    out.ms = Math.round(performance.now() - started);
    console.table(out.checks || {});
    console.info(`${VERSION_V212}: cnmiSupabaseHealth`, out);
    return out;
  };

  window.setInterval(exposeClient212, 1500);
  document.addEventListener('DOMContentLoaded', () => window.setTimeout(exposeClient212, 0));

  async function refreshPositionMastersFast212({ renderAfter=false, silent=true }={}){
    exposeClient212();
    const client = window.supabaseClient || (typeof sb !== 'undefined' ? sb : null);
    if (!client || !state?.profile) return false;
    try {
      const q = await withTimeout212(
        client.from('daily_position_masters').select('*').order('sort_order', { ascending:true }).order('zone', { ascending:true }).order('code', { ascending:true }),
        6000,
        'daily_position_masters refresh'
      );
      if (q.error) throw q.error;
      state.positionMasters = q.data || [];
      state.positionMastersLoaded = true;
      state.positionMasterLoadError = '';
      console.info(`${VERSION_V212}: daily_position_masters refreshed`, state.positionMasters.length);
      if (renderAfter && state.page === 'positionManagement' && typeof renderPage === 'function') renderPage();
      return true;
    } catch (err) {
      state.positionMastersLoaded = false;
      state.positionMasterLoadError = err?.message || String(err || 'โหลดตำแหน่งไม่สำเร็จ');
      console.warn(`${VERSION_V212}: daily_position_masters refresh failed`, err);
      if (!silent) toast212('โหลดรายการตำแหน่งจาก Supabase ไม่สำเร็จ: ' + friendly212(err), 'error');
      return false;
    }
  }

  window.addEventListener('click', function(e){
    const nav = e.target && e.target.closest && e.target.closest('[data-page="positionManagement"]');
    if (!nav) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    try {
      state.page = 'positionManagement';
      closeSidebar212();
      if (typeof renderPage === 'function') renderPage();
      console.info(`${VERSION_V212}: positionManagement opened immediately`);
      window.setTimeout(() => refreshPositionMastersFast212({ renderAfter:true, silent:true }), 0);
    } catch (err) {
      console.error(`${VERSION_V212}: cannot open positionManagement`, err);
      toast212('เปิดหน้าจัดการตำแหน่งไม่สำเร็จ กรุณาดู Error สีแดงใน Console', 'error');
    }
  }, true);

  function nextSortOrder212(zone, isOuting){
    const target = isOuting || String(zone || '').trim() === 'ออกหน่วย' ? 'ออกหน่วย' : (String(zone || '').trim() || 'Blood Bank');
    const rows = (state.positionMasters || []);
    const max = rows.reduce((m, r) => {
      const rz = (r.is_outing === true || String(r.zone || '').trim() === 'ออกหน่วย') ? 'ออกหน่วย' : (String(r.zone || '').trim() || 'Blood Bank');
      if (rz !== target) return m;
      const n = Number(r.sort_order || 0);
      return Number.isFinite(n) ? Math.max(m, n) : m;
    }, 0);
    return max + 10;
  }

  async function ensurePositionSaveReady212(){
    exposeClient212();
    const client = window.supabaseClient || (typeof sb !== 'undefined' ? sb : null);
    if (!client) throw new Error('ไม่พบ Supabase client: config.js หรือ CDN Supabase อาจยังไม่พร้อม');
    const session = await withTimeout212(client.auth.getSession(), 8000, 'auth session check');
    if (session.error) throw session.error;
    if (!session.data?.session?.user) throw new Error('Session หมดอายุ กรุณา Login ใหม่');
    state.session = session.data.session;
    if (!state.profile && typeof loadProfile === 'function') await loadProfile();
    if (typeof isAdmin === 'function' && !isAdmin()) throw new Error('บัญชีนี้ไม่ใช่ Admin จึงบันทึกจัดการตำแหน่งไม่ได้');
    return client;
  }

  async function savePositionMasterForm212(form){
    const started = performance.now();
    console.info(`${VERSION_V212}: positionMasterForm submit captured`);
    let client = null;
    try {
      client = await ensurePositionSaveReady212();
      if (state.positionMastersLoaded !== true) {
        const ok = await refreshPositionMastersFast212({ renderAfter:false, silent:true });
        if (!ok) throw new Error('ยังโหลดตาราง daily_position_masters ไม่สำเร็จ จึงยังบันทึกไม่ได้');
      }
      const fd = new FormData(form);
      const id = String(fd.get('id') || '').trim();
      if (id && id.startsWith('seed:')) throw new Error('รายการนี้ยังเป็น fallback seed ไม่ใช่ข้อมูลจาก Supabase กรุณารัน supabase_v182_position_management.sql ก่อน');
      const code = String(fd.get('code') || '').trim();
      const zone = String(fd.get('zone') || '').trim() || 'Blood Bank';
      const isOuting = String(fd.get('is_outing')) === 'true' || zone === 'ออกหน่วย';
      const finalZone = isOuting ? 'ออกหน่วย' : zone;
      const isActive = String(fd.get('is_active')) !== 'false';
      if (!code) throw new Error('กรุณากรอกรหัสตำแหน่ง / Code');
      const sortInput = Number(fd.get('sort_order'));
      const payload = {
        code,
        zone: finalZone,
        is_outing: isOuting,
        break_time: String(fd.get('break_time') || '').trim() || '-',
        main_rule: String(fd.get('main_rule') || '').trim() || null,
        job_desc: String(fd.get('job_desc') || '').trim() || null,
        sort_order: id && Number.isFinite(sortInput) ? sortInput : nextSortOrder212(finalZone, isOuting),
        is_active: isActive,
        deleted_at: isActive ? null : new Date().toISOString(),
        updated_by: (typeof currentStaffId === 'function' ? currentStaffId() : state.profile?.id || null)
      };
      const elig = String(fd.get('eligibility_code') || '').trim();
      payload.eligibility_code = elig || (isOuting ? `OUTING:${code}` : null);
      if (!id) payload.created_by = (typeof currentStaffId === 'function' ? currentStaffId() : state.profile?.id || null);

      try { if (typeof setBusy === 'function') setBusy(true, id ? 'กำลังบันทึกการแก้ไขตำแหน่ง' : 'กำลังเพิ่มตำแหน่งใหม่'); } catch (_) {}
      const query = id
        ? client.from('daily_position_masters').update(payload).eq('id', id).select('id,code').maybeSingle()
        : client.from('daily_position_masters').insert(payload).select('id,code').maybeSingle();
      const res = await withTimeout212(query, 12000, id ? 'daily_position_masters update' : 'daily_position_masters insert');
      if (res.error) throw res.error;
      if (!res.data?.id) throw new Error('Supabase ตอบกลับมาแต่ไม่พบ id ที่บันทึก อาจติด RLS หรือ id ไม่ตรงรายการ');

      await refreshPositionMastersFast212({ renderAfter:false, silent:true });
      state.page = 'positionManagement';
      state.editingPositionMasterId = null;
      state.showPositionMasterForm = false;
      if (typeof renderPage === 'function') renderPage();
      toast212(id ? 'บันทึกการแก้ไขตำแหน่งแล้ว' : 'เพิ่มตำแหน่งใหม่แล้ว');
      console.info(`${VERSION_V212}: position master saved`, { id:res.data.id, code:res.data.code, ms:Math.round(performance.now() - started) });
    } catch (err) {
      console.error(`${VERSION_V212}: position master save failed`, err);
      toast212('บันทึกตำแหน่งไม่สำเร็จ: ' + friendly212(err), 'error');
    } finally {
      try { if (typeof setBusy === 'function') setBusy(false); } catch (_) {}
    }
  }

  window.addEventListener('submit', function(e){
    if (e.target?.id !== 'positionMasterForm') return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    savePositionMasterForm212(e.target);
  }, true);

  window.cnmiV212RefreshPositionMasters = refreshPositionMastersFast212;
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V212} loaded`);
})();

/* =========================
   V218 Daytime position slot templates 8-14 staff
   - Dynamic weekday slots by actual working headcount.
   - Adds blank monthly table button.
   - Optional one-click seed to Supabase daily_position_masters.
   ========================= */
(function(){
  'use strict';
  const VERSION_V218 = 'V218_DAY_POSITION_SLOT_TEMPLATES_10_14';

  function esc218(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function normDate218(v){
    try { return normalizeDateKey(v); }
    catch (_) { return String(v || '').slice(0, 10); }
  }
  function bool218(v, fallback=false){
    if (typeof v === 'boolean') return v;
    if (v == null || v === '') return fallback;
    return ['true','1','yes','y','ใช่','active','ใช้งาน'].includes(String(v).trim().toLowerCase());
  }

  const SLOT_DETAIL = {
    report1: 'รับผิดชอบการออกผลตรวจ Routine, ทำหน้าที่คล้องเลือด (Cross-match), พิมพ์รายงาน A4 สำหรับแจ้งผล, และทำ QC LDPRC (Post-storage) เพื่อความถูกต้องของผลแล็บ',
    report2: 'รับผิดชอบการออกผลตรวจ Routine, ทำหน้าที่คล้องเลือด (Cross-match), พิมพ์รายงาน A4 สำหรับแจ้งผล, ตรวจสอบ QC LDPRC (Post-storage) เพื่อความถูกต้องของผลแล็บ',
    approve: 'รับผิดชอบการอนุมัติผลในระบบ LIS, การรับเลือดเข้า Stock, การจ่ายเลือดทั้งกรณีปกติและเร่งด่วน (OR/ER), และการปลดเลือดตามขั้นตอน',
    manualAll: 'รับผิดชอบงานเทคนิคขั้นสูง ได้แก่ การใช้เครื่อง IH-500, การตรวจ Ab ID, งาน Manual ทั้งหมด, การแปะ Bag, วัดค่า pH & Adam, รูดสาย, การปั่นแยกส่วนประกอบโลหิต, ทำ Pool Plt, รูดสาย, QC ถุงเลือด',
    manual1Wide: 'รับผิดชอบงานเทคนิคขั้นสูง ได้แก่ การใช้เครื่อง IH-500, การตรวจ Ab ID, งาน Manual ทั้งหมด, การแปะ Bag, วัดค่า pH & Adam, รูดสาย, การปั่นแยกส่วนประกอบโลหิต',
    manual2Wide: 'รับผิดชอบงานเทคนิคขั้นสูง ได้แก่ การใช้เครื่อง IH-500, การตรวจ Ab ID, งาน Manual ทั้งหมด, การแปะ Bag, ทำ Pool Plt, รูดสาย, QC ถุงเลือด, การปั่นแยกส่วนประกอบโลหิต',
    manual1: 'รับผิดชอบงานเทคนิคขั้นสูง ได้แก่ การใช้เครื่อง IH-500, การตรวจ Ab ID, งาน Manual ทั้งหมด, การแปะ Bag',
    manual2: 'รับผิดชอบงานเทคนิคขั้นสูง ได้แก่ การใช้เครื่อง IH-500, การตรวจ Ab ID, งาน Manual ทั้งหมด, การแปะ Bag',
    manual3: 'วัดค่า pH & Adam, การปั่นแยกส่วนประกอบโลหิต, การแปะ Bag, ทำ Pool Plt, รูดสาย, QC ถุงเลือด',
    bbSupport: 'รับผิดชอบงานสนับสนุนที่ช่วยให้งานในห้อง BB ดำเนินไปอย่างต่อเนื่อง เช่น การรับแล็บ, การเดินส่งเลือด, การรับโทรศัพท์ประสานงาน, และการรับเลือดจากสภากาชาด, และบันทึกอุณหภูมิห้อง BB และ Manual (เช้า-เย็น)',
    register: 'รับผิดชอบงานหน้าด่าน คือการลงทะเบียนผู้บริจาค, คัดกรอง Vital signs (ความดัน, ชีพจร, อุณหภูมิ), และบันทึกอุณหภูมิห้อง Donor (เช้า-เย็น)',
    finger1: 'รับผิดชอบการซักประวัติผู้บริจาค (ประจำห้องสัมภาษณ์ 1) และการเจาะปลายนิ้วเพื่อคัดกรองเบื้องต้น',
    finger2: 'รับผิดชอบการซักประวัติผู้บริจาค (ประจำห้องสัมภาษณ์ 2) และการเจาะปลายนิ้วเพื่อคัดกรองเบื้องต้น',
    main: 'รับผิดชอบงานหลักคือการเจาะเลือดผู้บริจาคและการเก็บเคส Reaction ต่างๆ เพื่อให้เป็นไปตามเป้าหมายของหน่วยบริการ',
    processingFull: 'นำส่งเลือดเข้าห้องปั่น, จัดการเลือดกลุ่ม Infectious, แจ้งตำแหน่ง Manual 3 ว่า ถุงไหน เจาะมาเพื่อ QC ถุงเลือด, รับผิดชอบงานเตรียม Set อุปกรณ์เจาะเลือด, การเติมน้ำดื่ม/ขนมสำหรับผู้บริจาค, และการดูแลความสะอาดเรียบร้อยของเตียงบริจาค',
    processingShort: 'นำส่งเลือดเข้าห้องปั่น, จัดการเลือดกลุ่ม Infectious, แจ้งตำแหน่ง Manual 3 ว่า ถุงไหน เจาะมาเพื่อ QC ถุงเลือด',
    preparing: 'รับผิดชอบงานเตรียม Set อุปกรณ์เจาะเลือด, การเติมน้ำดื่ม/ขนมสำหรับผู้บริจาค, และการดูแลความสะอาดเรียบร้อยของเตียงบริจาค'
  };

  function slot(code, zone, main_rule, break_time, job_desc, sort_order){
    return { code, zone, main_rule, break_time, job_desc, sort_order, is_outing:false, is_active:true, eligibility_code:code };
  }
  const CLERK_TANG = 'Clerk หรือ แตง';
  const MT_TANG = 'MT หรือ แตง';
  const MT_ONLY = 'MT เท่านั้น';

  const DAY_POSITION_SLOT_SETS_218 = {
    10: [
      slot('BB-Report 1', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report1, 1),
      slot('BB-Report 2', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report2, 2),
      slot('BB-Approve', 'Blood Bank', MT_ONLY, '12:00', SLOT_DETAIL.approve, 3),
      slot('BB-Manual', 'Manual', MT_ONLY, '12:00', SLOT_DETAIL.manualAll, 4),
      slot('BB-Support', 'Blood Bank', CLERK_TANG, '12:00', SLOT_DETAIL.bbSupport, 5),
      slot('DR-Register', 'Donor Room', CLERK_TANG, '12:00', SLOT_DETAIL.register, 6),
      slot('DR-Finger+Interview', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.finger1, 7),
      slot('DR-Main 1', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 8),
      slot('DR-Main 2', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 9),
      slot('DR-Processing', 'Donor Room', MT_ONLY, '12:00', SLOT_DETAIL.processingFull, 10)
    ],
    11: [
      slot('BB-Report 1', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report1, 1),
      slot('BB-Report 2', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report2, 2),
      slot('BB-Approve', 'Blood Bank', MT_ONLY, '12:00', SLOT_DETAIL.approve, 3),
      slot('BB-Manual 1', 'Manual', MT_ONLY, '11:00', SLOT_DETAIL.manual1Wide, 4),
      slot('BB-Manual 2', 'Manual', MT_ONLY, '11:00', SLOT_DETAIL.manual2Wide, 5),
      slot('BB-Support', 'Blood Bank', CLERK_TANG, '12:00', SLOT_DETAIL.bbSupport, 6),
      slot('DR-Register', 'Donor Room', CLERK_TANG, '12:00', SLOT_DETAIL.register, 7),
      slot('DR-Finger+Interview', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.finger1, 8),
      slot('DR-Main 1', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 9),
      slot('DR-Main 2', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 10),
      slot('DR-Processing', 'Donor Room', MT_ONLY, '12:00', SLOT_DETAIL.processingFull, 11)
    ],
    12: [
      slot('BB-Report 1', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report1, 1),
      slot('BB-Report 2', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report2, 2),
      slot('BB-Approve', 'Blood Bank', MT_ONLY, '12:00', SLOT_DETAIL.approve, 3),
      slot('BB-Manual 1', 'Manual', MT_ONLY, '11:00', SLOT_DETAIL.manual1Wide, 4),
      slot('BB-Manual 2', 'Manual', MT_ONLY, '11:00', SLOT_DETAIL.manual2Wide, 5),
      slot('BB-Support', 'Blood Bank', CLERK_TANG, '12:00', SLOT_DETAIL.bbSupport, 6),
      slot('DR-Register', 'Donor Room', CLERK_TANG, '12:00', SLOT_DETAIL.register, 7),
      slot('DR-Finger+Interview 1', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.finger1, 8),
      slot('DR-Finger+Interview 2', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.finger2, 9),
      slot('DR-Main 1', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 10),
      slot('DR-Main 2', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 11),
      slot('DR-Processing', 'Donor Room', MT_ONLY, '12:00', SLOT_DETAIL.processingFull, 12)
    ],
    13: [
      slot('BB-Report 1', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report1, 1),
      slot('BB-Report 2', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report2, 2),
      slot('BB-Approve', 'Blood Bank', MT_ONLY, '12:00', SLOT_DETAIL.approve, 3),
      slot('BB-Manual 1', 'Manual', MT_ONLY, '11:00', SLOT_DETAIL.manual1, 4),
      slot('BB-Manual 2', 'Manual', MT_ONLY, '11:00', SLOT_DETAIL.manual2, 5),
      slot('BB-Manual 3', 'Manual', MT_ONLY, '12:00', SLOT_DETAIL.manual3, 6),
      slot('BB-Support', 'Blood Bank', CLERK_TANG, '12:00', SLOT_DETAIL.bbSupport, 7),
      slot('DR-Register', 'Donor Room', CLERK_TANG, '12:00', SLOT_DETAIL.register, 8),
      slot('DR-Finger+Interview 1', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.finger1, 9),
      slot('DR-Finger+Interview 2', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.finger2, 10),
      slot('DR-Main 1', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 11),
      slot('DR-Main 2', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 12),
      slot('DR-Processing', 'Donor Room', MT_ONLY, '12:00', SLOT_DETAIL.processingFull, 13)
    ],
    14: [
      slot('BB-Report 1', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report1, 1),
      slot('BB-Report 2', 'Blood Bank', MT_ONLY, '11:00', SLOT_DETAIL.report2, 2),
      slot('BB-Approve', 'Blood Bank', MT_ONLY, '12:00', SLOT_DETAIL.approve, 3),
      slot('BB-Manual 1', 'Manual', MT_ONLY, '11:00', SLOT_DETAIL.manual1, 4),
      slot('BB-Manual 2', 'Manual', MT_ONLY, '11:00', SLOT_DETAIL.manual2, 5),
      slot('BB-Manual 3', 'Manual', MT_ONLY, '12:00', SLOT_DETAIL.manual3, 6),
      slot('BB-Support', 'Blood Bank', CLERK_TANG, '12:00', SLOT_DETAIL.bbSupport, 7),
      slot('DR-Register', 'Donor Room', CLERK_TANG, '12:00', SLOT_DETAIL.register, 8),
      slot('DR-Finger+Interview 1', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.finger1, 9),
      slot('DR-Finger+Interview 2', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.finger2, 10),
      slot('DR-Main 1', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 11),
      slot('DR-Main 2', 'Donor Room', MT_TANG, '12:00', SLOT_DETAIL.main, 12),
      slot('DR-Processing', 'Donor Room', MT_ONLY, '12:00', SLOT_DETAIL.processingShort, 13),
      slot('DR-Preparing', 'Donor Room', CLERK_TANG, '12:00', SLOT_DETAIL.preparing, 14)
    ]
  };

  function cloneSlots218(list){ return (list || []).map(p => ({ ...p })); }
  function maxDaySlots218(){ return cloneSlots218(DAY_POSITION_SLOT_SETS_218[14]); }
  function allDaySlotTemplates218(){
    const map = new Map();
    [8,9,10,11,12,13,14].forEach(n => (DAY_POSITION_SLOT_SETS_218[n] || []).forEach(p => { if (!map.has(p.code)) map.set(p.code, { ...p }); }));
    return Array.from(map.values()).sort((a,b) => (a.sort_order || 999) - (b.sort_order || 999) || String(a.code).localeCompare(String(b.code), 'th'));
  }
  function staffCountBucket218(count){
    const n = Number(count || 0);
    if (n <= 8) return 8;
    if (n >= 14) return 14;
    return Math.max(8, Math.min(14, Math.round(n)));
  }
  function workingStaffForPositionDate218(date){
    const d = normDate218(date);
    try { return dailyWorkingStaff(d); }
    catch (_) {
      return (state.staff || []).filter(s => {
        try { return isDailyPositionEnabled(s) && !isActiveLeaveOn(s.id, d); }
        catch (err) { return s?.is_active || s?.active; }
      });
    }
  }
  function daySlotBucketForDate218(date){ return staffCountBucket218(workingStaffForPositionDate218(date).length); }
  function daySlotsForDate218(date){ return cloneSlots218(DAY_POSITION_SLOT_SETS_218[daySlotBucketForDate218(date)] || DAY_POSITION_SLOT_SETS_218[10]); }
  function findDaySlotByCode218(code){
    const base = String(code || '').trim();
    if (!base) return null;
    return allDaySlotTemplates218().find(p => p.code === base) || null;
  }
  function isDaySlotCode218(code){ return !!findDaySlotByCode218(code); }
  function isOutingPosition218(p){ return p?.is_outing === true || String(p?.zone || '') === 'ออกหน่วย' || String(p?.eligibility_code || '').startsWith('OUTING:'); }
  function outingTemplates218(){
    try {
      if (window.cnmiPositionCatalogV182?.outingPositions182) return window.cnmiPositionCatalogV182.outingPositions182();
    } catch (_) {}
    return cloneSlots218(typeof OUTING_POSITIONS !== 'undefined' ? OUTING_POSITIONS : []).map((p, i) => ({ ...p, is_outing:true, sort_order:100 + i }));
  }

  const oldPositionRuleOk218 = window.positionRuleOk || (typeof positionRuleOk === 'function' ? positionRuleOk : null);
  window.positionRuleOk = positionRuleOk = function positionRuleOkV218(staff, rule){
    if (!staff) return false;
    const text = String(rule || '');
    const nick = String(staff.nickname || '').trim();
    const type = String(staff.staff_type || '').trim();
    const isClerk = ['เคิก','Clerk','clerk','เจ้าหน้าที่ธุรการ'].includes(type) || text.toLowerCase().includes('clerk');
    if ((text.toLowerCase().includes('clerk') || text.includes('เคิก')) && text.includes('แตง') && !text.includes('MT')) {
      return isClerk || nick === 'แตง';
    }
    if (text.includes('MT') && text.includes('แตง')) return type === 'MT' || nick === 'แตง';
    return oldPositionRuleOk218 ? oldPositionRuleOk218(staff, rule) : true;
  };

  const oldPositionEligible218 = window.positionEligible || (typeof positionEligible === 'function' ? positionEligible : null);
  window.positionEligible = positionEligible = function positionEligibleV218(staff, positionCode){
    if (!staff || !positionCode) return false;
    const key = String(positionCode || '').trim();
    const rec = (state.positionEligibility || []).find(x => String(x.staff_id) === String(staff.id) && String(x.position_code) === key);
    if (rec) return !!rec.is_eligible;
    const hasAny = (state.positionEligibility || []).some(x => String(x.position_code) === key);
    if (!hasAny && isDaySlotCode218(key)) return true;
    return oldPositionEligible218 ? oldPositionEligible218(staff, key) : !hasAny;
  };

  window.positionCandidateOk = positionCandidateOk = function positionCandidateOkV218(staff, positionRow, date){
    const d = normDate218(date || (typeof todayStr === 'function' ? todayStr() : ''));
    const eligibilityKey = positionRow?.eligibility_code || positionRow?.code || positionRow?.position_code;
    try {
      return isDailyPositionEnabled(staff)
        && !isActiveLeaveOn(staff.id, d)
        && positionRuleOk(staff, positionRow?.main_rule)
        && positionEligible(staff, eligibilityKey);
    } catch (_) { return false; }
  };

  window.positionTemplateForDate = positionTemplateForDate = function positionTemplateForDateV218(date){
    const d = normDate218(date);
    try { if (isNoPositionDay(d)) return []; } catch (_) {}
    try { if (hasOuting(d)) return outingTemplates218(); } catch (_) {}
    return daySlotsForDate218(d);
  };
  window.positionTemplateByCode = positionTemplateByCode = function positionTemplateByCodeV218(code, date){
    const base = String(typeof positionBaseCode === 'function' ? positionBaseCode(code) : code || '').trim();
    if (!base) return null;
    const d = normDate218(date || (typeof todayStr === 'function' ? todayStr() : ''));
    const dayList = [...daySlotsForDate218(d), ...allDaySlotTemplates218()];
    const foundDay = dayList.find(p => p.code === base || p.eligibility_code === base);
    if (foundDay) return { ...foundDay };
    const out = outingTemplates218().find(p => p.code === base || p.eligibility_code === base);
    if (out) return { ...out };
    try {
      const old = window.cnmiPositionCatalogV182?.positionCatalog182?.({ includeInactive:true })?.find(p => p.code === base || p.eligibility_code === base);
      if (old) return old;
    } catch (_) {}
    return null;
  };
  window.positionZoneForCode = positionZoneForCode = function positionZoneForCodeV218(code, fallback=''){
    return positionTemplateByCode(code)?.zone || fallback || 'รอตรวจสอบ';
  };
  window.positionSortIndex = positionSortIndex = function positionSortIndexV218(code, date){
    const base = String(typeof positionBaseCode === 'function' ? positionBaseCode(code) : code || '').trim();
    const list = [...daySlotsForDate218(date), ...outingTemplates218(), { code:'รอตรวจสอบ', sort_order:9999 }];
    const idx = list.findIndex(p => p.code === base || p.eligibility_code === base);
    return idx >= 0 ? idx : 9999;
  };
  window.monthPositionRoleOptionsForDate = monthPositionRoleOptionsForDate = function monthPositionRoleOptionsForDateV218(date, currentCode=''){
    const d = normDate218(date);
    if (!d) return [];
    if (isWeekend(d) || isHolidayDate(d)) return [];
    let allowed = [];
    if (hasOuting(d)) {
      allowed = [...daySlotsForDate218(d).filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual'), ...outingTemplates218()];
    } else {
      allowed = daySlotsForDate218(d);
    }
    const current = String(currentCode || '').trim();
    if (current && !allowed.some(p => p.code === current)) {
      const row = positionTemplateByCode(current, d);
      if (row?.code) allowed.push(row);
    }
    const seen = new Set();
    return allowed.filter(p => p?.code && !seen.has(p.code) && seen.add(p.code));
  };
  window.makeMonthPositionRow = makeMonthPositionRow = function makeMonthPositionRowV218(date, staffId, code){
    const d = normDate218(date);
    const base = positionTemplateByCode(code, d) || {};
    return { work_date:d, position_code:String(code || '').trim(), zone:base.zone || 'รอตรวจสอบ', break_time:base.break_time || '-', main_rule:base.main_rule || '', job_desc:base.job_desc || '', staff_id:staffId, updated_by:currentStaffId() };
  };

  function activeLeaveIndex218(dates){
    const out = new Map();
    (state.leaves || []).forEach(l => {
      const sid = String(l?.staff_id || '');
      if (!sid) return;
      try { if (typeof isLeaveEffective === 'function' && !isLeaveEffective(l)) return; } catch (_) {}
      (dates || []).forEach(d => {
        try { if (overlapsDate(l, d) && !out.has(`${sid}|${d}`)) out.set(`${sid}|${d}`, l); } catch (_) {}
      });
    });
    return out;
  }
  function isNoDutyLeave218(row){
    try { return isNoDutyLeaveType(row); } catch (_) {}
    const t = String(row?.type || row?.leave_type || '').split(':::')[0].trim();
    return t === 'ไม่รับเวร';
  }
  function leaveText218(row){
    try { return leaveDisplayType(row); } catch (_) { return String(row?.type || row?.leave_type || 'ลาอื่นๆ').split(':::')[0].trim(); }
  }
  function expectedForDate218(date){
    const d = normDate218(date);
    if (!d || isWeekend(d) || isHolidayDate(d)) return [];
    if (hasOuting(d)) return [...daySlotsForDate218(d).filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual'), ...outingTemplates218()];
    return daySlotsForDate218(d);
  }
  function renderMissingCell218(date, assignedByDate){
    const d = normDate218(date);
    if (isWeekend(d) || isHolidayDate(d)) return `<th class="missing-role-cell no-position-day">ไม่จัด</th>`;
    const assigned = assignedByDate.get(d) || new Set();
    const missing = expectedForDate218(d).filter(p => !assigned.has(p.code));
    const bucket = daySlotBucketForDate218(d);
    if (!missing.length) return `<th class="missing-role-cell complete">ครบ<br><small>${bucket} คน</small></th>`;
    return `<th class="missing-role-cell has-missing" title="ชุดสล็อต ${bucket} คน">${missing.map(p => `<span>${esc218(p.code)}</span>`).join('')}<small>${bucket} คน</small></th>`;
  }
  function renderMonthCell218(staff, date, cellRows, canEdit, leaveIndex){
    const d = normDate218(date);
    if (isWeekend(d) || isHolidayDate(d)) return `<td class="matrix-cell no-position-day ${isHolidayDate(d) ? 'holiday-cell' : 'weekend-cell'}"><span>${isHolidayDate(d) ? 'HOLIDAY' : 'WEEKEND'}</span></td>`;
    const leaveRow = leaveIndex.get(`${String(staff?.id || '')}|${d}`) || null;
    const realLeave = !!leaveRow && !isNoDutyLeave218(leaveRow);
    const row = (cellRows || [])[0] || null;
    const cleanCodes = (cellRows || []).map(r => String(r?.position_code || r?.code || '').trim()).filter(Boolean);
    const cls = `${hasOuting(d) ? 'outing-cell' : ''} ${realLeave ? 'leave-cell ' + leaveCellClass(leaveRow) : ''} ${!cleanCodes.length && !realLeave ? 'needs-review-cell' : ''}`.trim();
    if (canEdit && !realLeave) {
      const current = row?.position_code || '';
      const options = monthPositionRoleOptionsForDate(d, current);
      return `<td class="matrix-cell ${cls}"><select class="month-position-select" data-month-position-edit="${esc218(d)}|${esc218(staff?.id || '')}"><option value="">รอตรวจสอบ</option>${options.map(t => `<option value="${esc218(t.code)}" ${current===t.code?'selected':''}>${esc218(t.code)}</option>`).join('')}</select>${hasOuting(d) ? '<div class="cell-note">ออกหน่วย</div>' : ''}</td>`;
    }
    const text = cleanCodes.length ? cleanCodes.join(' / ') : (realLeave ? leaveText218(leaveRow) : '');
    const safeText = esc218(text);
    return `<td class="matrix-cell ${cls}">${safeText ? `<span title="${safeText}">${safeText}</span>` : ''}${hasOuting(d) && cleanCodes.length ? '<div class="cell-note">ออกหน่วย</div>' : ''}</td>`;
  }
  window.renderMonthPositionMatrix = renderMonthPositionMatrix = function renderMonthPositionMatrixV218(rows, dates){
    rows = Array.isArray(rows) ? rows : [];
    dates = Array.isArray(dates) ? dates : [];
    if (!rows.length) return empty('ยังไม่มีแผนรายเดือน กด “สร้างตารางเปล่า” หรือ “สร้างแผนทั้งเดือน” ก่อน');
    const byCell = Object.create(null);
    const assignedByDate = new Map();
    rows.forEach((r, idx) => {
      const sid = String(r?.staff_id || '');
      const d = normDate218(r?.work_date);
      if (!sid || !d) return;
      (byCell[`${sid}|${d}`] ||= []).push({ ...r, _idx:idx });
      const code = String(r?.position_code || r?.code || '').trim();
      if (code && code !== 'รอตรวจสอบ') {
        if (!assignedByDate.has(d)) assignedByDate.set(d, new Set());
        assignedByDate.get(d).add(code);
      }
    });
    const rowStaffIds = new Set(rows.map(r => String(r?.staff_id || '')).filter(Boolean));
    const displayStaff = orderedStaff((state.staff || []).filter(s => isDailyPositionEnabled(s) || rowStaffIds.has(String(s.id))));
    const canEdit = isAdmin() && state.page === 'positionMonth';
    const leaveIndex = activeLeaveIndex218(dates);
    const heads = dates.map(date => { const d = parseDate(date); const cls = isHolidayDate(date) ? 'holiday-head' : isWeekend(date) ? 'weekend-head' : hasOuting(date) ? 'outing-head' : ''; return `<th class="date-head ${cls}"><b>${d.getDate()}</b><br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span></th>`; }).join('');
    const missing = dates.map(date => renderMissingCell218(date, assignedByDate)).join('');
    return `<div class="monthly-matrix-wrap v218-position-matrix"><div class="matrix-legend"><span class="legend-box weekend"></span> WEEKEND/HOLIDAY = ไม่จัดตำแหน่ง <span class="legend-box outing"></span> ออกหน่วย <span class="legend-box leave"></span> ใช้ชุดสล็อตกลางวัน 8-14 คนตามจำนวนเจ้าหน้าที่ที่มาทำงานจริง ${canEdit ? '<span class="hint">Admin เลือกตำแหน่งในช่องได้ แล้วกดบันทึกแผนทั้งเดือน</span>' : ''}</div><div class="table-wrap month-position-matrix"><table><thead><tr><th class="sticky-col staff-col">เจ้าหน้าที่</th><th class="sticky-col summary-col">สรุป</th>${heads}</tr><tr class="missing-role-row"><th class="sticky-col staff-col missing-role-head">ยังขาด</th><th class="sticky-col summary-col missing-role-head">-</th>${missing}</tr></thead><tbody>${displayStaff.map(st => { const bg = staffColor(st); const fg = textColorFor(bg); return `<tr><td class="sticky-col staff-col staff-color-cell" style="background:${esc218(bg)};color:${esc218(fg)}"><div class="matrix-staff-name"><b>${esc218(st.nickname || st.full_name || '-')}</b><small>${esc218(st.staff_type || '')}</small></div></td><td class="sticky-col summary-col summary-action-cell"><button class="tiny-btn staff-summary-trigger compact-staff-summary" data-month-position-stat="${esc218(st.id)}" type="button">ดูสรุป</button></td>${dates.map(date => renderMonthCell218(st, date, byCell[`${st.id}|${date}`] || [], canEdit, leaveIndex)).join('')}</tr>`; }).join('')}</tbody></table></div></div>`;
  };

  window.buildMonthlyPositionDraft = buildMonthlyPositionDraft = function buildMonthlyPositionDraftV218(key){
    const { y, m, last } = getMonthRange(key);
    const rows = [];
    const counts = {};
    const serialMap = {};
    const addCount = (staffId, code) => {
      if (!staffId || !code) return;
      counts[staffId] = counts[staffId] || { total:0, byCode:{}, byZone:{}, load:0 };
      const zone = positionZoneForCode(code);
      counts[staffId].total += 1;
      counts[staffId].byCode[code] = (counts[staffId].byCode[code] || 0) + 1;
      counts[staffId].byZone[zone] = (counts[staffId].byZone[zone] || 0) + 1;
      counts[staffId].load = (counts[staffId].load || 0) + (typeof positionLoadWeight === 'function' ? positionLoadWeight(code) : 1);
    };
    const chooseForPosition = (position, date, pool, used) => {
      const candidates = pool.filter(st => !used.has(st.id) && positionCandidateOk(st, position, date));
      candidates.sort((a,b) => monthPositionCandidateScore(a, position, counts, rows, date) - monthPositionCandidateScore(b, position, counts, rows, date) || compareStaffOrder(a,b));
      return candidates[0] || null;
    };
    const addRow = (staff, date, position) => { if (!staff || !position) return; rows.push(rowForStaffPosition(staff, date, position, serialMap)); addCount(staff.id, position.code); };
    for (let day = 1; day <= last; day++) {
      const date = `${y}-${pad(m)}-${pad(day)}`;
      if (isNoPositionDay(date)) continue;
      const working = workingStaffForPositionDate218(date);
      if (!working.length) continue;
      const used = new Set();
      if (hasOuting(date)) {
        const participantIds = new Set(outingParticipants(date));
        const outingPool = working.filter(st => participantIds.has(st.id));
        const roomPool = working.filter(st => !participantIds.has(st.id));
        outingTemplates218().forEach(p => { const st = chooseForPosition(p, date, outingPool, used); if (st) { used.add(st.id); addRow(st, date, p); } });
        const roomSlots = daySlotsForDate218(date).filter(p => p.zone === 'Blood Bank' || p.zone === 'Manual');
        roomSlots.forEach(p => { const st = chooseForPosition(p, date, roomPool, used); if (st) { used.add(st.id); addRow(st, date, p); } });
        roomPool.filter(st => !used.has(st.id)).forEach(st => rows.push(reviewRowForStaff(st, date, 'คนอยู่ห้องมากกว่าช่อง Blood Bank/Manual ในวันออกหน่วย')));
        outingPool.filter(st => !used.has(st.id)).forEach(st => rows.push(reviewRowForStaff(st, date, 'คนออกหน่วยมากกว่าช่องออกหน่วย')));
        continue;
      }
      daySlotsForDate218(date).forEach(p => { const st = chooseForPosition(p, date, working, used); if (st) { used.add(st.id); addRow(st, date, p); } });
      working.filter(st => !used.has(st.id)).forEach(st => rows.push(reviewRowForStaff(st, date, 'จำนวนคนทำงานมากกว่าชุดสล็อต 14 คน กรุณาเพิ่มตำแหน่งเสริมเอง')));
    }
    return { monthKey:key, rows };
  };

  function buildBlankMonthlyPositionDraft218(key){
    const { y, m, last } = getMonthRange(key);
    const rows = [];
    for (let day = 1; day <= last; day++) {
      const date = `${y}-${pad(m)}-${pad(day)}`;
      if (isNoPositionDay(date)) continue;
      workingStaffForPositionDate218(date).forEach(st => rows.push({ work_date:date, position_code:'', zone:'', break_time:'', main_rule:'', job_desc:'', staff_id:st.id, updated_by:currentStaffId() }));
    }
    return { monthKey:key, rows };
  }

  const oldRenderPositionMonthPage218 = window.renderPositionMonthPage || (typeof renderPositionMonthPage === 'function' ? renderPositionMonthPage : null);
  if (oldRenderPositionMonthPage218) {
    window.renderPositionMonthPage = renderPositionMonthPage = function renderPositionMonthPageV218(){
      let html = String(oldRenderPositionMonthPage218.apply(this, arguments) || '');
      if (!html.includes('data-create-blank-month-positions')) {
        html = html.replace('<button class="soft-btn" data-generate-month-positions>สร้างแผนทั้งเดือน</button>', '<button class="ghost-btn" data-create-blank-month-positions>สร้างตารางเปล่า</button><button class="soft-btn" data-generate-month-positions>สร้างแผนทั้งเดือน</button>');
      }
      const hint = '<div class="notice soft-notice compact v218-slot-note"><b>ชุดสล็อตกลางวันอัตโนมัติ:</b> ระบบเลือกชุด 8, 9, 10, 11, 12, 13 หรือ 14 ตำแหน่งตามจำนวนเจ้าหน้าที่ที่มาทำงานจริงในแต่ละวัน เช่น คนลาออก/เข้าใหม่/ลางาน ระบบจะลดหรือเพิ่มช่องให้ตามชุดที่กำหนดไว้</div>';
      if (!html.includes('v218-slot-note')) html = html.replace(/(<\/div>\s*<div class="monthly-matrix-wrap|<\/div>\s*<div class="empty-state)/, `${hint}$1`);
      return html;
    };
  }

  function injectManagementTools218(){
    if (state.page !== 'positionManagement') return;
    const root = document.getElementById('pageContent');
    if (!root || root.querySelector('.v218-position-slot-tools')) return;
    const box = document.createElement('div');
    box.className = 'card wide-card v218-position-slot-tools';
    box.innerHTML = `<div class="section-title"><div><h3>ชุดสล็อตกลางวัน 8-14 คน</h3><p class="hint">ใช้เป็น Template หลักของหน้า “ตารางตำแหน่งกลางวัน รายวัน/รายเดือน” โดยเลือกตามจำนวนคนที่มาทำงานจริงในวันนั้น</p></div><div class="actions"><button class="primary-btn" data-seed-day-slots-218>อัปเดตฐานข้อมูลเป็นชุดสล็อต 14 ช่อง</button></div></div><div class="position-slot-preview218">${[8,9,10,11,12,13,14].map(n => `<details><summary><b>${n} คน</b> <span class="badge blue">${DAY_POSITION_SLOT_SETS_218[n].length} ตำแหน่ง</span></summary><div>${DAY_POSITION_SLOT_SETS_218[n].map(p => `<span class="mini-status">${esc218(p.code)}</span>`).join(' ')}</div></details>`).join('')}</div><p class="hint">ปุ่มอัปเดตจะเพิ่ม/แก้ไขตำแหน่งชุด 14 ช่อง และปิดใช้งานตำแหน่งปกติเก่าที่ไม่อยู่ในชุดนี้ ส่วนตำแหน่งออกหน่วยจะไม่ถูกลบ</p>`;
    root.prepend(box);
  }
  const oldRenderPage218 = window.renderPage || (typeof renderPage === 'function' ? renderPage : null);
  if (oldRenderPage218) {
    window.renderPage = renderPage = function renderPageV218(){
      const ret = oldRenderPage218.apply(this, arguments);
      try { injectManagementTools218(); } catch (err) { console.warn(`${VERSION_V218}: inject tools failed`, err); }
      return ret;
    };
  }

  async function seedDaySlotsToSupabase218(){
    if (!isAdmin()) return showToast('เฉพาะ Admin เท่านั้น');
    if (!sb) return showToast('ไม่พบ Supabase client');
    const ok = await confirmDialog('อัปเดตฐานข้อมูลตำแหน่งปกติเป็นชุดสล็อต 14 ช่อง และปิดใช้งานตำแหน่งปกติเก่าที่ไม่อยู่ในชุดนี้?', 'ยืนยันอัปเดตชุดสล็อตกลางวัน');
    if (!ok) return;
    try { setBusy(true, 'กำลังอัปเดตชุดสล็อตกลางวัน'); } catch (_) {}
    try {
      const desired = maxDaySlots218();
      const desiredCodes = new Set(desired.map(p => p.code));
      const existingRes = await sb.from('daily_position_masters').select('*');
      if (existingRes.error) throw existingRes.error;
      const existing = existingRes.data || [];
      for (const row of existing) {
        const isOuting = isOutingPosition218(row);
        const code = String(row?.code || '').trim();
        if (!isOuting && code && !desiredCodes.has(code) && row.is_active !== false) {
          const res = await sb.from('daily_position_masters').update({ is_active:false, deleted_at:new Date().toISOString(), updated_by:currentStaffId() }).eq('id', row.id);
          if (res.error) throw res.error;
        }
      }
      for (const p of desired) {
        const payload = {
          code:p.code,
          zone:p.zone,
          is_outing:false,
          break_time:p.break_time || '-',
          main_rule:p.main_rule || null,
          job_desc:p.job_desc || null,
          sort_order:p.sort_order || 999,
          eligibility_code:p.eligibility_code || p.code,
          is_active:true,
          deleted_at:null,
          updated_by:currentStaffId()
        };
        const found = existing.find(x => String(x?.code || '') === p.code && !isOutingPosition218(x));
        const res = found?.id
          ? await sb.from('daily_position_masters').update(payload).eq('id', found.id)
          : await sb.from('daily_position_masters').insert({ ...payload, created_by:currentStaffId() });
        if (res.error) throw res.error;
      }
      if (typeof window.cnmiV212RefreshPositionMasters === 'function') await window.cnmiV212RefreshPositionMasters({ renderAfter:false, silent:true });
      else if (typeof refreshPositionMasters182 === 'function') await refreshPositionMasters182({ silent:true });
      renderPage();
      showToast('อัปเดตชุดสล็อตกลางวัน 14 ช่องแล้ว ระบบรายเดือนจะเลือก 8-14 ช่องตามจำนวนคนจริง');
    } catch (err) {
      console.error(`${VERSION_V218}: seed failed`, err);
      showToast('อัปเดตชุดสล็อตไม่สำเร็จ: ' + (err?.message || String(err)));
    } finally {
      try { setBusy(false); } catch (_) {}
    }
  }

  document.addEventListener('click', async function(e){
    const blank = e.target?.closest?.('[data-create-blank-month-positions]');
    if (blank) {
      e.preventDefault(); e.stopPropagation();
      const key = state.positionMonthKey || state.monthKey || monthKey(new Date());
      state.monthPositionDraft = buildBlankMonthlyPositionDraft218(key);
      renderPage();
      showToast('สร้างตารางเปล่าแล้ว เลือกตำแหน่งในช่อง แล้วกดบันทึกแผนทั้งเดือน');
      return;
    }
    const seed = e.target?.closest?.('[data-seed-day-slots-218]');
    if (seed) { e.preventDefault(); e.stopPropagation(); await seedDaySlotsToSupabase218(); return; }
  }, true);

  window.cnmiDayPositionSlotsV218 = { DAY_POSITION_SLOT_SETS_218, daySlotsForDate218, daySlotBucketForDate218, buildBlankMonthlyPositionDraft218 };
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V218} loaded`);
})();

/* =========================
   V219 OT approval visibility + compact daily position UX
   - Repairs the case where attendance was saved but the pending OT row was not created.
   - Makes staff/admin OT status text clearer.
   - Shortens daily position descriptions and moves long job descriptions into a popup.
   ========================= */
(function(){
  'use strict';
  const VERSION_V219 = 'V219_OT_REPAIR_COMPACT_POSITION_UX';
  if (window.__CNMI_V219_OT_REPAIR_COMPACT_POSITION_UX__) return;
  window.__CNMI_V219_OT_REPAIR_COMPACT_POSITION_UX__ = true;

  function esc219(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function normDate219(v){
    try { return normalizeDateKey(v); }
    catch (_) { return String(v || '').slice(0, 10); }
  }
  function today219(){
    try { return todayStr(); }
    catch (_) { return new Date().toISOString().slice(0, 10); }
  }
  function currentSid219(){
    try { return currentStaffId(); }
    catch (_) { return state?.profile?.id || ''; }
  }
  function toast219(msg, tone){
    try { showToast(msg, tone ? { tone } : undefined); }
    catch (_) { console.info(msg); }
  }
  function friendly219(err){
    try { return friendlyDbError(err); }
    catch (_) { return err?.message || err?.details || err?.hint || String(err || 'เกิดข้อผิดพลาด'); }
  }
  function badge219(text, cls){
    try { return badge(text, cls || 'black'); }
    catch (_) { return `<span class="badge ${esc219(cls || 'black')}">${esc219(text)}</span>`; }
  }
  function labelDuty219(code){
    try { return (DUTY_LABEL && DUTY_LABEL[code]) || code || '-'; }
    catch (_) { return code || '-'; }
  }
  function isManualDuty219(code){
    try {
      const tools = window.v206MyDutyTools || {};
      if (typeof tools.isManualTimeDuty206 === 'function') return tools.isManualTimeDuty206(code);
    } catch (_) {}
    const c = String(code || '').trim();
    return c === 'ช4' || c === 'ช4A' || c === 'ช4B';
  }
  function isAutoDuty219(code){
    const c = String(code || '').trim();
    return !!c && !isManualDuty219(c);
  }
  function attendanceRows219(staffId, date){
    const d = normDate219(date);
    return (state.attendance || []).filter(a => String(a?.staff_id || '') === String(staffId || '') && normDate219(a?.duty_date) === d);
  }
  function dutiesOn219(staffId, date){
    const d = normDate219(date);
    return (state.rosterAssignments || [])
      .filter(a => String(a?.staff_id || '') === String(staffId || '') && normDate219(a?.duty_date) === d)
      .sort((a,b) => {
        try { return dutySortIndex(a?.duty_code) - dutySortIndex(b?.duty_code); }
        catch (_) { return String(a?.duty_code || '').localeCompare(String(b?.duty_code || ''), 'th'); }
      });
  }
  function attendanceOtRows219(staffId, date){
    const d = normDate219(date);
    return (state.otRequests || []).filter(r => String(r?.staff_id || '') === String(staffId || '') && normDate219(r?.work_date) === d && /ยืนยันอยู่เวร/.test(String(r?.reason || '')));
  }
  function latest219(rows){
    return (rows || []).slice().sort((a,b) => String(b?.created_at || '').localeCompare(String(a?.created_at || '')))[0] || null;
  }
  function statusText219(row){
    const raw = String(row?.status || '').trim();
    if (!raw || raw === 'รออนุมัติ' || raw.toLowerCase() === 'pending') return 'รอ Admin อนุมัติ';
    if (raw === 'อนุมัติ' || raw.toLowerCase() === 'approved') return 'อนุมัติแล้ว';
    if (raw === 'ไม่อนุมัติ' || raw.toLowerCase() === 'rejected') return 'ไม่อนุมัติ';
    if (raw === 'ส่งกลับแก้ไข' || /return|edit/i.test(raw)) return 'ส่งกลับแก้ไข';
    return raw;
  }
  function statusClass219(text){
    const t = String(text || '');
    if (/อนุมัติแล้ว/.test(t)) return 'green';
    if (/ไม่อนุมัติ|ส่งกลับ|แก้ไข/.test(t)) return 'orange';
    if (/รอ Admin|รออนุมัติ|ยืนยันแล้ว/.test(t)) return 'orange';
    return 'black';
  }
  function autoDutyNote219(staffId, date){
    const auto = dutiesOn219(staffId, date).filter(a => isAutoDuty219(a?.duty_code));
    const labels = auto.map(a => labelDuty219(a.duty_code)).filter(Boolean).join(', ');
    return labels ? `สร้างจากส่วนที่ 1 ยืนยันอยู่เวร | เวรที่คิดอัตโนมัติ: ${labels}` : 'สร้างจากส่วนที่ 1 ยืนยันอยู่เวร';
  }
  async function insertAttendanceOt219(staffId, date, extraNote){
    const d = normDate219(date);
    if (!staffId || !d) throw new Error('ข้อมูลเจ้าหน้าที่หรือวันที่ไม่ครบ');
    const already = attendanceOtRows219(staffId, d);
    if (already.length) return already[0];
    const isIncharge = (() => { try { return String(currentInchargeForMonth(d.slice(0,7))) === String(staffId); } catch (_) { return false; } })();
    const payload = {
      staff_id: staffId,
      work_date: d,
      end_time: '',
      reason: 'ยืนยันอยู่เวรตามตาราง',
      note: [isIncharge ? 'ระบบคิด OT อินชาร์จประจำเดือน 8 ชั่วโมงอัตโนมัติ' : autoDutyNote219(staffId, d), extraNote || ''].filter(Boolean).join(' | '),
      status: 'รออนุมัติ',
      lat: null,
      lng: null,
      accuracy: null,
      device: `${navigator.userAgent || 'browser'} | ${VERSION_V219}`.slice(0, 250)
    };
    const attempts = [
      { ...payload },
      (() => { const p = { ...payload }; delete p.lat; delete p.lng; delete p.accuracy; return p; })()
    ];
    let lastError = null;
    for (const p of attempts) {
      const res = await sb.from('ot_requests').insert(p).select('*').maybeSingle();
      if (!res.error) return res.data || p;
      lastError = res.error;
      if (!/column|schema|cache/i.test(String(res.error?.message || ''))) break;
    }
    throw lastError || new Error('สร้างรายการ OT ไม่สำเร็จ');
  }
  async function repairMyAttendanceOt219(){
    const staffId = currentSid219();
    const d = today219();
    try { setBusy(true, 'กำลังสร้างรายการรออนุมัติ'); } catch (_) {}
    try {
      await insertAttendanceOt219(staffId, d, 'ซ่อมรายการจากปุ่ม V219');
      await loadAllData();
      renderPage();
      toast219('สร้างรายการ OT รอ Admin อนุมัติแล้ว');
    } catch (err) {
      console.error(`${VERSION_V219}: repair my OT failed`, err);
      toast219('สร้างรายการ OT ไม่สำเร็จ: ' + friendly219(err), 'error');
    } finally { try { setBusy(false); } catch (_) {} }
  }
  async function repairAttendanceOtForDate219(date){
    const d = normDate219(date || today219());
    if (!d) return toast219('ไม่พบวันที่สำหรับซ่อมรายการ', 'error');
    const targets = [];
    (state.attendance || []).forEach(a => {
      const staffId = a?.staff_id;
      if (!staffId || normDate219(a?.duty_date) !== d) return;
      const hasOt = attendanceOtRows219(staffId, d).length > 0;
      const hasAutoDuty = dutiesOn219(staffId, d).some(x => isAutoDuty219(x?.duty_code));
      if (!hasOt && hasAutoDuty) targets.push(staffId);
    });
    const unique = Array.from(new Set(targets.map(String)));
    if (!unique.length) return toast219('ไม่พบรายการที่ต้องซ่อมในวันนี้');
    try { setBusy(true, 'กำลังซ่อมรายการ OT จาก Attendance'); } catch (_) {}
    let ok = 0; let fail = 0;
    try {
      for (const staffId of unique) {
        try { await insertAttendanceOt219(staffId, d, 'Admin ซ่อมรายการจาก Attendance'); ok += 1; }
        catch (err) { console.warn(`${VERSION_V219}: repair failed for ${staffId}`, err); fail += 1; }
      }
      await loadAllData();
      renderPage();
      toast219(fail ? `ซ่อมสำเร็จ ${ok} รายการ / ไม่สำเร็จ ${fail} รายการ` : `ซ่อมรายการ OT แล้ว ${ok} รายการ`, fail ? 'error' : undefined);
    } finally { try { setBusy(false); } catch (_) {} }
  }

  const previousCheckInV219 = window.checkIn || (typeof checkIn === 'function' ? checkIn : null);
  window.checkIn = checkIn = async function checkInV219(){
    const staffId = currentSid219();
    const d = today219();
    const duties = dutiesOn219(staffId, d);
    const autoDuties = duties.filter(a => isAutoDuty219(a?.duty_code));
    const manualDuties = duties.filter(a => isManualDuty219(a?.duty_code));
    const att = attendanceRows219(staffId, d);
    const ot = attendanceOtRows219(staffId, d);

    if (!autoDuties.length) {
      if (manualDuties.length) return toast219('วันนี้เป็น ช4/ช3A/ช3B ให้กรอกเวลาจริงในส่วนที่ 2 แล้วรอ Admin เทียบ LIS', 'error');
      return toast219('วันนี้คุณไม่มีเวรหลักที่ต้องยืนยัน', 'error');
    }

    if (att.length || ot.length) {
      if (!ot.length) return repairMyAttendanceOt219();
      return toast219(statusText219(latest219(ot)) === 'รอ Admin อนุมัติ' ? 'รายการนี้รอ Admin อนุมัติอยู่แล้ว' : 'ลงชื่ออยู่เวรวันนี้แล้ว');
    }

    try { setBusy(true, 'กำลังบันทึกลงชื่ออยู่เวร'); } catch (_) {}
    try {
      const pos = await getGps();
      if (pos && pos.ok === false) return showGpsHelp(pos.message);
      const attendancePayload = {
        staff_id: staffId,
        duty_date: d,
        check_in_at: new Date().toISOString(),
        lat: pos?.lat ?? null,
        lng: pos?.lng ?? null,
        accuracy: pos?.accuracy ?? null,
        device: `${navigator.userAgent || 'browser'} | ${VERSION_V219}`.slice(0,250)
      };
      const attendanceRes = await sb.from('attendance_logs').insert(attendancePayload);
      if (attendanceRes.error && !/duplicate|unique/i.test(String(attendanceRes.error.message || ''))) throw attendanceRes.error;
      await insertAttendanceOt219(staffId, d, 'สร้างพร้อมการลงชื่อ V219');
      await loadAllData();
      renderPage();
      toast219('ลงชื่ออยู่เวรแล้ว และสร้างรายการรอ Admin อนุมัติแล้ว');
    } catch (err) {
      console.error(`${VERSION_V219}: checkIn failed`, err);
      if (previousCheckInV219 && !attendanceRows219(staffId, d).length) {
        try { return await previousCheckInV219.apply(this, arguments); } catch (_) {}
      }
      toast219('ลงชื่อไม่สำเร็จ: ' + friendly219(err), 'error');
    } finally { try { setBusy(false); } catch (_) {} }
  };

  const previousFilteredOtRowsV219 = window.filteredOtRows || (typeof filteredOtRows === 'function' ? filteredOtRows : null);
  if (previousFilteredOtRowsV219) {
    window.filteredOtRows = filteredOtRows = function filteredOtRowsV219(rows){
      const original = Array.isArray(rows) ? rows : [];
      const status = String(state.otApprovalStatusFilter || 'รออนุมัติ');
      if (!['รออนุมัติ','อนุมัติ','ไม่อนุมัติ','ส่งกลับแก้ไข'].includes(status)) return previousFilteredOtRowsV219(original);
      const mapped = original.map(r => {
        const s = String(r?.status || '').trim().toLowerCase();
        if (s === 'pending') return { ...r, status:'รออนุมัติ' };
        if (s === 'approved') return { ...r, status:'อนุมัติ' };
        if (s === 'rejected') return { ...r, status:'ไม่อนุมัติ' };
        return r;
      });
      return previousFilteredOtRowsV219(mapped);
    };
  }

  function renderMyDutyTodayCard219(){
    const staffId = currentSid219();
    const d = today219();
    const duties = dutiesOn219(staffId, d);
    const autoDuties = duties.filter(a => isAutoDuty219(a?.duty_code));
    const manualDuties = duties.filter(a => isManualDuty219(a?.duty_code));
    const att = attendanceRows219(staffId, d);
    const otRows = attendanceOtRows219(staffId, d);
    const latestOt = latest219(otRows);
    let status = 'ยังไม่ได้ยืนยัน';
    if (latestOt) status = statusText219(latestOt);
    else if (att.length) status = 'ยืนยันแล้ว แต่ยังไม่มีรายการ OT';
    else if (!autoDuties.length && manualDuties.length) status = 'ต้องกรอกเวลาจริง';
    else if (!duties.length) status = 'ไม่มีเวรที่ต้องยืนยัน';
    const dutyNames = duties.length ? duties.map(a => labelDuty219(a.duty_code)).join(' / ') : '-';
    const timeText = autoDuties.length ? '08:00 - 08:00' : (manualDuties.length ? 'กรอกเวลาจริงในส่วนที่ 2' : '-');
    const missingOt = att.length && !otRows.length && autoDuties.length;
    const canCheck = autoDuties.length && !att.length && !otRows.length;
    return `<div class="card ot-card my-duty-today-card v219-ot-card">
      <div class="section-title"><div><h3>ส่วนที่ 1 เวรของฉันวันนี้</h3><p class="hint">เวรหลักกดยืนยัน 1 ครั้ง แล้วระบบส่งรายการไปให้ Admin อนุมัติ</p></div></div>
      <div class="my-duty-detail v219-duty-detail">
        <div><span class="muted">เวร</span><b>${esc219(dutyNames)}</b></div>
        <div><span class="muted">เวลา</span><b>${esc219(timeText)}</b></div>
        <div><span class="muted">สถานะ</span>${badge219(status, statusClass219(status))}</div>
      </div>
      ${missingOt ? '<div class="notice error-notice compact"><b>พบรายการค้าง</b><br>ลงชื่อแล้ว แต่ยังไม่เห็นรายการ OT รออนุมัติ กดปุ่มด้านล่างเพื่อสร้างรายการให้ใหม่</div>' : ''}
      ${manualDuties.length ? '<div class="notice soft-notice compact">ช4/ช3A/ช3B ไม่สร้าง 8 ชม. อัตโนมัติ ให้กรอกเวลาเริ่ม-สิ้นสุดจริงในส่วนที่ 2</div>' : ''}
      ${!duties.length ? '<div class="my-duty-empty"><b>วันนี้คุณไม่มีเวรที่ต้องยืนยัน</b><span class="muted">ถ้าอยู่ต่อจริง ใช้ส่วนที่ 2 เพื่อขอ OT เพิ่ม</span></div>' : ''}
      <div class="actions v219-ot-actions">
        ${missingOt ? '<button class="primary-btn" type="button" data-repair-my-ot-v219>สร้างรายการรออนุมัติใหม่</button>' : `<button class="primary-btn" type="button" data-check-in ${canCheck ? '' : 'disabled'}>${latestOt ? 'รอ/บันทึกแล้ว' : (canCheck ? 'ยืนยันอยู่เวร' : 'ไม่ต้องยืนยันเวรหลัก')}</button>`}
      </div>
    </div>`;
  }
  function renderMyMonthDuties219(){
    const staffId = currentSid219();
    const key = state.myDutyMonthFilter || state.monthKey || today219().slice(0,7);
    const rows = (state.rosterAssignments || [])
      .filter(a => String(a?.staff_id || '') === String(staffId || '') && normDate219(a?.duty_date).startsWith(key))
      .sort((a,b) => normDate219(a?.duty_date).localeCompare(normDate219(b?.duty_date)) || String(a?.duty_code || '').localeCompare(String(b?.duty_code || ''), 'th'));
    const body = rows.map(a => {
      const d = normDate219(a.duty_date);
      const auto = isAutoDuty219(a.duty_code);
      const ot = latest219(attendanceOtRows219(staffId, d));
      const att = attendanceRows219(staffId, d).length;
      const st = ot ? statusText219(ot) : (att && auto ? 'ยืนยันแล้ว แต่ยังไม่มีรายการ OT' : (auto ? 'ยังไม่ได้ยืนยัน' : 'บันทึกเวลาจริงถ้าจะเบิก'));
      const hint = auto ? 'เวรหลัก: ต้องมีรายการรอ Admin อนุมัติ' : 'ช4/ช3A/ช3B: ไม่คิด 8 ชม. อัตโนมัติ';
      return `<tr><td>${formatThaiDate(d)}</td><td><b>${esc219(labelDuty219(a.duty_code))}</b></td><td>${esc219(auto ? '08:00 - 08:00' : 'เวลาจริง')}</td><td>${badge219(st, statusClass219(st))}<br><span class="muted">${esc219(hint)}</span></td></tr>`;
    }).join('');
    return `<div class="card wide-card v219-my-month-card" style="grid-column:1/-1;">
      <div class="section-title"><div><h3>เวรของฉันเดือนนี้</h3><p class="hint">สถานะเวรหลักจะแยกจาก OT เพิ่ม/เวรปั่นเลือด</p></div><label>เดือน <input id="myDutyMonthFilter" type="month" value="${esc219(key)}"></label></div>
      <div class="table-wrap"><table><thead><tr><th>วันที่</th><th>เวร</th><th>เวลา</th><th>สถานะ</th></tr></thead><tbody>${body || '<tr><td colspan="4">ยังไม่มีเวรเดือนนี้</td></tr>'}</tbody></table></div>
    </div>`;
  }
  function renderOtRepairPanel219(){
    const d = today219();
    const missing = [];
    (state.attendance || []).forEach(a => {
      const staffId = a?.staff_id;
      if (!staffId || normDate219(a?.duty_date) !== d) return;
      const hasOt = attendanceOtRows219(staffId, d).length > 0;
      const hasAutoDuty = dutiesOn219(staffId, d).some(x => isAutoDuty219(x?.duty_code));
      if (!hasOt && hasAutoDuty) missing.push(staffId);
    });
    if (!missing.length) return '';
    const names = Array.from(new Set(missing.map(String))).map(id => staffNick(id)).join(', ');
    return `<div class="notice error-notice compact v219-ot-repair-panel" style="grid-column:1/-1;">
      <b>พบคนลงชื่ออยู่เวรแล้ว แต่ยังไม่มีรายการ OT รออนุมัติ</b><br>
      ${esc219(names)}
      <div class="actions"><button class="primary-btn" type="button" data-repair-ot-date-v219="${esc219(d)}">ซ่อมรายการ OT ของวันนี้</button></div>
    </div>`;
  }

  const previousRenderOtPageV219 = window.renderOtPage || (typeof renderOtPage === 'function' ? renderOtPage : null);
  window.renderOtPage = renderOtPage = function renderOtPageV219(){
    if (typeof isAdmin === 'function' && isAdmin()) {
      const base = previousRenderOtPageV219 ? String(previousRenderOtPageV219.apply(this, arguments) || '') : '';
      const panel = renderOtRepairPanel219();
      if (!panel) return base;
      return base.replace(/(<div class="card wide-card" style="grid-column:1\/-1;">\s*<div class="section-title"><h3>ส่วนที่ 3 อนุมัติ OT)/, panel + '$1') || (base + panel);
    }
    const today = today219();
    const mine = (state.otRequests || []).filter(x => String(x?.staff_id || '') === String(currentSid219() || ''));
    return `<div class="grid grid-2 ot-page v219-ot-page">
      ${renderMyDutyTodayCard219()}
      <div class="card ot-card v219-ot-card">
        <h3>ส่วนที่ 2 ขอ OT เพิ่ม / เวรปั่นเลือด</h3>
        <p class="hint compact">ใช้เมื่ออยู่ต่อจริง/ปั่นเลือดจริง กรอกเวลาเริ่ม-สิ้นสุด แล้วรอ Admin เทียบ LIS</p>
        <form id="otForm" class="form-grid">
          <label>วันที่ <input name="work_date" type="date" value="${esc219(today)}" required></label>
          <label>เริ่มเวลา <input name="start_time" type="time" value="16:00" required></label>
          <label>ถึงเวลา <input name="end_time" type="time" required></label>
          <label>เหตุผล <select name="reason">${(window.OT_REASONS || (typeof OT_REASONS !== 'undefined' ? OT_REASONS : ['เวรปั่นเลือดหลังเวลา (รอเทียบ LIS)','อื่นๆ'])).map(r => `<option value="${esc219(r)}">${esc219(r)}</option>`).join('')}</select></label>
          <label class="wide">รายละเอียด <input name="note" placeholder="เช่น ปั่นเลือดถึง 18:20 / อยู่แทน ช4 ของ..."></label>
          <button class="primary-btn wide" type="submit">ส่งให้ Admin อนุมัติ</button>
        </form>
      </div>
      ${renderMyMonthDuties219()}
      <div class="card wide-card" style="grid-column:1/-1;">
        <div class="section-title"><h3>รายการ OT ของฉัน</h3></div>
        ${typeof renderOtTable === 'function' ? renderOtTable(mine) : ''}
      </div>
      <div class="card" style="grid-column:1/-1;">
        <h3>ส่วนที่ 4 สรุป OT รายเดือน</h3><p class="hint">สรุปเฉพาะรายการที่อนุมัติแล้วและยังไม่เบิก</p>${typeof renderOtSummary === 'function' ? renderOtSummary() : ''}
      </div>
    </div>`;
  };

  function staffOptionsForPosition219(selectedId, predicate){
    let staff = [];
    try { staff = orderedStaff((state.staff || []).filter(s => !predicate || predicate(s))); }
    catch (_) { staff = state.staff || []; }
    const selected = selectedId ? (state.staff || []).find(s => String(s.id) === String(selectedId)) : null;
    if (selected && !staff.some(s => String(s.id) === String(selected.id))) staff = [selected, ...staff];
    return staff.map(s => `<option value="${esc219(s.id)}" ${String(s.id)===String(selectedId || '')?'selected':''}>${esc219(s.nickname || s.full_name || s.email || '-')}</option>`).join('');
  }
  function shortJob219(text){
    const raw = String(text || '').trim();
    if (!raw) return '-';
    return raw.length > 42 ? raw.slice(0, 42) + '…' : raw;
  }
  function renderDailySelect219(row, idx, date, layout){
    const baseCode = (() => { try { return positionBaseCode(row.position_code || row.code); } catch (_) { return row.position_code || row.code || ''; } })();
    const base = (typeof positionTemplateByCode === 'function' ? positionTemplateByCode(baseCode, date) : null) || row;
    const code = base.code || row.position_code || row.code || 'รอตรวจสอบ';
    const zone = row.zone || base.zone || '';
    const breakTime = row.break_time || base.break_time || '';
    const rule = row.main_rule || base.main_rule || '';
    const job = row.job_desc || base.job_desc || '';
    const positionForCheck = { ...base, code, position_code: code, main_rule: rule, eligibility_code: base.eligibility_code || code };
    const opts = staffOptionsForPosition219(row.staff_id, s => baseCode === 'รอตรวจสอบ' || positionCandidateOk(s, positionForCheck, date));
    return `<select class="v219-position-select" data-position-row="${esc219(idx)}" data-position-code="${esc219(code)}" data-position-zone="${esc219(zone)}" data-position-break="${esc219(breakTime)}" data-position-rule="${esc219(rule)}" data-position-job="${esc219(job)}" data-position-layout-item="${esc219(layout)}"><option value="">เลือกคน</option>${opts}</select>`;
  }
  function buildDailyPositionRows219(date){
    const existingRows = (() => { try { return sortPositionRows((state.positions || []).filter(x => normDate219(x.work_date) === date)); } catch (_) { return (state.positions || []).filter(x => normDate219(x.work_date) === date); } })();
    const template = (() => { try { return positionTemplateForDate(date) || []; } catch (_) { return []; } })();
    const rows = existingRows.length ? existingRows.map(r => {
      const base = (typeof positionTemplateByCode === 'function' ? positionTemplateByCode(r.position_code, date) : null) || {};
      return { ...base, ...r, code: r.position_code, position_code: r.position_code || base.code };
    }) : template.map(p => ({ ...p, position_code:p.code, staff_id:null }));
    try {
      if (typeof window.cnmiDailyPositionDedupV208?.normalizeDailyRows208 === 'function') return window.cnmiDailyPositionDedupV208.normalizeDailyRows208(rows, date);
    } catch (_) {}
    return rows;
  }

  window.renderPositionsPage = renderPositionsPage = function renderPositionsPageV219(){
    try {
      const date = state.positionDate || today219();
      const rows = buildDailyPositionRows219(date);
      const canManage = canManagePositions(date);
      const key = date.slice(0,7);
      const incharge = currentInchargeForMonth(key);
      const dayStatus = (state.positionDayStatus || []).find(x => normDate219(x.work_date) === date);
      const isPublished = dayStatus?.status === 'published';
      const noPosition = isNoPositionDay(date);
      const workingCount = (() => { try { return dailyWorkingStaff(date).length; } catch (_) { return 0; } })();
      const slotCount = rows.length;
      const rowHtml = rows.map((r, idx) => {
        const baseCode = (() => { try { return positionBaseCode(r.position_code || r.code); } catch (_) { return r.position_code || r.code || ''; } })();
        const base = (typeof positionTemplateByCode === 'function' ? positionTemplateByCode(baseCode, date) : null) || r;
        const code = base.code || r.position_code || r.code || 'รอตรวจสอบ';
        const label = (() => { try { return positionLabelForCell(r.position_code || base.code); } catch (_) { return r.position_code || base.code || '-'; } })();
        const zone = r.zone || base.zone || '';
        const breakTime = r.break_time || base.break_time || '';
        const rule = r.main_rule || base.main_rule || '';
        const job = r.job_desc || base.job_desc || '';
        const select = canManage ? renderDailySelect219({ ...r, position_code:code, zone, break_time:breakTime, main_rule:rule, job_desc:job }, idx, date, 'desktop') : staffPill(r.staff_id);
        return `<tr><td>${esc219(zone)}</td><td><b>${esc219(label)}</b></td><td>${esc219(breakTime || '-')}</td><td>${select}</td><td>${esc219(rule || '-')}</td><td><button class="tiny-btn" type="button" data-position-detail-v219="${esc219(idx)}">ดู</button><span class="muted v219-job-short">${esc219(shortJob219(job))}</span></td></tr>`;
      }).join('');
      const cardHtml = rows.map((r, idx) => {
        const baseCode = (() => { try { return positionBaseCode(r.position_code || r.code); } catch (_) { return r.position_code || r.code || ''; } })();
        const base = (typeof positionTemplateByCode === 'function' ? positionTemplateByCode(baseCode, date) : null) || r;
        const code = base.code || r.position_code || r.code || 'รอตรวจสอบ';
        const label = (() => { try { return positionLabelForCell(r.position_code || base.code); } catch (_) { return r.position_code || base.code || '-'; } })();
        const zone = r.zone || base.zone || '';
        const breakTime = r.break_time || base.break_time || '';
        const rule = r.main_rule || base.main_rule || '';
        const job = r.job_desc || base.job_desc || '';
        const select = canManage ? renderDailySelect219({ ...r, position_code:code, zone, break_time:breakTime, main_rule:rule, job_desc:job }, idx, date, 'mobile') : staffPill(r.staff_id);
        return `<div class="position-mobile-card v219-position-card"><div class="section-title"><h3>${esc219(label)}</h3>${badge219(zone || '-', zone === 'ออกหน่วย' ? 'red' : 'blue')}</div><div class="muted">พัก ${esc219(breakTime || '-')} • ${esc219(rule || '-')}</div><label>ผู้รับผิดชอบ ${select}</label><div class="actions"><button class="tiny-btn" type="button" data-position-detail-v219="${esc219(idx)}">ดูรายละเอียดหน้าที่</button></div></div>`;
      }).join('');
      window.__CNMI_V219_POSITION_DETAIL_ROWS__ = rows.map(r => {
        const base = (typeof positionTemplateByCode === 'function' ? positionTemplateByCode(r.position_code || r.code, date) : null) || r;
        return { title: (() => { try { return positionLabelForCell(r.position_code || base.code); } catch (_) { return r.position_code || base.code || '-'; } })(), zone: r.zone || base.zone || '', rule: r.main_rule || base.main_rule || '', job: r.job_desc || base.job_desc || '', breakTime: r.break_time || base.break_time || '' };
      });
      const table = `<div class="table-wrap daily-position-table desktop-table v219-daily-position-table" data-position-layout="desktop"><table><thead><tr><th>โซน</th><th>ตำแหน่ง</th><th>พัก</th><th>ผู้รับผิดชอบ</th><th>เงื่อนไข</th><th>รายละเอียด</th></tr></thead><tbody>${rowHtml}</tbody></table></div><div class="mobile-position-list v219-mobile-position-list" data-position-layout="mobile">${cardHtml}</div>`;
      return `<div class="card v219-positions-page">
        <div class="toolbar v219-position-toolbar">
          <label>วันที่ <input type="date" id="positionDateInput" value="${esc219(date)}"></label>
          ${isAdmin() ? `<label>อินชาร์จ <select id="inchargeSelect"><option value="">ไม่ระบุ</option>${staffOptions(incharge)}</select></label><button class="soft-btn" type="button" data-save-incharge>บันทึกอินชาร์จ</button>` : `<span>${badge219('อินชาร์จ: ' + staffNick(incharge), 'blue')}</span>`}
          ${canManage && !noPosition ? '<button class="primary-btn" type="button" data-save-positions>บันทึกตำแหน่งวันนี้</button><button class="soft-btn" type="button" data-publish-positions>ประกาศให้ Staff เห็น</button>' : ''}
          ${isPublished ? '<span class="badge green">ประกาศแล้ว</span>' : '<span class="badge orange">ร่าง</span>'}
          ${!noPosition ? `<span class="badge blue">คนทำงาน ${esc219(workingCount)} / ช่อง ${esc219(slotCount)}</span>` : ''}
        </div>
        <div class="notice soft-notice compact v219-position-note"><b>วิธีใช้:</b> เลือกคนในแต่ละตำแหน่ง → กด “บันทึกตำแหน่งวันนี้” → ถ้าต้องการให้ Staff เห็นชัด ให้กด “ประกาศให้ Staff เห็น”</div>
        ${noPosition ? `<div class="notice">วันนี้เป็น${isHolidayDate(date) ? 'วันหยุดราชการ' : 'วันเสาร์-อาทิตย์'} จึงไม่ต้องจัดตำแหน่งรายวัน</div>` : ''}
        ${!noPosition && hasOuting(date) ? '<div class="notice compact">วันนี้มีออกหน่วย ระบบแยกตำแหน่งออกหน่วยกับห้อง Blood Bank/Manual ให้แล้ว</div>' : ''}
        ${noPosition ? empty('ไม่มีตารางตำแหน่งกลางวัน รายวันสำหรับวันนี้') : table}
      </div>`;
    } catch (err) {
      console.error(`${VERSION_V219}: renderPositionsPage failed`, err);
      return `<div class="notice error-notice">โหลดตารางตำแหน่งกลางวัน รายวันไม่สำเร็จ: ${esc219(err?.message || err)}</div>`;
    }
  };

  document.addEventListener('click', function(e){
    const repairMine = e.target?.closest?.('[data-repair-my-ot-v219]');
    if (repairMine) {
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      repairMyAttendanceOt219();
      return;
    }
    const repairDate = e.target?.closest?.('[data-repair-ot-date-v219]');
    if (repairDate) {
      e.preventDefault(); e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      repairAttendanceOtForDate219(repairDate.getAttribute('data-repair-ot-date-v219') || today219());
      return;
    }
    const detailBtn = e.target?.closest?.('[data-position-detail-v219]');
    if (detailBtn) {
      e.preventDefault(); e.stopPropagation();
      const idx = Number(detailBtn.getAttribute('data-position-detail-v219'));
      const row = (window.__CNMI_V219_POSITION_DETAIL_ROWS__ || [])[idx];
      if (!row) return toast219('ไม่พบรายละเอียดตำแหน่งนี้', 'error');
      showModal(`<h2>${esc219(row.title)}</h2><div class="compact-detail-table"><table><tbody><tr><th>โซน</th><td>${esc219(row.zone || '-')}</td></tr><tr><th>เวลาพัก</th><td>${esc219(row.breakTime || '-')}</td></tr><tr><th>เงื่อนไข</th><td>${esc219(row.rule || '-')}</td></tr><tr><th>หน้าที่</th><td>${esc219(row.job || '-')}</td></tr></tbody></table></div>`, { small:false });
    }
  }, true);

  window.cnmiV219OtRepair = { repairMyAttendanceOt219, repairAttendanceOtForDate219, insertAttendanceOt219 };
  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V219} loaded`);
})();

/* =========================
   V228 Weekly leave-aware position plan
   - Monthly plan ignores single-day leave for slot size: staff still keeps weekly position.
   - If a staff is absent for the whole working week, reduce that week from 14 to 13/12/etc.
   - Leave cells still show the assigned position plus a leave marker.
   ========================= */
(function(){
  'use strict';
  const VERSION_V228 = 'V228_WEEKLY_LEAVE_AWARE_POSITION_PLAN';
  if (window.__CNMI_V228_WEEKLY_LEAVE_AWARE_POSITION_PLAN__) return;
  window.__CNMI_V228_WEEKLY_LEAVE_AWARE_POSITION_PLAN__ = true;

  function esc228(v){
    try { return escapeHtml(v == null ? '' : String(v)); }
    catch (_) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  }
  function normDate228(v){
    try { return normalizeDateKey(v); }
    catch (_) { return String(v || '').slice(0, 10); }
  }
  function normalizeZone228(zone){
    const z = String(zone || '').trim();
    return z === 'Manual' ? 'Blood Bank' : (z || 'Blood Bank');
  }
  function normalizeTemplate228(p){
    if (!p) return null;
    return { ...p, zone: normalizeZone228(p.zone) };
  }
  function cloneTemplates228(list){ return (list || []).map(p => normalizeTemplate228({ ...p })).filter(Boolean); }
  function slotBucket228(count){
    const n = Number(count || 0);
    if (n <= 8) return 8;
    if (n >= 14) return 14;
    return Math.max(8, Math.min(14, Math.round(n)));
  }
  function daySlotSets228(){ return window.cnmiDayPositionSlotsV218?.DAY_POSITION_SLOT_SETS_218 || null; }
  function daySlotsForCount228(count){
    const sets = daySlotSets228();
    const bucket = slotBucket228(count);
    if (sets?.[bucket]) return cloneTemplates228(sets[bucket]);
    try {
      const list = (window.cnmiPositionCatalogV182?.normalPositions182?.() || []).filter(p => p.zone !== 'ออกหน่วย');
      return cloneTemplates228(list).slice(0, bucket);
    } catch (_) { return []; }
  }
  function allDaySlots228(){
    const sets = daySlotSets228();
    if (sets) {
      const map = new Map();
      [8,9,10,11,12,13,14].forEach(n => (sets[n] || []).forEach(p => { if (p?.code && !map.has(p.code)) map.set(p.code, normalizeTemplate228(p)); }));
      return Array.from(map.values());
    }
    try { return cloneTemplates228(window.cnmiPositionCatalogV182?.normalPositions182?.() || []); } catch (_) { return []; }
  }
  function outingTemplates228(){
    try {
      const fromCatalog = window.cnmiPositionCatalogV182?.outingPositions182?.();
      if (Array.isArray(fromCatalog) && fromCatalog.length) return cloneTemplates228(fromCatalog).map(p => ({ ...p, zone:'ออกหน่วย', is_outing:true }));
    } catch (_) {}
    try { return cloneTemplates228(OUTING_POSITIONS || []).map(p => ({ ...p, zone:'ออกหน่วย', is_outing:true })); } catch (_) { return []; }
  }
  function positionTemplateByCode228(code, date){
    const base = String(typeof positionBaseCode === 'function' ? positionBaseCode(code) : code || '').trim();
    if (!base) return null;
    const list = [...daySlotsForCount228(14), ...allDaySlots228(), ...outingTemplates228()];
    const found = list.find(p => p.code === base || p.eligibility_code === base);
    if (found) return normalizeTemplate228(found);
    try { return normalizeTemplate228(positionTemplateByCode(code, date)); } catch (_) { return null; }
  }
  function positionLoadWeight228(code){
    try { return positionLoadWeight(code); } catch (_) { return 1; }
  }
  function monthPositionScore228(staff, position, counts, rows, date){
    try { return monthPositionCandidateScore(staff, position, counts, rows, date); }
    catch (_) {
      const c = counts[String(staff?.id || '')] || { total:0, byCode:{}, byZone:{}, load:0 };
      const code = String(position?.code || position?.position_code || '');
      const zone = normalizeZone228(position?.zone || '');
      return ((c.byCode?.[code] || 0) * 120) + ((c.byZone?.[zone] || 0) * 35) + ((c.total || 0) * 18) + ((c.load || 0) * 12);
    }
  }
  function monthlyCandidateOk228(staff, position, date){
    if (!staff || !position) return false;
    try {
      const eligibilityKey = position.eligibility_code || position.code || position.position_code;
      return (window.cnmiV697?.eligibleOn ? window.cnmiV697.eligibleOn(staff,date) : isDailyPositionEnabled(staff))
        && positionRuleOk(staff, position.main_rule)
        && positionEligible(staff, eligibilityKey);
    } catch (_) { return false; }
  }
  function leaveText228(row){
    try { return leaveDisplayType(row); }
    catch (_) { return String(row?.type || row?.leave_type || 'ลาอื่นๆ').split(':::')[0].trim(); }
  }
  function activeLeaveRow228(staffId, date){
    try { return activeLeaveRecordOn(staffId, date); }
    catch (_) { return null; }
  }
  function activeLeaveIndex228(dates){
    const out = new Map();
    (state.leaves || []).forEach(l => {
      const sid = String(l?.staff_id || '');
      if (!sid) return;
      try { if (typeof isLeaveEffective === 'function' && !isLeaveEffective(l)) return; } catch (_) {}
      (dates || []).forEach(d => {
        try { if (overlapsDate(l, d) && !out.has(`${sid}|${d}`)) out.set(`${sid}|${d}`, l); } catch (_) {}
      });
    });
    return out;
  }
  function monthDates228(key){
    const { y, m, last } = getMonthRange(key);
    return Array.from({ length:last }, (_, i) => `${y}-${pad(m)}-${pad(i + 1)}`);
  }
  function positionWorkDates228(key){ return monthDates228(key).filter(d => !isNoPositionDay(d)); }
  function weekWorkDateMap228(key){
    const map = new Map();
    positionWorkDates228(key).forEach(d => {
      const wk = weekKeyOf(d);
      if (!map.has(wk)) map.set(wk, []);
      map.get(wk).push(d);
    });
    return map;
  }
  function weekDatesForDate228(date){
    const key = String(normDate228(date)).slice(0, 7);
    const wk = weekKeyOf(date);
    return weekWorkDateMap228(key).get(wk) || [];
  }
  function isFullWeekUnavailable228(staffId, weekDates){
    const dates = (weekDates || []).filter(d => !isNoPositionDay(d));
    if (!dates.length) return false;
    return dates.every(d => !!activeLeaveRow228(staffId, d));
  }
  function weeklyAvailableStaff228(date){
    const weekDates = weekDatesForDate228(date);
    return orderedStaff((state.staff || []).filter(s => {
      try { return (window.cnmiV697?.eligibleOn ? window.cnmiV697.eligibleOn(s,date) : isDailyPositionEnabled(s)) && !isFullWeekUnavailable228(s.id, weekDates); }
      catch (_) { return false; }
    }));
  }
  function expectedTemplatesForDate228(date){
    const d = normDate228(date);
    if (!d || isNoPositionDay(d)) return [];
    const weekStaffCount = weeklyAvailableStaff228(d).length;
    if (hasOuting(d)) {
      const roomSlots = daySlotsForCount228(weekStaffCount).filter(p => normalizeZone228(p.zone) === 'Blood Bank');
      return [...roomSlots, ...outingTemplates228()];
    }
    return daySlotsForCount228(weekStaffCount);
  }
  function addCount228(counts, staffId, code, zone){
    if (!staffId || !code) return;
    const sid = String(staffId);
    const base = String(typeof positionBaseCode === 'function' ? positionBaseCode(code) : code || '').trim();
    const z = normalizeZone228(zone || positionTemplateByCode228(base)?.zone || 'Blood Bank');
    counts[sid] = counts[sid] || { total:0, byCode:{}, byZone:{}, load:0 };
    counts[sid].total += 1;
    counts[sid].byCode[base] = (counts[sid].byCode[base] || 0) + 1;
    counts[sid].byZone[z] = (counts[sid].byZone[z] || 0) + 1;
    counts[sid].load = (counts[sid].load || 0) + positionLoadWeight228(base);
  }
  function seedFiscalCounts228(key, counts){
    let start = `${key.slice(0,4)}-01-01`, end = `${key.slice(0,4)}-12-31`;
    try {
      const fy = fiscalYearCE(`${key}-01`);
      const range = fiscalYearRangeCE(fy);
      start = range.start; end = range.end;
    } catch (_) {}
    (state.positions || []).forEach(r => {
      const d = normDate228(r?.work_date);
      if (!d || d.startsWith(key) || d < start || d > end || isNoPositionDay(d)) return;
      if (!r?.staff_id || !r?.position_code || r.position_code === 'รอตรวจสอบ') return;
      addCount228(counts, r.staff_id, r.position_code, r.zone);
    });
  }
  function chooseForPosition228(position, date, pool, used, counts, rows){
    const candidates = (pool || []).filter(st => !used.has(String(st.id)) && monthlyCandidateOk228(st, position, date));
    candidates.sort((a,b) => monthPositionScore228(a, position, counts, rows, date) - monthPositionScore228(b, position, counts, rows, date) || compareStaffOrder(a,b));
    return candidates[0] || null;
  }
  function choosePositionForStaff228(staff, date, templates, counts, rows, preferBloodBank){
    const usable = (templates || []).filter(p => monthlyCandidateOk228(staff, p, date));
    if (!usable.length) return null;
    usable.sort((a,b) => {
      if (preferBloodBank) {
        const za = normalizeZone228(a.zone) === 'Blood Bank' ? 0 : 1;
        const zb = normalizeZone228(b.zone) === 'Blood Bank' ? 0 : 1;
        if (za !== zb) return za - zb;
      }
      return monthPositionScore228(staff, a, counts, rows, date) - monthPositionScore228(staff, b, counts, rows, date) || String(a.code || '').localeCompare(String(b.code || ''), 'th');
    });
    return usable[0];
  }
  function makeRow228(staff, date, position, serialMap){
    const p = normalizeTemplate228(position);
    const row = rowForStaffPosition(staff, date, p, serialMap);
    row.zone = normalizeZone228(row.zone || p.zone);
    return row;
  }
  function reviewRow228(staff, date, reason){
    const row = reviewRowForStaff(staff, date, reason);
    row.zone = 'รอตรวจสอบ';
    return row;
  }
  function addPlannedRow228(rows, counts, serialMap, staff, date, position){
    if (!staff || !position) return;
    const row = makeRow228(staff, date, position, serialMap);
    rows.push(row);
    addCount228(counts, staff.id, row.position_code, row.zone);
  }
  function buildNormalWeekAssignment228(weekDates, weekStaff, counts, rows, serialMap){
    const firstDate = weekDates[0];
    const templates = daySlotsForCount228(weekStaff.length);
    const used = new Set();
    const assignments = [];
    const unfilledTemplates = [];
    templates.forEach(p => {
      const st = chooseForPosition228(p, firstDate, weekStaff, used, counts, rows);
      if (st) { used.add(String(st.id)); assignments.push({ staff:st, position:p }); }
      else unfilledTemplates.push(p);
    });
    const remaining = weekStaff.filter(st => !used.has(String(st.id)));
    remaining.forEach(st => {
      const available = unfilledTemplates.filter(p => monthlyCandidateOk228(st, p, firstDate));
      const p = choosePositionForStaff228(st, firstDate, available, counts, rows, false);
      if (p) {
        used.add(String(st.id));
        assignments.push({ staff:st, position:p });
        const idx = unfilledTemplates.findIndex(x => x.code === p.code);
        if (idx >= 0) unfilledTemplates.splice(idx, 1);
      } else {
        assignments.push({ staff:st, review:true, reason:'จำนวนคนมากกว่าหรือสิทธิ์ไม่ตรงกับชุด Slot ของสัปดาห์นี้' });
      }
    });
    return assignments;
  }
  function addOutingDayRows228(date, weekStaff, rows, counts, serialMap){
    const used = new Set();
    const participantIds = new Set((typeof outingParticipants === 'function' ? outingParticipants(date) : []).map(String));
    const outingPool = weekStaff.filter(st => participantIds.has(String(st.id)));
    const roomPool = weekStaff.filter(st => !participantIds.has(String(st.id)));
    outingTemplates228().forEach(p => {
      const st = chooseForPosition228(p, date, outingPool, used, counts, rows);
      if (st) { used.add(String(st.id)); addPlannedRow228(rows, counts, serialMap, st, date, p); }
    });
    const roomSlots = daySlotsForCount228(weekStaff.length).filter(p => normalizeZone228(p.zone) === 'Blood Bank');
    roomSlots.forEach(p => {
      const st = chooseForPosition228(p, date, roomPool, used, counts, rows);
      if (st) { used.add(String(st.id)); addPlannedRow228(rows, counts, serialMap, st, date, p); }
    });
    roomPool.filter(st => !used.has(String(st.id))).forEach(st => rows.push(reviewRow228(st, date, 'คนอยู่ห้องมากกว่าช่อง Blood Bank ในวันออกหน่วย')));
    outingPool.filter(st => !used.has(String(st.id))).forEach(st => rows.push(reviewRow228(st, date, 'คนออกหน่วยมากกว่าช่องออกหน่วย')));
  }

  window.buildMonthlyPositionDraft = buildMonthlyPositionDraft = function buildMonthlyPositionDraftV228(key){
    const monthKey = key || state.positionMonthKey || state.monthKey || monthKey(new Date());
    const rows = [];
    const counts = {};
    const serialMap = {};
    seedFiscalCounts228(monthKey, counts);
    const weekMap = weekWorkDateMap228(monthKey);
    Array.from(weekMap.entries()).sort((a,b) => a[1][0].localeCompare(b[1][0])).forEach(([wk, weekDates]) => {
      // v697: split a transition week by the effective staff set. A person who
      // starts on Thursday must never be generated for Monday-Wednesday.
      const availableOn = date => orderedStaff((state.staff || []).filter(s => {
        try {
          return (window.cnmiV697?.eligibleOn ? window.cnmiV697.eligibleOn(s,date) : isDailyPositionEnabled(s))
            && !isFullWeekUnavailable228(s.id, weekDates);
        } catch (_) { return false; }
      }));
      let segments=[];
      weekDates.forEach(date=>{
        const group=availableOn(date),signature=group.map(x=>String(x.id)).join('|');
        const last=segments[segments.length-1];
        if(last && last.signature===signature)last.dates.push(date);
        else segments.push({signature,dates:[date],staff:group});
      });
      segments.forEach(segment=>{
        const group=segment.staff;
        if(!group.length)return;
        const normalDates=segment.dates.filter(d=>!hasOuting(d));
        const assignments=normalDates.length ? buildNormalWeekAssignment228(normalDates,group,counts,rows,serialMap) : [];
        segment.dates.forEach(date=>{
          if(hasOuting(date)){addOutingDayRows228(date,group,rows,counts,serialMap);return;}
          assignments.forEach(item=>{
            if(item.review)rows.push(reviewRow228(item.staff,date,item.reason));
            else addPlannedRow228(rows,counts,serialMap,item.staff,date,item.position);
          });
        });
      });
    });
    return { monthKey, rows };
  };

  window.monthPositionRoleOptionsForDate = monthPositionRoleOptionsForDate = function monthPositionRoleOptionsForDateV228(date, currentCode=''){
    const d = normDate228(date);
    if (!d || isNoPositionDay(d)) return [];
    let allowed = hasOuting(d) ? expectedTemplatesForDate228(d) : daySlotsForCount228(weeklyAvailableStaff228(d).length);
    const current = String(currentCode || '').trim();
    if (current && !allowed.some(p => p.code === current)) {
      const row = positionTemplateByCode228(current, d);
      if (row?.code) allowed.push(row);
    }
    const seen = new Set();
    return allowed.filter(p => p?.code && !seen.has(p.code) && seen.add(p.code));
  };

  window.makeMonthPositionRow = makeMonthPositionRow = function makeMonthPositionRowV228(date, staffId, code){
    const d = normDate228(date);
    const base = positionTemplateByCode228(code, d) || {};
    return { work_date:d, position_code:String(code || '').trim(), zone:normalizeZone228(base.zone || 'Blood Bank'), break_time:base.break_time || '-', main_rule:base.main_rule || '', job_desc:base.job_desc || '', staff_id:staffId, updated_by:currentStaffId() };
  };

  window.positionZoneForCode = positionZoneForCode = function positionZoneForCodeV228(code, fallback=''){
    return normalizeZone228(positionTemplateByCode228(code)?.zone || fallback || 'Blood Bank');
  };

  function renderCountCell228(date, assignedStaffByDate){
    const d = normDate228(date);
    if (isNoPositionDay(d)) return `<th class="count-role-cell no-position-day">ไม่จัด</th>`;
    const available = weeklyAvailableStaff228(d).length;
    const slots = expectedTemplatesForDate228(d).length;
    const assigned = assignedStaffByDate.get(d)?.size || 0;
    const fullWeekOut = Math.max(0, (state.staff || []).filter(s => {
      try { return (window.cnmiV697?.eligibleOn ? window.cnmiV697.eligibleOn(s,d) : isDailyPositionEnabled(s)) && isFullWeekUnavailable228(s.id, weekDatesForDate228(d)); } catch (_) { return false; }
    }).length);
    const tone = assigned >= Math.min(available, slots) ? 'complete' : 'has-missing';
    const title = fullWeekOut ? `มีคนลาทั้งสัปดาห์ ${fullWeekOut} คน จึงลด Slot สัปดาห์นี้` : 'คนลาเฉพาะบางวันยังคงตำแหน่งประจำสัปดาห์';
    return `<th class="count-role-cell ${tone}" title="${esc228(title)}"><b>${esc228(available)}/${esc228(slots)}</b><br><small>คน/Slot${fullWeekOut ? ` • ลด ${esc228(fullWeekOut)}` : ''}</small></th>`;
  }
  function renderMissingCell228(date, assignedByDate){
    const d = normDate228(date);
    if (isNoPositionDay(d)) return `<th class="missing-role-cell no-position-day">ไม่จัด</th>`;
    const assigned = assignedByDate.get(d) || new Set();
    const expected = expectedTemplatesForDate228(d);
    const missing = expected.filter(p => !assigned.has(p.code));
    const bucket = slotBucket228(weeklyAvailableStaff228(d).length);
    if (!missing.length) return `<th class="missing-role-cell complete">ครบ<br><small>ชุด ${bucket}</small></th>`;
    return `<th class="missing-role-cell has-missing" title="ชุด ${bucket} คน">${missing.map(p => `<span>${esc228(p.code)}</span>`).join('')}<small>ชุด ${bucket}</small></th>`;
  }
  function renderMonthCell228(staff, date, cellRows, canEdit, leaveIndex){
    const d = normDate228(date);
    if (isWeekend(d) || isHolidayDate(d)) return `<td class="matrix-cell no-position-day ${isHolidayDate(d) ? 'holiday-cell' : 'weekend-cell'}"><span>${isHolidayDate(d) ? 'HOLIDAY' : 'WEEKEND'}</span></td>`;
    const leaveRow = leaveIndex.get(`${String(staff?.id || '')}|${d}`) || null;
    const leaveText = leaveRow ? leaveText228(leaveRow) : '';
    const hasLeave = !!leaveRow;
    const row = (cellRows || [])[0] || null;
    const cleanCodes = (cellRows || []).map(r => String(r?.position_code || r?.code || '').trim()).filter(Boolean).filter(c => c !== 'รอตรวจสอบ');
    const cls = `${hasOuting(d) ? 'outing-cell' : ''} ${hasLeave ? 'leave-cell ' + leaveCellClass(leaveText) : ''} ${!cleanCodes.length && !hasLeave ? 'needs-review-cell' : ''}`.trim();
    const leaveMark = hasLeave ? `<small class="leave-note-v228">${esc228(leaveText)}</small>` : '';
    if (canEdit) {
      const current = row?.position_code || '';
      const options = monthPositionRoleOptionsForDate(d, current);
      return `<td class="matrix-cell ${cls}"><select class="month-position-select" data-month-position-edit="${esc228(d)}|${esc228(staff?.id || '')}"><option value="">${hasLeave ? 'เว้นตำแหน่ง' : 'รอตรวจสอบ'}</option>${options.map(t => `<option value="${esc228(t.code)}" ${current===t.code?'selected':''}>${esc228(t.code)}</option>`).join('')}</select>${leaveMark}${hasOuting(d) && cleanCodes.length ? '<div class="cell-note">ออกหน่วย</div>' : ''}</td>`;
    }
    const text = cleanCodes.length ? cleanCodes.join(' / ') : (hasLeave ? leaveText : '');
    const safeText = esc228(text);
    return `<td class="matrix-cell ${cls}">${safeText ? `<span title="${safeText}${hasLeave && cleanCodes.length ? ' • ' + esc228(leaveText) : ''}">${safeText}</span>` : ''}${leaveMark}${hasOuting(d) && cleanCodes.length ? '<div class="cell-note">ออกหน่วย</div>' : ''}</td>`;
  }

  window.renderMonthPositionMatrix = renderMonthPositionMatrix = function renderMonthPositionMatrixV228(rows, dates){
    rows = Array.isArray(rows) ? rows : [];
    dates = Array.isArray(dates) ? dates : [];
    if (!rows.length) return empty('ยังไม่มีแผนรายเดือน กด “สร้างตารางเปล่า” หรือ “สร้างแผนรายสัปดาห์ทั้งเดือน” ก่อน');
    const byCell = Object.create(null);
    const assignedByDate = new Map();
    const assignedStaffByDate = new Map();
    rows.forEach((r, idx) => {
      const sid = String(r?.staff_id || '');
      const d = normDate228(r?.work_date);
      if (!sid || !d) return;
      const row = { ...r, zone:normalizeZone228(r.zone), _idx:idx };
      (byCell[`${sid}|${d}`] ||= []).push(row);
      const code = String(r?.position_code || r?.code || '').trim();
      if (code && code !== 'รอตรวจสอบ') {
        if (!assignedByDate.has(d)) assignedByDate.set(d, new Set());
        assignedByDate.get(d).add(code);
        if (!assignedStaffByDate.has(d)) assignedStaffByDate.set(d, new Set());
        assignedStaffByDate.get(d).add(sid);
      }
    });
    const rowStaffIds = new Set(rows.map(r => String(r?.staff_id || '')).filter(Boolean));
    const displayStaff = orderedStaff((state.staff || []).filter(s => isDailyPositionEnabled(s) || rowStaffIds.has(String(s.id))));
    const canEdit = isAdmin() && state.page === 'positionMonth';
    const leaveIndex = activeLeaveIndex228(dates);
    const heads = dates.map(date => {
      const d = parseDate(date);
      const cls = isHolidayDate(date) ? 'holiday-head' : isWeekend(date) ? 'weekend-head' : hasOuting(date) ? 'outing-head' : '';
      return `<th class="date-head ${cls}"><b>${d.getDate()}</b><br><span>${d.toLocaleDateString('th-TH', { weekday:'short' })}</span></th>`;
    }).join('');
    const countRow = dates.map(date => renderCountCell228(date, assignedStaffByDate)).join('');
    const missing = dates.map(date => renderMissingCell228(date, assignedByDate)).join('');
    return `<div class="monthly-matrix-wrap v182-position-matrix v218-position-matrix v228-position-matrix"><div class="matrix-legend"><span class="legend-box weekend"></span> WEEKEND/HOLIDAY = ไม่จัดตำแหน่ง <span class="legend-box outing"></span> ออกหน่วย <span class="legend-box leave"></span> คนลาเฉพาะบางวันยังคงตำแหน่งประจำสัปดาห์ / ถ้าลาทั้งสัปดาห์จะลด Slot สัปดาห์นั้น ${canEdit ? '<span class="hint">Admin เลือกตำแหน่งในช่องได้ แม้วันนั้นมีลา แล้วกดบันทึกแผนทั้งเดือน</span>' : ''}</div><div class="table-wrap month-position-matrix"><table><thead><tr><th class="sticky-col staff-col">เจ้าหน้าที่</th><th class="sticky-col summary-col">สรุป</th>${heads}</tr><tr class="count-role-row"><th class="sticky-col staff-col count-role-head">จำนวนคน</th><th class="sticky-col summary-col count-role-head">คน/Slot</th>${countRow}</tr><tr class="missing-role-row"><th class="sticky-col staff-col missing-role-head">ยังขาด</th><th class="sticky-col summary-col missing-role-head">ตำแหน่ง</th>${missing}</tr></thead><tbody>${displayStaff.map(st => { const bg = staffColor(st); const fg = textColorFor(bg); return `<tr><td class="sticky-col staff-col staff-color-cell" style="background:${esc228(bg)};color:${esc228(fg)}"><div class="matrix-staff-name"><b>${esc228(st.nickname || st.full_name || '-')}</b><small>${esc228(st.staff_type || '')}</small></div></td><td class="sticky-col summary-col summary-action-cell"><button class="tiny-btn staff-summary-trigger compact-staff-summary" data-month-position-stat="${esc228(st.id)}" type="button">ดูสรุป</button></td>${dates.map(date => renderMonthCell228(st, date, byCell[`${st.id}|${date}`] || [], canEdit, leaveIndex)).join('')}</tr>`; }).join('')}</tbody></table></div></div>`;
  };

  const oldRenderPositionMonthPage228 = window.renderPositionMonthPage || (typeof renderPositionMonthPage === 'function' ? renderPositionMonthPage : null);
  if (oldRenderPositionMonthPage228) {
    window.renderPositionMonthPage = renderPositionMonthPage = function renderPositionMonthPageV228(){
      let html = String(oldRenderPositionMonthPage228.apply(this, arguments) || '');
      html = html.replace(/สร้างแผนทั้งเดือน/g, 'สร้างแผนรายสัปดาห์ทั้งเดือน');
      html = html.replace(/ระบบเลือกชุด 8, 9, 10, 11, 12, 13 หรือ 14 ตำแหน่งตามจำนวนเจ้าหน้าที่ที่มาทำงานจริงในแต่ละวัน[^<]*/g, 'ระบบเลือกชุด 8-14 ตามจำนวนคนประจำสัปดาห์: ลาเฉพาะบางวันยังคงตำแหน่งเดิม แต่ถ้าลาทั้งสัปดาห์จะลด Slot ของสัปดาห์นั้น');
      return html;
    };
  }

  window.cnmiPerf.bootLog("app-v545.js",`${VERSION_V228} loaded`);
})();
