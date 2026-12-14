import React from 'react';

interface GuideViewProps {
  onGoToCreate: () => void;
}

export const GuideView: React.FC<GuideViewProps> = ({ onGoToCreate }) => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Panduan Format & Penomoran Surat Sekolah
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Ringkasan struktur tata naskah dinas untuk SMP Negeri 7 Sentani agar surat siap cetak dan seragam.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToCreate}
          className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Kembali ke Editor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="text-xs font-semibold text-slate-500">01. Naskah Penetapan</div>
          <h2 className="text-base font-bold text-slate-900">
            Surat Keputusan (SK)
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Dipakai untuk menetapkan kebijakan mengikat seperti pembagian tugas mengajar guru, Tim BOS, panitia ujian/IHT/field trip, pengangkatan honorer, atau kelulusan siswa. Dilengkapi konsiderans Menimbang, Mengingat, Diktum, dan Lampiran tabel.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="text-xs font-semibold text-slate-500">02. Naskah Pernyataan</div>
          <h2 className="text-base font-bold text-slate-900">
            Surat Keterangan
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Dipakai untuk menerangkan status resmi peserta didik atau guru/pegawai, seperti keterangan siswa aktif (KIP/beasiswa), berkelakuan baik, mutasi pindah sekolah, atau keterangan aktif mengajar.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="text-xs font-semibold text-slate-500">03. Naskah Korespondensi</div>
          <h2 className="text-base font-bold text-slate-900">
            Surat Pemberitahuan
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Dipakai untuk menyampaikan informasi resmi kepada orang tua/wali, komite, atau instansi luar, seperti undangan rapat, jadwal ujian/pembagian rapor massal (mail merge), kegiatan sekolah, hingga pemanggilan orang tua.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <div className="text-xs font-semibold text-slate-500">04. Naskah Penugasan</div>
          <h2 className="text-base font-bold text-slate-900">
            Surat Perintah Tugas (SPT)
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Dipakai untuk menugaskan satu atau beberapa guru/pegawai melaksanakan dinas luar, diklat/bimtek, pendampingan lomba siswa, atau pengawasan ujian dengan mencantumkan Dasar, Alasan/Pertimbangan penugasan, tujuan, pembiayaan, serta kewajiban pelaporan.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 md:col-span-2">
          <div className="text-xs font-semibold text-slate-500">05. Naskah Pelimpahan Wewenang</div>
          <h2 className="text-base font-bold text-slate-900">
            Surat Kuasa
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Dipakai untuk melimpahkan wewenang sementara dari Pemberi Kuasa (Pihak Pertama) kepada Penerima Kuasa (Pihak Kedua), baik untuk urusan bank/BOS, pengambilan dokumen resmi, perwakilan pimpinan, maupun kuasa orang tua siswa, lengkap dengan penjelasan alasan pemberian kuasa, lingkup wewenang, masa berlaku, hak substitusi, dan kolom materai Rp10.000.
          </p>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Standar Kode Klasifikasi & Pencetakan
        </h2>
        <div className="divide-y divide-slate-200 text-sm">
          <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-2">
            <span className="font-medium text-slate-900">Kode Klasifikasi Pendidikan SMP</span>
            <span className="font-mono-tabular text-slate-700">421.3 / [Nomor Urut] / [Jenis] / SMPN7-STN / [Bulan Romawi] / [Tahun]</span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-2">
            <span className="font-medium text-slate-900">Ukuran Kertas & Kepadatan GSM</span>
            <span className="text-slate-700">A4 (210 × 297 mm) atau F4 / Folio (215 × 330 mm) dengan opsi GSM 70% (kompak), 80% (standar), dan 95% (lapang)</span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-2">
            <span className="font-medium text-slate-900">Pencegahan Potong Halaman</span>
            <span className="text-slate-700">Tabel lampiran mengulang judul kolom di halaman lanjutan (header-group), baris tabel dan blok tanda tangan terlindung agar tidak terbelah</span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-2">
            <span className="font-medium text-slate-900">Ekspor & Penyuntingan Lanjut</span>
            <span className="text-slate-700">Gunakan "Cetak / Simpan PDF" untuk cetak langsung atau "Unduh Word (.doc)" jika ingin mengedit di Microsoft Word</span>
          </div>
        </div>
      </section>
    </div>
  );
};
