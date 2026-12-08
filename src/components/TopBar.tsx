import React from 'react';
import { BookOpen, RotateCcw, Volume2, VolumeX, Download, Music } from 'lucide-react';
import { LAB_CONFIG } from '../config/labConfig';

interface TopBarProps {
  currentStage: number;
  maxReachedStage: number;
  points: number;
  muted: boolean;
  bgmActive: boolean;
  bgmPlaying: boolean;
  fontScale: number;
  canDownloadPdf: boolean;
  onSelectStage: (stage: number) => void;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onChangeFontScale: (delta: number) => void;
  onOpenTeacherGuide: () => void;
  onRequestReset: () => void;
  onDownloadPdf: () => void;
}

const STAGE_LABELS = [
  { id: 0, short: '0. Identitas' },
  { id: 1, short: '1. Masalah' },
  { id: 2, short: '2. Konsep' },
  { id: 3, short: '3. Lab Maya' },
  { id: 4, short: '4. Olah Data' },
  { id: 5, short: '5. Mobil Surya' },
  { id: 6, short: '6. Simpulan' },
  { id: 7, short: '7. Evaluasi' },
  { id: 8, short: '8. Rekap PDF' },
];

export const TopBar: React.FC<TopBarProps> = ({
  currentStage,
  maxReachedStage,
  points,
  muted,
  bgmActive,
  bgmPlaying,
  fontScale,
  canDownloadPdf,
  onSelectStage,
  onToggleMute,
  onToggleBgm,
  onChangeFontScale,
  onOpenTeacherGuide,
  onRequestReset,
  onDownloadPdf,
}) => {
  return (
    <div className="bg-white border-b border-slate-200">
      {/* Three-Zone Top Bar Contract */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectStage(0)}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors text-left"
        >
          Detektif Sains
        </button>

        <nav
          aria-label="Navigasi Cepat Misi"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {[
            { label: 'Identitas', target: 0 },
            { label: 'Konsep', target: 2 },
            { label: 'Lab Maya', target: 3 },
            { label: 'Mobil Surya', target: 5 },
            { label: 'Rekap', target: 8 },
          ].map((item) => {
            const unlocked = item.target <= maxReachedStage;
            const active = currentStage === item.target;
            return (
              <button
                key={item.target}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectStage(item.target)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  active
                    ? 'border-sky-600 text-sky-700 font-semibold'
                    : unlocked
                    ? 'border-transparent hover:text-slate-900 hover:border-slate-300'
                    : 'border-transparent text-slate-300 cursor-not-allowed'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={canDownloadPdf ? onDownloadPdf : () => onSelectStage(Math.min(8, maxReachedStage))}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{canDownloadPdf ? 'Unduh PDF' : 'Misi Aktif'}</span>
          </button>
        </div>
      </header>

      {/* Workspace Toolbar & Mission Stepper */}
      <div className="bg-slate-50 border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Clean unboxed metadata + progress bar */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{LAB_CONFIG.identitas.sekolah}</span>
            <span aria-hidden="true">·</span>
            <span>{LAB_CONFIG.identitas.jenjang}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums font-medium text-sky-700">
              Progres {currentStage + 1}/9
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums font-semibold text-amber-700">
              {points} Poin
            </span>
          </div>

          {/* Accessibility & Teacher Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden"
              role="group"
              aria-label="Pengaturan Ukuran Huruf"
            >
              <button
                type="button"
                onClick={() => onChangeFontScale(-0.08)}
                disabled={fontScale <= 0.85}
                aria-label="Perkecil ukuran huruf"
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 whitespace-nowrap"
              >
                A-
              </button>
              <span className="px-2 text-xs font-mono tabular-nums text-slate-500 border-x border-slate-200">
                {Math.round(fontScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => onChangeFontScale(0.08)}
                disabled={fontScale >= 1.25}
                aria-label="Perbesar ukuran huruf"
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 whitespace-nowrap"
              >
                A+
              </button>
            </div>

            {bgmActive && (
              <button
                type="button"
                onClick={onToggleBgm}
                aria-label={bgmPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  bgmPlaying && !muted
                    ? 'text-sky-800 bg-sky-50 border-sky-200 hover:bg-sky-100'
                    : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Music className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{bgmPlaying && !muted ? 'Musik: Putar' : 'Musik: Jeda'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Aktifkan suara dan musik' : 'Bisukan suara dan musik'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" aria-hidden="true" /> : <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{muted ? 'Suara Mati' : 'Suara Aktif'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTeacherGuide}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Panduan Guru</span>
            </button>

            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mulai Ulang</span>
            </button>
          </div>
        </div>

        {/* Mission Stepper Strip */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Peta Misi Pembelajaran">
            {STAGE_LABELS.map((step) => {
              const isActive = currentStage === step.id;
              const isUnlocked = step.id <= maxReachedStage;
              const isCompleted = step.id < maxReachedStage;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  disabled={!isUnlocked}
                  onClick={() => onSelectStage(step.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                    isActive
                      ? 'bg-sky-600 text-white border-sky-600'
                      : isCompleted
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      : isUnlocked
                      ? 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100'
                      : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  }`}
                >
                  {step.short}
                </button>
              );
            })}
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1.5">
            <div
              className="h-full bg-sky-600 transition-all duration-300"
              style={{ width: `${Math.round(((currentStage + 1) / 9) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
