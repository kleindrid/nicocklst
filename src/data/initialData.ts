import {
  AlarmItem,
  CalendarEvent,
  CallLogItem,
  CharacterAccount,
  DirectMessageThread,
  IgPost,
  IgStoryItem,
  JournalEntry,
  MailItem,
  NewsArticle,
  NoteItem,
  PhotoItem,
  SocialPost,
  VoiceRecordingItem,
  WeatherCity,
  WhatsAppChat,
} from '../types/phone';

export const AVAILABLE_WEATHER_CITIES: WeatherCity[] = [
  {
    id: 'berlin',
    name: 'Berlin',
    tempC: 8,
    condition: 'Partly Cloudy',
    highC: 10,
    lowC: 3,
    hourly: [
      { time: 'Now', tempC: 8, icon: 'cloud' },
      { time: '16:00', tempC: 9, icon: 'cloud' },
      { time: '18:00', tempC: 7, icon: 'cloud' },
      { time: '20:00', tempC: 5, icon: 'rain' },
      { time: '22:00', tempC: 4, icon: 'cloud' },
    ],
  },
  {
    id: 'paris',
    name: 'Paris',
    tempC: 10,
    condition: 'Mild & Cloudy',
    highC: 12,
    lowC: 5,
    hourly: [
      { time: 'Now', tempC: 10, icon: 'cloud' },
      { time: '16:00', tempC: 11, icon: 'sun' },
      { time: '18:00', tempC: 9, icon: 'cloud' },
      { time: '20:00', tempC: 8, icon: 'cloud' },
      { time: '22:00', tempC: 6, icon: 'rain' },
    ],
  },
  {
    id: 'seoul',
    name: 'Seoul',
    tempC: 4,
    condition: 'Clear Sky',
    highC: 7,
    lowC: -1,
    hourly: [
      { time: 'Now', tempC: 4, icon: 'sun' },
      { time: '16:00', tempC: 6, icon: 'sun' },
      { time: '18:00', tempC: 3, icon: 'cloud' },
      { time: '20:00', tempC: 1, icon: 'cloud' },
      { time: '22:00', tempC: 0, icon: 'cloud' },
    ],
  },
];

export const DEFAULT_USER_ACCOUNT: CharacterAccount = {
  id: 'me',
  name: 'User',
  xHandle: '@user',
  igHandle: 'user',
  bio: 'Personal device account',
  followers: '0',
  following: '0',
  avatarPalette: ['#1e293b', '#3b82f6'],
};

export const CHARACTER_ACCOUNTS: CharacterAccount[] = [DEFAULT_USER_ACCOUNT];

export const NEWS_ARTICLES: NewsArticle[] = [];

export const DEFAULT_CHATS: WhatsAppChat[] = [];
export const DEFAULT_NOTES: NoteItem[] = [];
export const DEFAULT_PHOTOS: PhotoItem[] = [];
export const DEFAULT_MAILS: MailItem[] = [];
export const DEFAULT_CALENDAR_EVENTS: CalendarEvent[] = [];
export const DEFAULT_JOURNAL_ENTRIES: JournalEntry[] = [];
export const DEFAULT_TWEETS: SocialPost[] = [];
export const DEFAULT_IG_POSTS: IgPost[] = [];
export const DEFAULT_IG_STORIES: IgStoryItem[] = [];
export const DEFAULT_DM_THREADS: DirectMessageThread[] = [];
export const DEFAULT_CALL_LOGS: CallLogItem[] = [];
export const DEFAULT_VOICE_RECORDINGS: VoiceRecordingItem[] = [];

export const DEFAULT_ALARMS: AlarmItem[] = [
  { id: 'al-1', time: '07:00', label: 'Wake Up', enabled: false },
  { id: 'al-2', time: '08:30', label: 'Morning', enabled: false },
];
