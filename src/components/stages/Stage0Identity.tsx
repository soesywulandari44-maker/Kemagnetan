import React, { useState } from 'react';
import { ArrowRight, Atom } from 'lucide-react';
import { LAB_CONFIG } from '../../config/labConfig';
import { StudentIdentity } from '../../types/mission';

interface Stage0IdentityProps {
  identity: StudentIdentity;
  onChange: (updated: StudentIdentity) => void;
  onNext: () => void;
}

export const Stage0Identity: React.FC<Stage0IdentityProps> = ({
  identity,
  onChange,
  onNext,
}) => {
  const [error, setError] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);

  const handleStart = () => {
    if (!identity.nama.trim()) {
      setError('Tuliskan nama lengkapmu terlebih dahulu agar tercatat di laporan LKPD PDF.');
      return;
    }
    if (!identity.kelas.trim()) {
      setError('Pilih atau ketik kelasmu terlebih dahulu (contoh: 9A).');
      return;
    }
    if (!identity.absen.trim()) {
      setError('Isi nomor absenmu agar identitas detektif lengkap.');
      return;
    }
    setError('');
    onNext();
  };

  return (
    <div className="space-y-8">
      {/* Balanced 2-Column Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 mb-3">
              <span className="font-semibold text-sky-700">{LAB_CONFIG.identitas.sekolah}</span>
              <span aria-hidden="true">·</span>
              <span>{LAB_CONFIG.identitas.jenjang}</span>
              <span aria-hidden="true">·</span>
              <span>{LAB_CONFIG.identitas.durasi}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {LAB_CONFIG.identitas.judulAplikasi}
            </h1>

            <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
              {LAB_CONFIG.identitas.fokusUtama}. Bergabunglah bersama{' '}
              <strong className="text-slate-900">{LAB_CONFIG.identitas.maskotNama}</strong> untuk
              memecahkan misteri listrik dan magnet dari dalam sel saraf, jantung, ruang MRI rumah
              sakit, hingga merancang prototipe mobil listrik bertenaga surya.
            </p>
          </div>

          {/* Student Identity Inputs (No <form> tag per specification) */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              01. Isi Identitas Detektif Sains
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="input-nama" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap Siswa <span className="text-rose-600">*</span>
                </label>
                <input
                  id="input-nama"
                  type="text"
                  value={identity.nama}
                  onChange={(e) => onChange({ ...identity, nama: e.target.value })}
                  placeholder="Contoh: Ahmad Rasyid"
                  className="w-full px-3.5 py-2.5 text-sm sm:text-base bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                />
              </div>

              <div>
                <label htmlFor="input-kelas" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Kelas <span className="text-rose-600">*</span>
                </label>
                <select
                  id="input-kelas"
                  value={identity.kelas}
                  onChange={(e) => onChange({ ...identity, kelas: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm sm:text-base bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                >
                  {['9A', '9B', '9C', '9D', '9E', '9F', '9G', '9H'].map((k) => (
                    <option key={k} value={k}>
                      Kelas {k}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="input-absen" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Nomor Absen <span className="text-rose-600">*</span>
                </label>
                <input
                  id="input-absen"
                  type="number"
                  min={1}
                  max={45}
                  value={identity.absen}
                  onChange={(e) => onChange({ ...identity, absen: e.target.value })}
                  placeholder="Contoh: 14"
                  className="w-full px-3.5 py-2.5 text-sm sm:text-base bg-white border border-slate-300 rounded-lg text-slate-900 font-mono tabular-nums focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                />
              </div>

              <div>
                <label htmlFor="input-tanggal" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Tanggal Pelaksanaan
                </label>
                <input
                  id="input-tanggal"
                  type="text"
                  readOnly
                  value={identity.tanggal}
                  className="w-full px-3.5 py-2.5 text-sm sm:text-base bg-slate-100 border border-slate-200 rounded-lg text-slate-600 font-mono tabular-nums"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-3 text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2">
                {error}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                Seluruh jawaban tersimpan otomatis di peramban dan dapat diunduh sebagai PDF.
              </p>
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap"
              >
                <span>Mulai Misi 1</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Hero Visual */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
          <div className="relative flex-1 min-h-[260px] bg-slate-100">
            {!heroImgError ? (
              <img
                src="/src/assets/images/biomagnetic_human_model_1796711291136.jpg"
                alt="Model 3D anatomi transparan menunjukkan jalur arus saraf, jantung, dan jarum kompas biomagnetik"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-sky-50 to-slate-100">
                <Atom className="w-16 h-16 text-sky-600 mb-3" aria-hidden="true" />
                <p className="font-bold text-slate-800">Model Biomagnetik Tubuh Manusia</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/85 via-slate-900/50 to-transparent p-5 text-white">
              <p className="text-xs font-medium text-sky-200">Lab Maya IPA Terpadu</p>
              <p className="text-sm sm:text-base font-bold mt-0.5">
                Dari Impuls Saraf (-70 mV) &amp; Medan Jantung (~50 pT) ke Teknologi MRI &amp; Mobil Surya
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width 5-Pertemuan Learning Objectives Strip */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Peta Tujuan Pembelajaran (Pertemuan 1–5 · Kurikulum Merdeka Fase D)
          </h2>
          <span className="text-xs font-medium text-slate-500">Topik: {LAB_CONFIG.identitas.topik}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {LAB_CONFIG.tujuanPembelajaran.map((tp) => (
            <div
              key={tp.pertemuan}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-bold text-sky-700 mb-1">{tp.pertemuan}</p>
                <p className="text-sm font-medium text-slate-900 leading-snug">{tp.teks}</p>
              </div>
              <p className="mt-3 pt-2.5 border-t border-slate-200 text-xs text-slate-600">
                Kaitan Lab: {tp.kaitanBiomagnetik}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
