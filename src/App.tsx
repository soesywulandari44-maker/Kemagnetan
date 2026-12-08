/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { Stage0Identity } from './components/stages/Stage0Identity';
import { Stage1Problem } from './components/stages/Stage1Problem';
import { Stage2Concepts } from './components/stages/Stage2Concepts';
import { Stage3VirtualLab } from './components/stages/Stage3VirtualLab';
import { Stage4DataAnalysis } from './components/stages/Stage4DataAnalysis';
import { Stage5Engineering } from './components/stages/Stage5Engineering';
import { Stage6Conclusion } from './components/stages/Stage6Conclusion';
import { Stage7Evaluation } from './components/stages/Stage7Evaluation';
import { Stage8Recap } from './components/stages/Stage8Recap';
import { AppState } from './types/mission';
import { LAB_CONFIG } from './config/labConfig';
import { exportLkpdPdf } from './utils/pdfExport';
import { downloadStandaloneHtml } from './utils/standaloneHtmlExport';
import { soundFX } from './utils/sound';

const STORAGE_KEY = 'detektif_sains_biomagnetisme_smpn10_v1';
const BGM_SRC = '/assets/aistudio/Queen_-_We_Are_The_Champions__Karaoke_Version__bbfe767e.mp3';

function createInitialState(): AppState {
  const today = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  return {
    currentStage: 0,
    maxReachedStage: 0,
    points: 0,
    badges: [],
    identity: {
      nama: '',
      kelas: '9A',
      absen: '',
      tanggal: today,
    },
    stage1: {
      pertanyaanSiswa: '',
      hipotesisAwal: '',
    },
    stage2: {
      tabsVisited: ['p1'],
      classifications: {},
      checked: false,
      score: 0,
    },
    stage3: {
      variabelBebas: '',
      variabelTerikat: '',
      variabelKontrol: '',
      catatanLab: '',
      records: [],
    },
    stage4: {
      interpretasiPola: '',
      chartDataUrl: '',
    },
    stage5: {
      rangkaianSurya: 'seri',
      jenisMagnet: 'neodymium',
      ukuranRoda: 'sedang',
      sudutPanel: 15,
      simSpeedCmS: 0,
      simTested: false,
      alasanDesain: '',
      prediksiKinerja: '',
    },
    stage6: {
      evaluasiHipotesis: '',
      kesimpulanUtama: '',
      kaitanSehariHari: '',
      refleksiDiri: '',
    },
    stage7: {
      selectedOptions: {},
      submitted: false,
      score: 0,
    },
  };
}

function loadSavedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      identity: { ...base.identity, ...(parsed.identity || {}) },
      stage1: { ...base.stage1, ...(parsed.stage1 || {}) },
      stage2: { ...base.stage2, ...(parsed.stage2 || {}) },
      stage3: { ...base.stage3, ...(parsed.stage3 || {}) },
      stage4: { ...base.stage4, ...(parsed.stage4 || {}) },
      stage5: { ...base.stage5, ...(parsed.stage5 || {}) },
      stage6: { ...base.stage6, ...(parsed.stage6 || {}) },
      stage7: { ...base.stage7, ...(parsed.stage7 || {}) },
    };
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadSavedState());
  const [muted, setMuted] = useState(false);
  const [bgmUserPaused, setBgmUserPaused] = useState(false);
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [showTeacherGuide, setShowTeacherGuide] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [missionBanner, setMissionBanner] = useState('');
  const bgmRef = useRef<HTMLAudioElement | null>(null);

  const bgmActive = state.currentStage >= 1;

  // Auto-save to localStorage safely
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  // Apply font scale variable
  useEffect(() => {
    document.documentElement.style.setProperty('--scale-font', fontScale.toFixed(2));
  }, [fontScale]);

  // Sync background music volume, mute, and playback state
  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return;
    audio.volume = 0.28;
    audio.muted = muted;

    if (bgmActive && !bgmUserPaused && !muted) {
      audio
        .play()
        .then(() => setBgmPlaying(true))
        .catch(() => setBgmPlaying(false));
    } else {
      audio.pause();
      if (!bgmActive) {
        audio.currentTime = 0;
      }
      setBgmPlaying(false);
    }
  }, [bgmActive, bgmUserPaused, muted]);

  const startBgmIfAllowed = () => {
    const audio = bgmRef.current;
    if (!audio || muted || bgmUserPaused) return;
    audio.volume = 0.28;
    audio.muted = muted;
    audio
      .play()
      .then(() => setBgmPlaying(true))
      .catch(() => {});
  };

  const advanceToStage = (nextStage: number, badgeId?: string, rewardPoints = 50) => {
    soundFX.playSuccess();
    if (nextStage >= 1) {
      startBgmIfAllowed();
    }
    setState((prev) => {
      const hasBadge = badgeId ? prev.badges.includes(badgeId) : true;
      const newBadges = badgeId && !hasBadge ? [...prev.badges, badgeId] : prev.badges;
      const addedPoints = badgeId && !hasBadge ? rewardPoints : 0;
      return {
        ...prev,
        currentStage: nextStage,
        maxReachedStage: Math.max(prev.maxReachedStage, nextStage),
        badges: newBadges,
        points: prev.points + addedPoints,
      };
    });

    if (badgeId) {
      const badgeObj = LAB_CONFIG.lencanaMisi.find((b) => b.id === badgeId);
      if (badgeObj) {
        setMissionBanner(`Lencana Baru Terbuka: ${badgeObj.judul} (+${rewardPoints} Poin)`);
        setTimeout(() => setMissionBanner(''), 3500);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStage = (stage: number) => {
    if (stage <= state.maxReachedStage) {
      soundFX.playClick();
      if (stage >= 1) {
        startBgmIfAllowed();
      }
      setState((prev) => ({ ...prev, currentStage: stage }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundFX.muted = nextMuted;
  };

  const handleToggleBgm = () => {
    const audio = bgmRef.current;
    if (!audio) return;
    if (bgmPlaying && !bgmUserPaused) {
      setBgmUserPaused(true);
      audio.pause();
      setBgmPlaying(false);
    } else {
      setBgmUserPaused(false);
      if (!muted) {
        audio.volume = 0.28;
        audio
          .play()
          .then(() => setBgmPlaying(true))
          .catch(() => {});
      }
    }
  };

  const handleChangeFontScale = (delta: number) => {
    setFontScale((prev) => Math.min(1.25, Math.max(0.85, Number((prev + delta).toFixed(2)))));
  };

  const handleConfirmReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    if (bgmRef.current) {
      bgmRef.current.pause();
      bgmRef.current.currentTime = 0;
    }
    setBgmPlaying(false);
    setBgmUserPaused(false);
    setState(createInitialState());
    setShowResetModal(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const canDownloadPdf =
    Boolean(state.identity.nama.trim()) &&
    state.stage3.records.length >= 3 &&
    state.stage7.submitted;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <audio
        ref={bgmRef}
        src={BGM_SRC}
        loop
        preload="auto"
        onPlay={() => setBgmPlaying(true)}
        onPause={() => setBgmPlaying(false)}
      />

      <TopBar
        currentStage={state.currentStage}
        maxReachedStage={state.maxReachedStage}
        points={state.points}
        muted={muted}
        bgmActive={bgmActive}
        bgmPlaying={bgmPlaying}
        fontScale={fontScale}
        canDownloadPdf={canDownloadPdf}
        onSelectStage={handleSelectStage}
        onToggleMute={handleToggleMute}
        onToggleBgm={handleToggleBgm}
        onChangeFontScale={handleChangeFontScale}
        onOpenTeacherGuide={() => setShowTeacherGuide(true)}
        onRequestReset={() => setShowResetModal(true)}
        onDownloadPdf={() => exportLkpdPdf(state)}
      />

      {missionBanner && (
        <div
          role="status"
          aria-live="polite"
          className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-4"
        >
          <div className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold text-center shadow-sm">
            {missionBanner}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {state.currentStage === 0 && (
          <Stage0Identity
            identity={state.identity}
            onChange={(identity) => setState((prev) => ({ ...prev, identity }))}
            onNext={() => advanceToStage(1, undefined, 20)}
          />
        )}

        {state.currentStage === 1 && (
          <Stage1Problem
            answers={state.stage1}
            onChange={(stage1) => setState((prev) => ({ ...prev, stage1 }))}
            onBack={() => handleSelectStage(0)}
            onNext={() => advanceToStage(2, 'm1', 50)}
          />
        )}

        {state.currentStage === 2 && (
          <Stage2Concepts
            answers={state.stage2}
            onChange={(stage2) => setState((prev) => ({ ...prev, stage2 }))}
            onBack={() => handleSelectStage(1)}
            onNext={() => advanceToStage(3, 'm2', 60)}
          />
        )}

        {state.currentStage === 3 && (
          <Stage3VirtualLab
            answers={state.stage3}
            onChange={(stage3) => setState((prev) => ({ ...prev, stage3 }))}
            onBack={() => handleSelectStage(2)}
            onNext={() => advanceToStage(4, 'm3', 80)}
          />
        )}

        {state.currentStage === 4 && (
          <Stage4DataAnalysis
            records={state.stage3.records}
            answers={state.stage4}
            onChange={(stage4) => setState((prev) => ({ ...prev, stage4 }))}
            onBack={() => handleSelectStage(3)}
            onNext={() => advanceToStage(5, 'm4', 60)}
          />
        )}

        {state.currentStage === 5 && (
          <Stage5Engineering
            answers={state.stage5}
            onChange={(stage5) => setState((prev) => ({ ...prev, stage5 }))}
            onBack={() => handleSelectStage(4)}
            onNext={() => advanceToStage(6, 'm5', 70)}
          />
        )}

        {state.currentStage === 6 && (
          <Stage6Conclusion
            initialHypothesis={state.stage1.hipotesisAwal}
            answers={state.stage6}
            onChange={(stage6) => setState((prev) => ({ ...prev, stage6 }))}
            onBack={() => handleSelectStage(5)}
            onNext={() => advanceToStage(7, 'm6', 50)}
          />
        )}

        {state.currentStage === 7 && (
          <Stage7Evaluation
            answers={state.stage7}
            onChange={(stage7) => setState((prev) => ({ ...prev, stage7 }))}
            onBack={() => handleSelectStage(6)}
            onNext={() => advanceToStage(8, 'm7', 80)}
          />
        )}

        {state.currentStage === 8 && (
          <Stage8Recap
            state={state}
            onDownloadPdf={() => exportLkpdPdf(state)}
            onDownloadHtml={downloadStandaloneHtml}
            onBack={() => handleSelectStage(7)}
            onRequestReset={() => setShowResetModal(true)}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {LAB_CONFIG.identitas.sekolah} · {LAB_CONFIG.identitas.mataPelajaran} ({LAB_CONFIG.identitas.jenjang})
          </span>
          <span>
            Media Pembelajaran Interaktif STEM + Lab Maya · Penyimpanan Otomatis Lokal Aktif
          </span>
        </div>
      </footer>

      <TeacherGuideModal
        open={showTeacherGuide}
        onClose={() => setShowTeacherGuide(false)}
        onDownloadStandaloneHtml={downloadStandaloneHtml}
      />

      <ConfirmResetModal
        open={showResetModal}
        onCancel={() => setShowResetModal(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
