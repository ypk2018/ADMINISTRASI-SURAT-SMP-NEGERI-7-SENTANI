import {
  KeteranganData,
  KeteranganPresetId,
  PemberitahuanData,
  PemberitahuanPresetId,
  SKData,
  SKPresetId,
  SchoolConfig,
  TugasData,
  TugasPresetId,
  KuasaData,
  KuasaPresetId,
} from '../types/letter';
import {
  buildDefaultNomorSurat,
  formatIndonesianDate,
  formatSchoolTitleCase,
  resolvePemberitahuanSchoolName,
} from '../utils/exportDoc';

export const DEFAULT_TODAY = new Date().toISOString().slice(0, 10);

export const DEFAULT_SCHOOL_CONFIG: SchoolConfig = {
  pemerintah: 'PEMERINTAH KABUPATEN JAYAPURA',
  dinas: 'DINAS PENDIDIKAN',
  namaSekolah: 'SMP NEGERI 7 SENTANI',
  npsn: '60300168',
  statusAkreditasi: 'Terakreditasi B',
  alamat: 'Jl. Raya Sentani – Kemiri, Distrik Sentani, Kabupaten Jayapura, Papua 99352',
  kontak: 'Pos-el: smpn7sentani@jayapurakab.go.id',
  kotaSurat: 'Sentani',
  kodeSekolah: 'SMPN7-STN',
  namaKepalaSekolah: 'Drs. Paulus Yoku, M.Pd',
  nipKepalaSekolah: '19680514 199412 1 002',
  pangkatKepalaSekolah: 'Pembina Tk. I, IV/b',
  logoKiriDataUrl: '',
  logoKananDataUrl: '',
  tampilkanLogoKanan: true,
};

export interface PresetOption<T extends string> {
  id: T;
  label: string;
  summary: string;
}

export const SK_PRESETS: PresetOption<SKPresetId>[] = [
  {
    id: 'sk-mengajar',
    label: 'Pembagian Tugas Mengajar Guru',
    summary: 'Penetapan jam mengajar, wali kelas, dan tugas tambahan semester/tahun ajaran',
  },
  {
    id: 'sk-tim-bos',
    label: 'Tim Pengelola BOS / BOSP',
    summary: 'Penetapan susunan Tim Pengelola Bantuan Operasional Satuan Pendidikan (BOS) sesuai Juknis',
  },
  {
    id: 'sk-panitia-uts',
    label: 'Panitia Ujian Tengah Semester (UTS / STS)',
    summary: 'Penetapan panitia penyelenggara Sumatif / Penilaian Tengah Semester',
  },
  {
    id: 'sk-panitia-uas',
    label: 'Panitia Ujian Akhir Semester (UAS / PSAS)',
    summary: 'Penetapan panitia Penilaian / Sumatif Akhir Semester dan pengolahan rapor',
  },
  {
    id: 'sk-panitia-iht',
    label: 'Panitia IHT / Workshop Sekolah',
    summary: 'Penetapan panitia In-House Training atau Workshop peningkatan kompetensi guru',
  },
  {
    id: 'sk-panitia-fieldtrip',
    label: 'Panitia Field Trip / Kunjungan Belajar',
    summary: 'Penetapan panitia studi lapangan, pembelajaran luar kelas, atau outing class',
  },
  {
    id: 'sk-panitia',
    label: 'Pembentukan Panitia Kegiatan (Umum)',
    summary: 'Penetapan susunan panitia kegiatan umum, MPLS, PPDB, atau lomba sekolah',
  },
  {
    id: 'sk-honorer',
    label: 'Pengangkatan Guru / Pegawai Tidak Tetap',
    summary: 'Penetapan penugasan tenaga honorer/GTT/PTT di lingkungan sekolah',
  },
  {
    id: 'sk-kelulusan',
    label: 'Penetapan Kelulusan / Penerima Program',
    summary: 'Penetapan kelulusan siswa kelas IX, penerima beasiswa, atau penghargaan',
  },
  {
    id: 'sk-kustom',
    label: 'SK Kustom / Umum',
    summary: 'Susun surat keputusan khusus sesuai kebutuhan administrasi sekolah',
  },
];

export const KETERANGAN_PRESETS: PresetOption<KeteranganPresetId>[] = [
  {
    id: 'ket-aktif-siswa',
    label: 'Keterangan Siswa Aktif',
    summary: 'Untuk keperluan beasiswa, KIP, BPJS, tunjangan orang tua, atau lomba',
  },
  {
    id: 'ket-kelakuan-baik',
    label: 'Keterangan Berkelakuan Baik',
    summary: 'Untuk pendaftaran PPDB jenjang lanjut, beasiswa, atau seleksi pelajar',
  },
  {
    id: 'ket-pindah',
    label: 'Keterangan Pindah / Mutasi Sekolah',
    summary: 'Pengantar resmi perpindahan peserta didik ke sekolah tujuan',
  },
  {
    id: 'ket-aktif-guru',
    label: 'Keterangan Aktif Mengajar / Bekerja',
    summary: 'Untuk pemberkasan TPG, PPPK, kredit bank, atau administrasi kepegawaian',
  },
  {
    id: 'ket-aktif-tugas',
    label: 'Surat Aktif Melaksanakan Tugas',
    summary: 'Menerangkan bahwa guru atau tenaga kependidikan aktif bertugas di sekolah',
  },
  {
    id: 'ket-usul-pppk-baru',
    label: 'Surat Usul Pengangkatan Baru Calon PPPK',
    summary: 'Surat usul / pengantar pengangkatan pertama Pegawai Pemerintah dengan Perjanjian Kerja (PPPK)',
  },
  {
    id: 'ket-usul-pppk-perpanjangan',
    label: 'Surat Usul Perpanjangan Masa Kerja PPPK',
    summary: 'Surat usul perpanjangan kontrak / perjanjian kerja Pegawai Pemerintah dengan Perjanjian Kerja (PPPK)',
  },
  {
    id: 'ket-kustom',
    label: 'Surat Keterangan Kustom',
    summary: 'Keterangan kehilangan ijazah, domisili sekolah, atau keperluan khusus lain',
  },
];

export const PEMBERITAHUAN_PRESETS: PresetOption<PemberitahuanPresetId>[] = [
  {
    id: 'pem-rapat-ortu',
    label: 'Rapat Orang Tua / Komite',
    summary: 'Undangan dan pemberitahuan rapat orang tua/wali peserta didik',
  },
  {
    id: 'pem-ujian',
    label: 'Jadwal Ujian / Pembagian Rapor',
    summary: 'Informasi pelaksanaan SAS/STS/Ujian Sekolah atau pengambilan rapor',
  },
  {
    id: 'pem-kegiatan',
    label: 'Kegiatan Sekolah / Hari Libur',
    summary: 'Pemberitahuan kegiatan ekstrakurikuler, upacara, atau libur kalender pendidikan',
  },
  {
    id: 'pem-panggilan',
    label: 'Pemanggilan Orang Tua / Pembinaan',
    summary: 'Surat resmi pemanggilan orang tua terkait kehadiran atau pembinaan siswa',
  },
  {
    id: 'pem-kustom',
    label: 'Pemberitahuan Dinas Kustom',
    summary: 'Edaran resmi umum kepada orang tua, instansi luar, atau warga sekolah',
  },
];

export const TUGAS_PRESETS: PresetOption<TugasPresetId>[] = [
  {
    id: 'spt-dinas-luar',
    label: 'Perjalanan Dinas / Rapat Koordinasi',
    summary: 'Penugasan rapat dinas, koordinasi Dapodik, BOS, atau undangan instansi luar',
  },
  {
    id: 'spt-diklat',
    label: 'Pelatihan / Bimtek / Workshop / MGMP',
    summary: 'Penugasan peningkatan kompetensi guru, IKM, pelatihan TIK, atau MGMP',
  },
  {
    id: 'spt-pendampingan',
    label: 'Pendampingan Lomba / OSN / O2SN / FLS2N',
    summary: 'Penugasan guru pendamping kontingen siswa mengikuti kompetisi atau kegiatan luar',
  },
  {
    id: 'spt-pengawas',
    label: 'Pengawasan Ujian / Tugas Khusus Sekolah',
    summary: 'Penugasan pengawas ruang, proktor/teknisi ANBK, atau tim verifikasi khusus',
  },
  {
    id: 'spt-kustom',
    label: 'Surat Perintah Tugas Kustom',
    summary: 'Susun perintah tugas khusus dengan dasar, alasan, dan tujuan fleksibel',
  },
];

