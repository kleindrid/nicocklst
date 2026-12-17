import React from 'react';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { AppId } from '../types/phone';
import { AppIcon } from './AppIcons';

export const APP_LABELS: Record<AppId, string> = {
  photos: 'Photos',
  mail: 'Mail',
  notes: 'Notes',
  maps: 'Maps',
  x: 'X',
  clock: 'Clock',
  journal: 'Journal',
  instagram: 'Instagram',
  phone: 'Phone',
  safari: 'Safari',
  whatsapp: 'WhatsApp',
  music: 'Music',
  translate: 'Translate',
  files: 'Files',
  calendar: 'Calendar',
  weather: 'Weather',
};

interface HomeScreenProps {
  weekdayLabel?: string;
  dayNumber?: number;
  monthLabel?: string;
  unreadMailCount: number;
  unreadWhatsappCount: number;
  unreadInstagramCount?: number;
  onOpenApp: (app: AppId) => void;
  onOpenSearch: () => void;
}

const TOP_BESIDE_WIDGET_APP_IDS: AppId[] = ['music', 'weather', 'photos', 'maps'];
const MIDDLE_ROW_APP_IDS: AppId[] = ['instagram', 'x', 'notes', 'mail'];
const UTILITY_ROW_APP_IDS: AppId[] = ['clock', 'journal', 'files', 'translate'];
const DOCK_APPS: AppId[] = ['phone', 'safari', 'whatsapp'];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  weekdayLabel = 'Thursday',
  dayNumber = 22,
  monthLabel = 'October 2026',
  unreadMailCount,
  unreadWhatsappCount,
  unreadInstagramCount = 0,
  onOpenApp,
  onOpenSearch,
}) => {
  const renderGridIcon = (appId: AppId) => {
    const label = APP_LABELS[appId];
    const badge =
      appId === 'mail'
        ? unreadMailCount
        : appId === 'instagram'
        ? unreadInstagramCount
        : 0;
    return (
      <button
        key={appId}
        type="button"
        onClick={() => onOpenApp(appId)}
        className="group relative flex flex-col items-center transition-transform active:scale-90"
      >
        <div className="relative">
          <AppIcon
            id={appId}
            size={54}
            weekdayLabel={weekdayLabel}
            dayNumber={dayNumber}
          />
          {badge > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ff3b30] px-1 text-[11px] font-bold text-white shadow">
              {badge}
            </span>
          )}
        </div>
        <span className="mt-1 w-full truncate text-center text-[11px] font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
          {label}
        </span>
      </button>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex h-full flex-col justify-between pt-2 pb-2 select-none"
    >
      {/* Home Screen Grid */}
      <div className="flex flex-1 flex-col px-5 pt-1">
        {/* Compact White Horizontal Date Widget */}
        <button
          type="button"
          onClick={() => onOpenApp('calendar')}
          className="flex w-full items-center justify-between rounded-[20px] bg-white/95 px-4 py-2.5 text-left shadow-md backdrop-blur-xl transition-transform active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <span className="text-[32px] leading-none font-light tracking-tight text-zinc-950 tabular-nums">
              {dayNumber}
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-[13px] font-bold text-[#ff3b30]">
                {weekdayLabel}
              </span>
              <span className="text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
                {monthLabel}
              </span>
            </div>
          </div>
          <span className="text-[11.5px] font-semibold text-zinc-400">
            Calendar
          </span>
        </button>

        <div className="mt-4 grid grid-cols-4 gap-x-3">
          {TOP_BESIDE_WIDGET_APP_IDS.map((id) => renderGridIcon(id))}
        </div>

        <div className="mt-4 grid grid-cols-4 gap-x-3">
          {MIDDLE_ROW_APP_IDS.map((id) => renderGridIcon(id))}
        </div>

        <div className="mt-4 grid grid-cols-4 gap-x-3">
          {UTILITY_ROW_APP_IDS.map((id) => renderGridIcon(id))}
        </div>

        <div className="flex-1" />
      </div>

      {/* Search Pill + Dock + Home Bar */}
      <div className="flex flex-col items-center gap-2.5 px-3">
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-white/10 bg-black/35 px-3.5 py-1 text-[12px] font-medium text-white/95 backdrop-blur-md transition-colors hover:bg-black/50 active:scale-95"
        >
          <Search className="h-3 w-3 text-white/80" />
          <span>Search</span>
        </button>

        {/* Dock */}
        <div className="flex w-full items-center justify-evenly rounded-[30px] border border-white/10 bg-black/35 px-4 py-3 backdrop-blur-2xl">
          {DOCK_APPS.map((id) => {
            const badge = id === 'whatsapp' ? unreadWhatsappCount : 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onOpenApp(id)}
                aria-label={`Open ${id}`}
                className="relative transition-transform active:scale-90"
              >
                <AppIcon id={id} size={56} />
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ff3b30] px-1 text-[11px] font-bold text-white shadow">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Home Indicator */}
        <div className="h-[5px] w-[134px] rounded-full bg-white/90" />
      </div>
    </motion.div>
  );
};
