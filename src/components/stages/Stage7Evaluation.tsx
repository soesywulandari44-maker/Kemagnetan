import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { LAB_CONFIG } from '../../config/labConfig';
import { Stage7Answers } from '../../types/mission';
import { MascotPrompt } from '../MascotPrompt';
import { soundFX } from '../../utils/sound';

interface Stage7EvaluationProps {
  answers: Stage7Answers;
  onChange: (updated: Stage7Answers) => void;
  onBack: () => void;
  onNext: () => void;
}

export const Stage7Evaluation: React.FC<Stage7EvaluationProps> = ({
  answers,
  onChange,
  onBack,
  onNext,
}) => {
  const [hints, setHints] = useState<Record<string, number>>({});
  const [error, setError] = useState('');

  const handleSelect = (qId: string, optionIdx: number) => {
    soundFX.playClick();
    onChange({
      ...answers,
      selectedOptions: { ...answers.selectedOptions, [qId]: optionIdx },
      submitted: false,
    });
  };

  const handleSubmit = () => {
    const allAnswered = LAB_CONFIG.soalEvaluasi.every(
      (q) => typeof answers.selectedOptions[q.id] === 'number'
    );
    if (!allAnswered) {
      setError('Jawab seluruh 5 soal evaluasi terlebih dahulu sebelum memeriksa skor.');
      return;
    }
    setError('');
    let correct = 0;
    LAB_CONFIG.soalEvaluasi.forEach((q) => {
      if (answers.selectedOptions[q.id] === q.jawabanIndex) correct++;
    });
    const score = Math.round((correct / LAB_CONFIG.soalEvaluasi.length) * 100);
    if (score >= 60) soundFX.playSuccess();
    else soundFX.playError();
    onChange({ ...answers, submitted: true, score });
  };

  const handleNext = () => {
    if (!answers.submitted) {
      setError('Klik "Periksa & Hitung Skor" terlebih dahulu agar nilai tercatat di LKPD.');
      return;
    }
    setError('');
    onNext();
  };

  return (
    <div className="space-y-6">
      <MascotPrompt
        stageTitle="Misi 7 · Evaluasi Akhir (Pertemuan 1–5)"
        message="Uji ketelitianmu sebagai Detektif Sains pada 5 soal kasus berikut. Setiap jawaban akan langsung disertai penjelasan ilmiah lengkap."
        tip="Manfaatkan Hint 1 atau Hint 2 jika ragu sebelum menekan Periksa Skor."
      />

      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">Soal Evaluasi Kompetensi IPA Kelas 9</h2>
          {answers.submitted && (
            <div className="font-mono tabular-nums text-base font-bold text-emerald-700">
              Skor Akhir: {answers.score} / 100
            </div>
          )}
        </div>

        <div className="space-y-5">
          {LAB_CONFIG.soalEvaluasi.map((q, idx) => {
            const chosen = answers.selectedOptions[q.id];
            const isCorrect = chosen === q.jawabanIndex;
            const hintLv = hints[q.id] || 0;

            return (
              <div key={q.id} className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-sky-700">{q.pertemuan}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setHints((prev) => ({
                        ...prev,
                        [q.id]: Math.min(2, (prev[q.id] || 0) + 1),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{hintLv === 0 ? 'Buka Hint 1' : hintLv === 1 ? 'Buka Hint 2' : 'Hint Terbuka'}</span>
                  </button>
                </div>

                <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                  {idx + 1}. {q.pertanyaan}
                </p>

                {hintLv >= 1 && (
                  <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p>
                      <strong>Hint 1:</strong> {q.hint1}
                    </p>
                    {hintLv >= 2 && (
                      <p className="mt-1">
                        <strong>Hint 2:</strong> {q.hint2}
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  {q.opsi.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSelect(q.id, optIdx)}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors flex items-start gap-3 ${
                          selected
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        <span className="font-mono font-bold shrink-0">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {answers.submitted && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                      isCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border-rose-200 text-rose-950'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div>
                      <p className="font-bold">
                        {isCorrect
                          ? 'Jawaban Benar!'
                          : `Kurang tepat — Kunci: ${String.fromCharCode(65 + q.jawabanIndex)}`}
                      </p>
                      <p className="mt-0.5 leading-relaxed">{q.penjelasan}</p>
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
              onClick={handleSubmit}
              className="px-5 py-2.5 text-sm font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-xl hover:bg-sky-100"
            >
              Periksa &amp; Hitung Skor
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700"
            >
              <span>Lihat Rekap &amp; Unduh PDF</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
