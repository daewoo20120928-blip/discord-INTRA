const state = {
  user: null,
  currentLog: null,
  adminLogs: [],
  adminEmployees: [],
  adminApprovals: [],
  shiftTimerId: null,
<<<<<<< HEAD
  proofImageDataUrl: null,
=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
};

const ROLE_LABELS = {
  STAFF: '일반 직원',
  MANAGER: '매니저',
  EXECUTIVE: '고위직',
  ADMIN: '최고관리자',
};

const STATUS_BADGES = {
  ACTIVE: '<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]">재직</span>',
  PENDING: '<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFF5E6] text-[#D97706]">승인대기</span>',
  INACTIVE: '<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FEECEE] text-[#E11D48]">퇴직</span>',
};

const APPROVAL_BADGES = {
  PENDING: '<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFF5E6] text-[#D97706]">결재대기</span>',
  APPROVED: '<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]">승인완료</span>',
  REJECTED: '<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FEECEE] text-[#E11D48]">반려됨</span>',
};

<<<<<<< HEAD
function getCurrentKstMonth() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
  }).format(new Date());
}

function getMonthBounds(ym) {
  const [y, m] = ym.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const mm = String(m).padStart(2, '0');
  return { startDate: `${y}-${mm}-01`, endDate: `${y}-${mm}-${String(lastDay).padStart(2, '0')}` };
}

