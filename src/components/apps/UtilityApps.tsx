import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera as CameraIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock as ClockIcon,
  Cloud,
  CloudRain,
  Globe,
  Heart,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  Mic,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  AlarmItem,
  CalendarEvent,
  MailItem,
  MailScriptedCompose,
  NoteItem,
  PhotoItem,
  VoiceRecordingItem,
  WeatherCity,
} from '../../types/phone';
import { AVAILABLE_WEATHER_CITIES } from '../../data/initialData';
import { playPageTurnSound } from '../../utils/sounds';

/* ---------------- 1. PHOTOS / GALLERY & CAMERA ROLL ---------------- */
const PHOTO_MONTH_META: {
  aliases: string[];
  monthIndex: number;
  label: string;
  short: string;
}[] = [
  { aliases: ['jan', 'january', 'janeiro'], monthIndex: 0, label: 'January 2026', short: 'Jan' },
  { aliases: ['feb', 'february', 'fev', 'fevereiro'], monthIndex: 1, label: 'February 2026', short: 'Feb' },
  { aliases: ['mar', 'march', 'março', 'marco'], monthIndex: 2, label: 'March 2026', short: 'Mar' },
  { aliases: ['apr', 'april', 'abr', 'abril'], monthIndex: 3, label: 'April 2026', short: 'Apr' },
  { aliases: ['may', 'mai', 'maio'], monthIndex: 4, label: 'May 2026', short: 'May' },
  { aliases: ['jun', 'june', 'junho'], monthIndex: 5, label: 'June 2026', short: 'Jun' },
  { aliases: ['jul', 'july', 'julho'], monthIndex: 6, label: 'July 2026', short: 'Jul' },
  { aliases: ['aug', 'august', 'ago', 'agosto'], monthIndex: 7, label: 'August 2026', short: 'Aug' },
  { aliases: ['sep', 'sept', 'september', 'set', 'setembro'], monthIndex: 8, label: 'September 2026', short: 'Sep' },
  { aliases: ['oct', 'october', 'out', 'outubro'], monthIndex: 9, label: 'October 2026', short: 'Oct' },
  { aliases: ['nov', 'november', 'novembro'], monthIndex: 10, label: 'November 2026', short: 'Nov' },
  { aliases: ['dec', 'december', 'dez', 'dezembro'], monthIndex: 11, label: 'December 2026', short: 'Dec' },
];

function parsePhotoDateInfo(dateStr: string, fallbackMonthLabel: string) {
  const normalized = (dateStr || '').trim().toLowerCase();
  const matchedMonth = PHOTO_MONTH_META.find((m) =>
    m.aliases.some((alias) => new RegExp(`\\b${alias}\\b`, 'i').test(normalized))
  );
  const fallbackMeta = PHOTO_MONTH_META.find((m) =>
    fallbackMonthLabel.toLowerCase().includes(m.aliases[1] ?? m.aliases[0])
  );
  const monthMeta = matchedMonth ?? fallbackMeta ?? PHOTO_MONTH_META[9];
  const dayMatch = normalized.match(/\b(\d{1,2})\b(?!\s*:)/);
  const day = dayMatch ? Number.parseInt(dayMatch[1], 10) : 31;
  const timeMatch = normalized.match(/(\d{1,2}):(\d{2})/);
  const minutes = timeMatch
    ? Number.parseInt(timeMatch[1], 10) * 60 + Number.parseInt(timeMatch[2], 10)
    : 0;
  const sortScore = monthMeta.monthIndex * 100_000 + day * 1_500 + minutes;
  return {
    monthTitle: matchedMonth ? matchedMonth.label : fallbackMonthLabel,
    monthShort: monthMeta.short,
    monthIndex: monthMeta.monthIndex,
    sortScore,
  };
}

function groupPhotosByMonth(items: PhotoItem[], fallbackMonthLabel: string) {
  const sorted = [...items].sort((a, b) => {
    const scoreA = parsePhotoDateInfo(a.date, fallbackMonthLabel).sortScore;
    const scoreB = parsePhotoDateInfo(b.date, fallbackMonthLabel).sortScore;
    return scoreB - scoreA;
  });

  const groups: { monthTitle: string; items: PhotoItem[] }[] = [];
  for (const photo of sorted) {
    const { monthTitle } = parsePhotoDateInfo(photo.date, fallbackMonthLabel);
    const existing = groups.find((g) => g.monthTitle === monthTitle);
    if (existing) {
      existing.items.push(photo);
    } else {
      groups.push({ monthTitle, items: [photo] });
    }
  }
  return { sorted, groups };
}

