const DEFAULT_LABEL_CLASS = 'text-slate-300';

const GROUP_COLOR_FALLBACKS_DARK = [
  '#38bdf8',
  '#fcd34d',
  '#fb923c',
  '#22d3ee',
  '#34d399',
  '#f472b6',
  '#a78bfa',
  '#818cf8',
  '#e879f9',
  '#a3e635',
];

const GROUP_COLOR_FALLBACKS_LIGHT = [
  '#0284c7',
  '#b45309',
  '#ea580c',
  '#0891b2',
  '#059669',
  '#db2777',
  '#7c3aed',
  '#4f46e5',
  '#c026d3',
  '#65a30d',
];

export function getSpeakerColorClass(speaker?: string): string {
  if (!speaker) return 'text-amber-300';
  const s = speaker.trim().replace(/\.$/, '').toLowerCase();
  if (s.includes('audio file')) return 'text-red-300';
  return DEFAULT_LABEL_CLASS;
}

export function getDialogueTextColorClass(_speaker?: string): string {
  return 'text-white';
}

export function getDialogueCardBorderClass(_speaker?: string): string {
  return 'border-white/10 bg-[#14161e]';
}

export function getGroupSenderColor(senderName: string, isLight = false): string {
  const key = senderName.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  const palette = isLight ? GROUP_COLOR_FALLBACKS_LIGHT : GROUP_COLOR_FALLBACKS_DARK;
  return palette[hash % palette.length];
}
