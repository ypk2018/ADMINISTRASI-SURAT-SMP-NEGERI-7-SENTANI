import React from 'react';

interface LogoProps {
  customDataUrl?: string;
  variant: 'daerah' | 'tutwuri';
  alt: string;
}

export const KopSuratLogo: React.FC<LogoProps> = ({ customDataUrl, variant, alt }) => {
  if (customDataUrl) {
    return (
      <img
        src={customDataUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-16 h-[70px] object-contain mx-auto"
      />
    );
  }

  if (variant === 'daerah') {
    // Stylized official regional shield crest (Kabupaten Jayapura) in crisp print ink
    return (
      <svg
        viewBox="0 0 80 92"
        className="w-14 h-16 mx-auto text-black"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={alt}
      >
        <path
          d="M40 4L72 16V46C72 67 57.5 81.5 40 88C22.5 81.5 8 67 8 46V16L40 4Z"
          stroke="currentColor"
          strokeWidth="2.5"
          fill="#FFFFFF"
        />
        <path
          d="M40 10L66 20V46C66 63.5 54 75.5 40 81.5C26 75.5 14 63.5 14 46V20L40 10Z"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        {/* 5-point star */}
        <path
          d="M40 17L42.2 23.2H48.8L43.4 27L45.5 33.2L40 29.4L34.5 33.2L36.6 27L31.2 23.2H37.8L40 17Z"
          fill="currentColor"
        />
        {/* Mountain / Cyclops Sentani silhouette */}
        <path
          d="M17 52L30 37L40 46L52 35L63 52H17Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Lake Sentani waves */}
        <path
          d="M18 59C23 56 28 62 33 59C38 56 42 62 47 59C52 56 57 62 62 59"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M21 66C26 63 31 69 36 66C41 63 45 69 50 66C55 63 58 67 59 66"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Stylized Tut Wuri Handayani / Pendidikan crest
  return (
    <svg
      viewBox="0 0 80 92"
      className="w-14 h-16 mx-auto text-black"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={alt}
    >
      <polygon
        points="40,5 73,27 61,76 19,76 7,27"
        stroke="currentColor"
        strokeWidth="2.2"
        fill="#FFFFFF"
      />
      <polygon
        points="40,11 67,29 57,71 23,71 13,29"
        stroke="currentColor"
        strokeWidth="1"
      />
      {/* Open book */}
      <path
        d="M23 55C29 52 35 53 40 57C45 53 51 52 57 55V64C51 61 45 62 40 65C35 62 29 61 23 64V55Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <line x1="40" y1="57" x2="40" y2="65" stroke="currentColor" strokeWidth="1.5" />
      {/* Torch / Flame of knowledge */}
      <path
        d="M40 20C43 24 44 28 40 32C36 28 37 24 40 20Z"
        fill="currentColor"
      />
      <path
        d="M36 33H44L42 50H38L36 33Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Wings */}
      <path
        d="M20 35C25 35 31 38 35 43M60 35C55 35 49 38 45 43"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M18 42C24 42 30 44 35 48M62 42C56 42 50 44 45 48"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
