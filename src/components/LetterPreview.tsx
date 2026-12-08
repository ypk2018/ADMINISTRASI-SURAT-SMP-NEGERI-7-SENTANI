import React from 'react';
import {
  KeteranganData,
  LetterType,
  PaperSize,
  PemberitahuanData,
  SKData,
  SchoolConfig,
} from '../types/letter';
import {
  formatIndonesianDate,
  parseLampiranItems,
  resolvePemberitahuanSchoolName,
} from '../utils/exportDoc';
import { formatKepadaUjian } from '../utils/studentImport';
import { KopSuratLogo } from './KopSuratLogo';

interface LetterPreviewProps {
  type: LetterType;
  paperSize: PaperSize;
  school: SchoolConfig;
  sk: SKData;
  keterangan: KeteranganData;
  pemberitahuan: PemberitahuanData;
  previewMode?: 'single' | 'all';
}

const KopSuratBlock: React.FC<{ school: SchoolConfig }> = ({ school }) => (
  <div className="kop-border pb-2 mb-5">
    <div className="flex items-center justify-between gap-3">
      <div className="w-[74px] shrink-0 flex items-center justify-center">
        <KopSuratLogo
          customDataUrl={school.logoKiriDataUrl}
          variant="daerah"
          alt="Logo Pemerintah Kabupaten"
        />
      </div>
      <div className="flex-1 text-center leading-tight text-black">
        <div className="text-[12pt] font-bold tracking-[0.02em] uppercase">
          {school.pemerintah}
        </div>
        <div className="text-[12.5pt] font-bold tracking-[0.02em] uppercase">
          {school.dinas}
        </div>
        <div className="text-[15.5pt] font-bold tracking-[0.03em] uppercase mt-0.5">
          {school.namaSekolah}
        </div>
        <div className="text-[9.5pt] mt-0.5 leading-snug">{school.alamat}</div>
        <div className="text-[9pt] leading-snug">
          NPSN: {school.npsn}
          {school.statusAkreditasi ? ` · ${school.statusAkreditasi}` : ''}
          {school.kontak ? ` · ${school.kontak}` : ''}
        </div>
      </div>
      <div className="w-[74px] shrink-0 flex items-center justify-center">
        {school.tampilkanLogoKanan ? (
          <KopSuratLogo
            customDataUrl={school.logoKananDataUrl}
            variant="tutwuri"
            alt="Logo Pendidikan Sekolah"
          />
        ) : null}
      </div>
    </div>
  </div>
);

