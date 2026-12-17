export type LetterType = 'sk' | 'keterangan' | 'pemberitahuan' | 'tugas' | 'kuasa';

export type PaperSize = 'A4' | 'F4';

export type GsmDensity = '70%' | '80%' | '95%';

export interface SchoolConfig {
  pemerintah: string;
  dinas: string;
  namaSekolah: string;
  npsn: string;
  statusAkreditasi: string;
  alamat: string;
  kontak: string;
  kotaSurat: string;
  kodeSekolah: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  pangkatKepalaSekolah: string;
  logoKiriDataUrl: string;
  logoKananDataUrl: string;
  tampilkanLogoKanan: boolean;
}

export type SKPresetId =
  | 'sk-mengajar'
  | 'sk-tim-bos'
  | 'sk-panitia-uts'
  | 'sk-panitia-uas'
  | 'sk-panitia-iht'
  | 'sk-panitia-fieldtrip'
  | 'sk-panitia'
  | 'sk-honorer'
  | 'sk-kelulusan'
  | 'sk-kustom';

export interface SKDiktum {
  label: string;
  isi: string;
}

export interface SKAttachmentRow {
  id: string;
  col1: string;
  col2: string;
  col3: string;
  col4?: string;
}

export interface SKData {
  presetId: SKPresetId;
  nomorSurat: string;
  tanggalSurat: string;
  tentang: string;
  tahunAjaran: string;
  semester: 'Ganjil' | 'Genap';
  namaKegiatan: string;
  namaPenerima: string;
  nipAtauNuptk: string;
  jabatanBaru: string;
  tanggalMulai: string;
  tanggalBerakhir: string;
  penjelasanTambahan: string;
  menimbang: string[];
  mengingat: string[];
  memperhatikan: string;
  diktum: SKDiktum[];
  tembusan: string[];
  sertakanLampiran: boolean;
  judulLampiran: string;
  kolomLampiran: string[];
  barisLampiran: SKAttachmentRow[];
  isManualText: boolean;
}

export type KeteranganPresetId =
  | 'ket-aktif-siswa'
  | 'ket-kelakuan-baik'
  | 'ket-pindah'
  | 'ket-aktif-guru'
  | 'ket-aktif-tugas'
  | 'ket-usul-pppk-baru'
  | 'ket-usul-pppk-perpanjangan'
  | 'ket-kustom';

export interface KeteranganData {
  presetId: KeteranganPresetId;
  nomorSurat: string;
  tanggalSurat: string;
  kategoriSubjek: 'siswa' | 'guru';
  namaSubjek: string;
  nomorInduk: string;
  tempatTanggalLahir: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  kelasAtauJabatan: string;
  namaOrangTua: string;
  alamatSubjek: string;
  keperluan: string;
  tahunAjaran: string;
  sekolahTujuan: string;
  alasanPindah: string;
  detailTambahan: string;
  kalimatPembuka: string;
  isiKeterangan: string;
  kalimatPenutup: string;
  isManualText: boolean;
}

export type PemberitahuanPresetId =
  | 'pem-rapat-ortu'
  | 'pem-ujian'
  | 'pem-kegiatan'
  | 'pem-panggilan'
  | 'pem-kustom';

export interface PemberitahuanStudent {
  id: string;
  nama: string;
  kelas: string;
}

export interface PemberitahuanData {
  presetId: PemberitahuanPresetId;
  nomorSurat: string;
  tanggalSurat: string;
  lampiran: string;
  hal: string;
  kepadaYth: string;
  diTempat: string;
  salamPembuka: string;
  hariTanggal: string;
  waktu: string;
  tempat: string;
  agendaAtauIsi: string;
  himbauanTambahan: string;
  paragrafPembuka: string;
  paragrafIsi: string;
  paragrafPenutup: string;
  sertakanTabelDetail: boolean;
  tembusan: string[];
  siswaPenerima: PemberitahuanStudent[];
  selectedSiswaIndex: number;
  isManualText: boolean;
}

export type TugasPresetId =
  | 'spt-dinas-luar'
  | 'spt-diklat'
  | 'spt-pendampingan'
  | 'spt-pengawas'
  | 'spt-kustom';

export interface TugasAssignee {
  id: string;
  nama: string;
  nip: string;
  pangkatGolongan: string;
  jabatan: string;
}

export interface TugasData {
  presetId: TugasPresetId;
  nomorSurat: string;
  tanggalSurat: string;
  dasarSuratInput: string;
  alasanPenugasan: string;
  tujuanTugas: string;
  tempatTujuan: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  waktuPelaksanaan: string;
  sumberBiaya: string;
  kewajibanLaporan: string;
  catatanTambahan: string;
  penerimaTugas: TugasAssignee[];
  dasarList: string[];
  untukList: string[];
  kalimatPenutup: string;
  tembusan: string[];
  isManualText: boolean;
}

export type KuasaPresetId =
  | 'kuasa-bank-bos'
  | 'kuasa-ijazah-berkas'
  | 'kuasa-wakil-dinas'
  | 'kuasa-ortu-siswa'
  | 'kuasa-kustom';

export interface KuasaData {
  presetId: KuasaPresetId;
  gunakanKop: boolean;
  nomorSurat: string;
  tanggalSurat: string;
  tempatSurat: string;
  pemberiNama: string;
  pemberiLabelIdentitas: 'NIP' | 'NIK' | 'NIP / NUPTK';
  pemberiNipAtauNik: string;
  pemberiPangkatGolongan: string;
  pemberiJabatan: string;
  pemberiAlamat: string;
  penerimaNama: string;
  penerimaLabelIdentitas: 'NIP' | 'NIK' | 'NIP / NUPTK';
  penerimaNipAtauNik: string;
  penerimaPangkatGolongan: string;
  penerimaJabatan: string;
  penerimaAlamat: string;
  alasanPemberianKuasa: string;
  keperluanKuasa: string;
  instansiTujuan: string;
  rincianWewenang: string;
  masaBerlaku: string;
  hakSubstitusi: boolean;
  sertakanMaterai: boolean;
  kalimatPembuka: string;
  kalimatAlasan: string;
  daftarKuasa: string[];
  kalimatPenutup: string;
  isManualText: boolean;
}

export interface LetterDraftState {
  activeType: LetterType;
  paperSize: PaperSize;
  gsmDensity?: GsmDensity;
  sk: SKData;
  keterangan: KeteranganData;
  pemberitahuan: PemberitahuanData;
  tugas?: TugasData;
  kuasa?: KuasaData;
}

export interface SavedLetter {
  id: string;
  type: LetterType;
  title: string;
  nomorSurat: string;
  tanggalSurat: string;
  subjectSummary: string;
  savedAt: string;
  payload: SKData | KeteranganData | PemberitahuanData | TugasData | KuasaData;
}
