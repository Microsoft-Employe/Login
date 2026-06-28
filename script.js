/* ============================================================
   MEEP — Microsoft Employee Experience Portal
   script.js · v4.0 · May 2026
   ============================================================ */

/* ── USERS ───────────────────────────────────────────────────── */
const USERS = [
  {
    email: 'vivekkaturi01@microsoft.com',
    password: 'Vivek@2003',
    role: 'employee',
    name: 'Vivek Katuri',
    initials: 'VK',
    title: 'Cloud Architect — L3',
    dept: 'Cloud Engineering',
    location: 'Hyderabad, India',
    empId: 'MS-IND-HYD-10234',
    defaultPage: 'emp-dashboard'
  },
  {
    email: 'preethi.hr@microsoft.com',
    password: 'HR@Secure#99',
    role: 'hr',
    name: 'Preethi Sharma',
    initials: 'PS',
    title: 'HR Manager · Global',
    dept: 'Human Resources',
    location: 'Hyderabad, India',
    empId: 'MS-IND-HYD-00021',
    defaultPage: 'hr-dashboard'
  }
];

/* ── STATE ───────────────────────────────────────────────────── */
let currentRole = 'employee';
let currentUser = null;
let toastTimer = null;
let overdueCount = 2;
let completedCount = 11;
let clockInterval = null;
let notifOpen = false;

/* ── NOTIFICATIONS DATA ──────────────────────────────────────── */
const NOTIFS = [
  { id: 1, icon: '📋', title: 'e-Signature Required', desc: 'NDA — FY26 Update needs your signature', time: '2m ago', color: '#0078d4', unread: true },
  { id: 2, icon: '⚠️', title: 'Task Overdue', desc: 'Q1 Azure Infrastructure Report was due yesterday', time: '1h ago', color: '#d13438', unread: true },
  { id: 3, icon: '✅', title: 'Leave Approved', desc: 'Your Casual Leave for Mar 10–11 was approved', time: '3h ago', color: '#107c10', unread: true },
  { id: 4, icon: '💰', title: 'Payslip Ready', desc: 'May 2026 payslip is available for download', time: 'Today', color: '#107c10', unread: false },
  { id: 5, icon: '🎁', title: 'Referral Update', desc: 'Aditya Sharma cleared Technical Round 1', time: 'Yesterday', color: '#8764b8', unread: false },
];
let unreadCount = NOTIFS.filter(n => n.unread).length;

/* ══════════════════════════════════════════════════════════════
   AUTH
══════════════════════════════════════════════════════════════ */
function setRole(r) {
  currentRole = r;
  document.getElementById('role-emp').classList.toggle('active', r === 'employee');
  document.getElementById('role-hr').classList.toggle('active', r === 'hr');
  document.getElementById('login-error').classList.remove('show');
}

function togglePwd() {
  const inp = document.getElementById('l-pass');
  const ic  = document.getElementById('eye-icon');
  if (inp.type === 'password') {
    inp.type = 'text';
    ic.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>';
  } else {
    inp.type = 'password';
    ic.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
  }
}

function doLogin() {
  const email = document.getElementById('l-email').value.trim().toLowerCase();
  const pass  = document.getElementById('l-pass').value;
  const btn   = document.getElementById('login-btn');
  const err   = document.getElementById('login-error');
  err.classList.remove('show');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span>Signing in…';
  setTimeout(() => {
    const user = USERS.find(u => u.email === email && u.password === pass && u.role === currentRole);
    if (!user) {
      document.getElementById('login-err-msg').textContent = 'Invalid credentials or incorrect role selected.';
      err.classList.add('show');
      btn.disabled = false;
      btn.innerHTML = 'Sign In';
      // Shake animation
      const box = document.querySelector('.login-box');
      box.style.animation = 'none';
      box.offsetHeight;
      box.style.animation = 'shake 0.4s ease';
      return;
    }
    launchApp(user);
  }, 900);
}

function launchApp(user) {
  currentUser = user;
  document.getElementById('sb-name').textContent  = user.name;
  document.getElementById('sb-role').textContent  = user.title;
  document.getElementById('sb-av').textContent    = user.initials;
  document.getElementById('sign-user-name').textContent = user.name;

  const chip = document.getElementById('tb-chip');
  chip.textContent = user.role === 'hr' ? 'HR Admin' : 'Employee';
  chip.className   = 'tb-chip ' + (user.role === 'hr' ? 'hr' : 'emp');

  buildNotifPanel();
  updateNotifBadge();
  buildSidebar(user.role);

  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app-shell').classList.add('show');
  goPage(user.defaultPage);
  updateTasksDate();
  startClock();
}