=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHref(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

function formatWon(num) {
  return `${Number(num || 0).toLocaleString('ko-KR')}원`;
}

function formatKstTime(iso) {
  if (!iso) return '-';
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}시간 ${m}분`;
}

function showToast(message, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.className =
    'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-xl ' +
<<<<<<< HEAD
    (type === 'error' ? 'bg-[#E11D48] text-white' : 'bg-[#191F28] text-white');
=======
    (type === 'error'
      ? 'bg-[#E11D48] text-white'
      : 'bg-[#191F28] text-white');
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 3200);
}

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'same-origin',
    ...options,
  });
  const data = await res.json().catch(() => ({}));
<<<<<<< HEAD
  if (!res.ok) throw new Error(data.error || `요청 실패 (${res.status})`);
  return data;
}

function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('올바른 이미지 파일이 아닙니다.'));
      img.onload = () => {
        const maxDim = 1280;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function openProofViewer(logId) {
  try {
    const data = await apiFetch(`/api/attendance/${logId}/proof`);
    document.getElementById('proof-view-img').src = data.proofImage;
    document.getElementById('proof-view-modal').classList.remove('hidden');
  } catch (err) {
    showToast(err.message, 'error');
  }
=======
  if (!res.ok) {
    throw new Error(data.error || `요청 실패 (${res.status})`);
  }
  return data;
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
}

function showAuthErrorIfPresent() {
  const params = new URLSearchParams(window.location.search);
  const err = params.get('authError');
  if (!err) return;
<<<<<<< HEAD
  const messages = {
    NOT_REGISTERED: '등록된 직원이 아닙니다. 디스코드에서 /직원등록 명령어로 먼저 등록해 주세요.',
    PENDING_APPROVAL: '관리자 승인 대기 중입니다. 승인 완료 후 다시 로그인해 주세요.',
    INACTIVE: '퇴직/비활성화된 계정입니다. 관리자에게 문의해 주세요.',
    OAUTH_FAILED: '디스코드 인증에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    INVALID_STATE: '보안 검증에 실패했습니다. 다시 시도해 주세요.',
  };
=======

  const messages = {
    NOT_REGISTERED: '등록된 직원이 아닙니다. 디스코드에서 /직원등록 명령어로 먼저 등록해 주세요.',
    PENDING_APPROVAL: '관리자 승인 대기 중입니다. 승인 완료 후 다시 로그인해 주세요.',
    INACTIVE: '비활성화(퇴직 처리)된 계정입니다. 관리자에게 문의해 주세요.',
    OAUTH_FAILED: '디스코드 인증에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    INVALID_STATE: '보안 검증에 실패했습니다. 다시 시도해 주세요.',
  };

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  const banner = document.getElementById('auth-error-banner');
  banner.textContent = messages[err] || '로그인에 실패했습니다.';
  banner.classList.remove('hidden');
  window.history.replaceState({}, '', '/');
}

function startLiveClock() {
  const update = () => {
    const nowText = new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
    const el = document.getElementById('live-clock');
    if (el) el.textContent = nowText;
  };
  update();
  setInterval(update, 1000);
}

function startShiftElapsedTimer(clockInIso) {
  if (state.shiftTimerId) clearInterval(state.shiftTimerId);
  const update = () => {
    const el = document.getElementById('shift-elapsed-timer');
    if (!el) return;
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(clockInIso).getTime()) / 1000));
    const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
    const s = String(diffSec % 60).padStart(2, '0');
    el.textContent = `${h}시간 ${m}분 ${s}초`;
  };
  update();
  state.shiftTimerId = setInterval(update, 1000);
}

<<<<<<< HEAD
function updateUserHeader(user) {
  state.user = user;
  document.getElementById('nav-name').textContent = user.name;
  document.getElementById('nav-role-badge').textContent = ROLE_LABELS[user.role] || user.role;
  document.getElementById('nav-meta').textContent = `${user.position} · ${user.employeeCode}`;
  const avatar = document.getElementById('nav-avatar');
  if (user.avatarUrl) {
    avatar.src = user.avatarUrl;
    avatar.classList.remove('hidden');
  } else {
    avatar.classList.add('hidden');
  }
  const isAdmin = ['ADMIN', 'EXECUTIVE', 'MANAGER'].includes(user.role);
  document.getElementById('admin-tab-btn').classList.toggle('hidden', !isAdmin);
}

async function syncCurrentUser() {
  try {
    const me = await apiFetch('/api/auth/me');
    updateUserHeader(me.employee);
  } catch {
    renderLoginView();
  }
}

async function loadWorkspace() {
  const monthInput = document.getElementById('my-month-picker');
  if (!monthInput.value) monthInput.value = getCurrentKstMonth();
  const data = await apiFetch('/api/attendance/my?month=' + encodeURIComponent(monthInput.value));
=======
async function loadWorkspace() {
  const data = await apiFetch('/api/attendance/my');
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  state.currentLog = data.currentLog;
  loadMyApprovals().catch((err) => showToast(err.message, 'error'));

  document.getElementById('my-month-days').textContent = `${data.monthlySummary.daysCount}일`;
  document.getElementById('my-month-revenue').textContent = formatWon(data.monthlySummary.totalRevenue);

  const badge = document.getElementById('today-status-badge');
  const actionArea = document.getElementById('attendance-action-area');
<<<<<<< HEAD
  if (state.shiftTimerId) { clearInterval(state.shiftTimerId); state.shiftTimerId = null; }
=======

  if (state.shiftTimerId) {
    clearInterval(state.shiftTimerId);
    state.shiftTimerId = null;
  }
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b

  if (!data.currentLog) {
    badge.className = 'px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F2F4F6] text-[#4E5968]';
    badge.textContent = `미출근 · ${data.todayDate}`;
    actionArea.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="text-[15px] font-bold text-[#191F28]">오늘 근무를 시작해 볼까요?</p>
          <p class="text-xs text-[#6B7684] mt-1">버튼을 누르면 현재 시각으로 출근이 기록됩니다.</p>
        </div>
<<<<<<< HEAD
        <button id="clock-in-btn" class="px-6 py-3.5 rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] text-white text-sm font-semibold shadow-sm transition shrink-0">
=======
        <button id="clock-in-btn" class="px-6 py-3.5 rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] active:scale-[0.99] text-white text-sm font-semibold shadow-sm transition shrink-0">
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
          출근하기
        </button>
      </div>
    `;
    document.getElementById('clock-in-btn').addEventListener('click', handleClockIn);
  } else if (data.currentLog.status === 'CLOCKED_IN') {
    badge.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]';
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-[#059669] animate-pulse"></span>출근중 · ${escapeHtml(data.currentLog.workDate)}`;
    actionArea.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <p class="text-sm text-[#4E5968]">출근 시각 <strong class="text-[#191F28] ml-1">${escapeHtml(formatKstTime(data.currentLog.clockInAt))}</strong></p>
          <p class="text-sm text-[#4E5968]">근무 시간 <strong id="shift-elapsed-timer" class="text-[#3182F6] tabular-nums ml-1">00시간 00분 00초</strong></p>
        </div>
<<<<<<< HEAD
        <button id="open-clockout-btn" class="px-6 py-3.5 rounded-2xl bg-[#191F28] hover:bg-[#333D4B] text-white text-sm font-semibold transition shrink-0">
=======
        <button id="open-clockout-btn" class="px-6 py-3.5 rounded-2xl bg-[#191F28] hover:bg-[#333D4B] active:scale-[0.99] text-white text-sm font-semibold transition shrink-0">
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
          퇴근하고 정산하기
        </button>
      </div>
    `;
    startShiftElapsedTimer(data.currentLog.clockInAt);
    document.getElementById('open-clockout-btn').addEventListener('click', openClockOutModal);
  } else {
<<<<<<< HEAD
    badge.className = 'px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]';
    badge.textContent = `직전 퇴근 완료 · ${data.currentLog.workDate}`;
    actionArea.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1 text-sm text-[#4E5968]">
          <p>직전 근무 정산 <strong class="text-[#3182F6] ml-1">${escapeHtml(formatWon(data.currentLog.revenue))}</strong></p>
          <p class="text-xs text-[#8B95A1]">퇴근 시각: ${escapeHtml(formatKstTime(data.currentLog.clockOutAt))}</p>
        </div>
        <button id="clock-in-btn" class="px-6 py-3.5 rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] text-white text-sm font-semibold shadow-sm transition shrink-0">
          다시 출근하기
        </button>
      </div>
    `;
    document.getElementById('clock-in-btn').addEventListener('click', handleClockIn);
=======
    const link = safeHref(data.currentLog.streamUrl);
    badge.className = 'px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]';
    badge.textContent = `퇴근 완료 · ${data.currentLog.workDate}`;
    actionArea.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#4E5968]">
        <div>출근 <strong class="text-[#191F28] ml-1">${escapeHtml(formatKstTime(data.currentLog.clockInAt))}</strong></div>
        <div>퇴근 <strong class="text-[#191F28] ml-1">${escapeHtml(formatKstTime(data.currentLog.clockOutAt))}</strong></div>
        <div>정산 수익금 <strong class="text-[#3182F6] ml-1">${escapeHtml(formatWon(data.currentLog.revenue))}</strong></div>
        <div>제출 링크 ${
          link
            ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-[#3182F6] font-semibold underline ml-1">열기 ↗</a>`
            : '-'
        }</div>
      </div>
    `;
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  }

  const tbody = document.getElementById('my-logs-tbody');
  if (data.recentLogs.length === 0) {
<<<<<<< HEAD
    tbody.innerHTML = '<tr><td colspan="8" class="px-6 py-10 text-center text-[#8B95A1]">선택한 월에 출퇴근 기록이 없습니다.</td></tr>';
    return;
  }

  tbody.innerHTML = data.recentLogs.map((log) => {
    const link = safeHref(log.streamUrl);
    return `
      <tr class="hover:bg-[#F9FAFB] transition-colors">
        <td class="px-6 py-4 font-semibold text-[#191F28]">${escapeHtml(log.workDate)}</td>
        <td class="px-4 py-4">${
          log.status === 'CLOCKED_IN'
            ? '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]">출근중</span>'
            : '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]">퇴근완료</span>'
        }</td>
        <td class="px-4 py-4 text-xs text-[#4E5968] tabular-nums">${escapeHtml(formatKstTime(log.clockInAt))}</td>
        <td class="px-4 py-4 text-xs text-[#4E5968] tabular-nums">${escapeHtml(formatKstTime(log.clockOutAt))}</td>
        <td class="px-4 py-4 text-xs">${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-[#3182F6] font-medium hover:underline">링크 이동 ↗</a>` : '<span class="text-[#B0B8C1]">-</span>'}</td>
        <td class="px-4 py-4 text-xs">${log.hasProofImage ? `<button data-view-proof="${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8F3FF] text-[#1B64DA] font-semibold">사진 보기</button>` : '<span class="text-[#B0B8C1]">-</span>'}</td>
        <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">${escapeHtml(formatWon(log.revenue))}</td>
        <td class="px-6 py-4 text-xs text-[#6B7684] max-w-xs truncate">${escapeHtml(log.memo || '-')}</td>
      </tr>
    `;
  }).join('');
=======
    tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-10 text-center text-[#8B95A1]">아직 출퇴근 기록이 없습니다.</td></tr>';
    return;
  }

  tbody.innerHTML = data.recentLogs
    .map((log) => {
      const link = safeHref(log.streamUrl);
      return `
        <tr class="hover:bg-[#F9FAFB] transition-colors">
          <td class="px-6 py-4 font-semibold text-[#191F28]">${escapeHtml(log.workDate)}</td>
          <td class="px-4 py-4">${
            log.status === 'CLOCKED_IN'
              ? '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]">출근중</span>'
              : '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]">퇴근완료</span>'
          }</td>
          <td class="px-4 py-4 text-xs text-[#4E5968] tabular-nums">${escapeHtml(formatKstTime(log.clockInAt))}</td>
          <td class="px-4 py-4 text-xs text-[#4E5968] tabular-nums">${escapeHtml(formatKstTime(log.clockOutAt))}</td>
          <td class="px-4 py-4 text-xs">${
            link
              ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-[#3182F6] font-medium hover:underline">링크 이동 ↗</a>`
              : '<span class="text-[#B0B8C1]">-</span>'
          }</td>
          <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">${escapeHtml(formatWon(log.revenue))}</td>
          <td class="px-6 py-4 text-xs text-[#6B7684] max-w-xs truncate">${escapeHtml(log.memo || '-')}</td>
        </tr>
      `;
    })
    .join('');
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
}

async function handleClockIn() {
  try {
    await apiFetch('/api/attendance/clock-in', { method: 'POST' });
    showToast('출근이 기록되었어요.');
    await loadWorkspace();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function openClockOutModal() {
<<<<<<< HEAD
  state.proofImageDataUrl = null;
  document.getElementById('clockout-now-preview').textContent = formatKstTime(new Date().toISOString());
  document.getElementById('clockout-revenue').value = '';
  document.getElementById('clockout-revenue-preview').textContent = '0원';
  document.getElementById('clockout-proof-file').value = '';
  document.getElementById('clockout-proof-preview-wrap').classList.add('hidden');
=======
  document.getElementById('clockout-now-preview').textContent = formatKstTime(new Date().toISOString());
  document.getElementById('clockout-url').value = '';
  document.getElementById('clockout-revenue').value = '';
  document.getElementById('clockout-revenue-preview').textContent = '0원';
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  document.getElementById('clockout-memo').value = '';
  document.getElementById('clockout-modal').classList.remove('hidden');
}

function getAdminQueryString() {
  const params = new URLSearchParams();
<<<<<<< HEAD
  const month = document.getElementById('admin-month-picker').value;
=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  const startDate = document.getElementById('filter-start').value;
  const endDate = document.getElementById('filter-end').value;
  const search = document.getElementById('filter-search').value.trim();
  const status = document.getElementById('filter-status').value;
<<<<<<< HEAD
  if (month) params.set('month', month);
=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  if (startDate) params.set('startDate', startDate);
  if (endDate) params.set('endDate', endDate);
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  return params.toString();
}

async function loadAdminDashboard() {
<<<<<<< HEAD
  const monthPicker = document.getElementById('admin-month-picker');
  if (!monthPicker.value) {
    monthPicker.value = getCurrentKstMonth();
    const bounds = getMonthBounds(monthPicker.value);
    document.getElementById('filter-start').value = bounds.startDate;
    document.getElementById('filter-end').value = bounds.endDate;
  }

=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  const qs = getAdminQueryString();
  const [dashData, empData] = await Promise.all([
    apiFetch(`/api/admin/dashboard?${qs}`),
    apiFetch('/api/admin/employees'),
  ]);

<<<<<<< HEAD
=======
  if (!document.getElementById('filter-start').value) {
    document.getElementById('filter-start').value = dashData.range.startDate;
  }
  if (!document.getElementById('filter-end').value) {
    document.getElementById('filter-end').value = dashData.range.endDate;
  }

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  document.getElementById('kpi-total-logs').textContent = `${dashData.summary.totalLogs}건`;
  document.getElementById('kpi-working-now').textContent = `${dashData.summary.currentlyWorkingCount}명`;
  document.getElementById('kpi-total-revenue').textContent = formatWon(dashData.summary.totalRevenue);
  document.getElementById('kpi-pending-employees').textContent = `${dashData.summary.pendingEmployeesCount}명`;

  const statsBody = document.getElementById('admin-stats-tbody');
<<<<<<< HEAD
  statsBody.innerHTML = dashData.employeeStats.length === 0
    ? '<tr><td colspan="6" class="px-6 py-8 text-center text-[#8B95A1]">조회된 통계가 없습니다.</td></tr>'
    : dashData.employeeStats.map((row, idx) => `
      <tr class="hover:bg-[#F9FAFB] transition-colors">
        <td class="px-6 py-4 font-bold text-[#3182F6]">${idx + 1}</td>
        <td class="px-4 py-4 font-semibold text-[#191F28]">${escapeHtml(row.name)} <span class="text-xs font-normal text-[#8B95A1]">(${escapeHtml(row.employeeCode)})</span></td>
        <td class="px-4 py-4 text-[#4E5968]">${escapeHtml(row.position)}</td>
        <td class="px-4 py-4 text-right text-[#4E5968] tabular-nums">${row.attendanceCount}회 (${row.completedCount}완료)</td>
        <td class="px-4 py-4 text-right text-[#4E5968] tabular-nums">${escapeHtml(formatDuration(row.totalWorkMinutes))}</td>
        <td class="px-6 py-4 text-right font-bold text-[#191F28] tabular-nums">${escapeHtml(formatWon(row.totalRevenue))}</td>
      </tr>
    `).join('');

  state.adminLogs = dashData.logs;
  const logsBody = document.getElementById('admin-logs-tbody');
  logsBody.innerHTML = dashData.logs.length === 0
    ? '<tr><td colspan="9" class="px-6 py-8 text-center text-[#8B95A1]">조회된 내역이 없습니다.</td></tr>'
    : dashData.logs.map((log) => {
      const link = safeHref(log.streamUrl);
      const empName = log.employee ? `${log.employee.name} (${log.employee.position})` : '-';
      return `
        <tr class="hover:bg-[#F9FAFB] transition-colors">
          <td class="px-6 py-4 font-semibold text-[#191F28]">${escapeHtml(log.workDate)}</td>
          <td class="px-4 py-4 text-[#333D4B]">${escapeHtml(empName)}</td>
          <td class="px-4 py-4">${
            log.status === 'CLOCKED_IN'
              ? '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]">출근중</span>'
              : '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]">퇴근완료</span>'
          }</td>
          <td class="px-4 py-4 text-xs text-[#6B7684] tabular-nums space-y-0.5">
            <div>출 ${escapeHtml(formatKstTime(log.clockInAt))}</div>
            <div>퇴 ${escapeHtml(formatKstTime(log.clockOutAt))}</div>
          </td>
          <td class="px-4 py-4 text-xs">${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-[#3182F6] font-medium hover:underline">링크 열기 ↗</a>` : '<span class="text-[#B0B8C1]">-</span>'}</td>
          <td class="px-4 py-4 text-xs">${log.hasProofImage ? `<button data-view-proof="${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8F3FF] text-[#1B64DA] font-semibold">사진 보기</button>` : '<span class="text-[#B0B8C1]">-</span>'}</td>
          <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">${escapeHtml(formatWon(log.revenue))}</td>
          <td class="px-4 py-4 text-xs text-[#6B7684] max-w-[140px] truncate" title="${escapeHtml(log.memo || '')}">${escapeHtml(log.memo || '-')}</td>
          <td class="px-6 py-4 text-center space-x-1 whitespace-nowrap">
            <button data-edit-log="${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#F2F4F6] hover:bg-[#E5E8EB] text-xs font-medium text-[#333D4B]">수정</button>
            <button data-del-log="${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#FEECEE] hover:bg-[#FDD8DC] text-xs font-medium text-[#E11D48]">삭제</button>
          </td>
        </tr>
      `;
    }).join('');
=======
  statsBody.innerHTML =
    dashData.employeeStats.length === 0
      ? '<tr><td colspan="6" class="px-6 py-8 text-center text-[#8B95A1]">조회된 통계가 없습니다.</td></tr>'
      : dashData.employeeStats
          .map(
            (row, idx) => `
          <tr class="hover:bg-[#F9FAFB] transition-colors">
            <td class="px-6 py-4 font-bold text-[#3182F6]">${idx + 1}</td>
            <td class="px-4 py-4 font-semibold text-[#191F28]">${escapeHtml(row.name)} <span class="text-xs font-normal text-[#8B95A1]">(${escapeHtml(row.employeeCode)})</span></td>
            <td class="px-4 py-4 text-[#4E5968]">${escapeHtml(row.position)}</td>
            <td class="px-4 py-4 text-right text-[#4E5968] tabular-nums">${row.attendanceCount}회 (${row.completedCount}완료)</td>
            <td class="px-4 py-4 text-right text-[#4E5968] tabular-nums">${escapeHtml(formatDuration(row.totalWorkMinutes))}</td>
            <td class="px-6 py-4 text-right font-bold text-[#191F28] tabular-nums">${escapeHtml(formatWon(row.totalRevenue))}</td>
          </tr>
        `
          )
          .join('');

  state.adminLogs = dashData.logs;
  const logsBody = document.getElementById('admin-logs-tbody');
  logsBody.innerHTML =
    dashData.logs.length === 0
      ? '<tr><td colspan="8" class="px-6 py-8 text-center text-[#8B95A1]">조회된 내역이 없습니다.</td></tr>'
      : dashData.logs
          .map((log) => {
            const link = safeHref(log.streamUrl);
            const empName = log.employee ? `${log.employee.name} (${log.employee.position})` : '-';
            return `
              <tr class="hover:bg-[#F9FAFB] transition-colors">
                <td class="px-6 py-4 font-semibold text-[#191F28]">${escapeHtml(log.workDate)}</td>
                <td class="px-4 py-4 text-[#333D4B]">${escapeHtml(empName)}</td>
                <td class="px-4 py-4">${
                  log.status === 'CLOCKED_IN'
                    ? '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]">출근중</span>'
                    : '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]">퇴근완료</span>'
                }</td>
                <td class="px-4 py-4 text-xs text-[#6B7684] tabular-nums space-y-0.5">
                  <div>출 ${escapeHtml(formatKstTime(log.clockInAt))}</div>
                  <div>퇴 ${escapeHtml(formatKstTime(log.clockOutAt))}</div>
                </td>
                <td class="px-4 py-4 text-xs">${
                  link
                    ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-[#3182F6] font-medium hover:underline">링크 열기 ↗</a>`
                    : '<span class="text-[#B0B8C1]">-</span>'
                }</td>
                <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">${escapeHtml(formatWon(log.revenue))}</td>
                <td class="px-4 py-4 text-xs text-[#6B7684] max-w-[160px] truncate" title="${escapeHtml(log.memo || '')}">${escapeHtml(log.memo || '-')}</td>
                <td class="px-6 py-4 text-center space-x-1 whitespace-nowrap">
                  <button data-edit-log="${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#F2F4F6] hover:bg-[#E5E8EB] text-xs font-medium text-[#333D4B]">수정</button>
                  <button data-del-log="${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#FEECEE] hover:bg-[#FDD8DC] text-xs font-medium text-[#E11D48]">삭제</button>
                </td>
              </tr>
            `;
          })
          .join('');
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b

  state.adminEmployees = empData.employees;
  loadAdminApprovals().catch((err) => showToast(err.message, 'error'));

<<<<<<< HEAD
  const canPromote = ['ADMIN', 'EXECUTIVE'].includes(state.user?.role);
  const empBody = document.getElementById('admin-employees-tbody');
  empBody.innerHTML = empData.employees.map((emp) => `
    <tr class="hover:bg-[#F9FAFB] transition-colors">
      <td class="px-6 py-4 font-mono text-xs text-[#6B7684]">${escapeHtml(emp.employeeCode)}</td>
      <td class="px-4 py-4 font-semibold text-[#191F28]">${escapeHtml(emp.name)} <span class="text-xs font-normal text-[#8B95A1]">(${escapeHtml(emp.position)})</span></td>
      <td class="px-4 py-4 text-xs text-[#4E5968]">@${escapeHtml(emp.discordUsername)}<br><span class="text-[#8B95A1]">${escapeHtml(emp.discordId)}</span></td>
      <td class="px-4 py-4 text-xs font-semibold text-[#333D4B]">${escapeHtml(ROLE_LABELS[emp.role] || emp.role)}</td>
      <td class="px-4 py-4">${STATUS_BADGES[emp.status] || escapeHtml(emp.status)}</td>
      <td class="px-4 py-4 font-mono text-[11px] text-[#8B95A1]">
        <span>${escapeHtml(emp.authToken.slice(0, 8))}...</span>
        <button data-copy-token="${escapeHtml(emp.authToken)}" class="ml-1.5 px-2 py-0.5 rounded-md bg-[#E8F3FF] hover:bg-[#D0E6FF] text-[11px] font-sans font-semibold text-[#1B64DA]">복사</button>
      </td>
      <td class="px-6 py-4 text-center space-x-1 whitespace-nowrap">
        ${emp.status === 'PENDING' ? `<button data-quick-approve="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8FAF0] text-xs font-semibold text-[#059669]">승인</button>` : ''}
        ${canPromote ? `<button data-promote-emp="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8F3FF] hover:bg-[#D0E6FF] text-xs font-semibold text-[#1B64DA]">승진</button>` : ''}
        ${emp.status === 'INACTIVE'
          ? `<button data-quick-approve="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8FAF0] text-xs font-semibold text-[#059669]">복직</button>`
          : `<button data-retire-emp="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#FFF5E6] text-xs font-semibold text-[#D97706]">퇴직처리</button>`}
        <button data-edit-emp="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#F2F4F6] text-xs font-medium text-[#333D4B]">관리</button>
        <button data-del-emp="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#FEECEE] text-xs font-medium text-[#E11D48]">삭제</button>
      </td>
    </tr>
  `).join('');
=======
  const empBody = document.getElementById('admin-employees-tbody');
  empBody.innerHTML = empData.employees
    .map(
      (emp) => `
      <tr class="hover:bg-[#F9FAFB] transition-colors">
        <td class="px-6 py-4 font-mono text-xs text-[#6B7684]">${escapeHtml(emp.employeeCode)}</td>
        <td class="px-4 py-4 font-semibold text-[#191F28]">${escapeHtml(emp.name)} <span class="text-xs font-normal text-[#8B95A1]">(${escapeHtml(emp.position)})</span></td>
        <td class="px-4 py-4 text-xs text-[#4E5968]">@${escapeHtml(emp.discordUsername)}<br><span class="text-[#8B95A1]">${escapeHtml(emp.discordId)}</span></td>
        <td class="px-4 py-4 text-xs font-semibold text-[#333D4B]">${escapeHtml(ROLE_LABELS[emp.role] || emp.role)}</td>
        <td class="px-4 py-4">${STATUS_BADGES[emp.status] || escapeHtml(emp.status)}</td>
        <td class="px-4 py-4 font-mono text-[11px] text-[#8B95A1]">
          <span>${escapeHtml(emp.authToken.slice(0, 8))}...</span>
          <button data-copy-token="${escapeHtml(emp.authToken)}" class="ml-1.5 px-2 py-0.5 rounded-md bg-[#E8F3FF] hover:bg-[#D0E6FF] text-[11px] font-sans font-semibold text-[#1B64DA]">복사</button>
        </td>
        <td class="px-6 py-4 text-center space-x-1 whitespace-nowrap">
          ${
            emp.status === 'PENDING'
              ? `<button data-quick-approve="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8FAF0] hover:bg-[#D1F5E0] text-xs font-semibold text-[#059669]">승인</button>`
              : ''
          }
          ${
            emp.status === 'INACTIVE'
              ? `<button data-quick-approve="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8FAF0] hover:bg-[#D1F5E0] text-xs font-semibold text-[#059669]">복직</button>`
              : `<button data-retire-emp="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#FFF5E6] hover:bg-[#FFE8C2] text-xs font-semibold text-[#D97706]">퇴직처리</button>`
          }
          <button data-edit-emp="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#F2F4F6] hover:bg-[#E5E8EB] text-xs font-medium text-[#333D4B]">관리</button>
          <button data-del-emp="${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#FEECEE] hover:bg-[#FDD8DC] text-xs font-medium text-[#E11D48]">삭제</button>
        </td>
      </tr>
    `
    )
    .join('');
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
}

async function loadMyApprovals() {
  const data = await apiFetch('/api/approvals/my');
  const tbody = document.getElementById('my-approvals-tbody');
  if (!tbody) return;
  if (data.approvals.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-8 text-center text-[#8B95A1]">올린 결재 요청이 없습니다.</td></tr>';
    return;
  }
<<<<<<< HEAD
  tbody.innerHTML = data.approvals.map((ap) => {
    const link = safeHref(ap.referenceUrl);
    const approverText = ap.approver ? `${escapeHtml(ap.approver.name)} (${escapeHtml(ap.reviewComment || '의견 없음')})` : '-';
    return `
      <tr class="hover:bg-[#F9FAFB] transition-colors">
        <td class="px-6 py-4 text-xs text-[#6B7684] tabular-nums">${escapeHtml(formatKstTime(ap.createdAt))}</td>
        <td class="px-4 py-4 text-xs font-medium text-[#4E5968]">${escapeHtml(ap.category)}</td>
        <td class="px-4 py-4">
          <div class="font-semibold text-[#191F28]">${escapeHtml(ap.title)}</div>
          <div class="text-xs text-[#6B7684] mt-0.5 whitespace-pre-wrap">${escapeHtml(ap.content)}</div>
          ${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-xs text-[#3182F6] font-medium hover:underline mt-1 inline-block">참고 링크 ↗</a>` : ''}
        </td>
        <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">${ap.amount > 0 ? escapeHtml(formatWon(ap.amount)) : '-'}</td>
        <td class="px-4 py-4">${APPROVAL_BADGES[ap.status] || escapeHtml(ap.status)}</td>
        <td class="px-4 py-4 text-xs text-[#6B7684]">${approverText}</td>
        <td class="px-6 py-4 text-center">${ap.status === 'PENDING' ? `<button data-cancel-ap="${escapeHtml(ap.id)}" class="px-2.5 py-1 rounded-lg bg-[#F2F4F6] text-xs font-medium text-[#4E5968]">취소</button>` : '-'}</td>
      </tr>
    `;
  }).join('');
}

async function loadAdminApprovals() {
  const status = document.getElementById('admin-approval-filter')?.value || 'ALL';
  const data = await apiFetch('/api/approvals/admin?status=' + encodeURIComponent(status));
  state.adminApprovals = data.approvals;
=======
  tbody.innerHTML = data.approvals
    .map((ap) => {
      const link = safeHref(ap.referenceUrl);
      const approverText = ap.approver
        ? `${escapeHtml(ap.approver.name)} (${escapeHtml(ap.reviewComment || '의견 없음')})`
        : '-';
      return `
        <tr class="hover:bg-[#F9FAFB] transition-colors">
          <td class="px-6 py-4 text-xs text-[#6B7684] tabular-nums">${escapeHtml(formatKstTime(ap.createdAt))}</td>
          <td class="px-4 py-4 text-xs font-medium text-[#4E5968]">${escapeHtml(ap.category)}</td>
          <td class="px-4 py-4">
            <div class="font-semibold text-[#191F28]">${escapeHtml(ap.title)}</div>
            <div class="text-xs text-[#6B7684] mt-0.5 whitespace-pre-wrap">${escapeHtml(ap.content)}</div>
            ${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-xs text-[#3182F6] font-medium hover:underline mt-1 inline-block">참고 링크 ↗</a>` : ''}
          </td>
          <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">${ap.amount > 0 ? escapeHtml(formatWon(ap.amount)) : '-'}</td>
          <td class="px-4 py-4">${APPROVAL_BADGES[ap.status] || escapeHtml(ap.status)}</td>
          <td class="px-4 py-4 text-xs text-[#6B7684]">${approverText}</td>
          <td class="px-6 py-4 text-center">
            ${ap.status === 'PENDING' ? `<button data-cancel-ap="${escapeHtml(ap.id)}" class="px-2.5 py-1 rounded-lg bg-[#F2F4F6] hover:bg-[#E5E8EB] text-xs font-medium text-[#4E5968]">취소</button>` : '-'}
          </td>
        </tr>
      `;
    })
    .join('');
}

async function loadAdminApprovals() {
  const filterEl = document.getElementById('admin-approval-filter');
  const status = filterEl ? filterEl.value : 'ALL';
  const data = await apiFetch('/api/approvals/admin?status=' + encodeURIComponent(status));
  state.adminApprovals = data.approvals;

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  const badge = document.getElementById('admin-approval-pending-badge');
  if (badge) badge.textContent = `대기 ${data.pendingCount}건`;

  const tbody = document.getElementById('admin-approvals-tbody');
  if (!tbody) return;
  if (data.approvals.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-8 text-center text-[#8B95A1]">접수된 결재 문서가 없습니다.</td></tr>';
    return;
  }
<<<<<<< HEAD
  tbody.innerHTML = data.approvals.map((ap) => {
    const link = safeHref(ap.referenceUrl);
    const reqName = ap.requester ? `${ap.requester.name} (${ap.requester.position})` : '-';
    return `
      <tr class="hover:bg-[#F9FAFB] transition-colors">
        <td class="px-6 py-4 text-xs text-[#6B7684] tabular-nums">${escapeHtml(formatKstTime(ap.createdAt))}</td>
        <td class="px-4 py-4 font-semibold text-[#191F28]">${escapeHtml(reqName)}</td>
        <td class="px-4 py-4 text-xs font-medium text-[#4E5968]">${escapeHtml(ap.category)}</td>
        <td class="px-4 py-4">
          <div class="font-semibold text-[#191F28]">${escapeHtml(ap.title)}</div>
          <div class="text-xs text-[#6B7684] mt-0.5 whitespace-pre-wrap">${escapeHtml(ap.content)}</div>
          ${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-xs text-[#3182F6] font-medium hover:underline mt-1 inline-block">참고 링크 ↗</a>` : ''}
          ${ap.reviewComment ? `<div class="text-xs text-[#1B64DA] bg-[#E8F3FF] px-2.5 py-1 rounded-lg mt-1.5 inline-block">결재 의견: ${escapeHtml(ap.reviewComment)}</div>` : ''}
        </td>
        <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">${ap.amount > 0 ? escapeHtml(formatWon(ap.amount)) : '-'}</td>
        <td class="px-4 py-4">${APPROVAL_BADGES[ap.status] || escapeHtml(ap.status)}</td>
        <td class="px-6 py-4 text-center space-x-1 whitespace-nowrap">
          <button data-decide-ap="${escapeHtml(ap.id)}" class="px-3 py-1.5 rounded-lg bg-[#3182F6] hover:bg-[#1B64DA] text-xs font-semibold text-white">결재하기</button>
          <button data-del-ap="${escapeHtml(ap.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#FEECEE] text-xs font-medium text-[#E11D48]">삭제</button>
        </td>
      </tr>
    `;
  }).join('');
}

async function switchTab(tabName) {
  await syncCurrentUser();
=======
  tbody.innerHTML = data.approvals
    .map((ap) => {
      const link = safeHref(ap.referenceUrl);
      const reqName = ap.requester ? `${ap.requester.name} (${ap.requester.position})` : '-';
      return `
        <tr class="hover:bg-[#F9FAFB] transition-colors">
          <td class="px-6 py-4 text-xs text-[#6B7684] tabular-nums">${escapeHtml(formatKstTime(ap.createdAt))}</td>
          <td class="px-4 py-4 font-semibold text-[#191F28]">${escapeHtml(reqName)}</td>
          <td class="px-4 py-4 text-xs font-medium text-[#4E5968]">${escapeHtml(ap.category)}</td>
          <td class="px-4 py-4">
            <div class="font-semibold text-[#191F28]">${escapeHtml(ap.title)}</div>
            <div class="text-xs text-[#6B7684] mt-0.5 whitespace-pre-wrap">${escapeHtml(ap.content)}</div>
            ${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-xs text-[#3182F6] font-medium hover:underline mt-1 inline-block">참고 링크 ↗</a>` : ''}
            ${ap.reviewComment ? `<div class="text-xs text-[#1B64DA] bg-[#E8F3FF] px-2.5 py-1 rounded-lg mt-1.5 inline-block">결재 의견: ${escapeHtml(ap.reviewComment)}</div>` : ''}
          </td>
          <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">${ap.amount > 0 ? escapeHtml(formatWon(ap.amount)) : '-'}</td>
          <td class="px-4 py-4">${APPROVAL_BADGES[ap.status] || escapeHtml(ap.status)}</td>
          <td class="px-6 py-4 text-center space-x-1 whitespace-nowrap">
            <button data-decide-ap="${escapeHtml(ap.id)}" class="px-3 py-1.5 rounded-lg bg-[#3182F6] hover:bg-[#1B64DA] text-xs font-semibold text-white">결재하기</button>
            <button data-del-ap="${escapeHtml(ap.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#FEECEE] hover:bg-[#FDD8DC] text-xs font-medium text-[#E11D48]">삭제</button>
          </td>
        </tr>
      `;
    })
    .join('');
}

function switchTab(tabName) {
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.className =
      'tab-btn px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition ' +
      (active ? 'bg-white text-[#191F28] shadow-sm' : 'text-[#6B7684] hover:text-[#191F28]') +
<<<<<<< HEAD
      (btn.id === 'admin-tab-btn' && !['ADMIN', 'EXECUTIVE', 'MANAGER'].includes(state.user?.role) ? ' hidden' : '');
=======
      (btn.id === 'admin-tab-btn' && !['ADMIN', 'EXECUTIVE', 'MANAGER'].includes(state.user?.role)
        ? ' hidden'
        : '');
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  });

  document.getElementById('tab-workspace').classList.toggle('hidden', tabName !== 'workspace');
  document.getElementById('tab-admin').classList.toggle('hidden', tabName !== 'admin');

  if (tabName === 'admin') {
    loadAdminDashboard().catch((err) => showToast(err.message, 'error'));
  } else {
    loadWorkspace().catch((err) => showToast(err.message, 'error'));
  }
}

function renderAuthenticatedApp(user) {
<<<<<<< HEAD
  sessionStorage.setItem('intranet_tab_active', '1');
  sessionStorage.removeItem('intranet_last_hide_at');
  document.getElementById('loading-view').classList.add('hidden');
  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-view').classList.remove('hidden');
  updateUserHeader(user);
=======
  state.user = user;
  document.getElementById('loading-view').classList.add('hidden');
  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-view').classList.remove('hidden');

  document.getElementById('nav-name').textContent = user.name;
  document.getElementById('nav-role-badge').textContent = ROLE_LABELS[user.role] || user.role;
  document.getElementById('nav-meta').textContent = `${user.position} · ${user.employeeCode}`;

  const avatar = document.getElementById('nav-avatar');
  if (user.avatarUrl) {
    avatar.src = user.avatarUrl;
    avatar.classList.remove('hidden');
  } else {
    avatar.classList.add('hidden');
  }

  const isAdmin = ['ADMIN', 'EXECUTIVE', 'MANAGER'].includes(user.role);
  document.getElementById('admin-tab-btn').classList.toggle('hidden', !isAdmin);

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  switchTab('workspace');
}

function renderLoginView() {
  state.user = null;
<<<<<<< HEAD
  sessionStorage.removeItem('intranet_tab_active');
  sessionStorage.removeItem('intranet_last_hide_at');
=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  document.getElementById('loading-view').classList.add('hidden');
  document.getElementById('app-view').classList.add('hidden');
  document.getElementById('login-view').classList.remove('hidden');
  showAuthErrorIfPresent();
}

function bindEvents() {
  document.getElementById('toggle-token-login').addEventListener('click', () => {
    document.getElementById('token-login-form').classList.toggle('hidden');
  });

  document.getElementById('token-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const authToken = document.getElementById('token-login-input').value.trim();
    try {
      const data = await apiFetch('/api/auth/token-login', {
        method: 'POST',
        body: JSON.stringify({ authToken }),
      });
      showToast(`${data.employee.name}님, 반갑습니다.`);
      renderAuthenticatedApp(data.employee);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    renderLoginView();
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

<<<<<<< HEAD
  document.getElementById('my-month-picker').addEventListener('change', () => {
    loadWorkspace().catch((err) => showToast(err.message, 'error'));
  });
  document.getElementById('refresh-my-btn').addEventListener('click', async () => {
    await syncCurrentUser();
    loadWorkspace().catch((err) => showToast(err.message, 'error'));
  });

  document.getElementById('my-logs-tbody').addEventListener('click', (e) => {
    const logId = e.target.dataset.viewProof;
    if (logId) openProofViewer(logId);
  });

  document.getElementById('close-proof-modal').addEventListener('click', () => {
    document.getElementById('proof-view-modal').classList.add('hidden');
  });
=======
  document.getElementById('refresh-my-btn').addEventListener('click', () => {
    loadWorkspace().catch((err) => showToast(err.message, 'error'));
  });
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b

  const closeClockOut = () => document.getElementById('clockout-modal').classList.add('hidden');
  document.getElementById('close-clockout-modal').addEventListener('click', closeClockOut);
  document.getElementById('cancel-clockout-btn').addEventListener('click', closeClockOut);

  const revInput = document.getElementById('clockout-revenue');
  const updateRevPreview = () => {
    document.getElementById('clockout-revenue-preview').textContent = formatWon(revInput.value || 0);
  };
  revInput.addEventListener('input', updateRevPreview);
  document.querySelectorAll('.quick-rev-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
<<<<<<< HEAD
      revInput.value = String(Number(revInput.value || 0) + Number(btn.dataset.addRev));
=======
      const cur = Number(revInput.value || 0);
      revInput.value = String(cur + Number(btn.dataset.addRev));
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
      updateRevPreview();
    });
  });

<<<<<<< HEAD
  document.getElementById('clockout-proof-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      state.proofImageDataUrl = compressed;
      document.getElementById('clockout-proof-preview').src = compressed;
      document.getElementById('clockout-proof-preview-wrap').classList.remove('hidden');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('clockout-proof-clear').addEventListener('click', () => {
    state.proofImageDataUrl = null;
    document.getElementById('clockout-proof-file').value = '';
    document.getElementById('clockout-proof-preview-wrap').classList.add('hidden');
  });

=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  document.getElementById('clockout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/attendance/clock-out', {
        method: 'POST',
        body: JSON.stringify({
<<<<<<< HEAD
          revenue: Number(document.getElementById('clockout-revenue').value),
          memo: document.getElementById('clockout-memo').value.trim(),
          proofImage: state.proofImageDataUrl,
=======
          streamUrl: document.getElementById('clockout-url').value.trim(),
          revenue: Number(document.getElementById('clockout-revenue').value),
          memo: document.getElementById('clockout-memo').value.trim(),
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
        }),
      });
      closeClockOut();
      showToast('퇴근과 정산 내역이 저장되었어요.');
      await loadWorkspace();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

<<<<<<< HEAD
  // 연-월 선택 시 자동 조회
  document.getElementById('admin-month-picker').addEventListener('change', (e) => {
    const ym = e.target.value;
    if (ym) {
      const bounds = getMonthBounds(ym);
      document.getElementById('filter-start').value = bounds.startDate;
      document.getElementById('filter-end').value = bounds.endDate;
      loadAdminDashboard().catch((err) => showToast(err.message, 'error'));
    }
  });

=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  document.getElementById('admin-filter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    loadAdminDashboard().catch((err) => showToast(err.message, 'error'));
  });

  document.getElementById('export-csv-btn').addEventListener('click', () => {
    window.location.href = `/api/admin/export.csv?${getAdminQueryString()}`;
  });

  document.getElementById('admin-logs-tbody').addEventListener('click', async (e) => {
<<<<<<< HEAD
    const viewProofId = e.target.dataset.viewProof;
    const editId = e.target.dataset.editLog;
    const delId = e.target.dataset.delLog;

    if (viewProofId) { openProofViewer(viewProofId); return; }

=======
    const editId = e.target.dataset.editLog;
    const delId = e.target.dataset.delLog;

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
    if (editId) {
      const target = state.adminLogs.find((l) => l.id === editId);
      if (!target) return;
      document.getElementById('edit-log-id').value = target.id;
      document.getElementById('edit-log-status').value = target.status;
      document.getElementById('edit-log-url').value = target.streamUrl || '';
      document.getElementById('edit-log-revenue').value = target.revenue;
      document.getElementById('edit-log-memo').value = target.memo || '';
      document.getElementById('edit-log-modal').classList.remove('hidden');
    }

    if (delId) {
      if (!confirm('이 출퇴근 기록을 삭제할까요?')) return;
      try {
        await apiFetch(`/api/admin/attendance/${delId}`, { method: 'DELETE' });
        showToast('기록을 삭제했어요.');
        await loadAdminDashboard();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  });

  document.getElementById('close-edit-log-modal').addEventListener('click', () => {
    document.getElementById('edit-log-modal').classList.add('hidden');
  });

  document.getElementById('edit-log-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-log-id').value;
    try {
      await apiFetch(`/api/admin/attendance/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: document.getElementById('edit-log-status').value,
          streamUrl: document.getElementById('edit-log-url').value.trim() || null,
          revenue: Number(document.getElementById('edit-log-revenue').value),
          memo: document.getElementById('edit-log-memo').value.trim() || null,
        }),
      });
      document.getElementById('edit-log-modal').classList.add('hidden');
      showToast('기록을 수정했어요.');
      await loadAdminDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('admin-employees-tbody').addEventListener('click', async (e) => {
    const approveId = e.target.dataset.quickApprove;
<<<<<<< HEAD
    const promoteId = e.target.dataset.promoteEmp;
=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
    const editEmpId = e.target.dataset.editEmp;
    const retireId = e.target.dataset.retireEmp;
    const delEmpId = e.target.dataset.delEmp;
    const copyToken = e.target.dataset.copyToken;

    if (copyToken) {
      await navigator.clipboard.writeText(copyToken);
      showToast('인증 토큰을 복사했어요.');
    }

<<<<<<< HEAD
    if (promoteId) {
      const emp = state.adminEmployees.find((item) => item.id === promoteId);
      if (!emp) return;
      document.getElementById('promote-emp-id').value = emp.id;
      document.getElementById('promote-emp-target-label').textContent = `${emp.name} (현재 직급: ${emp.position})`;
      document.getElementById('promote-emp-position').value = emp.position;
      document.getElementById('promote-emp-role').value = '';
      document.getElementById('promote-emp-modal').classList.remove('hidden');
    }

=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
    if (approveId) {
      try {
        await apiFetch(`/api/admin/employees/${approveId}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'ACTIVE' }),
        });
        showToast('직원 상태를 재직으로 변경했어요.');
        await loadAdminDashboard();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    if (retireId) {
<<<<<<< HEAD
      if (!confirm('정말 퇴직 처리할까요?')) return;
=======
      if (!confirm('정말 퇴직 처리할까요? (로그인이 차단되며 기존 정산 기록은 보존됩니다)')) return;
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
      try {
        await apiFetch(`/api/admin/employees/${retireId}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'INACTIVE' }),
        });
        showToast('퇴직 처리를 완료했어요.');
        await loadAdminDashboard();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    if (delEmpId) {
<<<<<<< HEAD
      if (!confirm('직원을 완전히 삭제할까요?')) return;
=======
      if (!confirm('직원을 완전히 삭제할까요? (출퇴근 기록도 함께 삭제됩니다)')) return;
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
      try {
        await apiFetch(`/api/admin/employees/${delEmpId}`, { method: 'DELETE' });
        showToast('직원을 삭제했어요.');
        await loadAdminDashboard();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    if (editEmpId) {
      const emp = state.adminEmployees.find((item) => item.id === editEmpId);
      if (!emp) return;
      document.getElementById('edit-emp-id').value = emp.id;
      document.getElementById('edit-emp-name').value = emp.name;
      document.getElementById('edit-emp-position').value = emp.position;
      document.getElementById('edit-emp-role').value = emp.role;
      document.getElementById('edit-emp-status').value = emp.status;
      document.getElementById('edit-emp-reissue').checked = false;
      document.getElementById('edit-emp-modal').classList.remove('hidden');
    }
  });

<<<<<<< HEAD
  document.getElementById('close-promote-modal').addEventListener('click', () => {
    document.getElementById('promote-emp-modal').classList.add('hidden');
  });

  document.getElementById('promote-emp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('promote-emp-id').value;
    const position = document.getElementById('promote-emp-position').value;
    const role = document.getElementById('promote-emp-role').value;
    try {
      await apiFetch(`/api/admin/employees/${id}/promote`, {
        method: 'PATCH',
        body: JSON.stringify({ position, ...(role ? { role } : {}) }),
      });
      document.getElementById('promote-emp-modal').classList.add('hidden');
      showToast('승진 발령이 완료되었어요.');
      await syncCurrentUser();
      await loadAdminDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  document.getElementById('close-edit-emp-modal').addEventListener('click', () => {
    document.getElementById('edit-emp-modal').classList.add('hidden');
  });

  document.getElementById('edit-emp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-emp-id').value;
    try {
      await apiFetch(`/api/admin/employees/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: document.getElementById('edit-emp-name').value.trim(),
          position: document.getElementById('edit-emp-position').value.trim(),
          role: document.getElementById('edit-emp-role').value,
          status: document.getElementById('edit-emp-status').value,
          reissueToken: document.getElementById('edit-emp-reissue').checked,
        }),
      });
      document.getElementById('edit-emp-modal').classList.add('hidden');
      showToast('직원 정보를 저장했어요.');
<<<<<<< HEAD
      await syncCurrentUser();
=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
      await loadAdminDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('open-add-emp-btn').addEventListener('click', () => {
    document.getElementById('add-emp-form').reset();
    document.getElementById('add-emp-modal').classList.remove('hidden');
  });
  document.getElementById('close-add-emp-modal').addEventListener('click', () => {
    document.getElementById('add-emp-modal').classList.add('hidden');
  });
  document.getElementById('add-emp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/employees', {
        method: 'POST',
        body: JSON.stringify({
          discordId: document.getElementById('add-emp-discord-id').value.trim(),
          name: document.getElementById('add-emp-name').value.trim(),
<<<<<<< HEAD
          position: document.getElementById('add-emp-position').value,
=======
          position: document.getElementById('add-emp-position').value.trim(),
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
          role: document.getElementById('add-emp-role').value,
        }),
      });
      document.getElementById('add-emp-modal').classList.add('hidden');
      showToast('새 직원을 등록했어요.');
      await loadAdminDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

function bindApprovalEvents() {
  const closeCreate = () => document.getElementById('approval-create-modal').classList.add('hidden');
  document.getElementById('open-approval-modal-btn')?.addEventListener('click', () => {
    document.getElementById('approval-create-form').reset();
    document.getElementById('approval-create-modal').classList.remove('hidden');
  });
  document.getElementById('close-approval-create-modal')?.addEventListener('click', closeCreate);
  document.getElementById('cancel-approval-create-btn')?.addEventListener('click', closeCreate);

  document.getElementById('approval-create-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/approvals', {
        method: 'POST',
        body: JSON.stringify({
          category: document.getElementById('ap-category').value,
          title: document.getElementById('ap-title').value.trim(),
          amount: Number(document.getElementById('ap-amount').value || 0),
          referenceUrl: document.getElementById('ap-url').value.trim(),
          content: document.getElementById('ap-content').value.trim(),
        }),
      });
      closeCreate();
      showToast('결재 요청을 보냈어요.');
      await loadMyApprovals();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('my-approvals-tbody')?.addEventListener('click', async (e) => {
    const cancelId = e.target.dataset.cancelAp;
    if (!cancelId) return;
    if (!confirm('대기 중인 결재 요청을 취소할까요?')) return;
    try {
      await apiFetch('/api/approvals/' + cancelId, { method: 'DELETE' });
      showToast('결재 요청을 취소했어요.');
      await loadMyApprovals();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('admin-approval-filter')?.addEventListener('change', () => {
    loadAdminApprovals().catch((err) => showToast(err.message, 'error'));
  });

  document.getElementById('admin-approvals-tbody')?.addEventListener('click', async (e) => {
    const decideId = e.target.dataset.decideAp;
    const delId = e.target.dataset.delAp;

    if (decideId) {
      const item = state.adminApprovals.find((x) => x.id === decideId);
      if (!item) return;
      document.getElementById('decide-approval-id').value = item.id;
      document.getElementById('decide-comment').value = item.reviewComment || '';
      document.getElementById('decide-summary').innerHTML =
        '<div><strong class="text-[#191F28]">제목:</strong> ' + escapeHtml(item.title) + '</div>' +
        '<div><strong class="text-[#191F28]">금액:</strong> ' + escapeHtml(formatWon(item.amount)) + '</div>' +
        '<div><strong class="text-[#191F28]">내용:</strong> ' + escapeHtml(item.content) + '</div>';
      document.getElementById('approval-decide-modal').classList.remove('hidden');
    }

    if (delId) {
      if (!confirm('이 결재 문서를 삭제할까요?')) return;
      try {
        await apiFetch('/api/approvals/' + delId, { method: 'DELETE' });
        showToast('결재 문서를 삭제했어요.');
        await loadAdminApprovals();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  });

  document.getElementById('close-decide-modal')?.addEventListener('click', () => {
    document.getElementById('approval-decide-modal').classList.add('hidden');
  });

  const submitDecision = async (status) => {
    const id = document.getElementById('decide-approval-id').value;
    const reviewComment = document.getElementById('decide-comment').value.trim();
    try {
      await apiFetch('/api/approvals/' + id + '/decide', {
        method: 'PATCH',
        body: JSON.stringify({ status, reviewComment }),
      });
      document.getElementById('approval-decide-modal').classList.add('hidden');
      showToast(status === 'APPROVED' ? '결재를 승인했어요.' : '결재를 반려했어요.');
      await loadAdminApprovals();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  document.getElementById('approve-approval-btn')?.addEventListener('click', () => submitDecision('APPROVED'));
  document.getElementById('reject-approval-btn')?.addEventListener('click', () => submitDecision('REJECTED'));
}

<<<<<<< HEAD
// 사이트를 나갔다 들어오면 자동 로그아웃 (F5 새로고침은 유지)
window.addEventListener('pagehide', () => {
  if (sessionStorage.getItem('intranet_tab_active')) {
    sessionStorage.setItem('intranet_last_hide_at', String(Date.now()));
  }
});

=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
async function init() {
  startLiveClock();
  bindEvents();
  bindApprovalEvents();

<<<<<<< HEAD
  const params = new URLSearchParams(window.location.search);
  const justLoggedIn = params.get('loggedIn') === '1';
  if (justLoggedIn) {
    sessionStorage.setItem('intranet_tab_active', '1');
    sessionStorage.removeItem('intranet_last_hide_at');
    window.history.replaceState({}, '', '/');
  } else {
    const navType = performance.getEntriesByType('navigation')[0]?.type;
    const tabAlive = sessionStorage.getItem('intranet_tab_active') === '1';
    const lastHide = Number(sessionStorage.getItem('intranet_last_hide_at') || 0);
    const navigatedAwayAndReturned = navType !== 'reload' && lastHide > 0 && Date.now() - lastHide > 1500;

    if (!tabAlive || navigatedAwayAndReturned) {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
      renderLoginView();
      return;
    }
  }

=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  try {
    const data = await apiFetch('/api/auth/me');
    renderAuthenticatedApp(data.employee);
  } catch {
    renderLoginView();
  }
}

init();