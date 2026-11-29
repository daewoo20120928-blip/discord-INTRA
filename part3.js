const fs = require('fs');
const path = require('path');

function writeFile(relPath, content) {
  const dir = path.dirname(relPath);
  if (dir && dir !== '.') fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(relPath, content, 'utf8');
  console.log('Created:', relPath);
}

const rankOptionsHtml = [
  '인턴', '대리', '주임', '과장', '차장', '부장',
  '이사', '상무', '전무', '부사장', '회장', '대표대행',
].map((r) => `<option value="${r}">${r}</option>`).join('');

writeFile('public/index.html', `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>사내 워크스페이스 · 출퇴근 및 정산</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {
      font-family: 'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #F2F4F6;
      color: #191F28;
      letter-spacing: -0.015em;
    }
    .toss-card {
      background-color: #FFFFFF;
      border-radius: 24px;
      box-shadow: 0 2px 16px rgba(0, 0, 0, 0.03);
      border: 1px solid rgba(229, 232, 235, 0.85);
    }
    .toss-input {
      background-color: #F9FAFB;
      border: 1px solid #E5E8EB;
      color: #191F28;
      border-radius: 14px;
      transition: all 0.15s ease;
    }
    .toss-input:focus {
      background-color: #FFFFFF;
      border-color: #3182F6;
      box-shadow: 0 0 0 3px rgba(49, 130, 246, 0.14);
      outline: none;
    }
  </style>
</head>
<body class="min-h-screen antialiased">
  <div id="toast" class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 hidden max-w-md rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-xl"></div>

  <div id="loading-view" class="min-h-screen flex items-center justify-center">
    <div class="text-center space-y-3">
      <div class="w-9 h-9 border-[3px] border-[#3182F6] border-t-transparent rounded-full animate-spin mx-auto"></div>
      <p class="text-[#6B7684] text-sm font-medium">잠시만 기다려 주세요</p>
    </div>
  </div>

  <!-- 로그인 화면 -->
  <div id="login-view" class="hidden min-h-screen flex items-center justify-center p-5">
    <div class="w-full max-w-[420px] toss-card p-8 sm:p-10 space-y-7">
      <div class="space-y-3">
        <div class="w-11 h-11 rounded-2xl bg-[#3182F6] flex items-center justify-center shadow-sm">
          <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 class="text-[24px] font-bold leading-snug text-[#191F28]">
          우리 팀의 출퇴근과 정산,<br />간편하게 시작하세요
        </h1>
        <p class="text-sm text-[#6B7684]">디스코드에 등록된 구성원만 접속할 수 있어요.</p>
      </div>

      <div id="auth-error-banner" class="hidden rounded-2xl bg-[#FEECEE] px-4 py-3.5 text-sm font-medium text-[#E11D48] leading-relaxed"></div>

      <div class="space-y-3">
        <a
          href="/auth/discord"
          class="w-full flex items-center justify-center gap-2.5 bg-[#3182F6] hover:bg-[#1B64DA] active:scale-[0.99] transition text-white font-semibold py-4 px-5 rounded-2xl shadow-sm"
        >
          <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
          </svg>
          디스코드로 계속하기
        </a>

        <button id="toggle-token-login" type="button" class="w-full py-2.5 text-xs font-medium text-[#6B7684] hover:text-[#191F28] transition">
          인증 토큰으로 로그인하기
        </button>

        <form id="token-login-form" class="hidden space-y-2.5 pt-1">
          <input id="token-login-input" type="password" placeholder="발급받은 개인 인증 토큰 입력" class="w-full toss-input px-4 py-3.5 text-sm" required />
          <button type="submit" class="w-full rounded-2xl bg-[#191F28] hover:bg-[#333D4B] text-white py-3.5 text-sm font-semibold transition">
            토큰으로 로그인
          </button>
        </form>
      </div>

      <div class="rounded-2xl bg-[#F9FAFB] p-4 text-xs text-[#6B7684] space-y-1.5 leading-relaxed">
        <p class="font-semibold text-[#333D4B]">안내</p>
        <p>디스코드에서 <code class="px-1.5 py-0.5 rounded bg-[#E8F3FF] text-[#1B64DA] font-semibold">/직원등록</code> 후 이용할 수 있으며, 보안을 위해 창을 닫거나 나갔다 오면 자동 로그아웃됩니다.</p>
      </div>
    </div>
  </div>

  <!-- 메인 앱 -->
  <div id="app-view" class="hidden min-h-screen flex flex-col">
    <header class="bg-white/90 backdrop-blur-md border-b border-[#E5E8EB] sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        <div class="flex items-center gap-6">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-[#3182F6] flex items-center justify-center">
              <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span class="font-bold text-[16px] text-[#191F28] hidden sm:inline">워크스페이스</span>
          </div>
          <nav class="flex items-center gap-1 bg-[#F2F4F6] p-1 rounded-xl">
            <button data-tab="workspace" class="tab-btn px-3.5 py-1.5 rounded-lg text-[13px] font-semibold bg-white text-[#191F28] shadow-sm transition">
              근무 · 결재
            </button>
            <button id="admin-tab-btn" data-tab="admin" class="tab-btn hidden px-3.5 py-1.5 rounded-lg text-[13px] font-semibold text-[#6B7684] hover:text-[#191F28] transition">
              고위직 관리
            </button>
          </nav>
        </div>

        <div class="flex items-center gap-3">
          <div class="flex items-center gap-2.5 text-right">
            <img id="nav-avatar" src="" alt="" class="w-8 h-8 rounded-full bg-[#F2F4F6] object-cover hidden border border-[#E5E8EB]" />
            <div class="leading-tight">
              <div class="text-sm font-semibold text-[#191F28] flex items-center justify-end gap-1.5">
                <span id="nav-name"></span>
                <span id="nav-role-badge" class="text-[11px] px-2 py-0.5 rounded-full bg-[#E8F3FF] text-[#1B64DA] font-semibold"></span>
              </div>
              <div id="nav-meta" class="text-[11px] text-[#8B95A1]"></div>
            </div>
          </div>
          <button id="logout-btn" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F2F4F6] hover:bg-[#E5E8EB] text-[#4E5968] transition">
            로그아웃
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-5 py-7 space-y-6">
      <!-- [탭 1] 근무 · 결재 -->
      <section id="tab-workspace" class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div class="lg:col-span-2 toss-card p-7 flex flex-col justify-between space-y-6">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-xs font-medium text-[#8B95A1]">현재 시각 (KST)</p>
                <h2 id="live-clock" class="text-2xl sm:text-[26px] font-bold text-[#191F28] tabular-nums mt-1">--:--:--</h2>
              </div>
              <span id="today-status-badge" class="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F2F4F6] text-[#4E5968]">확인 중</span>
            </div>
            <div id="attendance-action-area" class="rounded-2xl bg-[#F9FAFB] p-5 sm:p-6"></div>
          </div>

          <!-- 월별 내 요약 (월 선택 가능) -->
          <div class="toss-card p-6 flex flex-col justify-between space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-[#4E5968]">월별 정산 요약</span>
              <input id="my-month-picker" type="month" class="toss-input px-2.5 py-1.5 text-xs font-semibold" />
            </div>
            <div class="space-y-3">
              <div class="rounded-2xl bg-[#F9FAFB] p-4">
                <p class="text-xs font-medium text-[#8B95A1]">선택 월 출근 일수</p>
                <p id="my-month-days" class="text-2xl font-bold text-[#191F28] tabular-nums mt-1">0일</p>
              </div>
              <div class="rounded-2xl bg-[#F9FAFB] p-4">
                <p class="text-xs font-medium text-[#8B95A1]">선택 월 누적 수익금</p>
                <p id="my-month-revenue" class="text-2xl font-bold text-[#3182F6] tabular-nums mt-1">0원</p>
              </div>
            </div>
          </div>
        </div>

        <div class="toss-card overflow-hidden">
          <div class="px-7 py-5 flex items-center justify-between border-b border-[#F2F4F6]">
            <h3 class="text-[17px] font-bold text-[#191F28]">선택 월 출퇴근 · 정산 내역</h3>
            <button id="refresh-my-btn" class="text-xs font-semibold text-[#3182F6] hover:underline">새로고침</button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead class="text-[#8B95A1] text-xs font-medium border-b border-[#F2F4F6]">
                <tr>
                  <th class="px-6 py-3.5">근무일</th>
                  <th class="px-4 py-3.5">상태</th>
                  <th class="px-4 py-3.5">출근</th>
                  <th class="px-4 py-3.5">퇴근</th>
                  <th class="px-4 py-3.5">방송 링크</th>
                  <th class="px-4 py-3.5">수익인증</th>
                  <th class="px-4 py-3.5 text-right">수익금</th>
                  <th class="px-6 py-3.5">메모</th>
                </tr>
              </thead>
              <tbody id="my-logs-tbody" class="divide-y divide-[#F2F4F6]"></tbody>
            </table>
          </div>
        </div>

        <div class="toss-card overflow-hidden">
          <div class="px-7 py-5 flex items-center justify-between border-b border-[#F2F4F6]">
            <div>
              <h3 class="text-[17px] font-bold text-[#191F28]">전자결재 요청</h3>
              <p class="text-xs text-[#8B95A1] mt-0.5">고위직에게 지출, 정산, 품의 결재를 요청합니다.</p>
            </div>
            <button id="open-approval-modal-btn" class="px-4 py-2.5 rounded-xl bg-[#3182F6] hover:bg-[#1B64DA] text-white text-xs font-semibold transition">
              결재 올리기
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead class="text-[#8B95A1] text-xs font-medium border-b border-[#F2F4F6]">
                <tr>
                  <th class="px-6 py-3.5">요청일시</th>
                  <th class="px-4 py-3.5">구분</th>
                  <th class="px-4 py-3.5">제목 · 내용</th>
                  <th class="px-4 py-3.5 text-right">요청 금액</th>
                  <th class="px-4 py-3.5">상태</th>
                  <th class="px-4 py-3.5">결재자 · 의견</th>
                  <th class="px-6 py-3.5 text-center">취소</th>
                </tr>
              </thead>
              <tbody id="my-approvals-tbody" class="divide-y divide-[#F2F4F6]"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- [탭 2] 고위직 관리 -->
      <section id="tab-admin" class="hidden space-y-6">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="toss-card p-6">
            <p class="text-xs font-medium text-[#8B95A1]">조회 기간 출근 건수</p>
            <p id="kpi-total-logs" class="text-2xl font-bold text-[#191F28] tabular-nums mt-1.5">0건</p>
          </div>
          <div class="toss-card p-6">
            <p class="text-xs font-medium text-[#8B95A1]">현재 출근중</p>
            <p id="kpi-working-now" class="text-2xl font-bold text-[#059669] tabular-nums mt-1.5">0명</p>
          </div>
          <div class="toss-card p-6">
            <p class="text-xs font-medium text-[#8B95A1]">조회 기간 총 수익금</p>
            <p id="kpi-total-revenue" class="text-2xl font-bold text-[#3182F6] tabular-nums mt-1.5">0원</p>
          </div>
          <div class="toss-card p-6">
            <p class="text-xs font-medium text-[#8B95A1]">가입 승인 대기</p>
            <p id="kpi-pending-employees" class="text-2xl font-bold text-[#D97706] tabular-nums mt-1.5">0명</p>
          </div>
        </div>

        <!-- 고위직 전용 전자결재함 -->
        <div class="toss-card overflow-hidden">
          <div class="px-7 py-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#F2F4F6]">
            <div class="flex items-center gap-2.5">
              <h3 class="text-[17px] font-bold text-[#191F28]">고위직 전용 전자결재함</h3>
              <span id="admin-approval-pending-badge" class="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFF5E6] text-[#D97706]">대기 0건</span>
            </div>
            <select id="admin-approval-filter" class="toss-input px-3.5 py-2 text-xs font-medium">
              <option value="ALL">전체 보기</option>
              <option value="PENDING">결재 대기만</option>
              <option value="APPROVED">승인 완료</option>
              <option value="REJECTED">반려됨</option>
            </select>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead class="text-[#8B95A1] text-xs font-medium border-b border-[#F2F4F6]">
                <tr>
                  <th class="px-6 py-3.5">요청일시</th>
                  <th class="px-4 py-3.5">기안자</th>
                  <th class="px-4 py-3.5">구분</th>
                  <th class="px-4 py-3.5">제목 · 내용 · 링크</th>
                  <th class="px-4 py-3.5 text-right">요청 금액</th>
                  <th class="px-4 py-3.5">상태</th>
                  <th class="px-6 py-3.5 text-center">결재 처리</th>
                </tr>
              </thead>
              <tbody id="admin-approvals-tbody" class="divide-y divide-[#F2F4F6]"></tbody>
            </table>
          </div>
        </div>

        <!-- 연-월 선택 및 상세 필터 -->
        <div class="toss-card p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F2F4F6]">
            <div>
              <h3 class="text-[15px] font-bold text-[#191F28]">월별 정산 · 출퇴근 조회</h3>
              <p class="text-xs text-[#8B95A1] mt-0.5">연도와 월(예: 2026-11)을 고르면 해당 월 수익금 통계가 바로 표시됩니다.</p>
            </div>
            <div class="flex items-center gap-2">
              <label class="text-xs font-semibold text-[#4E5968]">조회 월 선택</label>
              <input id="admin-month-picker" type="month" class="toss-input px-3.5 py-2 text-sm font-semibold" />
            </div>
          </div>

          <form id="admin-filter-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div>
              <label class="block text-xs font-medium text-[#6B7684] mb-1.5">시작일</label>
              <input id="filter-start" type="date" class="w-full toss-input px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-medium text-[#6B7684] mb-1.5">종료일</label>
              <input id="filter-end" type="date" class="w-full toss-input px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-medium text-[#6B7684] mb-1.5">직원 검색</label>
              <input id="filter-search" type="text" placeholder="이름, 사번, 직급" class="w-full toss-input px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-medium text-[#6B7684] mb-1.5">근무 상태</label>
              <select id="filter-status" class="w-full toss-input px-3.5 py-2.5 text-sm">
                <option value="ALL">전체</option>
                <option value="CLOCKED_IN">출근중</option>
                <option value="CLOCKED_OUT">퇴근완료</option>
              </select>
            </div>
            <button type="submit" class="rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] text-white py-2.5 px-4 text-sm font-semibold transition">
              조회하기
            </button>
            <button id="export-csv-btn" type="button" class="rounded-2xl bg-[#F2F4F6] hover:bg-[#E5E8EB] text-[#333D4B] py-2.5 px-4 text-sm font-semibold transition">
              CSV 다운로드
            </button>
          </form>
        </div>

        <div class="toss-card overflow-hidden">
          <div class="px-7 py-5 border-b border-[#F2F4F6]">
            <h3 class="text-[17px] font-bold text-[#191F28]">직원별 수익금 · 근무 통계</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead class="text-[#8B95A1] text-xs font-medium border-b border-[#F2F4F6]">
                <tr>
                  <th class="px-6 py-3.5">순위</th>
                  <th class="px-4 py-3.5">직원 (사번)</th>
                  <th class="px-4 py-3.5">직급</th>
                  <th class="px-4 py-3.5 text-right">출근(완료)</th>
                  <th class="px-4 py-3.5 text-right">누적 근무시간</th>
                  <th class="px-6 py-3.5 text-right">누적 수익금</th>
                </tr>
              </thead>
              <tbody id="admin-stats-tbody" class="divide-y divide-[#F2F4F6]"></tbody>
            </table>
          </div>
        </div>

        <div class="toss-card overflow-hidden">
          <div class="px-7 py-5 border-b border-[#F2F4F6]">
            <h3 class="text-[17px] font-bold text-[#191F28]">전체 출퇴근 · 방송 링크 · 수익인증 내역</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead class="text-[#8B95A1] text-xs font-medium border-b border-[#F2F4F6]">
                <tr>
                  <th class="px-6 py-3.5">근무일</th>
                  <th class="px-4 py-3.5">직원</th>
                  <th class="px-4 py-3.5">상태</th>
                  <th class="px-4 py-3.5">출근 · 퇴근</th>
                  <th class="px-4 py-3.5">제출 링크</th>
                  <th class="px-4 py-3.5">수익인증</th>
                  <th class="px-4 py-3.5 text-right">수익금</th>
                  <th class="px-4 py-3.5">메모</th>
                  <th class="px-6 py-3.5 text-center">관리</th>
                </tr>
              </thead>
              <tbody id="admin-logs-tbody" class="divide-y divide-[#F2F4F6]"></tbody>
            </table>
          </div>
        </div>

        <div class="toss-card overflow-hidden">
          <div class="px-7 py-5 border-b border-[#F2F4F6] flex items-center justify-between">
            <h3 class="text-[17px] font-bold text-[#191F28]">직원 목록 · 승진 · 퇴직 관리</h3>
            <button id="open-add-emp-btn" class="px-4 py-2 rounded-xl bg-[#3182F6] hover:bg-[#1B64DA] text-white text-xs font-semibold transition">
              직원 수동 등록
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead class="text-[#8B95A1] text-xs font-medium border-b border-[#F2F4F6]">
                <tr>
                  <th class="px-6 py-3.5">사번</th>
                  <th class="px-4 py-3.5">이름 · 직급</th>
                  <th class="px-4 py-3.5">디스코드</th>
                  <th class="px-4 py-3.5">권한</th>
                  <th class="px-4 py-3.5">상태</th>
                  <th class="px-4 py-3.5">인증 토큰</th>
                  <th class="px-6 py-3.5 text-center">관리</th>
                </tr>
              </thead>
              <tbody id="admin-employees-tbody" class="divide-y divide-[#F2F4F6]"></tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  </div>

  <!-- 퇴근 입력 모달 (수익인증 사진 첨부 포함) -->
  <div id="clockout-modal" class="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
    <div class="w-full max-w-lg bg-white rounded-3xl p-7 space-y-5 shadow-2xl my-8">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-bold text-[#191F28]">퇴근하고 정산하기</h3>
        <button id="close-clockout-modal" class="text-[#8B95A1] hover:text-[#191F28] text-2xl leading-none">&times;</button>
      </div>
      <form id="clockout-form" class="space-y-4">
        <div class="rounded-2xl bg-[#F9FAFB] px-4 py-3 text-xs text-[#6B7684]">
          퇴근 시각: <span id="clockout-now-preview" class="text-[#191F28] font-semibold"></span> (저장 시 자동 기록)
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">캠/방송 링크 (URL) *</label>
          <input id="clockout-url" type="url" placeholder="https://example.com/live/channel" class="w-full toss-input px-4 py-3 text-sm" required />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">오늘 수익금 (원) *</label>
          <input id="clockout-revenue" type="number" min="0" step="1" placeholder="예: 350000" class="w-full toss-input px-4 py-3 text-sm" required />
          <div class="flex items-center justify-between mt-2">
            <span id="clockout-revenue-preview" class="text-xs font-bold text-[#3182F6]">0원</span>
            <div class="flex gap-1.5">
              <button type="button" data-add-rev="10000" class="quick-rev-btn px-2.5 py-1 rounded-lg bg-[#F2F4F6] hover:bg-[#E5E8EB] text-xs font-medium text-[#333D4B]">+1만</button>
              <button type="button" data-add-rev="50000" class="quick-rev-btn px-2.5 py-1 rounded-lg bg-[#F2F4F6] hover:bg-[#E5E8EB] text-xs font-medium text-[#333D4B]">+5만</button>
              <button type="button" data-add-rev="100000" class="quick-rev-btn px-2.5 py-1 rounded-lg bg-[#F2F4F6] hover:bg-[#E5E8EB] text-xs font-medium text-[#333D4B]">+10만</button>
            </div>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">수익 인증 사진 첨부 (선택 · 자동 압축 저장)</label>
          <input id="clockout-proof-file" type="file" accept="image/png,image/jpeg,image/webp" class="w-full text-xs text-[#4E5968] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#E8F3FF] file:text-[#1B64DA] hover:file:bg-[#D0E6FF]" />
          <div id="clockout-proof-preview-wrap" class="hidden mt-3 relative rounded-2xl overflow-hidden border border-[#E5E8EB] bg-[#F9FAFB] p-2">
            <img id="clockout-proof-preview" src="" alt="수익인증 미리보기" class="max-h-44 mx-auto rounded-xl object-contain" />
            <button type="button" id="clockout-proof-clear" class="mt-2 w-full py-1.5 rounded-xl bg-[#F2F4F6] hover:bg-[#E5E8EB] text-xs font-semibold text-[#4E5968]">첨부 사진 지우기</button>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">퇴근 메모 (선택)</label>
          <textarea id="clockout-memo" rows="2" maxlength="500" placeholder="특이사항이 있다면 남겨 주세요." class="w-full toss-input px-4 py-3 text-sm"></textarea>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-clockout-btn" class="px-5 py-3 rounded-2xl bg-[#F2F4F6] hover:bg-[#E5E8EB] text-sm font-semibold text-[#4E5968]">취소</button>
          <button type="submit" class="px-6 py-3 rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] text-sm font-semibold text-white">퇴근 완료하기</button>
        </div>
      </form>
    </div>
  </div>

  <!-- 수익인증 사진 크게 보기 모달 -->
  <div id="proof-view-modal" class="fixed inset-0 z-50 hidden bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4">
    <div class="w-full max-w-2xl bg-white rounded-3xl p-6 space-y-4 shadow-2xl">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-bold text-[#191F28]">수익 인증 사진</h3>
        <button id="close-proof-modal" class="text-[#8B95A1] hover:text-[#191F28] text-2xl leading-none">&times;</button>
      </div>
      <div class="rounded-2xl bg-[#F9FAFB] p-3 flex items-center justify-center">
        <img id="proof-view-img" src="" alt="수익인증 사진" class="max-h-[70vh] rounded-xl object-contain" />
      </div>
    </div>
  </div>

  <!-- 고위직 전용: 승진 발령 모달 -->
  <div id="promote-emp-modal" class="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-3xl p-7 space-y-4 shadow-2xl">
      <h3 class="text-lg font-bold text-[#191F28]">직원 승진 발령</h3>
      <p id="promote-emp-target-label" class="text-sm font-medium text-[#4E5968] bg-[#F9FAFB] px-4 py-3 rounded-2xl"></p>
      <form id="promote-emp-form" class="space-y-3.5">
        <input type="hidden" id="promote-emp-id" />
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">새 직급 선택 *</label>
          <select id="promote-emp-position" class="w-full toss-input px-4 py-3 text-sm">${rankOptionsHtml}</select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">시스템 권한</label>
          <select id="promote-emp-role" class="w-full toss-input px-4 py-3 text-sm">
            <option value="">직급에 맞춰 자동 반영</option>
            <option value="STAFF">일반 직원 (STAFF)</option>
            <option value="MANAGER">매니저 (MANAGER)</option>
            <option value="EXECUTIVE">고위직/임원 (EXECUTIVE)</option>
            <option value="ADMIN">최고관리자/대표 (ADMIN)</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="close-promote-modal" class="px-5 py-2.5 rounded-2xl bg-[#F2F4F6] text-sm font-semibold text-[#4E5968]">취소</button>
          <button type="submit" class="px-5 py-2.5 rounded-2xl bg-[#3182F6] text-sm font-semibold text-white">승진 확정</button>
        </div>
      </form>
    </div>
  </div>

  <!-- 결재 올리기 모달 -->
  <div id="approval-create-modal" class="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4">
    <div class="w-full max-w-lg bg-white rounded-3xl p-7 space-y-4 shadow-2xl">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-bold text-[#191F28]">전자결재 요청</h3>
        <button id="close-approval-create-modal" class="text-[#8B95A1] hover:text-[#191F28] text-2xl leading-none">&times;</button>
      </div>
      <form id="approval-create-form" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">결재 구분 *</label>
          <select id="ap-category" class="w-full toss-input px-4 py-3 text-sm">
            <option value="지출/정산 결재">지출/정산 결재</option>
            <option value="업무 보고/품의">업무 보고/품의</option>
            <option value="휴가/조퇴 신청">휴가/조퇴 신청</option>
            <option value="기타 품의">기타 품의</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">제목 *</label>
          <input id="ap-title" type="text" required maxlength="100" placeholder="예: 11월 정산 결재 바랍니다" class="w-full toss-input px-4 py-3 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">요청 금액 (원, 없을 시 0)</label>
          <input id="ap-amount" type="number" min="0" value="0" class="w-full toss-input px-4 py-3 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">참고 링크 (선택)</label>
          <input id="ap-url" type="url" placeholder="https://..." class="w-full toss-input px-4 py-3 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">상세 내용 *</label>
          <textarea id="ap-content" rows="4" required maxlength="2000" placeholder="내용을 입력하고 결재 요청을 올려 주세요." class="w-full toss-input px-4 py-3 text-sm"></textarea>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-approval-create-btn" class="px-5 py-3 rounded-2xl bg-[#F2F4F6] text-sm font-semibold text-[#4E5968]">취소</button>
          <button type="submit" class="px-6 py-3 rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] text-sm font-semibold text-white">결재 요청하기</button>
        </div>
      </form>
    </div>
  </div>

  <!-- 고위직 결재 처리 모달 -->
  <div id="approval-decide-modal" class="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-3xl p-7 space-y-4 shadow-2xl">
      <h3 class="text-lg font-bold text-[#191F28]">고위직 결재 처리</h3>
      <div id="decide-summary" class="rounded-2xl bg-[#F9FAFB] p-4 text-xs text-[#4E5968] space-y-1.5 leading-relaxed"></div>
      <input type="hidden" id="decide-approval-id" />
      <div>
        <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">결재 의견 (선택)</label>
        <textarea id="decide-comment" rows="3" maxlength="500" placeholder="승인 또는 반려 사유를 입력해 주세요." class="w-full toss-input px-4 py-3 text-sm"></textarea>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" id="close-decide-modal" class="px-4 py-2.5 rounded-2xl bg-[#F2F4F6] text-sm font-semibold text-[#4E5968]">취소</button>
        <button type="button" id="reject-approval-btn" class="px-4 py-2.5 rounded-2xl bg-[#FEECEE] hover:bg-[#FDD8DC] text-sm font-semibold text-[#E11D48]">반려</button>
        <button type="button" id="approve-approval-btn" class="px-5 py-2.5 rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] text-sm font-semibold text-white">결재 승인</button>
      </div>
    </div>
  </div>

  <!-- 출퇴근 기록 수정 모달 -->
  <div id="edit-log-modal" class="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-3xl p-7 space-y-4 shadow-2xl">
      <h3 class="text-lg font-bold text-[#191F28]">출퇴근 · 수익금 수정</h3>
      <form id="edit-log-form" class="space-y-3.5">
        <input type="hidden" id="edit-log-id" />
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">상태</label>
          <select id="edit-log-status" class="w-full toss-input px-4 py-3 text-sm">
            <option value="CLOCKED_IN">출근중</option>
            <option value="CLOCKED_OUT">퇴근완료</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">캠/방송 링크</label>
          <input id="edit-log-url" type="url" class="w-full toss-input px-4 py-3 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">수익금 (원)</label>
          <input id="edit-log-revenue" type="number" min="0" class="w-full toss-input px-4 py-3 text-sm" required />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">메모</label>
          <textarea id="edit-log-memo" rows="2" class="w-full toss-input px-4 py-3 text-sm"></textarea>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="close-edit-log-modal" class="px-5 py-2.5 rounded-2xl bg-[#F2F4F6] text-sm font-semibold text-[#4E5968]">취소</button>
          <button type="submit" class="px-5 py-2.5 rounded-2xl bg-[#3182F6] text-sm font-semibold text-white">저장</button>
        </div>
      </form>
    </div>
  </div>

  <!-- 직원 수정 모달 -->
  <div id="edit-emp-modal" class="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-3xl p-7 space-y-4 shadow-2xl">
      <h3 class="text-lg font-bold text-[#191F28]">직원 정보 · 권한 수정</h3>
      <form id="edit-emp-form" class="space-y-3.5">
        <input type="hidden" id="edit-emp-id" />
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">이름</label>
          <input id="edit-emp-name" type="text" required class="w-full toss-input px-4 py-3 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">직급</label>
          <select id="edit-emp-position" class="w-full toss-input px-4 py-3 text-sm">${rankOptionsHtml}</select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">권한</label>
          <select id="edit-emp-role" class="w-full toss-input px-4 py-3 text-sm">
            <option value="STAFF">일반 직원 (STAFF)</option>
            <option value="MANAGER">매니저 (MANAGER)</option>
            <option value="EXECUTIVE">고위직/임원 (EXECUTIVE)</option>
            <option value="ADMIN">최고관리자/대표 (ADMIN)</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">상태</label>
          <select id="edit-emp-status" class="w-full toss-input px-4 py-3 text-sm">
            <option value="ACTIVE">재직 (ACTIVE)</option>
            <option value="PENDING">승인 대기 (PENDING)</option>
            <option value="INACTIVE">퇴직/비활성 (INACTIVE)</option>
          </select>
        </div>
        <label class="flex items-center gap-2 text-xs text-[#4E5968] pt-1">
          <input id="edit-emp-reissue" type="checkbox" class="rounded" />
          인증 토큰 새로 재발급하기
        </label>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="close-edit-emp-modal" class="px-5 py-2.5 rounded-2xl bg-[#F2F4F6] text-sm font-semibold text-[#4E5968]">취소</button>
          <button type="submit" class="px-5 py-2.5 rounded-2xl bg-[#3182F6] text-sm font-semibold text-white">저장</button>
        </div>
      </form>
    </div>
  </div>

  <!-- 직원 수동 등록 모달 -->
  <div id="add-emp-modal" class="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-3xl p-7 space-y-4 shadow-2xl">
      <h3 class="text-lg font-bold text-[#191F28]">직원 수동 등록</h3>
      <form id="add-emp-form" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">디스코드 유저 ID 또는 식별자 *</label>
          <input id="add-emp-discord-id" type="text" required placeholder="예: 1180025172447727708 또는 personal-id" class="w-full toss-input px-4 py-3 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">이름 *</label>
          <input id="add-emp-name" type="text" required class="w-full toss-input px-4 py-3 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">직급 *</label>
          <select id="add-emp-position" class="w-full toss-input px-4 py-3 text-sm">${rankOptionsHtml}</select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#4E5968] mb-1.5">권한</label>
          <select id="add-emp-role" class="w-full toss-input px-4 py-3 text-sm">
            <option value="STAFF">일반 직원 (STAFF)</option>
            <option value="MANAGER">매니저 (MANAGER)</option>
            <option value="EXECUTIVE">고위직/임원 (EXECUTIVE)</option>
            <option value="ADMIN">최고관리자/대표 (ADMIN)</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="close-add-emp-modal" class="px-5 py-2.5 rounded-2xl bg-[#F2F4F6] text-sm font-semibold text-[#4E5968]">취소</button>
          <button type="submit" class="px-5 py-2.5 rounded-2xl bg-[#3182F6] text-sm font-semibold text-white">등록</button>
        </div>
      </form>
    </div>
  </div>

  <script src="/app.js"></script>
</body>
</html>`);