function doLogout() {
  if (clockInterval) clearInterval(clockInterval);
  currentUser = null;
  document.getElementById('app-shell').classList.remove('show');
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('l-email').value = '';
  document.getElementById('l-pass').value  = '';
  document.getElementById('login-error').classList.remove('show');
  document.getElementById('login-btn').disabled = false;
  document.getElementById('login-btn').innerHTML = 'Sign In';
  setRole('employee');
}

/* ══════════════════════════════════════════════════════════════
   SIDEBAR
══════════════════════════════════════════════════════════════ */
function buildSidebar(role) {
  const nav = document.getElementById('sb-nav');
  if (role === 'employee') {
    nav.innerHTML = `
      <div class="sb-section">My Space</div>
      <div class="nav-item" onclick="goPage('emp-dashboard')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>Dashboard
      </div>
      <div class="nav-item" onclick="goPage('emp-profile')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>My Profile
      </div>
      <div class="sb-section">Work</div>
      <div class="nav-item" onclick="goPage('emp-tasks')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>My Tasks
        <span class="nav-badge red" id="sb-overdue-badge">${overdueCount}</span>
      </div>
      <div class="nav-item" onclick="goPage('emp-timesheets')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>Timesheets
        <span class="nav-badge yellow">3</span>
      </div>
      <div class="nav-item" onclick="goPage('emp-checklists')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>Checklists
        <span class="nav-badge yellow">2</span>
      </div>
      <div class="nav-item" onclick="goPage('emp-performance')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>Performance & Goals
      </div>
      <div class="nav-item" onclick="goPage('emp-attendance')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>Attendance
      </div>
      <div class="sb-section">HR Self-Service</div>
      <div class="nav-item" onclick="goPage('emp-leave')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>Leave
        <span class="nav-badge yellow">1</span>
      </div>
      <div class="nav-item" onclick="goPage('emp-payroll')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 1 0 0 7h5a3.5 3.5 0 1 1 0 7H6"/></svg>Payroll & Payslip
      </div>
      <div class="nav-item" onclick="goPage('emp-expenses')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>Expenses
        <span class="nav-badge yellow">2</span>
      </div>
      <div class="nav-item" onclick="goPage('emp-esignatures')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>e-Signatures
        <span class="nav-badge red">3</span>
      </div>
      <div class="nav-item" onclick="goPage('emp-assets')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>Assets & Docs
      </div>
      <div class="nav-item" onclick="goPage('emp-pinboard')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>Pinboard
        <span class="nav-badge blue">6</span>
      </div>
      <div class="sb-section">Career</div>
      <div class="nav-item" onclick="goPage('emp-career')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.28h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9a16 16 0 0 0 6 6l1.09-1.09a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>Careers & Referrals
        <div class="career-pulse"></div>
      </div>`;
  } else {
    nav.innerHTML = `
      <div class="sb-section">HR Overview</div>
      <div class="nav-item" onclick="goPage('hr-dashboard')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>Dashboard
      </div>
      <div class="sb-section">Workforce</div>
      <div class="nav-item" onclick="goPage('hr-employees')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>Employees
        <span class="nav-badge blue">10,234</span>
      </div>
      <div class="nav-item" onclick="goPage('hr-org')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="4" r="2"/><line x1="12" y1="6" x2="12" y2="10"/><circle cx="4" cy="14" r="2"/><circle cx="12" cy="14" r="2"/><circle cx="20" cy="14" r="2"/><line x1="12" y1="10" x2="4" y2="12"/><line x1="12" y1="10" x2="12" y2="12"/><line x1="12" y1="10" x2="20" y2="12"/></svg>Org Chart
      </div>
      <div class="nav-item" onclick="goPage('hr-regions')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>Regions
      </div>
      <div class="nav-item" onclick="goPage('hr-recruitment')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/><line x1="20" y1="8" x2="20" y2="14"/></svg>Recruitment
        <span class="nav-badge green">28</span>
      </div>
      <div class="sb-section">Operations</div>
      <div class="nav-item" onclick="goPage('hr-attendance')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>Attendance
      </div>
      <div class="nav-item" onclick="goPage('hr-payroll')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 1 0 0 7h5a3.5 3.5 0 1 1 0 7H6"/></svg>Payroll & Integrations
      </div>
      <div class="sb-section">System</div>
      <div class="nav-item" onclick="goPage('hr-security')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>Security
      </div>
      <div class="nav-item" onclick="goPage('hr-reports')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>Reports
      </div>`;
  }
}

