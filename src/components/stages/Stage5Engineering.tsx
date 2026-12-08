import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, Wrench } from 'lucide-react';
import { Stage5Answers } from '../../types/mission';
import { MascotPrompt } from '../MascotPrompt';
import { soundFX } from '../../utils/sound';

interface Stage5EngineeringProps {
  answers: Stage5Answers;
  onChange: (updated: Stage5Answers) => void;
  onBack: () => void;
  onNext: () => void;
}

export const Stage5Engineering: React.FC<Stage5EngineeringProps> = ({
  answers,
  onChange,
  onBack,
  onNext,
}) => {
  const [carPos, setCarPos] = useState(0);
  const [isTesting, setIsTesting] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [error, setError] = useState('');
  const rafRef = useRef<number>(0);

  // Physics model for Solar EV prototype speed (cm/s)
  // Optimal sun angle in Jember midday ~ 15 deg from horizontal; cos(angleDiff) models incidence efficiency
  const calculatePerformance = (cfg: Stage5Answers) => {
    const angleEfficiency = Math.max(0.45, Math.cos(((cfg.sudutPanel - 15) * Math.PI) / 180));
    const voltage = cfg.rangkaianSurya === 'seri' ? 6.0 : 3.0;
    const current = cfg.rangkaianSurya === 'seri' ? 0.55 : 1.05;
    const powerW = voltage * current * angleEfficiency;
    const magnetB = cfg.jenisMagnet === 'neodymium' ? 0.65 : 0.25;
    const wheelFactor =
      cfg.ukuranRoda === 'sedang' ? 1.0 : cfg.ukuranRoda === 'besar' ? 0.92 : 0.85;
    const lorentzIndex = magnetB * current * 0.5;
    const speedCmS = Number(((powerW * 12 + lorentzIndex * 45) * wheelFactor).toFixed(1));
    return { powerW: Number(powerW.toFixed(2)), lorentzIndex: Number(lorentzIndex.toFixed(3)), speedCmS };
  };

  const perf = calculatePerformance(answers);

  const handleRunTest = () => {
    soundFX.playClick();
    setCarPos(0);
    setIsTesting(true);
    onChange({
      ...answers,
      simSpeedCmS: perf.speedCmS,
      simTested: true,
    });
  };

  useEffect(() => {
    if (!isTesting) return;
    let pos = 0;
    const step = () => {
      pos += Math.max(0.8, perf.speedCmS * 0.045);
      if (pos >= 100) {
        setCarPos(100);
        setIsTesting(false);
        soundFX.playSuccess();
        return;
      }
      setCarPos(pos);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isTesting, perf.speedCmS]);

  const handleNext = () => {
    if (!answers.simTested) {
      setError('Klik "Uji Lintasan Prototipe" terlebih dahulu untuk melihat performa desainmu.');
      return;
    }
    if (answers.alasanDesain.trim().length < 12 || answers.prediksiKinerja.trim().length < 10) {
      setError('Lengkapi alasan pemilihan desain dan prediksi kinerja prototipe.');
      return;
    }
    setError('');
    onNext();
  };

  return (
    <div className="space-y-6">
      <MascotPrompt
        stageTitle="Misi 5 · Rancang Solusi Rekayasa (Pertemuan 5)"
        message="Gunakan seluruh pengetahuanmu tentang rangkaian listrik, energi surya, dan Gaya Lorentz untuk merancang prototipe mobil listrik surya tim SMP Negeri 10 Jember, lalu uji di lintasan simulasi!"
        tip="Panel surya yang menghadap tepat ke arah datang cahaya (sekitar 15°) dan magnet neodymium menghasilkan torsi motor lebih optimal."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Design Controls */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-sky-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">
              Konfigurasi Prototipe Mobil Listrik Bertenaga Surya
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-1.5">
                1. Rangkaian Panel Surya (2 × 3 V)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChange({ ...answers, rangkaianSurya: 'seri' })}
                  className={`py-2.5 px-3 text-xs sm:text-sm font-semibold rounded-lg border ${
                    answers.rangkaianSurya === 'seri'
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                >
                  Seri (6 V)
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...answers, rangkaianSurya: 'paralel' })}
                  className={`py-2.5 px-3 text-xs sm:text-sm font-semibold rounded-lg border ${
                    answers.rangkaianSurya === 'paralel'
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                >
                  Paralel (3 V)
                </button>
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-1.5">
                2. Jenis Magnet Stator Motor DC
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChange({ ...answers, jenisMagnet: 'neodymium' })}
                  className={`py-2.5 px-3 text-xs sm:text-sm font-semibold rounded-lg border ${
                    answers.jenisMagnet === 'neodymium'
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                >
                  Neodymium (0,65 T)
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...answers, jenisMagnet: 'ferit' })}
                  className={`py-2.5 px-3 text-xs sm:text-sm font-semibold rounded-lg border ${
                    answers.jenisMagnet === 'ferit'
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                >
                  Ferit (0,25 T)
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="select-roda" className="block text-sm font-semibold text-slate-800 mb-1.5">
                3. Diameter Roda &amp; Rasio Gir
              </label>
              <select
                id="select-roda"
                value={answers.ukuranRoda}
                onChange={(e) =>
                  onChange({
                    ...answers,
                    ukuranRoda: e.target.value as 'kecil' | 'sedang' | 'besar',
                  })
                }
                className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="kecil">Kecil (3 cm · Torsi awal tinggi)</option>
                <option value="sedang">Sedang (4,5 cm · Seimbang)</option>
                <option value="besar">Besar (6 cm · Berat rangka naik)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold text-slate-800 mb-1.5">
                <label htmlFor="slider-sudut">4. Sudut Kemiringan Panel</label>
                <span className="font-mono tabular-nums text-sky-700">{answers.sudutPanel}°</span>
              </div>
              <input
                id="slider-sudut"
                type="range"
                min={0}
                max={60}
                step={5}
                value={answers.sudutPanel}
                onChange={(e) =>
                  onChange({ ...answers, sudutPanel: parseInt(e.target.value, 10) })
                }
                className="w-full stem-slider mt-2"
              />
            </div>
          </div>

          {/* Live Track Test */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-slate-500">Estimasi Kinerja (Data Simulasi):</p>
                <p className="text-sm font-mono tabular-nums font-bold text-slate-900">
                  Daya: {perf.powerW} W · Indeks Lorentz: {perf.lorentzIndex} N · Kecepatan: {perf.speedCmS} cm/s
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunTest}
                disabled={isTesting}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-60"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{isTesting ? 'Menguji...' : 'Uji Lintasan Prototipe'}</span>
              </button>
            </div>

            <div className="relative h-12 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 flex items-center px-3">
              <div className="absolute inset-y-0 right-4 w-1 bg-rose-500" aria-hidden="true" />
              <div
                className="w-14 h-7 rounded-md bg-sky-600 text-white text-[10px] font-bold flex items-center justify-center shadow transition-none"
                style={{ transform: `translateX(${carPos * 3.8}px)` }}
              >
                SURYA-EV
              </div>
            </div>
          </div>
        </section>

        {/* Visual Reference Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
          <div className="aspect-[4/3] bg-slate-100">
            {!imgErr ? (
              <img
                src="/src/assets/images/solar_ev_prototype_1796711290991.jpg"
                alt="Referensi fisik prototipe mobil listrik tenaga surya di meja kerja"
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-slate-500">
                Prototipe Mobil Surya SMPN 10 Jember
              </div>
            )}
          </div>
          <div className="p-5 text-sm text-slate-600 space-y-2">
            <h3 className="font-bold text-slate-900">Checklist Persiapan Presentasi Proyek</h3>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
              <li>Pastikan sambungan solder panel surya ke motor kuat dan tidak longgar.</li>
              <li>Uji kutub magnet agar arah putaran roda maju (bukan mundur).</li>
              <li>Catat data kecepatan di bawah sinar matahari halaman SMPN 10 Jember.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Written Rationale & Prediction */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <label htmlFor="misi5-alasan" className="block text-sm font-semibold text-slate-800 mb-1.5">
            1. Alasan Ilmiah Pemilihan Desain (Kaitkan dengan Rangkaian &amp; Gaya Lorentz) <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="misi5-alasan"
            rows={3}
            value={answers.alasanDesain}
            onChange={(e) => onChange({ ...answers, alasanDesain: e.target.value })}
            placeholder="Contoh: Saya memilih magnet neodymium agar kuat medan magnet (B) lebih besar sehingga Gaya Lorentz (F = B·I·L) memutar roda lebih kuat..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label htmlFor="misi5-prediksi" className="block text-sm font-semibold text-slate-800 mb-1.5">
            2. Prediksi Kinerja Jika Cuaca Berawan <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="misi5-prediksi"
            rows={2}
            value={answers.prediksiKinerja}
            onChange={(e) => onChange({ ...answers, prediksiKinerja: e.target.value })}
            placeholder="Contoh: Jika cuaca mendung, intensitas cahaya turun sehingga arus I dari panel surya mengecil dan mobil melaju lebih lambat."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
          />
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

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700"
          >
            <span>Simpulkan &amp; Refleksi (Misi 6)</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
