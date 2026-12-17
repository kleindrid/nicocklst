import React from 'react';
import { WallpaperId } from '../types/phone';
import { resolveAssetUrl } from '../utils/assets';

interface WallpaperProps {
  wallpaper?: WallpaperId;
  blurred?: boolean;
}

export const Wallpaper: React.FC<WallpaperProps> = ({ blurred = false }) => {
  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-[#f2efe8] transition-all duration-300 ${
        blurred ? 'scale-105 blur-xl' : ''
      }`}
    >
      <img
        src={resolveAssetUrl('/assets/aistudio/image_896440cb.png')}
        alt="Phone Wallpaper"
        className="h-full w-full scale-[1.34] object-cover object-center"
      />
    </div>
  );
};
