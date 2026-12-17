import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileDown,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  KETERANGAN_PRESETS,
  KUASA_PRESETS,
  PEMBERITAHUAN_PRESETS,
  SK_PRESETS,
  TUGAS_PRESETS,
  generateKeteranganNarrative,
  generateKuasaNarrative,
  generatePemberitahuanNarrative,
  generateSKNarrative,
  generateTugasNarrative,
} from '../data/presets';
import {
  KeteranganData,
  KeteranganPresetId,
  KuasaData,
  KuasaPresetId,
  LetterType,
  PemberitahuanData,
  PemberitahuanPresetId,
  SKData,
  SKPresetId,
  SchoolConfig,
  TugasAssignee,
  TugasData,
  TugasPresetId,
} from '../types/letter';
import {
  buildDefaultNomorSurat,
  exportBatchPemberitahuanToWordDoc,
  formatSchoolTitleCase,
  resolvePemberitahuanSchoolName,
} from '../utils/exportDoc';
import {
  downloadStudentTemplateCsv,
  downloadStudentTemplateXlsx,
  formatKepadaUjian,
  parseStudentFile,
} from '../utils/studentImport';

interface LetterFormProps {
  activeType: LetterType;
  onChangeType: (type: LetterType) => void;
  school: SchoolConfig;
  sk: SKData;
  onChangeSK: (next: SKData) => void;
  keterangan: KeteranganData;
  onChangeKeterangan: (next: KeteranganData) => void;
  pemberitahuan: PemberitahuanData;
  onChangePemberitahuan: (next: PemberitahuanData) => void;
  tugas: TugasData;
  onChangeTugas: (next: TugasData) => void;
  kuasa: KuasaData;
  onChangeKuasa: (next: KuasaData) => void;
  nextSequenceSK: number;
  nextSequenceKeterangan: number;
  nextSequencePemberitahuan: number;
  nextSequenceTugas: number;
  nextSequenceKuasa: number;
  onPrintAllStudents?: () => void;
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 transition-colors';

const labelClass = 'block text-xs font-medium text-slate-700 mb-1.5';

export const LetterForm: React.FC<LetterFormProps> = ({
  activeType,
  onChangeType,
  school,
  sk,
  onChangeSK,
  keterangan,
  onChangeKeterangan,
  pemberitahuan,
  onChangePemberitahuan,
  tugas,
  onChangeTugas,
  kuasa,
  onChangeKuasa,
  nextSequenceSK,
  nextSequenceKeterangan,
  nextSequencePemberitahuan,
  nextSequenceTugas,
  nextSequenceKuasa,
  onPrintAllStudents,
}) => {
  const [showNarrativeEditor, setShowNarrativeEditor] = useState(false);
  const [studentUploadError, setStudentUploadError] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [manualNama, setManualNama] = useState('');
  const [manualKelas, setManualKelas] = useState('');

  // === SK Handlers ===
  const updateSKField = <K extends keyof SKData>(
    key: K,
    value: SKData[K],
    forceRegenerate = false
  ) => {
    const updated: SKData = { ...sk, [key]: value };
    if (!updated.isManualText || forceRegenerate) {
      const narrative = generateSKNarrative(
        {
          ...updated,
          tentang: key === 'tentang' ? (value as string) : '',
        },
        school
      );
      updated.tentang = key === 'tentang' ? (value as string) : narrative.tentang;
      updated.menimbang = narrative.menimbang;
      updated.mengingat = narrative.mengingat;
      updated.memperhatikan = narrative.memperhatikan;
      updated.diktum = narrative.diktum;
      updated.judulLampiran = narrative.judulLampiran;
    }
    onChangeSK(updated);
  };

  const handleSKPresetChange = (presetId: SKPresetId) => {
    let defaultKegiatan = 'Penetapan Program Kerja Sekolah';
    let defaultKolom: string[] = ['Nama / NIP', 'Pangkat / Golongan', 'Tugas / Jabatan'];
    let defaultBaris: SKData['barisLampiran'] = sk.barisLampiran;

    if (presetId === 'sk-mengajar') {
      defaultKegiatan = 'Kegiatan Belajar Mengajar dan Tugas Tambahan Guru';
      defaultKolom = ['Nama / NIP', 'Pangkat / Golongan', 'Tugas Mengajar / Tambahan'];
      defaultBaris = [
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
      ];
    } else if (presetId === 'sk-tim-bos') {
      defaultKegiatan = 'Pengelolaan Dana Bantuan Operasional Satuan Pendidikan (BOS)';
      defaultKolom = ['Nama / NIP', 'Pangkat / Golongan', 'Jabatan dalam Tim', 'Keterangan'];
      defaultBaris = [
        {
          id: 'row-bos-1',
          col1: `${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}`,
          col2: school.pangkatKepalaSekolah || 'Pembina Tk. I, IV/b',
          col3: 'Penanggung Jawab',
          col4: 'Kepala Sekolah',
        },
        {
          id: 'row-bos-2',
          col1: 'Maria Magdalena Wally, S.Pd\nNIP. 19840721 201001 2 015',
          col2: 'Penata, III/c',
          col3: 'Bendahara BOS',
          col4: 'Guru',
        },
        {
          id: 'row-bos-3',
          col1: 'Yohanis Suebu, S.Pd\nNIP. 19790312 200604 1 011',
          col2: 'Penata Tk. I, III/d',
          col3: 'Anggota',
          col4: 'Guru',
        },
        {
          id: 'row-bos-4',
          col1: 'Alberth Wally',
          col2: '-',
          col3: 'Anggota',
          col4: 'Komite Sekolah',
        },
        {
          id: 'row-bos-5',
          col1: 'Petrus Ohee',
          col2: '-',
          col3: 'Anggota',
          col4: 'Orang tua/wali peserta didik di luar Komite Sekolah',
        },
      ];
    } else if (presetId === 'sk-panitia-uts') {
      defaultKegiatan = 'Sumatif Tengah Semester (STS)';
      defaultKolom = ['Nama / NIP', 'Jabatan Dinas / Golongan', 'Jabatan dalam Panitia'];
      defaultBaris = [
        {
          id: 'row-uts-1',
          col1: `${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}`,
          col2: 'Kepala Sekolah',
          col3: 'Penanggung Jawab',
        },
        {
          id: 'row-uts-2',
          col1: 'Yohanis Suebu, S.Pd\nNIP. 19790312 200604 1 011',
          col2: 'Wakil Kepala Sekolah',
          col3: 'Ketua Panitia',
        },
        {
          id: 'row-uts-3',
          col1: 'Maria Magdalena Wally, S.Pd\nNIP. 19840721 201001 2 015',
          col2: 'Guru Bahasa Indonesia',
          col3: 'Sekretaris',
        },
        {
          id: 'row-uts-4',
          col1: 'Lukas Kambuaya, S.Pd\nNIP. 19891105 201903 1 004',
          col2: 'Guru IPA',
          col3: 'Bendahara',
        },
        {
          id: 'row-uts-5',
          col1: 'Debora Demetouw, S.Pd\nNIP. 19920315 202203 2 008',
          col2: 'Guru Bahasa Inggris',
          col3: 'Seksi Naskah & Penggandaan Soal',
        },
        {
          id: 'row-uts-6',
          col1: 'Markus Marani, S.Pd\nNIP. 19950710 202401 1 003',
          col2: 'Guru PJOK',
          col3: 'Seksi Pengawasan & Ruang',
        },
      ];
    } else if (presetId === 'sk-panitia-uas') {
      defaultKegiatan = 'Penilaian / Sumatif Akhir Semester (PSAS)';
      defaultKolom = ['Nama / NIP', 'Jabatan Dinas / Golongan', 'Jabatan dalam Panitia'];
      defaultBaris = [
        {
          id: 'row-uas-1',
          col1: `${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}`,
          col2: 'Kepala Sekolah',
          col3: 'Penanggung Jawab',
        },
        {
          id: 'row-uas-2',
          col1: 'Yohanis Suebu, S.Pd\nNIP. 19790312 200604 1 011',
          col2: 'Wakil Kepala Sekolah',
          col3: 'Ketua Panitia',
        },
        {
          id: 'row-uas-3',
          col1: 'Maria Magdalena Wally, S.Pd\nNIP. 19840721 201001 2 015',
          col2: 'Guru Bahasa Indonesia',
          col3: 'Sekretaris',
        },
        {
          id: 'row-uas-4',
          col1: 'Lukas Kambuaya, S.Pd\nNIP. 19891105 201903 1 004',
          col2: 'Guru IPA',
          col3: 'Bendahara',
        },
        {
          id: 'row-uas-5',
          col1: 'Debora Demetouw, S.Pd\nNIP. 19920315 202203 2 008',
          col2: 'Guru Bahasa Inggris',
          col3: 'Seksi Penyusunan & Perakitan Naskah',
        },
        {
          id: 'row-uas-6',
          col1: 'Markus Marani, S.Pd\nNIP. 19950710 202401 1 003',
          col2: 'Guru PJOK',
          col3: 'Seksi Pengawasan & Ketertiban',
        },
        {
          id: 'row-uas-7',
          col1: 'Agustina Wally, S.Kom',
          col2: 'Operator Dapodik / IT',
          col3: 'Seksi Pengolahan Nilai & e-Rapor',
        },
      ];
    } else if (presetId === 'sk-panitia-iht') {
      defaultKegiatan = 'In-House Training (IHT) dan Workshop Peningkatan Kompetensi Guru';
      defaultKolom = ['Nama / NIP', 'Pangkat / Golongan', 'Jabatan dalam Panitia'];
      defaultBaris = [
        {
          id: 'row-iht-1',
          col1: `${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}`,
          col2: school.pangkatKepalaSekolah || 'Pembina Tk. I, IV/b',
          col3: 'Pengarah / Penanggung Jawab',
        },
        {
          id: 'row-iht-2',
          col1: 'Yohanis Suebu, S.Pd\nNIP. 19790312 200604 1 011',
          col2: 'Penata Tk. I, III/d',
          col3: 'Ketua Pelaksana',
        },
        {
          id: 'row-iht-3',
          col1: 'Maria Magdalena Wally, S.Pd\nNIP. 19840721 201001 2 015',
          col2: 'Penata, III/c',
          col3: 'Sekretaris',
        },
        {
          id: 'row-iht-4',
          col1: 'Lukas Kambuaya, S.Pd\nNIP. 19891105 201903 1 004',
          col2: 'Penata Muda Tk. I, III/b',
          col3: 'Bendahara',
        },
        {
          id: 'row-iht-5',
          col1: 'Debora Demetouw, S.Pd\nNIP. 19920315 202203 2 008',
          col2: 'Penata Muda, III/a',
          col3: 'Seksi Acara & Fasilitator',
        },
        {
          id: 'row-iht-6',
          col1: 'Markus Marani, S.Pd\nNIP. 19950710 202401 1 003',
          col2: 'Pengatur, II/c',
          col3: 'Seksi Perlengkapan, IT & Dokumentasi',
        },
      ];
    } else if (presetId === 'sk-panitia-fieldtrip') {
      defaultKegiatan = 'Field Trip dan Pembelajaran Luar Kelas Peserta Didik';
      defaultKolom = ['Nama / NIP', 'Jabatan Dinas / Golongan', 'Jabatan dalam Panitia'];
      defaultBaris = [
        {
          id: 'row-ft-1',
          col1: `${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}`,
          col2: 'Kepala Sekolah',
          col3: 'Penanggung Jawab',
        },
        {
          id: 'row-ft-2',
          col1: 'Lukas Kambuaya, S.Pd\nNIP. 19891105 201903 1 004',
          col2: 'Wakasek Kesiswaan / Guru IPA',
          col3: 'Ketua Pelaksana',
        },
        {
          id: 'row-ft-3',
          col1: 'Maria Magdalena Wally, S.Pd\nNIP. 19840721 201001 2 015',
          col2: 'Guru Bahasa Indonesia',
          col3: 'Sekretaris',
        },
        {
          id: 'row-ft-4',
          col1: 'Debora Demetouw, S.Pd\nNIP. 19920315 202203 2 008',
          col2: 'Guru Bahasa Inggris',
          col3: 'Bendahara',
        },
        {
          id: 'row-ft-5',
          col1: 'Markus Marani, S.Pd\nNIP. 19950710 202401 1 003',
          col2: 'Guru PJOK',
          col3: 'Koordinator Transportasi & Lapangan',
        },
        {
          id: 'row-ft-6',
          col1: 'Yohanis Suebu, S.Pd\nNIP. 19790312 200604 1 011',
          col2: 'Guru Matematika',
          col3: 'Tim Pendamping & P3K / Keselamatan',
        },
      ];
    } else if (presetId === 'sk-panitia') {
      defaultKegiatan = 'Penilaian Sumatif Akhir Semester (PSAS)';
      defaultKolom = ['Nama / NIP', 'Jabatan Dinas', 'Jabatan dalam Panitia'];
    } else if (presetId === 'sk-honorer') {
      defaultKegiatan = 'Pengangkatan Tenaga Pendidik / Kependidikan Tidak Tetap';
      defaultKolom = ['Nama / NIP', 'Pangkat / Golongan', 'Tugas yang Ditetapkan'];
    } else if (presetId === 'sk-kelulusan') {
      defaultKegiatan = 'Penetapan Kelulusan Peserta Didik Kelas IX';
      defaultKolom = ['Nama Peserta Didik', 'NIS / NISN', 'Keterangan / Predikat'];
    }

    const draft: SKData = {
      ...sk,
      presetId,
      namaKegiatan: defaultKegiatan,
      tentang: '',
      kolomLampiran: defaultKolom,
      barisLampiran: defaultBaris,
      sertakanLampiran: presetId !== 'sk-honorer',
      isManualText: false,
    };
    const narrative = generateSKNarrative(draft, school);
    onChangeSK({
      ...draft,
      ...narrative,
    });
  };

  const regenerateSKText = () => {
    const narrative = generateSKNarrative({ ...sk, tentang: '' }, school);
    onChangeSK({
      ...sk,
      ...narrative,
      isManualText: false,
    });
  };

  // === Keterangan Handlers ===
  const updateKeteranganField = <K extends keyof KeteranganData>(
    key: K,
    value: KeteranganData[K]
  ) => {
    const updated: KeteranganData = { ...keterangan, [key]: value };
    if (!updated.isManualText) {
      const narrative = generateKeteranganNarrative(updated, school);
      updated.kalimatPembuka = narrative.kalimatPembuka;
      updated.isiKeterangan = narrative.isiKeterangan;
      updated.kalimatPenutup = narrative.kalimatPenutup;
    }
    onChangeKeterangan(updated);
  };

  const handleKeteranganPresetChange = (presetId: KeteranganPresetId) => {
    const isGuru =
      presetId === 'ket-aktif-guru' ||
      presetId === 'ket-aktif-tugas' ||
      presetId === 'ket-usul-pppk-baru' ||
      presetId === 'ket-usul-pppk-perpanjangan';
    const defaultKeperluan =
      presetId === 'ket-aktif-siswa'
        ? 'Pengurusan Beasiswa Program Indonesia Pintar (PIP)'
        : presetId === 'ket-kelakuan-baik'
          ? 'Pendaftaran Penerimaan Peserta Didik Baru (PPDB) Jenjang SMA/SMK'
          : presetId === 'ket-pindah'
            ? 'Persyaratan Mutasi / Pindah Sekolah'
            : presetId === 'ket-aktif-guru'
              ? 'Pemberkasan Tunjangan Profesi Guru (TPG)'
              : presetId === 'ket-aktif-tugas'
                ? 'Kelengkapan Administrasi Kepegawaian dan Tunjangan'
                : presetId === 'ket-usul-pppk-baru'
                  ? 'Pemberkasan Usul Pengangkatan Baru Calon PPPK Tahun 2026'
                  : presetId === 'ket-usul-pppk-perpanjangan'
                    ? 'Pemberkasan Usul Perpanjangan Masa Perjanjian Kerja PPPK Tahun 2026'
                    : 'Keperluan Administrasi Resmi';

    const draft: KeteranganData = {
      ...keterangan,
      presetId,
      kategoriSubjek: isGuru ? 'guru' : 'siswa',
      kelasAtauJabatan: isGuru ? (presetId.startsWith('ket-usul-pppk') ? 'Guru Honorer / Tenaga Kependidikan' : 'Guru Mata Pelajaran') : 'VIII A',
      keperluan: defaultKeperluan,
      sekolahTujuan:
        presetId === 'ket-pindah' ? 'SMP Negeri 1 Jayapura' : keterangan.sekolahTujuan,
      alasanPindah:
        presetId === 'ket-pindah'
          ? 'mengikuti kepindahan tugas orang tua'
          : keterangan.alasanPindah,
      isManualText: false,
    };
    const narrative = generateKeteranganNarrative(draft, school);
    onChangeKeterangan({
      ...draft,
      ...narrative,
    });
  };

  const regenerateKeteranganText = () => {
    const narrative = generateKeteranganNarrative(keterangan, school);
    onChangeKeterangan({
      ...keterangan,
      ...narrative,
      isManualText: false,
    });
  };

  // === Pemberitahuan Handlers ===
  const updatePemberitahuanField = <K extends keyof PemberitahuanData>(
    key: K,
    value: PemberitahuanData[K]
  ) => {
    const updated: PemberitahuanData = { ...pemberitahuan, [key]: value };
    if (key === 'tempat') {
      const nextSchool = resolvePemberitahuanSchoolName(
        school.namaSekolah,
        value as string
      );
      const prevSchool = resolvePemberitahuanSchoolName(
        school.namaSekolah,
        pemberitahuan.tempat
      );
      updated.tembusan = updated.tembusan.map((item) =>
        item === 'Ketua Komite Sekolah' || item === `Ketua Komite ${prevSchool}`
          ? `Ketua Komite ${nextSchool}`
          : item
      );
    }
    const hasLegacyExamIsi =
      updated.presetId === 'pem-ujian' &&
      updated.paragrafIsi.includes(
        'membimbing serta memastikan putra/putrinya mempersiapkan diri'
      );

    if (!updated.isManualText || hasLegacyExamIsi) {
      const narrative = generatePemberitahuanNarrative(
        {
          ...updated,
          hal: key === 'hal' ? (value as string) : updated.hal,
        },
        school
      );
      if (key !== 'hal') {
        const autoHalCandidates = [
          '',
          'Pemberitahuan Pelaksanaan Evaluasi Pembelajaran / Pembagian Rapor',
          'Pemberitahuan Pelaksanaan Evaluasi Pembelajaran / Ujian',
          'Pemberitahuan Pembagian Hasil Penilaian Sumatif Akhir Semester (PSAS) / Rapor',
        ];
        if (autoHalCandidates.includes(updated.hal)) {
          const refreshed = generatePemberitahuanNarrative(
            { ...updated, hal: '' },
            school
          );
          updated.hal = refreshed.hal;
        }
      }
      updated.paragrafPembuka = narrative.paragrafPembuka;
      updated.paragrafIsi = narrative.paragrafIsi;
      updated.paragrafPenutup = narrative.paragrafPenutup;
      if (hasLegacyExamIsi) {
        updated.isManualText = false;
      }
    }
    onChangePemberitahuan(updated);
  };

  const handlePemberitahuanPresetChange = (presetId: PemberitahuanPresetId) => {
    const defaultAgenda =
      presetId === 'pem-rapat-ortu'
        ? 'Persiapan Penilaian Akhir Semester Ganjil dan Program Sekolah Tahun Ajaran 2026/2027'
        : presetId === 'pem-ujian'
          ? 'Pembagian Hasil Penilaian Sumatif Akhir Semester (PSAS) Ganjil Tahun Ajaran 2026/2027'
          : presetId === 'pem-kegiatan'
            ? 'Kegiatan Kerja Bakti dan Persiapan HUT Sekolah'
            : presetId === 'pem-panggilan'
              ? 'Pembinaan Kedisiplinan dan Kehadiran Peserta Didik'
              : 'Informasi Kedinasan Sekolah';

    const existingStudents = pemberitahuan.siswaPenerima || [];
    const selectedStudent =
      existingStudents[pemberitahuan.selectedSiswaIndex || 0] ||
      existingStudents[0];

    const defaultKepada =
      presetId === 'pem-ujian'
        ? selectedStudent
          ? formatKepadaUjian(selectedStudent.nama, selectedStudent.kelas)
          : formatKepadaUjian()
        : presetId === 'pem-panggilan'
          ? 'Bapak/Ibu Orang Tua/Wali dari Ananda [Nama Siswa]\nKelas VIII B'
          : `Bapak/Ibu Orang Tua/Wali Peserta Didik\nKelas VII, VIII, dan IX ${school.namaSekolah}`;

    const draft: PemberitahuanData = {
      ...pemberitahuan,
      presetId,
      hal: '',
      kepadaYth: defaultKepada,
      agendaAtauIsi: defaultAgenda,
      sertakanTabelDetail: true,
      isManualText: false,
    };
    const narrative = generatePemberitahuanNarrative(draft, school);
    onChangePemberitahuan({
      ...draft,
      ...narrative,
    });
  };

  const siswaList = pemberitahuan.siswaPenerima || [];
  const activeStudentIndex = Math.min(
    pemberitahuan.selectedSiswaIndex || 0,
    Math.max(0, siswaList.length - 1)
  );

  const handleSelectStudent = (index: number) => {
    const student = siswaList[index];
    if (!student) return;
    onChangePemberitahuan({
      ...pemberitahuan,
      selectedSiswaIndex: index,
      kepadaYth: formatKepadaUjian(student.nama, student.kelas),
    });
  };

  const handleStudentFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setStudentUploadError('');
    try {
      const parsed = await parseStudentFile(file);
      const first = parsed[0];
      onChangePemberitahuan({
        ...pemberitahuan,
        siswaPenerima: parsed,
        selectedSiswaIndex: 0,
        kepadaYth: formatKepadaUjian(first.nama, first.kelas),
      });
    } catch (err) {
      setStudentUploadError(
        err instanceof Error
          ? err.message
          : 'Gagal membaca berkas data siswa.'
      );
    }
  };