export const PhotosApp: React.FC<{
  photos: PhotoItem[];
  readOnly?: boolean;
  onToggleFav: (id: string) => void;
  onDeletePhoto: (id: string) => void;
  onOpenCamera?: () => void;
  initialTab?: 'all' | 'camera' | 'favorites';
  monthLabel?: string;
}> = ({
  photos,
  readOnly = false,
  onToggleFav,
  onDeletePhoto,
  onOpenCamera,
  initialTab = 'all',
  monthLabel = 'October 2026',
}) => {
  const [bottomTab, setBottomTab] = useState<'library' | 'collections'>(
    initialTab === 'all' ? 'library' : 'collections'
  );
  const [collectionFilter, setCollectionFilter] = useState<
    'all' | 'camera' | 'favorites' | null
  >(initialTab === 'all' ? null : initialTab);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hideChrome, setHideChrome] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const { sorted: sortedLibraryPhotos, groups: allGroups } = useMemo(
    () => groupPhotosByMonth(photos, monthLabel),
    [photos, monthLabel]
  );

  const cameraPhotos = sortedLibraryPhotos.filter(
    (p) => p.source === 'camera' || p.id.startsWith('cap-')
  );
  const favoritePhotos = sortedLibraryPhotos.filter((p) => p.favorite);

  const activeFilter = bottomTab === 'library' ? 'all' : collectionFilter ?? 'all';
  const filtered =
    activeFilter === 'camera'
      ? cameraPhotos
      : activeFilter === 'favorites'
      ? favoritePhotos
      : sortedLibraryPhotos;

  const selectedIndex = filtered.findIndex((p) => p.id === selectedId);
  const selected =
    selectedIndex >= 0
      ? filtered[selectedIndex]
      : photos.find((p) => p.id === selectedId) ?? null;

  const goPrev = () => {
    if (filtered.length <= 1 || selectedIndex < 0) return;
    const prevIdx = (selectedIndex - 1 + filtered.length) % filtered.length;
    setSelectedId(filtered[prevIdx].id);
  };

  const goNext = () => {
    if (filtered.length <= 1 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % filtered.length;
    setSelectedId(filtered[nextIdx].id);
  };

  if (selected) {
    const sourceLabel =
      selected.folder
        ? `${selected.folder} Folder`
        : selected.source === 'camera' || selected.id.startsWith('cap-')
        ? 'Camera Roll'
        : selected.source === 'gallery'
        ? 'Gallery Folder'
        : 'Device Archive';

    return (
      <div className="relative flex h-full flex-col justify-between bg-white pt-[90px] pb-7 text-zinc-950 select-none">
        {/* Top Light HUD */}
        <div
          className={`z-20 flex items-center justify-between px-4 pb-2 transition-opacity duration-200 ${
            hideChrome ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setHideChrome(false);
              setShowInfo(false);
            }}
            className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-[13px] font-medium text-zinc-900 hover:bg-zinc-200"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>
              {bottomTab === 'collections' ? 'Collections' : 'Library'}
            </span>
          </button>

          <div className="min-w-0 px-2 text-center">
            {selected.title && (
              <p className="truncate text-[13px] font-semibold text-zinc-950">
                {selected.title}
              </p>
            )}
            <p
              className={`truncate ${
                selected.title
                  ? 'text-[11px] text-zinc-500'
                  : 'text-[12.5px] font-semibold text-zinc-900'
              }`}
            >
              {filtered.length > 1 && selectedIndex >= 0
                ? `${selectedIndex + 1} of ${filtered.length} · `
                : ''}
              {selected.date}
            </p>
          </div>

          <div className="flex items-center gap-1">
            {(selected.title || selected.caption || selected.location) && (
              <button
                type="button"
                onClick={() => setShowInfo((v) => !v)}
                aria-label="Photo info"
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                  showInfo
                    ? 'bg-zinc-950 text-white'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                <Info className="h-4 w-4" />
              </button>
            )}
            {!readOnly && (
              <button
                type="button"
                onClick={() => {
                  const nextPhoto =
                    filtered[selectedIndex + 1] ?? filtered[selectedIndex - 1] ?? null;
                  onDeletePhoto(selected.id);
                  setSelectedId(nextPhoto ? nextPhoto.id : null);
                  setShowInfo(false);
                }}
                aria-label="Delete photo"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-red-500 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Media Canvas */}
        <div className="relative flex flex-1 items-center justify-center overflow-hidden px-1">
          <button
            type="button"
            onClick={() => setHideChrome((v) => !v)}
            aria-label="Toggle full screen controls"
            className="flex h-full w-full items-center justify-center focus:outline-none"
          >
            {selected.dataUrl ? (
              <img
                src={selected.dataUrl}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className="max-h-full w-full rounded-lg object-contain"
              />
            ) : (
              <div
                className="mx-3 flex aspect-[3/4] w-full flex-col justify-end rounded-2xl p-5 text-left text-white shadow-lg"
                style={{
                  background: `linear-gradient(155deg, ${selected.palette[0]} 0%, ${selected.palette[1]} 55%, ${selected.palette[2]} 100%)`,
                }}
              >
                <span className="mb-2 inline-block w-fit rounded-md bg-black/35 px-2 py-0.5 text-[10.5px] font-semibold tracking-wider text-white/90 uppercase">
                  {sourceLabel}
                </span>
                <p className="text-[19px] font-bold">{selected.title}</p>
                <p className="mt-1 text-[13px] text-white/85">{selected.caption}</p>
              </div>
            )}
          </button>

          {!hideChrome && filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-zinc-900 shadow-md backdrop-blur-md hover:bg-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-zinc-900 shadow-md backdrop-blur-md hover:bg-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {showInfo &&
            !hideChrome &&
            Boolean(selected.title || selected.caption || selected.location) && (
              <div className="absolute right-3 bottom-3 left-3 z-30 rounded-2xl border border-zinc-200 bg-white/95 p-3.5 text-left shadow-xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-wider text-blue-600 uppercase">
                    {sourceLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowInfo(false)}
                    className="text-zinc-400 hover:text-zinc-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {selected.title && (
                  <p className="mt-1 text-[14.5px] font-bold text-zinc-950">
                    {selected.title}
                  </p>
                )}
                {selected.caption && (
                  <p className="mt-0.5 text-[12px] text-zinc-600">
                    {selected.caption}
                  </p>
                )}
                <div className="mt-2 flex items-center justify-between border-t border-zinc-100 pt-2 text-[11px] text-zinc-500">
                  <span>{selected.location}</span>
                  <span>{selected.date}</span>
                </div>
              </div>
            )}
        </div>

        {/* Bottom Filmstrip & Favorite Action */}
        <div
          className={`z-20 space-y-2.5 px-3 pt-2 transition-opacity duration-200 ${
            hideChrome ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          {filtered.length > 1 && (
            <div className="no-scrollbar flex justify-center gap-1.5 overflow-x-auto px-2 py-1">
              {filtered.map((item) => {
                const active = item.id === selected.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`h-10 w-10 shrink-0 overflow-hidden rounded-lg border-2 transition-transform ${
                      active
                        ? 'scale-105 border-zinc-950'
                        : 'border-transparent opacity-55 hover:opacity-85'
                    }`}
                  >
                    {item.dataUrl ? (
                      <img
                        src={item.dataUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div
                        className="h-full w-full"
                        style={{
                          background: `linear-gradient(145deg, ${item.palette[0]}, ${item.palette[1]}, ${item.palette[2]})`,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between px-3">
            <span className="text-[11.5px] text-zinc-500">
              {selected.location || selected.date}
            </span>
            <button
              type="button"
              onClick={() => onToggleFav(selected.id)}
              aria-label="Favorite photo"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 hover:bg-zinc-200"
            >
              <Heart
                className={`h-5 w-5 ${
                  selected.favorite ? 'fill-red-500 text-red-500' : 'text-zinc-800'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const allCover = sortedLibraryPhotos[0];
  const camCover = cameraPhotos[0];
  const favCover = favoritePhotos[0];

  const recentsSubtitle =
    allGroups.length > 1
      ? `${parsePhotoDateInfo(sortedLibraryPhotos[sortedLibraryPhotos.length - 1]?.date ?? '', monthLabel).monthShort} – ${parsePhotoDateInfo(sortedLibraryPhotos[0]?.date ?? '', monthLabel).monthShort} 2026`
      : monthLabel;

  const renderGrid = (items: PhotoItem[], emptyKind?: 'camera' | 'favorites') => {
    if (items.length === 0) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500">
            {emptyKind === 'camera' ? (
              <CameraIcon className="h-7 w-7" />
            ) : (
              <ImageIcon className="h-7 w-7" />
            )}
          </div>
          <p className="mt-3 text-[15px] font-semibold text-zinc-900">
            {emptyKind === 'camera'
              ? 'No camera snapshots yet'
              : emptyKind === 'favorites'
              ? 'No favorite photos'
              : 'No photos yet'}
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-500">
            {emptyKind === 'camera'
              ? 'Take a photo in the Camera app to view it here in your Camera Roll.'
              : emptyKind === 'favorites'
              ? 'Tap the heart inside any photo to bookmark it here.'
              : 'Your photo library is empty.'}
          </p>
          {emptyKind === 'camera' && onOpenCamera && (
            <button
              type="button"
              onClick={onOpenCamera}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-4 py-2 text-[13px] font-semibold text-white hover:bg-zinc-800"
            >
              <CameraIcon className="h-4 w-4" />
              <span>Open Camera</span>
            </button>
          )}
        </div>
      );
    }

    const { groups } = groupPhotosByMonth(items, monthLabel);

    return (
      <div className="no-scrollbar flex-1 overflow-y-auto pb-28">
        {groups.map((group) => (
          <div key={group.monthTitle} className="mb-3 last:mb-0">
            <h2 className="px-4 pt-3 pb-2 text-[17px] font-bold tracking-tight text-zinc-950">
              {group.monthTitle}
            </h2>
            <div className="grid grid-cols-3 gap-[2px]">
              {group.items.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(photo.id);
                    setHideChrome(false);
                    setShowInfo(false);
                  }}
                  className="relative aspect-square overflow-hidden bg-zinc-100 transition-opacity active:opacity-80"
                >
                  {photo.dataUrl ? (
                    <img
                      src={photo.dataUrl}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-end p-2 text-left"
                      style={{
                        background: `linear-gradient(145deg, ${photo.palette[0]}, ${photo.palette[1]}, ${photo.palette[2]})`,
                      }}
                    >
                      <span className="truncate text-[10px] font-semibold text-white/95">
                        {photo.title}
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const collectionTitle =
    collectionFilter === 'camera'
      ? 'Camera Roll'
      : collectionFilter === 'favorites'
      ? 'Favorites'
      : collectionFilter === 'all'
      ? 'All Photos'
      : 'Collections';

  return (
    <div className="relative flex h-full flex-col bg-white pt-[90px] text-[#0f1419]">
      {/* Header */}
      <div className="px-4 pb-2">
        {bottomTab === 'collections' && collectionFilter ? (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setCollectionFilter(null)}
              className="inline-flex items-center gap-1 text-[14px] font-semibold text-blue-600"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Collections</span>
            </button>
            <h1 className="truncate text-[17px] font-bold tracking-tight text-zinc-950">
              {collectionTitle}
            </h1>
            <span className="text-[12px] text-zinc-500 tabular-nums">
              {filtered.length}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-[30px] leading-none font-bold tracking-tight text-black">
              {bottomTab === 'library' ? 'Library' : 'Collections'}
            </h1>
            {bottomTab === 'collections' && onOpenCamera && (
              <button
                type="button"
                onClick={onOpenCamera}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-[12px] font-semibold text-zinc-900 hover:bg-zinc-200"
              >
                <CameraIcon className="h-3.5 w-3.5 text-zinc-700" />
                <span>Camera</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Content */}
      {bottomTab === 'library' ? (
        renderGrid(photos)
      ) : collectionFilter ? (
        renderGrid(
          filtered,
          collectionFilter === 'camera'
            ? 'camera'
            : collectionFilter === 'favorites'
            ? 'favorites'
            : undefined
        )
      ) : (
        <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 pt-2 pb-28">
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                {
                  id: 'all',
                  title: 'Recents',
                  count: sortedLibraryPhotos.length,
                  cover: allCover,
                  subtitle: recentsSubtitle,
                },
                {
                  id: 'camera',
                  title: 'Camera Roll',
                  count: cameraPhotos.length,
                  cover: camCover,
                  subtitle: 'Captured on device',
                },
                {
                  id: 'favorites',
                  title: 'Favorites',
                  count: favoritePhotos.length,
                  cover: favCover,
                  subtitle: 'Bookmarked items',
                },
              ] as const
            ).map((album) => (
              <button
                key={album.id}
                type="button"
                onClick={() => setCollectionFilter(album.id)}
                className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-50 text-left transition-transform active:scale-[0.98]"
              >
                <div className="aspect-square w-full overflow-hidden bg-zinc-200">
                  {album.cover?.dataUrl ? (
                    <img
                      src={album.cover.dataUrl}
                      alt={album.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : album.cover ? (
                    <div
                      className="h-full w-full"
                      style={{
                        background: `linear-gradient(145deg, ${album.cover.palette[0]}, ${album.cover.palette[1]}, ${album.cover.palette[2]})`,
                      }}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-400">
                      {album.id === 'camera' ? (
                        <CameraIcon className="h-7 w-7" />
                      ) : album.id === 'favorites' ? (
                        <Heart className="h-7 w-7" />
                      ) : (
                        <ImageIcon className="h-7 w-7" />
                      )}
                    </div>
                  )}
                </div>
                <div className="p-2.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[13.5px] font-semibold text-zinc-950">
                      {album.title}
                    </span>
                    <span className="text-[12px] font-medium text-zinc-500 tabular-nums">
                      {album.count}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                    {album.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Floating Frosted Glass Bottom Pill (Library | Collections) */}
      <div className="pointer-events-none absolute right-4 bottom-7 left-4 z-20 flex justify-center">
        <div className="pointer-events-auto grid w-full max-w-[330px] grid-cols-2 rounded-full border border-white/75 bg-white/75 p-1 shadow-[0_8px_28px_rgba(0,0,0,0.16)] backdrop-blur-2xl">
          <button
            type="button"
            onClick={() => {
              setBottomTab('library');
              setCollectionFilter(null);
            }}
            className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-[12.5px] transition-colors ${
              bottomTab === 'library'
                ? 'bg-black/[0.08] font-semibold text-zinc-950'
                : 'font-medium text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            <span>Library</span>
          </button>
          <button
            type="button"
            onClick={() => setBottomTab('collections')}
            className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-[12.5px] transition-colors ${
              bottomTab === 'collections'
                ? 'bg-black/[0.08] font-semibold text-zinc-950'
                : 'font-medium text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Collections</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 2. MAIL ---------------- */
function formatMailAudioTime(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const MailApp: React.FC<{
  mails: MailItem[];
  scriptedCompose?: MailScriptedCompose | null;
  autoStartScripted?: boolean;
  repliedMailIds?: string[];
  savedAudioRecordingIds?: string[];
  completedAudioMailIds?: string[];
  onReadMail: (id: string) => void;
  onCloseMail?: (id: string) => void;
  onSendMail: (to: string, subject: string, body: string) => void;
  onCompleteScriptedMail?: (compose: MailScriptedCompose) => void;
  onQuickReplyMail?: (mailId: string) => void;
  onOpenAudioAttachment?: (mailId: string, recording: VoiceRecordingItem) => void;
}> = ({
  mails,
  scriptedCompose = null,
  autoStartScripted = false,
  repliedMailIds = [],
  savedAudioRecordingIds = [],
  completedAudioMailIds = [],
  onReadMail,
  onCloseMail,
  onSendMail,
  onCompleteScriptedMail,
  onQuickReplyMail,
  onOpenAudioAttachment,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [typedIndex, setTypedIndex] = useState(0);
  const completedComposeRef = useRef<string | null>(null);

  useEffect(() => {
    setTypedIndex(0);
    completedComposeRef.current = null;
  }, [scriptedCompose?.id]);

  useEffect(() => {
    if (!scriptedCompose || !autoStartScripted) return;
    if (typedIndex >= scriptedCompose.body.length) {
      if (completedComposeRef.current === scriptedCompose.id) return;
      const doneTimer = setTimeout(() => {
        if (completedComposeRef.current === scriptedCompose.id) return;
        completedComposeRef.current = scriptedCompose.id;
        onCompleteScriptedMail?.(scriptedCompose);
      }, 1100);
      return () => clearTimeout(doneTimer);
    }

    const stepDelay = typedIndex === 0 ? 450 : 18;
    const typeTimer = setTimeout(() => {
      setTypedIndex((prev) => Math.min(scriptedCompose.body.length, prev + 1));
    }, stepDelay);
    return () => clearTimeout(typeTimer);
  }, [scriptedCompose, autoStartScripted, typedIndex, onCompleteScriptedMail]);

  const selected = mails.find((m) => m.id === selectedId) ?? null;

  if (scriptedCompose) {
    const visibleBody = scriptedCompose.body.slice(0, typedIndex);
    const isTyping = typedIndex < scriptedCompose.body.length;
    const triggerSend = () => {
      if (completedComposeRef.current === scriptedCompose.id) return;
      completedComposeRef.current = scriptedCompose.id;
      onCompleteScriptedMail?.(scriptedCompose);
    };

    return (
      <div className="flex h-full flex-col bg-[#0c0c0e] pt-[90px] pb-6 text-white">
        <div className="flex items-center justify-between border-b border-white/10 px-4 pb-3">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-sky-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
            {isTyping ? 'Composing...' : 'Sending...'}
          </span>
          <span className="text-[15px] font-semibold">New Message</span>
          <button
            type="button"
            onClick={triggerSend}
            className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-blue-400 hover:text-blue-300"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{isTyping ? 'Skip & Send' : 'Send'}</span>
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
          <div className="border-b border-white/10 pb-2 text-[13.5px]">
            <span className="text-zinc-500">To: </span>
            <span className="font-medium text-sky-300">{scriptedCompose.to}</span>
          </div>
          <div className="border-b border-white/10 pb-2 text-[13.5px]">
            <span className="text-zinc-500">Subject: </span>
            <span className="font-semibold text-white">{scriptedCompose.subject}</span>
          </div>
          <div className="flex-1 whitespace-pre-line text-[13.5px] leading-relaxed text-zinc-200">
            <span>{visibleBody}</span>
            {isTyping && (
              <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-sky-400 align-middle" />
            )}
          </div>
        </div>
      </div>
    );
  }

  if (composing) {
    return (
      <div className="flex h-full flex-col bg-[#0c0c0e] pt-[90px] pb-6 text-white">
        <div className="flex items-center justify-between border-b border-white/10 px-4 pb-3">
          <button
            type="button"
            onClick={() => setComposing(false)}
            className="text-[14px] text-blue-400"
          >
            Cancel
          </button>
          <span className="text-[15px] font-semibold">New Message</span>
          <button
            type="button"
            onClick={() => {
              if (!subject.trim()) return;
              onSendMail(to, subject.trim(), body.trim());
              setComposing(false);
              setSubject('');
              setBody('');
            }}
            className="text-[14px] font-semibold text-blue-400"
          >
            Send
          </button>
        </div>
        <div className="flex-1 space-y-3 p-4">
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="To"
            className="w-full border-b border-white/10 bg-transparent pb-2 text-[14px] outline-none"
          />
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="w-full border-b border-white/10 bg-transparent pb-2 text-[14px] outline-none"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your email..."
            rows={10}
            className="w-full resize-none bg-transparent text-[14px] outline-none placeholder:text-zinc-500"
          />
        </div>
      </div>
    );
  }

  if (selected) {
    const attachment = selected.audioAttachment;
    const isAudioCompleted = completedAudioMailIds.includes(selected.id);
    const isAudioSaved = attachment
      ? savedAudioRecordingIds.includes(attachment.id)
      : false;
    const hasReplied = repliedMailIds.includes(selected.id);

    return (
      <div className="flex h-full flex-col bg-[#0c0c0e] pt-[90px] pb-6 text-white">
        <div className="flex items-center justify-between border-b border-white/10 px-3 pb-3">
          <button
            type="button"
            onClick={() => {
              onCloseMail?.(selected.id);
              setSelectedId(null);
            }}
            className="inline-flex items-center gap-1 text-[14px] font-medium text-blue-400"
          >
            <ChevronLeft className="h-5 w-5" />
            <span>Inbox</span>
          </button>
          <span className="text-[12px] text-zinc-400">{selected.time}</span>
        </div>
        <div className="no-scrollbar flex-1 overflow-y-auto p-4">
          <h2 className="text-[19px] font-bold">{selected.subject}</h2>
          <p className="mt-1 text-[13px] text-zinc-400">
            From: <span className="text-white">{selected.from}</span> ({selected.email})
          </p>
          <div className="mt-5 whitespace-pre-line text-[14.5px] leading-relaxed text-zinc-200">
            {selected.body}
          </div>

          {selected.quickReplyLabel && (
            <div className="mt-5 border-t border-white/10 pt-4">
              {hasReplied ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-[12.5px] font-medium text-emerald-300">
                  Reply sent
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onQuickReplyMail?.(selected.id)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-blue-500 active:scale-[0.99]"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>{selected.quickReplyLabel}</span>
                </button>
              )}
            </div>
          )}

          {attachment && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => onOpenAudioAttachment?.(selected.id, attachment)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#13151d] p-4 text-left transition-colors hover:border-red-500/40 hover:bg-[#181b25] active:scale-[0.99]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                    <Mic className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-white">
                      {attachment.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-zinc-400">
                      Voice File · {formatMailAudioTime(attachment.durationSeconds)} ·{' '}
                      {isAudioCompleted
                        ? 'Statement Heard'
                        : isAudioSaved
                        ? 'Saved to Voice Memos'
                        : 'Tap to open in Voice Memos'}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-red-400">
                  <span>{isAudioCompleted ? 'Listen' : 'Open'}</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </button>
              {(isAudioSaved || isAudioCompleted) && (
                <p className="mt-2 px-1 text-[11.5px] font-medium text-emerald-400">
                  Saved to Voice Memos files ✓
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#0c0c0e] pt-[90px] pb-6 text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-4 pb-3">
        <h1 className="text-[28px] font-bold">Inbox</h1>
        <button
          type="button"
          onClick={() => setComposing(true)}
          aria-label="Compose Email"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/20 text-blue-400"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
      <div className="no-scrollbar flex-1 divide-y divide-white/10 overflow-y-auto">
        {mails.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <p className="text-[15px] font-semibold text-zinc-200">Inbox is empty</p>
            <p className="mt-1 text-[12.5px] text-zinc-500">
              Tap + above to compose a new email.
            </p>
          </div>
        ) : (
          mails.map((mail) => (
            <button
              key={mail.id}
              type="button"
              onClick={() => {
                onReadMail(mail.id);
                setSelectedId(mail.id);
              }}
              className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-white/5"
            >
              <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-transparent">
                {mail.unread && <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[15px] font-semibold">{mail.from}</span>
                  <span className="shrink-0 text-[12px] text-zinc-400">{mail.time}</span>
                </div>
                <p className="truncate text-[13.5px] font-medium text-zinc-200">
                  {mail.subject}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[12.5px] text-zinc-400">
                  {mail.preview}
                </p>
                {mail.audioAttachment && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[11px] font-medium text-red-300">
                    <Mic className="h-3 w-3 shrink-0" />
                    <span>Voice File Attached</span>
                  </div>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

/* ---------------- 3. WEATHER ---------------- */
function mapWeatherCode(code: number): {
  condition: string;
  icon: 'sun' | 'cloud' | 'rain';
} {
  if (code === 0) return { condition: 'Clear Sky', icon: 'sun' };
  if (code === 1) return { condition: 'Mainly Clear', icon: 'sun' };
  if (code === 2) return { condition: 'Partly Cloudy', icon: 'cloud' };
  if (code === 3) return { condition: 'Overcast', icon: 'cloud' };
  if (code === 45 || code === 48) return { condition: 'Foggy', icon: 'cloud' };
  if (code >= 51 && code <= 57) return { condition: 'Drizzle', icon: 'rain' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { condition: 'Rain', icon: 'rain' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { condition: 'Snow', icon: 'cloud' };
  }
  if (code >= 95) return { condition: 'Thunderstorm', icon: 'rain' };
  return { condition: 'Partly Cloudy', icon: 'cloud' };
}

interface OpenMeteoLocationPayload {
  current?: {
    time?: string;
    temperature_2m?: number;
    weather_code?: number;
  };
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    weather_code?: number[];
  };
  daily?: {
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
  };
}

export const WeatherApp: React.FC<{
  selectedCity: WeatherCity | null;
  tempUnit: 'C' | 'F';
  onSelectCity: (city: WeatherCity | null) => void;
  onToggleUnit: () => void;
}> = ({ selectedCity, tempUnit, onSelectCity, onToggleUnit }) => {
  const [cities, setCities] = useState<WeatherCity[]>(AVAILABLE_WEATHER_CITIES);

  useEffect(() => {
    const controller = new AbortController();
    const url =
      'https://api.open-meteo.com/v1/forecast?latitude=52.52,48.8566,37.5665&longitude=13.405,2.3522,126.978&current=temperature_2m,weather_code&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2';

    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Weather fetch failed'))))
      .then((payload: OpenMeteoLocationPayload[] | OpenMeteoLocationPayload) => {
        const list = Array.isArray(payload) ? payload : [payload];
        setCities(
          AVAILABLE_WEATHER_CITIES.map((fallback, idx) => {
            const item = list[idx];
            if (!item?.current || typeof item.current.temperature_2m !== 'number') {
              return fallback;
            }
            const currentCode = item.current.weather_code ?? 2;
            const currentMeta = mapWeatherCode(currentCode);
            const currentTemp = Math.round(item.current.temperature_2m);

            const times = item.hourly?.time ?? [];
            const temps = item.hourly?.temperature_2m ?? [];
            const codes = item.hourly?.weather_code ?? [];
            const currentHourPrefix = (item.current.time ?? '').slice(0, 13);
            const foundIdx = currentHourPrefix
              ? times.findIndex((t) => t.slice(0, 13) >= currentHourPrefix)
              : -1;
            const baseIdx = foundIdx >= 0 ? foundIdx : 0;

            const hourlySlots: WeatherCity['hourly'] = [
              { time: 'Now', tempC: currentTemp, icon: currentMeta.icon },
            ];
            for (const offset of [2, 4, 6, 8]) {
              const targetIdx = baseIdx + offset;
              if (targetIdx < times.length && typeof temps[targetIdx] === 'number') {
                hourlySlots.push({
                  time: times[targetIdx].slice(11, 16),
                  tempC: Math.round(temps[targetIdx]),
                  icon: mapWeatherCode(codes[targetIdx] ?? currentCode).icon,
                });
              }
            }

            const highC =
              typeof item.daily?.temperature_2m_max?.[0] === 'number'
                ? Math.round(item.daily.temperature_2m_max[0])
                : fallback.highC;
            const lowC =
              typeof item.daily?.temperature_2m_min?.[0] === 'number'
                ? Math.round(item.daily.temperature_2m_min[0])
                : fallback.lowC;

            return {
              ...fallback,
              tempC: currentTemp,
              condition: currentMeta.condition,
              highC,
              lowC,
              hourly: hourlySlots.length >= 2 ? hourlySlots : fallback.hourly,
            };
          })
        );
      })
      .catch(() => {
        // Keep fallback weather data when offline or aborted
      });

    return () => controller.abort();
  }, []);

  const activeCity = selectedCity
    ? cities.find((c) => c.id === selectedCity.id) ?? selectedCity
    : null;

  const formatTemp = (c: number) =>
    tempUnit === 'F' ? Math.round((c * 9) / 5 + 32) : c;

  return (
    <div
      className="no-scrollbar flex h-full flex-col overflow-y-auto px-4 pt-[90px] pb-8 text-white"
      style={{
        background: 'linear-gradient(180deg, #1d4e89 0%, #3d72b4 55%, #162e52 100%)',
      }}
    >
      <div className="flex items-center justify-between">
        <h1 className="text-[26px] font-bold">Weather</h1>
        <button
          type="button"
          onClick={onToggleUnit}
          className="rounded-full bg-white/15 px-3 py-1 text-[13px] font-semibold"
        >
          °{tempUnit}
        </button>
      </div>

      {activeCity ? (
        <div className="mt-5 rounded-[24px] border border-white/15 bg-white/10 p-5 backdrop-blur-xl">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[22px] font-semibold">{activeCity.name}</p>
              <p className="text-[14px] text-white/80">{activeCity.condition}</p>
            </div>
            <button
              type="button"
              onClick={() => onSelectCity(null)}
              className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] text-white/80"
            >
              Clear Widget
            </button>
          </div>
          <div className="mt-3 text-[54px] font-light leading-none tabular-nums">
            {formatTemp(activeCity.tempC)}°
          </div>
          <p className="mt-2 text-[13px] text-white/80 tabular-nums">
            H:{formatTemp(activeCity.highC)}° · L:{formatTemp(activeCity.lowC)}°
          </p>

          <div className="mt-5 grid grid-cols-5 gap-2 border-t border-white/15 pt-4 text-center">
            {activeCity.hourly.map((h) => (
              <div key={h.time} className="flex flex-col items-center gap-1.5 text-[12px]">
                <span className="text-white/75">{h.time}</span>
                {h.icon === 'sun' ? (
                  <Sun className="h-4 w-4 text-amber-300" />
                ) : h.icon === 'rain' ? (
                  <CloudRain className="h-4 w-4 text-sky-200" />
                ) : (
                  <Cloud className="h-4 w-4 text-white" />
                )}
                <span className="font-semibold tabular-nums">
                  {formatTemp(h.tempC)}°
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-[24px] border border-white/15 bg-white/10 p-5 text-center backdrop-blur-xl">
          <Cloud className="mx-auto h-9 w-9 text-white/80" />
          <p className="mt-2 text-[15px] font-semibold">No forecast added</p>
          <p className="mt-1 text-[12.5px] text-white/75">
            Tap a city below to display live weather on the Home Screen widget.
          </p>
        </div>
      )}

      <p className="mt-6 mb-2 text-[12px] font-semibold tracking-wide text-white/70">
        SELECT LOCATION
      </p>
      <div className="space-y-2.5">
        {cities.map((city) => {
          const active = activeCity?.id === city.id;
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => onSelectCity(city)}
              className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-colors ${
                active
                  ? 'border-white bg-white/25'
                  : 'border-white/10 bg-black/20 hover:bg-black/30'
              }`}
            >
              <div>
                <p className="text-[16px] font-semibold">{city.name}</p>
                <p className="text-[12.5px] text-white/75">{city.condition}</p>
              </div>
              <span className="text-[28px] font-light tabular-nums">
                {formatTemp(city.tempC)}°
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- 4. CALENDAR ---------------- */
export const CalendarApp: React.FC<{
  events: CalendarEvent[];
  onAddEvent: (day: number, title: string, time: string, location: string, month?: 'oct' | 'nov' | 'dec') => void;
  currentDay?: number;
}> = ({ events, onAddEvent, currentDay }) => {
  const now = new Date();
  const todayDay = currentDay ?? now.getDate();
  const [activeMonth, setActiveMonth] = useState<'oct' | 'nov' | 'dec'>('oct');
  const [selectedDay, setSelectedDay] = useState(todayDay);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('18:00');

  useEffect(() => {
    setSelectedDay(todayDay);
  }, [todayDay]);

  const monthNames = { oct: 'October', nov: 'November', dec: 'December' } as const;
  const monthShort = { oct: 'Oct', nov: 'Nov', dec: 'Dec' } as const;
  const monthEvents = events.filter((e) => (e.month ?? 'oct') === activeMonth);
  const dayEvents = monthEvents.filter((e) => e.day === selectedDay);
  const leadingEmptySlots = activeMonth === 'dec' ? 2 : activeMonth === 'nov' ? 0 : 4;
  const daysInMonth = activeMonth === 'nov' ? 30 : 31;

  return (
    <div className="flex h-full flex-col bg-[#111114] pt-[90px] pb-6 text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-4 pb-3">
        <div>
          <div className="flex items-center gap-1.5">
            {(['oct', 'nov', 'dec'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setActiveMonth(m)}
                className={`rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase transition-colors ${
                  activeMonth === m
                    ? 'bg-[#ff453a]/20 text-[#ff453a]'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {monthShort[m]} 2026
              </button>
            ))}
          </div>
          <h1 className="mt-0.5 text-[24px] font-bold">Calendar</h1>
        </div>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff453a]/20 text-[#ff453a]"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {/* Month Grid */}
      <div className="px-4 pt-3">
        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-zinc-500">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-center text-[14px] tabular-nums">
          {Array.from({ length: leadingEmptySlots }).map((_, i) => (
            <span key={`empty-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const hasEvent = monthEvents.some((e) => e.day === day);
            const isSelected = selectedDay === day;
            const isToday = day === todayDay;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className="relative mx-auto flex h-9 w-9 flex-col items-center justify-center rounded-full"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full font-medium ${
                    isSelected
                      ? 'bg-[#ff453a] text-white'
                      : isToday
                        ? 'text-[#ff453a]'
                        : 'text-white'
                  }`}
                >
                  {day}
                </span>
                {hasEvent && !isSelected && (
                  <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-zinc-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {adding && (
        <div className="mx-4 mt-3 space-y-2 rounded-2xl bg-[#1c1c1e] p-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title"
            className="w-full rounded-lg bg-black/40 px-3 py-2 text-[13px] outline-none"
          />
          <div className="flex gap-2">
            <input
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="Time"
              className="w-24 rounded-lg bg-black/40 px-3 py-2 text-[13px] outline-none tabular-nums"
            />
            <button
              type="button"
              onClick={() => {
                if (!title.trim()) return;
                onAddEvent(selectedDay, title.trim(), time, 'Added on device', activeMonth);
                setTitle('');
                setAdding(false);
              }}
              className="flex-1 rounded-lg bg-[#ff453a] py-2 text-[13px] font-semibold"
            >
              Add to {monthShort[activeMonth]} {selectedDay}
            </button>
          </div>
        </div>
      )}

      <div className="no-scrollbar mt-4 flex-1 space-y-2.5 overflow-y-auto px-4">
        <p className="text-[12px] font-semibold text-zinc-400">
          {monthNames[activeMonth]} {selectedDay}
        </p>
        {dayEvents.length === 0 ? (
          <p className="text-[13.5px] text-zinc-500">No events scheduled.</p>
        ) : (
          dayEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex items-center justify-between rounded-2xl bg-[#1c1c1e] px-4 py-3"
            >
              <div>
                <p className="text-[14.5px] font-semibold">{ev.title}</p>
                <p className="text-[12px] text-zinc-400">{ev.location}</p>
              </div>
              <span
                className="text-[13px] font-semibold tabular-nums"
                style={{ color: ev.color }}
              >
                {ev.time}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* ---------------- 5. NOTES ---------------- */
function renderNoteInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={idx} className="font-bold text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function isNoteSectionOrDayHeading(rawLine: string): boolean {
  const line = rawLine.trim();
  if (!line) return false;
  if (line.startsWith('**') && line.endsWith('**') && line.indexOf('**', 2) === line.length - 2) {
    return true;
  }
  const stripped = line.replace(/\*\*/g, '').trim();
  if (/^(?:Day\s+\d+|Chapter\s+\d+)\b/i.test(stripped) && !stripped.startsWith('-')) {
    return true;
  }
  if (/^[A-Z][A-Za-z0-9\s/()'’&-]{1,50}:$/.test(stripped) && !/^(?:Cause|Name|Age|Status|Time|Date):/i.test(stripped)) {
    return true;
  }
  // All-caps header (allowing parenthetical date/age hints like (Sept 20 · ...))
  const withoutParens = stripped.replace(/\([^)]*\)/g, '').trim();
  const letters = withoutParens.replace(/[^A-Za-z]/g, '');
  if (letters.length >= 4 && letters === letters.toUpperCase() && !stripped.startsWith('-')) {
    return true;
  }
  return false;
}

function renderFormattedNoteLine(rawLine: string, lineIdx: number): React.ReactNode {
  const line = rawLine.trim();
  if (!line) return null;

  if (isNoteSectionOrDayHeading(line)) {
    const clean = line.replace(/^\*\*(.*)\*\*$/, '$1');
    return (
      <p
        key={lineIdx}
        className="text-[15.5px] font-bold leading-snug tracking-tight text-white"
      >
        {renderNoteInlineBold(clean)}
      </p>
    );
  }

  if (line.startsWith('- ')) {
    const content = line.slice(2).trim();
    const labelMatch = content.match(/^([^:—]+?:\s*)(.+)$/);
    return (
      <div
        key={lineIdx}
        className="flex items-start gap-2.5 pl-0.5 text-[14.5px] leading-[1.7] text-zinc-200"
      >
        <span className="mt-[2px] text-[#ffd60a]/85">•</span>
        <span className="flex-1">
          {labelMatch ? (
            <>
              <span className="font-semibold text-white">{renderNoteInlineBold(labelMatch[1])}</span>
              {renderNoteInlineBold(labelMatch[2])}
            </>
          ) : (
            renderNoteInlineBold(content)
          )}
        </span>
      </div>
    );
  }

  const fieldMatch = line.match(
    /^((?:Cause\s*\/\s*Status|Cause of death|Name|Age|Status|Location|Witness|Outcome|Update)\s*:\s*)(.+)$/i
  );
  if (fieldMatch) {
    return (
      <p key={lineIdx} className="text-[14.5px] leading-[1.7] text-zinc-300">
        <span className="font-semibold text-zinc-100">{fieldMatch[1]}</span>
        {renderNoteInlineBold(fieldMatch[2])}
      </p>
    );
  }

  return (
    <p key={lineIdx} className="text-[14.5px] leading-[1.7] text-zinc-200">
      {renderNoteInlineBold(line)}
    </p>
  );
}

export const NotesApp: React.FC<{
  notes: NoteItem[];
  readOnly?: boolean;
  soundMuted?: boolean;
  onSaveNote: (note: NoteItem) => void;
  onCreateNote: () => NoteItem;
  onDeleteNote: (id: string) => void;
}> = ({
  notes,
  readOnly = false,
  soundMuted = false,
  onSaveNote,
  onCreateNote,
  onDeleteNote,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [query, setQuery] = useState('');
  const detailScrollRef = useRef<HTMLDivElement>(null);

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.body.toLowerCase().includes(query.toLowerCase())
  );

  const editingNote = notes.find((n) => n.id === editingId) ?? null;

  useEffect(() => {
    if (editingId && detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [editingId]);

  if (editingNote) {
    const paragraphs = (editingNote.body || '')
      .replace(/\r\n/g, '\n')
      .split(/\n\s*\n+/)
      .map((block) => block.split('\n').filter((l) => l.trim().length > 0))
      .filter((lines) => lines.length > 0);

    const orderedNotes = filtered.some((n) => n.id === editingNote.id)
      ? filtered
      : notes;
    const currentIndex = orderedNotes.findIndex((n) => n.id === editingNote.id);
    // notes are sorted newest-chapter-first, so index + 1 is earlier (anterior)
    // and index - 1 is later (sucessor)
    const prevNote =
      currentIndex >= 0 && currentIndex < orderedNotes.length - 1
        ? orderedNotes[currentIndex + 1]
        : null;
    const nextNote = currentIndex > 0 ? orderedNotes[currentIndex - 1] : null;
    const chronologicalPos =
      currentIndex >= 0 ? orderedNotes.length - currentIndex : 1;

    return (
      <div className="flex h-full flex-col bg-[#121214] pt-[90px] pb-6 text-white">
        <div className="flex items-center justify-between border-b border-white/10 px-4 pb-3">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setIsEditingContent(false);
            }}
            className="inline-flex items-center gap-1 text-[14px] font-medium text-[#ffd60a]"
          >
            <ChevronLeft className="h-5 w-5" />
            <span>Notes</span>
          </button>
          {!readOnly && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsEditingContent((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full bg-[#ffd60a]/15 px-3 py-1 text-[12.5px] font-semibold text-[#ffd60a] transition-colors hover:bg-[#ffd60a]/25"
              >
                {isEditingContent ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Done</span>
                  </>
                ) : (
                  <>
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteNote(editingNote.id);
                  setEditingId(null);
                  setIsEditingContent(false);
                }}
                className="text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {isEditingContent && !readOnly ? (
          <div className="flex flex-1 flex-col p-4">
            <input
              value={editingNote.title}
              onChange={(e) => {
                onSaveNote({ ...editingNote, title: e.target.value, updatedAt: 'Just now' });
              }}
              placeholder="Title"
              className="bg-transparent text-[22px] font-bold text-white outline-none"
            />
            <textarea
              value={editingNote.body}
              onChange={(e) => {
                onSaveNote({ ...editingNote, body: e.target.value, updatedAt: 'Just now' });
              }}
              placeholder="Start typing..."
              className="mt-3 flex-1 resize-none bg-transparent text-[15px] leading-[1.7] text-zinc-200 outline-none"
            />
          </div>
        ) : (
          <>
            <div
              ref={detailScrollRef}
              className="no-scrollbar flex-1 overflow-y-auto px-5 pt-4 pb-6"
            >
              <h2 className="text-[22px] font-bold leading-snug tracking-tight text-white">
                {editingNote.title || 'Untitled Note'}
              </h2>
              {editingNote.updatedAt && (
                <p className="mt-1 text-[12px] font-medium text-[#ffd60a]/80">
                  {editingNote.updatedAt}
                </p>
              )}
              <div className="mt-3.5 border-t border-white/10 pt-4">
                {paragraphs.length === 0 ? (
                  <p className="text-[14px] italic text-zinc-500">Empty note</p>
                ) : (
                  <div className="space-y-5">
                    {paragraphs.map((lines, pIdx) => (
                      <div key={pIdx} className="space-y-2">
                        {lines.map((line, lIdx) => renderFormattedNoteLine(line, lIdx))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {orderedNotes.length > 1 && (
              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/10 bg-[#121214] px-4 pt-2.5 pb-1">
                <button
                  type="button"
                  disabled={!prevNote}
                  onClick={() => {
                    if (!prevNote) return;
                    if (!soundMuted) playPageTurnSound('prev');
                    setIsEditingContent(false);
                    setEditingId(prevNote.id);
                  }}
                  aria-label="Previous note"
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-white/10 bg-[#1c1c1e] px-3 text-[12.5px] font-semibold whitespace-nowrap text-[#ffd60a] transition-colors hover:bg-[#262629] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0" />
                  <span>Previous</span>
                </button>

                <span className="text-[11.5px] font-medium text-zinc-400 tabular-nums">
                  {chronologicalPos} / {orderedNotes.length}
                </span>

                <button
                  type="button"
                  disabled={!nextNote}
                  onClick={() => {
                    if (!nextNote) return;
                    if (!soundMuted) playPageTurnSound('next');
                    setIsEditingContent(false);
                    setEditingId(nextNote.id);
                  }}
                  aria-label="Next note"
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-white/10 bg-[#1c1c1e] px-3 text-[12.5px] font-semibold whitespace-nowrap text-[#ffd60a] transition-colors hover:bg-[#262629] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#121214] px-4 pt-[90px] pb-6 text-white">
      <div className="flex items-center justify-between">
        <h1 className="text-[30px] font-bold">Notes</h1>
        {!readOnly && (
          <button
            type="button"
            onClick={() => {
              const created = onCreateNote();
              setEditingId(created.id);
              setIsEditingContent(true);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ffd60a]/20 text-[#ffd60a]"
          >
            <Plus className="h-5 w-5" />
          </button>
        )}
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#1c1c1e] px-3 py-2">
        <Search className="h-4 w-4 text-zinc-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes"
          className="w-full bg-transparent text-[14px] outline-none placeholder:text-zinc-500"
        />
      </div>
      <div className="no-scrollbar mt-4 flex-1 space-y-3 overflow-y-auto pb-2">
        {filtered.map((note) => (
          <button
            key={note.id}
            type="button"
            onClick={() => {
              setEditingId(note.id);
              setIsEditingContent(false);
            }}
            className="w-full rounded-2xl bg-[#1c1c1e] p-3.5 text-left transition-colors hover:bg-[#262629]"
          >
            <p className="truncate text-[15px] font-semibold text-white">
              {note.title || 'Untitled Note'}
            </p>
            <p className="mt-1 truncate text-[13px] text-zinc-400">
              {note.updatedAt} · {note.body.replace(/\*\*/g, '').replace(/\n+/g, ' ')}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 6. BERLIN MAPS ---------------- */
const BERLIN_MAPS_EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d155421.59094010905!2d13.259948900977543!3d52.50697116604714!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47a84e373f035901%3A0x42120465b5e3b70!2sBerlim%2C%20Alemanha!5e0!3m2!1spt-BR!2sbr!4v1797440776423!5m2!1spt-BR!2sbr';

export const MapsApp: React.FC<{
  initialFocusPinId?: string | null;
}> = () => {
  return (
    <div className="relative flex h-full flex-col bg-[#111722] pt-[88px] pb-6 text-white">
      <div className="relative flex-1 overflow-hidden bg-[#151d2a]">
        <iframe
          title="Berlim, Alemanha"
          src={BERLIN_MAPS_EMBED_URL}
          className="h-full w-full border-0"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>
  );
};

/* ---------------- 7. CLOCK ---------------- */
function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const utcStr = date.toLocaleString('en-US', { timeZone: 'UTC' });
  const tzStr = date.toLocaleString('en-US', { timeZone });
  return Math.round(
    (new Date(tzStr).getTime() - new Date(utcStr).getTime()) / 60000
  );
}

function getZoneClockInfo(now: Date, timeZone: string, referenceZone: string) {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);

  const seconds = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    second: '2-digit',
  }).format(now);

  const dateFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const refDateFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: referenceZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const zoneDayKey = dateFmt.format(now);
  const refDayKey = refDateFmt.format(now);

  const dayLabel =
    zoneDayKey > refDayKey
      ? 'Tomorrow'
      : zoneDayKey < refDayKey
      ? 'Yesterday'
      : 'Today';

  const offsetMin = getTimeZoneOffsetMinutes(now, timeZone);
  const refOffsetMin = getTimeZoneOffsetMinutes(now, referenceZone);
  const diffHours = Math.round((offsetMin - refOffsetMin) / 60);

  const utcSign = offsetMin >= 0 ? '+' : '-';
  const utcAbsH = Math.floor(Math.abs(offsetMin) / 60);
  const utcLabel = `UTC${utcSign}${utcAbsH}`;

  const diffLabel =
    diffHours === 0
      ? 'Local Reference'
      : `${diffHours > 0 ? `+${diffHours}` : diffHours}HRS vs Berlin`;

  return { time, seconds, dayLabel, utcLabel, diffLabel };
}

export const ClockApp: React.FC<{
  alarms: AlarmItem[];
  onToggleAlarm: (id: string) => void;
}> = ({ alarms, onToggleAlarm }) => {
  const [tab, setTab] = useState<'world' | 'alarm' | 'stopwatch' | 'timer'>('world');
  const [now, setNow] = useState<Date>(() => new Date());
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [timerSec, setTimerSec] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!swRunning) return;
    const id = setInterval(() => setSwMs((v) => v + 50), 50);
    return () => clearInterval(id);
  }, [swRunning]);

  useEffect(() => {
    if (!timerRunning || timerSec <= 0) {
      if (timerSec <= 0) setTimerRunning(false);
      return;
    }
    const id = setInterval(() => setTimerSec((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerSec]);

  const formatSw = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  const berlinInfo = getZoneClockInfo(now, 'Europe/Berlin', 'Europe/Berlin');
  const seoulInfo = getZoneClockInfo(now, 'Asia/Seoul', 'Europe/Berlin');

  return (
    <div className="flex h-full flex-col justify-between bg-black pt-[90px] pb-6 text-white">
      <div className="px-4">
        <h1 className="text-[28px] font-bold">
          {tab === 'world'
            ? 'World Clock'
            : tab === 'alarm'
            ? 'Alarms'
            : tab === 'stopwatch'
            ? 'Stopwatch'
            : 'Timer'}
        </h1>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-3">
        {tab === 'world' && (
          <div className="divide-y divide-white/10">
            {[
              { city: 'Berlin', country: 'Germany', info: berlinInfo },
              { city: 'Seoul', country: 'South Korea', info: seoulInfo },
            ].map((item) => (
              <div
                key={item.city}
                className="flex items-center justify-between py-4"
              >
                <div>
                  <p className="text-[12.5px] font-medium text-zinc-400">
                    {item.info.dayLabel} · {item.info.diffLabel}
                  </p>
                  <p className="mt-0.5 text-[22px] font-semibold leading-tight text-white">
                    {item.city}
                  </p>
                  <p className="text-[11.5px] text-zinc-500">
                    {item.country} · {item.info.utcLabel}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <span className="text-[40px] font-light leading-none text-white">
                    {item.info.time}
                  </span>
                  <span className="ml-1 text-[14px] font-medium text-zinc-500">
                    {item.info.seconds}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'alarm' && (
          <div className="divide-y divide-white/10">
            {alarms.map((alarm) => (
              <div
                key={alarm.id}
                className="flex items-center justify-between py-4"
              >
                <div>
                  <p
                    className={`text-[36px] font-light leading-none tabular-nums ${
                      alarm.enabled ? 'text-white' : 'text-zinc-600'
                    }`}
                  >
                    {alarm.time}
                  </p>
                  <p className="mt-1 text-[13px] text-zinc-400">{alarm.label}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleAlarm(alarm.id)}
                  className={`relative h-[30px] w-[50px] rounded-full transition-colors ${
                    alarm.enabled ? 'bg-[#34c759]' : 'bg-[#39393d]'
                  }`}
                >
                  <span
                    className={`absolute top-[2px] left-[2px] h-[26px] w-[26px] rounded-full bg-white transition-transform ${
                      alarm.enabled ? 'translate-x-[20px]' : ''
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'stopwatch' && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-[48px] font-light tabular-nums">
              {formatSw(swMs)}
            </div>
            <div className="mt-8 flex gap-6">
              <button
                type="button"
                onClick={() => {
                  setSwRunning(false);
                  setSwMs(0);
                }}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800 text-zinc-200"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setSwRunning((r) => !r)}
                className={`flex h-16 w-16 items-center justify-center rounded-full ${
                  swRunning
                    ? 'bg-red-500/25 text-red-400'
                    : 'bg-emerald-500/25 text-emerald-400'
                }`}
              >
                {swRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
            </div>
          </div>
        )}

        {tab === 'timer' && (
          <div className="flex flex-col items-center justify-center py-10">
            <div className="text-[52px] font-light tabular-nums">
              {String(Math.floor(timerSec / 60)).padStart(2, '0')}:
              {String(timerSec % 60).padStart(2, '0')}
            </div>
            <div className="mt-4 flex gap-2">
              {[60, 180, 300].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSec(s);
                  }}
                  className="rounded-full bg-zinc-800 px-3 py-1.5 text-[12px] font-medium"
                >
                  {s / 60}m
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="mt-8 rounded-full bg-amber-500 px-8 py-3 text-[15px] font-semibold text-black"
            >
              {timerRunning ? 'Pause' : 'Start Timer'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Tabs */}
      <div className="flex justify-around border-t border-white/10 pt-3 text-[11px] font-medium">
        {(
          [
            { id: 'world', label: 'World Clock' },
            { id: 'alarm', label: 'Alarm' },
            { id: 'stopwatch', label: 'Stopwatch' },
            { id: 'timer', label: 'Timer' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex flex-col items-center gap-1 ${
              tab === t.id ? 'text-amber-400' : 'text-zinc-500'
            }`}
          >
            {t.id === 'world' ? (
              <Globe className="h-4 w-4" />
            ) : (
              <ClockIcon className="h-4 w-4" />
            )}
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
