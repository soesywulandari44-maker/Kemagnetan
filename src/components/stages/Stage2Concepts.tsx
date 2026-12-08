import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, AlertCircle } from 'lucide-react';
import { LAB_CONFIG } from '../../config/labConfig';
import { Stage2Answers } from '../../types/mission';
import { MascotPrompt } from '../MascotPrompt';
import { soundFX } from '../../utils/sound';

interface Stage2ConceptsProps {
  answers: Stage2Answers;
  onChange: (updated: Stage2Answers) => void;
  onBack: () => void;
  onNext: () => void;
}

export const Stage2Concepts: React.FC<Stage2ConceptsProps> = ({
  answers,
  onChange,
  onBack,
  onNext,
}) => {
  const [activeTab, setActiveTab] = useState<string>('p1');
  const [coulombDist, setCoulombDist] = useState<number>(1); // 1x, 2x, 0.5x
  const [circuitMode, setCircuitMode] = useState<'seri' | 'paralel'>('seri');
  const [bulb2Broken, setBulb2Broken] = useState<boolean>(false);
  const [hintLevel, setHintLevel] = useState<Record<string, number>>({});
  const [error, setError] = useState('');

  const currentConcept =
    LAB_CONFIG.konsepMateri.find((m) => m.id === activeTab) || LAB_CONFIG.konsepMateri[0];

  const handleSelectTab = (id: string) => {
    soundFX.playClick();
    setActiveTab(id);
    if (!answers.tabsVisited.includes(id)) {
      onChange({ ...answers, tabsVisited: [...answers.tabsVisited, id] });
    }
  };

  const handleClassify = (itemId: string, choice: string) => {
    soundFX.playClick();
    onChange({
      ...answers,
      classifications: { ...answers.classifications, [itemId]: choice },
      checked: false,
    });
  };

  const handleCheckQuiz = () => {
    const allAnswered = LAB_CONFIG.aktivitasKlasifikasi.every(
      (item) => Boolean(answers.classifications[item.id])
    );
    if (!allAnswered) {
      setError('Lengkapi semua pilihan klasifikasi (4 pernyataan) sebelum memeriksa.');
      return;
    }
    setError('');
    let correct = 0;
    LAB_CONFIG.aktivitasKlasifikasi.forEach((item) => {
      if (answers.classifications[item.id] === item.jawabanBenar) correct++;
    });
    const score = Math.round((correct / LAB_CONFIG.aktivitasKlasifikasi.length) * 100);
    if (score >= 75) soundFX.playSuccess();
    else soundFX.playError();
    onChange({ ...answers, checked: true, score });
  };

  const handleNext = () => {
    const allAnswered = LAB_CONFIG.aktivitasKlasifikasi.every(
      (item) => Boolean(answers.classifications[item.id])
    );
    if (!allAnswered || !answers.checked) {
      setError('Selesaikan dan periksa aktivitas klasifikasi konsep terlebih dahulu.');
      return;
    }
    setError('');
    onNext();
  };

  const coulombForceRatio = Number((1 / (coulombDist * coulombDist)).toFixed(2));

  return (
    <div className="space-y-6">
      <MascotPrompt
        stageTitle="Misi 2 · Pelajari Konsep STEM (Pertemuan 1–5)"
        message="Pelajari kelima kartu konsep interaktif di bawah ini, coba simulator mini di setiap tab, lalu selesaikan tantangan klasifikasi konsep untuk membuka Lab Maya!"
        tip="Gunakan tombol Petunjuk (Hint 1 & Hint 2) jika kamu menemui kesulitan pada klasifikasi konsep."
      />

      {/* Interactive 5-Tab Concept Explorer */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200"
          role="tablist"
          aria-label="Tab Materi Pertemuan 1 hingga 5"
        >
          {LAB_CONFIG.konsepMateri.map((tab) => {
            const isActive = tab.id === activeTab;
            const visited = answers.tabsVisited.includes(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors border ${
                  isActive
                    ? 'bg-sky-600 text-white border-sky-600'
                    : visited
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Explanation Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-semibold text-sky-700">{currentConcept.pertemuan}</div>
            <h2 className="text-xl font-bold text-slate-900">{currentConcept.judul}</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {currentConcept.ringkasan}
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <p className="text-xs font-semibold text-slate-500 mb-1">Model Matematis / Rumus:</p>
              <p className="font-mono text-sm sm:text-base font-semibold text-slate-900">
                {currentConcept.rumus}
              </p>
            </div>

            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
              {currentConcept.poinPenting.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>

          {/* Interactive Micro-Visualizer Column */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            {activeTab === 'p1' && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">
                  Mini-Simulasi: Pengaruh Jarak (r) terhadap Gaya Coulomb
                </p>
                <svg viewBox="0 0 300 130" className="w-full bg-white rounded-lg border border-slate-200">
                  <line x1="20" y1="65" x2="280" y2="65" stroke="#cbd5e1" strokeDasharray="4 4" />
                  <circle cx={150 - coulombDist * 55} cy="65" r="18" fill="#0284c7" />
                  <text x={150 - coulombDist * 55} y="70" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">
                    +Na⁺
                  </text>
                  <circle cx={150 + coulombDist * 55} cy="65" r="18" fill="#dc2626" />
                  <text x={150 + coulombDist * 55} y="70" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">
                    -Cl⁻
                  </text>
                  <text x="150" y="114" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="bold">
                    Jarak: {coulombDist}r · Gaya Tarik: {coulombForceRatio}× F₀
                  </text>
                </svg>
                <div className="flex gap-2 mt-2">
                  {[
                    { label: '0,5 r (Dekat)', val: 0.5 },
                    { label: '1,0 r (Normal)', val: 1 },
                    { label: '2,0 r (Jauh)', val: 2 },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setCoulombDist(opt.val)}
                      className={`flex-1 py-2 text-xs font-semibold rounded-lg border ${
                        coulombDist === opt.val
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'p2' && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">
                  Mini-Simulasi: Rangkaian Seri vs Paralel (Uji Cabang Putus)
                </p>
                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setCircuitMode('seri')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border ${
                      circuitMode === 'seri'
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    Rangkaian Seri
                  </button>
                  <button
                    type="button"
                    onClick={() => setCircuitMode('paralel')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border ${
                      circuitMode === 'paralel'
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    Rangkaian Paralel
                  </button>
                </div>
                <svg viewBox="0 0 300 135" className="w-full bg-white rounded-lg border border-slate-200">
                  <rect x="20" y="45" width="32" height="40" rx="4" fill="#0f172a" />
                  <text x="36" y="70" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">
                    6V
                  </text>
                  {circuitMode === 'seri' ? (
                    <>
                      <polyline points="52,55 100,55 100,35 250,35 250,95 52,95" fill="none" stroke="#0284c7" strokeWidth="3" />
                      <circle cx="145" cy="35" r="14" fill={!bulb2Broken ? '#facc15' : '#e2e8f0'} stroke="#475569" strokeWidth="2" />
                      <text x="145" y="39" textAnchor="middle" fontSize="10" fontWeight="bold">L1</text>
                      <circle cx="215" cy="35" r="14" fill={!bulb2Broken ? '#facc15' : '#e2e8f0'} stroke="#475569" strokeWidth="2" />
                      <text x="215" y="39" textAnchor="middle" fontSize="10" fontWeight="bold">
                        {bulb2Broken ? 'Putus' : 'L2'}
                      </text>
                    </>
                  ) : (
                    <>
                      <polyline points="52,55 240,55 240,95 52,95" fill="none" stroke="#0284c7" strokeWidth="3" />
                      <line x1="145" y1="55" x2="145" y2="95" stroke="#0284c7" strokeWidth="3" />
                      <circle cx="145" cy="75" r="13" fill="#facc15" stroke="#475569" strokeWidth="2" />
                      <text x="145" y="79" textAnchor="middle" fontSize="10" fontWeight="bold">L1</text>
                      <circle cx="240" cy="75" r="13" fill={!bulb2Broken ? '#facc15' : '#e2e8f0'} stroke="#475569" strokeWidth="2" />
                      <text x="240" y="79" textAnchor="middle" fontSize="10" fontWeight="bold">
                        {bulb2Broken ? 'Putus' : 'L2'}
                      </text>
                    </>
                  )}
                  <text x="150" y="122" textAnchor="middle" fontSize="11" fill="#334155" fontWeight="600">
                    {bulb2Broken
                      ? circuitMode === 'seri'
                        ? 'L2 putus → L1 ikut padam (arus terhenti)'
                        : 'L2 putus → L1 tetap menyala (cabang mandiri)'
                      : 'Semua cabang terhubung · Arus mengalir'}
                  </text>
                </svg>
                <button
                  type="button"
                  onClick={() => setBulb2Broken(!bulb2Broken)}
                  className="mt-2 w-full py-2 text-xs font-semibold rounded-lg border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                >
                  {bulb2Broken ? 'Sambungkan Kembali Cabang L2' : 'Simulasikan Cabang L2 Putus'}
                </button>
              </div>
            )}

            {activeTab === 'p3' && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">
                  Diagram Biomagnetisme Tubuh &amp; Skala Medan Magnet
                </p>
                <div className="space-y-2 text-xs">
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex justify-between">
                    <span className="font-semibold text-slate-700">Otak (MEG)</span>
                    <span className="font-mono tabular-nums text-sky-700 font-bold">~0,1 – 1 pT</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex justify-between">
                    <span className="font-semibold text-slate-700">Jantung (MCG)</span>
                    <span className="font-mono tabular-nums text-rose-700 font-bold">~50 pT</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex justify-between">
                    <span className="font-semibold text-slate-700">Medan Magnet Bumi</span>
                    <span className="font-mono tabular-nums text-emerald-700 font-bold">~50.000.000 pT (50 µT)</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex justify-between">
                    <span className="font-semibold text-slate-700">Mesin MRI Medis</span>
                    <span className="font-mono tabular-nums text-slate-900 font-bold">1,5 – 3,0 Tesla</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'p4' && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">
                  Alur Konversi Energi Panel Surya (Fotovoltaik)
                </p>
                <svg viewBox="0 0 300 130" className="w-full bg-white rounded-lg border border-slate-200">
                  <circle cx="48" cy="40" r="18" fill="#f59e0b" />
                  <text x="48" y="75" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">Foton Cahaya</text>
                  <line x1="72" y1="45" x2="115" y2="55" stroke="#f59e0b" strokeWidth="3" />
                  <rect x="120" y="35" width="70" height="45" rx="6" fill="#0369a1" />
                  <text x="155" y="61" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff">Panel Silikon</text>
                  <line x1="194" y1="58" x2="232" y2="58" stroke="#059669" strokeWidth="3" />
                  <rect x="235" y="40" width="52" height="36" rx="6" fill="#059669" />
                  <text x="261" y="62" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff">Arus DC</text>
                  <text x="150" y="112" textAnchor="middle" fontSize="11" fill="#334155">
                    Cahaya → Listrik DC (P = V · I) tanpa polusi asap
                  </text>
                </svg>
              </div>
            )}

            {activeTab === 'p5' && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">
                  Prinsip Gaya Lorentz pada Motor Mobil Surya
                </p>
                <svg viewBox="0 0 300 130" className="w-full bg-white rounded-lg border border-slate-200">
                  <rect x="24" y="35" width="38" height="60" rx="4" fill="#dc2626" />
                  <text x="43" y="70" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="bold">U</text>
                  <rect x="238" y="35" width="38" height="60" rx="4" fill="#2563eb" />
                  <text x="257" y="70" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="bold">S</text>
                  <rect x="110" y="45" width="80" height="40" rx="6" fill="#d97706" />
                  <text x="150" y="69" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">Kumparan (I)</text>
                  <line x1="65" y1="65" x2="105" y2="65" stroke="#64748b" strokeWidth="2" strokeDasharray="3 3" />
                  <line x1="195" y1="65" x2="235" y2="65" stroke="#64748b" strokeWidth="2" strokeDasharray="3 3" />
                  <text x="150" y="116" textAnchor="middle" fontSize="11" fill="#0f172a" fontWeight="bold">
                    F = B · I · L → Poros Motor Berputar!
                  </text>
                </svg>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Classification Activity with Tiered Hints */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Uji Pemahaman Konsep: Klasifikasi Fenomena
            </h3>
            <p className="text-sm text-slate-600">
              Pilih kategori ilmiah yang tepat untuk setiap pernyataan berikut.
            </p>
          </div>
          {answers.checked && (
            <div className="font-mono tabular-nums text-sm font-bold text-sky-700">
              Skor Konsep: {answers.score} / 100
            </div>
          )}
        </div>

        <div className="space-y-4">
          {LAB_CONFIG.aktivitasKlasifikasi.map((item, idx) => {
            const selected = answers.classifications[item.id] || '';
            const isCorrect = selected === item.jawabanBenar;
            const currentHint = hintLevel[item.id] || 0;

            return (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm sm:text-base font-semibold text-slate-900">
                    {idx + 1}. {item.pernyataan}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setHintLevel((prev) => ({
                        ...prev,
                        [item.id]: Math.min(2, (prev[item.id] || 0) + 1),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{currentHint === 0 ? 'Minta Petunjuk 1' : currentHint === 1 ? 'Petunjuk 2' : 'Petunjuk Aktif'}</span>
                  </button>
                </div>

                {currentHint >= 1 && (
                  <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    <strong>Hint 1:</strong> {item.hint1}
                    {currentHint >= 2 && (
                      <span className="block mt-1">
                        <strong>Hint 2:</strong> {item.hint2}
                      </span>
                    )}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {item.pilihan.map((opt) => {
                    const active = selected === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleClassify(item.id, opt)}
                        className={`px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-lg border text-left transition-colors ${
                          active
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {answers.checked && (
                  <div
                    className={`flex items-start gap-2 text-xs sm:text-sm rounded-lg p-3 border ${
                      isCorrect
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                        : 'bg-rose-50 text-rose-900 border-rose-200'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div>
                      <strong>{isCorrect ? 'Tepat!' : `Belum tepat (Jawaban benar: ${item.jawabanBenar}).`}</strong>{' '}
                      {item.penjelasan}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <p role="alert" className="text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali</span>
          </button>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleCheckQuiz}
              className="px-5 py-2.5 text-sm font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-xl hover:bg-sky-100"
            >
              Periksa Jawaban Konsep
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700"
            >
              <span>Masuk ke Lab Maya</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
