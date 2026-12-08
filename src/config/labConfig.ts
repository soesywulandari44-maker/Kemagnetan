/**
 * ============================================================================
 * KONFIGURASI TERPUSAT MEDIA PEMBELAJARAN STEM + LAB MAYA
 * Guru dapat mengubah teks, parameter simulasi, soal evaluasi, dan identitas
 * sekolah pada file ini tanpa mengubah logika komponen inti.
 * ============================================================================
 */

export const LAB_CONFIG = {
  identitas: {
    judulAplikasi: 'Detektif Sains: Misteri Magnet Tubuh & Energi Masa Depan',
    subjudul: 'Media Pembelajaran Interaktif STEM + Lab Maya',
    sekolah: 'SMP Negeri 10 Jember',
    jenjang: 'SMP / Kelas 9 / Fase D',
    mataPelajaran: 'Ilmu Pengetahuan Alam (IPA)',
    topik: 'Kelistrikan dan Kemagnetan',
    fokusUtama:
      'Simulasi Sistem Kemagnetan yang Terjadi dalam Tubuh Manusia dan Penerapannya dalam Kehidupan Sehari-hari',
    durasi: '3 JP (± 120 menit)',
    maskotNama: 'Tim Detektif Sains',
    maskotPeran: 'Pemandu Inkuiri Lab IPA SMPN 10 Jember',
  },

  tujuanPembelajaran: [
    {
      pertemuan: 'Pertemuan 1 (2 JP)',
      teks: 'Menganalisis konsep listrik statis, termasuk gaya Coulomb dan medan listrik.',
      kaitanBiomagnetik: 'Beda potensial ion Na+ dan K+ pada membran sel saraf.',
    },
    {
      pertemuan: 'Pertemuan 2 (2 JP)',
      teks: 'Menerapkan konsep listrik dinamis dalam rangkaian seri dan paralel.',
      kaitanBiomagnetik: 'Aliran arus listrik ionik di sepanjang akson dan sistem konduksi jantung.',
    },
    {
      pertemuan: 'Pertemuan 3 (2 JP)',
      teks: 'Mengidentifikasi sifat-sifat magnet dan menganalisis konsep kemagnetan bumi serta induksi elektromagnetik.',
      kaitanBiomagnetik: 'Medan magnet jantung (MCG) & otak (MEG), kompas bumi, serta prinsip kerja MRI & generator.',
    },
    {
      pertemuan: 'Pertemuan 4 (2 JP)',
      teks: 'Menganalisis berbagai jenis sumber energi alternatif dan prinsip kerjanya.',
      kaitanBiomagnetik: 'Panel surya fotovoltaik dan generator induksi ramah lingkungan.',
    },
    {
      pertemuan: 'Pertemuan 5 (2 JP)',
      teks: 'Merancang, membangun, dan mempresentasikan proyek prototipe mobil listrik bertenaga surya.',
      kaitanBiomagnetik: 'Penerapan gaya Lorentz (F = B · I · L) pada motor listrik DC bertenaga surya.',
    },
  ],

  /**
   * PARAMETER ILMIAH SIMULASI LAB MAYA
   * Model menggunakan Hukum Biot-Savart yang disederhanakan untuk dipol arus biologis:
   *   B = (mu0 * I_eff) / (2 * pi * r)
   * dengan mu0 = 4 * pi * 10^-7 T·m/A.
   * Faktor skala biologis (alpha) menyesuaikan orde besaran realistis:
   *   - Jantung (MCG): ~50 pT pada jarak dekat (~2 cm, aktivitas normal)
   *   - Otak (MEG): ~0,5 pT (500 fT) pada jarak dekat
   *   - Otot Rangka (MMG): ~10 pT pada jarak dekat
   * Catatan: 1 pikotesla (pT) = 10^-12 Tesla; medan magnet Bumi ≈ 50 µT = 50.000.000 pT.
   */
  simulasi: {
    mu0: 4 * Math.PI * 1e-7,
    medanBumiMikroTesla: 50, // 50 µT = 50.000.000 pT
    organBiomagnetik: {
      jantung: {
        id: 'jantung',
        nama: 'Jantung (MCG - Magnetokardiografi)',
        faktorAlpha: 2.5e-6, // menghasilkan ~50 pT pada I=2.0 mA, r=2 cm
        deskripsi: 'Kontraksi otot jantung memicu arus ionik terkuat di tubuh manusia.',
        warna: '#dc2626',
      },
      otak: {
        id: 'otak',
        nama: 'Otak (MEG - Magnetoensefalografi)',
        faktorAlpha: 2.5e-8, // menghasilkan ~0,5 pT pada I=2.0 mA, r=2 cm
        deskripsi: 'Ribuan neuron korteks otak yang aktif bersamaan menghasilkan medan ultra-lemah.',
        warna: '#0284c7',
      },
      otot: {
        id: 'otot',
        nama: 'Otot Rangka (MMG - Magnetomiografi)',
        faktorAlpha: 5.0e-7, // menghasilkan ~10 pT pada I=2.0 mA, r=2 cm
        deskripsi: 'Sinyal saraf motorik ke serat otot saat bergerak memicu medan magnet lokal.',
        warna: '#059669',
      },
    },
    rentangArus: { min: 0.5, max: 5.0, step: 0.5, defaultVal: 2.0, satuan: 'mA' },
    rentangJarak: { min: 1.0, max: 10.0, step: 0.5, defaultVal: 2.0, satuan: 'cm' },
    bendaUjiMri: [
      {
        id: 'air_tubuh',
        nama: 'Air Tubuh / Jaringan Lunak',
        sifat: 'Diamagnetik',
        gayaTarik: 'Ditolak sangat lemah (aman di MRI)',
        amanMri: true,
        penjelasan: 'Molekul air dalam tubuh bersifat diamagnetik, tidak tertarik ke magnet MRI.',
      },
      {
        id: 'darah',
        nama: 'Sel Darah Merah (Oksihemoglobin)',
        sifat: 'Diamagnetik / Paramagnetik sangat lemah',
        gayaTarik: 'Tidak tertarik magnet (aman di MRI)',
        amanMri: true,
        penjelasan: 'Zat besi dalam hemoglobin terikat dalam kompleks protein sehingga tidak bersifat feromagnetik seperti paku besi.',
      },
      {
        id: 'aluminium',
        nama: 'Lempeng Aluminium Non-Magnetik',
        sifat: 'Paramagnetik Lemah',
        gayaTarik: 'Tarikan statis sangat kecil (dapat memicu arus eddy saat bergerak cepat)',
        amanMri: true,
        penjelasan: 'Aluminium tidak menempel kuat pada magnet statis, namun tetap harus diawasi di ruang MRI.',
      },
      {
        id: 'klip_baja',
        nama: 'Klip Kertas / Kunci Baja',
        sifat: 'Feromagnetik',
        gayaTarik: 'TERTARIK SANGAT KUAT (Bahaya Proyektil!)',
        amanMri: false,
        penjelasan: 'Benda feromagnetik mengalami gaya magnet sangat besar dari medan 1,5 T–3 T MRI dan dilarang keras masuk ruang pemeriksaan.',
      },
    ],
    asumsiSimulasi: [
      'Arus listrik ionik di dalam organ dimodelkan sebagai sumber arus ekuivalen satu dimensi (pendekatan Hukum Biot-Savart) agar pola perubahan B terhadap I dan r jelas diamati siswa SMP.',
      'Jaringan tubuh (kulit, tulang, otot) dianggap memiliki permeabilitas magnetik mendekati ruang hampa (μ ≈ μ₀), sehingga pelindung utama hanya berupa jarak sensor.',
      'Pada modul Mobil Surya, gesekan udara dan hambatan dalam kabel diidealkan kecil serta permukaan lintasan diasumsikan datar di halaman sekolah.',
    ],
  },

  konsepMateri: [
    {
      id: 'p1',
      label: '1. Listrik Statis & Saraf',
      pertemuan: 'Pertemuan 1',
      judul: 'Muatan Listrik, Gaya Coulomb & Potensial Membran Saraf',
      ringkasan:
        'Listrik statis muncul akibat ketidakseimbangan muatan listrik (positif dan negatif). Dua muatan berinteraksi dengan Gaya Coulomb: muatan sejenis tolak-menolak, sedangkan muatan berbeda jenis tarik-menarik. Di dalam tubuh manusia, perbedaan muatan ion Natrium (Na+) dan Kalium (K+) di luar dan dalam sel saraf menciptakan beda potensial listrik sekitar -70 mV saat istirahat.',
      rumus: 'F = k · (|q₁ · q₂|) / r²   dengan k ≈ 9 × 10⁹ N·m²/C²',
      poinPenting: [
        'Semakin besar muatan (q), gaya Coulomb semakin besar.',
        'Semakin jauh jarak antar muatan (r), gaya listrik melemah secara kuadrat terbalik (1/r²).',
        'Rangsangan pada indra mengubah permeabilitas membran saraf sehingga memicu impuls listrik.',
      ],
    },
    {
      id: 'p2',
      label: '2. Listrik Dinamis & Jantung',
      pertemuan: 'Pertemuan 2',
      judul: 'Arus Listrik, Hukum Ohm, Rangkaian Seri & Paralel',
      ringkasan:
        'Ketika muatan listrik mengalir secara teratur dalam penghantar, terbentuklah arus listrik (I = Q / t, satuan Ampere). Hubungan tegangan (V), arus (I), dan hambatan (R) memenuhi Hukum Ohm: V = I · R. Pada rangkaian seri, arus di setiap komponen sama besar dan hambatan total bertambah (R_total = R₁ + R₂). Pada rangkaian paralel, tegangan sama di setiap cabang dan hambatan total lebih kecil.',
      rumus: 'I = Q / t   |   V = I · R   |   R_seri = R₁ + R₂   |   1/R_paralel = 1/R₁ + 1/R₂',
      poinPenting: [
        'Sistem hantaran listrik jantung (nodus SA ke serabut Purkinje) bercabang layaknya rangkaian paralel agar kedua bilik jantung berkontraksi serentak.',
        'Jika satu cabang rangkaian paralel putus, cabang lain tetap dapat dialiri arus.',
        'Pada panel surya mobil listrik, rangkaian seri menaikkan tegangan (V), sedangkan paralel menaikkan kapasitas arus (I).',
      ],
    },
    {
      id: 'p3',
      label: '3. Biomagnetisme, Bumi & MRI',
      pertemuan: 'Pertemuan 3',
      judul: 'Sifat Magnet, Kemagnetan Bumi, Induksi Faraday & Biomagnetisme Tubuh',
      ringkasan:
        'Hans Christian Oersted membuktikan bahwa arus listrik selalu menghasilkan medan magnet di sekitarnya. Karena sel saraf dan otot jantung manusia mengalirkan arus listrik ionik, tubuh manusia pun memancarkan medan magnet alami (biomagnetisme) meski sangat lemah (pikotesla, 10⁻¹² T). Selain itu, Bumi bertindak sebagai magnet raksasa dengan kutub selatan magnet di dekat kutub utara geografis, yang dimanfaatkan kompas dan hewan bermigrasi.',
      rumus: 'B = (μ₀ · I) / (2π · r)   |   GGL Induksi: ε = -N · (ΔΦ / Δt)',
      poinPenting: [
        'Alat medis MCG (jantung) dan MEG (otak) mendeteksi medan magnet tubuh tanpa menyentuh kulit di dalam ruangan berlapis pelindung magnet.',
        'Darah tidak menempel pada magnet karena zat besi pada hemoglobin tidak bersifat feromagnetik.',
        'MRI (1,5–3 Tesla) memanfaatkan medan magnet kuat dan gelombang radio (bukan sinar-X) untuk memetakan atom hidrogen dalam air tubuh.',
      ],
    },
    {
      id: 'p4',
      label: '4. Energi Alternatif',
      pertemuan: 'Pertemuan 4',
      judul: 'Panel Surya Fotovoltaik & Generator Induksi Elektromagnetik',
      ringkasan:
        'Energi alternatif menggantikan bahan bakar fosil yang terbatas. Pembangkit listrik tenaga angin dan air memutar turbin yang menggerakkan magnet di dalam kumparan (Hukum Induksi Faraday) untuk menghasilkan listrik. Sementara itu, panel surya memanfaatkan efek fotovoltaik pada bahan semikonduktor silikon untuk mengubah energi cahaya matahari langsung menjadi listrik arus searah (DC).',
      rumus: 'Daya Listrik: P = V · I  (Watt)',
      poinPenting: [
        'Sudut datang cahaya matahari dan intensitas cahaya (W/m²) memengaruhi arus listrik yang dihasilkan panel surya.',
        'Energi surya sangat potensial di Indonesia seperti di wilayah Jember yang menerima sinar matahari melimpah sepanjang tahun.',
      ],
    },
    {
      id: 'p5',
      label: '5. Motor Listrik & Mobil Surya',
      pertemuan: 'Pertemuan 5',
      judul: 'Gaya Lorentz & Prototipe Mobil Listrik Bertenaga Surya',
      ringkasan:
        'Di dalam motor listrik DC, arus listrik dari panel surya atau baterai mengalir melewati kumparan kawat yang berada di antara magnet permanen. Interaksi arus listrik dan medan magnet menghasilkan Gaya Lorentz yang memutar poros motor dan menggerakkan roda mobil listrik.',
      rumus: 'Gaya Lorentz: F = B · I · L   (Newton)',
      poinPenting: [
        'Memperkuat medan magnet (misal memakai magnet neodymium) atau memperbesar arus listrik membuat gaya putar motor meningkat.',
        'Desain sasis yang ringan dan kesejajaran roda mengurangi gaya gesek sehingga mobil surya melaju lebih cepat.',
      ],
    },
  ],

  aktivitasKlasifikasi: [
    {
      id: 'k1',
      pernyataan: 'Klip kertas baja dan paku besi di dekat mesin MRI',
      pilihan: ['Feromagnetik', 'Diamagnetik', 'Arus Listrik Ionik', 'Gaya Lorentz'],
      jawabanBenar: 'Feromagnetik',
      hint1: 'Perhatikan bahan yang ditarik sangat kuat oleh magnet.',
      hint2: 'Baja dan besi tergolong bahan yang mudah menjadi magnet dan ditarik kuat.',
      penjelasan: 'Baja dan besi bersifat feromagnetik sehingga ditarik sangat kuat oleh medan magnet MRI.',
    },
    {
      id: 'k2',
      pernyataan: 'Molekul air dan oksihemoglobin dalam aliran darah manusia',
      pilihan: ['Feromagnetik', 'Diamagnetik', 'Arus Listrik Ionik', 'Gaya Lorentz'],
      jawabanBenar: 'Diamagnetik',
      hint1: 'Ingat mengapa tubuh manusia aman saat menjalani pemeriksaan MRI.',
      hint2: 'Bahan yang sedikit ditolak dan tidak menempel pada magnet disebut diamagnetik.',
      penjelasan: 'Air tubuh dan oksihemoglobin bersifat diamagnetik, bukan feromagnetik seperti paku besi.',
    },
    {
      id: 'k3',
      pernyataan: 'Pemicu utama terbentuknya medan magnet di jantung dan otak (MCG/MEG)',
      pilihan: ['Feromagnetik', 'Diamagnetik', 'Arus Listrik Ionik', 'Gaya Lorentz'],
      jawabanBenar: 'Arus Listrik Ionik',
      hint1: 'Ingat percobaan Oersted: apa yang selalu memunculkan medan magnet di sekitarnya?',
      hint2: 'Sel saraf dan jantung mengalirkan ion Na+ dan K+ membentuk arus listrik mikro.',
      penjelasan: 'Sesuai hukum Oersted, aliran arus listrik ionik pada sel saraf dan otot jantung menimbulkan medan magnet.',
    },
    {
      id: 'k4',
      pernyataan: 'Gaya yang memutar kumparan berarus di antara magnet motor mobil listrik surya',
      pilihan: ['Feromagnetik', 'Diamagnetik', 'Arus Listrik Ionik', 'Gaya Lorentz'],
      jawabanBenar: 'Gaya Lorentz',
      hint1: 'Gaya ini bekerja pada kawat berarus I di dalam medan magnet B.',
      hint2: 'Rumusnya adalah F = B · I · L.',
      penjelasan: 'Motor listrik mengubah energi listrik menjadi gerak putar melalui Gaya Lorentz.',
    },
  ],

  soalEvaluasi: [
    {
      id: 'e1',
      pertemuan: 'Pertemuan 1 (Listrik Statis)',
      pertanyaan:
        'Pada membran sel saraf, terdapat perbedaan muatan antara ion positif di luar dan muatan negatif di dalam sel. Jika jarak antar dua muatan listrik diperkecil menjadi setengahnya (½ r) dengan besar muatan tetap, bagaimana perubahan gaya tarik Coulomb di antara keduanya?',
      opsi: [
        'Menjadi ½ kali semula',
        'Menjadi 2 kali semula',
        'Menjadi 4 kali semula',
        'Tetap sama besar',
      ],
      jawabanIndex: 2,
      hint1: 'Lihat penyebut pada rumus Hukum Coulomb: F = k · (q₁ · q₂) / r².',
      hint2: 'Jika r diganti (½ r), maka (½)² = ¼ di bagian penyebut sehingga nilai F dikali 4.',
      penjelasan:
        'Berdasarkan Hukum Coulomb, gaya berbanding terbalik dengan kuadrat jarak (1/r²). Saat jarak menjadi ½ kali, gaya menjadi 1 / (½)² = 4 kali lebih besar.',
    },
    {
      id: 'e2',
      pertemuan: 'Pertemuan 2 (Listrik Dinamis)',
      pertanyaan:
        'Untuk menyalakan motor listrik 6 Volt pada prototipe mobil surya menggunakan dua panel surya identik masing-masing bertegangan 3 Volt, rangkaian apa yang harus dipilih siswa SMPN 10 Jember dan mengapa?',
      opsi: [
        'Rangkaian paralel, karena tegangan totalnya menjadi 3 V + 3 V = 6 V',
        'Rangkaian seri, karena tegangan total dari kedua panel saling menjumlah menjadi 6 V',
        'Rangkaian paralel, karena hambatan total panel menjadi dua kali lebih besar',
        'Rangkaian seri, karena jika satu panel tertutup awan panel lain masih tetap bertegangan 6 V',
      ],
      jawabanIndex: 1,
      hint1: 'Ingat sifat sumber tegangan yang disusun berderet (seri) vs sejajar (paralel).',
      hint2: 'Susunan seri menjumlahkan beda potensial (V_total = V₁ + V₂).',
      penjelasan:
        'Pada rangkaian seri, tegangan sumber dijumlahkan (3 V + 3 V = 6 V), cocok untuk mencapai tegangan kerja motor 6 V.',
    },
    {
      id: 'e3',
      pertemuan: 'Pertemuan 3 (Biomagnetisme Tubuh & MRI)',
      pertanyaan:
        'Seorang siswa berpendapat bahwa pasien dilarang membawa kunci besi ke ruang MRI karena darah manusia juga tertarik magnet seperti besi. Pernyataan ilmiah manakah yang paling tepat untuk meluruskan miskonsepsi tersebut?',
      opsi: [
        'Benar, darah manusia tertarik magnet sehingga mesin MRI tidak boleh dinyalakan terlalu lama.',
        'Salah, kunci besi bersifat feromagnetik sehingga ditarik sangat kuat, sedangkan besi dalam oksihemoglobin darah bersifat diamagnetik sehingga aman di ruang MRI.',
        'Salah, ruang MRI hanya memancarkan sinar-X seperti foto rontgen sehingga tidak ada gaya magnet.',
        'Benar, namun medan magnet MRI lebih lemah daripada medan magnet jarum kompas biasa.',
      ],
      jawabanIndex: 1,
      hint1: 'Bedakan sifat kemagnetan besi logam murni (feromagnetik) dengan ion besi terikat pada hemoglobin darah.',
      hint2: 'MRI bekerja dengan medan magnet kuat (1,5–3 T) + gelombang radio, bukan sinar-X.',
      penjelasan:
        'Kunci baja bersifat feromagnetik yang berbahaya jika tertarik magnet 1,5–3 Tesla MRI. Sebaliknya, air dan oksihemoglobin dalam darah bersifat diamagnetik (tidak menempel pada magnet).',
    },
    {
      id: 'e4',
      pertemuan: 'Pertemuan 3 & 4 (Induksi & Energi Alternatif)',
      pertanyaan:
        'Alat pemeriksaan otak MEG (Magnetoensefalografi) harus ditempatkan di dalam ruangan berlapis logam pelindung magnetik. Berdasarkan data simulasi Lab Maya, mengapa hal itu diperlukan?',
      opsi: [
        'Karena medan magnet otak (~0,5 pT) puluhan juta kali lebih lemah daripada medan magnet Bumi (~50 µT), sehingga mudah tertutup gangguan luar.',
        'Karena medan magnet otak lebih besar daripada medan magnet Bumi sehingga bisa merusak kompas di luar ruangan.',
        'Karena otak hanya menghasilkan listrik statis tanpa medan magnet sama sekali.',
        'Karena pelindung logam berfungsi mengubah gelombang suara menjadi cahaya matahari.',
      ],
      jawabanIndex: 0,
      hint1: 'Bandingkan angka 0,5 pT (0,5 × 10⁻¹² T) dengan medan magnet Bumi 50 µT (50.000.000 pT).',
      hint2: 'Sinyal lemah membutuhkan ruangan bebas derau magnetik eksternal agar sensor akurat.',
      penjelasan:
        'Medan magnet aktivitas neuron otak berada pada skala ratusan femtotestla hingga ~0,5 pT, jauh lebih kecil daripada medan magnet Bumi (50 µT = 5 × 10⁷ pT), sehingga butuh ruang pelindung magnetik.',
    },
    {
      id: 'e5',
      pertemuan: 'Pertemuan 5 (Prototipe Mobil Listrik Surya)',
      pertanyaan:
        'Prototipe mobil surya kelompokmu melaju lambat di lintasan uji halaman sekolah saat cahaya matahari terik. Upaya rekayasa manakah yang paling efektif meningkatkan Gaya Lorentz (F = B · I · L) pada motor penggeraknya?',
      opsi: [
        'Mengganti roda karet dengan roda besi yang jauh lebih berat.',
        'Menurunkan kuat medan magnet stator motor dan memperpanjang kabel ke panel.',
        'Menggunakan magnet neodymium dengan medan magnet B lebih kuat serta memastikan panel surya menghadap tegak lurus matahari agar arus I optimal.',
        'Menutup sebagian permukaan panel surya agar motor tidak terlalu panas.',
      ],
      jawabanIndex: 2,
      hint1: 'Perhatikan variabel B dan I pada rumus F = B · I · L.',
      hint2: 'Gaya Lorentz bertambah jika kuat medan magnet (B) dan arus listrik (I) diperbesar.',
      penjelasan:
        'Berdasarkan F = B · I · L, memperkuat medan magnet stator (B) dan memaksimalkan arus dari panel surya (I) akan memperbesar torsi putar motor.',
    },
  ],

  lencanaMisi: [
    { id: 'm1', judul: 'Pengamat Kasus Medis', syarat: 'Menyelesaikan Misi 1 (Rumusan Masalah & Hipotesis)' },
    { id: 'm2', judul: 'Analis Konsep STEM', syarat: 'Menyelesaikan Misi 2 (Eksplorasi 5 Konsep & Klasifikasi)' },
    { id: 'm3', judul: 'Peneliti Lab Maya', syarat: 'Merekam minimal 3 Data Simulasi di Misi 3' },
    { id: 'm4', judul: 'Ahli Grafik Sains', syarat: 'Mengolah Data & Interpretasi Grafik Misi 4' },
    { id: 'm5', judul: 'Insinyur Mobil Surya', syarat: 'Menguji Rancangan Prototipe Mobil Surya Misi 5' },
    { id: 'm6', judul: 'Pemikir Reflektif', syarat: 'Menyusun Kesimpulan & Refleksi Misi 6' },
    { id: 'm7', judul: 'Detektif Sains Utama', syarat: 'Menyelesaikan Evaluasi Akhir Misi 7' },
  ],

  sumberRujukan: [
    'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI. Buku Siswa Ilmu Pengetahuan Alam SMP/MTs Kelas IX (Kurikulum Merdeka, Fase D).',
    'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI. Buku Panduan Guru Ilmu Pengetahuan Alam SMP/MTs Kelas IX.',
    'Materi Pengayaan Biomagnetisme & Fisika Medis Dasar (Prinsip Hukum Oersted, Biot-Savart, Faraday, dan Pencitraan Resonansi Magnetik / MRI non-pengion).',
  ],
};
