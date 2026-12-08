import React from 'react';
import { Award, BookMarked, Download, FileCode2, RotateCcw } from 'lucide-react';
import { LAB_CONFIG } from '../../config/labConfig';
import { AppState } from '../../types/mission';
import { MascotPrompt } from '../MascotPrompt';

interface Stage8RecapProps {
  state: AppState;
  onDownloadPdf: () => void;
  onDownloadHtml: () => void;
  onBack: () => void;
  onRequestReset: () => void;
}

function getLevelInfo(points: number) {
  if (points >= 420) return { level: 'Level 4 · Detektif Sains Utama', next: 'Peringkat Tertinggi Tercapai' };
  if (points >= 280) return { level: 'Level 3 · Peneliti Madya', next: 'Selesaikan semua misi untuk Level 4' };
  if (points >= 150) return { level: 'Level 2 · Asisten Lab Muda', next: 'Kumpulkan 280 poin untuk Level 3' };
  return { level: 'Level 1 · Detektif Pemula', next: 'Kumpulkan 150 poin untuk Level 2' };
}

export const Stage8Recap: React.FC<Stage8RecapProps> = ({
  state,
  onDownloadPdf,
  onDownloadHtml,
  onBack,
  onRequestReset,
}) => {
  const levelInfo = getLevelInfo(state.points);
  const canExport =
    Boolean(state.identity.nama.trim()) &&
    state.stage3.records.length >= 3 &&
    state.stage7.submitted;

  return (
    <div className="space-y-6">
      <MascotPrompt
        stageTitle="Tahap 8 · Rekap Misi, Lencana & Ekspor PDF"
        message={`Kerja hebat, ${state.identity.nama || 'Detektif Sains'}! Seluruh penyelidikanmu dari listrik statis, biomagnetisme tubuh, MRI, hingga mobil surya telah terekam lengkap dan siap diunduh sebagai PDF LKPD.`}
      />

      {/* Summary Hero Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-bold text-sky-700">{LAB_CONFIG.identitas.sekolah}</p>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {state.identity.nama || 'Siswa'} · Kelas {state.identity.kelas} (Absen {state.identity.absen || '-'})
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {levelInfo.level} · <span className="font-mono tabular-nums font-semibold">{state.points} Poin</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!canExport}
              onClick={onDownloadPdf}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 rounded-xl transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Unduh Laporan LKPD (PDF)</span>
            </button>

            <button
              type="button"
              onClick={onDownloadHtml}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
            >
              <FileCode2 className="w-4 h-4" aria-hidden="true" />
              <span>Unduh Versi HTML Mandiri</span>
            </button>
          </div>
        </div>

        {/* Scores & Records KPI */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Klasifikasi Konsep</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {state.stage2.score} / 100
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Data Lab Maya</p>
            <p className="text-xl font-bold font-mono tabular-nums text-sky-700 mt-0.5">
              {state.stage3.records.length} percobaan
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Uji Mobil Surya</p>
            <p className="text-xl font-bold font-mono tabular-nums text-amber-700 mt-0.5">
              {state.stage5.simSpeedCmS} cm/s
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Evaluasi Akhir</p>
            <p className="text-xl font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
              {state.stage7.score} / 100
            </p>
          </div>
        </div>

        {/* Badges Grid */}
        <div>
          <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-600" aria-hidden="true" />
            <span>Koleksi Lencana Detektif Sains ({state.badges.length} / {LAB_CONFIG.lencanaMisi.length})</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {LAB_CONFIG.lencanaMisi.map((badge) => {
              const unlocked = state.badges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-xl border ${
                    unlocked
                      ? 'bg-amber-50 border-amber-200 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <p className="text-xs font-bold">{unlocked ? 'Terbuka' : 'Terkunci'}</p>
                  <p className="text-sm font-bold mt-0.5">{badge.judul}</p>
                  <p className="text-xs mt-1 opacity-85">{badge.syarat}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Fakta Sains & Sumber Rujukan */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <BookMarked className="w-5 h-5 text-sky-600" aria-hidden="true" />
          <span>Fakta Sains &amp; Sumber Rujukan Resmi</span>
        </h3>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
          {LAB_CONFIG.sumberRujukan.map((ref, idx) => (
            <li key={idx}>{ref}</li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
        >
          Kembali ke Evaluasi
        </button>

        <button
          type="button"
          onClick={onRequestReset}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Mulai Ulang Sesi Baru</span>
        </button>
      </div>
    </div>
  );
};
