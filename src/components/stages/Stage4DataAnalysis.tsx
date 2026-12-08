import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3 } from 'lucide-react';
import { DataSimulasiRow, Stage4Answers } from '../../types/mission';
import { MascotPrompt } from '../MascotPrompt';

interface Stage4DataAnalysisProps {
  records: DataSimulasiRow[];
  answers: Stage4Answers;
  onChange: (updated: Stage4Answers) => void;
  onBack: () => void;
  onNext: () => void;
}

export const Stage4DataAnalysis: React.FC<Stage4DataAnalysisProps> = ({
  records,
  answers,
  onChange,
  onBack,
  onNext,
}) => {
  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [error, setError] = useState('');

  // Determine dominant mode in records for clean plotting
  const primaryMode = records[0]?.mode || 'biomagnetism';
  const filtered = records.filter((r) => r.mode === primaryMode);
  const sorted = [...filtered].sort((a, b) => a.xNumeric - b.xNumeric);

  const values = sorted.map((r) => r.outputNumeric);
  const avg = values.length
    ? Number((values.reduce((acc, v) => acc + v, 0) / values.length).toFixed(3))
    : 0;
  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values) : 0;
  const unit = sorted[0]?.outputUnit || 'pT';
  const xAxisTitle = sorted[0]?.xLabel || 'Variabel Bebas';
  const yAxisTitle = `${sorted[0]?.outputLabel || 'Hasil'} (${unit})`;

  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const padL = 74;
    const padR = 32;
    const padT = 38;
    const padB = 54;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Chart Title
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Grafik Hubungan ${xAxisTitle} terhadap ${yAxisTitle} — DATA SIMULASI`, padL, 22);

    // Plot Box
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(padL, padT, plotW, plotH);

    if (sorted.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = '13px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Belum ada data simulasi untuk digambar.', w / 2, h / 2);
      return;
    }

    const xVals = sorted.map((r) => r.xNumeric);
    const minX = Math.min(...xVals);
    const maxX = Math.max(...xVals);
    const xSpan = maxX - minX || 1;
    const yMaxCeil = Math.max(maxVal * 1.15, 0.001);

    // Horizontal gridlines & Y ticks
    ctx.font = '11px "IBM Plex Mono", monospace';
    for (let i = 0; i <= 4; i++) {
      const ratio = i / 4;
      const y = padT + plotH - ratio * plotH;
      const tickVal = (ratio * yMaxCeil).toFixed(2);
      ctx.strokeStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.textAlign = 'right';
      ctx.fillText(tickVal, padL - 8, y + 4);
    }

    // Plot Line & Points
    const coords = sorted.map((pt, idx) => {
      const x =
        sorted.length === 1
          ? padL + plotW / 2
          : maxX === minX
          ? padL + (idx / (sorted.length - 1)) * plotW
          : padL + ((pt.xNumeric - minX) / xSpan) * plotW;
      const y = padT + plotH - (pt.outputNumeric / yMaxCeil) * plotH;
      return { x, y, pt };
    });

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    coords.forEach((c, idx) => {
      if (idx === 0) ctx.moveTo(c.x, c.y);
      else ctx.lineTo(c.x, c.y);
    });
    ctx.stroke();

    coords.forEach((c) => {
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Data label
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${c.pt.outputNumeric}`, c.x, Math.max(padT + 14, c.y - 10));

      // X-axis tick label
      ctx.fillStyle = '#475569';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText(`${c.pt.xNumeric}`, c.x, padT + plotH + 18);
    });

    // Axis Titles
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 12px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(xAxisTitle, padL + plotW / 2, h - 12);

    ctx.save();
    ctx.translate(18, padT + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yAxisTitle, 0, 0);
    ctx.restore();

    // Save PNG for PDF export
    const url = canvas.toDataURL('image/png');
    if (url !== answers.chartDataUrl) {
      onChange({ ...answers, chartDataUrl: url });
    }
  }, [records, sorted, maxVal, xAxisTitle, yAxisTitle, answers, onChange]);

  const handleNext = () => {
    if (answers.interpretasiPola.trim().length < 15) {
      setError('Tuliskan interpretasi pola grafik berdasarkan data simulasi di atas (minimal 15 karakter).');
      return;
    }
    setError('');
    onNext();
  };

  return (
    <div className="space-y-6">
      <MascotPrompt
        stageTitle="Misi 4 · Olah Data & Grafik Matematika"
        message="Data eksperimenmu di Misi 3 telah dihitung dan digambarkan menjadi grafik otomatis di bawah ini. Amati kecenderungan kurvanya dan jelaskan makna fisika di baliknya!"
        tip="Perhatikan apakah grafik naik (berbanding lurus) atau turun melengkung (berbanding terbalik) saat variabel bebas bertambah."
      />

      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-sky-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">
              Visualisasi Grafik &amp; Statistik Data Simulasi
            </h2>
          </div>
          <span className="text-xs font-semibold text-rose-700">Label: Data Simulasi</span>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Jumlah Percobaan</p>
            <p className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {sorted.length} titik
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Nilai Minimum</p>
            <p className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {minVal} {unit}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Nilai Maksimum</p>
            <p className="text-lg font-bold font-mono tabular-nums text-sky-700 mt-0.5">
              {maxVal} {unit}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Rata-Rata</p>
            <p className="text-lg font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
              {avg} {unit}
            </p>
          </div>
        </div>

        {/* Canvas Graph */}
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white p-2">
          <canvas
            ref={chartCanvasRef}
            width={720}
            height={320}
            aria-label="Grafik hasil pengolahan data simulasi"
            className="w-full h-auto block"
          />
        </div>

        {/* Interpretation Question */}
        <div>
          <label htmlFor="misi4-interpretasi" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Interpretasi Pola Grafik &amp; Perhitungan Matematis <span className="text-rose-600">*</span>
          </label>
          <p className="text-xs text-slate-500 mb-2">
            Jelaskan hubungan antara variabel bebas dan variabel terikat pada grafikmu (misal: saat
            jarak sensor diperbesar 2 kali, bagaimana perubahan medan magnet B?).
          </p>
          <textarea
            id="misi4-interpretasi"
            rows={4}
            value={answers.interpretasiPola}
            onChange={(e) => onChange({ ...answers, interpretasiPola: e.target.value })}
            placeholder="Contoh: Berdasarkan grafik data simulasi, semakin jauh jarak sensor dari jantung (r bertambah), kuat medan magnet (B) semakin kecil secara berbanding terbalik (B ∝ 1/r)."
            className="w-full px-3.5 py-2.5 text-sm sm:text-base bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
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
            <span>Kembali ke Lab Maya</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700"
          >
            <span>Lanjut ke Rekayasa (Misi 5)</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
