import {
  GsmDensity,
  KeteranganData,
  KuasaData,
  LetterType,
  PaperSize,
  PemberitahuanData,
  PemberitahuanStudent,
  SKData,
  SchoolConfig,
  TugasData,
} from '../types/letter';
import { formatKepadaUjian } from './studentImport';

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (Number.isNaN(monthIdx) || Number.isNaN(day) || monthIdx < 0 || monthIdx > 11) {
    return isoDate;
  }
  return `${day} ${BULAN_ID[monthIdx]} ${year}`;
}

export function getRomanMonth(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return 'XI';
  const monthIdx = parseInt(parts[1], 10) - 1;
  return ROMAN_MONTHS[monthIdx] || 'XI';
}

export function getYearFromDate(isoDate: string): string {
  const parts = isoDate.split('-');
  return parts[0] || String(new Date().getFullYear());
}

export function buildDefaultNomorSurat(
  type: LetterType,
  sequence: number,
  school: SchoolConfig,
  isoDate: string
): string {
  const seq = String(sequence).padStart(3, '0');
  const monthRoman = getRomanMonth(isoDate);
  const year = getYearFromDate(isoDate);
  const kode = school.kodeSekolah || 'SMPN7-STN';
  if (type === 'sk') {
    return `421.3/${seq}/SK/${kode}/${monthRoman}/${year}`;
  }
  if (type === 'keterangan') {
    return `421.3/${seq}/KET/${kode}/${monthRoman}/${year}`;
  }
  if (type === 'tugas') {
    return `421.3/${seq}/SPT/${kode}/${monthRoman}/${year}`;
  }
  if (type === 'kuasa') {
    return `421.3/${seq}/SKU/${kode}/${monthRoman}/${year}`;
  }
  return `421.3/${seq}/PEM/${kode}/${monthRoman}/${year}`;
}

export function parseLampiranItems(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim().replace(/^\d+[.)]\s+/, ''))
    .filter(Boolean);
}

const SCHOOL_ACRONYMS = new Set([
  'SMP',
  'SMPN',
  'SD',
  'SDN',
  'SMA',
  'SMAN',
  'SMK',
  'SMKN',
  'MTS',
  'MTSN',
  'MA',
  'MAN',
  'MI',
  'MIN',
  'SLB',
  'PAUD',
  'TK',
  'UPT',
  'UPTD',
]);

