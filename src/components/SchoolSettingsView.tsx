import React from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import { DEFAULT_SCHOOL_CONFIG } from '../data/presets';
import { SchoolConfig } from '../types/letter';
import { KopSuratLogo } from './KopSuratLogo';

interface SchoolSettingsViewProps {
  school: SchoolConfig;
  onChangeSchool: (next: SchoolConfig) => void;
  onDone: () => void;
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 transition-colors';

const labelClass = 'block text-xs font-medium text-slate-700 mb-1.5';

export const SchoolSettingsView: React.FC<SchoolSettingsViewProps> = ({
  school,
  onChangeSchool,
  onDone,
}) => {
  const handleFileUpload = (
    field: 'logoKiriDataUrl' | 'logoKananDataUrl',
    file?: File
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeSchool({ ...school, [field]: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Pengaturan Kop Surat & Penandatangan
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Sesuaikan identitas sekolah, alamat, data Kepala Sekolah, serta unggah logo resmi SMP Negeri 7 Sentani. Perubahan tersimpan otomatis.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeSchool(DEFAULT_SCHOOL_CONFIG)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Bawaan</span>
          </button>
          <button
            type="button"
            onClick={onDone}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Kembali ke Editor
          </button>
        </div>
      </div>

      {/* Identitas Kop */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          01. Identitas Kop Surat Instansi
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Pemerintah Daerah / Yayasan</label>
            <input
              type="text"
              value={school.pemerintah}
              onChange={(e) =>
                onChangeSchool({ ...school, pemerintah: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Dinas / Instansi Induk</label>
            <input
              type="text"
              value={school.dinas}
              onChange={(e) => onChangeSchool({ ...school, dinas: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Nama Sekolah</label>
            <input
              type="text"
              value={school.namaSekolah}
              onChange={(e) =>
                onChangeSchool({ ...school, namaSekolah: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>NPSN</label>
              <input
                type="text"
                value={school.npsn}
                onChange={(e) => onChangeSchool({ ...school, npsn: e.target.value })}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
            <div>
              <label className={labelClass}>Akreditasi</label>
              <input
                type="text"
                value={school.statusAkreditasi}
                onChange={(e) =>
                  onChangeSchool({ ...school, statusAkreditasi: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Alamat Lengkap Sekolah</label>
            <input
              type="text"
              value={school.alamat}
              onChange={(e) => onChangeSchool({ ...school, alamat: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Kontak / Email / Website</label>
            <input
              type="text"
              value={school.kontak}
              onChange={(e) => onChangeSchool({ ...school, kontak: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Kota Tempat Surat</label>
              <input
                type="text"
                value={school.kotaSurat}
                onChange={(e) =>
                  onChangeSchool({ ...school, kotaSurat: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Kode Nomor Sekolah</label>
              <input
                type="text"
                value={school.kodeSekolah}
                onChange={(e) =>
                  onChangeSchool({ ...school, kodeSekolah: e.target.value })
                }
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Kepala Sekolah */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          02. Data Kepala Sekolah (Penandatangan)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Nama Lengkap & Gelar</label>
            <input
              type="text"
              value={school.namaKepalaSekolah}
              onChange={(e) =>
                onChangeSchool({ ...school, namaKepalaSekolah: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Pangkat / Golongan</label>
            <input
              type="text"
              value={school.pangkatKepalaSekolah}
              onChange={(e) =>
                onChangeSchool({
                  ...school,
                  pangkatKepalaSekolah: e.target.value,
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>NIP Kepala Sekolah</label>
            <input
              type="text"
              value={school.nipKepalaSekolah}
              onChange={(e) =>
                onChangeSchool({ ...school, nipKepalaSekolah: e.target.value })
              }
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
        </div>
      </section>

      {/* Logo Upload */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            03. Logo Kop Surat (Opsional Unggah Gambar Asli)
          </h2>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={school.tampilkanLogoKanan}
              onChange={(e) =>
                onChangeSchool({
                  ...school,
                  tampilkanLogoKanan: e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-slate-900"
            />
            <span>Tampilkan Logo Kanan</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-lg p-4 flex items-center gap-4">
            <div className="w-16 h-20 flex items-center justify-center bg-slate-50 border border-slate-200 rounded shrink-0">
              <KopSuratLogo
                customDataUrl={school.logoKiriDataUrl}
                variant="daerah"
                alt="Logo Kiri"
              />
            </div>
            <div className="space-y-2 min-w-0">
              <div className="text-sm font-medium text-slate-900">
                Logo Kiri (Kabupaten Jayapura)
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah PNG/JPG</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileUpload('logoKiriDataUrl', e.target.files?.[0])
                    }
                  />
                </label>
                {school.logoKiriDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeSchool({ ...school, logoKiriDataUrl: '' })
                    }
                    className="text-xs text-red-600 hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg p-4 flex items-center gap-4">
            <div className="w-16 h-20 flex items-center justify-center bg-slate-50 border border-slate-200 rounded shrink-0">
              <KopSuratLogo
                customDataUrl={school.logoKananDataUrl}
                variant="tutwuri"
                alt="Logo Kanan"
              />
            </div>
            <div className="space-y-2 min-w-0">
              <div className="text-sm font-medium text-slate-900">
                Logo Kanan (Sekolah / Tut Wuri)
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah PNG/JPG</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileUpload('logoKananDataUrl', e.target.files?.[0])
                    }
                  />
                </label>
                {school.logoKananDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeSchool({ ...school, logoKananDataUrl: '' })
                    }
                    className="text-xs text-red-600 hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
