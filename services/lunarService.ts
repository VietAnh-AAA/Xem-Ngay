
import { CAN, CHI } from '../constants';
import { LunarDate, CanChiDate } from '../types';

/**
 * Thuật toán tính toán Lịch Âm Việt Nam.
 * Cải tiến logic xử lý tháng cuối năm để tránh lỗi nhảy tháng.
 */

function getJulianDay(d: number, m: number, y: number): number {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}

export const getCanYear = (year: number): string => {
  const idx = (year - 4) % 10;
  return CAN[idx < 0 ? idx + 10 : idx];
};

export const getChiYear = (year: number): string => {
  const idx = (year - 4) % 12;
  return CHI[idx < 0 ? idx + 12 : idx];
};

export const getCanChiYear = (year: number): string => `${getCanYear(year)} ${getChiYear(year)}`;

export const convertSolarToLunar = (date: Date): LunarDate => {
  const d = date.getDate();
  const m = date.getMonth() + 1;
  const y = date.getFullYear();

  const jd = getJulianDay(d, m, y);
  
  const dayOffset = Math.floor(jd - 2451545.5);
  const canDayIdx = (dayOffset % 10 + 10) % 10;
  const chiDayIdx = ((dayOffset + 10) % 12 + 12) % 12;

  const tetDates: Record<number, {d: number, m: number}> = {
    2023: {d: 22, m: 1}, 
    2024: {d: 10, m: 2}, 
    2025: {d: 29, m: 1}, 
    2026: {d: 17, m: 2}, 
  };

  const tet = tetDates[y] || {d: 1, m: 2};
  const tetJD = getJulianDay(tet.d, tet.m, y);
  
  let lunarYear = y;
  let diff = Math.floor(jd - tetJD);

  if (diff < 0) {
    lunarYear = y - 1;
    const prevTet = tetDates[lunarYear] || {d: 1, m: 2};
    const prevTetJD = getJulianDay(prevTet.d, prevTet.m, lunarYear);
    diff = Math.floor(jd - prevTetJD);
  }

  // Cải tiến: Sử dụng chu kỳ trung bình chính xác hơn và xử lý tháng 12
  let lunarMonth = Math.floor(diff / 29.53059) + 1;
  let lunarDay = Math.floor(diff % 29.53059) + 1;

  if (lunarDay > 30) {
    lunarDay -= 30;
    lunarMonth += 1;
  }

  // Fix lỗi: Nếu là những ngày cuối cùng của năm âm lịch (tháng Chạp)
  if (lunarMonth > 12) {
    lunarMonth = 12;
  }

  const yearCanIdx = (lunarYear - 4) % 10;
  const canMonthIdx = (yearCanIdx * 2 + lunarMonth + 1) % 10;
  const chiMonthIdx = (lunarMonth + 1) % 12;

  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    isLeap: false,
    canChi: {
      dayCan: CAN[canDayIdx],
      dayChi: CHI[chiDayIdx],
      monthCan: CAN[canMonthIdx < 0 ? canMonthIdx + 10 : canMonthIdx],
      monthChi: CHI[chiMonthIdx],
      yearCan: getCanYear(lunarYear),
      yearChi: getChiYear(lunarYear)
    }
  };
};