export const KUASA_PRESETS: PresetOption<KuasaPresetId>[] = [
  {
    id: 'kuasa-bank-bos',
    label: 'Kuasa Pengurusan Bank & Dana BOS / BOSP',
    summary: 'Pelimpahan wewenang pencairan, cetak rekening koran, atau administrasi bank sekolah',
  },
  {
    id: 'kuasa-ijazah-berkas',
    label: 'Kuasa Pengambilan Ijazah / Dokumen Resmi',
    summary: 'Pelimpahan wewenang pengambilan ijazah, SKHU, blangko, atau dokumen kedinasan',
  },
  {
    id: 'kuasa-wakil-dinas',
    label: 'Kuasa Mewakili Pimpinan / Penandatanganan Berita Acara',
    summary: 'Kuasa resmi kepada Wakasek/Guru untuk mewakili pimpinan dalam rapat atau serah terima',
  },
  {
    id: 'kuasa-ortu-siswa',
    label: 'Kuasa Orang Tua / Wali Peserta Didik',
    summary: 'Pelimpahan kuasa dari orang tua siswa kepada wakil keluarga atau pihak sekolah',
  },
  {
    id: 'kuasa-kustom',
    label: 'Surat Kuasa Kustom / Umum',
    summary: 'Susun surat kuasa khusus sesuai kebutuhan administrasi sekolah maupun pribadi',
  },
];