  const handleAddManualStudent = () => {
    const nama = manualNama.trim();
    const kelas = manualKelas.trim();
    if (!nama) return;

    const nextList = [
      ...siswaList,
      {
        id: `siswa-manual-${Date.now()}`,
        nama,
        kelas,
      },
    ];
    const nextIdx = nextList.length - 1;
    onChangePemberitahuan({
      ...pemberitahuan,
      siswaPenerima: nextList,
      selectedSiswaIndex: nextIdx,
      kepadaYth: formatKepadaUjian(nama, kelas),
    });
    setManualNama('');
    setManualKelas('');
    setStudentUploadError('');
  };

  const handleDeleteStudent = (idxToDelete: number) => {
    const nextList = siswaList.filter((_, idx) => idx !== idxToDelete);
    const nextIdx = Math.min(activeStudentIndex, Math.max(0, nextList.length - 1));
    const nextStudent = nextList[nextIdx];
    onChangePemberitahuan({
      ...pemberitahuan,
      siswaPenerima: nextList,
      selectedSiswaIndex: nextIdx,
      kepadaYth: nextStudent
        ? formatKepadaUjian(nextStudent.nama, nextStudent.kelas)
        : formatKepadaUjian(),
    });
  };

  const handleClearStudents = () => {
    setStudentSearch('');
    setStudentUploadError('');
    onChangePemberitahuan({
      ...pemberitahuan,
      siswaPenerima: [],
      selectedSiswaIndex: 0,
      kepadaYth: formatKepadaUjian(),
    });
  };

