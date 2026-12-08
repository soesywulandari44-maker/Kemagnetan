import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, FileCheck2 } from 'lucide-react';
import { Stage6Answers } from '../../types/mission';
import { MascotPrompt } from '../MascotPrompt';

interface Stage6ConclusionProps {
  initialHypothesis: string;
  answers: Stage6Answers;
  onChange: (updated: Stage6Answers) => void;
  onBack: () => void;
  onNext: () => void;
}

export const Stage6Conclusion: React.FC<Stage6ConclusionProps> = ({
  initialHypothesis,
  answers,
  onChange,
  onBack,
  onNext,
}) => {
  const [error, setError] = useState('');

  const handleNext = () => {
    if (!answers.evaluasiHipotesis) {
      setError('Pilih hasil perbandingan terhadap hipotesis awalmu.');
      return;
    }
    if (
      answers.kesimpulanUtama.trim().length < 15 ||
      answers.kaitanSehariHari.trim().length < 12 ||
      answers.refleksiDiri.trim().length < 10
    ) {
      setError('Lengkapi kesimpulan utama, kaitan kehidupan sehari-hari, dan refleksi diri.');
      return;
    }
    setError('');
    onNext();
  };

  return (
    <div className="space-y-6">
      <MascotPrompt
        stageTitle="Misi 6 · Simpulkan & Refleksi"
        message="Bandingkan kembali dugaan awalmu di Misi 1 dengan bukti-bukti simulasi yang telah kamu kumpulkan. Lalu hubungkan konsep kelistrikan dan kemagnetan ini dengan kehidupanmu sehari-hari."
      />

      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-sky-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900">
            Uji Hipotesis &amp; Kesimpulan Akhir
          </h2>
        </div>

        {/* Display initial hypothesis for comparison */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500 mb-1">
            Hipotesis Awalmu di Misi 1:
          </p>
          <p className="text-sm text-slate-800 italic">
            &ldquo;{initialHypothesis || 'Belum ada hipotesis tertulis.'}&rdquo;
          </p>
        </div>

        <div>
          <span className="block text-sm font-semibold text-slate-800 mb-2">
            1. Setelah melakukan eksperimen Lab Maya, bagaimana nasib hipotesis awalmu? <span className="text-rose-600">*</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'terbukti' as const, label: 'Terbukti Benar' },
              { id: 'sebagian' as const, label: 'Terbukti Sebagian' },
              { id: 'perlu_revisi' as const, label: 'Perlu Direvisi' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...answers, evaluasiHipotesis: opt.id })}
                className={`py-2.5 px-4 text-sm font-semibold rounded-xl border transition-colors ${
                  answers.evaluasiHipotesis === opt.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="misi6-kesimpulan" className="block text-sm font-semibold text-slate-800 mb-1.5">
            2. Kesimpulan Ilmiah Utama <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="misi6-kesimpulan"
            rows={3}
            value={answers.kesimpulanUtama}
            onChange={(e) => onChange({ ...answers, kesimpulanUtama: e.target.value })}
            placeholder="Tuliskan kesimpulan hubungan arus listrik ionik tubuh, medan magnet, jarak sensor, serta perbedaan bahan diamagnetik dan feromagnetik."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label htmlFor="misi6-kaitan" className="block text-sm font-semibold text-slate-800 mb-1.5">
            3. Penerapan dalam Kehidupan Sehari-hari <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="misi6-kaitan"
            rows={3}
            value={answers.kaitanSehariHari}
            onChange={(e) => onChange({ ...answers, kaitanSehariHari: e.target.value })}
            placeholder="Contoh: Pemeriksaan MRI dan MCG/MEG di rumah sakit, penggunaan kompas navigasi, serta kendaraan listrik bertenaga surya."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label htmlFor="misi6-refleksi" className="block text-sm font-semibold text-slate-800 mb-1.5">
            4. Refleksi Diri: Hal Baru yang Kupahami &amp; Bagian yang Masih Ingin Kupelajari <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="misi6-refleksi"
            rows={2}
            value={answers.refleksiDiri}
            onChange={(e) => onChange({ ...answers, refleksiDiri: e.target.value })}
            placeholder="Tuliskan perasaan dan hal paling menarik yang kamu pelajari hari ini."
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
            <span>Lanjut ke Evaluasi Akhir (Misi 7)</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