function renderKepadaFormatted(kepada: string): React.ReactNode {
  return kepada.split('\n').map((line, idx, arr) => {
    const match = line.match(/^(a\.n\.?\s+)(.+)$/i);
    return (
      <React.Fragment key={`kepada-line-${idx}`}>
        {match ? (
          <>
            <span>{match[1]}</span>
            <span className="font-bold">{match[2]}</span>
          </>
        ) : (
          <span>{line}</span>
        )}
        {idx < arr.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

const PemberitahuanContent: React.FC<{
  school: SchoolConfig;
  pemberitahuan: PemberitahuanData;
  overrideKepada?: string;
}> = ({ school, pemberitahuan, overrideKepada }) => {
  const kepada = overrideKepada ?? pemberitahuan.kepadaYth;
  const kepalaSchoolName = resolvePemberitahuanSchoolName(
    school.namaSekolah,
    pemberitahuan.tempat
  );
  return (
    <div>
      <div className="flex justify-between items-start gap-6 mb-5 text-[11.2pt]">
        <table className="w-[58%] border-collapse">
          <tbody>
            <tr>
              <td className="w-[82px] py-0.5 align-top">Nomor</td>
              <td className="w-[14px] py-0.5 align-top">:</td>
              <td className="py-0.5">{pemberitahuan.nomorSurat}</td>
            </tr>
            <tr>
              <td className="py-0.5 align-top">Lampiran</td>
              <td className="py-0.5 align-top">:</td>
              <td className="py-0.5">{pemberitahuan.lampiran || '-'}</td>
            </tr>
            <tr>
              <td className="py-0.5 align-top">Hal</td>
              <td className="py-0.5 align-top">:</td>
              <td className="py-0.5 font-bold">{pemberitahuan.hal}</td>
            </tr>
          </tbody>
        </table>

        <div className="w-[40%] leading-snug">
          <div>Kepada Yth.</div>
          <div>{renderKepadaFormatted(kepada)}</div>
          <div>di –</div>
          <div className="pl-5">
            {pemberitahuan.diTempat || 'Tempat'}
          </div>
        </div>
      </div>

      <div className="mb-3">{pemberitahuan.salamPembuka || 'Dengan hormat,'}</div>

      <p className="text-justify indent-8 mb-3 whitespace-pre-line">
        {pemberitahuan.paragrafPembuka}
      </p>

      {pemberitahuan.sertakanTabelDetail && (
        <table className="w-full ml-8 mb-3.5 border-collapse text-[11.2pt]">
          <tbody>
            {pemberitahuan.hariTanggal && (
              <tr>
                <td className="w-[155px] py-0.5 align-top">Hari / Tanggal</td>
                <td className="w-[14px] py-0.5 align-top">:</td>
                <td className="py-0.5 font-bold">{pemberitahuan.hariTanggal}</td>
              </tr>
            )}
            {pemberitahuan.waktu && (
              <tr>
                <td className="py-0.5 align-top">Waktu</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 font-bold">{pemberitahuan.waktu}</td>
              </tr>
            )}
            {pemberitahuan.tempat && (
              <tr>
                <td className="py-0.5 align-top">Tempat</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 font-bold">{pemberitahuan.tempat}</td>
              </tr>
            )}
            {pemberitahuan.agendaAtauIsi && (
              <tr>
                <td className="py-0.5 align-top">Agenda / Keperluan</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 pr-8 font-bold">{pemberitahuan.agendaAtauIsi}</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      <p className="text-justify indent-8 mb-3 whitespace-pre-line">
        {pemberitahuan.paragrafIsi}
      </p>

      <p className="text-justify indent-8 mb-8 whitespace-pre-line">
        {pemberitahuan.paragrafPenutup}
      </p>

      {/* Tanda Tangan */}
      <div className="mt-8 flex justify-end">
        <div className="w-[280px] text-[11.2pt] leading-snug">
          <div>
            {school.kotaSurat}, {formatIndonesianDate(pemberitahuan.tanggalSurat)}
          </div>
          <div>Kepala {kepalaSchoolName},</div>
          <div className="h-[72px]" />
          <div className="font-bold underline">{school.namaKepalaSekolah}</div>
          {school.pangkatKepalaSekolah && (
            <div>{school.pangkatKepalaSekolah}</div>
          )}
          <div>NIP. {school.nipKepalaSekolah}</div>
        </div>
      </div>

      {pemberitahuan.tembusan.filter((t) => t.trim()).length > 0 && (
        <div className="mt-6 text-[10pt] leading-snug">
          <div className="underline">Tembusan Yth :</div>
          <ol className="list-decimal ml-5 mt-1 space-y-0.5">
            {pemberitahuan.tembusan
              .filter((t) => t.trim())
              .map((item, idx) => (
                <li key={`pem-tembusan-${idx}`}>{item}</li>
              ))}
          </ol>
        </div>
      )}
    </div>
  );
};

export const LetterPreview: React.FC<LetterPreviewProps> = ({
  type,
  paperSize,
  school,
  sk,
  keterangan,
  pemberitahuan,
  previewMode = 'single',
}) => {
  // Paper dimensions: A4 = 210x297mm, F4 = 215x330mm
  const minHeightClass = paperSize === 'F4' ? 'min-h-[1247px]' : 'min-h-[1122px]';
  const siswaList = pemberitahuan.siswaPenerima || [];
  const selectedSiswaIndex = pemberitahuan.selectedSiswaIndex || 0;
  const activeStudentIndex = Math.min(
    selectedSiswaIndex,
    Math.max(0, siswaList.length - 1)
  );
  const hasBatchStudents =
    type === 'pemberitahuan' &&
    pemberitahuan.presetId === 'pem-ujian' &&
    siswaList.length > 0;

  return (
    <div className="print-only-container flex flex-col items-center gap-6">
      {hasBatchStudents ? (
        siswaList.map((student, idx) => {
          const isVisibleOnScreen =
            previewMode === 'all' || idx === activeStudentIndex;
          return (
            <article
              key={student.id}
              className={`print-paper ${isVisibleOnScreen ? 'block' : 'hidden print:block'} font-doc bg-white text-black w-[794px] ${minHeightClass} pt-[68px] pb-[60px] px-[76px] text-[11.5pt] leading-[1.45]`}
            >
              <KopSuratBlock school={school} />
              <PemberitahuanContent
                school={school}
                pemberitahuan={pemberitahuan}
                overrideKepada={formatKepadaUjian(student.nama, student.kelas)}
              />
            </article>
          );
        })
      ) : (
      /* Halaman 1 (Utama) */
      <article
        className={`print-paper font-doc bg-white text-black w-[794px] ${minHeightClass} pt-[68px] pb-[60px] px-[76px] text-[11.5pt] leading-[1.45]`}
      >
        <KopSuratBlock school={school} />

        {/* === SURAT KEPUTUSAN (SK) === */}
        {type === 'sk' && (
          <div>
            <div className="text-center mb-4">
              <div className="font-bold text-[12pt] uppercase">
                KEPUTUSAN KEPALA {school.namaSekolah}
              </div>
              <div className="font-bold text-[11.5pt]">
                NOMOR: {sk.nomorSurat || '421.3/.../SK/...'}
              </div>
              <div className="font-bold text-[11.5pt] mt-2.5">TENTANG</div>
              <div className="font-bold text-[11.5pt] uppercase mt-0.5 max-w-[580px] mx-auto leading-snug">
                {sk.tentang || 'JUDUL SURAT KEPUTUSAN'}
              </div>
              <div className="font-bold text-[11.5pt] uppercase mt-3">
                KEPALA {school.namaSekolah}
              </div>
            </div>

            {/* Konsiderans */}
            <table className="w-full border-collapse text-[11.2pt] leading-[1.42]">
              <tbody>
                {sk.menimbang.map((item, idx) => (
                  <tr key={`menimbang-${idx}`}>
                    <td className="w-[118px] align-top py-0.5">
                      {idx === 0 ? 'Menimbang' : ''}
                    </td>
                    <td className="w-[16px] align-top py-0.5">
                      {idx === 0 ? ':' : ''}
                    </td>
                    <td className="w-[22px] align-top py-0.5">
                      {String.fromCharCode(97 + idx)}.
                    </td>
                    <td className="align-top text-justify py-0.5">{item}</td>
                  </tr>
                ))}

                <tr>
                  <td colSpan={4} className="h-2" />
                </tr>

                {sk.mengingat.map((item, idx) => (
                  <tr key={`mengingat-${idx}`}>
                    <td className="w-[118px] align-top py-0.5">
                      {idx === 0 ? 'Mengingat' : ''}
                    </td>
                    <td className="w-[16px] align-top py-0.5">
                      {idx === 0 ? ':' : ''}
                    </td>
                    <td className="w-[22px] align-top py-0.5">{idx + 1}.</td>
                    <td className="align-top text-justify py-0.5">{item}</td>
                  </tr>
                ))}

                {sk.memperhatikan.trim() && (
                  <>
                    <tr>
                      <td colSpan={4} className="h-2" />
                    </tr>
                    <tr>
                      <td className="w-[118px] align-top py-0.5">Memperhatikan</td>
                      <td className="w-[16px] align-top py-0.5">:</td>
                      <td colSpan={2} className="align-top text-justify py-0.5">
                        {sk.memperhatikan}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>

            <div className="text-center font-bold tracking-wide my-4 text-[11.5pt]">
              MEMUTUSKAN:
            </div>

            <table className="w-full border-collapse text-[11.2pt] leading-[1.42]">
              <tbody>
                <tr>
                  <td className="w-[118px] align-top py-1 font-bold">Menetapkan</td>
                  <td className="w-[16px] align-top py-1">:</td>
                  <td className="align-top text-justify py-1 font-bold uppercase">
                    KEPUTUSAN KEPALA {school.namaSekolah} TENTANG{' '}
                    {sk.tentang || '...'}.
                  </td>
                </tr>
                {sk.diktum.map((d, idx) => (
                  <tr key={`diktum-${idx}`}>
                    <td className="w-[118px] align-top py-1.5 font-bold">
                      {d.label}
                    </td>
                    <td className="w-[16px] align-top py-1.5">:</td>
                    <td className="align-top text-justify py-1.5 whitespace-pre-line">
                      {d.isi}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Tanda Tangan SK */}
            <div className="mt-8 flex justify-end">
              <div className="w-[290px] text-[11.2pt] leading-snug">
                <div className="flex">
                  <span className="w-[105px]">Ditetapkan di</span>
                  <span className="w-[12px]">:</span>
                  <span>{school.kotaSurat}</span>
                </div>
                <div className="flex border-b border-black pb-1 mb-2">
                  <span className="w-[105px]">Pada tanggal</span>
                  <span className="w-[12px]">:</span>
                  <span>{formatIndonesianDate(sk.tanggalSurat)}</span>
                </div>
                <div>Kepala Sekolah,</div>
                <div className="h-[68px]" />
                <div className="font-bold underline">{school.namaKepalaSekolah}</div>
                {school.pangkatKepalaSekolah && (
                  <div>{school.pangkatKepalaSekolah}</div>
                )}
                <div>NIP. {school.nipKepalaSekolah}</div>
              </div>
            </div>

            {/* Tembusan */}
            {sk.tembusan.filter((t) => t.trim()).length > 0 && (
              <div className="mt-6 text-[10pt] leading-snug">
                <div className="font-bold underline">
                  Tembusan disampaikan kepada Yth.:
                </div>
                <ol className="list-decimal ml-5 mt-1 space-y-0.5">
                  {sk.tembusan
                    .filter((t) => t.trim())
                    .map((item, idx) => (
                      <li key={`tembusan-${idx}`}>{item}</li>
                    ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {/* === SURAT KETERANGAN === */}
        {type === 'keterangan' && (
          <div>
            <div className="text-center mb-6">
              <div className="font-bold text-[13pt] underline underline-offset-4 tracking-wide">
                SURAT KETERANGAN
              </div>
              <div className="text-[11.5pt] mt-0.5">
                Nomor: {keterangan.nomorSurat || '421.3/.../KET/...'}
              </div>
            </div>

            <p className="text-justify indent-8 mb-3 whitespace-pre-line">
              {keterangan.kalimatPembuka}
            </p>

            {/* Identitas Pejabat */}
            <table className="w-full ml-8 mb-3.5 border-collapse text-[11.2pt]">
              <tbody>
                <tr>
                  <td className="w-[185px] py-0.5 align-top">Nama</td>
                  <td className="w-[16px] py-0.5 align-top">:</td>
                  <td className="py-0.5 font-bold">{school.namaKepalaSekolah}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">NIP</td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5">{school.nipKepalaSekolah}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">Pangkat / Golongan</td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5">{school.pangkatKepalaSekolah}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">Jabatan</td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5">Kepala {school.namaSekolah}</td>
                </tr>
              </tbody>
            </table>

            <p className="text-justify mb-3">
              Dengan ini menerangkan dengan sesungguhnya bahwa:
            </p>

            {/* Identitas Subjek */}
            <table className="w-full ml-8 mb-4 border-collapse text-[11.2pt]">
              <tbody>
                <tr>
                  <td className="w-[185px] py-0.5 align-top">Nama Lengkap</td>
                  <td className="w-[16px] py-0.5 align-top">:</td>
                  <td className="py-0.5 font-bold">
                    {keterangan.namaSubjek || '................................'}
                  </td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">
                    {keterangan.kategoriSubjek === 'siswa' ? 'NIS / NISN' : 'NIP / NUPTK'}
                  </td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5">{keterangan.nomorInduk || '-'}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">Tempat, Tanggal Lahir</td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5">{keterangan.tempatTanggalLahir || '-'}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">Jenis Kelamin</td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5">{keterangan.jenisKelamin}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">
                    {keterangan.kategoriSubjek === 'siswa'
                      ? 'Kelas / Tahun Ajaran'
                      : 'Jabatan / Unit Tugas'}
                  </td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5">
                    {keterangan.kelasAtauJabatan || '-'}
                    {keterangan.kategoriSubjek === 'siswa' && keterangan.tahunAjaran
                      ? ` (Tahun Ajaran ${keterangan.tahunAjaran})`
                      : ''}
                  </td>
                </tr>
                {keterangan.kategoriSubjek === 'siswa' && keterangan.namaOrangTua && (
                  <tr>
                    <td className="py-0.5 align-top">Nama Orang Tua / Wali</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{keterangan.namaOrangTua}</td>
                  </tr>
                )}
                <tr>
                  <td className="py-0.5 align-top">Alamat</td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5 pr-8">{keterangan.alamatSubjek || '-'}</td>
                </tr>
              </tbody>
            </table>

            <p className="text-justify indent-8 mb-3.5 whitespace-pre-line">
              {keterangan.isiKeterangan}
            </p>

            <p className="text-justify indent-8 mb-8 whitespace-pre-line">
              {keterangan.kalimatPenutup}
            </p>

            {/* Tanda Tangan */}
            <div className="mt-8 flex justify-end">
              <div className="w-[280px] text-[11.2pt] leading-snug">
                <div>
                  {school.kotaSurat}, {formatIndonesianDate(keterangan.tanggalSurat)}
                </div>
                <div>Kepala Sekolah,</div>
                <div className="h-[72px]" />
                <div className="font-bold underline">{school.namaKepalaSekolah}</div>
                {school.pangkatKepalaSekolah && (
                  <div>{school.pangkatKepalaSekolah}</div>
                )}
                <div>NIP. {school.nipKepalaSekolah}</div>
              </div>
            </div>
          </div>
        )}

        {/* === SURAT PEMBERITAHUAN === */}
        {type === 'pemberitahuan' && (
          <PemberitahuanContent
            school={school}
            pemberitahuan={pemberitahuan}
          />
        )}
      </article>
      )}

      {/* Halaman 2: Lampiran SK (Opsional) */}
      {type === 'sk' && sk.sertakanLampiran && sk.barisLampiran.length > 0 && (
        <article
          className={`print-paper font-doc bg-white text-black w-[794px] ${minHeightClass} pt-[68px] pb-[60px] px-[76px] text-[11pt] leading-[1.42]`}
        >
          <div className="flex justify-end mb-5 text-[10.5pt] leading-snug">
            <table className="w-[440px] border-collapse">
              <tbody>
                <tr>
                  <td className="w-[88px] align-top font-bold">LAMPIRAN</td>
                  <td className="w-[14px] align-top font-bold">:</td>
                  <td className="align-top font-bold uppercase">
                    KEPUTUSAN KEPALA {school.namaSekolah}
                  </td>
                </tr>
                <tr>
                  <td className="align-top">NOMOR</td>
                  <td className="align-top">:</td>
                  <td className="align-top">{sk.nomorSurat}</td>
                </tr>
                <tr>
                  <td className="align-top">TANGGAL</td>
                  <td className="align-top">:</td>
                  <td className="align-top">
                    {formatIndonesianDate(sk.tanggalSurat)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="text-center font-bold uppercase whitespace-pre-line mb-5 text-[11.5pt] leading-snug">
            {sk.judulLampiran}
          </div>

          {sk.kolomLampiran.length >= 4 ? (
            <table className="w-full table-auto border-collapse border border-black text-[10pt] leading-[1.38]">
              <thead>
                <tr className="bg-slate-100 print:bg-gray-100">
                  <th className="border border-black px-2 py-2 w-[1%] whitespace-nowrap text-center">
                    No
                  </th>
                  <th className="border border-black px-2.5 py-2 w-[1%] whitespace-nowrap text-left">
                    {sk.kolomLampiran[0]}
                  </th>
                  <th className="border border-black px-2.5 py-2 w-[18%] text-left">
                    {sk.kolomLampiran[1]}
                  </th>
                  <th className="border border-black px-2.5 py-2 w-[22%] text-left">
                    {sk.kolomLampiran[2]}
                  </th>
                  <th className="border border-black px-2.5 py-2 text-left">
                    {sk.kolomLampiran[3]}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sk.barisLampiran.map((row, idx) => {
                  const col3Items = parseLampiranItems(row.col3);
                  return (
                    <tr key={row.id}>
                      <td className="border border-black px-2 py-2 w-[1%] whitespace-nowrap text-center align-top tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="border border-black px-2.5 py-2 w-[1%] align-top whitespace-pre">
                        {row.col1}
                      </td>
                      <td className="border border-black px-2.5 py-2 w-[18%] align-top whitespace-pre-line">
                        {row.col2}
                      </td>
                      <td className="border border-black px-2.5 py-2 w-[22%] align-top">
                        {col3Items.length > 1 ? (
                          <div className="space-y-0.5">
                            {col3Items.map((item, itemIdx) => (
                              <div
                                key={`${row.id}-item-${itemIdx}`}
                                className="grid grid-cols-[16px_1fr] gap-1"
                              >
                                <span className="tabular-nums">{itemIdx + 1}.</span>
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span>{col3Items[0] || ''}</span>
                        )}
                      </td>
                      <td className="border border-black px-2.5 py-2 align-top whitespace-pre-line">
                        {row.col4 || ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full table-auto border-collapse border border-black text-[10pt] leading-[1.38]">
              <thead>
                <tr className="bg-slate-100 print:bg-gray-100">
                  <th className="border border-black px-2 py-2 w-[1%] whitespace-nowrap text-center">
                    No
                  </th>
                  <th className="border border-black px-2.5 py-2 w-[1%] whitespace-nowrap text-left">
                    {sk.kolomLampiran[0]}
                  </th>
                  <th className="border border-black px-2.5 py-2 text-left">
                    {sk.kolomLampiran[1]}
                  </th>
                  <th className="border border-black px-2.5 py-2 w-[27%] text-left">
                    {sk.kolomLampiran[2]}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sk.barisLampiran.map((row, idx) => {
                  const col3Items = parseLampiranItems(row.col3);
                  return (
                    <tr key={row.id}>
                      <td className="border border-black px-2 py-2 w-[1%] whitespace-nowrap text-center align-top tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="border border-black px-2.5 py-2 w-[1%] align-top whitespace-pre">
                        {row.col1}
                      </td>
                      <td className="border border-black px-2.5 py-2 align-top whitespace-pre-line">
                        {row.col2}
                      </td>
                      <td className="border border-black px-2.5 py-2 w-[27%] align-top">
                        {col3Items.length > 1 ? (
                          <div className="space-y-0.5">
                            {col3Items.map((item, itemIdx) => (
                              <div
                                key={`${row.id}-item-${itemIdx}`}
                                className="grid grid-cols-[16px_1fr] gap-1"
                              >
                                <span className="tabular-nums">{itemIdx + 1}.</span>
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span>{col3Items[0] || ''}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          <div className="mt-10 flex justify-end">
            <div className="w-[290px] text-[11pt] leading-snug">
              <div className="flex">
                <span className="w-[105px]">Ditetapkan di</span>
                <span className="w-[12px]">:</span>
                <span>{school.kotaSurat}</span>
              </div>
              <div className="flex border-b border-black pb-1 mb-2">
                <span className="w-[105px]">Pada tanggal</span>
                <span className="w-[12px]">:</span>
                <span>{formatIndonesianDate(sk.tanggalSurat)}</span>
              </div>
              <div>Kepala Sekolah,</div>
              <div className="h-[68px]" />
              <div className="font-bold underline">{school.namaKepalaSekolah}</div>
              {school.pangkatKepalaSekolah && (
                <div>{school.pangkatKepalaSekolah}</div>
              )}
              <div>NIP. {school.nipKepalaSekolah}</div>
            </div>
          </div>
        </article>
      )}
    </div>
  );
};
