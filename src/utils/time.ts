export function getKstDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

<<<<<<< HEAD
export function getKstMonthString(date: Date = new Date()): string {
  return getKstDateString(date).slice(0, 7);
}

export function getMonthRange(ym: string): { startDate: string; endDate: string } {
  const match = ym.match(/^(\d{4})-(\d{2})$/);
  const target = match ? ym : getKstMonthString();
  const [year, month] = target.split('-').map(Number);
=======
export function getKstMonthRange(date: Date = new Date()): { startDate: string; endDate: string } {
  const kstDate = getKstDateString(date);
  const [year, month] = kstDate.split('-').map(Number);
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  const lastDay = new Date(year, month, 0).getDate();
  const mm = String(month).padStart(2, '0');
  return {
    startDate: `${year}-${mm}-01`,
    endDate: `${year}-${mm}-${String(lastDay).padStart(2, '0')}`,
  };
}

export function formatKstDateTime(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(d);
<<<<<<< HEAD
}
=======
}
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
