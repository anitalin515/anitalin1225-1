import React from 'react';
import { BlessingMotif, OrnamentType } from '../types/game';

interface OrnamentSvgProps {
  type: OrnamentType;
  className?: string;
}

export const OrnamentSvg: React.FC<OrnamentSvgProps> = ({ type, className = 'w-11 h-11' }) => {
  switch (type) {
    case 'bauble_red':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Hanging loop */}
          <path d="M29 10 C29 5, 35 5, 35 10" fill="none" stroke="#E2B45A" strokeWidth="2.5" strokeLinecap="round" />
          {/* Gold cap */}
          <rect x="26" y="10" width="12" height="7" rx="2" fill="#E2B45A" stroke="#7E5920" strokeWidth="1.2" />
          {/* Velvet berry red sphere */}
          <circle cx="32" cy="36" r="19" fill="#B83B32" stroke="#6E1E19" strokeWidth="1.5" />
          {/* Cream painted alpine band */}
          <path d="M14.5 36 Q32 45 49.5 36" fill="none" stroke="#FAF3E6" strokeWidth="2.5" strokeLinecap="round" opacity="0.88" />
          <circle cx="24" cy="39" r="2" fill="#E2B45A" />
          <circle cx="32" cy="41.5" r="2.2" fill="#E2B45A" />
          <circle cx="40" cy="39" r="2" fill="#E2B45A" />
          {/* Soft highlight */}
          <ellipse cx="24" cy="27" rx="5.5" ry="3.2" transform="rotate(-28 24 27)" fill="#FFFFFF" opacity="0.42" />
          {/* Tiny ribbon bow */}
          <path d="M32 16 C25 11, 20 18, 29 19" fill="#E2B45A" stroke="#7E5920" strokeWidth="1" />
          <path d="M32 16 C39 11, 44 18, 35 19" fill="#E2B45A" stroke="#7E5920" strokeWidth="1" />
        </svg>
      );

    case 'bauble_gold':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M29 10 C29 5, 35 5, 35 10" fill="none" stroke="#FAF3E6" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="26.5" y="10" width="11" height="7" rx="2" fill="#C89336" stroke="#7A5618" strokeWidth="1.2" />
          <circle cx="32" cy="36" r="19" fill="#E8BE68" stroke="#9A6D1F" strokeWidth="1.5" />
          {/* Inner matte champagne sheen */}
          <circle cx="32" cy="36" r="15" fill="none" stroke="#FAF3E6" strokeWidth="1" strokeDasharray="3 3" opacity="0.65" />
          {/* Engraved Bethlehem star */}
          <path d="M32 23 L34.6 33.4 L45 36 L34.6 38.6 L32 49 L29.4 38.6 L19 36 L29.4 33.4 Z" fill="#FAF3E6" opacity="0.92" />
          <circle cx="32" cy="36" r="2.2" fill="#C89336" />
          <ellipse cx="23.5" cy="26" rx="4.5" ry="2.6" transform="rotate(-30 23.5 26)" fill="#FFFFFF" opacity="0.55" />
        </svg>
      );

    case 'gingerbread':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M29 8 C29 4, 35 4, 35 8" fill="none" stroke="#E2B45A" strokeWidth="2" strokeLinecap="round" />
          {/* Cute gingerbread silhouette */}
          <circle cx="32" cy="18" r="10.5" fill="#C48148" stroke="#6E411E" strokeWidth="1.6" />
          <path
            d="M25 26 L13 30 C9 31.5 11 38 16 37 L22 35 L20 51 C19.5 56 27 57 28 51 L32 43 L36 51 C37 57 44.5 56 44 51 L42 35 L48 37 C53 38 55 31.5 51 30 L39 26 Z"
            fill="#C48148"
            stroke="#6E411E"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Icing face */}
          <circle cx="28" cy="17" r="1.7" fill="#FAF3E6" />
          <circle cx="36" cy="17" r="1.7" fill="#FAF3E6" />
          <circle cx="25.2" cy="20.2" r="2.1" fill="#D96B61" opacity="0.7" />
          <circle cx="38.8" cy="20.2" r="2.1" fill="#D96B61" opacity="0.7" />
          <path d="M28.5 22 Q32 25 35.5 22" fill="none" stroke="#FAF3E6" strokeWidth="1.6" strokeLinecap="round" />
          {/* Cute red scarf bow */}
          <path d="M32 28 C26 24, 24 31, 30 30" fill="#B83B32" />
          <path d="M32 28 C38 24, 40 31, 34 30" fill="#B83B32" />
          <circle cx="32" cy="29" r="1.8" fill="#E2B45A" />
          {/* Icing cuffs & buttons */}
          <path d="M16 31.2 L17.5 35.6" stroke="#FAF3E6" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M48 31.2 L46.5 35.6" stroke="#FAF3E6" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="35" r="2" fill="#FAF3E6" />
          <circle cx="32" cy="40.5" r="2" fill="#4A7C64" />
        </svg>
      );

    case 'candy_cane':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <g transform="rotate(-12 32 34)">
            {/* Base cream hook */}
            <path
              d="M23 23 C23 11, 41 11, 41 23 L41 51 C41 54.5, 34 54.5, 34 51 L34 23 C34 19, 30 19, 30 23 L30 26 C30 29.5, 23 29.5, 23 26 Z"
              fill="#FAF3E6"
              stroke="#7A4E46"
              strokeWidth="1.6"
            />
            {/* Berry red peppermint stripes */}
            <path d="M24 20 L31 15 M32 13.5 L39.5 18 M34 24 L41 21 M34 31 L41 28 M34 38 L41 35 M34 45 L41 42 M34.5 51.5 L40.5 49" stroke="#C9443A" strokeWidth="3.2" strokeLinecap="round" />
            {/* Tiny pine ribbon */}
            <path d="M37 29 C30 24, 28 33, 35.5 32" fill="#4A7C64" stroke="#224535" strokeWidth="1" />
            <path d="M37 29 C44 24, 46 33, 38.5 32" fill="#4A7C64" stroke="#224535" strokeWidth="1" />
            <circle cx="37" cy="30.5" r="2.2" fill="#E2B45A" />
          </g>
        </svg>
      );

    case 'bell_holly':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Holly leaves behind */}
          <path d="M20 20 C12 18, 12 10, 21 11 C24 11, 27 15, 29 19 Z" fill="#4A7C64" stroke="#1E4031" strokeWidth="1.2" />
          <path d="M44 20 C52 18, 52 10, 43 11 C40 11, 37 15, 35 19 Z" fill="#4A7C64" stroke="#1E4031" strokeWidth="1.2" />
          {/* Golden bell */}
          <path
            d="M32 15 C22 15, 19 25, 18 35 C17 42, 13 44, 13 46 L51 46 C51 44, 47 42, 46 35 C45 25, 42 15, 32 15 Z"
            fill="#E2B45A"
            stroke="#825B1B"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <ellipse cx="32" cy="46.5" rx="19" ry="4" fill="#B8862D" stroke="#825B1B" strokeWidth="1.4" />
          <circle cx="32" cy="51.5" r="4.2" fill="#FAF3E6" stroke="#825B1B" strokeWidth="1.4" />
          <path d="M25 25 C24 31, 23 36, 21.5 40" stroke="#FFF4D2" strokeWidth="3.2" strokeLinecap="round" opacity="0.6" />
          {/* Red berries */}
          <circle cx="29" cy="17.5" r="3" fill="#B83B32" stroke="#6E1E19" strokeWidth="1" />
          <circle cx="35" cy="17.5" r="3" fill="#B83B32" stroke="#6E1E19" strokeWidth="1" />
          <circle cx="32" cy="14" r="2.8" fill="#D44D42" stroke="#6E1E19" strokeWidth="1" />
        </svg>
      );

    case 'wooden_horse':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M30 13 C30 8, 36 8, 36 13" fill="none" stroke="#E2B45A" strokeWidth="2" strokeLinecap="round" />
          {/* Classic Nordic Dala wooden horse */}
          <path
            d="M17 44 L17 51 L23 51 L25 41 L36 41 L39 51 L45 51 L45 36 C45 31, 41 27, 36 27 L31 27 L27 16 L23 13 L21 17 L15 21 C12 23, 14 28, 19 27 L22 26 L20 34 C17 37, 17 40, 17 44 Z"
            fill="#B84B3E"
            stroke="#65211A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Cream painted saddle motif */}
          <path d="M27 30 C32 34, 38 34, 41 29 L41 37 C36 40, 30 40, 27 37 Z" fill="#FAF3E6" stroke="#65211A" strokeWidth="1" />
          <circle cx="34" cy="34.5" r="2.2" fill="#E2B45A" />
          <circle cx="29" cy="34" r="1.2" fill="#4A7C64" />
          <circle cx="39" cy="34" r="1.2" fill="#4A7C64" />
          {/* Cute eye */}
          <circle cx="21.5" cy="19.5" r="1.3" fill="#FAF3E6" />
          {/* Curved rocking base */}
          <path d="M12 50 Q31 58 50 50" fill="none" stroke="#E2B45A" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'stocking':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <g transform="rotate(6 32 32)">
            <path d="M25 11 C25 6, 31 6, 31 11" fill="none" stroke="#E2B45A" strokeWidth="2" strokeLinecap="round" />
            {/* Stocking body */}
            <path
              d="M23 19 L43 19 L43 39 C43 49, 34 55, 22 54 C14 53.5, 11 45, 17 41 L23 37 Z"
              fill="#4A7C64"
              stroke="#1E4031"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Red heel & toe */}
            <path d="M17 41 C11 45, 14 53.5, 22 54 L23 42 Z" fill="#B83B32" />
            <path d="M36 39 C43 39, 43 48, 36 50 C34 46, 34 42, 36 39 Z" fill="#B83B32" />
            {/* Cream knitted cuff */}
            <rect x="20" y="12" width="26" height="10" rx="4" fill="#FAF3E6" stroke="#7A5E4D" strokeWidth="1.5" />
            <path d="M25 15 L25 19 M30 15 L30 19 M35 15 L35 19 M40 15 L40 19" stroke="#C9B49D" strokeWidth="1.4" strokeLinecap="round" />
            {/* Gold snowflake stitch */}
            <circle cx="33" cy="31" r="2.2" fill="#E2B45A" />
            <path d="M33 26.5 L33 35.5 M28.5 31 L37.5 31" stroke="#E2B45A" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        </svg>
      );
  }
};

