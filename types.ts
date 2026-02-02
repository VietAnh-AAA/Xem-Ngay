
export type NguHanh = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';

export interface CanChiDate {
  dayCan: string;
  dayChi: string;
  monthCan: string;
  monthChi: string;
  yearCan: string;
  yearChi: string;
}

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  isLeap: boolean;
  canChi: CanChiDate;
}

export interface UserProfile {
  name: string;
  gender: 'Nam' | 'Nữ';
  birthDate: string;
  birthHour?: string;
  can?: string;
  chi?: string;
  menh?: string;
}

export interface AnalysisItem {
  id: number;
  title: string;
  description: string;
  stars: number;
  type: 'good' | 'neutral' | 'bad';
}

export interface DailyPersonalAnalysis {
  score: number;
  conclusion: string;
  items: AnalysisItem[];
}