/* ══════════════════════════════════════════════════════════════
   PAGE META & NAVIGATION
══════════════════════════════════════════════════════════════ */
const META = {
  'emp-dashboard':   { title: 'Dashboard',                  sub: () => `Good ${greeting()}, ${currentUser?.name?.split(' ')[0] || 'Vivek'} 👋` },
  'emp-profile':     { title: 'My Profile',                 sub: () => 'MS-IND-HYD-10234 · L3 · Cloud Engineering' },
  'emp-tasks':       { title: 'My Tasks & Career Path',     sub: () => `${overdueCount} overdue · ${completedCount} completed` },
  'emp-timesheets':  { title: 'Timesheets',                 sub: () => 'Week of May 24–28, 2026' },
  'emp-checklists':  { title: 'Checklists',                 sub: () => '2 active · 3 overdue items' },
  'emp-performance': { title: 'Performance & Goals',        sub: () => 'FY 2025-26 · Self-assessment due Jun 5' },
  'emp-attendance':  { title: 'Attendance',                 sub: () => `May 2026 · IST · ${getISTDateString()}` },
  'emp-leave':       { title: 'Leave Management',           sub: () => 'India Leave Policy · 38 days remaining' },
  'emp-payroll':     { title: 'Payroll & Payslip',          sub: () => 'May 2026 · Net ₹2,36,000' },
  'emp-expenses':    { title: 'Expense Claims',             sub: () => 'May 2026 · 2 pending approval' },
  'emp-esignatures': { title: 'e-Signatures',               sub: () => '3 pending signatures' },
  'emp-assets':      { title: 'Assets & Documents',         sub: () => '4 assets assigned · Jan 2024' },
  'emp-pinboard':    { title: 'My Pinboard',                sub: () => '6 pinned items' },
  'emp-career':      { title: 'Careers & Referrals',        sub: () => '4 referred · ₹1,00,000 earned' },
  'hr-dashboard':    { title: 'HR Dashboard',               sub: () => `Good ${greeting()}, ${currentUser?.name?.split(' ')[0] || 'Preethi'} 👋` },
  'hr-employees':    { title: 'Employee Directory',         sub: () => '10,234 employees · 5 regions' },
  'hr-org':          { title: 'Org Chart',                  sub: () => 'Global hierarchy · 5 regions' },
  'hr-regions':      { title: 'Regions & Locations',       sub: () => '5 locations · Multi-timezone' },
  'hr-recruitment':  { title: 'Recruitment & ATS',         sub: () => '28 open positions · 87 referrals' },
  'hr-attendance':   { title: 'Attendance Tracker',         sub: () => `Real-time · ${getISTDateString()}` },
  'hr-payroll':      { title: 'Payroll Engine',             sub: () => 'May 2026 · Multi-currency · 4 regions' },
  'hr-security':     { title: 'Security & Compliance',     sub: () => 'Azure AD · Audit Trail · GDPR' },
  'hr-reports':      { title: 'Reports & Analytics',       sub: () => 'Global insights · May 2026' },
};

function greeting() {
  const h = getISTHour();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function goPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const p = document.getElementById('page-' + id);
  if (p) p.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.remove('active');
    const oc = n.getAttribute('onclick') || '';
    if (oc.includes("'" + id + "'")) n.classList.add('active');
  });

  const m = META[id] || { title: id, sub: () => '' };
  document.getElementById('tb-title').innerHTML =
    `${m.title} <span>${typeof m.sub === 'function' ? m.sub() : m.sub}</span>`;

  document.querySelector('.content').scrollTop = 0;
  closeNotifPanel();
}

