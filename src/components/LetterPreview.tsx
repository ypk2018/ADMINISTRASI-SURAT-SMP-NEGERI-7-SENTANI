import React from 'react';
import {
  GsmDensity,
  KeteranganData,
  KuasaData,
  LetterType,
  PaperSize,
  PemberitahuanData,
  SKData,
  SchoolConfig,
  TugasData,
} from '../types/letter';
import {
  formatIndonesianDate,
  formatSchoolTitleCase,
  parseLampiranItems,
  resolvePemberitahuanSchoolName,
} from '../utils/exportDoc';
import { formatKepadaUjian } from '../utils/studentImport';
import { KopSuratLogo } from './KopSuratLogo';

interface LetterPreviewProps {
  type: LetterType;
  paperSize: PaperSize;
  scale?: number;
  gsmDensity?: GsmDensity;
  school: SchoolConfig;
  sk: SKData;
  keterangan: KeteranganData;
  pemberitahuan: PemberitahuanData;
  tugas: TugasData;
  kuasa: KuasaData;
  previewMode?: 'single' | 'all';
}

const KopSuratBlock: React.FC<{
  school: SchoolConfig;
  density: GsmDensity;
}> = ({ school, density }) => {
  const isCompact = density === '70%';
  const isMedium = density === '80%';
  const logoWidthClass = isCompact
    ? 'w-[58px]'
    : isMedium
      ? 'w-[66px]'
      : 'w-[74px]';
  const pemerintahFont = isCompact
    ? 'text-[10.5pt]'
    : isMedium
      ? 'text-[11.2pt]'
      : 'text-[12pt]';
  const dinasFont = isCompact
    ? 'text-[11pt]'
    : isMedium
      ? 'text-[11.8pt]'
      : 'text-[12.5pt]';
  const sekolahFont = isCompact
    ? 'text-[13.5pt]'
    : isMedium
      ? 'text-[14.5pt]'
      : 'text-[15.5pt]';
  const alamatFont = isCompact
    ? 'text-[8.5pt]'
    : isMedium
      ? 'text-[9pt]'
      : 'text-[9.5pt]';
  const npsnFont = isCompact
    ? 'text-[8pt]'
    : isMedium
      ? 'text-[8.5pt]'
      : 'text-[9pt]';

  return (
    <div className="kop-border kop-block keep-together pb-2 mb-4">
      <div className="flex items-center justify-between gap-3">
        <div
          className={`${logoWidthClass} shrink-0 flex items-center justify-center`}
        >
          <KopSuratLogo
            customDataUrl={school.logoKiriDataUrl}
            variant="daerah"
            alt="Logo Pemerintah Kabupaten"
          />
        </div>
        <div className="flex-1 text-center leading-tight text-black">
          <div className={`${pemerintahFont} font-bold tracking-[0.02em] uppercase`}>
            {school.pemerintah}
          </div>
          <div className={`${dinasFont} font-bold tracking-[0.02em] uppercase`}>
            {school.dinas}
          </div>
          <div
            className={`${sekolahFont} font-bold tracking-[0.03em] uppercase mt-0.5`}
          >
            {school.namaSekolah}
          </div>
          <div className={`${alamatFont} mt-0.5 leading-snug`}>{school.alamat}</div>
          <div className={`${npsnFont} leading-snug`}>
            NPSN: {school.npsn}
            {school.statusAkreditasi ? ` · ${school.statusAkreditasi}` : ''}
            {school.kontak ? ` · ${school.kontak}` : ''}
          </div>
        </div>
        <div
          className={`${logoWidthClass} shrink-0 flex items-center justify-center`}
        >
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
};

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
  density?: GsmDensity;
}> = ({ school, pemberitahuan, overrideKepada, density = '95%' }) => {
  const kepada = overrideKepada ?? pemberitahuan.kepadaYth;
  const kepalaSchoolName = resolvePemberitahuanSchoolName(
    school.namaSekolah,
    pemberitahuan.tempat
  );

  const isCompact = density === '70%';
  const isMedium = density === '80%';
  const textClass = isCompact
    ? 'text-[9.5pt]'
    : isMedium
      ? 'text-[10.5pt]'
      : 'text-[11.2pt]';
  const tembusanClass = isCompact
    ? 'text-[8.5pt]'
    : isMedium
      ? 'text-[9.2pt]'
      : 'text-[10pt]';
  const sigMargin = isCompact ? 'mt-5' : isMedium ? 'mt-6' : 'mt-8';
  const sigSpacer = isCompact ? 'h-[46px]' : isMedium ? 'h-[58px]' : 'h-[70px]';

  return (
    <div>
      <div className={`flex justify-between items-start gap-6 mb-5 ${textClass} keep-together`}>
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
        <div className="keep-together pl-8 mb-3.5">
          <table className={`w-full border-collapse ${textClass}`}>
            <tbody>
              {pemberitahuan.hariTanggal && (
                <tr className="[break-inside:avoid]">
                  <td className="w-[155px] py-0.5 align-top">Hari / Tanggal</td>
                  <td className="w-[14px] py-0.5 align-top">:</td>
                  <td className="py-0.5 font-bold">{pemberitahuan.hariTanggal}</td>
                </tr>
              )}
              {pemberitahuan.waktu && (
                <tr className="[break-inside:avoid]">
                  <td className="py-0.5 align-top">Waktu</td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5 font-bold">{pemberitahuan.waktu}</td>
                </tr>
              )}
              {pemberitahuan.tempat && (
                <tr className="[break-inside:avoid]">
                  <td className="py-0.5 align-top">Tempat</td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5 font-bold">{pemberitahuan.tempat}</td>
                </tr>
              )}
              {pemberitahuan.agendaAtauIsi && (
                <tr className="[break-inside:avoid]">
                  <td className="py-0.5 align-top">Agenda / Keperluan</td>
                  <td className="py-0.5 align-top">:</td>
                  <td className="py-0.5 font-bold">{pemberitahuan.agendaAtauIsi}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-justify indent-8 mb-3 whitespace-pre-line">
        {pemberitahuan.paragrafIsi}
      </p>

      <p className="text-justify indent-8 mb-5 whitespace-pre-line">
        {pemberitahuan.paragrafPenutup}
      </p>

      {/* Tanda Tangan */}
      <div className={`signature-block ${sigMargin} flex justify-end`}>
        <div className={`w-[285px] ${textClass} leading-snug`}>
          <div>
            {school.kotaSurat}, {formatIndonesianDate(pemberitahuan.tanggalSurat)}
          </div>
          <div>Kepala {kepalaSchoolName},</div>
          <div className={sigSpacer} />
          <div className="font-bold underline">{school.namaKepalaSekolah}</div>
          {school.pangkatKepalaSekolah && (
            <div>{school.pangkatKepalaSekolah}</div>
          )}
          <div>NIP. {school.nipKepalaSekolah}</div>
        </div>
      </div>

      {pemberitahuan.tembusan.filter((t) => t.trim()).length > 0 && (
        <div className={`keep-together mt-6 ${tembusanClass} leading-snug`}>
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
  scale,
  gsmDensity,
  school,
  sk,
  keterangan,
  pemberitahuan,
  tugas,
  kuasa,
  previewMode = 'single',
}) => {
  // Density: '70%' | '80%' | '95%'
  const density: GsmDensity =
    gsmDensity ||
    (scale && scale <= 0.75 ? '70%' : scale && scale <= 0.85 ? '80%' : '95%');

  const isCompact = density === '70%';
  const isMedium = density === '80%';

  const baseFontClass = isCompact
    ? 'text-[9.5pt] leading-[1.32]'
    : isMedium
      ? 'text-[10.5pt] leading-[1.38]'
      : 'text-[11.2pt] leading-[1.45]';

  const articlePaddingClass = isCompact
    ? 'pt-[46px] pb-[40px] px-[60px]'
    : isMedium
      ? 'pt-[56px] pb-[50px] px-[68px]'
      : 'pt-[68px] pb-[60px] px-[76px]';

  const tableFontClass = isCompact
    ? 'text-[8.5pt] leading-[1.28]'
    : isMedium
      ? 'text-[9.2pt] leading-[1.34]'
      : 'text-[10pt] leading-[1.38]';

  const tableCellPadClass = isCompact
    ? 'px-2 py-1'
    : isMedium
      ? 'px-2.5 py-1.5'
      : 'px-2.5 py-2';

  const titleMainClass = isCompact
    ? 'text-[11pt]'
    : isMedium
      ? 'text-[12pt]'
      : 'text-[13pt]';

  const subHeadingClass = isCompact
    ? 'text-[9.8pt]'
    : isMedium
      ? 'text-[10.8pt]'
      : 'text-[11.5pt]';

  const tembusanTextClass = isCompact
    ? 'text-[8.5pt]'
    : isMedium
      ? 'text-[9.2pt]'
      : 'text-[10pt]';

  const sigBlockMarginClass = isCompact
    ? 'mt-5'
    : isMedium
      ? 'mt-6'
      : 'mt-8';

  const sigSpacerHeightClass = isCompact
    ? 'h-[46px]'
    : isMedium
      ? 'h-[58px]'
      : 'h-[70px]';

  // Physical paper dimensions: A4 = 210x297mm (794x1122px), F4 = 215x330mm (813x1247px)
  const widthClass = paperSize === 'F4' ? 'w-[813px]' : 'w-[794px]';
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
              className={`print-paper ${isVisibleOnScreen ? 'block' : 'hidden print:block'} font-doc bg-white text-black ${widthClass} ${minHeightClass} ${articlePaddingClass} ${baseFontClass}`}
            >
              <KopSuratBlock school={school} density={density} />
              <PemberitahuanContent
                school={school}
                pemberitahuan={pemberitahuan}
                overrideKepada={formatKepadaUjian(student.nama, student.kelas)}
                density={density}
              />
            </article>
          );
        })
      ) : (
      /* Halaman 1 (Utama) */
      <article
        className={`print-paper font-doc bg-white text-black ${widthClass} ${minHeightClass} ${articlePaddingClass} ${baseFontClass}`}
      >
        <KopSuratBlock school={school} density={density} />

        {/* === SURAT KEPUTUSAN (SK) === */}
        {type === 'sk' && (
          <div>
            <div className="text-center mb-4 keep-together">
              <div className={`font-bold ${subHeadingClass} uppercase`}>
                KEPUTUSAN KEPALA {school.namaSekolah}
              </div>
              <div className={`font-bold ${subHeadingClass}`}>
                NOMOR: {sk.nomorSurat || '421.3/.../SK/...'}
              </div>
              <div className={`font-bold ${subHeadingClass} mt-2.5`}>TENTANG</div>
              <div className={`font-bold ${subHeadingClass} uppercase mt-0.5 max-w-[580px] mx-auto leading-snug`}>
                {sk.tentang || 'JUDUL SURAT KEPUTUSAN'}
              </div>
              <div className={`font-bold ${subHeadingClass} uppercase mt-3`}>
                KEPALA {school.namaSekolah}
              </div>
            </div>

            {/* Konsiderans */}
            <table className="w-full border-collapse [break-inside:auto]">
              <tbody>
                {sk.menimbang.map((item, idx) => (
                  <tr key={`menimbang-${idx}`} className="[break-inside:avoid]">
                    <td className="w-[116px] align-top py-0.5">
                      {idx === 0 ? 'Menimbang' : ''}
                    </td>
                    <td className="w-[14px] align-top py-0.5">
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
                  <tr key={`mengingat-${idx}`} className="[break-inside:avoid]">
                    <td className="w-[116px] align-top py-0.5">
                      {idx === 0 ? 'Mengingat' : ''}
                    </td>
                    <td className="w-[14px] align-top py-0.5">
                      {idx === 0 ? ':' : ''}
                    </td>
                    <td className="w-[22px] align-top py-0.5 tabular-nums">
                      {idx + 1}.
                    </td>
                    <td className="align-top text-justify py-0.5">{item}</td>
                  </tr>
                ))}

                {sk.memperhatikan.trim() && (
                  <>
                    <tr>
                      <td colSpan={4} className="h-2" />
                    </tr>
                    <tr className="[break-inside:avoid]">
                      <td className="w-[116px] align-top py-0.5">Memperhatikan</td>
                      <td className="w-[14px] align-top py-0.5">:</td>
                      <td colSpan={2} className="align-top text-justify py-0.5">
                        {sk.memperhatikan}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>

            <div className={`text-center font-bold tracking-wide my-4 ${subHeadingClass} keep-together`}>
              MEMUTUSKAN:
            </div>

            <table className="w-full border-collapse [break-inside:auto]">
              <tbody>
                <tr className="[break-inside:avoid]">
                  <td className="w-[116px] align-top py-1 font-bold">Menetapkan</td>
                  <td className="w-[14px] align-top py-1">:</td>
                  <td className="align-top text-justify py-1 font-bold uppercase">
                    KEPUTUSAN KEPALA {school.namaSekolah} TENTANG{' '}
                    {sk.tentang || '...'}.
                  </td>
                </tr>
                {sk.diktum.map((d, idx) => (
                  <tr key={`diktum-${idx}`} className="[break-inside:avoid]">
                    <td className="w-[116px] align-top py-1.5 font-bold">
                      {d.label}
                    </td>
                    <td className="w-[14px] align-top py-1.5">:</td>
                    <td className="align-top text-justify py-1.5 whitespace-pre-line">
                      {d.isi}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Tanda Tangan SK */}
            <div className={`signature-block ${sigBlockMarginClass} flex justify-end`}>
              <div className="w-[285px] leading-snug">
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
                <div className={sigSpacerHeightClass} />
                <div className="font-bold underline">{school.namaKepalaSekolah}</div>
                {school.pangkatKepalaSekolah && (
                  <div>{school.pangkatKepalaSekolah}</div>
                )}
                <div>NIP. {school.nipKepalaSekolah}</div>
              </div>
            </div>

            {/* Tembusan */}
            {sk.tembusan.filter((t) => t.trim()).length > 0 && (
              <div className={`keep-together mt-6 ${tembusanTextClass} leading-snug`}>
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
            <div className="text-center mb-5 keep-together">
              <div className={`font-bold ${titleMainClass} underline underline-offset-4 tracking-wide uppercase`}>
                {keterangan.presetId === 'ket-aktif-tugas'
                  ? 'SURAT KETERANGAN AKTIF MELAKSANAKAN TUGAS'
                  : keterangan.presetId === 'ket-aktif-siswa'
                    ? 'SURAT KETERANGAN SISWA AKTIF'
                    : keterangan.presetId === 'ket-kelakuan-baik'
                      ? 'SURAT KETERANGAN BERKELAKUAN BAIK'
                      : keterangan.presetId === 'ket-pindah'
                        ? 'SURAT KETERANGAN PINDAH SEKOLAH'
                        : keterangan.presetId === 'ket-aktif-guru'
                          ? 'SURAT KETERANGAN AKTIF MENGAJAR'
                          : keterangan.presetId === 'ket-usul-pppk-baru'
                            ? 'SURAT USUL PENGANGKATAN BARU CALON PPPK'
                            : keterangan.presetId === 'ket-usul-pppk-perpanjangan'
                              ? 'SURAT USUL PERPANJANGAN MASA KERJA PPPK'
                              : 'SURAT KETERANGAN'}
              </div>
              <div className="mt-0.5">
                Nomor: {keterangan.nomorSurat || '421.3/.../KET/...'}
              </div>
            </div>

            <p className="text-justify indent-8 mb-3 whitespace-pre-line">
              {keterangan.kalimatPembuka}
            </p>

            {/* Identitas Pejabat */}
            <div className="keep-together pl-8 mb-3.5">
              <table className="w-full border-collapse">
                <tbody>
                  <tr className="[break-inside:avoid]">
                    <td className="w-[175px] py-0.5 align-top">Nama</td>
                    <td className="w-[14px] py-0.5 align-top">:</td>
                    <td className="py-0.5 font-bold">{school.namaKepalaSekolah}</td>
                  </tr>
                  <tr className="[break-inside:avoid]">
                    <td className="py-0.5 align-top">NIP</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{school.nipKepalaSekolah}</td>
                  </tr>
                  {school.pangkatKepalaSekolah && (
                    <tr className="[break-inside:avoid]">
                      <td className="py-0.5 align-top">Pangkat / Golongan</td>
                      <td className="py-0.5 align-top">:</td>
                      <td className="py-0.5">{school.pangkatKepalaSekolah}</td>
                    </tr>
                  )}
                  <tr className="[break-inside:avoid]">
                    <td className="py-0.5 align-top">Jabatan</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">
                      Kepala {formatSchoolTitleCase(school.namaSekolah)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-justify mb-3">
              Dengan ini menerangkan dengan sesungguhnya bahwa:
            </p>

            {/* Identitas Subjek */}
            <div className="keep-together pl-8 mb-4">
              <table className="w-full border-collapse">
                <tbody>
                  <tr className="[break-inside:avoid]">
                    <td className="w-[175px] py-0.5 align-top">Nama Lengkap</td>
                    <td className="w-[14px] py-0.5 align-top">:</td>
                    <td className="py-0.5 font-bold">
                      {keterangan.namaSubjek || '................................'}
                    </td>
                  </tr>
                  <tr className="[break-inside:avoid]">
                    <td className="py-0.5 align-top">
                      {keterangan.kategoriSubjek === 'siswa' ? 'NIS / NISN' : 'NIP / NUPTK'}
                    </td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{keterangan.nomorInduk || '-'}</td>
                  </tr>
                  <tr className="[break-inside:avoid]">
                    <td className="py-0.5 align-top">Tempat, Tanggal Lahir</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{keterangan.tempatTanggalLahir || '-'}</td>
                  </tr>
                  <tr className="[break-inside:avoid]">
                    <td className="py-0.5 align-top">Jenis Kelamin</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{keterangan.jenisKelamin}</td>
                  </tr>
                  <tr className="[break-inside:avoid]">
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
                    <tr className="[break-inside:avoid]">
                      <td className="py-0.5 align-top">Nama Orang Tua / Wali</td>
                      <td className="py-0.5 align-top">:</td>
                      <td className="py-0.5">{keterangan.namaOrangTua}</td>
                    </tr>
                  )}
                  <tr className="[break-inside:avoid]">
                    <td className="py-0.5 align-top">Alamat</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{keterangan.alamatSubjek || '-'}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-justify indent-8 mb-3.5 whitespace-pre-line">
              {keterangan.isiKeterangan}
            </p>

            <p className="text-justify indent-8 mb-5 whitespace-pre-line">
              {keterangan.kalimatPenutup}
            </p>

            {/* Tanda Tangan */}
            <div className={`signature-block ${sigBlockMarginClass} flex justify-end`}>
              <div className="w-[285px] leading-snug">
                <div>
                  {school.kotaSurat}, {formatIndonesianDate(keterangan.tanggalSurat)}
                </div>
                <div>Kepala Sekolah,</div>
                <div className={sigSpacerHeightClass} />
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
            density={density}
          />
        )}

        {/* === SURAT PERINTAH TUGAS (SPT) === */}
        {type === 'tugas' && (
          <div>
            <div className="text-center mb-5 keep-together">
              <div className={`font-bold ${titleMainClass} underline underline-offset-4 tracking-wide uppercase`}>
                SURAT PERINTAH TUGAS
              </div>
              <div className="mt-0.5">
                Nomor: {tugas.nomorSurat || '421.3/.../SPT/...'}
              </div>
            </div>

            {/* Dasar & Alasan */}
            <table className="w-full border-collapse [break-inside:auto] mb-3">
              <tbody>
                {tugas.dasarList.filter((d) => d.trim()).map((item, idx) => (
                  <tr key={`spt-dasar-${idx}`} className="[break-inside:avoid]">
                    <td className="w-[88px] align-top py-0.5 font-semibold">
                      {idx === 0 ? 'Dasar' : ''}
                    </td>
                    <td className="w-[14px] align-top py-0.5">
                      {idx === 0 ? ':' : ''}
                    </td>
                    <td className="w-[22px] align-top py-0.5 tabular-nums">
                      {idx + 1}.
                    </td>
                    <td className="align-top text-justify py-0.5">{item}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className={`text-center font-bold tracking-wide my-4 ${subHeadingClass} keep-together`}>
              MEMERINTAHKAN :
            </div>

            {/* Kepada (Pegawai yang Ditugaskan) */}
            <table className="w-full border-collapse [break-inside:auto] mb-4">
              <tbody>
                {tugas.penerimaTugas.map((emp, idx) => {
                  const multi = tugas.penerimaTugas.length > 1;
                  return (
                    <tr key={emp.id} className="[break-inside:avoid]">
                      <td className="w-[88px] align-top py-1 font-semibold">
                        {idx === 0 ? 'Kepada' : ''}
                      </td>
                      <td className="w-[14px] align-top py-1">
                        {idx === 0 ? ':' : ''}
                      </td>
                      {multi && (
                        <td className="w-[22px] align-top py-1 tabular-nums">
                          {idx + 1}.
                        </td>
                      )}
                      <td className="align-top py-1">
                        <table className="w-full border-collapse">
                          <tbody>
                            <tr>
                              <td className="w-[148px] py-0.5 align-top">Nama</td>
                              <td className="w-[14px] py-0.5 align-top">:</td>
                              <td className="py-0.5 font-bold">
                                {emp.nama || '........................'}
                              </td>
                            </tr>
                            <tr>
                              <td className="py-0.5 align-top">NIP / NUPTK</td>
                              <td className="py-0.5 align-top">:</td>
                              <td className="py-0.5">{emp.nip || '-'}</td>
                            </tr>
                            <tr>
                              <td className="py-0.5 align-top">Pangkat / Golongan</td>
                              <td className="py-0.5 align-top">:</td>
                              <td className="py-0.5">{emp.pangkatGolongan || '-'}</td>
                            </tr>
                            <tr>
                              <td className="py-0.5 align-top">Jabatan</td>
                              <td className="py-0.5 align-top">:</td>
                              <td className="py-0.5 pb-1.5">{emp.jabatan || '-'}</td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Untuk (Rincian Tugas, Lokasi, Waktu, Alasan, Biaya, Laporan) */}
            <table className="w-full border-collapse [break-inside:auto] mb-4">
              <tbody>
                {tugas.untukList.filter((u) => u.trim()).map((item, idx) => (
                  <tr key={`spt-untuk-${idx}`} className="[break-inside:avoid]">
                    <td className="w-[88px] align-top py-0.5 font-semibold">
                      {idx === 0 ? 'Untuk' : ''}
                    </td>
                    <td className="w-[14px] align-top py-0.5">
                      {idx === 0 ? ':' : ''}
                    </td>
                    <td className="w-[22px] align-top py-0.5 tabular-nums">
                      {idx + 1}.
                    </td>
                    <td className="align-top text-justify py-0.5">{item}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {tugas.kalimatPenutup && (
              <p className="text-justify indent-8 mb-5 whitespace-pre-line">
                {tugas.kalimatPenutup}
              </p>
            )}

            {/* Tanda Tangan SPT */}
            <div className={`signature-block ${sigBlockMarginClass} flex justify-end`}>
              <div className="w-[285px] leading-snug">
                <div className="flex">
                  <span className="w-[105px]">Ditetapkan di</span>
                  <span className="w-[12px]">:</span>
                  <span>{school.kotaSurat}</span>
                </div>
                <div className="flex border-b border-black pb-1 mb-2">
                  <span className="w-[105px]">Pada tanggal</span>
                  <span className="w-[12px]">:</span>
                  <span>{formatIndonesianDate(tugas.tanggalSurat)}</span>
                </div>
                <div>Kepala Sekolah,</div>
                <div className={sigSpacerHeightClass} />
                <div className="font-bold underline">{school.namaKepalaSekolah}</div>
                {school.pangkatKepalaSekolah && (
                  <div>{school.pangkatKepalaSekolah}</div>
                )}
                <div>NIP. {school.nipKepalaSekolah}</div>
              </div>
            </div>

            {/* Tembusan */}
            {tugas.tembusan.filter((t) => t.trim()).length > 0 && (
              <div className={`keep-together mt-6 ${tembusanTextClass} leading-snug`}>
                <div className="underline">Tembusan disampaikan kepada Yth.:</div>
                <ol className="list-decimal ml-5 mt-1 space-y-0.5">
                  {tugas.tembusan
                    .filter((t) => t.trim())
                    .map((item, idx) => (
                      <li key={`spt-tembusan-${idx}`}>{item}</li>
                    ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {/* === SURAT KUASA === */}
        {type === 'kuasa' && (
          <div>
            <div className="text-center mb-5 keep-together">
              <div className={`font-bold ${titleMainClass} underline underline-offset-4 tracking-wide uppercase`}>
                SURAT KUASA
              </div>
              {kuasa.nomorSurat && (
                <div className="mt-0.5">Nomor: {kuasa.nomorSurat}</div>
              )}
            </div>

            <p className="mb-2.5">{kuasa.kalimatPembuka || 'Yang bertanda tangan di bawah ini:'}</p>

            {/* Identitas Pemberi Kuasa (Pihak Pertama) */}
            <div className="keep-together pl-5 mb-2">
              <table className="w-full border-collapse">
                <tbody>
                  <tr>
                    <td className="w-[165px] py-0.5 align-top">Nama</td>
                    <td className="w-[14px] py-0.5 align-top">:</td>
                    <td className="py-0.5 font-bold">
                      {kuasa.pemberiNama || '........................'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-0.5 align-top">
                      {kuasa.pemberiLabelIdentitas || 'NIP'}
                    </td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{kuasa.pemberiNipAtauNik || '-'}</td>
                  </tr>
                  {kuasa.pemberiPangkatGolongan && (
                    <tr>
                      <td className="py-0.5 align-top">Pangkat / Golongan</td>
                      <td className="py-0.5 align-top">:</td>
                      <td className="py-0.5">{kuasa.pemberiPangkatGolongan}</td>
                    </tr>
                  )}
                  <tr>
                    <td className="py-0.5 align-top">Jabatan / Pekerjaan</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{kuasa.pemberiJabatan || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 align-top">Alamat</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{kuasa.pemberiAlamat || '-'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mb-3">
              Selanjutnya disebut sebagai <span className="font-bold">PIHAK PERTAMA</span> (Pemberi Kuasa).
            </p>

            <p className="mb-2.5">Dengan ini memberikan kuasa penuh kepada:</p>

            {/* Identitas Penerima Kuasa (Pihak Kedua) */}
            <div className="keep-together pl-5 mb-2">
              <table className="w-full border-collapse">
                <tbody>
                  <tr>
                    <td className="w-[165px] py-0.5 align-top">Nama</td>
                    <td className="w-[14px] py-0.5 align-top">:</td>
                    <td className="py-0.5 font-bold">
                      {kuasa.penerimaNama || '........................'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-0.5 align-top">
                      {kuasa.penerimaLabelIdentitas || 'NIP'}
                    </td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{kuasa.penerimaNipAtauNik || '-'}</td>
                  </tr>
                  {kuasa.penerimaPangkatGolongan && (
                    <tr>
                      <td className="py-0.5 align-top">Pangkat / Golongan</td>
                      <td className="py-0.5 align-top">:</td>
                      <td className="py-0.5">{kuasa.penerimaPangkatGolongan}</td>
                    </tr>
                  )}
                  <tr>
                    <td className="py-0.5 align-top">Jabatan / Pekerjaan</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{kuasa.penerimaJabatan || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 align-top">Alamat</td>
                    <td className="py-0.5 align-top">:</td>
                    <td className="py-0.5">{kuasa.penerimaAlamat || '-'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mb-3.5">
              Selanjutnya disebut sebagai <span className="font-bold">PIHAK KEDUA</span> (Penerima Kuasa).
            </p>

            {/* Penjelasan Alasan & Maksud Kuasa */}
            <p className="text-justify indent-8 mb-2.5 whitespace-pre-line">
              {kuasa.kalimatAlasan}
            </p>

            {/* Rincian Kewenangan */}
            <div className="pl-5 mb-3.5">
              <table className="w-full border-collapse [break-inside:auto]">
                <tbody>
                  {kuasa.daftarKuasa
                    .filter((item) => item.trim())
                    .map((item, idx) => (
                      <tr key={`kuasa-item-${idx}`} className="[break-inside:avoid]">
                        <td className="w-[22px] align-top py-0.5 tabular-nums">
                          {idx + 1}.
                        </td>
                        <td className="align-top text-justify py-0.5">
                          {item}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <p className="text-justify indent-8 mb-5 whitespace-pre-line">
              {kuasa.kalimatPenutup}
            </p>

            {/* Tanda Tangan Dua Pihak */}
            <div className={`signature-block ${sigBlockMarginClass} flex justify-between items-start gap-6`}>
              <div className="w-[270px] leading-snug">
                <div className="invisible">Tanggal</div>
                <div>Penerima Kuasa,</div>
                <div className={sigSpacerHeightClass} />
                <div className="font-bold underline">
                  {kuasa.penerimaNama || '........................'}
                </div>
                {kuasa.penerimaPangkatGolongan && (
                  <div>{kuasa.penerimaPangkatGolongan}</div>
                )}
                {kuasa.penerimaNipAtauNik && (
                  <div>
                    {kuasa.penerimaLabelIdentitas}. {kuasa.penerimaNipAtauNik}
                  </div>
                )}
              </div>

              <div className="w-[285px] leading-snug">
                <div>
                  {kuasa.tempatSurat || school.kotaSurat},{' '}
                  {formatIndonesianDate(kuasa.tanggalSurat)}
                </div>
                <div>Pemberi Kuasa,</div>
                <div className={`${sigSpacerHeightClass} flex items-center`}>
                  {kuasa.sertakanMaterai && (
                    <div className="border border-dashed border-black/70 px-2 py-0.5 text-[7.5pt] leading-tight text-center text-black/80">
                      Materai
                      <br />
                      Rp10.000
                    </div>
                  )}
                </div>
                <div className="font-bold underline">
                  {kuasa.pemberiNama || '........................'}
                </div>
                {kuasa.pemberiPangkatGolongan && (
                  <div>{kuasa.pemberiPangkatGolongan}</div>
                )}
                {kuasa.pemberiNipAtauNik && (
                  <div>
                    {kuasa.pemberiLabelIdentitas}. {kuasa.pemberiNipAtauNik}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </article>
      )}

      {/* Halaman 2: Lampiran SK (Opsional) */}
      {type === 'sk' && sk.sertakanLampiran && sk.barisLampiran.length > 0 && (
        <article
          className={`print-paper font-doc bg-white text-black ${widthClass} ${minHeightClass} ${articlePaddingClass} ${baseFontClass}`}
        >
          <div className={`keep-together flex justify-end mb-4 ${tableFontClass} leading-snug`}>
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

          <div className={`keep-together text-center font-bold uppercase whitespace-pre-line mb-4 ${subHeadingClass} leading-snug`}>
            {sk.judulLampiran}
          </div>

          {sk.kolomLampiran.length >= 4 ? (
            <table className={`w-full table-auto border-collapse border border-black ${tableFontClass} [break-inside:auto]`}>
              <thead className="[display:table-header-group]">
                <tr className="bg-slate-100 print:bg-gray-100 [break-inside:avoid]">
                  <th className={`border border-black ${tableCellPadClass} w-[1%] whitespace-nowrap text-center`}>
                    No
                  </th>
                  <th className={`border border-black ${tableCellPadClass} w-[1%] whitespace-nowrap text-left`}>
                    {sk.kolomLampiran[0]}
                  </th>
                  <th className={`border border-black ${tableCellPadClass} w-[18%] text-left`}>
                    {sk.kolomLampiran[1]}
                  </th>
                  <th className={`border border-black ${tableCellPadClass} w-[22%] text-left`}>
                    {sk.kolomLampiran[2]}
                  </th>
                  <th className={`border border-black ${tableCellPadClass} text-left`}>
                    {sk.kolomLampiran[3]}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sk.barisLampiran.map((row, idx) => {
                  const col3Items = parseLampiranItems(row.col3);
                  return (
                    <tr key={row.id} className="[break-inside:avoid]">
                      <td className={`border border-black ${tableCellPadClass} w-[1%] whitespace-nowrap text-center align-top tabular-nums`}>
                        {idx + 1}
                      </td>
                      <td className={`border border-black ${tableCellPadClass} w-[1%] align-top whitespace-pre`}>
                        {row.col1}
                      </td>
                      <td className={`border border-black ${tableCellPadClass} w-[18%] align-top whitespace-pre-line`}>
                        {row.col2}
                      </td>
                      <td className={`border border-black ${tableCellPadClass} w-[22%] align-top`}>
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
                      <td className={`border border-black ${tableCellPadClass} align-top whitespace-pre-line`}>
                        {row.col4 || ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className={`w-full table-auto border-collapse border border-black ${tableFontClass} [break-inside:auto]`}>
              <thead className="[display:table-header-group]">
                <tr className="bg-slate-100 print:bg-gray-100 [break-inside:avoid]">
                  <th className={`border border-black ${tableCellPadClass} w-[1%] whitespace-nowrap text-center`}>
                    No
                  </th>
                  <th className={`border border-black ${tableCellPadClass} w-[1%] whitespace-nowrap text-left`}>
                    {sk.kolomLampiran[0]}
                  </th>
                  <th className={`border border-black ${tableCellPadClass} text-left`}>
                    {sk.kolomLampiran[1]}
                  </th>
                  <th className={`border border-black ${tableCellPadClass} w-[27%] text-left`}>
                    {sk.kolomLampiran[2]}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sk.barisLampiran.map((row, idx) => {
                  const col3Items = parseLampiranItems(row.col3);
                  return (
                    <tr key={row.id} className="[break-inside:avoid]">
                      <td className={`border border-black ${tableCellPadClass} w-[1%] whitespace-nowrap text-center align-top tabular-nums`}>
                        {idx + 1}
                      </td>
                      <td className={`border border-black ${tableCellPadClass} w-[1%] align-top whitespace-pre`}>
                        {row.col1}
                      </td>
                      <td className={`border border-black ${tableCellPadClass} align-top whitespace-pre-line`}>
                        {row.col2}
                      </td>
                      <td className={`border border-black ${tableCellPadClass} w-[27%] align-top`}>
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

          <div className={`signature-block ${sigBlockMarginClass} flex justify-end`}>
            <div className="w-[285px] leading-snug">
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
              <div className={sigSpacerHeightClass} />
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