  const regeneratePemberitahuanText = () => {
    const narrative = generatePemberitahuanNarrative(
      { ...pemberitahuan, hal: '' },
      school
    );
    onChangePemberitahuan({
      ...pemberitahuan,
      ...narrative,
      isManualText: false,
    });
  };

  // === Surat Perintah Tugas Handlers ===
  const updateTugasField = <K extends keyof TugasData>(
    key: K,
    value: TugasData[K],
    forceRegenerate = false
  ) => {
    const updated: TugasData = { ...tugas, [key]: value };
    if (!updated.isManualText || forceRegenerate) {
      const narrative = generateTugasNarrative(updated, school);
      updated.dasarList = narrative.dasarList;
      updated.untukList = narrative.untukList;
      updated.kalimatPenutup = narrative.kalimatPenutup;
    }
    onChangeTugas(updated);
  };

  const handleTugasPresetChange = (presetId: TugasPresetId) => {
    const sekolah = formatSchoolTitleCase(school.namaSekolah);
    let defaults: Partial<TugasData> = {};

    if (presetId === 'spt-dinas-luar') {
      defaults = {
        dasarSuratInput:
          'Surat Undangan Kepala Dinas Pendidikan Kabupaten Jayapura Nomor: 420/214/DISDIK tentang Rapat Koordinasi Implementasi Kurikulum dan Pengelolaan BOSP',
        alasanPenugasan:
          'diperlukannya perwakilan resmi sekolah untuk menerima arahan teknis, sinkronisasi data Dapodik, serta penyelarasan program kerja tahun ajaran berjalan',
        tujuanTugas:
          'mengikuti Rapat Koordinasi Kepala Sekolah, Wakil Kepala Sekolah, dan Bendahara Tingkat SMP Se-Kabupaten Jayapura',
        tempatTujuan:
          'Aula Dinas Pendidikan Kabupaten Jayapura, Kompleks Perkantoran Gunung Merah Sentani',
        waktuPelaksanaan: '08.30 WIT s.d. Selesai',
        sumberBiaya: `Dana BOSP ${sekolah} Tahun Anggaran berjalan`,
        catatanTambahan:
          'Membawa dokumen profil sekolah, rekapitulasi RKAS, serta mengenakan pakaian dinas harian yang berlaku.',
      };
    } else if (presetId === 'spt-diklat') {
      defaults = {
        dasarSuratInput:
          'Surat Pemberitahuan Balai Guru Penggerak / Dinas Pendidikan tentang Pelaksanaan Bimbingan Teknis (Bimtek) Peningkatan Kompetensi Guru',
        alasanPenugasan:
          'perlunya peningkatan kapasitas pedagogik, penguasaan modul ajar Kurikulum Merdeka, serta pengimbasan materi pelatihan bagi rekan sejawat di sekolah',
        tujuanTugas:
          'mengikuti kegiatan Bimbingan Teknis / Workshop Peningkatan Kompetensi Pendidik dan Implementasi Pembelajaran Berdiferensiasi',
        tempatTujuan: 'Hotel Grand Allison Sentani / Aula LPMP Papua',
        waktuPelaksanaan: '08.00 WIT s.d. 16.00 WIT',
        sumberBiaya: `Dana BOSP ${sekolah} Komponen Pengembangan Profesi Pendidik dan Tenaga Kependidikan`,
        catatanTambahan:
          'Membawa laptop, perangkat pembelajaran mata pelajaran masing-masing, serta melakukan pengimbasan kepada Dewan Guru setelah kegiatan.',
      };
    } else if (presetId === 'spt-pendampingan') {
      defaults = {
        dasarSuratInput:
          'Surat Edaran Panitia Penyelenggara Lomba / Kompetisi Pelajar Tingkat Kabupaten Jayapura',
        alasanPenugasan:
          'menjamin pendampingan, pembinaan teknis, koordinasi administrasi peserta, serta keamanan dan keselamatan peserta didik selama mengikuti lomba di luar sekolah',
        tujuanTugas:
          'mendampingi dan membimbing kontingen peserta didik dalam ajang Olimpiade Sains Nasional (OSN) / O2SN / FLS2N Tingkat Kabupaten Jayapura',
        tempatTujuan: 'Gedung Olahraga / Dinas Pendidikan Kabupaten Jayapura',
        waktuPelaksanaan: '07.30 WIT s.d. Selesai',
        sumberBiaya: `Dana BOSP ${sekolah} Bidang Pengembangan Ekstrakurikuler dan Prestasi Peserta Didik`,
        catatanTambahan:
          'Memastikan kelengkapan berkas registrasi peserta, surat izin orang tua, serta pendampingan kepulangan siswa dengan selamat.',
      };
    } else if (presetId === 'spt-pengawas') {
      defaults = {
        dasarSuratInput:
          'Surat Tugas MKKS Rayon / Dinas Pendidikan Kabupaten Jayapura tentang Pengawasan Silang dan Verifikasi Pelaksanaan Asesmen Sekolah',
        alasanPenugasan:
          'menjaga objektivitas, ketertiban, akuntabilitas, serta kelancaran pelaksanaan pengawasan silang dan verifikasi administrasi pendidikan antar satuan pendidikan',
        tujuanTugas:
          'melaksanakan tugas sebagai Pengawas Ruang Silang / Petugas Verifikasi Berkas Administrasi Pendidikan',
        tempatTujuan: 'SMP Negeri Mitra Rayon Sentani, Kabupaten Jayapura',
        waktuPelaksanaan: '07.30 WIT s.d. 12.30 WIT',
        sumberBiaya: `Dana BOSP ${sekolah} Tahun Anggaran berjalan`,
        catatanTambahan:
          'Menjaga kerahasiaan dokumen soal/berita acara dan hadir 30 menit sebelum pelaksanaan dimulai.',
      };
    } else {
      defaults = {
        dasarSuratInput: `Program Kerja ${sekolah} Tahun Ajaran berjalan`,
        alasanPenugasan:
          'memenuhi kebutuhan operasional sekolah dan memastikan kelancaran pelaksanaan tugas kedinasan secara tertib dan akuntabel',
        tujuanTugas:
          'melaksanakan tugas khusus kedinasan sesuai arahan pimpinan sekolah',
        tempatTujuan: 'Sentani, Kabupaten Jayapura',
        waktuPelaksanaan: '08.00 WIT s.d. Selesai',
        sumberBiaya: `Dana BOSP ${sekolah} sesuai ketentuan yang berlaku`,
        catatanTambahan: '',
      };
    }

    const updated: TugasData = {
      ...tugas,
      presetId,
      ...defaults,
      isManualText: false,
    };
    const narrative = generateTugasNarrative(updated, school);
    onChangeTugas({
      ...updated,
      ...narrative,
    });
  };

  const handleAddTugasAssignee = () => {
    const nextAssignee: TugasAssignee = {
      id: `spt-emp-${Date.now()}`,
      nama: '',
      nip: '',
      pangkatGolongan: '',
      jabatan: 'Guru Mata Pelajaran',
    };
    onChangeTugas({
      ...tugas,
      penerimaTugas: [...tugas.penerimaTugas, nextAssignee],
    });
  };