export const TreeTopStarSvg: React.FC<{ lit?: boolean; className?: string }> = ({
  lit = false,
  className = 'w-14 h-14',
}) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
    {lit && (
      <circle cx="40" cy="40" r="34" fill="#FFE79A" opacity="0.28" />
    )}
    <path
      d="M40 6 L47.5 29 L71 29.5 L52.5 43.8 L59.2 66.5 L40 53 L20.8 66.5 L27.5 43.8 L9 29.5 L32.5 29 Z"
      fill={lit ? '#FFE082' : '#CFA554'}
      stroke={lit ? '#FAF3E6' : '#8F6A25'}
      strokeWidth={lit ? '2' : '1.6'}
      strokeLinejoin="round"
    />
    {/* Faceted vintage star inner cross */}
    <path
      d="M40 15 L43.5 34 L61 40 L43.5 46 L40 60 L36.5 46 L19 40 L36.5 34 Z"
      fill={lit ? '#FFF9E6' : '#E9C878'}
      opacity={lit ? '0.9' : '0.55'}
    />
  </svg>
);

export const TitleCrestSvg: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {/* Evergreen wreath ring */}
    <circle cx="50" cy="50" r="36" fill="none" stroke="#3F6F58" strokeWidth="10" strokeDasharray="10 5" />
    <circle cx="50" cy="50" r="36" fill="none" stroke="#5E9477" strokeWidth="5" strokeDasharray="6 9" />
    {/* Delicate gold halo ring */}
    <circle cx="50" cy="50" r="28" fill="none" stroke="#E2B45A" strokeWidth="1.2" opacity="0.7" />
    {/* Red berries around wreath */}
    <circle cx="23" cy="36" r="3" fill="#B83B32" />
    <circle cx="78" cy="36" r="3" fill="#B83B32" />
    <circle cx="28" cy="70" r="2.8" fill="#B83B32" />
    <circle cx="72" cy="70" r="2.8" fill="#B83B32" />
    {/* Center golden Bethlehem star */}
    <path
      d="M50 30 L54 44 L68 48 L54 52 L50 66 L46 52 L32 48 L46 44 Z"
      fill="#E2B45A"
      stroke="#FAF3E6"
      strokeWidth="1.2"
    />
    {/* Top berry bow */}
    <path d="M50 18 C39 8, 34 22, 47 22" fill="#B83B32" stroke="#6E1E19" strokeWidth="1.2" />
    <path d="M50 18 C61 8, 66 22, 53 22" fill="#B83B32" stroke="#6E1E19" strokeWidth="1.2" />
    <path d="M47 21 L42 30 M53 21 L58 30" stroke="#B83B32" strokeWidth="3" strokeLinecap="round" />
    <circle cx="50" cy="19" r="3.2" fill="#E2B45A" />
  </svg>
);