/* ══════════════════════════════════════════════════════════════
   LIVE CLOCK — IST
══════════════════════════════════════════════════════════════ */
function getIST() {
  const now = new Date();
  return new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + (3600000 * 5.5));
}
function getISTHour() { return getIST().getHours(); }
function getISTDateString() {
  return getIST().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function startClock() {
  if (clockInterval) clearInterval(clockInterval);
  tick();
  clockInterval = setInterval(tick, 1000);
}

function tick() {
  const ist = getIST();
  const h = ist.getHours(), m = ist.getMinutes(), s = ist.getSeconds();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;

  const clockEl = document.getElementById('clock');
  if (clockEl) {
    clockEl.textContent =
      `${String(h12).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')} ${ampm} IST`;
  }

  // Auto calculate hours worked since 9 AM IST
  const checkIn = new Date(ist);
  checkIn.setHours(9, 0, 0, 0);
  if (ist >= checkIn) {
    const diff = ist - checkIn;
    const dh   = Math.floor(diff / 3600000);
    const dm   = Math.floor((diff % 3600000) / 60000);
    const timeStr = `${dh}h ${dm}m`;

    const tsToday = document.querySelector('.ts-today .ts-day-hrs');
    if (tsToday) tsToday.textContent = timeStr;

    const rowHrs  = document.querySelector('#page-emp-attendance table tbody tr:first-child td:nth-child(4)');
    const rowStat = document.querySelector('#page-emp-attendance table tbody tr:first-child td:nth-child(6) .pill');
    if (rowHrs)  rowHrs.textContent = timeStr;
    if (rowStat) { rowStat.className = 'pill present'; rowStat.textContent = 'Present'; }
  }
}

/* ══════════════════════════════════════════════════════════════
   NOTIFICATIONS PANEL
══════════════════════════════════════════════════════════════ */
function buildNotifPanel() {
  // Inject notification panel into DOM if not there
  if (document.getElementById('notif-panel')) return;
  const panel = document.createElement('div');
  panel.id = 'notif-panel';
  panel.className = 'notif-panel';
  panel.innerHTML = `
    <div class="notif-panel-head">
      <span class="notif-panel-title">Notifications</span>
      <button class="notif-mark-all" onclick="markAllRead()">Mark all read</button>
    </div>
    <div class="notif-panel-list" id="notif-list"></div>
    <div class="notif-panel-footer" onclick="showToast('Opening notification center…','blue')">View all notifications →</div>
  `;
  document.getElementById('app-shell').appendChild(panel);
  renderNotifs();
}

function renderNotifs() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  list.innerHTML = NOTIFS.map(n => `
    <div class="notif-panel-item ${n.unread ? 'unread' : ''}" onclick="markRead(${n.id})">
      <div class="notif-panel-icon" style="background:${n.color}20;color:${n.color}">${n.icon}</div>
      <div class="notif-panel-body">
        <div class="notif-panel-item-title">${n.title}</div>
        <div class="notif-panel-item-desc">${n.desc}</div>
        <div class="notif-panel-item-time">${n.time}</div>
      </div>
      ${n.unread ? '<div class="notif-unread-dot"></div>' : ''}
    </div>
  `).join('');
}

function updateNotifBadge() {
  const badge = document.getElementById('notif-badge');
  if (badge) { badge.textContent = unreadCount; badge.style.display = unreadCount > 0 ? 'flex' : 'none'; }
}

function toggleNotifPanel() {
  notifOpen = !notifOpen;
  const panel = document.getElementById('notif-panel');
  if (panel) panel.classList.toggle('open', notifOpen);
}

function closeNotifPanel() {
  notifOpen = false;
  const panel = document.getElementById('notif-panel');
  if (panel) panel.classList.remove('open');
}

function markRead(id) {
  const n = NOTIFS.find(x => x.id === id);
  if (n && n.unread) { n.unread = false; unreadCount = Math.max(0, unreadCount - 1); updateNotifBadge(); renderNotifs(); }
}

function markAllRead() {
  NOTIFS.forEach(n => n.unread = false);
  unreadCount = 0;
  updateNotifBadge();
  renderNotifs();
  showToast('All notifications marked as read', 'green');
}

