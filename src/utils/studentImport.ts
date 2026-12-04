import * as XLSX from 'xlsx';
import { PemberitahuanStudent } from '../types/letter';

export function formatKepadaUjian(nama?: string, kelas?: string): string {
  const cleanNama = nama?.trim() || '';
  const cleanKelas = kelas?.trim() || '';
  if (cleanNama && cleanKelas) {
    return `Bapak/Ibu Orang Tua/Wali Siswa\na.n. ${cleanNama}, ${cleanKelas}`;
  }
  if (cleanNama) {
    return `Bapak/Ibu Orang Tua/Wali Siswa\na.n. ${cleanNama}, ....`;
  }
  return 'Bapak/Ibu Orang Tua/Wali Siswa\na.n. ............, ....';
}

export function downloadStudentTemplateXlsx(): void {
  const rows = [
    ['No', 'Nama Siswa', 'Kelas'],
    [1, 'Agustinus Ohee', 'VII A'],
    [2, 'Maria Magdalena Yoku', 'VIII B'],
    [3, 'Yohanis Wally', 'IX C'],
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet['!cols'] = [{ wch: 6 }, { wch: 34 }, { wch: 14 }];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Siswa');
  XLSX.writeFile(workbook, 'Template_Data_Siswa_SMPN7_Sentani.xlsx');
}

export function downloadStudentTemplateCsv(): void {
  const csvContent = [
    'No,Nama Siswa,Kelas',
    '1,Agustinus Ohee,VII A',
    '2,Maria Magdalena Yoku,VIII B',
    '3,Yohanis Wally,IX C',
  ].join('\n');

  const blob = new Blob(['\ufeff', csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Template_Data_Siswa_SMPN7_Sentani.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function parseStudentFile(
  file: File
): Promise<PemberitahuanStudent[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('Berkas tidak memiliki lembar kerja (sheet).');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
  });

  const nonEmptyRows = matrix.filter(
    (row) =>
      Array.isArray(row) &&
      row.some((cell) => String(cell ?? '').trim() !== '')
  );

  if (nonEmptyRows.length === 0) {
    throw new Error('Berkas kosong atau tidak berisi data siswa.');
  }

  let headerRowIdx = -1;
  let namaColIdx = -1;
  let kelasColIdx = -1;

  for (let i = 0; i < Math.min(nonEmptyRows.length, 5); i++) {
    const row = nonEmptyRows[i].map((c) => String(c ?? '').trim().toLowerCase());
    const foundNama = row.findIndex(
      (cell) =>
        cell.includes('nama') ||
        cell === 'siswa' ||
        cell.includes('peserta didik')
    );
    const foundKelas = row.findIndex(
      (cell) =>
        cell.includes('kelas') ||
        cell.includes('rombel') ||
        cell.includes('tingkat')
    );

    if (foundNama !== -1) {
      headerRowIdx = i;
      namaColIdx = foundNama;
      kelasColIdx = foundKelas !== -1 ? foundKelas : foundNama + 1;
      break;
    }
  }

  const startIdx = headerRowIdx !== -1 ? headerRowIdx + 1 : 0;

  if (namaColIdx === -1) {
    // Fallback if user removed header row
    const sample = nonEmptyRows[0].map((c) => String(c ?? '').trim());
    const firstIsNumber = /^\d+$/.test(sample[0] || '');
    if (firstIsNumber && sample.length >= 3) {
      namaColIdx = 1;
      kelasColIdx = 2;
    } else {
      namaColIdx = 0;
      kelasColIdx = 1;
    }
  }

  const students: PemberitahuanStudent[] = [];
  const stamp = Date.now();

  for (let i = startIdx; i < nonEmptyRows.length; i++) {
    const row = nonEmptyRows[i];
    const nama = String(row[namaColIdx] ?? '').trim();
    const kelas = String(row[kelasColIdx] ?? '').trim();

    if (!nama) continue;
    // Skip accidental repeated header words
    if (nama.toLowerCase() === 'nama siswa' || nama.toLowerCase() === 'nama') {
      continue;
    }

    students.push({
      id: `siswa-${stamp}-${i}`,
      nama,
      kelas,
    });
  }

  if (students.length === 0) {
    throw new Error(
      'Tidak ada data siswa valid yang ditemukan. Pastikan kolom "Nama Siswa" dan "Kelas" terisi.'
    );
  }

  return students;
}
