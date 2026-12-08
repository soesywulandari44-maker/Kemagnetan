import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { Stage1Answers } from '../../types/mission';
import { MascotPrompt } from '../MascotPrompt';

interface Stage1ProblemProps {
  answers: Stage1Answers;
  onChange: (updated: Stage1Answers) => void;
  onBack: () => void;
  onNext: () => void;
}

export const Stage1Problem: React.FC<Stage1ProblemProps> = ({
  answers,
  onChange,
  onBack,
  onNext,
}) => {
  const [error, setError] = useState('');
  const [mriErr, setMriErr] = useState(false);
  const [carErr, setCarErr] = useState(false);

  const handleNext = () => {
    if (answers.pertanyaanSiswa.trim().length < 8) {
      setError('Tuliskan minimal 1 pertanyaan penyelidikanmu sendiri (minimal 8 karakter).');
      return;
    }
    if (answers.hipotesisAwal.trim().length < 10) {
      setError('Tuliskan dugaan awal atau hipotesismu terhadap fenomena di atas.');
      return;
    }
    setError('');
    onNext();
  };

  return (
    <div className="space-y-6">
      <MascotPrompt
        stageTitle="Misi 1 · Temukan Masalah"
        message="Selamat datang di kasus pertamamu! Amati tiga fenomena nyata di bawah ini—mulai dari tubuh manusia, ruang radiologi rumah sakit, hingga bengkel sains SMPN 10 Jember—lalu rumuskan pertanyaan dan dugaan awalmu."
        tip="Perhatikan perbedaan antara zat besi di dalam darah dengan kunci baja di ruang MRI!"
      />

      {/* Contextual Everyday Cases */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
          <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
            {!mriErr ? (
              <img
                src="/src/assets/images/modern_mri_room_1796711291853.jpg"
                alt="Ruang pemeriksaan MRI rumah sakit modern yang terang dengan pemindai magnet silinder"
                referrerPolicy="no-referrer"
                onError={() => setMriErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-slate-500">
                Ilustrasi Ruang MRI Rumah Sakit
              </div>
            )}
          </div>
          <div className="p-5 flex-1">
            <p className="text-xs font-bold text-sky-700 mb-1">Kasus A · Kelistrikan &amp; Kemagnetan Medis</p>
            <h2 className="text-lg font-bold text-slate-900">
              Mengapa Tubuh Memancarkan Magnet &amp; Darah Aman di Ruang MRI?
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Di rumah sakit, dokter dapat merekam medan magnet alami dari detak jantung (MCG) dan
              aktivitas otak (MEG) tanpa menempelkan kabel ke kulit. Di sisi lain, saat pasien masuk
              mesin <strong>MRI (1,5–3 Tesla)</strong>, petugas melarang keras membawa kunci atau
              klip baja—padahal darah di dalam tubuh kita juga mengandung zat besi!
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
          <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
            {!carErr ? (
              <img
                src="/src/assets/images/solar_ev_prototype_1796711290991.jpg"
                alt="Prototipe mobil listrik bertenaga surya buatan siswa dengan panel surya dan motor kumparan tembaga"
                referrerPolicy="no-referrer"
                onError={() => setCarErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-slate-500">
                Prototipe Mobil Listrik Bertenaga Surya
              </div>
            )}
          </div>
          <div className="p-5 flex-1">
            <p className="text-xs font-bold text-amber-700 mb-1">Kasus B · Energi Alternatif &amp; Proyek Mobil Surya</p>
            <h2 className="text-lg font-bold text-slate-900">
              Bagaimana Cahaya Matahari Jember Menggerakkan Motor Magnetik?
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Tim IPA SMP Negeri 10 Jember sedang menyiapkan proyek prototipe mobil listrik
              bertenaga surya. Cahaya matahari diubah panel surya menjadi arus listrik, lalu arus
              tersebut mengalir ke kumparan di antara magnet motor sehingga roda berputar. Prinsip
              fisika yang menghubungkan listrik dan magnet di tubuh manusia ternyata juga bekerja di
              mobil ini!
            </p>
          </div>
        </div>
      </div>

      {/* Student Inquiry Form */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2">
          <Search className="w-5 h-5 text-sky-600" aria-hidden="true" />
          <h3 className="text-lg font-bold text-slate-900">Lembar Penyelidikan Awal Siswa</h3>
        </div>

        <div>
          <label htmlFor="misi1-tanya" className="block text-sm font-semibold text-slate-800 mb-1.5">
            1. Pertanyaan Penyelidikanmu <span className="text-rose-600">*</span>
          </label>
          <p className="text-xs text-slate-500 mb-2">
            Tuliskan pertanyaan ilmiah yang ingin kamu buktikan terkait kemagnetan tubuh, keselamatan
            MRI, atau mobil listrik tenaga surya.
          </p>
          <textarea
            id="misi1-tanya"
            rows={3}
            value={answers.pertanyaanSiswa}
            onChange={(e) => onChange({ ...answers, pertanyaanSiswa: e.target.value })}
            placeholder="Contoh: Mengapa jantung dan otak bisa menghasilkan medan magnet, dan mengapa kunci besi berbahaya di ruang MRI sedangkan darah kita aman?"
            className="w-full px-3.5 py-2.5 text-sm sm:text-base bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
          />
        </div>

        <div>
          <label htmlFor="misi1-hipotesis" className="block text-sm font-semibold text-slate-800 mb-1.5">
            2. Dugaan Awal (Hipotesis) <span className="text-rose-600">*</span>
          </label>
          <p className="text-xs text-slate-500 mb-2">
            Tuliskan jawaban sementara berdasarkan pengetahuanmu sebelum menguji Lab Maya.
          </p>
          <textarea
            id="misi1-hipotesis"
            rows={3}
            value={answers.hipotesisAwal}
            onChange={(e) => onChange({ ...answers, hipotesisAwal: e.target.value })}
            placeholder="Contoh: Menurut dugaan saya, medan magnet tubuh muncul karena aliran listrik di saraf/jantung, sedangkan zat besi di darah berbeda sifat kemagnetannya dengan baja."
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
            <span>Kembali</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors"
          >
            <span>Lanjut ke Misi 2</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