export const BlessingMotifSvg: React.FC<{
  motif: BlessingMotif;
  accent?: string;
  className?: string;
}> = ({ motif, accent = '#B83B32', className = 'w-9 h-9' }) => {
  switch (motif) {
    case 'candle':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M24 6 C19 13, 19 19, 24 20 C29 19, 29 13, 24 6 Z" fill="#E2B45A" />
          <path d="M24 11 C22 14, 22 17, 24 18 C26 17, 26 14, 24 11 Z" fill="#FFF7DC" />
          <rect x="17" y="21" width="14" height="17" rx="2.5" fill="#FAF3E6" stroke={accent} strokeWidth="2" />
          <path d="M12 38 L36 38" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M24 10 C15 10, 13 20, 12 30 C11 34, 9 35, 9 36 L39 36 C39 35, 37 34, 36 30 C35 20, 33 10, 24 10 Z" fill="#E2B45A" stroke={accent} strokeWidth="1.8" />
          <circle cx="24" cy="39" r="3.5" fill={accent} />
        </svg>
      );
    case 'wreath':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="14" fill="none" stroke="#3F6F58" strokeWidth="6" strokeDasharray="6 3" />
          <circle cx="24" cy="10" r="3" fill={accent} />
          <circle cx="14" cy="29" r="2.2" fill="#B83B32" />
          <circle cx="34" cy="29" r="2.2" fill="#B83B32" />
        </svg>
      );
    case 'gingerbread':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="15" r="7.5" fill="#C48148" stroke="#6E411E" strokeWidth="1.5" />
          <path d="M18 22 L10 26 L12 31 L18 29 L17 40 L22 40 L24 33 L26 40 L31 40 L30 29 L36 31 L38 26 L30 22 Z" fill="#C48148" stroke="#6E411E" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="21.5" cy="14" r="1.2" fill="#FAF3E6" />
          <circle cx="26.5" cy="14" r="1.2" fill="#FAF3E6" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M24 5 L28 19 L42 24 L28 29 L24 43 L20 29 L6 24 L20 19 Z" fill="#E2B45A" stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'reindeer':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M16 14 L12 7 M16 14 L18 8 M32 14 L36 7 M32 14 L30 8" stroke="#8C6239" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="26" r="11" fill="#C49A6C" stroke="#6E411E" strokeWidth="1.6" />
          <circle cx="20" cy="24" r="1.5" fill="#3D2C24" />
          <circle cx="28" cy="24" r="1.5" fill="#3D2C24" />
          <circle cx="24" cy="30" r="3" fill={accent} />
        </svg>
      );
    case 'snowglobe':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="21" r="13" fill="#E8F1F2" stroke={accent} strokeWidth="1.8" />
          <path d="M24 14 L18 26 L30 26 Z" fill="#3F6F58" />
          <path d="M14 34 L34 34 L32 41 L16 41 Z" fill="#A6754B" stroke="#6E411E" strokeWidth="1.5" />
          <circle cx="19" cy="17" r="1.2" fill="#FFFFFF" />
          <circle cx="29" cy="19" r="1.2" fill="#FFFFFF" />
        </svg>
      );
    case 'holly':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M24 25 C12 20, 10 31, 16 34 C20 35, 22 30, 24 25 Z" fill="#3F6F58" />
          <path d="M24 25 C36 20, 38 31, 32 34 C28 35, 26 30, 24 25 Z" fill="#3F6F58" />
          <circle cx="24" cy="21" r="3.4" fill={accent} />
          <circle cx="20.5" cy="25" r="3" fill={accent} />
          <circle cx="27.5" cy="25" r="3" fill={accent} />
        </svg>
      );
  }
};