export function generateSKNarrative(
  input: Pick<
    SKData,
    | 'presetId'
    | 'tentang'
    | 'tahunAjaran'
    | 'semester'
    | 'namaKegiatan'
    | 'namaPenerima'
    | 'nipAtauNuptk'
    | 'jabatanBaru'
    | 'tanggalMulai'
    | 'tanggalBerakhir'
    | 'penjelasanTambahan'
    | 'sertakanLampiran'
  >,
  school: SchoolConfig
): Pick<SKData, 'tentang' | 'menimbang' | 'mengingat' | 'memperhatikan' | 'diktum' | 'judulLampiran'> {
  const sekolah = school.namaSekolah;
  const ta = input.tahunAjaran || '2026/2027';
  const sem = input.semester || 'Ganjil';
  const kegiatan = input.namaKegiatan || 'Kegiatan Sekolah';
  const extra = input.penjelasanTambahan?.trim();
  const mulai = input.tanggalMulai ? formatIndonesianDate(input.tanggalMulai) : 'tanggal ditetapkan';
  const berakhir = input.tanggalBerakhir ? formatIndonesianDate(input.tanggalBerakhir) : '';

  const baseMengingat = [
    'Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;',
    'Peraturan Pemerintah Nomor 4 Tahun 2022 tentang Perubahan atas Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan;',
    'Peraturan Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi Republik Indonesia Nomor 12 Tahun 2024 tentang Kurikulum pada Pendidikan Anak Usia Dini, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah;',
    `Program Kerja ${sekolah} Tahun Ajaran ${ta}.`,
  ];

  if (input.presetId === 'sk-mengajar') {
    const tentang =
      input.tentang ||
      `PEMBAGIAN TUGAS GURU DALAM KEGIATAN BELAJAR MENGAJAR DAN TUGAS TAMBAHAN SEMESTER ${sem.toUpperCase()} TAHUN AJARAN ${ta}`;
    const menimbang = [
      `bahwa dalam rangka memperlancar pelaksanaan proses Kegiatan Belajar Mengajar (KBM) di ${sekolah} pada Semester ${sem} Tahun Ajaran ${ta}, perlu ditetapkan pembagian tugas guru dan tugas tambahan;`,
      'bahwa nama-nama pendidik sebagaimana tercantum dalam lampiran keputusan ini dipandang cakap, memenuhi syarat kualifikasi, dan mampu melaksanakan tugas yang dibebankan;',
      ...(extra ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`] : []),
    ];
    const diktum = [
      {
        label: 'KESATU',
        isi: `Menetapkan pembagian tugas guru dalam kegiatan belajar mengajar, wali kelas, pembina ekstrakurikuler, dan tugas tambahan lainnya pada Semester ${sem} Tahun Ajaran ${ta} sebagaimana tercantum dalam Lampiran Keputusan ini.`,
      },
      {
        label: 'KEDUA',
        isi: 'Masing-masing guru yang mendapat tugas sebagaimana dimaksud pada Diktum KESATU wajib menyusun perangkat pembelajaran, melaksanakan pembelajaran sesuai jadwal, dan melaporkan hasil pelaksanaan tugas secara berkala kepada Kepala Sekolah.',
      },
      {
        label: 'KETIGA',
        isi: `Segala biaya yang timbul akibat pelaksanaan Keputusan ini dibebankan pada anggaran Bantuan Operasional Satuan Pendidikan (BOSP) ${sekolah} Tahun Anggaran berjalan sesuai ketentuan yang berlaku.`,
      },
      {
        label: 'KEEMPAT',
        isi: 'Keputusan ini berlaku sejak tanggal ditetapkan dan apabila di kemudian hari terdapat kekeliruan dalam penetapan ini akan diadakan perbaikan sebagaimana mestinya.',
      },
    ];
    return {
      tentang,
      menimbang,
      mengingat: baseMengingat,
      memperhatikan: `Hasil Rapat Dewan Guru ${sekolah} tentang Pembagian Tugas Mengajar Semester ${sem} Tahun Ajaran ${ta}.`,
      diktum,
      judulLampiran: `PEMBAGIAN TUGAS GURU DAN TUGAS TAMBAHAN\n${sekolah} TAHUN AJARAN ${ta}`,
    };
  }

  if (input.presetId === 'sk-tim-bos') {
    const taYear = ta.split('/')[0] || '2026';
    const tentang =
      input.tentang ||
      `PEMBENTUKAN TIM BANTUAN OPERASIONAL SATUAN PENDIDIKAN (BOS) ${sekolah.toUpperCase()}\nDISTRIK SENTANI KABUPATEN JAYAPURA TAHUN ANGGARAN ${taYear}`;
    const menimbang = [
      `bahwa guna mendukung tertib administrasi dan kelancaran tugas pengelolaan program Bantuan Operasional Satuan Pendidikan (BOS) di ${sekolah} perlu membentuk organisasi pelaksana BOS yang efektif dan efisien sesuai ketentuan Petunjuk Teknis Pengelolaan Dana BOSP yang ditetapkan oleh Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi Republik Indonesia;`,
      `bahwa pendidik, tenaga kependidikan, serta perwakilan komite sekolah dan orang tua peserta didik yang namanya tercantum dalam lampiran keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas pengelolaan dana BOS;`,
      ...(extra
        ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`]
        : [
            `bahwa berdasarkan pertimbangan sebagaimana dimaksud dalam huruf a dan huruf b, perlu menetapkan Keputusan Kepala Sekolah tentang Pembentukan Tim BOS ${sekolah} Tahun Anggaran ${taYear};`,
          ]),
    ];
    const mengingatBos = [
      'Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional (Lembaran Negara Republik Indonesia Tahun 2003 Nomor 78, Tambahan Lembaran Negara Republik Indonesia Nomor 4301);',
      'Undang-Undang Nomor 23 Tahun 2014 tentang Pemerintahan Daerah sebagaimana telah beberapa kali diubah terakhir dengan Undang-Undang Nomor 9 Tahun 2015;',
      'Peraturan Pemerintah Nomor 48 Tahun 2008 tentang Pendanaan Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 18 Tahun 2022;',
      'Peraturan Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi Republik Indonesia Nomor 63 Tahun 2022 tentang Petunjuk Teknis Pengelolaan Dana Bantuan Operasional Satuan Pendidikan beserta perubahannya;',
      'Peraturan Daerah Kabupaten Jayapura tentang Anggaran Pendapatan dan Belanja Daerah Tahun Anggaran berjalan;',
      `Rencana Kerja dan Anggaran Sekolah (RKAS) ${sekolah} Tahun Anggaran berjalan.`,
    ];
    const diktum = [
      {
        label: 'KESATU',
        isi: `Membentuk Tim Pengelola Bantuan Operasional Satuan Pendidikan (BOS) ${sekolah} Tahun Anggaran ${taYear} dengan susunan personalia sebagaimana tercantum dalam Lampiran Keputusan ini.`,
      },
      {
        label: 'KEDUA',
        isi: `Tim sebagaimana dimaksud pada Diktum KESATU mempunyai tugas dan tanggung jawab:\n1. Mengisi dan memutakhirkan data sekolah secara lengkap dan valid ke dalam sistem Dapodik sesuai kondisi riil;\n2. Menyusun Rencana Kerja dan Anggaran Sekolah (RKAS) sesuai hasil Evaluasi Diri dan Rapor Pendidikan;\n3. Mengelola dan merealisasikan penggunaan dana BOS secara tertib, efisien, transparan, dan akuntabel sesuai ketentuan petunjuk teknis;\n4. Mengadministrasikan seluruh bukti transaksi pengeluaran dan menyusun laporan pertanggungjawaban penatausahaan keuangan secara berkala kepada Kepala Sekolah dan Dinas Pendidikan Kabupaten Jayapura.`,
      },
      {
        label: 'KETIGA',
        isi: `Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada alokasi dana Bantuan Operasional Satuan Pendidikan (BOSP) ${sekolah} Tahun Anggaran berjalan sesuai peraturan perundang-undangan yang berlaku.`,
      },
      {
        label: 'KEEMPAT',
        isi: `Keputusan ini berlaku terhitung mulai tanggal ${mulai}${berakhir ? ` sampai dengan ${berakhir}` : ''} dengan ketentuan apabila di kemudian hari terdapat kekeliruan dalam penetapannya akan diadakan perbaikan sebagaimana mestinya.`,
      },
    ];
    return {
      tentang,
      menimbang,
      mengingat: mengingatBos,
      memperhatikan: `Hasil Rapat Dewan Guru, Tenaga Kependidikan, dan Komite Sekolah ${sekolah} tentang Pembentukan Tim Pengelola BOS/BOSP.`,
      diktum,
      judulLampiran: `SUSUNAN TIM BANTUAN OPERASIONAL SEKOLAH (BOS)\n${sekolah.toUpperCase()} DISTRIK SENTANI KABUPATEN JAYAPURA\nTAHUN ANGGARAN ${taYear}`,
    };
  }

  if (input.presetId === 'sk-panitia-uts') {
    const tentang =
      input.tentang ||
      `PEMBENTUKAN PANITIA PENYELENGGARA SUMATIF TENGAH SEMESTER (STS) ${sekolah.toUpperCase()} SEMESTER ${sem.toUpperCase()} TAHUN AJARAN ${ta}`;
    const menimbang = [
      `bahwa dalam rangka mengukur ketercapaian kompetensi dan daya serap peserta didik pada pertengahan semester di ${sekolah} Tahun Ajaran ${ta}, perlu diselenggarakan Sumatif Tengah Semester (STS);`,
      `bahwa demi kelancaran, ketertiban, objektivitas, dan kerahasiaan pelaksanaan ujian, perlu dibentuk Panitia Penyelenggara;`,
      `bahwa pendidik dan tenaga kependidikan yang namanya tercantum dalam lampiran keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas kepanitiaan;`,
      ...(extra ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`] : []),
    ];
    const diktum = [
      {
        label: 'KESATU',
        isi: `Membentuk Panitia Penyelenggara Sumatif Tengah Semester (STS) ${sekolah} Semester ${sem} Tahun Ajaran ${ta} dengan susunan personalia sebagaimana tercantum dalam Lampiran Keputusan ini.`,
      },
      {
        label: 'KEDUA',
        isi: `Panitia sebagaimana dimaksud pada Diktum KESATU bertugas menyusun jadwal dan tata tertib ujian, mengoordinasikan penyusunan kisi-kisi dan naskah soal, mengatur denah dan pengawasan ruang, serta mengolah nilai hasil asesmen untuk dilaporkan kepada Kepala Sekolah.`,
      },
      {
        label: 'KETIGA',
        isi: `Segala pembiayaan yang diperlukan dalam rangka pelaksanaan kegiatan ini dibebankan pada anggaran Bantuan Operasional Satuan Pendidikan (BOSP) ${sekolah} Tahun Anggaran berjalan.`,
      },
      {
        label: 'KEEMPAT',
        isi: `Keputusan ini berlaku terhitung mulai tanggal ${mulai}${berakhir ? ` sampai dengan ${berakhir}` : ''} dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.`,
      },
    ];
    return {
      tentang,
      menimbang,
      mengingat: baseMengingat,
      memperhatikan: `Hasil Rapat Dewan Guru ${sekolah} tentang Persiapan Pelaksanaan Sumatif Tengah Semester (STS) Semester ${sem} Tahun Ajaran ${ta}.`,
      diktum,
      judulLampiran: `SUSUNAN PANITIA PENYELENGGARA SUMATIF TENGAH SEMESTER (STS)\n${sekolah} SEMESTER ${sem.toUpperCase()} TAHUN AJARAN ${ta}`,
    };
  }

  if (input.presetId === 'sk-panitia-uas') {
    const tentang =
      input.tentang ||
      `PEMBENTUKAN PANITIA PENILAIAN / SUMATIF AKHIR SEMESTER (PSAS) ${sekolah.toUpperCase()} SEMESTER ${sem.toUpperCase()} TAHUN AJARAN ${ta}`;
    const menimbang = [
      `bahwa dalam rangka evaluasi hasil belajar peserta didik dan penetapan capaian pembelajaran pada akhir semester di ${sekolah} Tahun Ajaran ${ta}, perlu diselenggarakan Penilaian / Sumatif Akhir Semester (PSAS);`,
      `bahwa untuk menjamin mutu, ketertiban, akuntabilitas, dan kelancaran penyelenggaraan evaluasi akhir semester, perlu dibentuk Panitia Pelaksana;`,
      `bahwa pendidik dan tenaga kependidikan yang namanya tercantum dalam lampiran keputusan ini dipandang memiliki kompetensi dan dedikasi dalam melaksanakan tugas kepanitiaan;`,
      ...(extra ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`] : []),
    ];
    const diktum = [
      {
        label: 'KESATU',
        isi: `Membentuk Panitia Penyelenggara Penilaian / Sumatif Akhir Semester (PSAS) ${sekolah} Semester ${sem} Tahun Ajaran ${ta} dengan susunan personalia sebagaimana tercantum dalam Lampiran Keputusan ini.`,
      },
      {
        label: 'KEDUA',
        isi: `Panitia bertugas menyusun naskah dan perangkat asesmen, mengoordinasikan pelaksanaan pengawasan ruang ujian, mengolah nilai akhir semester peserta didik, memfasilitasi penginputan e-Rapor, serta menyusun laporan pertanggungjawaban kegiatan kepada Kepala Sekolah.`,
      },
      {
        label: 'KETIGA',
        isi: `Segala pembiayaan yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran Bantuan Operasional Satuan Pendidikan (BOSP) ${sekolah} yang relevan sesuai ketentuan yang berlaku.`,
      },
      {
        label: 'KEEMPAT',
        isi: `Keputusan ini berlaku terhitung mulai tanggal ${mulai}${berakhir ? ` sampai dengan ${berakhir}` : ''} dengan ketentuan apabila terdapat kekeliruan akan diadakan perbaikan sebagaimana mestinya.`,
      },
    ];
    return {
      tentang,
      menimbang,
      mengingat: baseMengingat,
      memperhatikan: `Hasil Rapat Dewan Guru ${sekolah} tentang Pelaksanaan Penilaian Sumatif Akhir Semester (PSAS) Semester ${sem} Tahun Ajaran ${ta}.`,
      diktum,
      judulLampiran: `SUSUNAN PANITIA PENILAIAN / SUMATIF AKHIR SEMESTER (PSAS)\n${sekolah} TAHUN AJARAN ${ta}`,
    };
  }

  if (input.presetId === 'sk-panitia-iht') {
    const tentang =
      input.tentang ||
      `PEMBENTUKAN PANITIA IN-HOUSE TRAINING (IHT) DAN WORKSHOP PENINGKATAN KOMPETENSI GURU ${sekolah.toUpperCase()} TAHUN AJARAN ${ta}`;
    const menimbang = [
      `bahwa dalam rangka meningkatkan mutu pembelajaran, penguatan kompetensi pedagogik dan profesional pendidik, serta implementasi Kurikulum Merdeka di ${sekolah}, perlu diselenggarakan kegiatan In-House Training (IHT) dan Workshop;`,
      `bahwa demi kelancaran, efektivitas, dan ketertiban penyelenggaraan kegiatan pelatihan tersebut, perlu dibentuk Panitia Pelaksana;`,
      `bahwa tenaga pendidik dan kependidikan yang namanya tercantum dalam lampiran keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas kepanitiaan;`,
      ...(extra ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`] : []),
    ];
    const diktum = [
      {
        label: 'KESATU',
        isi: `Membentuk Panitia Pelaksana In-House Training (IHT) dan Workshop Peningkatan Kompetensi Guru ${sekolah} Tahun Ajaran ${ta} dengan susunan personalia sebagaimana tercantum dalam Lampiran Keputusan ini.`,
      },
      {
        label: 'KEDUA',
        isi: `Panitia sebagaimana dimaksud pada Diktum KESATU bertugas menyusun agenda dan modul pelatihan, menyiapkan narasumber dan fasilitas workshop, mengoordinasikan keikutsertaan peserta, serta menyusun laporan pertanggungjawaban kegiatan kepada Kepala Sekolah.`,
      },
      {
        label: 'KETIGA',
        isi: `Segala pembiayaan yang timbul atas pelaksanaan kegiatan ini dibebankan pada anggaran Bantuan Operasional Satuan Pendidikan (BOSP) ${sekolah} pada komponen pengembangan profesi guru.`,
      },
      {
        label: 'KEEMPAT',
        isi: `Keputusan ini berlaku terhitung mulai tanggal ${mulai}${berakhir ? ` sampai dengan ${berakhir}` : ''} dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.`,
      },
    ];
    return {
      tentang,
      menimbang,
      mengingat: baseMengingat,
      memperhatikan: `Program Kerja Pengembangan SDM dan Keprofesian Berkelanjutan ${sekolah} Tahun Ajaran ${ta}.`,
      diktum,
      judulLampiran: `SUSUNAN PANITIA IN-HOUSE TRAINING (IHT) DAN WORKSHOP\n${sekolah} TAHUN AJARAN ${ta}`,
    };
  }

  if (input.presetId === 'sk-panitia-fieldtrip') {
    const tentang =
      input.tentang ||
      `PEMBENTUKAN PANITIA FIELD TRIP DAN PEMBELAJARAN LUAR KELAS PESERTA DIDIK ${sekolah.toUpperCase()} TAHUN AJARAN ${ta}`;
    const menimbang = [
      `bahwa untuk memperluas wawasan keilmuan kontekstual, memberikan pengalaman belajar langsung di lingkungan, dan menguatkan karakter profil pelajar di ${sekolah}, perlu diselenggarakan kegiatan Field Trip / Kunjungan Belajar;`,
      `bahwa agar kegiatan berlangsung secara terencana, aman, tertib, dan mencapai tujuan edukatif, perlu dibentuk Panitia Pelaksana;`,
      `bahwa pendidik dan tenaga kependidikan yang namanya tercantum dalam lampiran keputusan ini dipandang mampu membimbing, mendampingi, dan mengawal keselamatan peserta didik;`,
      ...(extra ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`] : []),
    ];
    const diktum = [
      {
        label: 'KESATU',
        isi: `Membentuk Panitia Pelaksana Field Trip dan Pembelajaran Luar Kelas Peserta Didik ${sekolah} Tahun Ajaran ${ta} dengan susunan personalia sebagaimana tercantum dalam Lampiran Keputusan ini.`,
      },
      {
        label: 'KEDUA',
        isi: `Panitia sebagaimana dimaksud pada Diktum KESATU bertugas menyusun rute dan jadwal edukatif, mengurus perizinan instansi/lokasi dan armada transportasi, menyiapkan lembar kerja peserta didik (LKPD), menjaga keamanan dan keselamatan siswa, serta menyusun laporan evaluasi kegiatan.`,
      },
      {
        label: 'KETIGA',
        isi: `Segala pembiayaan yang diperlukan dibebankan pada anggaran sekolah dan sumber pembiayaan yang sah sesuai kesepakatan dan peraturan yang berlaku.`,
      },
      {
        label: 'KEEMPAT',
        isi: `Keputusan ini berlaku terhitung mulai tanggal ${mulai}${berakhir ? ` sampai dengan ${berakhir}` : ''} dengan ketentuan apabila terdapat kekeliruan akan diadakan perbaikan sebagaimana mestinya.`,
      },
    ];
    return {
      tentang,
      menimbang,
      mengingat: baseMengingat,
      memperhatikan: `Hasil Rapat Koordinasi Program Kesiswaan dan Kurikulum ${sekolah} tentang Pembelajaran Luar Kelas.`,
      diktum,
      judulLampiran: `SUSUNAN PANITIA FIELD TRIP DAN PEMBELAJARAN LUAR KELAS\n${sekolah} TAHUN AJARAN ${ta}`,
    };
  }

  if (input.presetId === 'sk-panitia') {
    const tentang =
      input.tentang ||
      `PEMBENTUKAN SUSUNAN PANITIA PELAKSANA ${kegiatan.toUpperCase()} ${sekolah} TAHUN AJARAN ${ta}`;
    const menimbang = [
      `bahwa untuk menjamin kelancaran, ketertiban, dan akuntabilitas penyelenggaraan ${kegiatan} di ${sekolah} Tahun Ajaran ${ta}, perlu dibentuk Panitia Pelaksana;`,
      `bahwa pendidik dan tenaga kependidikan yang namanya tercantum dalam lampiran keputusan ini dipandang memenuhi syarat dan memiliki kompetensi untuk melaksanakan tugas kepanitiaan;`,
      ...(extra ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`] : []),
    ];
    const diktum = [
      {
        label: 'KESATU',
        isi: `Membentuk Panitia Pelaksana ${kegiatan} ${sekolah} Tahun Ajaran ${ta} dengan susunan personalia sebagaimana tercantum dalam Lampiran Keputusan ini.`,
      },
      {
        label: 'KEDUA',
        isi: `Panitia sebagaimana dimaksud pada Diktum KESATU bertugas merencanakan, mengoordinasikan, melaksanakan, serta menyusun laporan pertanggungjawaban pelaksanaan ${kegiatan} kepada Kepala Sekolah${berakhir ? ` paling lambat setelah kegiatan berakhir pada ${berakhir}` : ''}.`,
      },
      {
        label: 'KETIGA',
        isi: 'Segala pembiayaan yang diperlukan dalam rangka pelaksanaan kegiatan ini dibebankan pada anggaran sekolah yang relevan sesuai peraturan perundang-undangan yang berlaku.',
      },
      {
        label: 'KEEMPAT',
        isi: `Keputusan ini berlaku terhitung mulai tanggal ${mulai}${berakhir ? ` sampai dengan ${berakhir}` : ''} dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.`,
      },
    ];
    return {
      tentang,
      menimbang,
      mengingat: baseMengingat,
      memperhatikan: `Hasil Rapat Koordinasi Persiapan ${kegiatan} ${sekolah}.`,
      diktum,
      judulLampiran: `SUSUNAN PANITIA PELAKSANA ${kegiatan.toUpperCase()}\n${sekolah} TAHUN AJARAN ${ta}`,
    };
  }

  if (input.presetId === 'sk-honorer') {
    const penerima = input.namaPenerima || 'Sdr. [Nama Pegawai]';
    const nip = input.nipAtauNuptk ? ` (NUPTK/NIK: ${input.nipAtauNuptk})` : '';
    const jabatan = input.jabatanBaru || 'Guru Tidak Tetap (GTT) / Tenaga Kependidikan';
    const tentang =
      input.tentang ||
      `PENGANGKATAN DAN PENUGASAN ${jabatan.toUpperCase()} PADA ${sekolah} TAHUN AJARAN ${ta}`;
    const menimbang = [
      `bahwa untuk memenuhi kebutuhan tenaga pendidik/kependidikan dan kelancaran pelayanan pendidikan di ${sekolah} Tahun Ajaran ${ta}, perlu mengangkat dan menugaskan tenaga honorer sekolah;`,
      `bahwa Saudara ${penerima}${nip} dipandang memenuhi kualifikasi pendidikan, memiliki dedikasi, serta cakap untuk mengemban tugas sebagai ${jabatan};`,
      ...(extra ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`] : []),
    ];
    const diktum = [
      {
        label: 'KESATU',
        isi: `Mengangkat dan menugaskan Saudara ${penerima}${nip} sebagai ${jabatan} pada ${sekolah} untuk Tahun Ajaran ${ta}.`,
      },
      {
        label: 'KEDUA',
        isi: 'Yang bersangkutan wajib melaksanakan tugas pokok dan fungsi sesuai ketentuan tata tertib sekolah, berpedoman pada etika profesi, serta bertanggung jawab langsung kepada Kepala Sekolah.',
      },
      {
        label: 'KETIGA',
        isi: `Honorarium atas pelaksanaan tugas sebagaimana dimaksud diberikan setiap bulan sesuai kemampuan dan alokasi Dana BOSP ${sekolah} berdasarkan peraturan yang berlaku.`,
      },
      {
        label: 'KEEMPAT',
        isi: `Keputusan ini berlaku mulai tanggal ${mulai}${berakhir ? ` sampai dengan tanggal ${berakhir}` : ''} dan dapat dievaluasi kembali sesuai kebutuhan sekolah.`,
      },
    ];
    return {
      tentang,
      menimbang,
      mengingat: baseMengingat,
      memperhatikan: `Kebutuhan formasi pendidik dan tenaga kependidikan ${sekolah} Tahun Ajaran ${ta}.`,
      diktum,
      judulLampiran: `RINCIAN PENUGASAN TENAGA HONORER\n${sekolah} TAHUN AJARAN ${ta}`,
    };
  }

  if (input.presetId === 'sk-kelulusan') {
    const tentang =
      input.tentang ||
      `PENETAPAN ${kegiatan.toUpperCase()} PESERTA DIDIK ${sekolah} TAHUN AJARAN ${ta}`;
    const menimbang = [
      `bahwa dalam rangka pelaksanaan ${kegiatan} pada ${sekolah} Tahun Ajaran ${ta}, perlu ditetapkan peserta didik yang memenuhi kriteria dan persyaratan yang telah ditentukan;`,
      `bahwa berdasarkan hasil verifikasi dan penilaian dewan guru, nama-nama peserta didik yang tercantum dalam lampiran keputusan ini dinyatakan berhak dan memenuhi syarat;`,
      ...(extra ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`] : []),
    ];
    const diktum = [
      {
        label: 'KESATU',
        isi: `Menetapkan nama-nama peserta didik sebagaimana tercantum dalam Lampiran Keputusan ini dalam rangka ${kegiatan} pada ${sekolah} Tahun Ajaran ${ta}.`,
      },
      {
        label: 'KEDUA',
        isi: 'Peserta didik yang tercantum dalam lampiran keputusan ini berhak memperoleh hak dan dokumen administratif sesuai ketentuan yang berlaku di lingkungan Dinas Pendidikan Kabupaten Jayapura.',
      },
      {
        label: 'KETIGA',
        isi: 'Keputusan ini berlaku sejak tanggal ditetapkan dan apabila di kemudian hari terdapat kekeliruan dalam penetapannya akan diadakan pembetulan seperlunya.',
      },
    ];
    return {
      tentang,
      menimbang,
      mengingat: baseMengingat,
      memperhatikan: `Berita Acara Rapat Pleno Dewan Guru ${sekolah} Tahun Ajaran ${ta}.`,
      diktum,
      judulLampiran: `DAFTAR PESERTA DIDIK ${kegiatan.toUpperCase()}\n${sekolah} TAHUN AJARAN ${ta}`,
    };
  }

  // sk-kustom
  const tentang =
    input.tentang || `${kegiatan.toUpperCase()} DI LINGKUNGAN ${sekolah} TAHUN AJARAN ${ta}`;
  const menimbang = [
    `bahwa untuk tertib administrasi dan kelancaran pelaksanaan ${kegiatan} di ${sekolah}, perlu menetapkan Surat Keputusan Kepala Sekolah;`,
    ...(extra
      ? [`bahwa ${extra.replace(/^[Bb]ahwa\s+/, '').replace(/\.$/, '')};`]
      : [
          'bahwa pihak-pihak yang ditetapkan dalam keputusan ini dipandang cakap dan bertanggung jawab dalam melaksanakan tugas dimaksud;',
        ]),
  ];
  const diktum = [
    {
      label: 'KESATU',
      isi: `Menetapkan pelaksanaan ${kegiatan} pada ${sekolah} Tahun Ajaran ${ta}${input.namaPenerima ? ` dengan menunjuk ${input.namaPenerima}${input.jabatanBaru ? ` sebagai ${input.jabatanBaru}` : ''}` : ''}${input.sertakanLampiran ? ' sebagaimana tercantum pada lampiran keputusan ini' : ''}.`,
    },
    {
      label: 'KEDUA',
      isi: 'Pelaksanaan tugas sebagaimana dimaksud pada Diktum KESATU dilaporkan hasilnya kepada Kepala Sekolah sesuai ketentuan yang berlaku.',
    },
    {
      label: 'KETIGA',
      isi: `Keputusan ini berlaku mulai tanggal ${mulai} dan apabila terdapat kekeliruan di kemudian hari akan dilakukan perbaikan sebagaimana mestinya.`,
    },
  ];
  return {
    tentang,
    menimbang,
    mengingat: baseMengingat,
    memperhatikan: '',
    diktum,
    judulLampiran: `LAMPIRAN KEPUTUSAN ${kegiatan.toUpperCase()}\n${sekolah}`,
  };
}

export function generateKeteranganNarrative(
  input: Pick<
    KeteranganData,
    | 'presetId'
    | 'kategoriSubjek'
    | 'namaSubjek'
    | 'kelasAtauJabatan'
    | 'tahunAjaran'
    | 'keperluan'
    | 'sekolahTujuan'
    | 'alasanPindah'
    | 'detailTambahan'
  >,
  school: SchoolConfig
): Pick<KeteranganData, 'kalimatPembuka' | 'isiKeterangan' | 'kalimatPenutup'> {
  const sekolah = school.namaSekolah;
  const ta = input.tahunAjaran || '2026/2027';
  const nama = input.namaSubjek || '[Nama Lengkap]';
  const kelasJabatan = input.kelasAtauJabatan || (input.kategoriSubjek === 'siswa' ? 'VIII' : 'Guru Mata Pelajaran');
  const keperluan = input.keperluan || 'administrasi yang bersangkutan';
  const extra = input.detailTambahan?.trim() ? ` ${input.detailTambahan.trim()}` : '';

  const kalimatPembuka = `Yang bertanda tangan di bawah ini, Kepala ${sekolah}, Kecamatan Sentani, Kabupaten Jayapura, menerangkan dengan sesungguhnya bahwa:`;

  let isiKeterangan = '';
  if (input.presetId === 'ket-aktif-siswa') {
    isiKeterangan = `Adalah benar nama tersebut di atas merupakan peserta didik aktif yang terdaftar dan mengikuti kegiatan belajar mengajar di ${sekolah} pada Kelas ${kelasJabatan} Tahun Ajaran ${ta}. Surat keterangan ini diterbitkan sebagai persyaratan untuk ${keperluan}.${extra}`;
  } else if (input.presetId === 'ket-kelakuan-baik') {
    isiKeterangan = `Adalah benar peserta didik yang terdaftar di ${sekolah} pada Kelas ${kelasJabatan} Tahun Ajaran ${ta}. Berdasarkan catatan pembinaan kesiswaan dan bimbingan konseling sekolah, yang bersangkutan selama menempuh pendidikan di ${sekolah} senantiasa berkelakuan baik, menaati tata tertib sekolah, serta tidak pernah terlibat dalam pelanggaran disiplin berat maupun penyalahgunaan narkotika/obat terlarang. Surat keterangan ini diberikan untuk keperluan ${keperluan}.${extra}`;
  } else if (input.presetId === 'ket-pindah') {
    const tujuan = input.sekolahTujuan || '[Nama Sekolah Tujuan]';
    const alasan = input.alasanPindah || 'mengikuti kepindahan domisili orang tua/wali';
    isiKeterangan = `Adalah benar peserta didik aktif ${sekolah} pada Kelas ${kelasJabatan} Tahun Ajaran ${ta}. Bersama ini menerangkan bahwa yang bersangkutan mengajukan pindah sekolah (mutasi) ke ${tujuan} dikarenakan ${alasan}. Seluruh kewajiban administrasi peserta didik di ${sekolah} telah diselesaikan dengan baik sesuai ketentuan yang berlaku.${extra}`;
  } else if (input.presetId === 'ket-aktif-guru') {
    isiKeterangan = `Adalah benar pendidik/tenaga kependidikan yang aktif bertugas di ${sekolah} dengan jabatan sebagai ${kelasJabatan} pada Tahun Ajaran ${ta}. Yang bersangkutan melaksanakan tugas kedinasan secara penuh dengan penuh rasa tanggung jawab. Surat keterangan ini dibuat untuk melengkapi persyaratan ${keperluan}.${extra}`;
  } else if (input.presetId === 'ket-aktif-tugas') {
    isiKeterangan = `Adalah benar nama tersebut di atas adalah Pendidik / Tenaga Kependidikan yang aktif bertugas di ${sekolah} dengan jabatan sebagai ${kelasJabatan} pada Tahun Ajaran ${ta}. Berdasarkan catatan absensi dan kepegawaian sekolah, yang bersangkutan secara nyata dan terus-menerus melaksanakan tugas kedinasan di ${sekolah} tanpa putus hingga saat ini. Surat keterangan aktif melaksanakan tugas ini dibuat untuk keperluan ${keperluan}.${extra}`;
  } else if (input.presetId === 'ket-usul-pppk-baru') {
    isiKeterangan = `Adalah benar pegawai non-ASN / tenaga honorer yang aktif mengabdi di ${sekolah} dengan jabatan sebagai ${kelasJabatan} pada Tahun Ajaran ${ta}. Yang bersangkutan telah memenuhi seluruh persyaratan masa pengabdian, kualifikasi akademik, dan administrasi kepegawaian. Sehubungan dengan hal tersebut, pihak sekolah mengusulkan yang bersangkutan untuk dapat diangkat sebagai Calon Pegawai Pemerintah dengan Perjanjian Kerja (PPPK) di lingkungan kerja ${sekolah}. Surat usul pengangkatan baru ini dibuat untuk melengkapi persyaratan ${keperluan}.${extra}`;
  } else if (input.presetId === 'ket-usul-pppk-perpanjangan') {
    isiKeterangan = `Adalah benar Pegawai Pemerintah dengan Perjanjian Kerja (PPPK) yang aktif melaksanakan tugas di ${sekolah} dengan jabatan sebagai ${kelasJabatan} pada Tahun Ajaran ${ta}. Berdasarkan hasil evaluasi kinerja yang baik serta kesinambungan kebutuhan organisasi unit kerja ${sekolah}, yang bersangkutan diusulkan untuk perpanjangan masa perjanjian kerja / kontrak kerja PPPK. Surat usul perpanjangan masa kerja ini dibuat untuk melengkapi persyaratan ${keperluan}.${extra}`;
  } else {
    isiKeterangan = `Adalah benar bagian dari warga ${sekolah} (${kelasJabatan}) pada Tahun Ajaran ${ta}. Surat keterangan ini diterbitkan secara resmi guna menerangkan bahwa ${nama} benar memerlukan dokumen ini untuk kepentingan ${keperluan}.${extra}`;
  }

  const kalimatPenutup =
    'Demikian surat keterangan ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.';

  return { kalimatPembuka, isiKeterangan, kalimatPenutup };
}

export function generatePemberitahuanNarrative(
  input: Pick<
    PemberitahuanData,
    | 'presetId'
    | 'hal'
    | 'hariTanggal'
    | 'waktu'
    | 'tempat'
    | 'agendaAtauIsi'
    | 'himbauanTambahan'
  >,
  school: SchoolConfig
): Pick<PemberitahuanData, 'hal' | 'paragrafPembuka' | 'paragrafIsi' | 'paragrafPenutup'> {
  const sekolah = resolvePemberitahuanSchoolName(school.namaSekolah, input.tempat);
  const agenda = input.agendaAtauIsi || 'kegiatan sekolah';
  const tambahan = input.himbauanTambahan?.trim();

  if (input.presetId === 'pem-rapat-ortu') {
    const hal = input.hal || 'Pemberitahuan & Undangan Rapat Orang Tua/Wali Peserta Didik';
    return {
      hal,
      paragrafPembuka: `Sehubungan dengan agenda program kerja ${sekolah} dalam rangka peningkatan mutu pembelajaran dan pembinaan karakter peserta didik, kami mengharapkan kehadiran Bapak/Ibu Orang Tua/Wali Peserta Didik pada pertemuan yang akan dilaksanakan pada:`,
      paragrafIsi: `Mengingat pentingnya agenda pembahasan mengenai ${agenda}, kami mohon kehadiran Bapak/Ibu tepat pada waktunya.${tambahan ? ` ${tambahan}` : ''}`,
      paragrafPenutup:
        'Demikian surat pemberitahuan dan undangan ini kami sampaikan. Atas perhatian, dukungan, dan kehadiran Bapak/Ibu, kami ucapkan terima kasih.',
    };
  }

  if (input.presetId === 'pem-ujian') {
    const combinedText = `${agenda} ${input.hal || ''}`.toLowerCase();
    const isPembagianHasil =
      combinedText.includes('pembagian') ||
      combinedText.includes('rapor') ||
      combinedText.includes('pengambilan') ||
      combinedText.includes('penyerahan') ||
      combinedText.includes('hasil belajar') ||
      combinedText.includes('hasil penilaian');

    const hal =
      input.hal ||
      (isPembagianHasil
        ? 'Pemberitahuan Pembagian Hasil Penilaian Sumatif Akhir Semester (PSAS) / Rapor'
        : 'Pemberitahuan Pelaksanaan Evaluasi Pembelajaran / Ujian');

    return {
      hal,
      paragrafPembuka: `Berdasarkan Kalender Pendidikan Dinas Pendidikan Kabupaten Jayapura serta Program Akademik ${sekolah}, bersama ini kami memberitahukan kepada Bapak/Ibu Orang Tua/Wali Peserta Didik bahwa sekolah akan menyelenggarakan ${agenda} sesuai jadwal berikut:`,
      paragrafIsi: isPembagianHasil
        ? `Sehubungan dengan hal tersebut, kami mengharapkan kehadiran Bapak/Ibu Orang Tua/Wali Peserta Didik secara langsung untuk menerima laporan hasil belajar putra/putrinya serta berkonsultasi mengenai perkembangan akademik dan sikap selama satu semester.${tambahan ? ` ${tambahan}` : ''}`
        : `Sehubungan dengan hal tersebut, kami memohon kerja sama Bapak/Ibu untuk membimbing serta memastikan putra/putrinya mempersiapkan diri dengan baik, menjaga kesehatan, dan hadir tepat waktu sesuai tata tertib sekolah.${tambahan ? ` ${tambahan}` : ''}`,
      paragrafPenutup: isPembagianHasil
        ? 'Demikian surat pemberitahuan ini kami sampaikan. Atas perhatian, kehadiran, dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.'
        : 'Demikian pemberitahuan ini kami sampaikan untuk diketahui dan dilaksanakan sebagaimana mestinya. Terima kasih atas perhatian dan kerja sama Bapak/Ibu.',
    };
  }

  if (input.presetId === 'pem-kegiatan') {
    const hal = input.hal || `Pemberitahuan Pelaksanaan ${agenda}`;
    return {
      hal,
      paragrafPembuka: `Dalam rangka mendukung pelaksanaan program sekolah dan kalender pendidikan ${sekolah}, bersama ini kami sampaikan pemberitahuan resmi mengenai pelaksanaan ${agenda} dengan rincian sebagai berikut:`,
      paragrafIsi: `Seluruh warga sekolah dan orang tua/wali peserta didik diharapkan dapat menyesuaikan jadwal serta memperhatikan ketentuan pelaksanaan kegiatan dimaksud.${tambahan ? ` ${tambahan}` : ''}`,
      paragrafPenutup:
        'Demikian surat pemberitahuan ini disampaikan. Atas perhatian dan kerja sama seluruh pihak, kami sampaikan terima kasih.',
    };
  }

  if (input.presetId === 'pem-panggilan') {
    const hal = input.hal || 'Pemberitahuan dan Pemanggilan Orang Tua/Wali Peserta Didik';
    return {
      hal,
      paragrafPembuka: `Sehubungan dengan pembinaan kedisiplinan, kehadiran, dan perkembangan akademik peserta didik di ${sekolah}, bersama ini kami mengundang Bapak/Ibu Orang Tua/Wali Peserta Didik untuk hadir berkonsultasi bersama pihak sekolah pada:`,
      paragrafIsi: `Pertemuan ini sangat diperlukan guna membahas dan mencari solusi terbaik terkait ${agenda}.${tambahan ? ` ${tambahan}` : ' Apabila berhalangan hadir pada waktu tersebut, mohon dapat menghubungi Wali Kelas atau Bagian Kesiswaan sebelumnya.'}`,
      paragrafPenutup:
        'Demikian surat pemberitahuan ini kami sampaikan. Besar harapan kami atas kehadiran Bapak/Ibu demi kebaikan bersama. Terima kasih.',
    };
  }

  // pem-kustom
  const hal = input.hal || `Pemberitahuan Resmi ${sekolah}`;
  return {
    hal,
    paragrafPembuka: `Melalui surat ini, pimpinan ${sekolah} menyampaikan pemberitahuan resmi terkait ${agenda} kepada seluruh pihak yang berkepentingan dengan keterangan pelaksanaan sebagai berikut:`,
    paragrafIsi: `${tambahan || 'Mohon kiranya informasi ini dapat diperhatikan dan ditindaklanjuti sesuai ketentuan yang berlaku di lingkungan sekolah.'}`,
    paragrafPenutup:
      'Demikian surat pemberitahuan ini kami buat untuk menjadi perhatian bersama. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.',
  };
}

export function createInitialSKData(school: SchoolConfig, seq = 1): SKData {
  const baseInput = {
    presetId: 'sk-mengajar' as SKPresetId,
    tentang: '',
    tahunAjaran: '2026/2027',
    semester: 'Ganjil' as const,
    namaKegiatan: 'Kegiatan Belajar Mengajar dan Tugas Tambahan Guru',
    namaPenerima: '',
    nipAtauNuptk: '',
    jabatanBaru: '',
    tanggalMulai: DEFAULT_TODAY,
    tanggalBerakhir: '',
    penjelasanTambahan: '',
    sertakanLampiran: true,
  };
  const narrative = generateSKNarrative(baseInput, school);
  return {
    ...baseInput,
    nomorSurat: buildDefaultNomorSurat('sk', seq, school, DEFAULT_TODAY),
    tanggalSurat: DEFAULT_TODAY,
    ...narrative,
    tembusan: [
      'Kepala Dinas Pendidikan Kabupaten Jayapura',
      `Pengawas Pembina ${school.namaSekolah}`,
      'Arsip',
    ],
    kolomLampiran: ['Nama / NIP', 'Pangkat / Golongan', 'Tugas Mengajar / Tambahan'],
    barisLampiran: [
      {
        id: 'row-1',
        col1: 'Yohanis Suebu, S.Pd\nNIP. 19790312 200604 1 011',
        col2: 'Penata Tk. I, III/d',
        col3: 'Guru Matematika (24 JP)\nWakil Kepala Sekolah Urusan Kurikulum',
      },
      {
        id: 'row-2',
        col1: 'Maria Magdalena Wally, S.Pd\nNIP. 19840721 201001 2 015',
        col2: 'Penata, III/c',
        col3: 'Guru Bahasa Indonesia (24 JP)\nWali Kelas VIII A',
      },
      {
        id: 'row-3',
        col1: 'Lukas Kambuaya, S.Pd\nNIP. 19891105 201903 1 004',
        col2: 'Penata Muda Tk. I, III/b',
        col3: 'Kepala Laboratorium IPA',
      },
    ],
    isManualText: false,
  };
}

export function createInitialKeteranganData(school: SchoolConfig, seq = 2): KeteranganData {
  const baseInput = {
    presetId: 'ket-aktif-siswa' as KeteranganPresetId,
    kategoriSubjek: 'siswa' as const,
    namaSubjek: 'Agustinus Ohee',
    nomorInduk: '20240145 / 0098412345',
    tempatTanggalLahir: 'Sentani, 14 Agustus 2011',
    jenisKelamin: 'Laki-laki' as const,
    kelasAtauJabatan: 'VIII A',
    namaOrangTua: 'Yakob Ohee',
    alamatSubjek: 'Kampung Hobong, Distrik Sentani, Kabupaten Jayapura',
    keperluan: 'Pengurusan Beasiswa Program Indonesia Pintar (PIP)',
    tahunAjaran: '2026/2027',
    sekolahTujuan: '',
    alasanPindah: '',
    detailTambahan: '',
  };
  const narrative = generateKeteranganNarrative(baseInput, school);
  return {
    ...baseInput,
    nomorSurat: buildDefaultNomorSurat('keterangan', seq, school, DEFAULT_TODAY),
    tanggalSurat: DEFAULT_TODAY,
    ...narrative,
    isManualText: false,
  };
}

export function createInitialPemberitahuanData(
  school: SchoolConfig,
  seq = 3
): PemberitahuanData {
  const baseInput = {
    presetId: 'pem-rapat-ortu' as PemberitahuanPresetId,
    hal: '',
    hariTanggal: 'Sabtu, 5 Desember 2026',
    waktu: '09.00 WIT s.d. Selesai',
    tempat: `Aula ${formatSchoolTitleCase(school.namaSekolah)}`,
    agendaAtauIsi: 'Persiapan Penilaian Akhir Semester Ganjil dan Program Sekolah Tahun Ajaran 2026/2027',
    himbauanTambahan: 'Diharapkan orang tua/wali hadir tepat waktu tanpa diwakilkan.',
  };
  const narrative = generatePemberitahuanNarrative(baseInput, school);
  return {
    ...baseInput,
    nomorSurat: buildDefaultNomorSurat('pemberitahuan', seq, school, DEFAULT_TODAY),
    tanggalSurat: DEFAULT_TODAY,
    lampiran: '-',
    kepadaYth: `Bapak/Ibu Orang Tua/Wali Peserta Didik\nKelas VII, VIII, dan IX ${school.namaSekolah}`,
    diTempat: 'Sentani',
    salamPembuka: 'Dengan hormat,',
    ...narrative,
    sertakanTabelDetail: true,
    tembusan: [`Ketua Komite ${formatSchoolTitleCase(school.namaSekolah)}`, 'Arsip'],
    siswaPenerima: [],
    selectedSiswaIndex: 0,
    isManualText: false,
  };
}

export function generateTugasNarrative(
  input: Pick<
    TugasData,
    | 'presetId'
    | 'dasarSuratInput'
    | 'alasanPenugasan'
    | 'tujuanTugas'
    | 'tempatTujuan'
    | 'tanggalMulai'
    | 'tanggalSelesai'
    | 'waktuPelaksanaan'
    | 'sumberBiaya'
    | 'kewajibanLaporan'
    | 'catatanTambahan'
  >,
  school: SchoolConfig
): Pick<TugasData, 'dasarList' | 'untukList' | 'kalimatPenutup'> {
  const sekolah = formatSchoolTitleCase(school.namaSekolah);
  const mulai = input.tanggalMulai
    ? formatIndonesianDate(input.tanggalMulai)
    : '[Tanggal Mulai]';
  const selesai = input.tanggalSelesai
    ? formatIndonesianDate(input.tanggalSelesai)
    : '';
  const rentangTanggal =
    selesai && selesai !== mulai ? `${mulai} s.d. ${selesai}` : mulai;
  const waktu = input.waktuPelaksanaan?.trim() || '08.00 WIT s.d. Selesai';
  const tempat = input.tempatTujuan?.trim() || 'Sentani, Kabupaten Jayapura';
  const tujuan =
    input.tujuanTugas?.trim() || 'melaksanakan tugas kedinasan sekolah';
  const alasan =
    input.alasanPenugasan?.trim() ||
    `dalam rangka kelancaran program kerja dan pemenuhan keterwakilan resmi ${sekolah}`;
  const dasarInput = input.dasarSuratInput?.trim();
  const sumberBiaya =
    input.sumberBiaya?.trim() ||
    `Dana Bantuan Operasional Satuan Pendidikan (BOSP) ${sekolah} Tahun Anggaran berjalan`;
  const laporan =
    input.kewajibanLaporan?.trim() ||
    'Melaksanakan perintah tugas ini dengan penuh rasa tanggung jawab serta menyampaikan laporan tertulis hasil pelaksanaan tugas kepada Kepala Sekolah setelah selesai kegiatan.';
  const catatan = input.catatanTambahan?.trim();

  const dasarList: string[] = [];
  if (dasarInput) {
    dasarList.push(dasarInput.endsWith(';') ? dasarInput : `${dasarInput};`);
  }

  if (input.presetId === 'spt-dinas-luar') {
    dasarList.push(
      `Program Kerja dan Anggaran ${sekolah} Tahun Ajaran berjalan;`,
      `Pertimbangan/Alasan: ${alasan}.`
    );
  } else if (input.presetId === 'spt-diklat') {
    dasarList.push(
      `Program Pengembangan Keprofesian Berkelanjutan dan Peningkatan Mutu Pendidik ${sekolah};`,
      `Pertimbangan/Alasan: ${alasan}.`
    );
  } else if (input.presetId === 'spt-pendampingan') {
    dasarList.push(
      `Program Kesiswaan dan Pembinaan Prestasi Peserta Didik ${sekolah};`,
      `Pertimbangan/Alasan: ${alasan}.`
    );
  } else if (input.presetId === 'spt-pengawas') {
    dasarList.push(
      `Ketentuan Tata Kelola Administrasi dan Evaluasi Pendidikan pada ${sekolah};`,
      `Pertimbangan/Alasan: ${alasan}.`
    );
  } else {
    dasarList.push(
      `Program Kerja ${sekolah} Tahun Ajaran berjalan;`,
      `Pertimbangan/Alasan: ${alasan}.`
    );
  }

  const untukList: string[] = [
    `Melaksanakan tugas sebagai perwakilan resmi ${sekolah} untuk ${tujuan.replace(/^[Uu]ntuk\s+/, '')}, dengan alasan ${alasan.charAt(0).toLowerCase() + alasan.slice(1).replace(/\.$/, '')}.`,
    `Pelaksanaan tugas bertempat di ${tempat}, pada tanggal ${rentangTanggal}, pukul ${waktu}.`,
    `Segala biaya yang timbul sehubungan dengan pelaksanaan tugas ini dibebankan pada ${sumberBiaya}.`,
  ];

  if (catatan) {
    untukList.push(catatan.endsWith('.') ? catatan : `${catatan}.`);
  }

  untukList.push(laporan.endsWith('.') ? laporan : `${laporan}.`);

  const kalimatPenutup =
    'Demikian Surat Perintah Tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab dan dipergunakan sebagaimana mestinya.';

  return {
    dasarList,
    untukList,
    kalimatPenutup,
  };
}

export function createInitialTugasData(
  school: SchoolConfig,
  seq = 4
): TugasData {
  const baseInput = {
    presetId: 'spt-dinas-luar' as TugasPresetId,
    dasarSuratInput:
      'Surat Undangan Kepala Dinas Pendidikan Kabupaten Jayapura Nomor: 420/214/DISDIK tentang Rapat Koordinasi Implementasi Kurikulum dan Pengelolaan BOSP',
    alasanPenugasan:
      'diperlukannya perwakilan resmi sekolah untuk menerima arahan teknis, sinkronisasi data Dapodik, serta penyelarasan program kerja tahun ajaran 2026/2027',
    tujuanTugas:
      'mengikuti Rapat Koordinasi Kepala Sekolah, Wakil Kepala Sekolah, dan Operator/Bendahara Tingkat SMP Se-Kabupaten Jayapura',
    tempatTujuan: 'Aula Dinas Pendidikan Kabupaten Jayapura, Kompleks Perkantoran Gunung Merah Sentani',
    tanggalMulai: DEFAULT_TODAY,
    tanggalSelesai: DEFAULT_TODAY,
    waktuPelaksanaan: '08.30 WIT s.d. Selesai',
    sumberBiaya: `Dana BOSP ${formatSchoolTitleCase(school.namaSekolah)} Tahun Anggaran berjalan`,
    kewajibanLaporan:
      'Melaporkan hasil pelaksanaan tugas secara lisan dan tertulis kepada Kepala Sekolah selambat-lambatnya 2 (dua) hari kerja setelah kegiatan selesai',
    catatanTambahan:
      'Membawa dokumen profil sekolah, rekapitulasi RKAS, serta mengenakan pakaian dinas harian yang berlaku.',
  };

  const narrative = generateTugasNarrative(baseInput, school);

  return {
    ...baseInput,
    nomorSurat: buildDefaultNomorSurat('tugas', seq, school, DEFAULT_TODAY),
    tanggalSurat: DEFAULT_TODAY,
    penerimaTugas: [
      {
        id: 'spt-emp-1',
        nama: 'Yohanis Suebu, S.Pd',
        nip: '19790312 200604 1 011',
        pangkatGolongan: 'Penata Tk. I, III/d',
        jabatan: 'Wakil Kepala Sekolah Urusan Kurikulum',
      },
      {
        id: 'spt-emp-2',
        nama: 'Maria Magdalena Wally, S.Pd',
        nip: '19840721 201001 2 015',
        pangkatGolongan: 'Penata, III/c',
        jabatan: 'Bendahara BOS / Guru Bahasa Indonesia',
      },
    ],
    ...narrative,
    tembusan: [
      'Kepala Dinas Pendidikan Kabupaten Jayapura',
      'Arsip Kepegawaian Sekolah',
    ],
    isManualText: false,
  };
}

export function generateKuasaNarrative(
  input: Pick<
    KuasaData,
    | 'presetId'
    | 'alasanPemberianKuasa'
    | 'keperluanKuasa'
    | 'instansiTujuan'
    | 'rincianWewenang'
    | 'masaBerlaku'
    | 'hakSubstitusi'
  >,
  school: SchoolConfig
): Pick<
  KuasaData,
  'kalimatPembuka' | 'kalimatAlasan' | 'daftarKuasa' | 'kalimatPenutup'
> {
  const sekolah = formatSchoolTitleCase(school.namaSekolah);
  const alasan =
    input.alasanPemberianKuasa?.trim() ||
    `karena adanya tugas kedinasan lain di luar lingkungan ${sekolah} pada waktu yang bersamaan sehingga tidak dapat hadir secara langsung`;
  const keperluan =
    input.keperluanKuasa?.trim() ||
    `mengurus dan menyelesaikan keperluan administrasi ${sekolah}`;
  const instansi = input.instansiTujuan?.trim() || 'instansi terkait';
  const masa =
    input.masaBerlaku?.trim() ||
    'sejak Surat Kuasa ini ditandatangani sampai dengan selesainya urusan tersebut';

  const normalizedAlasan =
    alasan.charAt(0).toLowerCase() + alasan.slice(1).replace(/\.$/, '');
  const normalizedKeperluan =
    keperluan.charAt(0).toLowerCase() + keperluan.slice(1).replace(/\.$/, '');

  const kalimatPembuka = 'Yang bertanda tangan di bawah ini:';

  const kalimatAlasan = `Adapun pemberian kuasa ini dilakukan dengan alasan ${normalizedAlasan}. Untuk itu, Pihak Pertama memberikan kuasa kepada Pihak Kedua guna ${normalizedKeperluan} pada ${instansi}, dengan masa berlaku ${masa}, meliputi kewenangan sebagai berikut:`;

  const parsedWewenang = (input.rincianWewenang || '')
    .split('\n')
    .map((line) => line.trim().replace(/^\d+[.)]\s*/, ''))
    .filter(Boolean);

  const daftarKuasa =
    parsedWewenang.length > 0
      ? parsedWewenang
      : [
          `Menghadap pejabat atau petugas yang berwenang pada ${instansi};`,
          `Menyerahkan, memeriksa, menerima, dan menandatangani dokumen administrasi serta tanda terima terkait ${normalizedKeperluan};`,
          `Melaporkan hasil pelaksanaan kuasa beserta seluruh dokumen asli kepada Pihak Pertama.`,
        ];

  const klausulSubstitusi = input.hakSubstitusi
    ? 'Surat Kuasa ini diberikan dengan hak substitusi apabila dipandang perlu guna kelancaran pelaksanaan urusan dimaksud. '
    : 'Surat Kuasa ini diberikan tanpa hak substitusi dan hanya berlaku untuk keperluan sebagaimana tercantum di atas. ';

  const kalimatPenutup = `${klausulSubstitusi}Demikian Surat Kuasa ini dibuat dengan sebenarnya dalam keadaan sadar dan tanpa paksaan dari pihak mana pun untuk dapat dipergunakan sebagaimana mestinya.`;

  return {
    kalimatPembuka,
    kalimatAlasan,
    daftarKuasa,
    kalimatPenutup,
  };
}

export function createInitialKuasaData(
  school: SchoolConfig,
  seq = 5
): KuasaData {
  const sekolah = formatSchoolTitleCase(school.namaSekolah);
  const baseInput = {
    presetId: 'kuasa-bank-bos' as KuasaPresetId,
    gunakanKop: true,
    alasanPemberianKuasa:
      `Pihak Pertama sedang melaksanakan tugas kedinasan dan rapat koordinasi pimpinan sekolah di Dinas Pendidikan Kabupaten Jayapura pada waktu yang bersamaan sehingga berhalangan hadir secara langsung di kantor bank`,
    keperluanKuasa:
      `mengurus administrasi rekening, mencetak rekening koran, serta melakukan transaksi penarikan/pemindahbukuan Dana BOSP ${sekolah}`,
    instansiTujuan: 'PT Bank Pembangunan Daerah Papua (Bank Papua) Cabang Sentani',
    rincianWewenang: [
      `Menghadap Petugas/Pejabat PT Bank Papua Cabang Sentani untuk keperluan administrasi rekening resmi ${sekolah}`,
      'Mengajukan permintaan pencetakan rekening koran, verifikasi saldo, serta pembaruan data spesimen/token transaksi BOSP',
      'Menandatangani slip transaksi, formulir administrasi perbankan, dan tanda terima sesuai ketentuan RKAS dan Juknis BOSP yang berlaku',
      'Menyerahkan seluruh bukti transaksi dan dokumen perbankan asli kepada Kepala Sekolah sebagai bentuk pertanggungjawaban',
    ].join('\n'),
    masaBerlaku: `${formatIndonesianDate(DEFAULT_TODAY)} sampai dengan selesainya proses administrasi tersebut`,
    hakSubstitusi: false,
    sertakanMaterai: true,
  };

  const narrative = generateKuasaNarrative(baseInput, school);

  return {
    ...baseInput,
    nomorSurat: buildDefaultNomorSurat('kuasa', seq, school, DEFAULT_TODAY),
    tanggalSurat: DEFAULT_TODAY,
    tempatSurat: school.kotaSurat || 'Sentani',
    pemberiNama: school.namaKepalaSekolah,
    pemberiLabelIdentitas: 'NIP',
    pemberiNipAtauNik: school.nipKepalaSekolah,
    pemberiPangkatGolongan: school.pangkatKepalaSekolah,
    pemberiJabatan: `Kepala ${sekolah}`,
    pemberiAlamat: school.alamat,
    penerimaNama: 'Maria Magdalena Wally, S.Pd',
    penerimaLabelIdentitas: 'NIP',
    penerimaNipAtauNik: '19840721 201001 2 015',
    penerimaPangkatGolongan: 'Penata, III/c',
    penerimaJabatan: `Bendahara BOS / Guru ${sekolah}`,
    penerimaAlamat: 'Kompleks BTN Sentani, Distrik Sentani, Kabupaten Jayapura',
    ...narrative,
    isManualText: false,
  };
}
