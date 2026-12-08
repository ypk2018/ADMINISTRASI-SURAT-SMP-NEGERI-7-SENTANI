import {
  KeteranganData,
  LetterType,
  PemberitahuanData,
  PemberitahuanStudent,
  SKData,
  SchoolConfig,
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

function renderKopWordHtml(school: SchoolConfig): string {
  return `
    <table style="width:100%; border-collapse:collapse; border-bottom:3px solid #000000; margin-bottom:2px;">
      <tr>
        <td style="width:14%; text-align:center; vertical-align:middle; padding-bottom:6px;">
          ${
            school.logoKiriDataUrl
              ? `<img src="${school.logoKiriDataUrl}" width="64" height="72" style="object-fit:contain;" />`
              : `<div style="font-size:9pt; font-weight:bold; border:1px solid #444; padding:10px 4px;">LOGO</div>`
          }
        </td>
        <td style="text-align:center; vertical-align:middle; padding-bottom:6px;">
          <div style="font-size:12pt; font-weight:bold; letter-spacing:0.3px;">${escapeHtml(school.pemerintah)}</div>
          <div style="font-size:13pt; font-weight:bold; letter-spacing:0.3px;">${escapeHtml(school.dinas)}</div>
          <div style="font-size:16pt; font-weight:bold; letter-spacing:0.5px;">${escapeHtml(school.namaSekolah)}</div>
          <div style="font-size:9.5pt;">${escapeHtml(school.alamat)}</div>
          <div style="font-size:9pt;">NPSN: ${escapeHtml(school.npsn)}${school.statusAkreditasi ? ` | ${escapeHtml(school.statusAkreditasi)}` : ''} | ${escapeHtml(school.kontak)}</div>
        </td>
        ${
          school.tampilkanLogoKanan && school.logoKananDataUrl
            ? `<td style="width:14%; text-align:center; vertical-align:middle; padding-bottom:6px;">
                <img src="${school.logoKananDataUrl}" width="64" height="72" style="object-fit:contain;" />
              </td>`
            : `<td style="width:10%;"></td>`
        }
      </tr>
    </table>
    <div style="border-top:1px solid #000000; margin-bottom:16px;"></div>
  `;
}

export function exportLetterToWordDoc(
  type: LetterType,
  school: SchoolConfig,
  data: SKData | KeteranganData | PemberitahuanData
): void {
  let bodyHtml = '';
  let fileName = 'Surat_SMPN7_Sentani.doc';

  if (type === 'sk') {
    const sk = data as SKData;
    fileName = `SK_${sk.nomorSurat.replace(/[/\\:*?"<>|]/g, '_')}.doc`;
    const menimbangRows = sk.menimbang
      .map(
        (item, idx) => `
      <tr>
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
      <tr>
        <td style="width:18%; vertical-align:top; padding:2px 0;">${idx === 0 ? 'Mengingat' : ''}</td>
        <td style="width:3%; vertical-align:top; padding:2px 0;">${idx === 0 ? ':' : ''}</td>
        <td style="width:4%; vertical-align:top; padding:2px 0;">${idx + 1}.</td>
        <td style="vertical-align:top; text-align:justify; padding:2px 0;">${escapeHtml(item)}</td>
      </tr>`
      )
      .join('');

    const memperhatikanRow = sk.memperhatikan.trim()
      ? `
      <tr>
        <td style="width:18%; vertical-align:top; padding:4px 0 2px;">Memperhatikan</td>
        <td style="width:3%; vertical-align:top; padding:4px 0 2px;">:</td>
        <td colspan="2" style="vertical-align:top; text-align:justify; padding:4px 0 2px;">${escapeHtml(sk.memperhatikan)}</td>
      </tr>`
      : '';

    const diktumRows = sk.diktum
      .map(
        (d) => `
      <tr>
        <td style="width:18%; vertical-align:top; padding:4px 0; font-weight:bold;">${escapeHtml(d.label)}</td>
        <td style="width:3%; vertical-align:top; padding:4px 0;">:</td>
        <td style="vertical-align:top; text-align:justify; padding:4px 0;">${nl2br(d.isi)}</td>
      </tr>`
      )
      .join('');

    const tembusanHtml =
      sk.tembusan.filter((t) => t.trim()).length > 0
        ? `
      <div style="margin-top:20px; font-size:10.5pt;">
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
      <div style="font-size:11pt;">
        <table style="width:100%; margin-bottom:12px;">
          <tr>
            <td style="width:38%;"></td>
            <td>
              <table style="width:100%; border-collapse:collapse; font-size:10.5pt;">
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
        <div style="text-align:center; font-weight:bold; margin:14px 0; text-transform:uppercase;">
          ${nl2br(sk.judulLampiran)}
        </div>
        <table style="width:100%; border-collapse:collapse; font-size:10pt;" border="1">
          <thead>
            <tr style="background:#f2f2f2;">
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
              <tr>
                <td style="padding:5px 6px; width:1%; white-space:nowrap; text-align:center; vertical-align:top;">${idx + 1}</td>
                <td style="padding:5px 8px; width:1%; vertical-align:top; white-space:nowrap;">${nl2br(r.col1)}</td>
                <td style="padding:5px 8px; width:${sk.kolomLampiran.length >= 4 ? '18%' : 'auto'}; vertical-align:top;">${nl2br(r.col2)}</td>
                <td style="padding:5px 8px; width:${sk.kolomLampiran.length >= 4 ? '22%' : '27%'}; vertical-align:top;">${col3Html}</td>
                ${sk.kolomLampiran.length >= 4 ? `<td style="padding:5px 8px; vertical-align:top;">${nl2br(r.col4 || '')}</td>` : ''}
              </tr>`;
              })
              .join('')}
          </tbody>
        </table>
        <table style="width:100%; margin-top:28px;">
          <tr>
            <td style="width:55%;"></td>
            <td>
              <div>Ditetapkan di : ${escapeHtml(school.kotaSurat)}</div>
              <div>Pada tanggal : ${escapeHtml(formatIndonesianDate(sk.tanggalSurat))}</div>
              <div style="margin-top:6px;">Kepala ${escapeHtml(school.namaSekolah)},</div>
              <br/><br/><br/>
              <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(school.namaKepalaSekolah)}</div>
              <div>NIP. ${escapeHtml(school.nipKepalaSekolah)}</div>
            </td>
          </tr>
        </table>
      </div>`
        : '';

    bodyHtml = `
      ${renderKopWordHtml(school)}
      <div style="text-align:center; margin-bottom:14px;">
        <div style="font-weight:bold; font-size:12pt;">KEPUTUSAN KEPALA ${escapeHtml(school.namaSekolah)}</div>
        <div style="font-weight:bold; font-size:11.5pt;">NOMOR: ${escapeHtml(sk.nomorSurat)}</div>
        <div style="margin-top:8px; font-weight:bold;">TENTANG</div>
        <div style="font-weight:bold; text-transform:uppercase; margin-top:2px;">${escapeHtml(sk.tentang)}</div>
        <div style="margin-top:10px; font-weight:bold;">KEPALA ${escapeHtml(school.namaSekolah)}</div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:11.5pt;">
        ${menimbangRows}
        ${mengingatRows}
        ${memperhatikanRow}
      </table>
      <div style="text-align:center; font-weight:bold; margin:14px 0 8px;">MEMUTUSKAN:</div>
      <table style="width:100%; border-collapse:collapse; font-size:11.5pt;">
        <tr>
          <td style="width:18%; vertical-align:top; padding:4px 0; font-weight:bold;">Menetapkan</td>
          <td style="width:3%; vertical-align:top; padding:4px 0;">:</td>
          <td style="vertical-align:top; text-align:justify; padding:4px 0; font-weight:bold;">KEPUTUSAN KEPALA ${escapeHtml(school.namaSekolah)} TENTANG ${escapeHtml(sk.tentang.toUpperCase())}.</td>
        </tr>
        ${diktumRows}
      </table>
      <table style="width:100%; margin-top:26px; font-size:11.5pt;">
        <tr>
          <td style="width:55%;"></td>
          <td>
            <div>Ditetapkan di : ${escapeHtml(school.kotaSurat)}</div>
            <div style="border-bottom:1px solid #000; padding-bottom:2px; display:inline-block;">Pada tanggal : ${escapeHtml(formatIndonesianDate(sk.tanggalSurat))}</div>
            <div style="margin-top:8px;">Kepala Sekolah,</div>
            <br/><br/><br/>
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
    fileName = `Surat_Keterangan_${ket.namaSubjek.replace(/\s+/g, '_') || 'SMPN7'}.doc`;
    const isSiswa = ket.kategoriSubjek === 'siswa';
    bodyHtml = `
      ${renderKopWordHtml(school)}
      <div style="text-align:center; margin-bottom:18px;">
        <div style="font-weight:bold; font-size:13pt; text-decoration:underline;">SURAT KETERANGAN</div>
        <div style="font-size:11.5pt; margin-top:2px;">Nomor: ${escapeHtml(ket.nomorSurat)}</div>
      </div>
      <p style="text-align:justify; text-indent:32px; margin-bottom:10px;">${nl2br(ket.kalimatPembuka)}</p>
      <table style="width:100%; margin:0 0 12px 32px; border-collapse:collapse; font-size:11.5pt;">
        <tr><td style="width:32%; padding:2px 0;">Nama</td><td style="width:3%;">:</td><td style="font-weight:bold;">${escapeHtml(school.namaKepalaSekolah)}</td></tr>
        <tr><td style="padding:2px 0;">NIP</td><td>:</td><td>${escapeHtml(school.nipKepalaSekolah)}</td></tr>
        <tr><td style="padding:2px 0;">Pangkat / Golongan</td><td>:</td><td>${escapeHtml(school.pangkatKepalaSekolah)}</td></tr>
        <tr><td style="padding:2px 0;">Jabatan</td><td>:</td><td>Kepala ${escapeHtml(school.namaSekolah)}</td></tr>
      </table>
      <p style="text-align:justify; margin-bottom:10px;">Dengan ini menerangkan dengan sebenarnya bahwa:</p>
      <table style="width:100%; margin:0 0 14px 32px; border-collapse:collapse; font-size:11.5pt;">
        <tr><td style="width:32%; padding:2px 0;">Nama Lengkap</td><td style="width:3%;">:</td><td style="font-weight:bold;">${escapeHtml(ket.namaSubjek)}</td></tr>
        <tr><td style="padding:2px 0;">${isSiswa ? 'NIS / NISN' : 'NIP / NUPTK'}</td><td>:</td><td>${escapeHtml(ket.nomorInduk)}</td></tr>
        <tr><td style="padding:2px 0;">Tempat, Tanggal Lahir</td><td>:</td><td>${escapeHtml(ket.tempatTanggalLahir)}</td></tr>
        <tr><td style="padding:2px 0;">Jenis Kelamin</td><td>:</td><td>${escapeHtml(ket.jenisKelamin)}</td></tr>
        <tr><td style="padding:2px 0;">${isSiswa ? 'Kelas / Tahun Ajaran' : 'Jabatan / Unit Tugas'}</td><td>:</td><td>${escapeHtml(ket.kelasAtauJabatan)}${isSiswa && ket.tahunAjaran ? ` (TA ${escapeHtml(ket.tahunAjaran)})` : ''}</td></tr>
        ${isSiswa && ket.namaOrangTua ? `<tr><td style="padding:2px 0;">Nama Orang Tua / Wali</td><td>:</td><td>${escapeHtml(ket.namaOrangTua)}</td></tr>` : ''}
        <tr><td style="padding:2px 0; vertical-align:top;">Alamat</td><td style="vertical-align:top;">:</td><td>${escapeHtml(ket.alamatSubjek)}</td></tr>
      </table>
      <p style="text-align:justify; text-indent:32px; margin-bottom:12px;">${nl2br(ket.isiKeterangan)}</p>
      <p style="text-align:justify; text-indent:32px; margin-bottom:24px;">${nl2br(ket.kalimatPenutup)}</p>
      <table style="width:100%; font-size:11.5pt;">
        <tr>
          <td style="width:55%;"></td>
          <td>
            <div>${escapeHtml(school.kotaSurat)}, ${escapeHtml(formatIndonesianDate(ket.tanggalSurat))}</div>
            <div>Kepala Sekolah,</div>
            <br/><br/><br/>
            <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(school.namaKepalaSekolah)}</div>
            <div>${escapeHtml(school.pangkatKepalaSekolah)}</div>
            <div>NIP. ${escapeHtml(school.nipKepalaSekolah)}</div>
          </td>
        </tr>
      </table>
    `;
  } else {
    const pem = data as PemberitahuanData;
    fileName = `Surat_Pemberitahuan_${pem.nomorSurat.replace(/[/\\:*?"<>|]/g, '_')}.doc`;
    bodyHtml = renderPemberitahuanBodyHtml(school, pem);
  }

  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8" />
        <title>Dokumen Resmi ${escapeHtml(school.namaSekolah)}</title>
        <style>
          @page { size: A4; margin: 1.8cm 2cm 1.6cm 2cm; }
          body { font-family: 'Times New Roman', Times, serif; font-size: 11.5pt; line-height: 1.45; color: #000; }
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
  overrideKepada?: string
): string {
  const kepada = overrideKepada ?? pem.kepadaYth;
  const kepalaSchoolName = resolvePemberitahuanSchoolName(
    school.namaSekolah,
    pem.tempat
  );
  const detailTable = pem.sertakanTabelDetail
    ? `
      <table style="width:100%; margin:8px 0 12px 32px; border-collapse:collapse; font-size:11.5pt;">
        ${pem.hariTanggal ? `<tr><td style="width:26%; padding:2px 0;">Hari / Tanggal</td><td style="width:3%;">:</td><td style="font-weight:bold;">${escapeHtml(pem.hariTanggal)}</td></tr>` : ''}
        ${pem.waktu ? `<tr><td style="padding:2px 0;">Waktu</td><td>:</td><td style="font-weight:bold;">${escapeHtml(pem.waktu)}</td></tr>` : ''}
        ${pem.tempat ? `<tr><td style="padding:2px 0;">Tempat</td><td>:</td><td style="font-weight:bold;">${escapeHtml(pem.tempat)}</td></tr>` : ''}
        ${pem.agendaAtauIsi ? `<tr><td style="padding:2px 0; vertical-align:top;">Agenda / Keperluan</td><td style="vertical-align:top;">:</td><td style="font-weight:bold;">${escapeHtml(pem.agendaAtauIsi)}</td></tr>` : ''}
      </table>`
    : '';

  const tembusanHtml =
    pem.tembusan.filter((t) => t.trim()).length > 0
      ? `
      <div style="margin-top:20px; font-size:10.5pt;">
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
      ${renderKopWordHtml(school)}
      <table style="width:100%; margin-bottom:16px; border-collapse:collapse; font-size:11.5pt;">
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
      <table style="width:100%; font-size:11.5pt;">
        <tr>
          <td style="width:55%;"></td>
          <td>
            <div>${escapeHtml(school.kotaSurat)}, ${escapeHtml(formatIndonesianDate(pem.tanggalSurat))}</div>
            <div>Kepala ${escapeHtml(kepalaSchoolName)},</div>
            <br/><br/><br/>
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
  students: PemberitahuanStudent[]
): void {
  if (students.length === 0) {
    exportLetterToWordDoc('pemberitahuan', school, pem);
    return;
  }

  const pagesHtml = students
    .map((student, idx) => {
      const pageBreak =
        idx > 0 ? '<br clear="all" style="page-break-before:always" />' : '';
      return `${pageBreak}${renderPemberitahuanBodyHtml(
        school,
        pem,
        formatKepadaUjian(student.nama, student.kelas)
      )}`;
    })
    .join('');

  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8" />
        <title>Surat Pemberitahuan Siswa ${escapeHtml(school.namaSekolah)}</title>
        <style>
          @page { size: A4; margin: 1.8cm 2cm 1.6cm 2cm; }
          body { font-family: 'Times New Roman', Times, serif; font-size: 11.5pt; line-height: 1.45; color: #000; }
        </style>
      </head>
      <body>${pagesHtml}</body>
    </html>
  `;

  const fileName = `Surat_Pemberitahuan_Rapor_Ujian_${students.length}_Siswa.doc`;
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
  data: SKData | KeteranganData | PemberitahuanData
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

  const pem = data as PemberitahuanData;
  const kepalaSchoolName = resolvePemberitahuanSchoolName(
    school.namaSekolah,
    pem.tempat
  );
  return `${header}Nomor: ${pem.nomorSurat}\nLampiran: ${pem.lampiran}\nHal: ${pem.hal}\n\nKepada Yth.\n${pem.kepadaYth}\ndi ${pem.diTempat}\n\n${pem.salamPembuka}\n\n${pem.paragrafPembuka}\n\n${pem.sertakanTabelDetail ? `Hari/Tanggal: ${pem.hariTanggal}\nWaktu: ${pem.waktu}\nTempat: ${pem.tempat}\nAgenda: ${pem.agendaAtauIsi}\n\n` : ''}${pem.paragrafIsi}\n\n${pem.paragrafPenutup}\n\n${school.kotaSurat}, ${formatIndonesianDate(pem.tanggalSurat)}\nKepala ${kepalaSchoolName},\n${school.namaKepalaSekolah}\nNIP. ${school.nipKepalaSekolah}`;
}