export function formatSchoolTitleCase(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((word) => {
      const upper = word.toUpperCase();
      if (upper === 'MTS') return 'MTs';
      if (upper === 'MTSN') return 'MTsN';
      if (SCHOOL_ACRONYMS.has(upper)) return upper;
      if (/^[IVXLCDM]+$/i.test(word) && word.length <= 4 && upper === word) {
        return upper;
      }
      if (/^\d+$/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export function resolvePemberitahuanSchoolName(
  defaultSchoolName: string,
  tempat?: string
): string {
  const fallback = formatSchoolTitleCase(defaultSchoolName) || defaultSchoolName;
  if (!tempat || !tempat.trim()) return fallback;

  const match = tempat.match(
    /\b((?:SMPN?|SDN?|SMAN?|SMKN?|MTsN?|MAN|MIN|SLB|PAUD|TK)\b[^,;\n(]*)/i
  );
  if (!match) return fallback;

  const extracted = match[1].trim().replace(/\s+/g, ' ');
  if (!extracted) return fallback;

  if (
    extracted === extracted.toUpperCase() ||
    extracted === extracted.toLowerCase()
  ) {
    return formatSchoolTitleCase(extracted);
  }
  return extracted;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function nl2br(text: string): string {
  return escapeHtml(text).replace(/\n/g, '<br/>');
}

function renderKopWordHtml(
  school: SchoolConfig,
  gsmDensity: GsmDensity = '95%'
): string {
  const isCompact = gsmDensity === '70%';
  const isMedium = gsmDensity === '80%';
  const logoWidth = isCompact ? 54 : isMedium ? 60 : 64;
  const logoHeight = isCompact ? 60 : isMedium ? 68 : 72;
  const pemerintahSize = isCompact ? '10.5pt' : isMedium ? '11.2pt' : '12pt';
  const dinasSize = isCompact ? '11pt' : isMedium ? '12pt' : '13pt';
  const sekolahSize = isCompact ? '13.5pt' : isMedium ? '14.5pt' : '16pt';
  const alamatSize = isCompact ? '8.5pt' : isMedium ? '9pt' : '9.5pt';
  const npsnSize = isCompact ? '8pt' : isMedium ? '8.5pt' : '9pt';

  return `
    <table style="width:100%; border-collapse:collapse; border-bottom:3px solid #000000; margin-bottom:2px; page-break-inside:avoid;">
      <tr>
        <td style="width:14%; text-align:center; vertical-align:middle; padding-bottom:6px;">
          ${
            school.logoKiriDataUrl
              ? `<img src="${school.logoKiriDataUrl}" width="${logoWidth}" height="${logoHeight}" style="object-fit:contain;" />`
              : `<div style="font-size:9pt; font-weight:bold; border:1px solid #444; padding:8px 4px;">LOGO</div>`
          }
        </td>
        <td style="text-align:center; vertical-align:middle; padding-bottom:6px;">
          <div style="font-size:${pemerintahSize}; font-weight:bold; letter-spacing:0.3px;">${escapeHtml(school.pemerintah)}</div>
          <div style="font-size:${dinasSize}; font-weight:bold; letter-spacing:0.3px;">${escapeHtml(school.dinas)}</div>
          <div style="font-size:${sekolahSize}; font-weight:bold; letter-spacing:0.5px;">${escapeHtml(school.namaSekolah)}</div>
          <div style="font-size:${alamatSize};">${escapeHtml(school.alamat)}</div>
          <div style="font-size:${npsnSize};">NPSN: ${escapeHtml(school.npsn)}${school.statusAkreditasi ? ` | ${escapeHtml(school.statusAkreditasi)}` : ''} | ${escapeHtml(school.kontak)}</div>
        </td>
        ${
          school.tampilkanLogoKanan && school.logoKananDataUrl
            ? `<td style="width:14%; text-align:center; vertical-align:middle; padding-bottom:6px;">
                <img src="${school.logoKananDataUrl}" width="${logoWidth}" height="${logoHeight}" style="object-fit:contain;" />
              </td>`
            : `<td style="width:10%;"></td>`
        }
      </tr>
    </table>
    <div style="border-top:1px solid #000000; margin-bottom:14px;"></div>
  `;
}

export function exportLetterToWordDoc(
  type: LetterType,
  school: SchoolConfig,
  data: SKData | KeteranganData | PemberitahuanData | TugasData | KuasaData,
  paperSize: PaperSize = 'A4',
  gsmDensity: GsmDensity = '95%'
): void {
  let bodyHtml = '';
  let fileName = 'Surat_SMPN7_Sentani.doc';

  const isF4 = paperSize === 'F4';
  const wordPageSize = isF4 ? '21.5cm 33.0cm' : '21.0cm 29.7cm';

  let bodyFontSize = '11.2pt';
  let bodyLineHeight = '1.45';
  let tableFontSize = '10pt';
  let titleFontSize = '13pt';
  let tableCellPad = '5px 6px';
  let sigSpacer = '64px';
  let wordPageMargin = '1.8cm 2cm 1.6cm 2cm';

  if (gsmDensity === '70%') {
    bodyFontSize = '9.5pt';
    bodyLineHeight = '1.32';
    tableFontSize = '8.5pt';
    titleFontSize = '11pt';
    tableCellPad = '3px 4px';
    sigSpacer = '42px';
    wordPageMargin = '1.3cm 1.6cm 1.2cm 1.6cm';
  } else if (gsmDensity === '80%') {
    bodyFontSize = '10.5pt';
    bodyLineHeight = '1.38';
    tableFontSize = '9.2pt';
    titleFontSize = '12pt';
    tableCellPad = '4px 5px';
    sigSpacer = '52px';
    wordPageMargin = '1.5cm 1.8cm 1.4cm 1.8cm';
  }

  if (type === 'sk') {
    const sk = data as SKData;
    fileName = `SK_${sk.nomorSurat.replace(/[/\\:*?"<>|]/g, '_')}_${paperSize}_GSM${gsmDensity.replace('%', '')}.doc`;
    const menimbangRows = sk.menimbang
      .map(
        (item, idx) => `
      <tr style="page-break-inside:avoid;">
        <td style="width:18%; vertical-align:top; padding:2px 0;">${idx === 0 ? 'Menimbang' : ''}</td>
        <td style="width:3%; vertical-align:top; padding:2px 0;">${idx === 0 ? ':' : ''}</td>
        <td style="width:4%; vertical-align:top; padding:2px 0;">${String.fromCharCode(97 + idx)}.</td>
        <td style="vertical-align:top; text-align:justify; padding:2px 0;">${escapeHtml(item)}</td>
      </tr>`
      )
      .join('');

    const mengingatRows = sk.mengingat
      .map(
        (item, idx) => `
      <tr style="page-break-inside:avoid;">
        <td style="width:18%; vertical-align:top; padding:2px 0;">${idx === 0 ? 'Mengingat' : ''}</td>
        <td style="width:3%; vertical-align:top; padding:2px 0;">${idx === 0 ? ':' : ''}</td>
        <td style="width:4%; vertical-align:top; padding:2px 0;">${idx + 1}.</td>
        <td style="vertical-align:top; text-align:justify; padding:2px 0;">${escapeHtml(item)}</td>
      </tr>`
      )
      .join('');

    const memperhatikanRow = sk.memperhatikan.trim()
      ? `
      <tr style="page-break-inside:avoid;">
        <td style="width:18%; vertical-align:top; padding:4px 0 2px;">Memperhatikan</td>
        <td style="width:3%; vertical-align:top; padding:4px 0 2px;">:</td>
        <td colspan="2" style="vertical-align:top; text-align:justify; padding:4px 0 2px;">${escapeHtml(sk.memperhatikan)}</td>
      </tr>`
      : '';

    const diktumRows = sk.diktum
      .map(
        (d) => `
      <tr style="page-break-inside:avoid;">
        <td style="width:18%; vertical-align:top; padding:4px 0; font-weight:bold;">${escapeHtml(d.label)}</td>
        <td style="width:3%; vertical-align:top; padding:4px 0;">:</td>
        <td style="vertical-align:top; text-align:justify; padding:4px 0;">${nl2br(d.isi)}</td>
      </tr>`
      )
      .join('');

    const tembusanHtml =
      sk.tembusan.filter((t) => t.trim()).length > 0
        ? `
      <div style="margin-top:20px; font-size:${tableFontSize}; page-break-inside:avoid;">
        <div style="font-weight:bold; text-decoration:underline;">Tembusan disampaikan kepada Yth.:</div>
        <ol style="margin:4px 0 0 18px; padding:0;">
          ${sk.tembusan
            .filter((t) => t.trim())
            .map((t) => `<li>${escapeHtml(t)}</li>`)
            .join('')}
        </ol>
      </div>`
        : '';

    const lampiranHtml =
      sk.sertakanLampiran && sk.barisLampiran.length > 0
        ? `
      <br clear="all" style="page-break-before:always" />
      <div style="font-size:${bodyFontSize};">
        <table style="width:100%; margin-bottom:12px; page-break-inside:avoid;">
          <tr>
            <td style="width:38%;"></td>
            <td>
              <table style="width:100%; border-collapse:collapse; font-size:${tableFontSize};">
                <tr>
                  <td style="width:88px; vertical-align:top; font-weight:bold;">LAMPIRAN</td>
                  <td style="width:12px; vertical-align:top; font-weight:bold;">:</td>
                  <td style="vertical-align:top; font-weight:bold; text-transform:uppercase;">KEPUTUSAN KEPALA ${escapeHtml(school.namaSekolah)}</td>
                </tr>
                <tr>
                  <td style="vertical-align:top;">NOMOR</td>
                  <td style="vertical-align:top;">:</td>
                  <td style="vertical-align:top;">${escapeHtml(sk.nomorSurat)}</td>
                </tr>
                <tr>
                  <td style="vertical-align:top;">TANGGAL</td>
                  <td style="vertical-align:top;">:</td>
                  <td style="vertical-align:top;">${escapeHtml(formatIndonesianDate(sk.tanggalSurat))}</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        <div style="text-align:center; font-weight:bold; margin:14px 0; text-transform:uppercase; page-break-inside:avoid;">
          ${nl2br(sk.judulLampiran)}
        </div>
        <table style="width:100%; border-collapse:collapse; font-size:${tableFontSize}; page-break-inside:auto;" border="1">
          <thead style="display:table-header-group;">
            <tr style="background:#f2f2f2; page-break-inside:avoid;">
              <th style="padding:6px; width:1%; white-space:nowrap; text-align:center;">No</th>
              <th style="padding:6px; width:1%; white-space:nowrap; text-align:left;">${escapeHtml(sk.kolomLampiran[0] || 'Nama / NIP')}</th>
              <th style="padding:6px; width:${sk.kolomLampiran.length >= 4 ? '18%' : 'auto'}; text-align:left;">${escapeHtml(sk.kolomLampiran[1] || '')}</th>
              <th style="padding:6px; width:${sk.kolomLampiran.length >= 4 ? '22%' : '27%'}; text-align:left;">${escapeHtml(sk.kolomLampiran[2] || '')}</th>
              ${sk.kolomLampiran.length >= 4 ? `<th style="padding:6px; text-align:left;">${escapeHtml(sk.kolomLampiran[3] || 'Keterangan')}</th>` : ''}
            </tr>
          </thead>
          <tbody>
            ${sk.barisLampiran
              .map((r, idx) => {
                const items = parseLampiranItems(r.col3);
                const col3Html =
                  items.length > 1
                    ? `<ol style="margin:0; padding-left:18px;">${items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}</ol>`
                    : escapeHtml(items[0] || '');
                return `
              <tr style="page-break-inside:avoid;">
                <td style="padding:${tableCellPad}; width:1%; white-space:nowrap; text-align:center; vertical-align:top;">${idx + 1}</td>
                <td style="padding:${tableCellPad}; width:1%; vertical-align:top; white-space:nowrap;">${nl2br(r.col1)}</td>
                <td style="padding:${tableCellPad}; width:${sk.kolomLampiran.length >= 4 ? '18%' : 'auto'}; vertical-align:top;">${nl2br(r.col2)}</td>
                <td style="padding:${tableCellPad}; width:${sk.kolomLampiran.length >= 4 ? '22%' : '27%'}; vertical-align:top;">${col3Html}</td>
                ${sk.kolomLampiran.length >= 4 ? `<td style="padding:${tableCellPad}; vertical-align:top;">${nl2br(r.col4 || '')}</td>` : ''}
              </tr>`;
              })
              .join('')}
          </tbody>
        </table>
        <table style="width:100%; margin-top:28px; page-break-inside:avoid;">
          <tr>
            <td style="width:55%;"></td>
            <td>
              <div>Ditetapkan di : ${escapeHtml(school.kotaSurat)}</div>
              <div>Pada tanggal : ${escapeHtml(formatIndonesianDate(sk.tanggalSurat))}</div>
              <div style="margin-top:6px;">Kepala ${escapeHtml(school.namaSekolah)},</div>
              <div style="height:${sigSpacer};"></div>
              <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(school.namaKepalaSekolah)}</div>
              <div>NIP. ${escapeHtml(school.nipKepalaSekolah)}</div>
            </td>
          </tr>
        </table>
      </div>`
        : '';

    bodyHtml = `
      ${renderKopWordHtml(school, gsmDensity)}
      <div style="text-align:center; margin-bottom:14px; page-break-inside:avoid;">
        <div style="font-weight:bold; font-size:${bodyFontSize};">KEPUTUSAN KEPALA ${escapeHtml(school.namaSekolah)}</div>
        <div style="font-weight:bold; font-size:${bodyFontSize};">NOMOR: ${escapeHtml(sk.nomorSurat)}</div>
        <div style="margin-top:8px; font-weight:bold;">TENTANG</div>
        <div style="font-weight:bold; text-transform:uppercase; margin-top:2px;">${escapeHtml(sk.tentang)}</div>
        <div style="margin-top:10px; font-weight:bold;">KEPALA ${escapeHtml(school.namaSekolah)}</div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; page-break-inside:auto;">
        ${menimbangRows}
        ${mengingatRows}
        ${memperhatikanRow}
      </table>
      <div style="text-align:center; font-weight:bold; margin:14px 0 8px; page-break-inside:avoid;">MEMUTUSKAN:</div>
      <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; page-break-inside:auto;">
        <tr style="page-break-inside:avoid;">
          <td style="width:18%; vertical-align:top; padding:4px 0; font-weight:bold;">Menetapkan</td>
          <td style="width:3%; vertical-align:top; padding:4px 0;">:</td>
          <td style="vertical-align:top; text-align:justify; padding:4px 0; font-weight:bold;">KEPUTUSAN KEPALA ${escapeHtml(school.namaSekolah)} TENTANG ${escapeHtml(sk.tentang.toUpperCase())}.</td>
        </tr>
        ${diktumRows}
      </table>
      <table style="width:100%; margin-top:26px; font-size:${bodyFontSize}; page-break-inside:avoid;">
        <tr>
          <td style="width:55%;"></td>
          <td>
            <div>Ditetapkan di : ${escapeHtml(school.kotaSurat)}</div>
            <div style="border-bottom:1px solid #000; padding-bottom:2px; display:inline-block;">Pada tanggal : ${escapeHtml(formatIndonesianDate(sk.tanggalSurat))}</div>
            <div style="margin-top:8px;">Kepala Sekolah,</div>
            <div style="height:${sigSpacer};"></div>
            <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(school.namaKepalaSekolah)}</div>
            <div>${escapeHtml(school.pangkatKepalaSekolah)}</div>
            <div>NIP. ${escapeHtml(school.nipKepalaSekolah)}</div>
          </td>
        </tr>
      </table>
      ${tembusanHtml}
      ${lampiranHtml}
    `;
  } else if (type === 'keterangan') {
    const ket = data as KeteranganData;
    fileName = `Surat_Keterangan_${ket.namaSubjek.replace(/\s+/g, '_') || 'SMPN7'}_${paperSize}_GSM${gsmDensity.replace('%', '')}.doc`;
    const isSiswa = ket.kategoriSubjek === 'siswa';
    const titleText =
      ket.presetId === 'ket-aktif-tugas'
        ? 'SURAT KETERANGAN AKTIF MELAKSANAKAN TUGAS'
        : ket.presetId === 'ket-aktif-siswa'
          ? 'SURAT KETERANGAN SISWA AKTIF'
          : ket.presetId === 'ket-kelakuan-baik'
            ? 'SURAT KETERANGAN BERKELAKUAN BAIK'
            : ket.presetId === 'ket-pindah'
              ? 'SURAT KETERANGAN PINDAH SEKOLAH'
              : ket.presetId === 'ket-aktif-guru'
                ? 'SURAT KETERANGAN AKTIF MENGAJAR'
                : ket.presetId === 'ket-usul-pppk-baru'
                  ? 'SURAT USUL PENGANGKATAN BARU CALON PPPK'
                  : ket.presetId === 'ket-usul-pppk-perpanjangan'
                    ? 'SURAT USUL PERPANJANGAN MASA KERJA PPPK'
                    : 'SURAT KETERANGAN';
    bodyHtml = `
      ${renderKopWordHtml(school, gsmDensity)}
      <div style="text-align:center; margin-bottom:18px; page-break-inside:avoid;">
        <div style="font-weight:bold; font-size:${titleFontSize}; text-decoration:underline; text-transform:uppercase;">${titleText}</div>
        <div style="font-size:${bodyFontSize}; margin-top:2px;">Nomor: ${escapeHtml(ket.nomorSurat)}</div>
      </div>
      <p style="text-align:justify; text-indent:32px; margin-bottom:10px;">${nl2br(ket.kalimatPembuka)}</p>
      <div style="padding-left:28px; margin-bottom:12px;">
        <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; page-break-inside:avoid;">
          <tr><td style="width:32%; padding:2px 0;">Nama</td><td style="width:3%;">:</td><td style="font-weight:bold;">${escapeHtml(school.namaKepalaSekolah)}</td></tr>
          <tr><td style="padding:2px 0;">NIP</td><td>:</td><td>${escapeHtml(school.nipKepalaSekolah)}</td></tr>
          ${school.pangkatKepalaSekolah ? `<tr><td style="padding:2px 0;">Pangkat / Golongan</td><td>:</td><td>${escapeHtml(school.pangkatKepalaSekolah)}</td></tr>` : ''}
          <tr><td style="padding:2px 0;">Jabatan</td><td>:</td><td>Kepala ${escapeHtml(formatSchoolTitleCase(school.namaSekolah))}</td></tr>
        </table>
      </div>
      <p style="text-align:justify; margin-bottom:10px;">Dengan ini menerangkan dengan sebenarnya bahwa:</p>
      <div style="padding-left:28px; margin-bottom:14px;">
        <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; page-break-inside:avoid;">
          <tr><td style="width:32%; padding:2px 0;">Nama Lengkap</td><td style="width:3%;">:</td><td style="font-weight:bold;">${escapeHtml(ket.namaSubjek)}</td></tr>
          <tr><td style="padding:2px 0;">${isSiswa ? 'NIS / NISN' : 'NIP / NUPTK'}</td><td>:</td><td>${escapeHtml(ket.nomorInduk)}</td></tr>
          <tr><td style="padding:2px 0;">Tempat, Tanggal Lahir</td><td>:</td><td>${escapeHtml(ket.tempatTanggalLahir)}</td></tr>
          <tr><td style="padding:2px 0;">Jenis Kelamin</td><td>:</td><td>${escapeHtml(ket.jenisKelamin)}</td></tr>
          <tr><td style="padding:2px 0;">${isSiswa ? 'Kelas / Tahun Ajaran' : 'Jabatan / Unit Tugas'}</td><td>:</td><td>${escapeHtml(ket.kelasAtauJabatan)}${isSiswa && ket.tahunAjaran ? ` (TA ${escapeHtml(ket.tahunAjaran)})` : ''}</td></tr>
          ${isSiswa && ket.namaOrangTua ? `<tr><td style="padding:2px 0;">Nama Orang Tua / Wali</td><td>:</td><td>${escapeHtml(ket.namaOrangTua)}</td></tr>` : ''}
          <tr><td style="padding:2px 0; vertical-align:top;">Alamat</td><td style="vertical-align:top;">:</td><td>${escapeHtml(ket.alamatSubjek)}</td></tr>
        </table>
      </div>
      <p style="text-align:justify; text-indent:32px; margin-bottom:12px;">${nl2br(ket.isiKeterangan)}</p>
      <p style="text-align:justify; text-indent:32px; margin-bottom:24px;">${nl2br(ket.kalimatPenutup)}</p>
      <table style="width:100%; font-size:${bodyFontSize}; page-break-inside:avoid;">
        <tr>
          <td style="width:55%;"></td>
          <td>
            <div>${escapeHtml(school.kotaSurat)}, ${escapeHtml(formatIndonesianDate(ket.tanggalSurat))}</div>
            <div>Kepala Sekolah,</div>
            <div style="height:${sigSpacer};"></div>
            <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(school.namaKepalaSekolah)}</div>
            <div>${escapeHtml(school.pangkatKepalaSekolah)}</div>
            <div>NIP. ${escapeHtml(school.nipKepalaSekolah)}</div>
          </td>
        </tr>
      </table>
    `;
  } else if (type === 'pemberitahuan') {
    const pem = data as PemberitahuanData;
    fileName = `Surat_Pemberitahuan_${pem.nomorSurat.replace(/[/\\:*?"<>|]/g, '_')}_${paperSize}_GSM${gsmDensity.replace('%', '')}.doc`;
    bodyHtml = renderPemberitahuanBodyHtml(school, pem, undefined, gsmDensity);
  } else if (type === 'tugas') {
    const tugas = data as TugasData;
    fileName = `Surat_Perintah_Tugas_${tugas.nomorSurat.replace(/[/\\:*?"<>|]/g, '_')}_${paperSize}_GSM${gsmDensity.replace('%', '')}.doc`;

    const dasarRows = tugas.dasarList
      .filter((d) => d.trim())
      .map(
        (item, idx) => `
      <tr style="page-break-inside:avoid;">
        <td style="width:15%; vertical-align:top; padding:2px 0; font-weight:bold;">${idx === 0 ? 'Dasar' : ''}</td>
        <td style="width:3%; vertical-align:top; padding:2px 0;">${idx === 0 ? ':' : ''}</td>
        <td style="width:4%; vertical-align:top; padding:2px 0;">${idx + 1}.</td>
        <td style="vertical-align:top; text-align:justify; padding:2px 0;">${escapeHtml(item)}</td>
      </tr>`
      )
      .join('');

    const multiAssignees = tugas.penerimaTugas.length > 1;
    const kepadaRows = tugas.penerimaTugas
      .map(
        (emp, idx) => `
      <tr style="page-break-inside:avoid;">
        <td style="width:15%; vertical-align:top; padding:3px 0; font-weight:bold;">${idx === 0 ? 'Kepada' : ''}</td>
        <td style="width:3%; vertical-align:top; padding:3px 0;">${idx === 0 ? ':' : ''}</td>
        ${multiAssignees ? `<td style="width:4%; vertical-align:top; padding:3px 0;">${idx + 1}.</td>` : ''}
        <td style="vertical-align:top; padding:3px 0;">
          <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize};">
            <tr><td style="width:28%; padding:1px 0; vertical-align:top;">Nama</td><td style="width:3%; vertical-align:top;">:</td><td style="font-weight:bold; vertical-align:top;">${escapeHtml(emp.nama || '-')}</td></tr>
            <tr><td style="padding:1px 0; vertical-align:top;">NIP / NUPTK</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(emp.nip || '-')}</td></tr>
            <tr><td style="padding:1px 0; vertical-align:top;">Pangkat / Golongan</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(emp.pangkatGolongan || '-')}</td></tr>
            <tr><td style="padding:1px 0 6px; vertical-align:top;">Jabatan</td><td style="vertical-align:top;">:</td><td style="padding-bottom:6px; vertical-align:top;">${escapeHtml(emp.jabatan || '-')}</td></tr>
          </table>
        </td>
      </tr>`
      )
      .join('');

    const untukRows = tugas.untukList
      .filter((u) => u.trim())
      .map(
        (item, idx) => `
      <tr style="page-break-inside:avoid;">
        <td style="width:15%; vertical-align:top; padding:2px 0; font-weight:bold;">${idx === 0 ? 'Untuk' : ''}</td>
        <td style="width:3%; vertical-align:top; padding:2px 0;">${idx === 0 ? ':' : ''}</td>
        <td style="width:4%; vertical-align:top; padding:2px 0;">${idx + 1}.</td>
        <td style="vertical-align:top; text-align:justify; padding:2px 0;">${escapeHtml(item)}</td>
      </tr>`
      )
      .join('');

    const sptTembusanHtml =
      tugas.tembusan.filter((t) => t.trim()).length > 0
        ? `
      <div style="margin-top:20px; font-size:${tableFontSize}; page-break-inside:avoid;">
        <div style="text-decoration:underline;">Tembusan disampaikan kepada Yth.:</div>
        <ol style="margin:4px 0 0 18px; padding:0;">
          ${tugas.tembusan
            .filter((t) => t.trim())
            .map((t) => `<li>${escapeHtml(t)}</li>`)
            .join('')}
        </ol>
      </div>`
        : '';

    bodyHtml = `
      ${renderKopWordHtml(school, gsmDensity)}
      <div style="text-align:center; margin-bottom:16px; page-break-inside:avoid;">
        <div style="font-weight:bold; font-size:${titleFontSize}; text-decoration:underline; text-transform:uppercase;">SURAT PERINTAH TUGAS</div>
        <div style="font-size:${bodyFontSize}; margin-top:2px;">Nomor: ${escapeHtml(tugas.nomorSurat)}</div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; margin-bottom:10px; page-break-inside:auto;">
        ${dasarRows}
      </table>
      <div style="text-align:center; font-weight:bold; margin:14px 0 10px; page-break-inside:avoid;">MEMERINTAHKAN :</div>
      <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; margin-bottom:12px; page-break-inside:auto;">
        ${kepadaRows}
      </table>
      <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; margin-bottom:14px; page-break-inside:auto;">
        ${untukRows}
      </table>
      ${
        tugas.kalimatPenutup
          ? `<p style="text-align:justify; text-indent:32px; margin-bottom:22px;">${nl2br(tugas.kalimatPenutup)}</p>`
          : ''
      }
      <table style="width:100%; font-size:${bodyFontSize}; page-break-inside:avoid;">
        <tr>
          <td style="width:55%;"></td>
          <td>
            <div>Ditetapkan di : ${escapeHtml(school.kotaSurat)}</div>
            <div style="border-bottom:1px solid #000; padding-bottom:2px; display:inline-block;">Pada tanggal : ${escapeHtml(formatIndonesianDate(tugas.tanggalSurat))}</div>
            <div style="margin-top:8px;">Kepala Sekolah,</div>
            <div style="height:${sigSpacer};"></div>
            <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(school.namaKepalaSekolah)}</div>
            ${school.pangkatKepalaSekolah ? `<div>${escapeHtml(school.pangkatKepalaSekolah)}</div>` : ''}
            <div>NIP. ${escapeHtml(school.nipKepalaSekolah)}</div>
          </td>
        </tr>
      </table>
      ${sptTembusanHtml}
    `;
  } else {
    const kuasa = data as KuasaData;
    const cleanNomor = (kuasa.nomorSurat || kuasa.pemberiNama || 'SMPN7').replace(/[/\\:*?"<>|]/g, '_');
    fileName = `Surat_Kuasa_${cleanNomor}_${paperSize}_GSM${gsmDensity.replace('%', '')}.doc`;

    const wewenangRows = kuasa.daftarKuasa
      .filter((item) => item.trim())
      .map(
        (item, idx) => `
      <tr style="page-break-inside:avoid;">
        <td style="width:4%; vertical-align:top; padding:2px 0;">${idx + 1}.</td>
        <td style="vertical-align:top; text-align:justify; padding:2px 0;">${escapeHtml(item)}</td>
      </tr>`
      )
      .join('');

    const materaiBoxHtml = kuasa.sertakanMaterai
      ? `<div style="border:1px dashed #333; display:inline-block; padding:4px 8px; font-size:8pt; text-align:center; margin:8px 0;">Materai<br/>Rp10.000</div>`
      : `<div style="height:${sigSpacer};"></div>`;

    bodyHtml = `
      ${renderKopWordHtml(school, gsmDensity)}
      <div style="text-align:center; margin-bottom:16px; page-break-inside:avoid;">
        <div style="font-weight:bold; font-size:${titleFontSize}; text-decoration:underline; text-transform:uppercase;">SURAT KUASA</div>
        ${kuasa.nomorSurat ? `<div style="font-size:${bodyFontSize}; margin-top:2px;">Nomor: ${escapeHtml(kuasa.nomorSurat)}</div>` : ''}
      </div>
      <p style="margin-bottom:8px;">${escapeHtml(kuasa.kalimatPembuka || 'Yang bertanda tangan di bawah ini:')}</p>
      <div style="padding-left:20px; margin-bottom:8px;">
        <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; page-break-inside:avoid;">
          <tr><td style="width:28%; padding:2px 0; vertical-align:top;">Nama</td><td style="width:3%; vertical-align:top;">:</td><td style="font-weight:bold; vertical-align:top;">${escapeHtml(kuasa.pemberiNama || '-')}</td></tr>
          <tr><td style="padding:2px 0; vertical-align:top;">${escapeHtml(kuasa.pemberiLabelIdentitas || 'NIP')}</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(kuasa.pemberiNipAtauNik || '-')}</td></tr>
          ${kuasa.pemberiPangkatGolongan ? `<tr><td style="padding:2px 0; vertical-align:top;">Pangkat / Golongan</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(kuasa.pemberiPangkatGolongan)}</td></tr>` : ''}
          <tr><td style="padding:2px 0; vertical-align:top;">Jabatan / Pekerjaan</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(kuasa.pemberiJabatan || '-')}</td></tr>
          <tr><td style="padding:2px 0; vertical-align:top;">Alamat</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(kuasa.pemberiAlamat || '-')}</td></tr>
        </table>
      </div>
      <p style="margin-bottom:10px;">Selanjutnya disebut sebagai <strong>PIHAK PERTAMA</strong> (Pemberi Kuasa).</p>
      <p style="margin-bottom:8px;">Dengan ini memberikan kuasa penuh kepada:</p>
      <div style="padding-left:20px; margin-bottom:8px;">
        <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; page-break-inside:avoid;">
          <tr><td style="width:28%; padding:2px 0; vertical-align:top;">Nama</td><td style="width:3%; vertical-align:top;">:</td><td style="font-weight:bold; vertical-align:top;">${escapeHtml(kuasa.penerimaNama || '-')}</td></tr>
          <tr><td style="padding:2px 0; vertical-align:top;">${escapeHtml(kuasa.penerimaLabelIdentitas || 'NIP')}</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(kuasa.penerimaNipAtauNik || '-')}</td></tr>
          ${kuasa.penerimaPangkatGolongan ? `<tr><td style="padding:2px 0; vertical-align:top;">Pangkat / Golongan</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(kuasa.penerimaPangkatGolongan)}</td></tr>` : ''}
          <tr><td style="padding:2px 0; vertical-align:top;">Jabatan / Pekerjaan</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(kuasa.penerimaJabatan || '-')}</td></tr>
          <tr><td style="padding:2px 0; vertical-align:top;">Alamat</td><td style="vertical-align:top;">:</td><td style="vertical-align:top;">${escapeHtml(kuasa.penerimaAlamat || '-')}</td></tr>
        </table>
      </div>
      <p style="margin-bottom:12px;">Selanjutnya disebut sebagai <strong>PIHAK KEDUA</strong> (Penerima Kuasa).</p>
      <p style="text-align:justify; text-indent:32px; margin-bottom:8px;">${nl2br(kuasa.kalimatAlasan)}</p>
      <div style="padding-left:20px; margin-bottom:12px;">
        <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; page-break-inside:auto;">
          ${wewenangRows}
        </table>
      </div>
      <p style="text-align:justify; text-indent:32px; margin-bottom:24px;">${nl2br(kuasa.kalimatPenutup)}</p>
      <table style="width:100%; font-size:${bodyFontSize}; page-break-inside:avoid;">
        <tr>
          <td style="width:48%; vertical-align:top;">
            <div>&nbsp;</div>
            <div>Penerima Kuasa,</div>
            <div style="height:${sigSpacer};"></div>
            <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(kuasa.penerimaNama || '-')}</div>
            ${kuasa.penerimaPangkatGolongan ? `<div>${escapeHtml(kuasa.penerimaPangkatGolongan)}</div>` : ''}
            ${kuasa.penerimaNipAtauNik ? `<div>${escapeHtml(kuasa.penerimaLabelIdentitas)}. ${escapeHtml(kuasa.penerimaNipAtauNik)}</div>` : ''}
          </td>
          <td style="width:52%; vertical-align:top;">
            <div>${escapeHtml(kuasa.tempatSurat || school.kotaSurat)}, ${escapeHtml(formatIndonesianDate(kuasa.tanggalSurat))}</div>
            <div>Pemberi Kuasa,</div>
            ${materaiBoxHtml}
            <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(kuasa.pemberiNama || '-')}</div>
            ${kuasa.pemberiPangkatGolongan ? `<div>${escapeHtml(kuasa.pemberiPangkatGolongan)}</div>` : ''}
            ${kuasa.pemberiNipAtauNik ? `<div>${escapeHtml(kuasa.pemberiLabelIdentitas)}. ${escapeHtml(kuasa.pemberiNipAtauNik)}</div>` : ''}
          </td>
        </tr>
      </table>
    `;
  }

  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8" />
        <title>Dokumen Resmi ${escapeHtml(school.namaSekolah)}</title>
        <style>
          @page {
            size: ${wordPageSize};
            margin: ${wordPageMargin};
            mso-page-orientation: portrait;
          }
          body {
            font-family: 'Times New Roman', Times, serif;
            font-size: ${bodyFontSize};
            line-height: ${bodyLineHeight};
            color: #000;
          }
          table {
            page-break-inside: auto;
          }
          thead {
            display: table-header-group;
          }
          tr {
            page-break-inside: avoid;
          }
          td, th {
            page-break-inside: avoid;
          }
          .signature-block, .keep-together {
            page-break-inside: avoid;
          }
        </style>
      </head>
      <body>${bodyHtml}</body>
    </html>
  `;

  const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function renderKepadaWordHtml(kepada: string): string {
  return kepada
    .split('\n')
    .map((line) => {
      const match = line.match(/^(a\.n\.?\s+)(.+)$/i);
      if (match) {
        return `${escapeHtml(match[1])}<strong>${escapeHtml(match[2])}</strong>`;
      }
      return escapeHtml(line);
    })
    .join('<br/>');
}

function renderPemberitahuanBodyHtml(
  school: SchoolConfig,
  pem: PemberitahuanData,
  overrideKepada?: string,
  gsmDensity: GsmDensity = '95%'
): string {
  const kepada = overrideKepada ?? pem.kepadaYth;
  const kepalaSchoolName = resolvePemberitahuanSchoolName(
    school.namaSekolah,
    pem.tempat
  );

  const isCompact = gsmDensity === '70%';
  const isMedium = gsmDensity === '80%';
  const bodyFontSize = isCompact ? '9.5pt' : isMedium ? '10.5pt' : '11.5pt';
  const tableFontSize = isCompact ? '8.5pt' : isMedium ? '9.2pt' : '10.5pt';
  const sigSpacer = isCompact ? '42px' : isMedium ? '52px' : '64px';

  const detailTable = pem.sertakanTabelDetail
    ? `
      <div style="padding-left:28px; margin:8px 0 12px 0;">
        <table style="width:100%; border-collapse:collapse; font-size:${bodyFontSize}; page-break-inside:avoid;">
          ${pem.hariTanggal ? `<tr><td style="width:26%; padding:2px 0;">Hari / Tanggal</td><td style="width:3%;">:</td><td style="font-weight:bold;">${escapeHtml(pem.hariTanggal)}</td></tr>` : ''}
          ${pem.waktu ? `<tr><td style="padding:2px 0;">Waktu</td><td>:</td><td style="font-weight:bold;">${escapeHtml(pem.waktu)}</td></tr>` : ''}
          ${pem.tempat ? `<tr><td style="padding:2px 0;">Tempat</td><td>:</td><td style="font-weight:bold;">${escapeHtml(pem.tempat)}</td></tr>` : ''}
          ${pem.agendaAtauIsi ? `<tr><td style="padding:2px 0; vertical-align:top;">Agenda / Keperluan</td><td style="vertical-align:top;">:</td><td style="font-weight:bold;">${escapeHtml(pem.agendaAtauIsi)}</td></tr>` : ''}
        </table>
      </div>`
    : '';

  const tembusanHtml =
    pem.tembusan.filter((t) => t.trim()).length > 0
      ? `
      <div style="margin-top:20px; font-size:${tableFontSize}; page-break-inside:avoid;">
        <div style="text-decoration:underline;">Tembusan Yth :</div>
        <ol style="margin:4px 0 0 18px; padding:0;">
          ${pem.tembusan
            .filter((t) => t.trim())
            .map((t) => `<li>${escapeHtml(t)}</li>`)
            .join('')}
        </ol>
      </div>`
      : '';

  return `
      ${renderKopWordHtml(school, gsmDensity)}
      <table style="width:100%; margin-bottom:16px; border-collapse:collapse; font-size:${bodyFontSize}; page-break-inside:avoid;">
        <tr>
          <td style="width:62%; vertical-align:top;">
            <table style="border-collapse:collapse;">
              <tr><td style="width:82px; padding:2px 0;">Nomor</td><td style="width:12px;">:</td><td>${escapeHtml(pem.nomorSurat)}</td></tr>
              <tr><td style="padding:2px 0;">Lampiran</td><td>:</td><td>${escapeHtml(pem.lampiran || '-')}</td></tr>
              <tr><td style="padding:2px 0; vertical-align:top;">Hal</td><td style="vertical-align:top;">:</td><td style="font-weight:bold;">${escapeHtml(pem.hal)}</td></tr>
            </table>
          </td>
          <td style="width:38%; vertical-align:top;">
            <div>Kepada Yth.</div>
            <div>${renderKepadaWordHtml(kepada)}</div>
            <div>di –</div>
            <div style="padding-left:18px;">${escapeHtml(pem.diTempat || 'Tempat')}</div>
          </td>
        </tr>
      </table>
      <p style="margin-bottom:10px;">${escapeHtml(pem.salamPembuka)}</p>
      <p style="text-align:justify; text-indent:32px; margin-bottom:10px;">${nl2br(pem.paragrafPembuka)}</p>
      ${detailTable}
      <p style="text-align:justify; text-indent:32px; margin-bottom:10px;">${nl2br(pem.paragrafIsi)}</p>
      <p style="text-align:justify; text-indent:32px; margin-bottom:24px;">${nl2br(pem.paragrafPenutup)}</p>
      <table style="width:100%; font-size:${bodyFontSize}; page-break-inside:avoid;">
        <tr>
          <td style="width:55%;"></td>
          <td>
            <div>${escapeHtml(school.kotaSurat)}, ${escapeHtml(formatIndonesianDate(pem.tanggalSurat))}</div>
            <div>Kepala ${escapeHtml(kepalaSchoolName)},</div>
            <div style="height:${sigSpacer};"></div>
            <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(school.namaKepalaSekolah)}</div>
            <div>${escapeHtml(school.pangkatKepalaSekolah)}</div>
            <div>NIP. ${escapeHtml(school.nipKepalaSekolah)}</div>
          </td>
        </tr>
      </table>
      ${tembusanHtml}
    `;
}

export function exportBatchPemberitahuanToWordDoc(
  school: SchoolConfig,
  pem: PemberitahuanData,
  students: PemberitahuanStudent[],
  paperSize: PaperSize = 'A4',
  gsmDensity: GsmDensity = '95%'
): void {
  if (students.length === 0) {
    exportLetterToWordDoc('pemberitahuan', school, pem, paperSize, gsmDensity);
    return;
  }

  const isF4 = paperSize === 'F4';
  const wordPageSize = isF4 ? '21.5cm 33.0cm' : '21.0cm 29.7cm';

  let bodyFontSize = '11.5pt';
  let bodyLineHeight = '1.45';

  if (gsmDensity === '70%') {
    bodyFontSize = '9.5pt';
    bodyLineHeight = '1.30';
  } else if (gsmDensity === '80%') {
    bodyFontSize = '10.5pt';
    bodyLineHeight = '1.38';
  }

  const pagesHtml = students
    .map((student, idx) => {
      const pageBreak =
        idx > 0 ? '<br clear="all" style="page-break-before:always" />' : '';
      return `${pageBreak}${renderPemberitahuanBodyHtml(
        school,
        pem,
        formatKepadaUjian(student.nama, student.kelas),
        gsmDensity
      )}`;
    })
    .join('');

  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8" />
        <title>Surat Pemberitahuan Siswa ${escapeHtml(school.namaSekolah)}</title>
        <style>
          @page {
            size: ${wordPageSize};
            margin: 1.8cm 2cm 1.6cm 2cm;
            mso-page-orientation: portrait;
          }
          body {
            font-family: 'Times New Roman', Times, serif;
            font-size: ${bodyFontSize};
            line-height: ${bodyLineHeight};
            color: #000;
          }
          table {
            page-break-inside: auto;
          }
          thead {
            display: table-header-group;
          }
          tr {
            page-break-inside: avoid;
          }
          td, th {
            page-break-inside: avoid;
          }
          .signature-block, .keep-together {
            page-break-inside: avoid;
          }
        </style>
      </head>
      <body>${pagesHtml}</body>
    </html>
  `;

  const fileName = `Surat_Pemberitahuan_Rapor_Ujian_${students.length}_Siswa_${paperSize}_GSM${gsmDensity.replace('%', '')}.doc`;
  const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildPlainTextLetter(
  type: LetterType,
  school: SchoolConfig,
  data: SKData | KeteranganData | PemberitahuanData | TugasData | KuasaData
): string {
  const header = `${school.pemerintah}\n${school.dinas}\n${school.namaSekolah}\n${school.alamat}\nNPSN: ${school.npsn} | ${school.kontak}\n${'='.repeat(64)}\n\n`;

  if (type === 'sk') {
    const sk = data as SKData;
    const menimbang = sk.menimbang
      .map((m, i) => `   ${String.fromCharCode(97 + i)}. ${m}`)
      .join('\n');
    const mengingat = sk.mengingat.map((m, i) => `   ${i + 1}. ${m}`).join('\n');
    const diktum = sk.diktum.map((d) => `${d.label}\t: ${d.isi}`).join('\n\n');
    const lampiranText =
      sk.sertakanLampiran && sk.barisLampiran.length > 0
        ? `\n\n${'='.repeat(64)}\nLAMPIRAN KEPUTUSAN KEPALA ${school.namaSekolah}\nNOMOR: ${sk.nomorSurat}\nTANGGAL: ${formatIndonesianDate(sk.tanggalSurat)}\n\n${sk.judulLampiran}\n\n` +
          sk.barisLampiran
            .map(
              (r, i) =>
                `${i + 1}. ${r.col1.replace(/\n/g, ' ')} | ${r.col2} | ${r.col3.replace(/\n/g, ', ')}${r.col4 ? ` | ${r.col4}` : ''}`
            )
            .join('\n')
        : '';
    return `${header}KEPUTUSAN KEPALA ${school.namaSekolah}\nNOMOR: ${sk.nomorSurat}\nTENTANG\n${sk.tentang.toUpperCase()}\n\nMenimbang:\n${menimbang}\n\nMengingat:\n${mengingat}${sk.memperhatikan ? `\n\nMemperhatikan:\n${sk.memperhatikan}` : ''}\n\nMEMUTUSKAN:\nMenetapkan: KEPUTUSAN KEPALA ${school.namaSekolah} TENTANG ${sk.tentang.toUpperCase()}.\n\n${diktum}\n\nDitetapkan di ${school.kotaSurat}, ${formatIndonesianDate(sk.tanggalSurat)}\nKepala Sekolah,\n\n${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}${lampiranText}`;
  }

  if (type === 'keterangan') {
    const ket = data as KeteranganData;
    const isSiswa = ket.kategoriSubjek === 'siswa';
    return `${header}SURAT KETERANGAN\nNomor: ${ket.nomorSurat}\n\n${ket.kalimatPembuka}\nNama: ${school.namaKepalaSekolah}\nNIP: ${school.nipKepalaSekolah}\nJabatan: Kepala ${school.namaSekolah}\n\nMenerangkan bahwa:\nNama: ${ket.namaSubjek}\n${isSiswa ? 'NIS/NISN' : 'NIP/NUPTK'}: ${ket.nomorInduk}\nTTL: ${ket.tempatTanggalLahir}\nJenis Kelamin: ${ket.jenisKelamin}\n${isSiswa ? 'Kelas' : 'Jabatan'}: ${ket.kelasAtauJabatan}\nAlamat: ${ket.alamatSubjek}\n\n${ket.isiKeterangan}\n\n${ket.kalimatPenutup}\n\n${school.kotaSurat}, ${formatIndonesianDate(ket.tanggalSurat)}\nKepala Sekolah,\n${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}`;
  }

  if (type === 'tugas') {
    const tugas = data as TugasData;
    const dasarText = tugas.dasarList
      .filter((d) => d.trim())
      .map((d, i) => `   ${i + 1}. ${d}`)
      .join('\n');
    const kepadaText = tugas.penerimaTugas
      .map(
        (emp, i) =>
          `   ${tugas.penerimaTugas.length > 1 ? `${i + 1}. ` : ''}Nama: ${emp.nama}\n      NIP/NUPTK: ${emp.nip || '-'}\n      Pangkat/Gol: ${emp.pangkatGolongan || '-'}\n      Jabatan: ${emp.jabatan || '-'}`
      )
      .join('\n\n');
    const untukText = tugas.untukList
      .filter((u) => u.trim())
      .map((u, i) => `   ${i + 1}. ${u}`)
      .join('\n');
    const tembusanText =
      tugas.tembusan.filter((t) => t.trim()).length > 0
        ? `\n\nTembusan disampaikan kepada Yth.:\n${tugas.tembusan
            .filter((t) => t.trim())
            .map((t, i) => `   ${i + 1}. ${t}`)
            .join('\n')}`
        : '';
    return `${header}SURAT PERINTAH TUGAS\nNomor: ${tugas.nomorSurat}\n\nDasar:\n${dasarText}\n\nMEMERINTAHKAN :\n\nKepada:\n${kepadaText}\n\nUntuk:\n${untukText}\n\n${tugas.kalimatPenutup}\n\nDitetapkan di: ${school.kotaSurat}\nPada tanggal: ${formatIndonesianDate(tugas.tanggalSurat)}\nKepala Sekolah,\n\n${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}${tembusanText}`;
  }

  if (type === 'kuasa') {
    const kuasa = data as KuasaData;
    const kopText = header;
    const nomorText = kuasa.nomorSurat ? `Nomor: ${kuasa.nomorSurat}\n\n` : '\n';
    const wewenangText = kuasa.daftarKuasa
      .filter((w) => w.trim())
      .map((w, i) => `   ${i + 1}. ${w}`)
      .join('\n');
    return `${kopText}SURAT KUASA\n${nomorText}${kuasa.kalimatPembuka}\n   Nama: ${kuasa.pemberiNama}\n   ${kuasa.pemberiLabelIdentitas}: ${kuasa.pemberiNipAtauNik || '-'}${kuasa.pemberiPangkatGolongan ? `\n   Pangkat/Gol: ${kuasa.pemberiPangkatGolongan}` : ''}\n   Jabatan/Pekerjaan: ${kuasa.pemberiJabatan}\n   Alamat: ${kuasa.pemberiAlamat}\nSelanjutnya disebut sebagai PIHAK PERTAMA (Pemberi Kuasa).\n\nDengan ini memberikan kuasa penuh kepada:\n   Nama: ${kuasa.penerimaNama}\n   ${kuasa.penerimaLabelIdentitas}: ${kuasa.penerimaNipAtauNik || '-'}${kuasa.penerimaPangkatGolongan ? `\n   Pangkat/Gol: ${kuasa.penerimaPangkatGolongan}` : ''}\n   Jabatan/Pekerjaan: ${kuasa.penerimaJabatan}\n   Alamat: ${kuasa.penerimaAlamat}\nSelanjutnya disebut sebagai PIHAK KEDUA (Penerima Kuasa).\n\n${kuasa.kalimatAlasan}\n${wewenangText}\n\n${kuasa.kalimatPenutup}\n\n${kuasa.tempatSurat || school.kotaSurat}, ${formatIndonesianDate(kuasa.tanggalSurat)}\nPenerima Kuasa: ${kuasa.penerimaNama}\nPemberi Kuasa: ${kuasa.pemberiNama}${kuasa.sertakanMaterai ? ' (Materai Rp10.000)' : ''}`;
  }

  const pem = data as PemberitahuanData;
  const kepalaSchoolName = resolvePemberitahuanSchoolName(
    school.namaSekolah,
    pem.tempat
  );
  return `${header}Nomor: ${pem.nomorSurat}\nLampiran: ${pem.lampiran}\nHal: ${pem.hal}\n\nKepada Yth.\n${pem.kepadaYth}\ndi ${pem.diTempat}\n\n${pem.salamPembuka}\n\n${pem.paragrafPembuka}\n\n${pem.sertakanTabelDetail ? `Hari/Tanggal: ${pem.hariTanggal}\nWaktu: ${pem.waktu}\nTempat: ${pem.tempat}\nAgenda: ${pem.agendaAtauIsi}\n\n` : ''}${pem.paragrafIsi}\n\n${pem.paragrafPenutup}\n\n${school.kotaSurat}, ${formatIndonesianDate(pem.tanggalSurat)}\nKepala ${kepalaSchoolName},\n${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}`;
}
