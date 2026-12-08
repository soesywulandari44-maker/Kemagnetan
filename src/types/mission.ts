export type LabMode = 'biomagnetism' | 'mri_faraday' | 'solar_ev';

export interface DataSimulasiRow {
  id: string;
  mode: LabMode;
  organOrSetup: string;
  param1Label: string;
  param1Value: string;
  param2Label: string;
  param2Value: string;
  outputLabel: string;
  outputNumeric: number;
  outputUnit: string;
  xNumeric: number;
  xLabel: string;
  note: string;
  timestamp: string;
}

export interface StudentIdentity {
  nama: string;
  kelas: string;
  absen: string;
  tanggal: string;
}

export interface Stage1Answers {
  pertanyaanSiswa: string;
  hipotesisAwal: string;
}

export interface Stage2Answers {
  tabsVisited: string[];
  classifications: Record<string, string>;
  checked: boolean;
  score: number;
}

export interface Stage3Answers {
  variabelBebas: string;
  variabelTerikat: string;
  variabelKontrol: string;
  catatanLab: string;
  records: DataSimulasiRow[];
}

export interface Stage4Answers {
  interpretasiPola: string;
  chartDataUrl: string;
}

export interface Stage5Answers {
  rangkaianSurya: 'seri' | 'paralel';
  jenisMagnet: 'ferit' | 'neodymium';
  ukuranRoda: 'kecil' | 'sedang' | 'besar';
  sudutPanel: number;
  simSpeedCmS: number;
  simTested: boolean;
  alasanDesain: string;
  prediksiKinerja: string;
}

export interface Stage6Answers {
  evaluasiHipotesis: 'terbukti' | 'sebagian' | 'perlu_revisi' | '';
  kesimpulanUtama: string;
  kaitanSehariHari: string;
  refleksiDiri: string;
}

export interface Stage7Answers {
  selectedOptions: Record<string, number>;
  submitted: boolean;
  score: number;
}

export interface AppState {
  currentStage: number;
  maxReachedStage: number;
  points: number;
  badges: string[];
  identity: StudentIdentity;
  stage1: Stage1Answers;
  stage2: Stage2Answers;
  stage3: Stage3Answers;
  stage4: Stage4Answers;
  stage5: Stage5Answers;
  stage6: Stage6Answers;
  stage7: Stage7Answers;
}
