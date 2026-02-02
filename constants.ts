
export const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
export const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

export const NGU_HANH_MAP: Record<string, string> = {
  "Giáp": "Mộc", "Ất": "Mộc",
  "Bính": "Hỏa", "Đinh": "Hỏa",
  "Mậu": "Thổ", "Kỷ": "Thổ",
  "Canh": "Kim", "Tân": "Kim",
  "Nhâm": "Thủy", "Quý": "Thủy"
};

export const CHI_NGU_HANH: Record<string, string> = {
  "Tý": "Thủy", "Hợi": "Thủy",
  "Dần": "Mộc", "Mão": "Mộc",
  "Tỵ": "Hỏa", "Ngọ": "Hỏa",
  "Thân": "Kim", "Dậu": "Kim",
  "Thìn": "Thổ", "Tuất": "Thổ", "Sửu": "Thổ", "Mùi": "Thổ"
};

export const NGU_HANH_SCORE: Record<string, Record<string, number>> = {
  'Kim': { 'Kim': 1, 'Thủy': 2, 'Mộc': 0, 'Hỏa': -1, 'Thổ': 2 },
  'Mộc': { 'Kim': -1, 'Mộc': 1, 'Thủy': 2, 'Hỏa': 2, 'Thổ': 0 },
  'Thủy': { 'Kim': 2, 'Mộc': 2, 'Thủy': 1, 'Hỏa': 0, 'Thổ': -1 },
  'Hỏa': { 'Kim': 0, 'Mộc': 2, 'Thủy': -1, 'Hỏa': 1, 'Thổ': 2 },
  'Thổ': { 'Kim': 2, 'Mộc': -1, 'Thủy': 0, 'Hỏa': 2, 'Thổ': 1 }
};

// Good Hours
export const GIO_HOANG_DAO: Record<string, string[]> = {
  "Tý": ["Tý (23-1)", "Sửu (1-3)", "Mão (5-7)", "Ngọ (11-13)", "Thân (15-17)", "Dậu (17-19)"],
  "Sửu": ["Dần (3-5)", "Mão (5-7)", "Tỵ (9-11)", "Thân (15-17)", "Tuất (19-21)", "Hợi (21-23)"],
  "Dần": ["Tý (23-1)", "Sửu (1-3)", "Thìn (7-9)", "Tỵ (9-11)", "Mùi (13-15)", "Tuất (19-21)"],
  "Mão": ["Tý (23-1)", "Dần (3-5)", "Mão (5-7)", "Ngọ (11-13)", "Mùi (13-15)", "Dậu (17-19)"],
  "Thìn": ["Dần (3-5)", "Thìn (7-9)", "Tỵ (9-11)", "Thân (15-17)", "Dậu (17-19)", "Hợi (21-23)"],
  "Tỵ": ["Sửu (1-3)", "Thìn (7-9)", "Ngọ (11-13)", "Mùi (13-15)", "Tuất (19-21)", "Hợi (21-23)"],
  "Ngọ": ["Tý (23-1)", "Sửu (1-3)", "Mão (5-7)", "Ngọ (11-13)", "Thân (15-17)", "Dậu (17-19)"],
  "Mùi": ["Dần (3-5)", "Mão (5-7)", "Tỵ (9-11)", "Thân (15-17)", "Tuất (19-21)", "Hợi (21-23)"],
  "Thân": ["Tý (23-1)", "Sửu (1-3)", "Thìn (7-9)", "Tỵ (9-11)", "Mùi (13-15)", "Tuất (19-21)"],
  "Dậu": ["Tý (23-1)", "Dần (3-5)", "Mão (5-7)", "Ngọ (11-13)", "Mùi (13-15)", "Dậu (17-19)"],
  "Tuất": ["Dần (3-5)", "Thìn (7-9)", "Tỵ (9-11)", "Thân (15-17)", "Dậu (17-19)", "Hợi (21-23)"],
  "Hợi": ["Sửu (1-3)", "Thìn (7-9)", "Ngọ (11-13)", "Mùi (13-15)", "Tuất (19-21)", "Hợi (21-23)"]
};

// Relational Rules
export const TAM_HOP = [
  ["Thân", "Tý", "Thìn"],
  ["Tỵ", "Dậu", "Sửu"],
  ["Dần", "Ngọ", "Tuất"],
  ["Hợi", "Mão", "Mùi"]
];

export const NHI_HOP: Record<string, string> = {
  "Tý": "Sửu", "Sửu": "Tý", "Dần": "Hợi", "Hợi": "Dần",
  "Mão": "Tuất", "Tuất": "Mão", "Thìn": "Dậu", "Dậu": "Thìn",
  "Tỵ": "Thân", "Thân": "Tỵ", "Ngọ": "Mùi", "Mùi": "Ngọ"
};

export const LUC_XUNG = [
  ["Tý", "Ngọ"], ["Sửu", "Mùi"], ["Dần", "Thân"],
  ["Mão", "Dậu"], ["Thìn", "Tuất"], ["Tỵ", "Hợi"]
];

export const CAN_HOP: Record<string, string> = {
  "Giáp": "Kỷ", "Ất": "Canh", "Bính": "Tân", "Đinh": "Nhâm", "Mậu": "Quý",
  "Kỷ": "Giáp", "Canh": "Ất", "Tân": "Bính", "Nhâm": "Đinh", "Quý": "Mậu"
};

export const CAN_KHI_TUONG_SINH: Record<string, string[]> = {
  "Giáp": ["Bính"], "Ất": ["Đinh"], "Bính": ["Mậu"], "Đinh": ["Kỷ"],
  "Mậu": ["Canh"], "Kỷ": ["Tân"], "Canh": ["Nhâm"], "Tân": ["Quý"],
  "Nhâm": ["Giáp"], "Quý": ["Ất"]
};
