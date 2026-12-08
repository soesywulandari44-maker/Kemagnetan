import React, { useState } from 'react';
import { Compass } from 'lucide-react';

interface MascotPromptProps {
  stageTitle: string;
  message: string;
  tip?: string;
}

export const MascotPrompt: React.FC<MascotPromptProps> = ({ stageTitle, message, tip }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      aria-label="Petunjuk Detektif Sains"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4"
    >
      <div className="w-20 h-20 rounded-xl overflow-hidden bg-sky-50 border border-slate-200 shrink-0 flex items-center justify-center">
        {!imgError ? (
          <img
            src="/src/assets/images/detective_science_kit_1796711290186.jpg"
            alt="Perlengkapan 3D Tim Detektif Sains"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <Compass className="w-9 h-9 text-sky-600" aria-hidden="true" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
          <span className="font-semibold text-sky-700">Tim Detektif Sains</span>
          <span aria-hidden="true">·</span>
          <span>{stageTitle}</span>
        </div>
        <p className="text-sm sm:text-base text-slate-800 leading-relaxed">{message}</p>
        {tip && (
          <p className="mt-1.5 text-xs sm:text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
            <strong>Petunjuk:</strong> {tip}
          </p>
        )}
      </div>
    </section>
  );
};
