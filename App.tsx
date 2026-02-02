
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  convertSolarToLunar, 
  getCanYear, 
  getChiYear 
} from './services/lunarService';
import { 
  GIO_HOANG_DAO, 
  TAM_HOP, 
  NHI_HOP,
  LUC_XUNG, 
  CAN_HOP, 
  NGU_HANH_MAP, 
  NGU_HANH_SCORE,
} from './constants';
import { LunarDate, UserProfile, DailyPersonalAnalysis, AnalysisItem } from './types';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    // Fixed: Added 'readonly' to match the modifiers of the injected global object and resolve the error on line 27.
    readonly aistudio: AIStudio;
  }
}

const App: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [lunarDate, setLunarDate] = useState<LunarDate | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "Gia Chủ",
    gender: "Nam",
    birthDate: "1990-01-01",
    birthHour: "00:00"
  });
  
  const [analysis, setAnalysis] = useState<DailyPersonalAnalysis | null>(null);
  const [weeklyScores, setWeeklyScores] = useState<{ date: Date, score: number }[]>([]);
  const [aiInsight, setAiInsight] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [showKeyPicker, setShowKeyPicker] = useState<boolean>(false);

  const calculateMenhNien = (year: number): string => {
    const canValues: Record<string, number> = { "Giáp": 1, "Ất": 1, "Bính": 2, "Đinh": 2, "Mậu": 3, "Kỷ": 3, "Canh": 4, "Tân": 4, "Nhâm": 5, "Quý": 5 };
    const chiValues: Record<string, number> = { 
      "Tý": 0, "Sửu": 0, "Ngọ": 0, "Mùi": 0, 
      "Dần": 1, "Mão": 1, "Thân": 1, "Dậu": 1, 
      "Thìn": 2, "Tỵ": 2, "Tuất": 2, "Hợi": 2 
    };
    
    const can = getCanYear(year);
    const chi = getChiYear(year);
    let score = (canValues[can] || 0) + (chiValues[chi] || 0);
    if (score > 5) score -= 5;
    
    const menhMap: Record<number, string> = { 1: "Kim", 2: "Thủy", 3: "Hỏa", 4: "Thổ", 5: "Mộc" };
    return menhMap[score] || "Kim";
  };

  const derivedProfile = useMemo(() => {
    const birthYear = new Date(userProfile.birthDate).getFullYear();
    return {
      can: getCanYear(birthYear),
      chi: getChiYear(birthYear),
      menh: calculateMenhNien(birthYear)
    };
  }, [userProfile.birthDate]);

  useEffect(() => {
    const lunar = convertSolarToLunar(selectedDate);
    setLunarDate(lunar);
    setAiInsight(""); 
  }, [selectedDate]);

  const calculatePersonalAnalysis = useCallback((date: Date): DailyPersonalAnalysis => {
    const lunar = convertSolarToLunar(date);
    const birthCan = derivedProfile.can;
    const birthChi = derivedProfile.chi;
    const birthMenh = derivedProfile.menh;

    const dayCan = lunar.canChi.dayCan;
    const dayChi = lunar.canChi.dayChi;
    const dayNH = NGU_HANH_MAP[dayCan];

    const items: AnalysisItem[] = [];
    let score = 50; 

    if (NHI_HOP[dayChi] === birthChi) {
      items.push({ id: 1, title: `Ngày Nhị Hợp (${dayChi} - ${birthChi})`, description: `Ngày này rất thuận lợi cho giao dịch và quan hệ xã hội của bạn.`, stars: 5, type: 'good' });
      score += 25;
    } else if (TAM_HOP.some(set => set.includes(dayChi) && set.includes(birthChi))) {
      items.push({ id: 1, title: `Ngày Tam Hợp (${dayChi})`, description: `Vận thế hanh thông, các dự định lớn nên thực hiện trong hôm nay.`, stars: 5, type: 'good' });
      score += 20;
    } else if (LUC_XUNG.some(set => (set[0] === dayChi && set[1] === birthChi) || (set[1] === dayChi && set[0] === birthChi))) {
      items.push({ id: 1, title: `Ngày Lục Xung (${dayChi} xung ${birthChi})`, description: `Dễ xảy ra tranh cãi hoặc trục trặc. Nên kiềm chế và cẩn trọng.`, stars: 1, type: 'bad' });
      score -= 30;
    }

    if (CAN_HOP[dayCan] === birthCan) {
      items.push({ id: 2, title: `Thiên Can Tương Hợp`, description: `Mọi sự diễn ra êm đẹp, có quý nhân âm thầm hỗ trợ.`, stars: 4, type: 'good' });
      score += 15;
    }

    const nhRel = NGU_HANH_SCORE[dayNH]?.[birthMenh] || 0;
    if (nhRel === 2) {
      items.push({ id: 3, title: `Ngũ Hành Tương Sinh`, description: `Năng lượng ngày (${dayNH}) hỗ trợ mạnh mẽ cho mệnh (${birthMenh}) của bạn.`, stars: 4, type: 'good' });
      score += 15;
    } else if (nhRel === -1) {
      items.push({ id: 3, title: `Ngũ Hành Tương Khắc`, description: `Năng lượng ngày khắc mệnh, bạn dễ cảm thấy mệt mỏi hoặc bị cản trở.`, stars: 2, type: 'bad' });
      score -= 15;
    }

    score = Math.min(100, Math.max(0, score));
    const conclusion = score >= 75 ? "Đại Cát Đại Lợi" : score >= 55 ? "Vạn Sự Hanh Thông" : score >= 40 ? "Bình Hòa Ổn Định" : "Cẩn Trọng Mọi Bề";
    return { score, conclusion, items };
  }, [derivedProfile]);

  useEffect(() => {
    const scores = [];
    const startDate = new Date(selectedDate);
    startDate.setDate(selectedDate.getDate() - 3);

    for (let i = 0; i < 7; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const res = calculatePersonalAnalysis(d);
      scores.push({ date: d, score: res.score });
    }
    setWeeklyScores(scores);
    setAnalysis(calculatePersonalAnalysis(selectedDate));
  }, [selectedDate, userProfile, calculatePersonalAnalysis]);

  const handleSelectKey = async () => {
    await window.aistudio.openSelectKey();
    setShowKeyPicker(false);
    // Mitigation for race condition: assume successful key selection and proceed immediately
    getAiInsight(true);
  };

  const getAiInsight = async (isRetry: boolean | React.MouseEvent = false) => {
    if (!lunarDate) return;
    
    // Check key status unless it's a direct retry call from handleSelectKey to avoid race conditions
    const skipCheck = isRetry === true;
    if (!skipCheck) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        setShowKeyPicker(true);
        return;
      }
    }
    
    setLoadingAi(true);
    try {
      // Create a fresh GoogleGenAI instance right before making the call to ensure it uses the latest selected key.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Bạn là chuyên gia Phong Thủy Việt Nam. 
      Người dùng: ${userProfile.name}, Giới tính: ${userProfile.gender}, Sinh: ${userProfile.birthDate}, Mệnh: ${derivedProfile.menh}.
      Ngày xem: ${selectedDate.toLocaleDateString()} (Âm lịch: ${lunarDate.day}/${lunarDate.month}, Can Chi: Ngày ${lunarDate.canChi.dayCan} ${lunarDate.canChi.dayChi}, Năm ${lunarDate.canChi.yearCan} ${lunarDate.canChi.yearChi}).
      Điểm số tương hợp: ${analysis?.score}/100.
      Hãy đưa ra 1 lời khuyên ngắn gọn (3-4 câu) về công việc, sức khỏe và tình duyên cho người này trong ngày hôm nay.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      // Extracting generated text directly from response.text property
      setAiInsight(response.text || "AI đang tổng hợp lời khuyên...");
    } catch (err: any) {
      if (err.message?.includes("Requested entity was not found")) {
        // Reset key selection state and prompt for re-selection if key is invalid/missing
        setShowKeyPicker(true);
      }
      setAiInsight("Hệ thống AI đang bận. Vui lòng thử lại sau.");
    } finally {
      setLoadingAi(false);
    }
  };

  const isCurrentDay = (date: Date) => date.toDateString() === selectedDate.toDateString();

  const currentAuspiciousHours = useMemo(() => {
    if (!lunarDate) return [];
    return GIO_HOANG_DAO[lunarDate.canChi.dayChi] || [];
  }, [lunarDate]);

  const recommendedActivities = useMemo(() => {
    if (!analysis) return [];
    const score = analysis.score;
    const activities = [];
    if (score >= 75) {
      activities.push({ icon: "fa-signature", text: "Ký kết hợp đồng", desc: "Thời điểm vàng cho các thỏa thuận quan trọng." });
      activities.push({ icon: "fa-store", text: "Khai trương, mở hàng", desc: "Khởi đầu mới sẽ gặp nhiều may mắn." });
    } else if (score >= 55) {
      activities.push({ icon: "fa-handshake", text: "Gặp gỡ đối tác", desc: "Xây dựng mối quan hệ bền vững." });
      activities.push({ icon: "fa-heart", text: "Làm việc thiện", desc: "Gieo nhân lành để nhận quả ngọt." });
    } else {
      activities.push({ icon: "fa-spa", text: "Thiền định, nghỉ ngơi", desc: "Tránh căng thẳng, tái tạo năng lượng." });
      activities.push({ icon: "fa-shield-halved", text: "Hạn chế mạo hiểm", desc: "Bảo toàn nguồn lực, tránh đầu tư lớn." });
    }
    return activities;
  }, [analysis]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] pb-10">
      <nav className="bg-gradient-to-b from-[#0369a1] to-[#0284C7] text-white sticky top-0 z-50 shadow-[0_4px_20px_rgba(2,132,199,0.3)] overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '16px 16px' }}></div>
        <div className="max-w-xl mx-auto px-6 py-5 flex flex-col items-center relative z-10">
          <div className="flex items-center gap-3 mb-1">
            <div className="h-[1px] w-6 bg-sky-300/40"></div>
            <span className="text-[9px] font-black text-sky-100 uppercase tracking-[0.4em]">Khai Vận • Hanh Thông</span>
            <div className="h-[1px] w-6 bg-sky-300/40"></div>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight">Lịch Việt <span className="text-sky-200">Phong Thủy</span></h1>
        </div>
      </nav>

      <main className="max-w-xl mx-auto p-4 space-y-6">
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6 text-[#0284C7] font-bold uppercase text-[10px] tracking-widest">
            <i className="fa-solid fa-id-card"></i>
            <span>Thông tin gia chủ</span>
          </div>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Họ tên</label>
                <input type="text" value={userProfile.name} onChange={e => setUserProfile(prev => ({...prev, name: e.target.value}))} className="w-full mt-1 bg-gray-50 p-3 rounded-2xl border border-gray-100 font-bold outline-none" />
              </div>
              <div className="w-28">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Giới tính</label>
                <select value={userProfile.gender} onChange={e => setUserProfile(prev => ({...prev, gender: e.target.value as 'Nam' | 'Nữ'}))} className="w-full mt-1 bg-gray-50 p-3 rounded-2xl border border-gray-100 font-bold outline-none cursor-pointer">
                  <option>Nam</option>
                  <option>Nữ</option>
                </select>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Ngày sinh (Dương)</label>
                <input type="date" value={userProfile.birthDate} onChange={e => setUserProfile(prev => ({...prev, birthDate: e.target.value}))} className="w-full mt-1 bg-gray-50 p-3 rounded-2xl border border-gray-100 font-bold" />
              </div>
              <div className="flex-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Ngày muốn xem</label>
                <input type="date" value={selectedDate.toISOString().split('T')[0]} onChange={e => setSelectedDate(new Date(e.target.value))} className="w-full mt-1 bg-gray-50 p-3 rounded-2xl border border-gray-100 font-bold" />
              </div>
            </div>
          </div>
        </section>

        {/* Weekly Bar Chart */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-10 text-center">Tương hợp trong tuần</h3>
          <div className="flex justify-between items-end h-32 gap-3 px-1">
            {weeklyScores.map((ws, i) => (
              <div key={i} className="flex-1 flex flex-col items-center cursor-pointer group" onClick={() => setSelectedDate(new Date(ws.date))}>
                <span className={`text-[10px] font-black mb-2 transition-all duration-300 ${isCurrentDay(ws.date) ? 'text-orange-600 scale-125' : 'text-slate-300 group-hover:text-sky-500'}`}>{ws.score}%</span>
                <div className="w-full bg-slate-50 rounded-lg flex flex-col justify-end h-full overflow-hidden border border-slate-100">
                  <div style={{ height: `${ws.score}%` }} className={`w-full transition-all duration-700 ease-out rounded-t-sm ${isCurrentDay(ws.date) ? 'bg-orange-500 shadow-[0_-4px_10px_rgba(234,88,12,0.3)]' : 'bg-sky-200 group-hover:bg-sky-300'}`}></div>
                </div>
                <div className={`mt-3 flex flex-col items-center ${isCurrentDay(ws.date) ? 'transform translate-y-1' : ''}`}>
                  <span className={`text-[9px] font-black ${isCurrentDay(ws.date) ? 'text-orange-600' : 'text-slate-500'}`}>{ws.date.getDate()}</span>
                  <span className={`text-[7px] font-bold uppercase mt-1 ${isCurrentDay(ws.date) ? 'text-orange-400' : 'text-slate-300'}`}>Th{ws.date.getMonth() + 1}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Main Gauge Section */}
        <section className="bg-white rounded-[40px] p-8 shadow-sm border border-gray-100 text-center relative overflow-hidden">
          <div className="mb-6">
            <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-3">Tỷ lệ tương hợp cá nhân</h2>
            <p className="text-slate-900 font-black text-2xl tracking-tighter">{selectedDate.toLocaleDateString('vi-VN')}</p>
            
            <div className="mt-4 p-4 bg-slate-50 rounded-3xl border border-slate-100 space-y-2">
               <p className="text-slate-800 text-sm font-black">
                 Âm lịch: Ngày {lunarDate?.day} tháng {lunarDate?.month === 12 ? 'Chạp' : lunarDate?.month} năm {lunarDate?.canChi.yearCan} {lunarDate?.canChi.yearChi}
               </p>
               <div className="flex justify-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                 <span>Ngày: {lunarDate?.canChi.dayCan} {lunarDate?.canChi.dayChi}</span>
                 <span>•</span>
                 <span>Tháng: {lunarDate?.canChi.monthCan} {lunarDate?.canChi.monthChi}</span>
               </div>
            </div>
          </div>

          <div className="relative inline-flex items-center justify-center my-6">
            <svg viewBox="0 0 120 120" className="w-48 h-48 -rotate-90">
              <circle cx="60" cy="60" r="50" stroke="#F1F5F9" strokeWidth="10" fill="none" />
              <circle 
                cx="60" cy="60" r="50" 
                stroke={analysis && analysis.score >= 75 ? "#EA580C" : analysis && analysis.score >= 55 ? "#0284C7" : "#94A3B8"} 
                strokeWidth="10" 
                fill="none" 
                strokeDasharray="314" 
                strokeDashoffset={314 - (314 * (analysis?.score || 0)) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-black text-slate-900 leading-none">{analysis?.score}%</span>
              <span className="text-gray-400 text-[8px] font-black mt-2 uppercase tracking-widest">Phù hợp</span>
            </div>
          </div>

          <p className="text-slate-800 font-black text-xl mb-1 uppercase tracking-tight">{analysis?.conclusion}</p>
        </section>

        {/* Recommended Activities */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6 text-[#10B981] font-bold uppercase text-[10px] tracking-widest">
            <i className="fa-solid fa-list-check"></i>
            <span>Việc nên làm trong ngày</span>
          </div>
          <div className="space-y-4">
            {recommendedActivities.map((act, idx) => (
              <div key={idx} className="flex items-start gap-4 p-3 bg-emerald-50/30 rounded-2xl border border-emerald-100/30">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 text-sm">
                  <i className={`fa-solid ${act.icon}`}></i>
                </div>
                <div>
                  <p className="text-xs font-black text-slate-800">{act.text}</p>
                  <p className="text-[10px] text-slate-500 font-medium">{act.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Auspicious Hours */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6 text-[#EA580C] font-bold uppercase text-[10px] tracking-widest">
            <i className="fa-solid fa-clock"></i>
            <span>Giờ Hoàng Đạo (Tốt)</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {currentAuspiciousHours.map((hour, idx) => (
              <div key={idx} className="flex items-center gap-2 p-3 bg-orange-50/50 rounded-2xl border border-orange-100/50">
                <i className="fa-solid fa-circle-check text-orange-500 text-[10px]"></i>
                <span className="text-xs font-bold text-slate-700">{hour}</span>
              </div>
            ))}
          </div>
        </section>

        {/* AI Insight Section */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 overflow-hidden">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 border-b pb-4">Luận giải chi tiết từ AI</h3>
          <div className="bg-slate-900 p-6 rounded-[32px] relative group">
            <div className="relative z-10">
              <div className="flex items-center gap-2 font-bold text-sky-400 mb-4 uppercase text-[9px] tracking-[0.2em]">
                <i className="fa-solid fa-wand-magic-sparkles animate-pulse"></i> Trí tuệ nhân tạo (Gemini AI)
              </div>
              {aiInsight ? (
                <div className="bg-white/5 backdrop-blur-sm p-5 rounded-2xl border border-white/10">
                    <p className="text-sm italic text-gray-200 leading-relaxed font-serif">"{aiInsight}"</p>
                    <button onClick={() => setAiInsight("")} className="mt-4 text-[9px] text-sky-400 font-black uppercase tracking-widest hover:text-sky-300">Làm mới luận giải</button>
                </div>
              ) : showKeyPicker ? (
                <div className="text-center py-4 bg-white/5 rounded-2xl border border-white/10 p-6">
                  <p className="text-white text-sm font-bold mb-3">Yêu cầu API Key cá nhân</p>
                  <button onClick={handleSelectKey} className="w-full bg-sky-500 hover:bg-sky-400 text-white py-4 rounded-2xl font-black text-sm transition-all shadow-lg active:scale-95">CHỌN API KEY CÁ NHÂN</button>
                </div>
              ) : (
                <div className="text-center py-2">
                  <button onClick={() => getAiInsight(false)} disabled={loadingAi} className="w-full bg-sky-500 hover:bg-sky-400 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-3 shadow-lg disabled:opacity-50">
                    {loadingAi ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-bolt"></i>}
                    XEM LUẬN GIẢI CHUYÊN SÂU
                  </button>
                </div>
              )}
            </div>
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-sky-500/10 blur-[60px] rounded-full group-hover:scale-150 transition-all duration-1000"></div>
          </div>
        </section>
      </main>

      <footer className="p-8 text-center text-gray-400 text-[8px] font-black uppercase tracking-[0.4em] bg-white border-t border-gray-100">
        <p>© 2024 LỊCH VIỆT PHONG THỦY CÁ NHÂN</p>
      </footer>
    </div>
  );
};

export default App;