/* ══════════════════════════════════════════════════════════════
   TASK COMPLETION
══════════════════════════════════════════════════════════════ */
function completeTask(el, taskId) {
  el.classList.toggle('checked');
  const taskItem = document.getElementById('task-' + taskId);
  const pill     = document.getElementById('pill-' + taskId);

  if (el.classList.contains('checked')) {
    taskItem.classList.add('completed');
    if (pill) {
      if (pill.classList.contains('critical')) {
        overdueCount = Math.max(0, overdueCount - 1);
        const oc = document.getElementById('tasks-overdue-count');
        if (oc) oc.textContent = overdueCount;
        const sb = document.getElementById('sb-overdue-badge');
        if (sb) sb.textContent = overdueCount;
      }
      pill.className = 'pill done task-pill';
      pill.textContent = 'Done';
    }
    completedCount++;
    const cc = document.getElementById('completed-count');
    if (cc) cc.textContent = completedCount;
    showToast('Task marked complete ✓', 'green');
  } else {
    taskItem.classList.remove('completed');
    showToast('Task marked as pending', 'yellow');
  }
}

function dashCheck(el, itemId, originalPill) {
  el.classList.toggle('checked');
  const taskItem = document.getElementById(itemId);
  const pill     = document.getElementById(itemId + '-pill');
  if (el.classList.contains('checked')) {
    taskItem.classList.add('completed');
    if (pill) { pill.className = 'pill done'; pill.textContent = 'Done'; }
    showToast('Task complete ✓', 'green');
  } else {
    taskItem.classList.remove('completed');
    if (pill) {
      pill.className = 'pill ' + originalPill;
      pill.textContent = originalPill === 'critical' ? 'Overdue' : originalPill === 'inprog' ? 'In Progress' : 'Pending';
    }
  }
}

/* ══════════════════════════════════════════════════════════════
   CHECKLIST
══════════════════════════════════════════════════════════════ */
function checklistToggle(el, itemId) {
  el.classList.toggle('checked');
  const item = document.getElementById(itemId);
  if (el.classList.contains('checked')) {
    item.classList.add('done');
    showToast('Checklist item completed ✓', 'green');
  } else {
    item.classList.remove('done');
  }
}

/* ══════════════════════════════════════════════════════════════
   TASKS
══════════════════════════════════════════════════════════════ */
function updateTasksDate() {
  const label = document.getElementById('tasks-date-label');
  if (label) label.textContent = getISTDateString();
}

function refreshTasks() {
  showToast('Tasks synced from team board ✓', 'blue');
  updateTasksDate();
  const list = document.getElementById('tasks-list');
  if (list) {
    list.style.opacity = '0.4';
    list.style.transition = 'opacity 0.3s';
    setTimeout(() => { list.style.opacity = '1'; }, 400);
  }
}

function filterLocalTasks() {
  const q = document.getElementById('task-filter-input').value.toLowerCase();
  document.querySelectorAll('#tasks-list .task-item').forEach(task => {
    task.style.display = task.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
  });
}

/* ══════════════════════════════════════════════════════════════
   CAREER
══════════════════════════════════════════════════════════════ */
function openCareers() {
  window.open('https://careers.microsoft.com/v2/global/en/home.html', '_blank', 'noopener,noreferrer');
}

function filterCareer(btn, cat) {
  document.querySelectorAll('.career-filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#career-jobs-list .career-job-card').forEach(card => {
    card.style.display = (cat === 'all' || card.dataset.cat.includes(cat)) ? 'flex' : 'none';
  });
}

/* ══════════════════════════════════════════════════════════════
   MODALS
══════════════════════════════════════════════════════════════ */
function openReferModal(roleName) {
  document.getElementById('refer-modal-role').textContent = 'Position: ' + roleName;
  document.getElementById('refer-modal').classList.add('show');
  setTimeout(() => document.getElementById('refer-name').focus(), 200);
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
}

function submitReferral() {
  const name  = document.getElementById('refer-name').value.trim();
  const email = document.getElementById('refer-email').value.trim();
  if (!name)  { shakeInput('refer-name');  showToast('Please enter referral name', 'red'); return; }
  if (!email) { shakeInput('refer-email'); showToast('Please enter referral email', 'red'); return; }
  if (!email.includes('@')) { shakeInput('refer-email'); showToast('Please enter a valid email', 'red'); return; }
  closeModal('refer-modal');
  document.getElementById('refer-name').value  = '';
  document.getElementById('refer-email').value = '';
  showToast(`Referral for ${name} submitted! 🎉`, 'green');
}

