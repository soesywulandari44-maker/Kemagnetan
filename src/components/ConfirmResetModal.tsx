import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmResetModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmResetModal: React.FC<ConfirmResetModalProps> = ({
  open,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-dialog-title"
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="reset-dialog-title" className="text-lg font-bold text-slate-900">
              Mulai Ulang LKPD?
            </h2>
            <p className="text-xs text-slate-500">Tindakan ini akan menghapus seluruh jawaban tersimpan.</p>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          Apakah kamu yakin ingin menghapus seluruh data identitas, rekaman Lab Maya, dan jawaban
          yang tersimpan untuk memulai sesi baru dari awal?
        </p>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl"
          >
            Ya, Mulai Ulang
          </button>
        </div>
      </div>
    </div>
  );
};