writeFile('public/app.js', `const state = {
  user: null,
  currentLog: null,
  adminLogs: [],
  adminEmployees: [],
  adminApprovals: [],
  shiftTimerId: null,
  proofImageDataUrl: null,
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
  return { startDate: \`\${y}-\${mm}-01\`, endDate: \`\${y}-\${mm}-\${String(lastDay).padStart(2, '0')}\` };
}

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
  return \`\${Number(num || 0).toLocaleString('ko-KR')}원\`;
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
  return \`\${h}시간 \${m}분\`;
}

function showToast(message, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.className =
    'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-xl ' +
    (type === 'error' ? 'bg-[#E11D48] text-white' : 'bg-[#191F28] text-white');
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
  if (!res.ok) throw new Error(data.error || \`요청 실패 (\${res.status})\`);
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
    const data = await apiFetch(\`/api/attendance/\${logId}/proof\`);
    document.getElementById('proof-view-img').src = data.proofImage;
    document.getElementById('proof-view-modal').classList.remove('hidden');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function showAuthErrorIfPresent() {
  const params = new URLSearchParams(window.location.search);
  const err = params.get('authError');
  if (!err) return;
  const messages = {
    NOT_REGISTERED: '등록된 직원이 아닙니다. 디스코드에서 /직원등록 명령어로 먼저 등록해 주세요.',
    PENDING_APPROVAL: '관리자 승인 대기 중입니다. 승인 완료 후 다시 로그인해 주세요.',
    INACTIVE: '퇴직/비활성화된 계정입니다. 관리자에게 문의해 주세요.',
    OAUTH_FAILED: '디스코드 인증에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    INVALID_STATE: '보안 검증에 실패했습니다. 다시 시도해 주세요.',
  };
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
    el.textContent = \`\${h}시간 \${m}분 \${s}초\`;
  };
  update();
  state.shiftTimerId = setInterval(update, 1000);
}

function updateUserHeader(user) {
  state.user = user;
  document.getElementById('nav-name').textContent = user.name;
  document.getElementById('nav-role-badge').textContent = ROLE_LABELS[user.role] || user.role;
  document.getElementById('nav-meta').textContent = \`\${user.position} · \${user.employeeCode}\`;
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
  state.currentLog = data.currentLog;
  loadMyApprovals().catch((err) => showToast(err.message, 'error'));

  document.getElementById('my-month-days').textContent = \`\${data.monthlySummary.daysCount}일\`;
  document.getElementById('my-month-revenue').textContent = formatWon(data.monthlySummary.totalRevenue);

  const badge = document.getElementById('today-status-badge');
  const actionArea = document.getElementById('attendance-action-area');
  if (state.shiftTimerId) { clearInterval(state.shiftTimerId); state.shiftTimerId = null; }

  if (!data.currentLog) {
    badge.className = 'px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F2F4F6] text-[#4E5968]';
    badge.textContent = \`미출근 · \${data.todayDate}\`;
    actionArea.innerHTML = \`
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="text-[15px] font-bold text-[#191F28]">오늘 근무를 시작해 볼까요?</p>
          <p class="text-xs text-[#6B7684] mt-1">버튼을 누르면 현재 시각으로 출근이 기록됩니다.</p>
        </div>
        <button id="clock-in-btn" class="px-6 py-3.5 rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] text-white text-sm font-semibold shadow-sm transition shrink-0">
          출근하기
        </button>
      </div>
    \`;
    document.getElementById('clock-in-btn').addEventListener('click', handleClockIn);
  } else if (data.currentLog.status === 'CLOCKED_IN') {
    badge.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]';
    badge.innerHTML = \`<span class="w-2 h-2 rounded-full bg-[#059669] animate-pulse"></span>출근중 · \${escapeHtml(data.currentLog.workDate)}\`;
    actionArea.innerHTML = \`
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <p class="text-sm text-[#4E5968]">출근 시각 <strong class="text-[#191F28] ml-1">\${escapeHtml(formatKstTime(data.currentLog.clockInAt))}</strong></p>
          <p class="text-sm text-[#4E5968]">근무 시간 <strong id="shift-elapsed-timer" class="text-[#3182F6] tabular-nums ml-1">00시간 00분 00초</strong></p>
        </div>
        <button id="open-clockout-btn" class="px-6 py-3.5 rounded-2xl bg-[#191F28] hover:bg-[#333D4B] text-white text-sm font-semibold transition shrink-0">
          퇴근하고 정산하기
        </button>
      </div>
    \`;
    startShiftElapsedTimer(data.currentLog.clockInAt);
    document.getElementById('open-clockout-btn').addEventListener('click', openClockOutModal);
  } else {
    const link = safeHref(data.currentLog.streamUrl);
    badge.className = 'px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]';
    badge.textContent = \`퇴근 완료 · \${data.currentLog.workDate}\`;
    actionArea.innerHTML = \`
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#4E5968]">
        <div>출근 <strong class="text-[#191F28] ml-1">\${escapeHtml(formatKstTime(data.currentLog.clockInAt))}</strong></div>
        <div>퇴근 <strong class="text-[#191F28] ml-1">\${escapeHtml(formatKstTime(data.currentLog.clockOutAt))}</strong></div>
        <div>정산 수익금 <strong class="text-[#3182F6] ml-1">\${escapeHtml(formatWon(data.currentLog.revenue))}</strong></div>
        <div>제출 링크 \${link ? \`<a href="\${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-[#3182F6] font-semibold underline ml-1">열기 ↗</a>\` : '-'}</div>
      </div>
    \`;
  }

  const tbody = document.getElementById('my-logs-tbody');
  if (data.recentLogs.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="px-6 py-10 text-center text-[#8B95A1]">선택한 월에 출퇴근 기록이 없습니다.</td></tr>';
    return;
  }

  tbody.innerHTML = data.recentLogs.map((log) => {
    const link = safeHref(log.streamUrl);
    return \`
      <tr class="hover:bg-[#F9FAFB] transition-colors">
        <td class="px-6 py-4 font-semibold text-[#191F28]">\${escapeHtml(log.workDate)}</td>
        <td class="px-4 py-4">\${
          log.status === 'CLOCKED_IN'
            ? '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]">출근중</span>'
            : '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]">퇴근완료</span>'
        }</td>
        <td class="px-4 py-4 text-xs text-[#4E5968] tabular-nums">\${escapeHtml(formatKstTime(log.clockInAt))}</td>
        <td class="px-4 py-4 text-xs text-[#4E5968] tabular-nums">\${escapeHtml(formatKstTime(log.clockOutAt))}</td>
        <td class="px-4 py-4 text-xs">\${link ? \`<a href="\${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-[#3182F6] font-medium hover:underline">링크 이동 ↗</a>\` : '<span class="text-[#B0B8C1]">-</span>'}</td>
        <td class="px-4 py-4 text-xs">\${log.hasProofImage ? \`<button data-view-proof="\${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8F3FF] text-[#1B64DA] font-semibold">사진 보기</button>\` : '<span class="text-[#B0B8C1]">-</span>'}</td>
        <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">\${escapeHtml(formatWon(log.revenue))}</td>
        <td class="px-6 py-4 text-xs text-[#6B7684] max-w-xs truncate">\${escapeHtml(log.memo || '-')}</td>
      </tr>
    \`;
  }).join('');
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
  state.proofImageDataUrl = null;
  document.getElementById('clockout-now-preview').textContent = formatKstTime(new Date().toISOString());
  document.getElementById('clockout-url').value = '';
  document.getElementById('clockout-revenue').value = '';
  document.getElementById('clockout-revenue-preview').textContent = '0원';
  document.getElementById('clockout-proof-file').value = '';
  document.getElementById('clockout-proof-preview-wrap').classList.add('hidden');
  document.getElementById('clockout-memo').value = '';
  document.getElementById('clockout-modal').classList.remove('hidden');
}

function getAdminQueryString() {
  const params = new URLSearchParams();
  const month = document.getElementById('admin-month-picker').value;
  const startDate = document.getElementById('filter-start').value;
  const endDate = document.getElementById('filter-end').value;
  const search = document.getElementById('filter-search').value.trim();
  const status = document.getElementById('filter-status').value;
  if (month) params.set('month', month);
  if (startDate) params.set('startDate', startDate);
  if (endDate) params.set('endDate', endDate);
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  return params.toString();
}

async function loadAdminDashboard() {
  const monthPicker = document.getElementById('admin-month-picker');
  if (!monthPicker.value) {
    monthPicker.value = getCurrentKstMonth();
    const bounds = getMonthBounds(monthPicker.value);
    document.getElementById('filter-start').value = bounds.startDate;
    document.getElementById('filter-end').value = bounds.endDate;
  }

  const qs = getAdminQueryString();
  const [dashData, empData] = await Promise.all([
    apiFetch(\`/api/admin/dashboard?\${qs}\`),
    apiFetch('/api/admin/employees'),
  ]);

  document.getElementById('kpi-total-logs').textContent = \`\${dashData.summary.totalLogs}건\`;
  document.getElementById('kpi-working-now').textContent = \`\${dashData.summary.currentlyWorkingCount}명\`;
  document.getElementById('kpi-total-revenue').textContent = formatWon(dashData.summary.totalRevenue);
  document.getElementById('kpi-pending-employees').textContent = \`\${dashData.summary.pendingEmployeesCount}명\`;

  const statsBody = document.getElementById('admin-stats-tbody');
  statsBody.innerHTML = dashData.employeeStats.length === 0
    ? '<tr><td colspan="6" class="px-6 py-8 text-center text-[#8B95A1]">조회된 통계가 없습니다.</td></tr>'
    : dashData.employeeStats.map((row, idx) => \`
      <tr class="hover:bg-[#F9FAFB] transition-colors">
        <td class="px-6 py-4 font-bold text-[#3182F6]">\${idx + 1}</td>
        <td class="px-4 py-4 font-semibold text-[#191F28]">\${escapeHtml(row.name)} <span class="text-xs font-normal text-[#8B95A1]">(\${escapeHtml(row.employeeCode)})</span></td>
        <td class="px-4 py-4 text-[#4E5968]">\${escapeHtml(row.position)}</td>
        <td class="px-4 py-4 text-right text-[#4E5968] tabular-nums">\${row.attendanceCount}회 (\${row.completedCount}완료)</td>
        <td class="px-4 py-4 text-right text-[#4E5968] tabular-nums">\${escapeHtml(formatDuration(row.totalWorkMinutes))}</td>
        <td class="px-6 py-4 text-right font-bold text-[#191F28] tabular-nums">\${escapeHtml(formatWon(row.totalRevenue))}</td>
      </tr>
    \`).join('');

  state.adminLogs = dashData.logs;
  const logsBody = document.getElementById('admin-logs-tbody');
  logsBody.innerHTML = dashData.logs.length === 0
    ? '<tr><td colspan="9" class="px-6 py-8 text-center text-[#8B95A1]">조회된 내역이 없습니다.</td></tr>'
    : dashData.logs.map((log) => {
      const link = safeHref(log.streamUrl);
      const empName = log.employee ? \`\${log.employee.name} (\${log.employee.position})\` : '-';
      return \`
        <tr class="hover:bg-[#F9FAFB] transition-colors">
          <td class="px-6 py-4 font-semibold text-[#191F28]">\${escapeHtml(log.workDate)}</td>
          <td class="px-4 py-4 text-[#333D4B]">\${escapeHtml(empName)}</td>
          <td class="px-4 py-4">\${
            log.status === 'CLOCKED_IN'
              ? '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8FAF0] text-[#059669]">출근중</span>'
              : '<span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]">퇴근완료</span>'
          }</td>
          <td class="px-4 py-4 text-xs text-[#6B7684] tabular-nums space-y-0.5">
            <div>출 \${escapeHtml(formatKstTime(log.clockInAt))}</div>
            <div>퇴 \${escapeHtml(formatKstTime(log.clockOutAt))}</div>
          </td>
          <td class="px-4 py-4 text-xs">\${link ? \`<a href="\${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-[#3182F6] font-medium hover:underline">링크 열기 ↗</a>\` : '<span class="text-[#B0B8C1]">-</span>'}</td>
          <td class="px-4 py-4 text-xs">\${log.hasProofImage ? \`<button data-view-proof="\${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8F3FF] text-[#1B64DA] font-semibold">사진 보기</button>\` : '<span class="text-[#B0B8C1]">-</span>'}</td>
          <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">\${escapeHtml(formatWon(log.revenue))}</td>
          <td class="px-4 py-4 text-xs text-[#6B7684] max-w-[140px] truncate" title="\${escapeHtml(log.memo || '')}">\${escapeHtml(log.memo || '-')}</td>
          <td class="px-6 py-4 text-center space-x-1 whitespace-nowrap">
            <button data-edit-log="\${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#F2F4F6] hover:bg-[#E5E8EB] text-xs font-medium text-[#333D4B]">수정</button>
            <button data-del-log="\${escapeHtml(log.id)}" class="px-2.5 py-1 rounded-lg bg-[#FEECEE] hover:bg-[#FDD8DC] text-xs font-medium text-[#E11D48]">삭제</button>
          </td>
        </tr>
      \`;
    }).join('');

  state.adminEmployees = empData.employees;
  loadAdminApprovals().catch((err) => showToast(err.message, 'error'));

  const canPromote = ['ADMIN', 'EXECUTIVE'].includes(state.user?.role);
  const empBody = document.getElementById('admin-employees-tbody');
  empBody.innerHTML = empData.employees.map((emp) => \`
    <tr class="hover:bg-[#F9FAFB] transition-colors">
      <td class="px-6 py-4 font-mono text-xs text-[#6B7684]">\${escapeHtml(emp.employeeCode)}</td>
      <td class="px-4 py-4 font-semibold text-[#191F28]">\${escapeHtml(emp.name)} <span class="text-xs font-normal text-[#8B95A1]">(\${escapeHtml(emp.position)})</span></td>
      <td class="px-4 py-4 text-xs text-[#4E5968]">@\${escapeHtml(emp.discordUsername)}<br><span class="text-[#8B95A1]">\${escapeHtml(emp.discordId)}</span></td>
      <td class="px-4 py-4 text-xs font-semibold text-[#333D4B]">\${escapeHtml(ROLE_LABELS[emp.role] || emp.role)}</td>
      <td class="px-4 py-4">\${STATUS_BADGES[emp.status] || escapeHtml(emp.status)}</td>
      <td class="px-4 py-4 font-mono text-[11px] text-[#8B95A1]">
        <span>\${escapeHtml(emp.authToken.slice(0, 8))}...</span>
        <button data-copy-token="\${escapeHtml(emp.authToken)}" class="ml-1.5 px-2 py-0.5 rounded-md bg-[#E8F3FF] hover:bg-[#D0E6FF] text-[11px] font-sans font-semibold text-[#1B64DA]">복사</button>
      </td>
      <td class="px-6 py-4 text-center space-x-1 whitespace-nowrap">
        \${emp.status === 'PENDING' ? \`<button data-quick-approve="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8FAF0] text-xs font-semibold text-[#059669]">승인</button>\` : ''}
        \${canPromote ? \`<button data-promote-emp="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8F3FF] hover:bg-[#D0E6FF] text-xs font-semibold text-[#1B64DA]">승진</button>\` : ''}
        \${emp.status === 'INACTIVE'
          ? \`<button data-quick-approve="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#E8FAF0] text-xs font-semibold text-[#059669]">복직</button>\`
          : \`<button data-retire-emp="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#FFF5E6] text-xs font-semibold text-[#D97706]">퇴직처리</button>\`}
        <button data-edit-emp="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#F2F4F6] text-xs font-medium text-[#333D4B]">관리</button>
        <button data-del-emp="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded-lg bg-[#FEECEE] text-xs font-medium text-[#E11D48]">삭제</button>
      </td>
    </tr>
  \`).join('');
}

async function loadMyApprovals() {
  const data = await apiFetch('/api/approvals/my');
  const tbody = document.getElementById('my-approvals-tbody');
  if (!tbody) return;
  if (data.approvals.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-8 text-center text-[#8B95A1]">올린 결재 요청이 없습니다.</td></tr>';
    return;
  }
  tbody.innerHTML = data.approvals.map((ap) => {
    const link = safeHref(ap.referenceUrl);
    const approverText = ap.approver ? \`\${escapeHtml(ap.approver.name)} (\${escapeHtml(ap.reviewComment || '의견 없음')})\` : '-';
    return \`
      <tr class="hover:bg-[#F9FAFB] transition-colors">
        <td class="px-6 py-4 text-xs text-[#6B7684] tabular-nums">\${escapeHtml(formatKstTime(ap.createdAt))}</td>
        <td class="px-4 py-4 text-xs font-medium text-[#4E5968]">\${escapeHtml(ap.category)}</td>
        <td class="px-4 py-4">
          <div class="font-semibold text-[#191F28]">\${escapeHtml(ap.title)}</div>
          <div class="text-xs text-[#6B7684] mt-0.5 whitespace-pre-wrap">\${escapeHtml(ap.content)}</div>
          \${link ? \`<a href="\${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-xs text-[#3182F6] font-medium hover:underline mt-1 inline-block">참고 링크 ↗</a>\` : ''}
        </td>
        <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">\${ap.amount > 0 ? escapeHtml(formatWon(ap.amount)) : '-'}</td>
        <td class="px-4 py-4">\${APPROVAL_BADGES[ap.status] || escapeHtml(ap.status)}</td>
        <td class="px-4 py-4 text-xs text-[#6B7684]">\${approverText}</td>
        <td class="px-6 py-4 text-center">\${ap.status === 'PENDING' ? \`<button data-cancel-ap="\${escapeHtml(ap.id)}" class="px-2.5 py-1 rounded-lg bg-[#F2F4F6] text-xs font-medium text-[#4E5968]">취소</button>\` : '-'}</td>
      </tr>
    \`;
  }).join('');
}

async function loadAdminApprovals() {
  const status = document.getElementById('admin-approval-filter')?.value || 'ALL';
  const data = await apiFetch('/api/approvals/admin?status=' + encodeURIComponent(status));
  state.adminApprovals = data.approvals;
  const badge = document.getElementById('admin-approval-pending-badge');
  if (badge) badge.textContent = \`대기 \${data.pendingCount}건\`;

  const tbody = document.getElementById('admin-approvals-tbody');
  if (!tbody) return;
  if (data.approvals.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-8 text-center text-[#8B95A1]">접수된 결재 문서가 없습니다.</td></tr>';
    return;
  }
  tbody.innerHTML = data.approvals.map((ap) => {
    const link = safeHref(ap.referenceUrl);
    const reqName = ap.requester ? \`\${ap.requester.name} (\${ap.requester.position})\` : '-';
    return \`
      <tr class="hover:bg-[#F9FAFB] transition-colors">
        <td class="px-6 py-4 text-xs text-[#6B7684] tabular-nums">\${escapeHtml(formatKstTime(ap.createdAt))}</td>
        <td class="px-4 py-4 font-semibold text-[#191F28]">\${escapeHtml(reqName)}</td>
        <td class="px-4 py-4 text-xs font-medium text-[#4E5968]">\${escapeHtml(ap.category)}</td>
        <td class="px-4 py-4">
          <div class="font-semibold text-[#191F28]">\${escapeHtml(ap.title)}</div>
          <div class="text-xs text-[#6B7684] mt-0.5 whitespace-pre-wrap">\${escapeHtml(ap.content)}</div>
          \${link ? \`<a href="\${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-xs text-[#3182F6] font-medium hover:underline mt-1 inline-block">참고 링크 ↗</a>\` : ''}
          \${ap.reviewComment ? \`<div class="text-xs text-[#1B64DA] bg-[#E8F3FF] px-2.5 py-1 rounded-lg mt-1.5 inline-block">결재 의견: \${escapeHtml(ap.reviewComment)}</div>\` : ''}
        </td>
        <td class="px-4 py-4 text-right font-bold text-[#191F28] tabular-nums">\${ap.amount > 0 ? escapeHtml(formatWon(ap.amount)) : '-'}</td>
        <td class="px-4 py-4">\${APPROVAL_BADGES[ap.status] || escapeHtml(ap.status)}</td>
        <td class="px-6 py-4 text-center space-x-1 whitespace-nowrap">
          <button data-decide-ap="\${escapeHtml(ap.id)}" class="px-3 py-1.5 rounded-lg bg-[#3182F6] hover:bg-[#1B64DA] text-xs font-semibold text-white">결재하기</button>
          <button data-del-ap="\${escapeHtml(ap.id)}" class="px-2.5 py-1.5 rounded-lg bg-[#FEECEE] text-xs font-medium text-[#E11D48]">삭제</button>
        </td>
      </tr>
    \`;
  }).join('');
}

async function switchTab(tabName) {
  await syncCurrentUser();
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.className =
      'tab-btn px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition ' +
      (active ? 'bg-white text-[#191F28] shadow-sm' : 'text-[#6B7684] hover:text-[#191F28]') +
      (btn.id === 'admin-tab-btn' && !['ADMIN', 'EXECUTIVE', 'MANAGER'].includes(state.user?.role) ? ' hidden' : '');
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
  sessionStorage.setItem('intranet_tab_active', '1');
  sessionStorage.removeItem('intranet_last_hide_at');
  document.getElementById('loading-view').classList.add('hidden');
  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-view').classList.remove('hidden');
  updateUserHeader(user);
  switchTab('workspace');
}

function renderLoginView() {
  state.user = null;
  sessionStorage.removeItem('intranet_tab_active');
  sessionStorage.removeItem('intranet_last_hide_at');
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
      showToast(\`\${data.employee.name}님, 반갑습니다.\`);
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
      revInput.value = String(Number(revInput.value || 0) + Number(btn.dataset.addRev));
      updateRevPreview();
    });
  });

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

  document.getElementById('clockout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/attendance/clock-out', {
        method: 'POST',
        body: JSON.stringify({
          streamUrl: document.getElementById('clockout-url').value.trim(),
          revenue: Number(document.getElementById('clockout-revenue').value),
          memo: document.getElementById('clockout-memo').value.trim(),
          proofImage: state.proofImageDataUrl,
        }),
      });
      closeClockOut();
      showToast('퇴근과 정산 내역이 저장되었어요.');
      await loadWorkspace();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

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

  document.getElementById('admin-filter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    loadAdminDashboard().catch((err) => showToast(err.message, 'error'));
  });

  document.getElementById('export-csv-btn').addEventListener('click', () => {
    window.location.href = \`/api/admin/export.csv?\${getAdminQueryString()}\`;
  });

  document.getElementById('admin-logs-tbody').addEventListener('click', async (e) => {
    const viewProofId = e.target.dataset.viewProof;
    const editId = e.target.dataset.editLog;
    const delId = e.target.dataset.delLog;

    if (viewProofId) { openProofViewer(viewProofId); return; }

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
        await apiFetch(\`/api/admin/attendance/\${delId}\`, { method: 'DELETE' });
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
      await apiFetch(\`/api/admin/attendance/\${id}\`, {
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
    const promoteId = e.target.dataset.promoteEmp;
    const editEmpId = e.target.dataset.editEmp;
    const retireId = e.target.dataset.retireEmp;
    const delEmpId = e.target.dataset.delEmp;
    const copyToken = e.target.dataset.copyToken;

    if (copyToken) {
      await navigator.clipboard.writeText(copyToken);
      showToast('인증 토큰을 복사했어요.');
    }

    if (promoteId) {
      const emp = state.adminEmployees.find((item) => item.id === promoteId);
      if (!emp) return;
      document.getElementById('promote-emp-id').value = emp.id;
      document.getElementById('promote-emp-target-label').textContent = \`\${emp.name} (현재 직급: \${emp.position})\`;
      document.getElementById('promote-emp-position').value = emp.position;
      document.getElementById('promote-emp-role').value = '';
      document.getElementById('promote-emp-modal').classList.remove('hidden');
    }

    if (approveId) {
      try {
        await apiFetch(\`/api/admin/employees/\${approveId}\`, {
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
      if (!confirm('정말 퇴직 처리할까요?')) return;
      try {
        await apiFetch(\`/api/admin/employees/\${retireId}\`, {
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
      if (!confirm('직원을 완전히 삭제할까요?')) return;
      try {
        await apiFetch(\`/api/admin/employees/\${delEmpId}\`, { method: 'DELETE' });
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

  document.getElementById('close-promote-modal').addEventListener('click', () => {
    document.getElementById('promote-emp-modal').classList.add('hidden');
  });

  document.getElementById('promote-emp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('promote-emp-id').value;
    const position = document.getElementById('promote-emp-position').value;
    const role = document.getElementById('promote-emp-role').value;
    try {
      await apiFetch(\`/api/admin/employees/\${id}/promote\`, {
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

  document.getElementById('close-edit-emp-modal').addEventListener('click', () => {
    document.getElementById('edit-emp-modal').classList.add('hidden');
  });

  document.getElementById('edit-emp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-emp-id').value;
    try {
      await apiFetch(\`/api/admin/employees/\${id}\`, {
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
      await syncCurrentUser();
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
          position: document.getElementById('add-emp-position').value,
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

// 사이트를 나갔다 들어오면 자동 로그아웃 (F5 새로고침은 유지)
window.addEventListener('pagehide', () => {
  if (sessionStorage.getItem('intranet_tab_active')) {
    sessionStorage.setItem('intranet_last_hide_at', String(Date.now()));
  }
});

async function init() {
  startLiveClock();
  bindEvents();
  bindApprovalEvents();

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

  try {
    const data = await apiFetch('/api/auth/me');
    renderAuthenticatedApp(data.employee);
  } catch {
    renderLoginView();
  }
}

init();`);

console.log('PART 3 COMPLETE!');