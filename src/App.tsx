import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileDown,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { ArchiveView } from './components/ArchiveView';
import { GuideView } from './components/GuideView';
import { LetterForm } from './components/LetterForm';
import { LetterPreview } from './components/LetterPreview';
import { SchoolSettingsView } from './components/SchoolSettingsView';
import {
  DEFAULT_SCHOOL_CONFIG,
  createInitialKeteranganData,
  createInitialKuasaData,
  createInitialPemberitahuanData,
  createInitialSKData,
  createInitialTugasData,
  generatePemberitahuanNarrative,
} from './data/presets';
import {
  GsmDensity,
  KeteranganData,
  KuasaData,
  LetterDraftState,
  LetterType,
  PaperSize,
  PemberitahuanData,
  SKData,
  SavedLetter,
  SchoolConfig,
  TugasData,
} from './types/letter';
import {
  buildDefaultNomorSurat,
  buildPlainTextLetter,
  exportBatchPemberitahuanToWordDoc,
  exportLetterToWordDoc,
  formatSchoolTitleCase,
  resolvePemberitahuanSchoolName,
} from './utils/exportDoc';
import { formatKepadaUjian } from './utils/studentImport';

type NavTab = 'editor' | 'archive' | 'settings' | 'guide';

const STORAGE_SCHOOL_KEY = 'smpn7_sentani_school_config_v1';
const STORAGE_DRAFT_KEY = 'smpn7_sentani_letter_draft_v1';
const STORAGE_ARCHIVE_KEY = 'smpn7_sentani_letter_archive_v1';