  const handleUpdateTugasAssignee = (
    id: string,
    field: keyof TugasAssignee,
    value: string
  ) => {
    onChangeTugas({
      ...tugas,
      penerimaTugas: tugas.penerimaTugas.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  const handleRemoveTugasAssignee = (id: string) => {
    if (tugas.penerimaTugas.length <= 1) return;
    onChangeTugas({
      ...tugas,
      penerimaTugas: tugas.penerimaTugas.filter((item) => item.id !== id),
    });
  };

  const regenerateTugasText = () => {
    const narrative = generateTugasNarrative(tugas, school);
    onChangeTugas({
      ...tugas,
      ...narrative,
      isManualText: false,
    });
  };

  // === Surat Kuasa Handlers ===
  const updateKuasaField = <K extends keyof KuasaData>(
    key: K,
    value: KuasaData[K],
    forceRegenerate = false
  ) => {
    const updated: KuasaData = { ...kuasa, [key]: value };
    if (!updated.isManualText || forceRegenerate) {
      const narrative = generateKuasaNarrative(updated, school);
      updated.kalimatPembuka = narrative.kalimatPembuka;
      updated.kalimatAlasan = narrative.kalimatAlasan;
      updated.daftarKuasa = narrative.daftarKuasa;
      updated.kalimatPenutup = narrative.kalimatPenutup;
    }
    onChangeKuasa(updated);
  };

  const handleKuasaPresetChange = (presetId: KuasaPresetId) => {
    const sekolah = formatSchoolTitleCase(school.namaSekolah);
    let defaults: Partial<KuasaData> = {};

    if (presetId === 'kuasa-bank-bos') {
      defaults = {
        gunakanKop: true,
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
        alasanPemberianKuasa:
          'Pihak Pertama sedang melaksanakan tugas kedinasan dan rapat koordinasi pimpinan sekolah di Dinas Pendidikan Kabupaten Jayapura pada waktu yang bersamaan sehingga berhalangan hadir secara langsung di kantor bank',
        keperluanKuasa: `mengurus administrasi rekening, mencetak rekening koran, serta melakukan transaksi penarikan/pemindahbukuan Dana BOSP ${sekolah}`,
        instansiTujuan: 'PT Bank Pembangunan Daerah Papua (Bank Papua) Cabang Sentani',
        rincianWewenang: [
          `Menghadap Petugas/Pejabat PT Bank Papua Cabang Sentani untuk keperluan administrasi rekening resmi ${sekolah}`,
          'Mengajukan permintaan pencetakan rekening koran, verifikasi saldo, serta pembaruan data spesimen/token transaksi BOSP',
          'Menandatangani slip transaksi, formulir administrasi perbankan, dan tanda terima sesuai ketentuan RKAS dan Juknis BOSP yang berlaku',
          'Menyerahkan seluruh bukti transaksi dan dokumen perbankan asli kepada Kepala Sekolah sebagai bentuk pertanggungjawaban',
        ].join('\n'),
        sertakanMaterai: true,
        hakSubstitusi: false,
      };
    } else if (presetId === 'kuasa-ijazah-berkas') {
      defaults = {
        gunakanKop: true,
        pemberiNama: school.namaKepalaSekolah,
        pemberiLabelIdentitas: 'NIP',
        pemberiNipAtauNik: school.nipKepalaSekolah,
        pemberiPangkatGolongan: school.pangkatKepalaSekolah,
        pemberiJabatan: `Kepala ${sekolah}`,
        pemberiAlamat: school.alamat,
        penerimaNama: 'Yohanis Suebu, S.Pd',
        penerimaLabelIdentitas: 'NIP',
        penerimaNipAtauNik: '19790312 200604 1 011',
        penerimaPangkatGolongan: 'Penata Tk. I, III/d',
        penerimaJabatan: `Wakil Kepala Sekolah Urusan Kurikulum ${sekolah}`,
        penerimaAlamat: 'Jl. Kemiri, Distrik Sentani, Kabupaten Jayapura',
        alasanPemberianKuasa:
          'Pihak Pertama berhalangan hadir secara langsung dikarenakan agenda supervisi akademik dan kegiatan kedinasan internal sekolah pada hari yang sama',
        keperluanKuasa: `mengambil blangko ijazah, daftar nilai resmi, atau dokumen administrasi pendidikan milik ${sekolah}`,
        instansiTujuan: 'Dinas Pendidikan Kabupaten Jayapura',
        rincianWewenang: [
          'Menghadap Kepala Bidang Pembinaan SMP / Staf Pengelola Ijazah Dinas Pendidikan Kabupaten Jayapura',
          'Memeriksa jumlah, nomor seri, dan kelengkapan fisik blangko ijazah/dokumen resmi sekolah',
          'Menandatangani Berita Acara Serah Terima dan buku ekspedisi pengambilan dokumen',
          'Menjaga keamanan serta menyerahkan seluruh dokumen asli kepada Kepala Sekolah setibanya di sekolah',
        ].join('\n'),
        sertakanMaterai: true,
        hakSubstitusi: false,
      };
    } else if (presetId === 'kuasa-wakil-dinas') {
      defaults = {
        gunakanKop: true,
        pemberiNama: school.namaKepalaSekolah,
        pemberiLabelIdentitas: 'NIP',
        pemberiNipAtauNik: school.nipKepalaSekolah,
        pemberiPangkatGolongan: school.pangkatKepalaSekolah,
        pemberiJabatan: `Kepala ${sekolah}`,
        pemberiAlamat: school.alamat,
        penerimaNama: 'Yohanis Suebu, S.Pd',
        penerimaLabelIdentitas: 'NIP',
        penerimaNipAtauNik: '19790312 200604 1 011',
        penerimaPangkatGolongan: 'Penata Tk. I, III/d',
        penerimaJabatan: `Wakil Kepala Sekolah ${sekolah}`,
        penerimaAlamat: 'Jl. Kemiri, Distrik Sentani, Kabupaten Jayapura',
        alasanPemberianKuasa:
          'Pihak Pertama sedang menjalankan tugas kedinasan di luar daerah dalam rangka kegiatan peningkatan mutu pendidikan sehingga memerlukan pejabat sekolah yang sah untuk mewakili pimpinan',
        keperluanKuasa: `mewakili Kepala Sekolah dalam rapat koordinasi serta menandatangani berita acara verifikasi/serah terima sarana prasarana ${sekolah}`,
        instansiTujuan: 'Dinas Pendidikan / Panitia Pengadaan Kabupaten Jayapura',
        rincianWewenang: [
          `Menghadiri dan menyampaikan pandangan resmi atas nama pimpinan ${sekolah}`,
          'Melakukan pemeriksaan fisik serta pencocokan spesifikasi barang/dokumen sesuai kontrak pengadaan',
          'Menandatangani Berita Acara Pemeriksaan dan Berita Acara Serah Terima Barang/Dokumen',
        ].join('\n'),
        sertakanMaterai: true,
        hakSubstitusi: false,
      };
    } else if (presetId === 'kuasa-ortu-siswa') {
      defaults = {
        gunakanKop: true,
        pemberiNama: 'Bapak Yakob Rumere',
        pemberiLabelIdentitas: 'NIK',
        pemberiNipAtauNik: '9103011405780002',
        pemberiPangkatGolongan: '',
        pemberiJabatan: 'Wiraswasta (Orang Tua/Wali Siswa Kelas IX A)',
        pemberiAlamat: 'Kampung Hobong, Distrik Sentani, Kabupaten Jayapura',
        penerimaNama: 'Ibu Dina Rumere',
        penerimaLabelIdentitas: 'NIK',
        penerimaNipAtauNik: '9103015208820001',
        penerimaPangkatGolongan: '',
        penerimaJabatan: 'Ibu Rumah Tangga (Keluarga/Wali)',
        penerimaAlamat: 'Kampung Hobong, Distrik Sentani, Kabupaten Jayapura',
        alasanPemberianKuasa:
          'Pihak Pertama sedang bertugas di luar kota / mengalami kendala kesehatan sehingga tidak dapat datang langsung ke sekolah sesuai jadwal yang ditetapkan',
        keperluanKuasa: `mengambil rapor, ijazah asli, serta menyelesaikan administrasi kelulusan atas nama Ananda Yohanes Rumere (Kelas IX A) di ${sekolah}`,
        instansiTujuan: `${sekolah}, Kabupaten Jayapura`,
        rincianWewenang: [
          `Menghadap Wali Kelas / Tata Usaha ${sekolah} dengan membawa identitas asli (KTP) dan fotokopi Kartu Keluarga`,
          'Menerima dokumen rapor, ijazah asli, dan SKL milik peserta didik tersebut serta membubuhkan tanda tangan tanda terima',
          'Menyampaikan amanah dan dokumen asli yang diterima secara utuh kepada Pihak Pertama',
        ].join('\n'),
        sertakanMaterai: true,
        hakSubstitusi: false,
      };
    } else {
      defaults = {
        gunakanKop: true,
        alasanPemberianKuasa:
          'Pihak Pertama berhalangan hadir secara langsung karena adanya kesibukan tugas kedinasan / urusan mendesak pada waktu yang bersamaan',
        keperluanKuasa: `melaksanakan pengurusan administrasi resmi atas nama ${sekolah}`,
        instansiTujuan: 'Instansi / Lembaga Terkait',
        rincianWewenang: [
          'Menghadap pejabat atau petugas yang berwenang pada instansi tujuan',
          'Menyerahkan, memeriksa, dan menandatangani dokumen atau tanda terima sesuai keperluan',
        ].join('\n'),
        sertakanMaterai: true,
        hakSubstitusi: false,
      };
    }

    const updated: KuasaData = {
      ...kuasa,
      presetId,
      ...defaults,
      isManualText: false,
    };
    const narrative = generateKuasaNarrative(updated, school);
    onChangeKuasa({
      ...updated,
      ...narrative,
    });
  };

  const regenerateKuasaText = () => {
    const narrative = generateKuasaNarrative(kuasa, school);
    onChangeKuasa({
      ...kuasa,
      ...narrative,
      isManualText: false,
    });
  };

  const handleSelectLetterType = (nextType: LetterType) => {
    setShowNarrativeEditor(false);
    onChangeType(nextType);
  };

  return (
    <div className="space-y-6">
      {/* 1. Pemilih Bentuk Surat */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-slate-900">
            01. Pilih Bentuk Surat
          </h2>
          <span className="text-xs text-slate-500">
            5 format resmi siap cetak
          </span>
        </div>
        <div
          className="grid grid-cols-2 sm:grid-cols-6 gap-1.5 p-1.5 bg-slate-100 rounded-lg border border-slate-200"
          role="tablist"
          aria-label="Pilih bentuk surat"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeType === 'sk'}
            onClick={() => handleSelectLetterType('sk')}
            className={`col-span-1 sm:col-span-2 px-2.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
              activeType === 'sk'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            1. Surat Keputusan (SK)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeType === 'keterangan'}
            onClick={() => handleSelectLetterType('keterangan')}
            className={`col-span-1 sm:col-span-2 px-2.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
              activeType === 'keterangan'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            2. Surat Keterangan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeType === 'pemberitahuan'}
            onClick={() => handleSelectLetterType('pemberitahuan')}
            className={`col-span-1 sm:col-span-2 px-2.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
              activeType === 'pemberitahuan'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            3. Surat Pemberitahuan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeType === 'tugas'}
            onClick={() => handleSelectLetterType('tugas')}
            className={`col-span-1 sm:col-span-3 px-2.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
              activeType === 'tugas'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            4. Surat Perintah Tugas (SPT)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeType === 'kuasa'}
            onClick={() => handleSelectLetterType('kuasa')}
            className={`col-span-2 sm:col-span-3 px-2.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
              activeType === 'kuasa'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            5. Surat Kuasa
          </button>
        </div>
      </section>

      {/* === FORM SURAT KEPUTUSAN (SK) === */}
      {activeType === 'sk' && (
        <div className="space-y-6">
          {/* Keperluan / Template SK */}
          <section className="pt-4 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              02. Jenis Surat Keputusan (SK)
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {SK_PRESETS.map((preset) => {
                const selected = sk.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSKPresetChange(preset.id)}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors ${
                      selected
                        ? 'border-slate-900 bg-slate-900/5'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-medium text-slate-900">
                      {preset.label}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {preset.summary}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Identitas & Nomor SK */}
          <section className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              03. Data Nomor, Tanggal & Pokok Keputusan
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="sk-nomor" className="text-xs font-medium text-slate-700">
                    Nomor SK
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeSK({
                        ...sk,
                        nomorSurat: buildDefaultNomorSurat(
                          'sk',
                          nextSequenceSK,
                          school,
                          sk.tanggalSurat
                        ),
                      })
                    }
                    className="text-xs text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
                  >
                    Buat Nomor Baru
                  </button>
                </div>
                <input
                  id="sk-nomor"
                  type="text"
                  value={sk.nomorSurat}
                  onChange={(e) => onChangeSK({ ...sk, nomorSurat: e.target.value })}
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label htmlFor="sk-tanggal" className={labelClass}>
                  Tanggal Penetapan
                </label>
                <input
                  id="sk-tanggal"
                  type="date"
                  value={sk.tanggalSurat}
                  onChange={(e) => onChangeSK({ ...sk, tanggalSurat: e.target.value })}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sk-ta" className={labelClass}>
                  Tahun Ajaran
                </label>
                <input
                  id="sk-ta"
                  type="text"
                  value={sk.tahunAjaran}
                  onChange={(e) => updateSKField('tahunAjaran', e.target.value)}
                  placeholder="2026/2027"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="sk-semester" className={labelClass}>
                  Semester
                </label>
                <select
                  id="sk-semester"
                  value={sk.semester}
                  onChange={(e) =>
                    updateSKField('semester', e.target.value as 'Ganjil' | 'Genap')
                  }
                  className={inputClass}
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
            </div>

            {sk.presetId !== 'sk-mengajar' && sk.presetId !== 'sk-honorer' && (
              <div>
                <label htmlFor="sk-kegiatan" className={labelClass}>
                  Nama Kegiatan / Program / Objek Keputusan
                </label>
                <input
                  id="sk-kegiatan"
                  type="text"
                  value={sk.namaKegiatan}
                  onChange={(e) => updateSKField('namaKegiatan', e.target.value)}
                  placeholder="Misal: Panitia Ujian Sekolah Tahun 2026"
                  className={inputClass}
                />
              </div>
            )}

            {(sk.presetId === 'sk-honorer' || sk.presetId === 'sk-kustom') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sk-penerima" className={labelClass}>
                    Nama Penerima Tugas / Pegawai
                  </label>
                  <input
                    id="sk-penerima"
                    type="text"
                    value={sk.namaPenerima}
                    onChange={(e) => updateSKField('namaPenerima', e.target.value)}
                    placeholder="Contoh: Yohana Pahabol, S.Pd"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="sk-nip" className={labelClass}>
                    NUPTK / NIK (Opsional)
                  </label>
                  <input
                    id="sk-nip"
                    type="text"
                    value={sk.nipAtauNuptk}
                    onChange={(e) => updateSKField('nipAtauNuptk', e.target.value)}
                    placeholder="9103xxxxxxxxxxxx"
                    className={`${inputClass} font-mono-tabular`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="sk-jabatan" className={labelClass}>
                    Jabatan / Penugasan yang Ditetapkan
                  </label>
                  <input
                    id="sk-jabatan"
                    type="text"
                    value={sk.jabatanBaru}
                    onChange={(e) => updateSKField('jabatanBaru', e.target.value)}
                    placeholder="Contoh: Guru Tidak Tetap (GTT) Mata Pelajaran Bahasa Inggris"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {(sk.presetId === 'sk-panitia' ||
              sk.presetId === 'sk-tim-bos' ||
              sk.presetId === 'sk-panitia-uts' ||
              sk.presetId === 'sk-panitia-uas' ||
              sk.presetId === 'sk-panitia-iht' ||
              sk.presetId === 'sk-panitia-fieldtrip' ||
              sk.presetId === 'sk-honorer' ||
              sk.presetId === 'sk-kustom') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sk-mulai" className={labelClass}>
                    Berlaku Mulai Tanggal
                  </label>
                  <input
                    id="sk-mulai"
                    type="date"
                    value={sk.tanggalMulai}
                    onChange={(e) => updateSKField('tanggalMulai', e.target.value)}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="sk-berakhir" className={labelClass}>
                    Sampai Tanggal (Opsional)
                  </label>
                  <input
                    id="sk-berakhir"
                    type="date"
                    value={sk.tanggalBerakhir}
                    onChange={(e) => updateSKField('tanggalBerakhir', e.target.value)}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="sk-tentang" className={labelClass}>
                Judul / Tentang SK (Otomatis terisi, dapat diubah)
              </label>
              <textarea
                id="sk-tentang"
                rows={2}
                value={sk.tentang}
                onChange={(e) =>
                  onChangeSK({ ...sk, tentang: e.target.value, isManualText: true })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="sk-tambahan" className={labelClass}>
                Catatan / Pertimbangan Khusus (Otomatis masuk ke Menimbang)
              </label>
              <textarea
                id="sk-tambahan"
                rows={2}
                value={sk.penjelasanTambahan}
                onChange={(e) => updateSKField('penjelasanTambahan', e.target.value)}
                placeholder="Misal: sesuai hasil rapat dewan guru tanggal 20 November 2026..."
                className={inputClass}
              />
            </div>
          </section>

          {/* Lampiran Daftar Nama SK */}
          <section className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sk.sertakanLampiran}
                  onChange={(e) =>
                    updateSKField('sertakanLampiran', e.target.checked)
                  }
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span>04. Sertakan Halaman Lampiran Daftar Nama</span>
              </label>
            </div>

            {sk.sertakanLampiran && (
              <div className="space-y-3">
                <div>
                  <label className={labelClass}>Judul Lampiran</label>
                  <textarea
                    rows={2}
                    value={sk.judulLampiran}
                    onChange={(e) =>
                      onChangeSK({ ...sk, judulLampiran: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div className={`grid ${sk.kolomLampiran.length >= 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'} gap-2`}>
                  {sk.kolomLampiran.map((colName, colIdx) => (
                    <div key={colIdx}>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Header Kolom {colIdx + 1}
                      </label>
                      <input
                        type="text"
                        value={colName}
                        onChange={(e) => {
                          const next = [...sk.kolomLampiran];
                          next[colIdx] = e.target.value;
                          onChangeSK({ ...sk, kolomLampiran: next });
                        }}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {sk.kolomLampiran.length < 4 ? (
                    <button
                      type="button"
                      onClick={() => {
                        onChangeSK({
                          ...sk,
                          kolomLampiran: [...sk.kolomLampiran, 'Keterangan'],
                        });
                      }}
                      className="text-xs text-slate-600 hover:text-slate-900 underline"
                    >
                      + Tambah Kolom ke-4 (Keterangan)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onChangeSK({
                          ...sk,
                          kolomLampiran: sk.kolomLampiran.slice(0, 3),
                        });
                      }}
                      className="text-xs text-red-600 hover:text-red-700 underline"
                    >
                      - Kembalikan ke 3 Kolom
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {sk.barisLampiran.map((row, idx) => (
                    <div
                      key={row.id}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 tabular-nums">
                          Baris #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeSK({
                              ...sk,
                              barisLampiran: sk.barisLampiran.filter(
                                (r) => r.id !== row.id
                              ),
                            })
                          }
                          className="text-xs text-red-600 hover:text-red-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                      <div
                        className={`grid grid-cols-1 ${
                          sk.kolomLampiran.length >= 4
                            ? 'sm:grid-cols-4'
                            : 'sm:grid-cols-3'
                        } gap-2`}
                      >
                        <textarea
                          rows={2}
                          value={row.col1}
                          placeholder={sk.kolomLampiran[0] || 'Nama / NIP'}
                          onChange={(e) =>
                            onChangeSK({
                              ...sk,
                              barisLampiran: sk.barisLampiran.map((r) =>
                                r.id === row.id ? { ...r, col1: e.target.value } : r
                              ),
                            })
                          }
                          className={inputClass}
                        />
                        <input
                          type="text"
                          value={row.col2}
                          placeholder={sk.kolomLampiran[1] || 'Pangkat / Golongan'}
                          onChange={(e) =>
                            onChangeSK({
                              ...sk,
                              barisLampiran: sk.barisLampiran.map((r) =>
                                r.id === row.id ? { ...r, col2: e.target.value } : r
                              ),
                            })
                          }
                          className={inputClass}
                        />
                        <textarea
                          rows={2}
                          value={row.col3}
                          placeholder={`${sk.kolomLampiran[2] || 'Tugas / Jabatan'} (Enter untuk beberapa tugas)`}
                          onChange={(e) =>
                            onChangeSK({
                              ...sk,
                              barisLampiran: sk.barisLampiran.map((r) =>
                                r.id === row.id ? { ...r, col3: e.target.value } : r
                              ),
                            })
                          }
                          className={inputClass}
                        />
                        {sk.kolomLampiran.length >= 4 && (
                          <textarea
                            rows={2}
                            value={row.col4 || ''}
                            placeholder={sk.kolomLampiran[3] || 'Keterangan / Unsur'}
                            onChange={(e) =>
                              onChangeSK({
                                ...sk,
                                barisLampiran: sk.barisLampiran.map((r) =>
                                  r.id === row.id
                                    ? { ...r, col4: e.target.value }
                                    : r
                                ),
                              })
                            }
                            className={inputClass}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                  <p className="text-[11px] text-slate-500">
                    Tips kolom ke-3: tekan Enter untuk membuat baris baru jika tugas/jabatan lebih dari satu agar otomatis diberi nomor urut (1, 2, dst.). Jika hanya satu, tampil tanpa nomor.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      onChangeSK({
                        ...sk,
                        barisLampiran: [
                          ...sk.barisLampiran,
                          {
                            id: `row-${Date.now()}`,
                            col1: '',
                            col2: '',
                            col3: '',
                            col4: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Baris Lampiran</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Sunting Redaksi Manual SK */}
          <section className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowNarrativeEditor(!showNarrativeEditor)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                {showNarrativeEditor ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
                <span>Sunting Naskah Menimbang, Mengingat & Diktum</span>
              </button>
              <button
                type="button"
                onClick={regenerateSKText}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Susun Ulang Otomatis</span>
              </button>
            </div>

            {showNarrativeEditor && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className={labelClass}>
                    Poin Menimbang (satu poin per baris)
                  </label>
                  <textarea
                    rows={4}
                    value={sk.menimbang.join('\n')}
                    onChange={(e) =>
                      onChangeSK({
                        ...sk,
                        menimbang: e.target.value.split('\n').filter(Boolean),
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Dasar Hukum / Mengingat (satu poin per baris)
                  </label>
                  <textarea
                    rows={4}
                    value={sk.mengingat.join('\n')}
                    onChange={(e) =>
                      onChangeSK({
                        ...sk,
                        mengingat: e.target.value.split('\n').filter(Boolean),
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Memperhatikan (Opsional)</label>
                  <input
                    type="text"
                    value={sk.memperhatikan}
                    onChange={(e) =>
                      onChangeSK({
                        ...sk,
                        memperhatikan: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">
                      Diktum Keputusan
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const labels = [
                          'KESATU',
                          'KEDUA',
                          'KETIGA',
                          'KEEMPAT',
                          'KELIMA',
                          'KEENAM',
                        ];
                        const nextLabel =
                          labels[sk.diktum.length] || `DIKTUM ${sk.diktum.length + 1}`;
                        onChangeSK({
                          ...sk,
                          diktum: [...sk.diktum, { label: nextLabel, isi: '' }],
                          isManualText: true,
                        });
                      }}
                      className="text-xs font-medium text-slate-700 hover:text-slate-900 underline whitespace-nowrap shrink-0"
                    >
                      + Tambah Diktum
                    </button>
                  </div>
                  {sk.diktum.map((d, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <input
                          type="text"
                          value={d.label}
                          onChange={(e) => {
                            const next = [...sk.diktum];
                            next[idx] = { ...d, label: e.target.value };
                            onChangeSK({ ...sk, diktum: next, isManualText: true });
                          }}
                          className="w-32 rounded border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-800"
                        />
                        {sk.diktum.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              onChangeSK({
                                ...sk,
                                diktum: sk.diktum.filter((_, i) => i !== idx),
                                isManualText: true,
                              })
                            }
                            className="text-xs text-red-600 hover:text-red-700"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={d.isi}
                        onChange={(e) => {
                          const next = [...sk.diktum];
                          next[idx] = { ...d, isi: e.target.value };
                          onChangeSK({ ...sk, diktum: next, isManualText: true });
                        }}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className={labelClass}>
                    Tembusan (satu instansi/pihak per baris)
                  </label>
                  <textarea
                    rows={3}
                    value={sk.tembusan.join('\n')}
                    onChange={(e) =>
                      onChangeSK({
                        ...sk,
                        tembusan: e.target.value.split('\n'),
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* === FORM SURAT KETERANGAN === */}
      {activeType === 'keterangan' && (
        <div className="space-y-6">
          <section className="pt-4 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              02. Keperluan Surat Keterangan
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {KETERANGAN_PRESETS.map((preset) => {
                const selected = keterangan.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleKeteranganPresetChange(preset.id)}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors ${
                      selected
                        ? 'border-slate-900 bg-slate-900/5'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-medium text-slate-900">
                      {preset.label}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {preset.summary}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              03. Nomor & Data Pihak yang Diterangkan
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="ket-nomor"
                    className="text-xs font-medium text-slate-700"
                  >
                    Nomor Surat
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeKeterangan({
                        ...keterangan,
                        nomorSurat: buildDefaultNomorSurat(
                          'keterangan',
                          nextSequenceKeterangan,
                          school,
                          keterangan.tanggalSurat
                        ),
                      })
                    }
                    className="text-xs text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
                  >
                    Buat Nomor Baru
                  </button>
                </div>
                <input
                  id="ket-nomor"
                  type="text"
                  value={keterangan.nomorSurat}
                  onChange={(e) =>
                    onChangeKeterangan({ ...keterangan, nomorSurat: e.target.value })
                  }
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label htmlFor="ket-tanggal" className={labelClass}>
                  Tanggal Surat
                </label>
                <input
                  id="ket-tanggal"
                  type="date"
                  value={keterangan.tanggalSurat}
                  onChange={(e) =>
                    onChangeKeterangan({ ...keterangan, tanggalSurat: e.target.value })
                  }
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ket-kategori" className={labelClass}>
                  Status Subjek
                </label>
                <select
                  id="ket-kategori"
                  value={keterangan.kategoriSubjek}
                  onChange={(e) =>
                    updateKeteranganField(
                      'kategoriSubjek',
                      e.target.value as 'siswa' | 'guru'
                    )
                  }
                  className={inputClass}
                >
                  <option value="siswa">Peserta Didik (Siswa)</option>
                  <option value="guru">Guru / Pegawai Sekolah</option>
                </select>
              </div>
              <div>
                <label htmlFor="ket-jk" className={labelClass}>
                  Jenis Kelamin
                </label>
                <select
                  id="ket-jk"
                  value={keterangan.jenisKelamin}
                  onChange={(e) =>
                    updateKeteranganField(
                      'jenisKelamin',
                      e.target.value as 'Laki-laki' | 'Perempuan'
                    )
                  }
                  className={inputClass}
                >
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ket-nama" className={labelClass}>
                  Nama Lengkap
                </label>
                <input
                  id="ket-nama"
                  type="text"
                  value={keterangan.namaSubjek}
                  onChange={(e) => updateKeteranganField('namaSubjek', e.target.value)}
                  placeholder="Nama lengkap sesuai ijazah/SK"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ket-induk" className={labelClass}>
                  {keterangan.kategoriSubjek === 'siswa'
                    ? 'NIS / NISN'
                    : 'NIP / NUPTK'}
                </label>
                <input
                  id="ket-induk"
                  type="text"
                  value={keterangan.nomorInduk}
                  onChange={(e) => updateKeteranganField('nomorInduk', e.target.value)}
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ket-ttl" className={labelClass}>
                  Tempat, Tanggal Lahir
                </label>
                <input
                  id="ket-ttl"
                  type="text"
                  value={keterangan.tempatTanggalLahir}
                  onChange={(e) =>
                    updateKeteranganField('tempatTanggalLahir', e.target.value)
                  }
                  placeholder="Sentani, 14 Agustus 2011"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ket-kelas" className={labelClass}>
                  {keterangan.kategoriSubjek === 'siswa'
                    ? 'Kelas'
                    : 'Jabatan / Unit Tugas'}
                </label>
                <input
                  id="ket-kelas"
                  type="text"
                  value={keterangan.kelasAtauJabatan}
                  onChange={(e) =>
                    updateKeteranganField('kelasAtauJabatan', e.target.value)
                  }
                  placeholder={
                    keterangan.kategoriSubjek === 'siswa'
                      ? 'VIII A'
                      : 'Guru Mata Pelajaran'
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ket-ta" className={labelClass}>
                  Tahun Ajaran
                </label>
                <input
                  id="ket-ta"
                  type="text"
                  value={keterangan.tahunAjaran}
                  onChange={(e) =>
                    updateKeteranganField('tahunAjaran', e.target.value)
                  }
                  className={inputClass}
                />
              </div>
              {keterangan.kategoriSubjek === 'siswa' && (
                <div>
                  <label htmlFor="ket-ortu" className={labelClass}>
                    Nama Orang Tua / Wali
                  </label>
                  <input
                    id="ket-ortu"
                    type="text"
                    value={keterangan.namaOrangTua}
                    onChange={(e) =>
                      updateKeteranganField('namaOrangTua', e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              )}
            </div>

            <div>
              <label htmlFor="ket-alamat" className={labelClass}>
                Alamat Lengkap
              </label>
              <input
                id="ket-alamat"
                type="text"
                value={keterangan.alamatSubjek}
                onChange={(e) =>
                  updateKeteranganField('alamatSubjek', e.target.value)
                }
                className={inputClass}
              />
            </div>

            {keterangan.presetId === 'ket-pindah' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ket-tujuan" className={labelClass}>
                    Sekolah Tujuan Pindah
                  </label>
                  <input
                    id="ket-tujuan"
                    type="text"
                    value={keterangan.sekolahTujuan}
                    onChange={(e) =>
                      updateKeteranganField('sekolahTujuan', e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="ket-alasan" className={labelClass}>
                    Alasan Pindah
                  </label>
                  <input
                    id="ket-alasan"
                    type="text"
                    value={keterangan.alasanPindah}
                    onChange={(e) =>
                      updateKeteranganField('alasanPindah', e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="ket-keperluan" className={labelClass}>
                  Keperluan / Tujuan Penerbitan Surat
                </label>
                <input
                  id="ket-keperluan"
                  type="text"
                  value={keterangan.keperluan}
                  onChange={(e) =>
                    updateKeteranganField('keperluan', e.target.value)
                  }
                  placeholder="Misal: Pengurusan Beasiswa PIP / Pendaftaran Lomba O2SN"
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label htmlFor="ket-extra" className={labelClass}>
                Penjelasan Tambahan (Opsional, otomatis dirangkai ke isi surat)
              </label>
              <textarea
                id="ket-extra"
                rows={2}
                value={keterangan.detailTambahan}
                onChange={(e) =>
                  updateKeteranganField('detailTambahan', e.target.value)
                }
                placeholder="Misal: Nomor peserta ujian nasional/sekolah atau keterangan khusus lainnya"
                className={inputClass}
              />
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowNarrativeEditor(!showNarrativeEditor)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                {showNarrativeEditor ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
                <span>Sunting Kalimat Pembuka, Isi & Penutup</span>
              </button>
              <button
                type="button"
                onClick={regenerateKeteranganText}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Susun Ulang Otomatis</span>
              </button>
            </div>

            {showNarrativeEditor && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className={labelClass}>Kalimat Pembuka</label>
                  <textarea
                    rows={2}
                    value={keterangan.kalimatPembuka}
                    onChange={(e) =>
                      onChangeKeterangan({
                        ...keterangan,
                        kalimatPembuka: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Paragraf Isi Keterangan</label>
                  <textarea
                    rows={4}
                    value={keterangan.isiKeterangan}
                    onChange={(e) =>
                      onChangeKeterangan({
                        ...keterangan,
                        isiKeterangan: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Kalimat Penutup</label>
                  <textarea
                    rows={2}
                    value={keterangan.kalimatPenutup}
                    onChange={(e) =>
                      onChangeKeterangan({
                        ...keterangan,
                        kalimatPenutup: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* === FORM SURAT PEMBERITAHUAN === */}
      {activeType === 'pemberitahuan' && (
        <div className="space-y-6">
          <section className="pt-4 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              02. Kategori Surat Pemberitahuan
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {PEMBERITAHUAN_PRESETS.map((preset) => {
                const selected = pemberitahuan.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePemberitahuanPresetChange(preset.id)}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors ${
                      selected
                        ? 'border-slate-900 bg-slate-900/5'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-medium text-slate-900">
                      {preset.label}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {preset.summary}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              03. Metadata & Tujuan Surat
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="pem-nomor"
                    className="text-xs font-medium text-slate-700"
                  >
                    Nomor Surat
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangePemberitahuan({
                        ...pemberitahuan,
                        nomorSurat: buildDefaultNomorSurat(
                          'pemberitahuan',
                          nextSequencePemberitahuan,
                          school,
                          pemberitahuan.tanggalSurat
                        ),
                      })
                    }
                    className="text-xs text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
                  >
                    Buat Nomor Baru
                  </button>
                </div>
                <input
                  id="pem-nomor"
                  type="text"
                  value={pemberitahuan.nomorSurat}
                  onChange={(e) =>
                    onChangePemberitahuan({
                      ...pemberitahuan,
                      nomorSurat: e.target.value,
                    })
                  }
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label htmlFor="pem-tanggal" className={labelClass}>
                  Tanggal Surat
                </label>
                <input
                  id="pem-tanggal"
                  type="date"
                  value={pemberitahuan.tanggalSurat}
                  onChange={(e) =>
                    onChangePemberitahuan({
                      ...pemberitahuan,
                      tanggalSurat: e.target.value,
                    })
                  }
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="pem-lampiran" className={labelClass}>
                  Lampiran
                </label>
                <input
                  id="pem-lampiran"
                  type="text"
                  value={pemberitahuan.lampiran}
                  onChange={(e) =>
                    onChangePemberitahuan({
                      ...pemberitahuan,
                      lampiran: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pem-hal" className={labelClass}>
                  Perihal / Hal Surat
                </label>
                <input
                  id="pem-hal"
                  type="text"
                  value={pemberitahuan.hal}
                  onChange={(e) =>
                    onChangePemberitahuan({
                      ...pemberitahuan,
                      hal: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {pemberitahuan.presetId === 'pem-ujian' && (
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">
                      Data Siswa Penerima (Jadwal Ujian / Pembagian Rapor)
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Unduh template lalu unggah daftar siswa (.xlsx / .csv) untuk mengisi tujuan &ldquo;a.n. Nama Siswa, Kelas&rdquo; secara otomatis.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={downloadStudentTemplateXlsx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Template (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    onClick={downloadStudentTemplateCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Template (.csv)</span>
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Data Siswa</span>
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleStudentFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {studentUploadError && (
                  <p className="text-xs font-medium text-red-600">
                    {studentUploadError}
                  </p>
                )}

                {/* Tambah 1 Siswa Manual */}
                <div className="pt-2 border-t border-slate-200/80">
                  <div className="text-[11px] font-medium text-slate-600 mb-1.5">
                    Atau tambah langsung 1 siswa:
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={manualNama}
                      onChange={(e) => setManualNama(e.target.value)}
                      placeholder="Nama lengkap siswa"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={manualKelas}
                      onChange={(e) => setManualKelas(e.target.value)}
                      placeholder="Kelas (mis. VIII A)"
                      className={`${inputClass} sm:w-36 shrink-0`}
                    />
                    <button
                      type="button"
                      onClick={handleAddManualStudent}
                      disabled={!manualNama.trim()}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>

                {/* Daftar Siswa Dimuat */}
                {siswaList.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/80 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 tabular-nums">
                        {siswaList.length} siswa siap dicetak
                      </span>
                      <div className="flex items-center gap-2">
                        {siswaList.length > 5 && (
                          <input
                            type="search"
                            value={studentSearch}
                            onChange={(e) => setStudentSearch(e.target.value)}
                            placeholder="Cari nama/kelas..."
                            className="w-40 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                          />
                        )}
                        <button
                          type="button"
                          onClick={handleClearStudents}
                          className="text-xs text-red-600 hover:text-red-700 underline whitespace-nowrap shrink-0"
                        >
                          Kosongkan
                        </button>
                      </div>
                    </div>

                    <div className="max-h-48 overflow-y-auto rounded-md border border-slate-200 bg-white">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                          <tr className="text-slate-600">
                            <th className="py-1.5 px-2.5 w-10 text-center">No</th>
                            <th className="py-1.5 px-2.5">Nama Siswa</th>
                            <th className="py-1.5 px-2.5 w-24">Kelas</th>
                            <th className="py-1.5 px-2 w-10 text-right" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {siswaList
                            .map((student, idx) => ({ student, idx }))
                            .filter(({ student }) => {
                              const q = studentSearch.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                student.nama.toLowerCase().includes(q) ||
                                student.kelas.toLowerCase().includes(q)
                              );
                            })
                            .map(({ student, idx }) => {
                              const isSelected = idx === activeStudentIndex;
                              return (
                                <tr
                                  key={student.id}
                                  onClick={() => handleSelectStudent(idx)}
                                  className={`cursor-pointer transition-colors ${
                                    isSelected
                                      ? 'bg-slate-900 text-white'
                                      : 'hover:bg-slate-50 text-slate-800'
                                  }`}
                                >
                                  <td className="py-1.5 px-2.5 text-center tabular-nums">
                                    {idx + 1}
                                  </td>
                                  <td className="py-1.5 px-2.5 font-medium">
                                    {student.nama}
                                  </td>
                                  <td className="py-1.5 px-2.5">
                                    {student.kelas || '-'}
                                  </td>
                                  <td className="py-1.5 px-2 text-right">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteStudent(idx);
                                      }}
                                      aria-label={`Hapus ${student.nama}`}
                                      className={`p-1 rounded transition-colors ${
                                        isSelected
                                          ? 'text-slate-200 hover:text-white'
                                          : 'text-slate-400 hover:text-red-600'
                                      }`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {onPrintAllStudents && (
                        <button
                          type="button"
                          onClick={onPrintAllStudents}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Cetak Semua ({siswaList.length} Surat)</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          exportBatchPemberitahuanToWordDoc(
                            school,
                            pemberitahuan,
                            siswaList
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>Unduh Word Semua ({siswaList.length})</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="pem-kepada" className={labelClass}>
                  Kepada Yth. (Penerima Surat)
                </label>
                <textarea
                  id="pem-kepada"
                  rows={2}
                  value={pemberitahuan.kepadaYth}
                  onChange={(e) =>
                    onChangePemberitahuan({
                      ...pemberitahuan,
                      kepadaYth: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="pem-di" className={labelClass}>
                  Di (Lokasi Tujuan)
                </label>
                <input
                  id="pem-di"
                  type="text"
                  value={pemberitahuan.diTempat}
                  onChange={(e) =>
                    onChangePemberitahuan({
                      ...pemberitahuan,
                      diTempat: e.target.value,
                    })
                  }
                  placeholder="Sentani / Tempat"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                04. Rincian Informasi & Isi Pemberitahuan
              </h3>
              <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pemberitahuan.sertakanTabelDetail}
                  onChange={(e) =>
                    onChangePemberitahuan({
                      ...pemberitahuan,
                      sertakanTabelDetail: e.target.checked,
                    })
                  }
                  className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900"
                />
                <span>Tampilkan Blok Jadwal</span>
              </label>
            </div>

            {pemberitahuan.sertakanTabelDetail && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pem-haritgl" className={labelClass}>
                    Hari / Tanggal Pelaksanaan
                  </label>
                  <input
                    id="pem-haritgl"
                    type="text"
                    value={pemberitahuan.hariTanggal}
                    onChange={(e) =>
                      updatePemberitahuanField('hariTanggal', e.target.value)
                    }
                    placeholder="Sabtu, 5 Desember 2026"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="pem-waktu" className={labelClass}>
                    Waktu
                  </label>
                  <input
                    id="pem-waktu"
                    type="text"
                    value={pemberitahuan.waktu}
                    onChange={(e) =>
                      updatePemberitahuanField('waktu', e.target.value)
                    }
                    placeholder="09.00 WIT s.d. Selesai"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="pem-tempat" className={labelClass}>
                    Tempat
                  </label>
                  <input
                    id="pem-tempat"
                    type="text"
                    value={pemberitahuan.tempat}
                    onChange={(e) =>
                      updatePemberitahuanField('tempat', e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="pem-agenda" className={labelClass}>
                Pokok Agenda / Materi Pemberitahuan (Otomatis dirangkai menjadi isi surat)
              </label>
              <textarea
                id="pem-agenda"
                rows={2}
                value={pemberitahuan.agendaAtauIsi}
                onChange={(e) =>
                  updatePemberitahuanField('agendaAtauIsi', e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pem-himbauan" className={labelClass}>
                Himbauan / Keterangan Tambahan
              </label>
              <textarea
                id="pem-himbauan"
                rows={2}
                value={pemberitahuan.himbauanTambahan}
                onChange={(e) =>
                  updatePemberitahuanField('himbauanTambahan', e.target.value)
                }
                placeholder="Misal: Peserta didik wajib mengenakan seragam putih biru lengkap..."
                className={inputClass}
              />
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowNarrativeEditor(!showNarrativeEditor)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                {showNarrativeEditor ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
                <span>Sunting Paragraf Pembuka, Isi & Penutup</span>
              </button>
              <button
                type="button"
                onClick={regeneratePemberitahuanText}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Susun Ulang Otomatis</span>
              </button>
            </div>

            {showNarrativeEditor && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className={labelClass}>Salam Pembuka</label>
                  <input
                    type="text"
                    value={pemberitahuan.salamPembuka}
                    onChange={(e) =>
                      onChangePemberitahuan({
                        ...pemberitahuan,
                        salamPembuka: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Paragraf Pembuka</label>
                  <textarea
                    rows={3}
                    value={pemberitahuan.paragrafPembuka}
                    onChange={(e) =>
                      onChangePemberitahuan({
                        ...pemberitahuan,
                        paragrafPembuka: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Paragraf Isi & Himbauan</label>
                  <textarea
                    rows={3}
                    value={pemberitahuan.paragrafIsi}
                    onChange={(e) =>
                      onChangePemberitahuan({
                        ...pemberitahuan,
                        paragrafIsi: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Paragraf Penutup</label>
                  <textarea
                    rows={2}
                    value={pemberitahuan.paragrafPenutup}
                    onChange={(e) =>
                      onChangePemberitahuan({
                        ...pemberitahuan,
                        paragrafPenutup: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Tembusan (satu baris per pihak)
                  </label>
                  <textarea
                    rows={2}
                    value={pemberitahuan.tembusan.join('\n')}
                    onChange={(e) =>
                      onChangePemberitahuan({
                        ...pemberitahuan,
                        tembusan: e.target.value.split('\n'),
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* === FORM SURAT PERINTAH TUGAS (SPT) === */}
      {activeType === 'tugas' && (
        <div className="space-y-6">
          <section className="pt-4 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              02. Jenis Surat Perintah Tugas (SPT)
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {TUGAS_PRESETS.map((preset) => {
                const selected = tugas.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleTugasPresetChange(preset.id)}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors ${
                      selected
                        ? 'border-slate-900 bg-slate-900/5'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-medium text-slate-900">
                      {preset.label}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {preset.summary}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              03. Nomor, Dasar Surat & Alasan Penugasan
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="spt-nomor" className="text-xs font-medium text-slate-700">
                    Nomor Surat Perintah Tugas
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeTugas({
                        ...tugas,
                        nomorSurat: buildDefaultNomorSurat(
                          'tugas',
                          nextSequenceTugas,
                          school,
                          tugas.tanggalSurat
                        ),
                      })
                    }
                    className="text-xs text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
                  >
                    Buat Nomor Baru
                  </button>
                </div>
                <input
                  id="spt-nomor"
                  type="text"
                  value={tugas.nomorSurat}
                  onChange={(e) =>
                    onChangeTugas({ ...tugas, nomorSurat: e.target.value })
                  }
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label htmlFor="spt-tanggal" className={labelClass}>
                  Tanggal Penetapan Surat
                </label>
                <input
                  id="spt-tanggal"
                  type="date"
                  value={tugas.tanggalSurat}
                  onChange={(e) =>
                    onChangeTugas({ ...tugas, tanggalSurat: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="spt-dasar" className={labelClass}>
                Dasar Surat / Rujukan Resmi (Surat Undangan / Edaran / Program)
              </label>
              <textarea
                id="spt-dasar"
                rows={2}
                value={tugas.dasarSuratInput}
                onChange={(e) =>
                  updateTugasField('dasarSuratInput', e.target.value)
                }
                placeholder="Misal: Surat Undangan Kepala Dinas Pendidikan Kabupaten Jayapura Nomor..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="spt-alasan" className={labelClass}>
                Alasan / Pertimbangan Penugasan (Otomatis dijelaskan pada Dasar & Untuk)
              </label>
              <textarea
                id="spt-alasan"
                rows={2}
                value={tugas.alasanPenugasan}
                onChange={(e) =>
                  updateTugasField('alasanPenugasan', e.target.value)
                }
                placeholder="Jelaskan alasan mengapa pegawai tersebut ditugaskan..."
                className={inputClass}
              />
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  04. Pegawai / Guru yang Ditugaskan ({tugas.penerimaTugas.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bisa 1 orang atau beberapa pegawai sekaligus dalam satu Surat Tugas.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddTugasAssignee}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Pegawai</span>
              </button>
            </div>

            <div className="space-y-3">
              {tugas.penerimaTugas.map((emp, idx) => (
                <div
                  key={emp.id}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      Pegawai #{idx + 1}
                    </span>
                    {tugas.penerimaTugas.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTugasAssignee(emp.id)}
                        className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Nama Lengkap & Gelar
                      </label>
                      <input
                        type="text"
                        value={emp.nama}
                        onChange={(e) =>
                          handleUpdateTugasAssignee(emp.id, 'nama', e.target.value)
                        }
                        placeholder="Contoh: Yohanis Suebu, S.Pd"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        NIP / NUPTK
                      </label>
                      <input
                        type="text"
                        value={emp.nip}
                        onChange={(e) =>
                          handleUpdateTugasAssignee(emp.id, 'nip', e.target.value)
                        }
                        placeholder="19790312 200604 1 011 atau -"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Pangkat / Golongan
                      </label>
                      <input
                        type="text"
                        value={emp.pangkatGolongan}
                        onChange={(e) =>
                          handleUpdateTugasAssignee(
                            emp.id,
                            'pangkatGolongan',
                            e.target.value
                          )
                        }
                        placeholder="Penata Tk. I, III/d atau -"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Jabatan / Unit Tugas
                      </label>
                      <input
                        type="text"
                        value={emp.jabatan}
                        onChange={(e) =>
                          handleUpdateTugasAssignee(
                            emp.id,
                            'jabatan',
                            e.target.value
                          )
                        }
                        placeholder="Guru Matematika / Wakasek"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              05. Tujuan, Lokasi, Jadwal, Pembiayaan & Pelaporan
            </h3>

            <div>
              <label htmlFor="spt-tujuan" className={labelClass}>
                Maksud / Uraian Tugas yang Diperintahkan
              </label>
              <textarea
                id="spt-tujuan"
                rows={2}
                value={tugas.tujuanTugas}
                onChange={(e) => updateTugasField('tujuanTugas', e.target.value)}
                placeholder="Misal: mengikuti Rapat Koordinasi Pengelolaan Dana BOSP Tingkat Kabupaten Jayapura"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="spt-tempat" className={labelClass}>
                Tempat / Lokasi Tujuan Tugas
              </label>
              <input
                id="spt-tempat"
                type="text"
                value={tugas.tempatTujuan}
                onChange={(e) => updateTugasField('tempatTujuan', e.target.value)}
                placeholder="Aula Dinas Pendidikan Kabupaten Jayapura"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="spt-tgl-mulai" className={labelClass}>
                  Tanggal Mulai
                </label>
                <input
                  id="spt-tgl-mulai"
                  type="date"
                  value={tugas.tanggalMulai}
                  onChange={(e) => updateTugasField('tanggalMulai', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="spt-tgl-selesai" className={labelClass}>
                  Tanggal Selesai
                </label>
                <input
                  id="spt-tgl-selesai"
                  type="date"
                  value={tugas.tanggalSelesai}
                  onChange={(e) =>
                    updateTugasField('tanggalSelesai', e.target.value)
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="spt-waktu" className={labelClass}>
                  Waktu Pelaksanaan
                </label>
                <input
                  id="spt-waktu"
                  type="text"
                  value={tugas.waktuPelaksanaan}
                  onChange={(e) =>
                    updateTugasField('waktuPelaksanaan', e.target.value)
                  }
                  placeholder="08.30 WIT s.d. Selesai"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="spt-biaya" className={labelClass}>
                Sumber Pembiayaan / Anggaran Perjalanan
              </label>
              <input
                id="spt-biaya"
                type="text"
                value={tugas.sumberBiaya}
                onChange={(e) => updateTugasField('sumberBiaya', e.target.value)}
                placeholder="Dana BOSP SMP Negeri 7 Sentani Tahun Anggaran 2026"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="spt-catatan" className={labelClass}>
                Perlengkapan / Catatan Tambahan (Opsional)
              </label>
              <textarea
                id="spt-catatan"
                rows={2}
                value={tugas.catatanTambahan}
                onChange={(e) =>
                  updateTugasField('catatanTambahan', e.target.value)
                }
                placeholder="Misal: Membawa laptop, surat undangan, dan mengenakan seragam dinas..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="spt-laporan" className={labelClass}>
                Kewajiban Laporan Pertanggungjawaban
              </label>
              <textarea
                id="spt-laporan"
                rows={2}
                value={tugas.kewajibanLaporan}
                onChange={(e) =>
                  updateTugasField('kewajibanLaporan', e.target.value)
                }
                className={inputClass}
              />
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowNarrativeEditor(!showNarrativeEditor)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                {showNarrativeEditor ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
                <span>Sunting Poin Dasar, Untuk, Penutup & Tembusan</span>
              </button>
              <button
                type="button"
                onClick={regenerateTugasText}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Susun Ulang Otomatis</span>
              </button>
            </div>

            {showNarrativeEditor && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className={labelClass}>
                    Poin Dasar & Alasan (satu baris per poin)
                  </label>
                  <textarea
                    rows={4}
                    value={tugas.dasarList.join('\n')}
                    onChange={(e) =>
                      onChangeTugas({
                        ...tugas,
                        dasarList: e.target.value.split('\n'),
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Poin Perintah "Untuk :" (satu baris per poin)
                  </label>
                  <textarea
                    rows={5}
                    value={tugas.untukList.join('\n')}
                    onChange={(e) =>
                      onChangeTugas({
                        ...tugas,
                        untukList: e.target.value.split('\n'),
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Kalimat Penutup</label>
                  <textarea
                    rows={2}
                    value={tugas.kalimatPenutup}
                    onChange={(e) =>
                      onChangeTugas({
                        ...tugas,
                        kalimatPenutup: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Tembusan (satu baris per pihak)
                  </label>
                  <textarea
                    rows={2}
                    value={tugas.tembusan.join('\n')}
                    onChange={(e) =>
                      onChangeTugas({
                        ...tugas,
                        tembusan: e.target.value.split('\n'),
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* === FORM SURAT KUASA === */}
      {activeType === 'kuasa' && (
        <div className="space-y-6">
          <section className="pt-4 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              02. Jenis Surat Kuasa
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {KUASA_PRESETS.map((preset) => {
                const selected = kuasa.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleKuasaPresetChange(preset.id)}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors ${
                      selected
                        ? 'border-slate-900 bg-slate-900/5'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-medium text-slate-900">
                      {preset.label}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {preset.summary}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              03. Format Kop, Nomor & Legalitas Kuasa
            </h3>

            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={kuasa.sertakanMaterai}
                  onChange={(e) =>
                    onChangeKuasa({ ...kuasa, sertakanMaterai: e.target.checked })
                  }
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span>Sertakan Kotak Materai Rp10.000</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={kuasa.hakSubstitusi}
                  onChange={(e) =>
                    updateKuasaField('hakSubstitusi', e.target.checked)
                  }
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span>Dengan Hak Substitusi</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="kuasa-nomor" className="text-xs font-medium text-slate-700">
                    Nomor Surat Kuasa
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeKuasa({
                        ...kuasa,
                        nomorSurat: buildDefaultNomorSurat(
                          'kuasa',
                          nextSequenceKuasa,
                          school,
                          kuasa.tanggalSurat
                        ),
                      })
                    }
                    className="text-xs text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
                  >
                    Nomor Baru
                  </button>
                </div>
                <input
                  id="kuasa-nomor"
                  type="text"
                  value={kuasa.nomorSurat}
                  onChange={(e) =>
                    onChangeKuasa({ ...kuasa, nomorSurat: e.target.value })
                  }
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label htmlFor="kuasa-tempat" className={labelClass}>
                  Tempat Pembuatan
                </label>
                <input
                  id="kuasa-tempat"
                  type="text"
                  value={kuasa.tempatSurat}
                  onChange={(e) =>
                    onChangeKuasa({ ...kuasa, tempatSurat: e.target.value })
                  }
                  placeholder="Sentani"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="kuasa-tanggal" className={labelClass}>
                  Tanggal Surat Kuasa
                </label>
                <input
                  id="kuasa-tanggal"
                  type="date"
                  value={kuasa.tanggalSurat}
                  onChange={(e) =>
                    onChangeKuasa({ ...kuasa, tanggalSurat: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              04. Identitas Pemberi Kuasa (Pihak Pertama)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="kuasa-pemberi-nama" className={labelClass}>
                  Nama Lengkap & Gelar
                </label>
                <input
                  id="kuasa-pemberi-nama"
                  type="text"
                  value={kuasa.pemberiNama}
                  onChange={(e) =>
                    onChangeKuasa({ ...kuasa, pemberiNama: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-[95px_1fr] gap-2">
                <div>
                  <label htmlFor="kuasa-pemberi-idtype" className={labelClass}>
                    Jenis ID
                  </label>
                  <select
                    id="kuasa-pemberi-idtype"
                    value={kuasa.pemberiLabelIdentitas}
                    onChange={(e) =>
                      onChangeKuasa({
                        ...kuasa,
                        pemberiLabelIdentitas: e.target.value as KuasaData['pemberiLabelIdentitas'],
                      })
                    }
                    className={inputClass}
                  >
                    <option value="NIP">NIP</option>
                    <option value="NIK">NIK</option>
                    <option value="NIP / NUPTK">NIP/NUPTK</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="kuasa-pemberi-id" className={labelClass}>
                    Nomor Identitas
                  </label>
                  <input
                    id="kuasa-pemberi-id"
                    type="text"
                    value={kuasa.pemberiNipAtauNik}
                    onChange={(e) =>
                      onChangeKuasa({ ...kuasa, pemberiNipAtauNik: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="kuasa-pemberi-pangkat" className={labelClass}>
                  Pangkat / Golongan (Opsional)
                </label>
                <input
                  id="kuasa-pemberi-pangkat"
                  type="text"
                  value={kuasa.pemberiPangkatGolongan}
                  onChange={(e) =>
                    onChangeKuasa({
                      ...kuasa,
                      pemberiPangkatGolongan: e.target.value,
                    })
                  }
                  placeholder="Kosongkan jika bukan ASN"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="kuasa-pemberi-jabatan" className={labelClass}>
                  Jabatan / Pekerjaan
                </label>
                <input
                  id="kuasa-pemberi-jabatan"
                  type="text"
                  value={kuasa.pemberiJabatan}
                  onChange={(e) =>
                    onChangeKuasa({ ...kuasa, pemberiJabatan: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="kuasa-pemberi-alamat" className={labelClass}>
                Alamat Pemberi Kuasa
              </label>
              <input
                id="kuasa-pemberi-alamat"
                type="text"
                value={kuasa.pemberiAlamat}
                onChange={(e) =>
                  onChangeKuasa({ ...kuasa, pemberiAlamat: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              05. Identitas Penerima Kuasa (Pihak Kedua)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="kuasa-penerima-nama" className={labelClass}>
                  Nama Lengkap & Gelar
                </label>
                <input
                  id="kuasa-penerima-nama"
                  type="text"
                  value={kuasa.penerimaNama}
                  onChange={(e) =>
                    onChangeKuasa({ ...kuasa, penerimaNama: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-[95px_1fr] gap-2">
                <div>
                  <label htmlFor="kuasa-penerima-idtype" className={labelClass}>
                    Jenis ID
                  </label>
                  <select
                    id="kuasa-penerima-idtype"
                    value={kuasa.penerimaLabelIdentitas}
                    onChange={(e) =>
                      onChangeKuasa({
                        ...kuasa,
                        penerimaLabelIdentitas: e.target.value as KuasaData['penerimaLabelIdentitas'],
                      })
                    }
                    className={inputClass}
                  >
                    <option value="NIP">NIP</option>
                    <option value="NIK">NIK</option>
                    <option value="NIP / NUPTK">NIP/NUPTK</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="kuasa-penerima-id" className={labelClass}>
                    Nomor Identitas
                  </label>
                  <input
                    id="kuasa-penerima-id"
                    type="text"
                    value={kuasa.penerimaNipAtauNik}
                    onChange={(e) =>
                      onChangeKuasa({
                        ...kuasa,
                        penerimaNipAtauNik: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="kuasa-penerima-pangkat" className={labelClass}>
                  Pangkat / Golongan (Opsional)
                </label>
                <input
                  id="kuasa-penerima-pangkat"
                  type="text"
                  value={kuasa.penerimaPangkatGolongan}
                  onChange={(e) =>
                    onChangeKuasa({
                      ...kuasa,
                      penerimaPangkatGolongan: e.target.value,
                    })
                  }
                  placeholder="Kosongkan jika bukan ASN"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="kuasa-penerima-jabatan" className={labelClass}>
                  Jabatan / Pekerjaan
                </label>
                <input
                  id="kuasa-penerima-jabatan"
                  type="text"
                  value={kuasa.penerimaJabatan}
                  onChange={(e) =>
                    onChangeKuasa({ ...kuasa, penerimaJabatan: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="kuasa-penerima-alamat" className={labelClass}>
                Alamat Penerima Kuasa
              </label>
              <input
                id="kuasa-penerima-alamat"
                type="text"
                value={kuasa.penerimaAlamat}
                onChange={(e) =>
                  onChangeKuasa({ ...kuasa, penerimaAlamat: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              06. Alasan Pemberian Kuasa, Tujuan & Rincian Wewenang
            </h3>

            <div>
              <label htmlFor="kuasa-alasan" className={labelClass}>
                Alasan Pemberian Kuasa (Mengapa Kuasa Diberikan)
              </label>
              <textarea
                id="kuasa-alasan"
                rows={3}
                value={kuasa.alasanPemberianKuasa}
                onChange={(e) =>
                  updateKuasaField('alasanPemberianKuasa', e.target.value)
                }
                placeholder="Misal: Pihak Pertama sedang menjalankan tugas kedinasan di luar kota / berhalangan hadir karena sakit sehingga tidak dapat mengurus langsung..."
                className={inputClass}
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Alasan akan dicantumkan secara jelas pada paragraf dasar pelimpahan kuasa.
              </p>
            </div>

            <div>
              <label htmlFor="kuasa-keperluan" className={labelClass}>
                Keperluan / Pokok Tindakan yang Dikuasakan
              </label>
              <textarea
                id="kuasa-keperluan"
                rows={2}
                value={kuasa.keperluanKuasa}
                onChange={(e) =>
                  updateKuasaField('keperluanKuasa', e.target.value)
                }
                placeholder="Misal: mengurus pencairan dan mencetak rekening koran Dana BOSP sekolah"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="kuasa-instansi" className={labelClass}>
                  Instansi / Tempat Tujuan
                </label>
                <input
                  id="kuasa-instansi"
                  type="text"
                  value={kuasa.instansiTujuan}
                  onChange={(e) =>
                    updateKuasaField('instansiTujuan', e.target.value)
                  }
                  placeholder="Bank Papua Cabang Sentani / Dinas Pendidikan"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="kuasa-masa" className={labelClass}>
                  Masa Berlaku Kuasa
                </label>
                <input
                  id="kuasa-masa"
                  type="text"
                  value={kuasa.masaBerlaku}
                  onChange={(e) =>
                    updateKuasaField('masaBerlaku', e.target.value)
                  }
                  placeholder="13 Desember 2026 s.d. selesainya urusan"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="kuasa-wewenang" className={labelClass}>
                Rincian Wewenang Penerima Kuasa (satu baris per poin)
              </label>
              <textarea
                id="kuasa-wewenang"
                rows={4}
                value={kuasa.rincianWewenang}
                onChange={(e) =>
                  updateKuasaField('rincianWewenang', e.target.value)
                }
                placeholder="Satu poin tindakan per baris..."
                className={inputClass}
              />
            </div>
          </section>

          <section className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowNarrativeEditor(!showNarrativeEditor)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                {showNarrativeEditor ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
                <span>Sunting Kalimat Pembuka, Alasan, Poin Kuasa & Penutup</span>
              </button>
              <button
                type="button"
                onClick={regenerateKuasaText}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Susun Ulang Otomatis</span>
              </button>
            </div>

            {showNarrativeEditor && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className={labelClass}>Kalimat Pembuka</label>
                  <input
                    type="text"
                    value={kuasa.kalimatPembuka}
                    onChange={(e) =>
                      onChangeKuasa({
                        ...kuasa,
                        kalimatPembuka: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Paragraf Penjelasan Alasan & Lingkup Kuasa
                  </label>
                  <textarea
                    rows={4}
                    value={kuasa.kalimatAlasan}
                    onChange={(e) =>
                      onChangeKuasa({
                        ...kuasa,
                        kalimatAlasan: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Poin Kewenangan yang Diberikan (satu baris per poin)
                  </label>
                  <textarea
                    rows={4}
                    value={kuasa.daftarKuasa.join('\n')}
                    onChange={(e) =>
                      onChangeKuasa({
                        ...kuasa,
                        daftarKuasa: e.target.value.split('\n'),
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Kalimat Penutup</label>
                  <textarea
                    rows={3}
                    value={kuasa.kalimatPenutup}
                    onChange={(e) =>
                      onChangeKuasa({
                        ...kuasa,
                        kalimatPenutup: e.target.value,
                        isManualText: true,
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
