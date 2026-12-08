import React from 'react';
import { Download, X } from 'lucide-react';
import { LAB_CONFIG } from '../config/labConfig';

interface TeacherGuideModalProps {
  open: boolean;
  onClose: () => void;
  onDownloadStandaloneHtml: () => void;
}

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({
  open,
  onClose,
  onDownloadStandaloneHtml,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-guide-title"
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold text-sky-700">{LAB_CONFIG.identitas.sekolah}</p>
            <h2 id="teacher-guide-title" className="text-xl font-bold text-slate-900">
              Panduan Singkat Guru &amp; Langkah 0 Desain STEM
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan guru"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
          <div>
            <h3 className="font-bold text-slate-900 mb-1">1. Cara Mengubah Konten &amp; Parameter Simulasi</h3>
            <p>
              Seluruh teks tujuan pembelajaran, rumus/konstanta simulasi (<code className="font-mono bg-slate-100 px-1 rounded">LAB_CONFIG.simulasi</code>),
              kartu materi Pertemuan 1–5, dan soal evaluasi berada di satu objek konfigurasi terpusat pada{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">src/config/labConfig.ts</code>. Guru cukup mengedit nilai di file tersebut.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">2. Membagikan ke Siswa (Online / Offline)</h3>
            <p>
              Siswa dapat langsung mengerjakan misi melalui tautan aplikasi ini di HP maupun laptop. Untuk pembelajaran tanpa koneksi stabil, klik tombol di bawah ini untuk mengunduh versi satu file <code className="font-mono bg-slate-100 px-1 rounded">.html</code> mandiri yang dapat dibagikan lewat Google Classroom atau WhatsApp grup kelas.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">3. Pengumpulan Tugas</h3>
            <p>
              Setelah menyelesaikan Misi 0–7, siswa mengunduh berkas PDF otomatis bernama{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">LKPD_KelistrikanKemagnetan_[NamaSiswa].pdf</code> yang memuat identitas, jawaban tertulis, tabel data berlabel Data Simulasi, gambar grafik Canvas, skor evaluasi, dan lencana.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onDownloadStandaloneHtml}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Unduh File HTML Mandiri</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
