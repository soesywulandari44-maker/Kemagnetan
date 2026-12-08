import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  PlusCircle,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { LAB_CONFIG } from '../../config/labConfig';
import { DataSimulasiRow, LabMode, Stage3Answers } from '../../types/mission';
import { MascotPrompt } from '../MascotPrompt';
import { soundFX } from '../../utils/sound';

interface Stage3VirtualLabProps {
  answers: Stage3Answers;
  onChange: (updated: Stage3Answers) => void;
  onBack: () => void;
  onNext: () => void;
}

type OrganKey = 'jantung' | 'otak' | 'otot';

export const Stage3VirtualLab: React.FC<Stage3VirtualLabProps> = ({
  answers,
  onChange,
  onBack,
  onNext,
}) => {
  const [mode, setMode] = useState<LabMode>('biomagnetism');
  const [isPlaying, setIsPlaying] = useState(true);

  // Mode 1: Biomagnetism parameters
  const [organ, setOrgan] = useState<OrganKey>('jantung');
  const [arusMa, setArusMa] = useState<number>(LAB_CONFIG.simulasi.rentangArus.defaultVal);
  const [jarakCm, setJarakCm] = useState<number>(LAB_CONFIG.simulasi.rentangJarak.defaultVal);
  const [shieldedRoom, setShieldedRoom] = useState<boolean>(true);

  // Mode 2: MRI & Faraday parameters
  const [bendaIdx, setBendaIdx] = useState<number>(0);
  const [medanMriT, setMedanMriT] = useState<number>(1.5);
  const [coilSpeed, setCoilSpeed] = useState<number>(4);

  // Mode 3: Solar EV parameters
  const [irradiance, setIrradiance] = useState<number>(800);
  const [magnetB, setMagnetB] = useState<number>(0.5);
  const [arrayWiring, setArrayWiring] = useState<'seri' | 'paralel'>('seri');

  const [recordNote, setRecordNote] = useState('');
  const [flashMsg, setFlashMsg] = useState('');
  const [error, setError] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animPhaseRef = useRef<number>(0);

  // Scientific calculation: Biot-Savart biomagnetic model
  const organInfo = LAB_CONFIG.simulasi.organBiomagnetik[organ];
  const calcBiomagneticPT = (org: OrganKey, iMa: number, rCm: number): number => {
    const alpha = LAB_CONFIG.simulasi.organBiomagnetik[org].faktorAlpha;
    const iAmp = iMa * 1e-3;
    const rMeter = rCm * 1e-2;
    const bTesla = (LAB_CONFIG.simulasi.mu0 * iAmp * alpha) / (2 * Math.PI * rMeter);
    return Number((bTesla * 1e12).toFixed(3));
  };

  const currentBioPT = calcBiomagneticPT(organ, arusMa, jarakCm);

  // Mode 2 calculation: Magnetic force index on test object & Faraday GGL
  const selectedBenda = LAB_CONFIG.simulasi.bendaUjiMri[bendaIdx];
  const mriForceNewtons =
    selectedBenda.id === 'klip_baja'
      ? Number((medanMriT * 4.8).toFixed(2))
      : selectedBenda.id === 'aluminium'
      ? Number((medanMriT * 0.04).toFixed(3))
      : 0;
  const gglInduksiMv = Number((coilSpeed * medanMriT * 12.5).toFixed(1));

  // Mode 3 calculation: Solar EV Power & Lorentz Force
  // Base 2 panels of 3V, max 0.6A at 1000 W/m2
  const panelV = arrayWiring === 'seri' ? 6.0 : 3.0;
  const panelI = Number(
    ((arrayWiring === 'paralel' ? 1.2 : 0.6) * (irradiance / 1000)).toFixed(2)
  );
  const solarPowerW = Number((panelV * panelI).toFixed(2));
  // F = B * I * L (effective L_total = 0.5 m multi-turn coil)
  const lorentzForceN = Number((magnetB * panelI * 0.5).toFixed(3));

  // Canvas 3D-perspective interactive animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const renderFrame = () => {
      if (isPlaying) {
        animPhaseRef.current += 0.04;
      }
      const phase = animPhaseRef.current;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Bright 3D lab studio backdrop + perspective workbench floor
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#f8fafc');
      bgGrad.addColorStop(0.68, '#eff6ff');
      bgGrad.addColorStop(1, '#e2e8f0');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Perspective 3D lab grid on table surface
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 10; i++) {
        const y = h * 0.68 + (i * (h * 0.32)) / 10;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let i = -6; i <= 16; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + (i - 5) * 45, h * 0.68);
        ctx.lineTo(w * 0.5 + (i - 5) * 110, h);
        ctx.stroke();
      }

      if (mode === 'biomagnetism') {
        // 3D-shaded translucent anatomical torso & head silhouette
        const cx = 195;
        const cy = 195;

        // Table shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
        ctx.beginPath();
        ctx.ellipse(cx, 312, 85, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Translucent 3D torso cylinder
        const torsoGrad = ctx.createLinearGradient(cx - 75, 150, cx + 75, 305);
        torsoGrad.addColorStop(0, 'rgba(226, 232, 240, 0.92)');
        torsoGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.96)');
        torsoGrad.addColorStop(1, 'rgba(203, 213, 225, 0.9)');
        ctx.fillStyle = torsoGrad;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx - 68, 155, 136, 152, [42, 42, 16, 16]);
        ctx.fill();
        ctx.stroke();

        // Translucent 3D head
        const headGrad = ctx.createRadialGradient(cx - 12, 85, 8, cx, 98, 46);
        headGrad.addColorStop(0, '#ffffff');
        headGrad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.arc(cx, 98, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Active Organ Highlight & Ionic Current Pulses
        const targetY = organ === 'otak' ? 92 : organ === 'jantung' ? 208 : 258;
        const targetX = organ === 'jantung' ? cx + 12 : organ === 'otot' ? cx - 28 : cx;

        // Magnetic field rings around active organ (strength scales with arusMa)
        const ringCount = 3;
        for (let rIdx = 1; rIdx <= ringCount; rIdx++) {
          const baseRadius = 22 + rIdx * 24 + ((phase * 14) % 18);
          const alphaFade = Math.max(0.12, 0.72 - rIdx * 0.16) * (0.4 + arusMa / 8);
          ctx.strokeStyle =
            organ === 'jantung'
              ? `rgba(220, 38, 38, ${alphaFade})`
              : organ === 'otak'
              ? `rgba(2, 132, 199, ${alphaFade})`
              : `rgba(5, 150, 105, ${alphaFade})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(targetX, targetY, baseRadius * 1.25, baseRadius * 0.62, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Organ 3D glowing node
        const orgGrad = ctx.createRadialGradient(targetX - 4, targetY - 4, 2, targetX, targetY, 20);
        orgGrad.addColorStop(0, '#ffffff');
        orgGrad.addColorStop(0.45, organInfo.warna);
        orgGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = orgGrad;
        ctx.beginPath();
        ctx.arc(targetX, targetY, 16 + Math.sin(phase * 2) * (arusMa * 0.45), 0, Math.PI * 2);
        ctx.fill();

        // Movable 3D Magnetometer Sensor Probe based on jarakCm (1..10 cm)
        const probeX = targetX + 46 + jarakCm * 27;
        const probeY = targetY;

        // Distance ruler dashed line
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(targetX + 18, targetY);
        ctx.lineTo(probeX - 18, probeY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Distance label pill on ruler
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`r = ${jarakCm.toFixed(1)} cm`, (targetX + probeX) / 2, targetY - 12);

        // 3D Handheld Magnetometer Probe Body
        const probeGrad = ctx.createLinearGradient(probeX, probeY - 36, probeX + 115, probeY + 36);
        probeGrad.addColorStop(0, '#334155');
        probeGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = probeGrad;
        ctx.beginPath();
        ctx.roundRect(probeX - 10, probeY - 36, 126, 72, 10);
        ctx.fill();

        // Probe coil tip
        ctx.fillStyle = '#d97706';
        ctx.fillRect(probeX - 24, probeY - 8, 14, 16);

        // Digital LCD on probe
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.roundRect(probeX + 4, probeY - 24, 100, 48, 6);
        ctx.fill();

        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 14px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${currentBioPT} pT`, probeX + 54, probeY - 2);
        ctx.fillStyle = '#334155';
        ctx.font = '10px "DM Sans", sans-serif';
        ctx.fillText(shieldedRoom ? 'Ruang Terlindung' : 'Ada Derau Bumi!', probeX + 54, probeY + 14);

        // Earth noise indicator if unshielded
        if (!shieldedRoom) {
          ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#b45309';
          ctx.font = 'bold 12px "DM Sans", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('Peringatan: Tanpa pelindung magnetik, derau Bumi (50 µT) jauh lebih kuat!', 20, 28);
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(`Sensor SQUID / OPM · ${organInfo.nama}`, 20, 28);
        }
      } else if (mode === 'mri_faraday') {
        // 3D Cylindrical MRI Scanner + Test Tray + Faraday Galvanometer
        // Left: MRI Bore
        const mriX = 165;
        const mriY = 175;
        const boreGrad = ctx.createRadialGradient(mriX - 15, mriY - 15, 20, mriX, mriY, 105);
        boreGrad.addColorStop(0, '#ffffff');
        boreGrad.addColorStop(0.75, '#e2e8f0');
        boreGrad.addColorStop(1, '#94a3b8');
        ctx.fillStyle = boreGrad;
        ctx.beginPath();
        ctx.arc(mriX, mriY, 96, 0, Math.PI * 2);
        ctx.fill();

        // Inner bore tunnel
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(mriX, mriY, 48, 0, Math.PI * 2);
        ctx.fill();

        // Sky-blue MRI ring accent
        ctx.strokeStyle = '#0ea5e9';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(mriX, mriY, 64, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`MRI ${medanMriT.toFixed(1)} T`, mriX, mriY + 5);

        // Test object near MRI bore
        const pullShift =
          selectedBenda.id === 'klip_baja'
            ? Math.sin(phase * 3) * 18 + 30
            : selectedBenda.id === 'aluminium'
            ? Math.sin(phase * 2) * 3
            : 0;
        const objX = 325 - pullShift;
        const objY = 175;

        ctx.fillStyle = selectedBenda.amanMri ? '#0284c7' : '#dc2626';
        ctx.beginPath();
        ctx.roundRect(objX - 24, objY - 24, 48, 48, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px "DM Sans", sans-serif';
        ctx.fillText(selectedBenda.id === 'klip_baja' ? 'Baja' : selectedBenda.id === 'aluminium' ? 'Alum.' : selectedBenda.id === 'darah' ? 'Darah' : 'Air', objX, objY + 4);

        // Force arrow if ferromagnetic
        if (!selectedBenda.amanMri) {
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(objX - 30, objY);
          ctx.lineTo(mriX + 58, objY);
          ctx.stroke();
          ctx.fillStyle = '#b91c1c';
          ctx.font = 'bold 12px "DM Sans", sans-serif';
          ctx.fillText(`Gaya Tarik Kuat! (~${mriForceNewtons} N)`, 280, 125);
        } else {
          ctx.fillStyle = '#047857';
          ctx.font = 'bold 12px "DM Sans", sans-serif';
          ctx.fillText('Aman (Tidak Tertarik Kuat)', 310, 125);
        }

        // Right: Faraday Coil + Galvanometer Dial
        const gx = 520;
        const gy = 170;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(gx, gy, 58, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Galvanometer needle deflecting with coilSpeed * medanMriT
        const angle = -Math.PI / 2 + Math.sin(phase * (coilSpeed * 0.5)) * Math.min(1.1, (coilSpeed * medanMriT) / 14);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(gx, gy + 15);
        ctx.lineTo(gx + Math.cos(angle) * 44, gy + 15 + Math.sin(angle) * 44);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 11px "IBM Plex Mono", monospace';
        ctx.fillText(`Induksi: ${gglInduksiMv} mV`, gx, gy + 80);
      } else {
        // Mode 3: Solar EV Prototype Workbench
        // Sun rays
        const sunAlpha = 0.25 + (irradiance / 1000) * 0.65;
        ctx.fillStyle = `rgba(245, 158, 11, ${sunAlpha})`;
        ctx.beginPath();
        ctx.arc(105, 65, 32, 0, Math.PI * 2);
        ctx.fill();

        for (let r = 0; r < 4; r++) {
          ctx.strokeStyle = `rgba(245, 158, 11, ${sunAlpha})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(125 + r * 20, 88);
          ctx.lineTo(220 + r * 25, 155);
          ctx.stroke();
        }

        // Car 3D chassis
        const carX = 210;
        const carY = 205;
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.roundRect(carX, carY + 35, 220, 26, 8);
        ctx.fill();

        // Solar Panel Roof (angled 3D)
        const panelGrad = ctx.createLinearGradient(carX + 20, carY - 25, carX + 185, carY + 25);
        panelGrad.addColorStop(0, '#0369a1');
        panelGrad.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = panelGrad;
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(carX + 25, carY - 22, 165, 48, 6);
        ctx.fill();
        ctx.stroke();

        // Solar cells grid
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1;
        for (let c = 1; c < 4; c++) {
          ctx.beginPath();
          ctx.moveTo(carX + 25 + c * 41, carY - 22);
          ctx.lineTo(carX + 25 + c * 41, carY + 26);
          ctx.stroke();
        }

        // Copper motor + spinning rotor
        const motorX = carX + 145;
        const motorY = carY + 35;
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(motorX, motorY, 18, 0, Math.PI * 2);
        ctx.fill();

        // Wheels spinning proportionally to lorentzForceN
        const spin = phase * (1 + lorentzForceN * 8);
        [carX + 42, carX + 178].forEach((wx) => {
          const wy = carY + 64;
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(wx, wy, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.arc(wx, wy, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + Math.cos(spin) * 18, wy + Math.sin(spin) * 18);
          ctx.stroke();
        });

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 13px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `Rangkaian ${arrayWiring.toUpperCase()} · V = ${panelV.toFixed(1)} V · I = ${panelI} A · Daya = ${solarPowerW} W · Gaya Lorentz = ${lorentzForceN} N`,
          24,
          30
        );
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [
    mode,
    isPlaying,
    organ,
    arusMa,
    jarakCm,
    shieldedRoom,
    medanMriT,
    bendaIdx,
    coilSpeed,
    irradiance,
    magnetB,
    arrayWiring,
    currentBioPT,
    mriForceNewtons,
    gglInduksiMv,
    panelV,
    panelI,
    solarPowerW,
    lorentzForceN,
    organInfo.nama,
    organInfo.warna,
    selectedBenda.amanMri,
    selectedBenda.id,
  ]);

  const handleRecordData = () => {
    soundFX.playRecord();
    let newRow: DataSimulasiRow;

    if (mode === 'biomagnetism') {
      newRow = {
        id: `rec_${Date.now()}`,
        mode,
        organOrSetup: organInfo.nama,
        param1Label: 'Arus Ionik (I)',
        param1Value: `${arusMa.toFixed(1)} mA`,
        param2Label: 'Jarak Sensor (r)',
        param2Value: `${jarakCm.toFixed(1)} cm`,
        outputLabel: 'Medan Magnet B',
        outputNumeric: currentBioPT,
        outputUnit: 'pT',
        xNumeric: jarakCm,
        xLabel: 'Jarak Sensor r (cm)',
        note: recordNote.trim() || (shieldedRoom ? 'Ruang Terlindung' : 'Ada Derau Bumi'),
        timestamp: new Date().toLocaleTimeString('id-ID'),
      };
    } else if (mode === 'mri_faraday') {
      newRow = {
        id: `rec_${Date.now()}`,
        mode,
        organOrSetup: `MRI (${selectedBenda.nama})`,
        param1Label: 'Medan MRI',
        param1Value: `${medanMriT.toFixed(1)} T`,
        param2Label: 'Kecepatan Magnet',
        param2Value: `${coilSpeed} cm/s`,
        outputLabel: 'GGL Induksi',
        outputNumeric: gglInduksiMv,
        outputUnit: 'mV',
        xNumeric: coilSpeed,
        xLabel: 'Kecepatan Gerak v (cm/s)',
        note: recordNote.trim() || selectedBenda.sifat,
        timestamp: new Date().toLocaleTimeString('id-ID'),
      };
    } else {
      newRow = {
        id: `rec_${Date.now()}`,
        mode,
        organOrSetup: `Mobil Surya (${arrayWiring.toUpperCase()})`,
        param1Label: 'Cahaya Matahari',
        param1Value: `${irradiance} W/m²`,
        param2Label: 'Magnet Motor (B)',
        param2Value: `${magnetB.toFixed(1)} T`,
        outputLabel: 'Gaya Lorentz (F)',
        outputNumeric: lorentzForceN,
        outputUnit: 'N',
        xNumeric: irradiance,
        xLabel: 'Intensitas Cahaya (W/m²)',
        note: recordNote.trim() || `Daya ${solarPowerW} W`,
        timestamp: new Date().toLocaleTimeString('id-ID'),
      };
    }

    onChange({
      ...answers,
      records: [...answers.records, newRow],
    });
    setRecordNote('');
    setFlashMsg(`Data simulasi #${answers.records.length + 1} berhasil direkam ke tabel!`);
    setTimeout(() => setFlashMsg(''), 2500);
  };

  const handleDeleteRow = (id: string) => {
    soundFX.playClick();
    onChange({
      ...answers,
      records: answers.records.filter((r) => r.id !== id),
    });
  };

  const handleNext = () => {
    if (answers.records.length < 3) {
      setError('Rekam minimal 3 percobaan simulasi ke tabel sebelum melanjutkan ke Misi 4.');
      return;
    }
    if (
      !answers.variabelBebas.trim() ||
      !answers.variabelTerikat.trim() ||
      !answers.variabelKontrol.trim()
    ) {
      setError('Lengkapi identifikasi Variabel Bebas, Variabel Terikat, dan Variabel Kontrol.');
      return;
    }
    setError('');
    onNext();
  };

  return (
    <div className="space-y-6">
      <MascotPrompt
        stageTitle="Misi 3 · Lab Maya Eksperimen 3D"
        message="Saatnya bereksperimen! Ubah nilai variabel menggunakan penggeser (slider), amati perubahan pada simulasi visual, lalu tekan 'Rekam Data ke Tabel' minimal 3 kali agar datamu bisa diolah menjadi grafik."
        tip="Cobalah menguji Biomagnetisme Jantung/Otak pada 3 jarak berbeda (misal 2 cm, 4 cm, dan 8 cm) dengan arus tetap agar pola grafiknya terlihat jelas!"
      />

      {/* Mode Switcher */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl" role="tablist" aria-label="Mode Lab Maya">
            {[
              { id: 'biomagnetism' as LabMode, label: '1. Biomagnetisme Tubuh' },
              { id: 'mri_faraday' as LabMode, label: '2. Uji MRI & Induksi' },
              { id: 'solar_ev' as LabMode, label: '3. Motor Mobil Surya' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => {
                  soundFX.playClick();
                  setMode(tab.id);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap self-start sm:self-auto"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{isPlaying ? 'Jeda Animasi' : 'Putar Animasi'}</span>
          </button>
        </div>

        {/* Two-Zone Sandbox Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Canvas Stage (65% -> 7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <canvas
                ref={canvasRef}
                width={640}
                height={340}
                aria-label="Kanvas Simulasi Lab Maya Interaktif"
                className="w-full h-auto block"
              />
            </div>

            {/* Scientific Assumptions Box (Visible to Students) */}
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-3.5 text-xs text-slate-700 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-sky-900">
                <Info className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                <span>Asumsi &amp; Batasan Simulasi Ilmiah (Label: Data Simulasi)</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {LAB_CONFIG.simulasi.asumsiSimulasi.map((asumsi, i) => (
                  <li key={i}>{asumsi}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Control & Concept Deck (35% -> 5 cols) */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            {mode === 'biomagnetism' && (
              <>
                <div>
                  <label htmlFor="select-organ" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Pilih Organ Tubuh Manusia
                  </label>
                  <select
                    id="select-organ"
                    value={organ}
                    onChange={(e) => setOrgan(e.target.value as OrganKey)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                  >
                    <option value="jantung">Jantung (MCG — Magnetokardiografi)</option>
                    <option value="otak">Otak (MEG — Magnetoensefalografi)</option>
                    <option value="otot">Otot Rangka (MMG — Magnetomiografi)</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-600">{organInfo.deskripsi}</p>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold text-slate-800 mb-1">
                    <label htmlFor="slider-arus">Arus Listrik Ionik Organ (I)</label>
                    <span className="font-mono tabular-nums text-sky-700">{arusMa.toFixed(1)} mA</span>
                  </div>
                  <input
                    id="slider-arus"
                    type="range"
                    min={LAB_CONFIG.simulasi.rentangArus.min}
                    max={LAB_CONFIG.simulasi.rentangArus.max}
                    step={LAB_CONFIG.simulasi.rentangArus.step}
                    value={arusMa}
                    onChange={(e) => setArusMa(parseFloat(e.target.value))}
                    className="w-full stem-slider"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
                    <span>0,5 mA (Istirahat)</span>
                    <span>5,0 mA (Aktif)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold text-slate-800 mb-1">
                    <label htmlFor="slider-jarak">Jarak Sensor Magnetometer (r)</label>
                    <span className="font-mono tabular-nums text-sky-700">{jarakCm.toFixed(1)} cm</span>
                  </div>
                  <input
                    id="slider-jarak"
                    type="range"
                    min={LAB_CONFIG.simulasi.rentangJarak.min}
                    max={LAB_CONFIG.simulasi.rentangJarak.max}
                    step={LAB_CONFIG.simulasi.rentangJarak.step}
                    value={jarakCm}
                    onChange={(e) => setJarakCm(parseFloat(e.target.value))}
                    className="w-full stem-slider"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
                    <span>1,0 cm (Dekat)</span>
                    <span>10,0 cm (Jauh)</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-semibold text-slate-700">Pelindung Ruang Magnetik:</span>
                  <button
                    type="button"
                    onClick={() => setShieldedRoom(!shieldedRoom)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${
                      shieldedRoom
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {shieldedRoom ? 'Aktif (Terlindung)' : 'Nonaktif (Ada Derau)'}
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1">
                  <p className="text-xs text-slate-500">Hasil Pengukuran Simulasi (B = μ₀·I_eff / 2πr):</p>
                  <p className="text-2xl font-extrabold font-mono tabular-nums text-sky-700">
                    {currentBioPT} <span className="text-sm font-semibold">pT (pikotesla)</span>
                  </p>
                  <p className="text-xs text-slate-600">
                    Sebagai perbandingan, medan magnet Bumi = <span className="font-mono">50.000.000 pT</span>.
                  </p>
                </div>
              </>
            )}

            {mode === 'mri_faraday' && (
              <>
                <div>
                  <label htmlFor="select-benda" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Pilih Benda Uji di Dekat MRI
                  </label>
                  <select
                    id="select-benda"
                    value={bendaIdx}
                    onChange={(e) => setBendaIdx(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                  >
                    {LAB_CONFIG.simulasi.bendaUjiMri.map((b, i) => (
                      <option key={b.id} value={i}>
                        {b.nama} ({b.sifat})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold text-slate-800 mb-1">
                    <label htmlFor="slider-mri">Kuat Medan Magnet MRI (B)</label>
                    <span className="font-mono tabular-nums text-sky-700">{medanMriT.toFixed(1)} T</span>
                  </div>
                  <input
                    id="slider-mri"
                    type="range"
                    min={0.5}
                    max={3.0}
                    step={0.5}
                    value={medanMriT}
                    onChange={(e) => setMedanMriT(parseFloat(e.target.value))}
                    className="w-full stem-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold text-slate-800 mb-1">
                    <label htmlFor="slider-speed">Kecepatan Gerak Magnet di Kumparan (v)</label>
                    <span className="font-mono tabular-nums text-sky-700">{coilSpeed} cm/s</span>
                  </div>
                  <input
                    id="slider-speed"
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={coilSpeed}
                    onChange={(e) => setCoilSpeed(parseInt(e.target.value, 10))}
                    className="w-full stem-slider"
                  />
                </div>

                <div
                  className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                    selectedBenda.amanMri
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    {selectedBenda.amanMri ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                    )}
                    <span>{selectedBenda.gayaTarik}</span>
                  </div>
                  <p>{selectedBenda.penjelasan}</p>
                  <p className="font-mono font-semibold pt-1">
                    GGL Induksi Faraday: {gglInduksiMv} mV
                  </p>
                </div>
              </>
            )}

            {mode === 'solar_ev' && (
              <>
                <div>
                  <span className="block text-sm font-bold text-slate-800 mb-1.5">
                    Susunan Panel Surya (2 × 3 V)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setArrayWiring('seri')}
                      className={`py-2 text-xs font-semibold rounded-lg border ${
                        arrayWiring === 'seri'
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Seri (6,0 V)
                    </button>
                    <button
                      type="button"
                      onClick={() => setArrayWiring('paralel')}
                      className={`py-2 text-xs font-semibold rounded-lg border ${
                        arrayWiring === 'paralel'
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Paralel (3,0 V · Arus 2×)
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold text-slate-800 mb-1">
                    <label htmlFor="slider-sun">Intensitas Cahaya Matahari</label>
                    <span className="font-mono tabular-nums text-sky-700">{irradiance} W/m²</span>
                  </div>
                  <input
                    id="slider-sun"
                    type="range"
                    min={200}
                    max={1000}
                    step={100}
                    value={irradiance}
                    onChange={(e) => setIrradiance(parseInt(e.target.value, 10))}
                    className="w-full stem-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold text-slate-800 mb-1">
                    <label htmlFor="slider-mag">Kuat Medan Magnet Motor (B)</label>
                    <span className="font-mono tabular-nums text-sky-700">{magnetB.toFixed(1)} T</span>
                  </div>
                  <input
                    id="slider-mag"
                    type="range"
                    min={0.1}
                    max={0.8}
                    step={0.1}
                    value={magnetB}
                    onChange={(e) => setMagnetB(parseFloat(e.target.value))}
                    className="w-full stem-slider"
                  />
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3.5 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span>Daya Panel (P = V · I):</span>
                    <span className="font-mono font-bold text-slate-900">{solarPowerW} W</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Gaya Lorentz Motor (F = B · I · L):</span>
                    <span className="font-mono font-bold text-sky-700">{lorentzForceN} N</span>
                  </div>
                </div>
              </>
            )}

            <div className="pt-1 space-y-2">
              <input
                type="text"
                value={recordNote}
                onChange={(e) => setRecordNote(e.target.value)}
                placeholder="Catatan singkat percobaan ini (opsional)..."
                aria-label="Catatan singkat percobaan"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
              />
              <button
                type="button"
                onClick={handleRecordData}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>Rekam Data ke Tabel ({answers.records.length}/3 min)</span>
              </button>
              {flashMsg && (
                <p className="text-xs font-semibold text-emerald-700 text-center">{flashMsg}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Variable Identification & Data Table */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <h3 className="text-lg font-bold text-slate-900">
          Identifikasi Variabel &amp; Tabel Data Simulasi
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="var-bebas" className="block text-sm font-semibold text-slate-800 mb-1">
              Variabel Bebas (yang kamu ubah) <span className="text-rose-600">*</span>
            </label>
            <input
              id="var-bebas"
              type="text"
              value={answers.variabelBebas}
              onChange={(e) => onChange({ ...answers, variabelBebas: e.target.value })}
              placeholder="Contoh: Jarak sensor magnetometer (r)"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="var-terikat" className="block text-sm font-semibold text-slate-800 mb-1">
              Variabel Terikat (yang diukur) <span className="text-rose-600">*</span>
            </label>
            <input
              id="var-terikat"
              type="text"
              value={answers.variabelTerikat}
              onChange={(e) => onChange({ ...answers, variabelTerikat: e.target.value })}
              placeholder="Contoh: Kuat medan magnet B (pT)"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="var-kontrol" className="block text-sm font-semibold text-slate-800 mb-1">
              Variabel Kontrol (yang dijaga tetap) <span className="text-rose-600">*</span>
            </label>
            <input
              id="var-kontrol"
              type="text"
              value={answers.variabelKontrol}
              onChange={(e) => onChange({ ...answers, variabelKontrol: e.target.value })}
              placeholder="Contoh: Jenis organ & arus ionik (I)"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label htmlFor="catatan-lab" className="block text-sm font-semibold text-slate-800 mb-1">
            Catatan Pengamatan Penting (opsional)
          </label>
          <textarea
            id="catatan-lab"
            rows={2}
            value={answers.catatanLab}
            onChange={(e) => onChange({ ...answers, catatanLab: e.target.value })}
            placeholder="Contoh: Saat sensor dijauhkan dari jantung, angka pikotesla menurun cukup cepat."
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>

        {/* Recorded Data Table */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h4 className="text-sm font-bold text-slate-900">
              Tabel Rekaman Percobaan — <span className="text-rose-700">Data Simulasi (Lab Maya)</span>
            </h4>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              Total rekaman: {answers.records.length} baris
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="py-2.5 px-3 font-semibold">No</th>
                  <th className="py-2.5 px-3 font-semibold">Objek / Mode</th>
                  <th className="py-2.5 px-3 font-semibold">Variabel 1</th>
                  <th className="py-2.5 px-3 font-semibold">Variabel 2</th>
                  <th className="py-2.5 px-3 font-semibold">Hasil (Data Simulasi)</th>
                  <th className="py-2.5 px-3 font-semibold">Catatan</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {answers.records.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-500">
                      Belum ada data direkam. Gunakan penggeser di Lab Maya lalu klik &ldquo;Rekam Data ke Tabel&rdquo;.
                    </td>
                  </tr>
                ) : (
                  answers.records.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono tabular-nums">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{row.organOrSetup}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700">
                        {row.param1Label}: {row.param1Value}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700">
                        {row.param2Label}: {row.param2Value}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums font-bold text-sky-700">
                        {row.outputNumeric} {row.outputUnit}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{row.note}</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(row.id)}
                          aria-label={`Hapus baris data ${idx + 1}`}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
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
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700"
          >
            <span>Olah Data &amp; Grafik (Misi 4)</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
