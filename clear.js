const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function clearTodayAttendance() {
  try {
    const result = await prisma.attendanceLog.deleteMany({
      where: { workDate: '2026-11-29' }
    });
    console.log('✅ 오늘(2026-11-29) 삭제된 출근 기록 수:', result.count);
  } catch (error) {
    console.error('❌ 에러 발생:', error);
  } finally {
    await prisma.$disconnect();
  }
}

clearTodayAttendance();