function submitQuickReferral() {
  const name  = document.getElementById('quick-refer-name').value.trim();
  const email = document.getElementById('quick-refer-email').value.trim();
  if (!name || !email) { showToast('Please enter both name and email', 'red'); return; }
  document.getElementById('quick-refer-name').value  = '';
  document.getElementById('quick-refer-email').value = '';
  showToast(`Referral for ${name} submitted ✓`, 'green');
}

function openSignModal(docName) {
  document.getElementById('sign-modal-doc').textContent = 'Document: ' + docName;
  document.getElementById('sign-name-input').value = '';
  document.getElementById('sign-modal').classList.add('show');
  setTimeout(() => document.getElementById('sign-name-input').focus(), 200);
}

function submitSignature() {
  const name     = document.getElementById('sign-name-input').value.trim();
  const userName = document.getElementById('sign-user-name').textContent;
  if (!name) { showToast('Please type your full name', 'red'); return; }
  if (name.toLowerCase() !== userName.toLowerCase()) {
    shakeInput('sign-name-input');
    showToast('Name does not match. Please type your full name exactly.', 'red');
    return;
  }
  closeModal('sign-modal');
  showToast('Document signed successfully ✓ — legally binding', 'green');
}

function openFollowup(name) {
  document.getElementById('followup-candidate-name').textContent = 'Candidate: ' + name;
  document.getElementById('followup-notes').value = '';
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('followup-date').value = today;
  document.getElementById('followup-modal').classList.add('show');
}

function submitFollowup() {
  const notes = document.getElementById('followup-notes').value.trim();
  if (!notes) { showToast('Please enter follow-up notes', 'red'); return; }
  closeModal('followup-modal');
  showToast('Follow-up logged successfully ✓', 'green');
}

function shakeInput(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.animation = 'none';
  el.offsetHeight;
  el.style.animation = 'shake 0.4s ease';
  el.focus();
}

/* ══════════════════════════════════════════════════════════════
   HR FUNCTIONS
══════════════════════════════════════════════════════════════ */
function approveItem(btn) {
  const item = btn.closest('.approval-item');
  const name = item.querySelector('.approval-name')?.textContent || 'Request';
  btn.textContent      = '✓ Approved';
  btn.style.background = '#dff6dd';
  btn.style.color      = '#0e5a0e';
  btn.disabled         = true;
  const d = item.querySelector('.btn-decline');
  if (d) d.style.display = 'none';
  showToast(`${name}'s request approved ✓`, 'green');
}

function filterEmp() {
  const q = document.getElementById('emp-search').value.toLowerCase();
  document.querySelectorAll('#emp-table tbody tr').forEach(r => {
    r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
  const visible = document.querySelectorAll('#emp-table tbody tr:not([style*="none"])').length;
  const sub = document.querySelector('#page-hr-employees .sec-sub');
  if (sub) sub.textContent = q ? `${visible} result${visible !== 1 ? 's' : ''} found` : '10,234 employees · 5 locations';
}

function selRegion(el) {
  document.querySelectorAll('.region-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  showToast('Viewing: ' + el.querySelector('.region-name').textContent, 'blue');
}

/* ══════════════════════════════════════════════════════════════
   TOAST
══════════════════════════════════════════════════════════════ */
function showToast(msg, color) {
  const t = document.getElementById('toast');
  const d = document.getElementById('tdot');
  const colors = {
    green:  '#107c10',
    blue:   '#0078d4',
    yellow: '#ffb900',
    red:    '#d13438',
    purple: '#8764b8'
  };
  d.style.background = colors[color] || '#0078d4';
  document.getElementById('tmsg').textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ══════════════════════════════════════════════════════════════
   GLOBAL EVENTS
══════════════════════════════════════════════════════════════ */
// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(o => {
  o.addEventListener('click', e => { if (e.target === o) o.classList.remove('show'); });
});

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    closeNotifPanel();
  }
});

// Close notif panel when clicking outside
document.addEventListener('click', e => {
  const panel = document.getElementById('notif-panel');
  const btn   = document.getElementById('notif-btn');
  if (notifOpen && panel && !panel.contains(e.target) && btn && !btn.contains(e.target)) {
    closeNotifPanel();
  }
});
