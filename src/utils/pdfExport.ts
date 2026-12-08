import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LAB_CONFIG } from '../config/labConfig';
import { AppState } from '../types/mission';

function getDetectiveLevel(points: number): string {
  if (points >= 420) return 'Detektif Sains Utama (Level 4)';
  if (points >= 280) return 'Peneliti Madya (Level 3)';
  if (points >= 150) return 'Asisten Lab Muda (Level 2)';
  return 'Detektif Pemula (Level 1)';
}

export function exportLkpdPdf(state: AppState): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = 16;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - 16) {
      doc.addPage();
      cursorY = 16;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(margin, cursorY, contentWidth, 8, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin + 3, cursorY + 5.5);
    cursorY += 11;
  };

  const addLabelValue = (label: string, value: string) => {
    const safeVal = value && value.trim() ? value.trim() : '-';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const labelLines = doc.splitTextToSize(label, contentWidth);
    ensureSpace(labelLines.length * 4.5 + 8);
    doc.text(labelLines, margin, cursorY);
    cursorY += labelLines.length * 4.5 + 1;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    const valLines = doc.splitTextToSize(safeVal, contentWidth);
    for (const line of valLines) {
      ensureSpace(5);
      doc.text(line, margin + 2, cursorY);
      cursorY += 4.8;
    }
    cursorY += 2.5;
  };

  // Header Banner
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('LAPORAN LKPD DIGITAL — LAB MAYA STEM IPA', margin, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `${LAB_CONFIG.identitas.sekolah} | ${LAB_CONFIG.identitas.jenjang} | Topik: ${LAB_CONFIG.identitas.topik}`,
    margin,
    18
  );
  doc.setFontSize(8.5);
  doc.text(`Fokus: ${LAB_CONFIG.identitas.fokusUtama}`, margin, 23);

  cursorY = 33;

  // Identitas Siswa
  addSectionTitle('0. IDENTITAS SISWA & TUJUAN PEMBELAJARAN');
  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2.5, textColor: [15, 23, 42] },
    headStyles: { fillColor: [226, 232, 240], textColor: [15, 23, 42], fontStyle: 'bold' },
    body: [
      ['Nama Siswa', state.identity.nama || '-', 'Kelas / Fase', `${state.identity.kelas || '-'} / Fase D`],
      ['No. Absen', state.identity.absen || '-', 'Tanggal Pengerjaan', state.identity.tanggal || '-'],
      ['Total Poin', `${state.points} poin`, 'Predikat Detektif', getDetectiveLevel(state.points)],
    ],
  });
  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // Tujuan Pembelajaran ringkas
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text('Tujuan Pembelajaran (Pertemuan 1–5):', margin, cursorY);
  cursorY += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  LAB_CONFIG.tujuanPembelajaran.forEach((tp) => {
    const lines = doc.splitTextToSize(`• ${tp.pertemuan}: ${tp.teks}`, contentWidth);
    ensureSpace(lines.length * 4 + 2);
    doc.text(lines, margin + 2, cursorY);
    cursorY += lines.length * 4 + 1;
  });
  cursorY += 4;

  // Misi 1
  addSectionTitle('MISI 1 — RUMUSAN MASALAH & HIPOTESIS AWAL');
  addLabelValue('Pertanyaan Penyelidikan Siswa:', state.stage1.pertanyaanSiswa);
  addLabelValue('Dugaan Awal (Hipotesis):', state.stage1.hipotesisAwal);

  // Misi 2
  addSectionTitle('MISI 2 — PEMAHAMAN KONSEP & KLASIFIKASI');
  const klasifikasiText = LAB_CONFIG.aktivitasKlasifikasi
    .map((item) => {
      const jawab = state.stage2.classifications[item.id] || 'Belum dijawab';
      const status = jawab === item.jawabanBenar ? 'Tepat' : 'Perlu Perbaikan';
      return `• ${item.pernyataan} -> Jawaban: ${jawab} (${status})`;
    })
    .join('\n');
  addLabelValue(`Skor Klasifikasi Konsep: ${state.stage2.score} / 100`, klasifikasiText);

  // Misi 3
  addSectionTitle('MISI 3 — EKSPERIMEN LAB MAYA (DATA SIMULASI)');
  addLabelValue('Variabel Bebas (yang diubah-ubah):', state.stage3.variabelBebas);
  addLabelValue('Variabel Terikat (yang diukur):', state.stage3.variabelTerikat);
  addLabelValue('Variabel Kontrol (yang dijaga tetap):', state.stage3.variabelKontrol);
  addLabelValue('Catatan Pengamatan Lab:', state.stage3.catatanLab);

  ensureSpace(25);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(190, 18, 60);
  doc.text('Label Sumber: DATA SIMULASI (Hasil Model Matematis Lab Maya)', margin, cursorY);
  cursorY += 3;

  const tableRows = state.stage3.records.map((rec, idx) => [
    String(idx + 1),
    rec.organOrSetup,
    `${rec.param1Label}: ${rec.param1Value}`,
    `${rec.param2Label}: ${rec.param2Value}`,
    `${rec.outputNumeric} ${rec.outputUnit}`,
    rec.note || '-',
  ]);

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'striped',
    styles: { fontSize: 8.5, cellPadding: 2.2, textColor: [15, 23, 42] },
    headStyles: { fillColor: [2, 132, 199], textColor: [255, 255, 255], fontStyle: 'bold' },
    head: [['No', 'Objek / Mode', 'Variabel 1', 'Variabel 2', 'Hasil Simulasi', 'Catatan']],
    body: tableRows.length > 0 ? tableRows : [['-', 'Belum ada data simulasi direkam', '-', '-', '-', '-']],
  });
  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // Misi 4
  addSectionTitle('MISI 4 — OLAH DATA & GRAFIK OTOMATIS (DATA SIMULASI)');
  if (state.stage4.chartDataUrl) {
    ensureSpace(68);
    try {
      doc.addImage(state.stage4.chartDataUrl, 'PNG', margin, cursorY, contentWidth, 60);
      cursorY += 63;
    } catch {
      doc.setFont('helvetica', 'italic');
      doc.text('(Grafik simulasi tersedia pada tampilan layar interaktif)', margin, cursorY);
      cursorY += 6;
    }
  }
  addLabelValue('Interpretasi Pola Grafik oleh Siswa:', state.stage4.interpretasiPola);

  // Misi 5
  addSectionTitle('MISI 5 — RANCANGAN REKAYASA PROTOTIPE MOBIL SURYA (PERTEMUAN 5)');
  const specText = [
    `• Rangkaian Panel Surya: ${state.stage5.rangkaianSurya === 'seri' ? 'Seri (Tegangan V dijumlahkan)' : 'Paralel (Kapasitas arus I diperbesar)'}`,
    `• Magnet Motor DC: ${state.stage5.jenisMagnet === 'neodymium' ? 'Neodymium (B ≈ 0,65 T)' : 'Ferit Standar (B ≈ 0,25 T)'}`,
    `• Ukuran Roda & Sudut Panel: Roda ${state.stage5.ukuranRoda}, Sudut Panel ${state.stage5.sudutPanel}°`,
    `• Hasil Uji Lintasan Simulasi: ${state.stage5.simTested ? `${state.stage5.simSpeedCmS.toFixed(1)} cm/s (Data Simulasi)` : 'Belum diuji'}`,
  ].join('\n');
  addLabelValue('Spesifikasi Prototipe:', specText);
  addLabelValue('Alasan Pemilihan Desain Rekayasa:', state.stage5.alasanDesain);
  addLabelValue('Prediksi Kinerja Prototipe:', state.stage5.prediksiKinerja);

  // Misi 6
  addSectionTitle('MISI 6 — KESIMPULAN & REFLEKSI DIRI');
  const hipStatus =
    state.stage6.evaluasiHipotesis === 'terbukti'
      ? 'Hipotesis awal terbukti'
      : state.stage6.evaluasiHipotesis === 'sebagian'
      ? 'Hipotesis terbukti sebagian'
      : state.stage6.evaluasiHipotesis === 'perlu_revisi'
      ? 'Hipotesis perlu direvisi berdasarkan data'
      : '-';
  addLabelValue('Evaluasi terhadap Hipotesis Awal:', hipStatus);
  addLabelValue('Kesimpulan Ilmiah Utama:', state.stage6.kesimpulanUtama);
  addLabelValue('Kaitan dengan Kehidupan Sehari-hari:', state.stage6.kaitanSehariHari);
  addLabelValue('Refleksi Pembelajaran Siswa:', state.stage6.refleksiDiri);

  // Misi 7
  addSectionTitle('MISI 7 — EVALUASI AKHIR & LENCANA');
  const evalRows = LAB_CONFIG.soalEvaluasi.map((q, idx) => {
    const sel = state.stage7.selectedOptions[q.id];
    const selText = typeof sel === 'number' ? q.opsi[sel] : 'Belum dijawab';
    const isCorrect = sel === q.jawabanIndex;
    return [
      String(idx + 1),
      q.pertemuan,
      selText,
      isCorrect ? 'Benar' : 'Kurang Tepat',
    ];
  });

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.2, textColor: [15, 23, 42] },
    headStyles: { fillColor: [5, 150, 105], textColor: [255, 255, 255], fontStyle: 'bold' },
    head: [['No', 'Topik Pertemuan', 'Jawaban Siswa', 'Status']],
    body: evalRows,
  });
  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

  addLabelValue(
    `Skor Evaluasi Akhir: ${state.stage7.score} / 100`,
    `Lencana Terkumpul (${state.badges.length} / ${LAB_CONFIG.lencanaMisi.length}): ${
      state.badges.length > 0 ? state.badges.join(', ') : 'Belum ada lencana'
    }`
  );

  // Footer print date on every page
  const totalPages = doc.getNumberOfPages();
  const printDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Dicetak pada ${printDate} · ${LAB_CONFIG.identitas.sekolah} · Halaman ${i} dari ${totalPages}`,
      margin,
      pageHeight - 8
    );
  }

  const safeName = (state.identity.nama || 'Siswa')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');
  const filename = `LKPD_KelistrikanKemagnetan_${safeName}.pdf`;
  doc.save(filename);
}
