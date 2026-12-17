import React from 'react';
import { AppId } from '../types/phone';
import { resolveAssetUrl } from '../utils/assets';

interface AppIconProps {
  id: AppId;
  size?: number;
  weekdayLabel?: string;
  dayNumber?: number;
}

const ICON_ASSETS: Partial<
  Record<
    AppId,
    {
      src: string;
      alt: string;
      bg?: string;
      imgClassName?: string;
    }
  >
> = {
  photos: {
    src: '/assets/media/Photos_3d8b02b6.png',
    alt: 'Photos',
    bg: '#ffffff',
    imgClassName: 'h-full w-full object-cover scale-[1.08]',
  },
  mail: {
    src: '/assets/media/Mail__iOS_.svg_f25b004a.webp',
    alt: 'Mail',
    bg: 'linear-gradient(180deg, #1b88ff 0%, #3ab4ff 100%)',
    imgClassName: 'h-full w-full object-cover scale-[1.1]',
  },
  notes: {
    src: '/assets/media/Notes__iOS_26__app_icon_5310a313.png',
    alt: 'Notes',
    bg: '#ffffff',
    imgClassName: 'h-full w-full object-cover scale-[1.03]',
  },
  maps: {
    src: '/assets/media/Apple_Maps_iOS_26_icon_8ccd13a3.png',
    alt: 'Maps',
    bg: '#f8fafc',
    imgClassName: 'h-full w-full object-cover scale-[1.03]',
  },
  clock: {
    src: '/assets/media/OIP_652e9cb4.webp',
    alt: 'Clock',
    bg: '#ffffff',
    imgClassName: 'h-full w-full object-cover scale-[1.06]',
  },
  journal: {
    src: '/assets/media/Apple_Journal_-_App_Icon_-_iOS17_99cbba2d.png',
    alt: 'Journal',
    bg: '#1e2033',
    imgClassName: 'h-full w-full object-cover scale-[1.04]',
  },
  instagram: {
    src: '/assets/media/instagram_4faa8c79.png',
    alt: 'Instagram',
    bg: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)',
    imgClassName: 'h-full w-full object-cover scale-[1.12]',
  },
  safari: {
    src: '/assets/media/safari_4f3d0013.png',
    alt: 'Safari',
    bg: '#ffffff',
    imgClassName: 'h-full w-full object-cover scale-[1.11]',
  },
  whatsapp: {
    src: '/assets/media/whatsapp-logo-png-green-square-400x400_917b1043.png',
    alt: 'WhatsApp',
    bg: '#25d366',
    imgClassName: 'h-full w-full object-cover',
  },
  music: {
    src: '/assets/aistudio/image_bd5debd0.png',
    alt: 'Music',
    bg: '#ffffff',
    imgClassName: 'h-full w-full object-cover scale-[1.03]',
  },
  translate: {
    src: '/assets/aistudio/image_19252649.png',
    alt: 'Translate',
    bg: '#ffffff',
    imgClassName: 'h-full w-full object-cover scale-[1.03]',
  },
  files: {
    src: '/assets/media/pasta_41688744.png',
    alt: 'Files',
    bg: 'linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)',
    imgClassName: 'h-[74%] w-[74%] object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.12)]',
  },
};

export const AppIcon: React.FC<AppIconProps> = ({
  id,
  size = 58,
  weekdayLabel = 'Thursday',
  dayNumber = 22,
}) => {
  const baseClass =
    'relative flex items-center justify-center overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.28)] select-none';
  const style: React.CSSProperties = {
    width: size,
    height: size,
    borderRadius: Math.round(size * 0.225),
  };

  const asset = ICON_ASSETS[id];
  if (asset) {
    return (
      <div
        className={baseClass}
        style={{
          ...style,
          background: asset.bg ?? 'transparent',
        }}
      >
        <img
          src={resolveAssetUrl(asset.src)}
          alt={asset.alt}
          draggable={false}
          className={asset.imgClassName ?? 'h-full w-full object-cover'}
        />
      </div>
    );
  }

  switch (id) {
    case 'weather':
      return (
        <div
          className={baseClass}
          style={{
            ...style,
            background: 'linear-gradient(180deg, #2b83e8 0%, #66b8ff 100%)',
          }}
        >
          <svg viewBox="0 0 64 64" className="h-[82%] w-[82%]">
            <circle cx="24" cy="24" r="10.5" fill="#ffd60a" />
            <path
              d="M22 45 H45 C49.5 45 53 41.5 53 37 C53 32.8 49.8 29.3 45.7 29 C44.2 23.8 39.4 20 33.8 20 C27.2 20 21.8 25.1 21.5 31.6 C17.8 32.3 15 35.5 15 39.3 C15 42.5 18.1 45 22 45 Z"
              fill="#ffffff"
            />
          </svg>
        </div>
      );

    case 'calendar':
      return (
        <div
          className={baseClass}
          style={{
            ...style,
            background: '#ffffff',
          }}
        >
          <div className="flex h-full w-full flex-col items-center justify-center leading-none">
            <span
              className="font-semibold tracking-tight text-[#ff3b30]"
              style={{ fontSize: size * 0.165 }}
            >
              {weekdayLabel}
            </span>
            <span
              className="mt-0.5 font-normal text-[#111827] tabular-nums"
              style={{ fontSize: size * 0.45 }}
            >
              {dayNumber}
            </span>
          </div>
        </div>
      );

    case 'x':
      return (
        <div
          className={baseClass}
          style={{
            ...style,
            background: '#050507',
          }}
        >
          <svg viewBox="0 0 64 64" className="h-[62%] w-[62%]">
            <path
              d="M14 14 L27 32 L14 50 H19.5 L30 35.8 L40.5 50 H50 L36.2 31.2 L48.8 14 H43.3 L33.4 27.4 L23.5 14 H14 Z M20.5 17.5 H22.8 L43.5 46.5 H41.2 L20.5 17.5 Z"
              fill="#ffffff"
            />
          </svg>
        </div>
      );

    case 'phone':
      return (
        <div
          className={baseClass}
          style={{
            ...style,
            background: 'linear-gradient(180deg, #57f079 0%, #24c349 100%)',
          }}
        >
          <svg viewBox="0 0 64 64" className="h-[66%] w-[66%]">
            <path
              d="M21 15 C19 15 16 17 16 21 C16 33 31 48 43 48 C47 48 49 45 49 43 L49 38 C49 36.5 47.5 35.5 46 35.5 L39 35.5 C37.8 35.5 36.8 36.2 36.2 37.2 L34.8 39.5 C31.2 37.8 26.2 32.8 24.5 29.2 L26.8 27.8 C27.8 27.2 28.5 26.2 28.5 25 V18 C28.5 16.5 27.5 15 26 15 Z"
              fill="#ffffff"
            />
          </svg>
        </div>
      );
  }
};
