import React, { useMemo, useState } from 'react';
import { Copy, FileText, FolderOpen, Search, Trash2 } from 'lucide-react';
import { LetterType, SavedLetter } from '../types/letter';
import { formatIndonesianDate } from '../utils/exportDoc';

interface ArchiveViewProps {
  letters: SavedLetter[];
  onLoadLetter: (letter: SavedLetter) => void;
  onDuplicateLetter: (letter: SavedLetter) => void;
  onDeleteLetter: (id: string) => void;
  onGoToCreate: () => void;
}

const TYPE_LABEL: Record<LetterType, string> = {
  sk: 'Surat Keputusan',
  keterangan: 'Surat Keterangan',
  pemberitahuan: 'Surat Pemberitahuan',
  tugas: 'Surat Perintah Tugas',
  kuasa: 'Surat Kuasa',
};

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  letters,
  onLoadLetter,
  onDuplicateLetter,
  onDeleteLetter,
  onGoToCreate,
}) => {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | LetterType>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return letters.filter((item) => {
      const matchType = filterType === 'all' || item.type === filterType;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.nomorSurat.toLowerCase().includes(q) ||
        item.subjectSummary.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [letters, query, filterType]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Arsip Surat Tersimpan
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Daftar naskah surat SMP Negeri 7 Sentani yang tersimpan di perangkat ini untuk dibuka kembali atau diduplikasi.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToCreate}
          className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Buat Surat Baru
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
          {(
            [
              ['all', 'Semua'],
              ['sk', 'Surat Keputusan'],
              ['keterangan', 'Surat Keterangan'],
              ['pemberitahuan', 'Pemberitahuan'],
              ['tugas', 'Perintah Tugas'],
              ['kuasa', 'Surat Kuasa'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setFilterType(val)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterType === val
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor surat, perihal, atau nama..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-slate-200 bg-white rounded-xl py-16 px-6 text-center">
          <FileText className="w-9 h-9 text-slate-400 mx-auto mb-3" />
          <h2 className="text-base font-semibold text-slate-900">
            {letters.length === 0
              ? 'Belum ada surat di arsip'
              : 'Tidak ada surat yang cocok dengan pencarian'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            {letters.length === 0
              ? 'Gunakan tombol "Simpan Arsip" di editor surat untuk menyimpan salinan SK, Surat Keterangan, Surat Pemberitahuan, Surat Perintah Tugas, atau Surat Kuasa.'
              : 'Coba ubah kata kunci pencarian atau pilih filter jenis surat lainnya.'}
          </p>
          {letters.length === 0 && (
            <button
              type="button"
              onClick={onGoToCreate}
              className="mt-5 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
            >
              Mulai Buat Surat
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Nomor & Tanggal</th>
                  <th className="py-3 px-4">Jenis Surat</th>
                  <th className="py-3 px-4">Perihal / Judul & Subjek</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <div className="font-mono-tabular text-xs font-medium text-slate-900">
                        {item.nomorSurat}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {formatIndonesianDate(item.tanggalSurat)}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <span className="text-xs font-medium text-slate-700">
                        {TYPE_LABEL[item.type]}
                      </span>
                    </td>
                    <td className="py-3 px-4 align-top max-w-md">
                      <div className="font-medium text-slate-900 line-clamp-1">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {item.subjectSummary}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadLetter(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>Buka</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateLetter(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Duplikat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteLetter(item.id)}
                          aria-label="Hapus arsip surat"
                          className="inline-flex items-center justify-center p-1.5 text-slate-500 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