function loadSchoolConfig(): SchoolConfig {
  try {
    const raw = localStorage.getItem(STORAGE_SCHOOL_KEY);
    if (raw) {
      return { ...DEFAULT_SCHOOL_CONFIG, ...JSON.parse(raw) };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SCHOOL_CONFIG;
}

function loadDraftState(school: SchoolConfig): LetterDraftState {
  try {
    const raw = localStorage.getItem(STORAGE_DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LetterDraftState>;
      return {
        activeType: parsed.activeType || 'sk',
        paperSize: parsed.paperSize || 'A4',
        gsmDensity: parsed.gsmDensity || '80%',
        sk: parsed.sk ? { ...createInitialSKData(school), ...parsed.sk } : createInitialSKData(school),
        keterangan: parsed.keterangan
          ? { ...createInitialKeteranganData(school), ...parsed.keterangan }
          : createInitialKeteranganData(school),
        pemberitahuan: (() => {
          const base = createInitialPemberitahuanData(school);
          if (!parsed.pemberitahuan) return base;
          const merged: PemberitahuanData = { ...base, ...parsed.pemberitahuan };
          if (merged.tempat === `Aula ${school.namaSekolah}`) {
            merged.tempat = `Aula ${formatSchoolTitleCase(school.namaSekolah)}`;
          }
          if (merged.presetId === 'pem-ujian') {
            if (merged.kepadaYth.includes('Kelas VII, VIII, dan IX')) {
              const firstStudent = (merged.siswaPenerima || [])[
                merged.selectedSiswaIndex || 0
              ];
              merged.kepadaYth = firstStudent
                ? formatKepadaUjian(firstStudent.nama, firstStudent.kelas)
                : formatKepadaUjian();
            }
            if (
              merged.agendaAtauIsi ===
              'Pelaksanaan Penilaian Sumatif Akhir Semester (PSAS) Ganjil Tahun Ajaran 2026/2027'
            ) {
              merged.agendaAtauIsi =
                'Pembagian Hasil Penilaian Sumatif Akhir Semester (PSAS) Ganjil Tahun Ajaran 2026/2027';
            }
            const hasLegacyExamIsi = merged.paragrafIsi.includes(
              'membimbing serta memastikan putra/putrinya mempersiapkan diri'
            );
            const combined = `${merged.agendaAtauIsi} ${merged.hal}`.toLowerCase();
            if (
              hasLegacyExamIsi &&
              (combined.includes('pembagian') ||
                combined.includes('rapor') ||
                combined.includes('hasil'))
            ) {
              const oldDefaultHal =
                merged.hal ===
                'Pemberitahuan Pelaksanaan Evaluasi Pembelajaran / Pembagian Rapor';
              const regenerated = generatePemberitahuanNarrative(
                { ...merged, hal: oldDefaultHal ? '' : merged.hal },
                school
              );
              merged.hal = regenerated.hal;
              merged.paragrafPembuka = regenerated.paragrafPembuka;
              merged.paragrafIsi = regenerated.paragrafIsi;
              merged.paragrafPenutup = regenerated.paragrafPenutup;
              merged.isManualText = false;
            }
          }
          const resolvedSchool = resolvePemberitahuanSchoolName(
            school.namaSekolah,
            merged.tempat
          );
          merged.tembusan = merged.tembusan.map((item) =>
            item === 'Ketua Komite Sekolah'
              ? `Ketua Komite ${resolvedSchool}`
              : item
          );
          if (!merged.isManualText) {
            const refreshed = generatePemberitahuanNarrative(merged, school);
            merged.paragrafPembuka = refreshed.paragrafPembuka;
          } else if (
            school.namaSekolah === school.namaSekolah.toUpperCase() &&
            merged.paragrafPembuka.includes(school.namaSekolah)
          ) {
            merged.paragrafPembuka = merged.paragrafPembuka
              .split(school.namaSekolah)
              .join(resolvedSchool);
          }
          return merged;
        })(),
        tugas: parsed.tugas
          ? { ...createInitialTugasData(school), ...parsed.tugas }
          : createInitialTugasData(school, 4),
        kuasa: parsed.kuasa
          ? { ...createInitialKuasaData(school), ...parsed.kuasa }
          : createInitialKuasaData(school, 5),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    activeType: 'sk',
    paperSize: 'A4',
    gsmDensity: '80%',
    sk: createInitialSKData(school, 1),
    keterangan: createInitialKeteranganData(school, 2),
    pemberitahuan: createInitialPemberitahuanData(school, 3),
    tugas: createInitialTugasData(school, 4),
    kuasa: createInitialKuasaData(school, 5),
  };
}

function loadArchive(): SavedLetter[] {
  try {
    const raw = localStorage.getItem(STORAGE_ARCHIVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export default function App() {
  const [school, setSchool] = useState<SchoolConfig>(() => loadSchoolConfig());
  const [draft, setDraft] = useState<LetterDraftState>(() => loadDraftState(loadSchoolConfig()));
  const [archive, setArchive] = useState<SavedLetter[]>(() => loadArchive());
  const [activeTab, setActiveTab] = useState<NavTab>('editor');
  const [zoom, setZoom] = useState<number>(() => {
    const initDensity = loadDraftState(loadSchoolConfig()).gsmDensity || '80%';
    return initDensity === '70%' ? 0.7 : initDensity === '95%' ? 0.95 : 0.8;
  });
  const [previewMode, setPreviewMode] = useState<'single' | 'all'>('single');
  const [feedback, setFeedback] = useState<string>('');

  const currentDensity: GsmDensity =
    draft.gsmDensity || (zoom <= 0.75 ? '70%' : zoom <= 0.85 ? '80%' : '95%');

  const handleSelectDensity = (density: GsmDensity) => {
    const zoomMap: Record<GsmDensity, number> = {
      '70%': 0.7,
      '80%': 0.8,
      '95%': 0.95,
    };
    setZoom(zoomMap[density]);
    setDraft((prev) => ({ ...prev, gsmDensity: density }));
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCHOOL_KEY, JSON.stringify(school));
    } catch {
      // ignore quota errors
    }
  }, [school]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore quota errors
    }
  }, [draft]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ARCHIVE_KEY, JSON.stringify(archive));
    } catch {
      // ignore quota errors
    }
  }, [archive]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  const activeTugas: TugasData = draft.tugas || createInitialTugasData(school);
  const activeKuasa: KuasaData = draft.kuasa || createInitialKuasaData(school);

  const activeData =
    draft.activeType === 'sk'
      ? draft.sk
      : draft.activeType === 'keterangan'
        ? draft.keterangan
        : draft.activeType === 'tugas'
          ? activeTugas
          : draft.activeType === 'kuasa'
            ? activeKuasa
            : draft.pemberitahuan;

  const siswaList = draft.pemberitahuan.siswaPenerima || [];
  const hasBatchStudents =
    draft.activeType === 'pemberitahuan' &&
    draft.pemberitahuan.presetId === 'pem-ujian' &&
    siswaList.length > 0;
  const effectivePreviewMode: 'single' | 'all' =
    hasBatchStudents && previewMode === 'all' ? 'all' : 'single';
  const activeStudentIndex = Math.min(
    draft.pemberitahuan.selectedSiswaIndex || 0,
    Math.max(0, siswaList.length - 1)
  );

  const handleSelectStudentIndex = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(siswaList.length - 1, nextIdx));
    const student = siswaList[clamped];
    if (!student) return;
    setDraft((prev) => ({
      ...prev,
      pemberitahuan: {
        ...prev.pemberitahuan,
        selectedSiswaIndex: clamped,
        kepadaYth: formatKepadaUjian(student.nama, student.kelas),
      },
    }));
  };

  const handlePrint = () => {
    if (activeTab !== 'editor') {
      setActiveTab('editor');
      window.setTimeout(() => window.print(), 80);
    } else {
      window.print();
    }
  };

  const handlePrintAllStudents = () => {
    setPreviewMode('all');
    if (activeTab !== 'editor') {
      setActiveTab('editor');
    }
    window.setTimeout(() => window.print(), 120);
  };

  const handleDownloadWord = () => {
    if (effectivePreviewMode === 'all' && hasBatchStudents) {
      exportBatchPemberitahuanToWordDoc(
        school,
        draft.pemberitahuan,
        siswaList,
        draft.paperSize,
        currentDensity
      );
      showToast(
        `File Word (${siswaList.length} siswa) berhasil diunduh (${draft.paperSize} · GSM ${currentDensity})`
      );
      return;
    }
    exportLetterToWordDoc(
      draft.activeType,
      school,
      activeData,
      draft.paperSize,
      currentDensity
    );
    showToast(
      `File Word (.doc) berhasil diunduh (${draft.paperSize} · GSM ${currentDensity})`
    );
  };

  const handleCopyPlainText = async () => {
    const text = buildPlainTextLetter(draft.activeType, school, activeData);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Naskah surat disalin ke clipboard');
    } catch {
      showToast('Gagal menyalin teks');
    }
  };

  const handleSaveToArchive = () => {
    let title = '';
    let nomorSurat = '';
    let tanggalSurat = '';
    let subjectSummary = '';

    if (draft.activeType === 'sk') {
      title = draft.sk.tentang || 'Surat Keputusan Kepala Sekolah';
      nomorSurat = draft.sk.nomorSurat;
      tanggalSurat = draft.sk.tanggalSurat;
      subjectSummary =
        draft.sk.namaPenerima ||
        (draft.sk.sertakanLampiran
          ? `${draft.sk.barisLampiran.length} penerima pada lampiran`
          : draft.sk.namaKegiatan);
    } else if (draft.activeType === 'keterangan') {
      title = draft.keterangan.keperluan || 'Surat Keterangan Sekolah';
      nomorSurat = draft.keterangan.nomorSurat;
      tanggalSurat = draft.keterangan.tanggalSurat;
      subjectSummary = `${draft.keterangan.namaSubjek} (${draft.keterangan.kelasAtauJabatan})`;
    } else if (draft.activeType === 'tugas') {
      title = activeTugas.tujuanTugas || 'Surat Perintah Tugas';
      nomorSurat = activeTugas.nomorSurat;
      tanggalSurat = activeTugas.tanggalSurat;
      subjectSummary =
        activeTugas.penerimaTugas
          .map((p) => p.nama)
          .filter(Boolean)
          .join(', ') || activeTugas.tempatTujuan;
    } else if (draft.activeType === 'kuasa') {
      title = activeKuasa.keperluanKuasa || 'Surat Kuasa';
      nomorSurat = activeKuasa.nomorSurat;
      tanggalSurat = activeKuasa.tanggalSurat;
      subjectSummary = `${activeKuasa.pemberiNama} → ${activeKuasa.penerimaNama}`;
    } else {
      title = draft.pemberitahuan.hal || 'Surat Pemberitahuan';
      nomorSurat = draft.pemberitahuan.nomorSurat;
      tanggalSurat = draft.pemberitahuan.tanggalSurat;
      subjectSummary = draft.pemberitahuan.kepadaYth.replace(/\n/g, ' ');
    }

    const entry: SavedLetter = {
      id: `arsip-${Date.now()}`,
      type: draft.activeType,
      title,
      nomorSurat,
      tanggalSurat,
      subjectSummary,
      savedAt: new Date().toISOString(),
      payload: JSON.parse(JSON.stringify(activeData)),
    };

    setArchive((prev) => [entry, ...prev]);
    showToast('Surat disimpan ke Arsip');
  };

  const handleLoadFromArchive = (letter: SavedLetter) => {
    setDraft((prev) => {
      if (letter.type === 'sk') {
        return { ...prev, activeType: 'sk', sk: letter.payload as SKData };
      }
      if (letter.type === 'keterangan') {
        return {
          ...prev,
          activeType: 'keterangan',
          keterangan: letter.payload as KeteranganData,
        };
      }
      if (letter.type === 'tugas') {
        return {
          ...prev,
          activeType: 'tugas',
          tugas: letter.payload as TugasData,
        };
      }
      if (letter.type === 'kuasa') {
        return {
          ...prev,
          activeType: 'kuasa',
          kuasa: letter.payload as KuasaData,
        };
      }
      return {
        ...prev,
        activeType: 'pemberitahuan',
        pemberitahuan: letter.payload as PemberitahuanData,
      };
    });
    setActiveTab('editor');
    showToast('Surat dimuat ke editor');
  };

  const handleDuplicateFromArchive = (letter: SavedLetter) => {
    const seq = archive.length + 1;
    const today = new Date().toISOString().slice(0, 10);
    const cloned = JSON.parse(JSON.stringify(letter.payload));
    cloned.tanggalSurat = today;
    cloned.nomorSurat = buildDefaultNomorSurat(letter.type, seq, school, today);

    setDraft((prev) => {
      if (letter.type === 'sk') {
        return { ...prev, activeType: 'sk', sk: cloned as SKData };
      }
      if (letter.type === 'keterangan') {
        return {
          ...prev,
          activeType: 'keterangan',
          keterangan: cloned as KeteranganData,
        };
      }
      if (letter.type === 'tugas') {
        return {
          ...prev,
          activeType: 'tugas',
          tugas: cloned as TugasData,
        };
      }
      if (letter.type === 'kuasa') {
        return {
          ...prev,
          activeType: 'kuasa',
          kuasa: cloned as KuasaData,
        };
      }
      return {
        ...prev,
        activeType: 'pemberitahuan',
        pemberitahuan: cloned as PemberitahuanData,
      };
    });
    setActiveTab('editor');
    showToast('Salinan surat siap diedit dengan nomor baru');
  };

  const handleResetActiveLetter = () => {
    const seq = archive.length + 1;
    setDraft((prev) => {
      if (prev.activeType === 'sk') {
        return { ...prev, sk: createInitialSKData(school, seq) };
      }
      if (prev.activeType === 'keterangan') {
        return { ...prev, keterangan: createInitialKeteranganData(school, seq) };
      }
      if (prev.activeType === 'tugas') {
        return { ...prev, tugas: createInitialTugasData(school, seq) };
      }
      if (prev.activeType === 'kuasa') {
        return { ...prev, kuasa: createInitialKuasaData(school, seq) };
      }
      return {
        ...prev,
        pemberitahuan: createInitialPemberitahuanData(school, seq),
      };
    });
    showToast('Form dikembalikan ke contoh awal');
  };

  const paperWidthPx = draft.paperSize === 'F4' ? 813 : 794;
  const paperHeightPx = draft.paperSize === 'F4' ? 1247 : 1122;
  const pageCount =
    draft.activeType === 'sk' &&
    draft.sk.sertakanLampiran &&
    draft.sk.barisLampiran.length > 0
      ? 2
      : effectivePreviewMode === 'all' && hasBatchStudents
        ? siswaList.length
        : 1;

  return (
    <div className="print-reset min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Dynamic print paper size & margin injection matching F4/A4 and GSM 70%/80%/95% */}
      <style>{`
        @media print {
          @page {
            size: ${draft.paperSize === 'F4' ? '215mm 330mm' : '210mm 297mm'};
            margin: ${
              currentDensity === '70%'
                ? '1.3cm 1.6cm 1.2cm 1.6cm'
                : currentDensity === '80%'
                  ? '1.5cm 1.8cm 1.4cm 1.8cm'
                  : '1.8cm 2cm 1.6cm 2cm'
            };
          }
        }
      `}</style>

      {/* Top Bar — 3-Zone Contract */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        <a
          href="#editor"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('editor');
          }}
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          SMPN 7 Sentani
        </a>

        <nav
          className="flex items-center gap-5 sm:gap-6 overflow-x-auto text-sm font-medium"
          aria-label="Navigasi utama"
        >
          {(
            [
              ['editor', 'Buat Surat'],
              ['archive', `Arsip (${archive.length})`],
              ['settings', 'Pengaturan Kop'],
              ['guide', 'Panduan'],
            ] as const
          ).map(([tabId, label]) => {
            const active = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-slate-900 text-slate-900 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>
              {hasBatchStudents
                ? `Cetak (${siswaList.length} Surat)`
                : 'Cetak / PDF'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="print-reset flex-1">
        {activeTab === 'editor' && (
          <div className="print-reset max-w-[1440px] mx-auto flex flex-col lg:flex-row min-h-[calc(100vh-3.5rem)]">
            {/* Left Column: Form Builder */}
            <section
              aria-label="Formulir penyusunan surat"
              className="no-print w-full lg:w-[46%] xl:w-[44%] bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-5 sm:p-6 lg:max-h-[calc(100vh-3.5rem)] lg:overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-slate-200">
                <div>
                  <h1 className="text-lg font-bold text-slate-900 tracking-tight text-balance">
                    Pembuat Surat Resmi Sekolah
                  </h1>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Pilih jenis surat dan isi data — seluruh naskah disusun otomatis untuk {school.namaSekolah}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetActiveLetter}
                  title="Kembalikan contoh isian awal"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <LetterForm
                activeType={draft.activeType}
                onChangeType={(type: LetterType) =>
                  setDraft((prev) => ({ ...prev, activeType: type }))
                }
                school={school}
                sk={draft.sk}
                onChangeSK={(next: SKData) =>
                  setDraft((prev) => ({ ...prev, sk: next }))
                }
                keterangan={draft.keterangan}
                onChangeKeterangan={(next: KeteranganData) =>
                  setDraft((prev) => ({ ...prev, keterangan: next }))
                }
                pemberitahuan={draft.pemberitahuan}
                onChangePemberitahuan={(next: PemberitahuanData) =>
                  setDraft((prev) => ({ ...prev, pemberitahuan: next }))
                }
                tugas={activeTugas}
                onChangeTugas={(next: TugasData) =>
                  setDraft((prev) => ({ ...prev, tugas: next }))
                }
                kuasa={activeKuasa}
                onChangeKuasa={(next: KuasaData) =>
                  setDraft((prev) => ({ ...prev, kuasa: next }))
                }
                nextSequenceSK={archive.filter((a) => a.type === 'sk').length + 1}
                nextSequenceKeterangan={archive.filter((a) => a.type === 'keterangan').length + 1}
                nextSequencePemberitahuan={archive.filter((a) => a.type === 'pemberitahuan').length + 1}
                nextSequenceTugas={archive.filter((a) => a.type === 'tugas').length + 1}
                nextSequenceKuasa={archive.filter((a) => a.type === 'kuasa').length + 1}
                onPrintAllStudents={handlePrintAllStudents}
              />
            </section>

            {/* Right Column: Live Paper Preview & Export Toolbar */}
            <section
              aria-label="Pratinjau dokumen surat"
              className="print-reset w-full lg:w-[54%] xl:w-[56%] flex flex-col bg-slate-100/80"
            >
              {/* Workspace Action Toolbar */}
              <div className="no-print sticky top-14 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  {/* Paper Size Segmented */}
                  <div className="flex items-center gap-1 bg-slate-100 rounded-md border border-slate-200 p-0.5">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase px-1.5 hidden sm:inline">
                      Kertas
                    </span>
                    {(['A4', 'F4'] as PaperSize[]).map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, paperSize: size }))
                        }
                        title={
                          size === 'F4'
                            ? 'Folio Indonesia (215 × 330 mm)'
                            : 'A4 Standar (210 × 297 mm)'
                        }
                        className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                          draft.paperSize === size
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>

                  {/* Density / GSM Controls */}
                  <div className="flex items-center gap-1 bg-slate-100 rounded-md border border-slate-200 p-0.5">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase px-1.5 hidden sm:inline">
                      GSM
                    </span>
                    {(['70%', '80%', '95%'] as GsmDensity[]).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => handleSelectDensity(d)}
                        title={`Kepadatan teks GSM / Skala cetak ${d}`}
                        className={`px-2 py-1 text-xs font-medium rounded transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                          currentDensity === d
                            ? 'bg-white text-slate-900 shadow-xs font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>

                  <span className="text-[11px] text-slate-500 tabular-nums hidden lg:inline bg-slate-100/80 px-2 py-1 rounded border border-slate-200">
                    {draft.paperSize === 'F4' ? '215×330 mm' : '210×297 mm'} · {pageCount} hal
                  </span>

                  {hasBatchStudents && (
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-md border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setPreviewMode('single')}
                          className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                            effectivePreviewMode === 'single'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          1 Siswa
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewMode('all')}
                          className={`px-2 py-1 text-xs font-medium rounded transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                            effectivePreviewMode === 'all'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Semua ({siswaList.length})
                        </button>
                      </div>

                      {effectivePreviewMode === 'single' && (
                        <div className="flex items-center gap-1 bg-slate-100 rounded-md border border-slate-200 px-1 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectStudentIndex(activeStudentIndex - 1)
                            }
                            disabled={activeStudentIndex <= 0}
                            aria-label="Siswa sebelumnya"
                            className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[11px] font-medium text-slate-700 tabular-nums px-1 whitespace-nowrap">
                            {activeStudentIndex + 1}/{siswaList.length}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectStudentIndex(activeStudentIndex + 1)
                            }
                            disabled={activeStudentIndex >= siswaList.length - 1}
                            aria-label="Siswa berikutnya"
                            className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {feedback && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 mr-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>{feedback}</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyPlainText}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Teks</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadWord}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Unduh Word</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveToArchive}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-900 rounded-md hover:bg-slate-900 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>Simpan Arsip</span>
                  </button>
                </div>
              </div>

              {/* Paper Viewport */}
              <div className="print-reset flex-1 overflow-auto p-4 sm:p-6 flex justify-center">
                <div
                  className="print-only-container origin-top transition-transform duration-150"
                  style={{
                    width: `${paperWidthPx * zoom}px`,
                    minHeight: `${(paperHeightPx * pageCount + (pageCount - 1) * 24) * zoom}px`,
                  }}
                >
                  <div
                    className="print-only-container origin-top-left"
                    style={{
                      transform: `scale(${zoom})`,
                      width: `${paperWidthPx}px`,
                    }}
                  >
                    <LetterPreview
                      type={draft.activeType}
                      paperSize={draft.paperSize}
                      scale={zoom}
                      gsmDensity={currentDensity}
                      school={school}
                      sk={draft.sk}
                      keterangan={draft.keterangan}
                      pemberitahuan={draft.pemberitahuan}
                      tugas={activeTugas}
                      kuasa={activeKuasa}
                      previewMode={effectivePreviewMode}
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'archive' && (
          <ArchiveView
            letters={archive}
            onLoadLetter={handleLoadFromArchive}
            onDuplicateLetter={handleDuplicateFromArchive}
            onDeleteLetter={(id) =>
              setArchive((prev) => prev.filter((item) => item.id !== id))
            }
            onGoToCreate={() => setActiveTab('editor')}
          />
        )}

        {activeTab === 'settings' && (
          <SchoolSettingsView
            school={school}
            onChangeSchool={setSchool}
            onDone={() => setActiveTab('editor')}
          />
        )}

        {activeTab === 'guide' && (
          <GuideView onGoToCreate={() => setActiveTab('editor')} />
        )}
      </main>
    </div>
  );
}
