import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'motion/react';
import {
  AlertTriangle,
  Bell,
  Instagram,
  Mail,
  Phone,
  RotateCcw,
  Smartphone,
  X,
} from 'lucide-react';
import {
  ActiveCall,
  AlarmItem,
  AppId,
  CalendarEvent,
  CallLogItem,
  DirectMessageThread,
  IgPost,
  JournalEntry,
  MailItem,
  NoteItem,
  PhotoItem,
  PushNotification,
  SafariTab,
  SocialPost,
  WeatherCity,
  WhatsAppChat,
} from './types/phone';
import {
  AVAILABLE_WEATHER_CITIES,
  DEFAULT_ALARMS,
  DEFAULT_CALENDAR_EVENTS,
  DEFAULT_CALL_LOGS,
  DEFAULT_CHATS,
  DEFAULT_DM_THREADS,
  DEFAULT_IG_POSTS,
  DEFAULT_IG_STORIES,
  DEFAULT_JOURNAL_ENTRIES,
  DEFAULT_MAILS,
  DEFAULT_NOTES,
  DEFAULT_PHOTOS,
  DEFAULT_TWEETS,
  DEFAULT_USER_ACCOUNT,
} from './data/initialData';
import { Wallpaper } from './components/Wallpaper';
import { StatusBar } from './components/StatusBar';
import { LockScreen } from './components/LockScreen';
import { HomeScreen } from './components/HomeScreen';
import { SpotlightSearch } from './components/SpotlightSearch';
import { ControlCenter } from './components/ControlCenter';
import { WhatsAppApp } from './components/apps/WhatsAppApp';
import { FilesApp, StoredFileItem } from './components/apps/FilesApp';
import { MusicApp } from './components/apps/MusicApp';
import { TranslateApp } from './components/apps/TranslateApp';
import {
  CalendarApp,
  ClockApp,
  MailApp,
  MapsApp,
  NotesApp,
  PhotosApp,
  WeatherApp,
} from './components/apps/UtilityApps';
import {
  InstagramApp,
  JournalApp,
  PhoneApp,
  SafariApp,
  XApp,
} from './components/apps/SocialAndDockApps';
import {
  playMessageSendSound,
  playNotificationSound,
  stopIncomingRingtone,
  unlockAudio,
} from './utils/sounds';

const INITIAL_SAFARI_TABS: SafariTab[] = [
  {
    id: 'tab-google-1',
    kind: 'google',
    title: 'Google Search',
    query: '',
  },
];

const EVENT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

function formatClockTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export default function App() {
  // Core Phone OS state — starts directly on the smartphone Lock Screen
  const [isLocked, setIsLocked] = useState(true);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [igStoryOpen, setIgStoryOpen] = useState(false);
  const [journalIsDarkView, setJournalIsDarkView] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);

  const [airplaneMode, setAirplaneMode] = useState(false);
  const [wifiEnabled, setWifiEnabled] = useState(true);
  const [bluetoothEnabled, setBluetoothEnabled] = useState(true);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [brightness, setBrightness] = useState(100);

  // Live Clock & Calendar Labels
  const [nowDate, setNowDate] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNowDate(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleUnlockAudio = () => unlockAudio();
    window.addEventListener('pointerdown', handleUnlockAudio, { passive: true });
    window.addEventListener('keydown', handleUnlockAudio);
    return () => {
      window.removeEventListener('pointerdown', handleUnlockAudio);
      window.removeEventListener('keydown', handleUnlockAudio);
    };
  }, []);

  const timeStr = formatClockTime(nowDate);
  const weekdayLabel = nowDate.toLocaleDateString('en-US', { weekday: 'long' });
  const dayNumber = nowDate.getDate();
  const monthLabel = nowDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const dateLabel = nowDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Notifications state
  const [lockNotifications, setLockNotifications] = useState<PushNotification[]>([]);
  const [bannerNotifications, setBannerNotifications] = useState<PushNotification[]>([]);

  // App states (clean empty/default OS)
  const [chats, setChats] = useState<WhatsAppChat[]>(DEFAULT_CHATS);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [notes, setNotes] = useState<NoteItem[]>(DEFAULT_NOTES);
  const [photos, setPhotos] = useState<PhotoItem[]>(DEFAULT_PHOTOS);
  const [mails, setMails] = useState<MailItem[]>(DEFAULT_MAILS);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(
    DEFAULT_CALENDAR_EVENTS
  );
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(
    DEFAULT_JOURNAL_ENTRIES
  );
  const [tweets, setTweets] = useState<SocialPost[]>(DEFAULT_TWEETS);
  const [igPosts, setIgPosts] = useState<IgPost[]>(DEFAULT_IG_POSTS);
  const [dmThreads, setDmThreads] = useState<DirectMessageThread[]>(DEFAULT_DM_THREADS);
  const [activeIgDmAccountId, setActiveIgDmAccountId] = useState<string | null>(null);
  const [alarms, setAlarms] = useState<AlarmItem[]>(DEFAULT_ALARMS);
  const [selectedWeatherCity, setSelectedWeatherCity] = useState<WeatherCity | null>(
    AVAILABLE_WEATHER_CITIES[0]
  );
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [files] = useState<StoredFileItem[]>([]);
  const [mapsFocusPinId, setMapsFocusPinId] = useState<string | null>(null);

  // Phone & Contacts state
  const [contacts, setContacts] = useState<{ name: string; num: string }[]>([]);
  const [activeCall, setActiveCall] = useState<ActiveCall | null>(null);
  const [callLogs, setCallLogs] = useState<CallLogItem[]>(DEFAULT_CALL_LOGS);
  const callConnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Safari state
  const [safariTabs, setSafariTabs] = useState<SafariTab[]>(INITIAL_SAFARI_TABS);
  const [activeSafariTabId, setActiveSafariTabId] = useState<string>('tab-google-1');

  useEffect(() => {
    return () => {
      if (callConnectTimerRef.current) {
        clearTimeout(callConnectTimerRef.current);
      }
      stopIncomingRingtone();
    };
  }, []);

  // Push a notification (for Lock Screen / Banner toast)
  const pushNotification = (notif: PushNotification) => {
    setLockNotifications((prev) => [notif, ...prev].slice(0, 6));
    setBannerNotifications((prev) => [notif, ...prev].slice(0, 3));
    if (!soundMuted) {
      playNotificationSound(notif.app);
    }
    setTimeout(() => {
      setBannerNotifications((prev) => prev.filter((n) => n.id !== notif.id));
    }, 5200);
  };

  const handleTriggerSampleNotification = () => {
    const id = `notif-${Date.now()}`;
    pushNotification({
      id,
      app: 'whatsapp',
      title: 'System Notification',
      body: 'Notifications, sounds, and app deep-links are active.',
      time: formatClockTime(new Date()),
      targetApp: 'whatsapp',
    });
  };

  // App navigation handlers
  const handleOpenApp = (app: AppId) => {
    setIsLocked(false);
    setSearchOpen(false);
    setControlCenterOpen(false);
    setActiveApp(app);
    if (app !== 'instagram') {
      setIgStoryOpen(false);
    }
    if (app !== 'journal') {
      setJournalIsDarkView(false);
    }
  };

  const handleGoHome = () => {
    setActiveApp(null);
    setSearchOpen(false);
    setControlCenterOpen(false);
    setIgStoryOpen(false);
    setJournalIsDarkView(false);
  };

  const handleUnlock = (targetApp?: AppId) => {
    setIsLocked(false);
    if (targetApp) {
      handleOpenApp(targetApp);
    }
  };

  const handleTapNotification = (notif: PushNotification) => {
    setBannerNotifications((prev) => prev.filter((n) => n.id !== notif.id));
    setLockNotifications((prev) => prev.filter((n) => n.id !== notif.id));
    setIsLocked(false);
    setControlCenterOpen(false);
    setSearchOpen(false);

    if (notif.targetApp === 'whatsapp' && notif.targetChatId) {
      setActiveChatId(notif.targetChatId);
      setChats((prev) =>
        prev.map((c) => (c.id === notif.targetChatId ? { ...c, unread: 0 } : c))
      );
    } else if (notif.targetApp === 'instagram' && notif.targetDmAccountId) {
      setActiveIgDmAccountId(notif.targetDmAccountId);
    }
    handleOpenApp(notif.targetApp);
  };

  const handleHomeBarDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y < -36 || info.velocity.y < -220) {
      handleGoHome();
    }
  };

  // WhatsApp handlers
  const handleSelectChat = (chatId: string | null) => {
    setActiveChatId(chatId);
    if (chatId) {
      setChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, unread: 0 } : c))
      );
    }
  };

  const handleCreateChat = (name: string, number: string) => {
    const cleanName = name.trim();
    const cleanNum = number.trim();
    if (!cleanName && !cleanNum) return;

    const existing = chats.find(
      (c) =>
        (cleanNum && c.number === cleanNum) ||
        (cleanName && c.name.toLowerCase() === cleanName.toLowerCase())
    );
    if (existing) {
      setActiveChatId(existing.id);
      return;
    }

    const newId = `chat-${Date.now()}`;
    const newChat: WhatsAppChat = {
      id: newId,
      name: cleanName || cleanNum,
      subtitle: cleanNum || 'Mobile',
      number: cleanNum || cleanName,
      lastTime: timeStr,
      unread: 0,
      messages: [],
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newId);
  };

  const handleSendMessage = (chatId: string, text: string, timeOverride?: string) => {
    const msgTime = timeOverride ?? formatClockTime(new Date());
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              lastTime: msgTime,
              messages: [
                ...chat.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'me',
                  text,
                  time: msgTime,
                  read: true,
                },
              ],
            }
          : chat
      )
    );
    if (!soundMuted) {
      playMessageSendSound();
    }
  };

  // Notes handlers
  const handleSaveNote = (updated: NoteItem) => {
    setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
  };

  const handleCreateNote = (): NoteItem => {
    const created: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'Untitled Note',
      body: '',
      updatedAt: `Today · ${formatClockTime(new Date())}`,
    };
    setNotes((prev) => [created, ...prev]);
    return created;
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  // Phone & Call handlers
  const handleAddContact = (name: string, num: string) => {
    const cleanName = name.trim();
    const cleanNum = num.trim();
    if (!cleanName || !cleanNum) return;
    setContacts((prev) => {
      if (prev.some((c) => c.num === cleanNum)) return prev;
      return [...prev, { name: cleanName, num: cleanNum }];
    });
  };

  const handleStartCall = (name: string, number: string) => {
    if (callConnectTimerRef.current) {
      clearTimeout(callConnectTimerRef.current);
      callConnectTimerRef.current = null;
    }
    stopIncomingRingtone();

    const callId = `call-${Date.now()}`;
    setActiveCall({
      id: callId,
      name: name || number,
      number,
      status: 'Calling...',
      startedAt: Date.now(),
    });
    handleOpenApp('phone');

    callConnectTimerRef.current = setTimeout(() => {
      setActiveCall((prev) =>
        prev && prev.id === callId && prev.status === 'Calling...'
          ? { ...prev, status: 'Connected', startedAt: Date.now() }
          : prev
      );
    }, 1500);
  };

  const handleAcceptCall = () => {
    stopIncomingRingtone();
    setActiveCall((prev) =>
      prev ? { ...prev, status: 'Connected', startedAt: Date.now() } : prev
    );
  };

  const handleEndCall = () => {
    if (callConnectTimerRef.current) {
      clearTimeout(callConnectTimerRef.current);
      callConnectTimerRef.current = null;
    }
    stopIncomingRingtone();

    if (activeCall) {
      const elapsedSec =
        activeCall.status === 'Connected'
          ? Math.max(1, Math.floor((Date.now() - activeCall.startedAt) / 1000))
          : 0;
      const mins = Math.floor(elapsedSec / 60);
      const secs = elapsedSec % 60;
      const durationLabel =
        elapsedSec > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : undefined;

      const logItem: CallLogItem = {
        id: `clog-${Date.now()}`,
        name: activeCall.name,
        subtitle: activeCall.subtitle,
        number: activeCall.number,
        status:
          activeCall.status === 'Incoming...'
            ? 'Missed'
            : activeCall.status === 'Connected'
            ? 'Outgoing'
            : 'Outgoing',
        time: formatClockTime(new Date()),
        dateLabel: 'Today',
        durationLabel,
      };
      setCallLogs((prev) => [logItem, ...prev]);
    }
    setActiveCall(null);
  };

  // Social (X & Instagram) DM handlers
  const handleSendDirectMessage = (
    platform: 'x' | 'instagram',
    accountId: string,
    text: string,
    timeOverride?: string
  ) => {
    const msgTime = timeOverride ?? formatClockTime(new Date());
    setDmThreads((prev) => {
      const existing = prev.find(
        (t) => t.platform === platform && t.accountId === accountId
      );
      if (existing) {
        return prev.map((t) =>
          t.id === existing.id
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `dm-${Date.now()}`,
                    sender: 'me',
                    text,
                    time: msgTime,
                  },
                ],
              }
            : t
        );
      }
      return [
        {
          id: `thread-${platform}-${accountId}-${Date.now()}`,
          platform,
          accountId,
          unread: 0,
          messages: [
            {
              id: `dm-${Date.now()}`,
              sender: 'me',
              text,
              time: msgTime,
            },
          ],
        },
        ...prev,
      ];
    });
    if (!soundMuted) {
      playMessageSendSound();
    }
  };

  const handleMarkDmRead = (platform: 'x' | 'instagram', accountId: string) => {
    setDmThreads((prev) =>
      prev.map((t) =>
        t.platform === platform && t.accountId === accountId
          ? { ...t, unread: 0 }
          : t
      )
    );
  };

  // Safari handlers
  const handleCreateGoogleTab = () => {
    const newId = `tab-google-${Date.now()}`;
    setSafariTabs((prev) => [
      ...prev,
      { id: newId, kind: 'google', title: 'Google Search', query: '' },
    ]);
    setActiveSafariTabId(newId);
  };

  const handleCloseSafariTab = (tabId: string) => {
    setSafariTabs((prev) => {
      const remaining = prev.filter((t) => t.id !== tabId);
      if (remaining.length === 0) {
        const fallback: SafariTab = {
          id: `tab-google-${Date.now()}`,
          kind: 'google',
          title: 'Google Search',
          query: '',
        };
        setActiveSafariTabId(fallback.id);
        return [fallback];
      }
      if (activeSafariTabId === tabId) {
        setActiveSafariTabId(remaining[remaining.length - 1].id);
      }
      return remaining;
    });
  };

  const handleUpdateSafariTabQuery = (tabId: string, query: string) => {
    setSafariTabs((prev) =>
      prev.map((t) =>
        t.id === tabId
          ? { ...t, query, title: query.trim() || 'Google Search' }
          : t
      )
    );
  };

  const handleOpenArticleTab = (articleId: string) => {
    const existing = safariTabs.find(
      (t) => t.kind === 'article' && t.articleId === articleId
    );
    if (existing) {
      setActiveSafariTabId(existing.id);
      return;
    }
    const newTab: SafariTab = {
      id: `tab-article-${articleId}-${Date.now()}`,
      kind: 'article',
      title: 'Article',
      articleId,
    };
    setSafariTabs((prev) => [...prev, newTab]);
    setActiveSafariTabId(newTab.id);
  };

  // Reset entire phone back to clean initial state
  const handleResetPhone = () => {
    if (callConnectTimerRef.current) {
      clearTimeout(callConnectTimerRef.current);
      callConnectTimerRef.current = null;
    }
    stopIncomingRingtone();
    setIsLocked(true);
    setActiveApp(null);
    setIgStoryOpen(false);
    setJournalIsDarkView(false);
    setSearchOpen(false);
    setControlCenterOpen(false);
    setFlashlightOn(false);
    setBrightness(100);
    setLockNotifications([]);
    setBannerNotifications([]);
    setChats(DEFAULT_CHATS);
    setActiveChatId(null);
    setNotes(DEFAULT_NOTES);
    setPhotos(DEFAULT_PHOTOS);
    setMails(DEFAULT_MAILS);
    setCalendarEvents(DEFAULT_CALENDAR_EVENTS);
    setJournalEntries(DEFAULT_JOURNAL_ENTRIES);
    setTweets(DEFAULT_TWEETS);
    setIgPosts(DEFAULT_IG_POSTS);
    setDmThreads(DEFAULT_DM_THREADS);
    setActiveIgDmAccountId(null);
    setAlarms(DEFAULT_ALARMS);
    setSelectedWeatherCity(AVAILABLE_WEATHER_CITIES[0]);
    setTempUnit('C');
    setMapsFocusPinId(null);
    setContacts([]);
    setActiveCall(null);
    setCallLogs(DEFAULT_CALL_LOGS);
    setSafariTabs(INITIAL_SAFARI_TABS);
    setActiveSafariTabId('tab-google-1');
  };

  // Unread badge counts
  const unreadMailCount = mails.filter((m) => m.unread).length;
  const unreadWhatsappCount = chats.reduce((acc, c) => acc + c.unread, 0);
  const unreadInstagramCount = dmThreads
    .filter((t) => t.platform === 'instagram')
    .reduce((acc, t) => acc + t.unread, 0);

  const isLightActiveScreen =
    !isLocked &&
    !controlCenterOpen &&
    (activeApp === 'x' ||
      activeApp === 'photos' ||
      (activeApp === 'journal' && !journalIsDarkView) ||
      (activeApp === 'instagram' && !igStoryOpen));

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden bg-black sm:px-3 sm:py-4">
      {/* Quick Preview Switcher on Desktop only */}
      <div className="relative z-10 mb-3 hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 backdrop-blur-md sm:flex">
        <span className="inline-flex items-center gap-1.5 px-2 text-[12px] font-medium text-zinc-300">
          <Smartphone className="h-3.5 w-3.5 text-indigo-400" />
          Phone OS
        </span>
        <span className="h-3.5 w-px bg-white/15" />
        <button
          type="button"
          onClick={() => {
            setIsLocked(true);
            setActiveApp(null);
            setControlCenterOpen(false);
            setSearchOpen(false);
          }}
          className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
            isLocked ? 'bg-white text-black' : 'text-zinc-300 hover:bg-white/10'
          }`}
        >
          Lock Screen
        </button>
        <button
          type="button"
          onClick={() => {
            setIsLocked(false);
            setActiveApp(null);
            setControlCenterOpen(false);
            setSearchOpen(false);
          }}
          className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
            !isLocked && !activeApp
              ? 'bg-white text-black'
              : 'text-zinc-300 hover:bg-white/10'
          }`}
        >
          Home
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveChatId(null);
            handleOpenApp('whatsapp');
          }}
          className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
            !isLocked && activeApp === 'whatsapp'
              ? 'bg-white text-black'
              : 'text-zinc-300 hover:bg-white/10'
          }`}
        >
          WhatsApp
        </button>
        <span className="h-3.5 w-px bg-white/15" />
        <button
          type="button"
          onClick={handleTriggerSampleNotification}
          title="Trigger test push notification"
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Bell className="h-3 w-3" />
          Notify
        </button>
        <button
          type="button"
          onClick={handleResetPhone}
          title="Reset phone state"
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Mobile-first full viewport container; tall 9:16 iPhone chassis on desktop */}
      <div className="relative z-10 flex h-[100dvh] w-full max-w-[430px] flex-col bg-black sm:h-[880px] sm:min-h-[700px] sm:max-h-[calc(100dvh-64px)] sm:max-w-[380px] sm:rounded-[54px] sm:border-[4px] sm:border-[#2c2c32] sm:bg-[#141418] sm:p-[11px] sm:shadow-[0_30px_90px_rgba(0,0,0,0.85),inset_0_0_2px_1px_rgba(255,255,255,0.12)]">
        {/* Hardware Side Buttons (desktop frame) */}
        <div className="pointer-events-none absolute top-[128px] -left-[7px] hidden h-7 w-[3px] rounded-l-sm bg-[#323238] sm:block" />
        <div className="pointer-events-none absolute top-[176px] -left-[7px] hidden h-14 w-[3px] rounded-l-sm bg-[#323238] sm:block" />
        <div className="pointer-events-none absolute top-[244px] -left-[7px] hidden h-14 w-[3px] rounded-l-sm bg-[#323238] sm:block" />
        <button
          type="button"
          onClick={() => {
            setIsLocked((v) => !v);
            setControlCenterOpen(false);
          }}
          title="Power / Lock button"
          aria-label="Lock or Wake Phone"
          className="absolute top-[192px] -right-[8px] hidden h-20 w-[4px] rounded-r-sm bg-[#3b3b42] transition-colors hover:bg-white/60 sm:block"
        />

        {/* Inner Display Screen */}
        <div className="relative flex h-full w-full flex-col overflow-hidden bg-black sm:rounded-[44px]">
          {/* Wallpaper (visible behind LockScreen & HomeScreen) */}
          <Wallpaper blurred={searchOpen || controlCenterOpen} />

          {/* Flashlight Illumination Glow */}
          {flashlightOn && (
            <div
              className="pointer-events-none absolute inset-0 z-30"
              style={{
                background:
                  'radial-gradient(circle at 20% 88%, rgba(255,255,235,0.28) 0%, transparent 55%)',
              }}
            />
          )}

          {/* Persistent Top Status Bar */}
          <StatusBar
            timeStr={timeStr}
            airplaneMode={airplaneMode}
            wifiEnabled={wifiEnabled}
            soundMuted={soundMuted}
            activeCall={activeCall}
            lightSurface={
              isLightActiveScreen ||
              ((isLocked || !activeApp) && !controlCenterOpen && !searchOpen)
            }
            onOpenControlCenter={() => setControlCenterOpen((v) => !v)}
            onTapDynamicIsland={() => {
              if (activeCall) {
                handleOpenApp('phone');
              }
            }}
          />

          {/* Screen Body (HomeScreen + LockScreen) */}
          <div className="relative flex-1 overflow-hidden">
            {!isLocked && !activeApp && (
              <HomeScreen
                weekdayLabel={weekdayLabel}
                dayNumber={dayNumber}
                monthLabel={monthLabel}
                unreadMailCount={unreadMailCount}
                unreadWhatsappCount={unreadWhatsappCount}
                unreadInstagramCount={unreadInstagramCount}
                onOpenApp={handleOpenApp}
                onOpenSearch={() => setSearchOpen(true)}
              />
            )}

            {/* Lock Screen Overlay */}
            <AnimatePresence>
              {isLocked && (
                <LockScreen
                  timeStr={timeStr}
                  dateLabel={dateLabel}
                  flashlightOn={flashlightOn}
                  notifications={lockNotifications}
                  introHint="Swipe up to unlock"
                  onTapNotification={handleTapNotification}
                  onToggleFlashlight={() => setFlashlightOn((v) => !v)}
                  onUnlock={handleUnlock}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Open App Window (edge-to-edge behind StatusBar) */}
          <AnimatePresence>
            {!isLocked && activeApp && (
              <motion.div
                key={activeApp}
                initial={{ opacity: 0, scale: 0.9, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 24 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute inset-0 z-20 flex flex-col overflow-hidden ${
                  isLightActiveScreen ? 'bg-white' : 'bg-black'
                }`}
              >
                {/* Floating < Home Capsule consistent across all open apps */}
                {!(activeApp === 'instagram' && igStoryOpen) && (
                  <button
                    type="button"
                    onClick={handleGoHome}
                    aria-label="Back to Home Screen"
                    className={`absolute top-[50px] left-3.5 z-30 inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[13px] font-medium backdrop-blur-xl transition-transform active:scale-95 ${
                      isLightActiveScreen
                        ? 'border-black/[0.06] bg-white/90 text-zinc-900 shadow-[0_2px_10px_rgba(0,0,0,0.08)] hover:bg-white'
                        : 'border-white/15 bg-white/[0.12] text-white shadow-[0_2px_10px_rgba(0,0,0,0.35)] hover:bg-white/[0.18]'
                    }`}
                  >
                    <span className="text-[14px] leading-none">‹</span>
                    <span>Home</span>
                  </button>
                )}

                <div className="flex-1 overflow-hidden">
                  {activeApp === 'whatsapp' && (
                    <WhatsAppApp
                      chats={chats}
                      activeChatId={activeChatId}
                      onSelectChat={handleSelectChat}
                      onSendMessage={handleSendMessage}
                      onCreateChat={handleCreateChat}
                      onStartCall={handleStartCall}
                      onOpenMaps={(pinId) => {
                        setMapsFocusPinId(pinId ?? null);
                        handleOpenApp('maps');
                      }}
                      onOpenArticleLink={(articleId) => {
                        handleOpenArticleTab(articleId);
                        handleOpenApp('safari');
                      }}
                    />
                  )}

                  {activeApp === 'music' && (
                    <MusicApp soundMuted={soundMuted} />
                  )}

                  {activeApp === 'translate' && (
                    <TranslateApp soundMuted={soundMuted} />
                  )}

                  {activeApp === 'files' && <FilesApp files={files} />}

                  {activeApp === 'photos' && (
                    <PhotosApp
                      photos={photos}
                      monthLabel={monthLabel}
                      onToggleFav={(id) =>
                        setPhotos((prev) =>
                          prev.map((p) =>
                            p.id === id ? { ...p, favorite: !p.favorite } : p
                          )
                        )
                      }
                      onDeletePhoto={(id) =>
                        setPhotos((prev) => prev.filter((p) => p.id !== id))
                      }
                    />
                  )}

                  {activeApp === 'mail' && (
                    <MailApp
                      mails={mails}
                      onReadMail={(id) =>
                        setMails((prev) =>
                          prev.map((m) =>
                            m.id === id ? { ...m, unread: false } : m
                          )
                        )
                      }
                      onSendMail={(to, subject, body) => {
                        const sent: MailItem = {
                          id: `mail-${Date.now()}`,
                          from: `To: ${to}`,
                          email: to,
                          subject,
                          preview: body.slice(0, 72),
                          body,
                          time: formatClockTime(new Date()),
                          unread: false,
                        };
                        setMails((prev) => [sent, ...prev]);
                      }}
                    />
                  )}

                  {activeApp === 'weather' && (
                    <WeatherApp
                      selectedCity={selectedWeatherCity}
                      tempUnit={tempUnit}
                      onSelectCity={setSelectedWeatherCity}
                      onToggleUnit={() =>
                        setTempUnit((u) => (u === 'C' ? 'F' : 'C'))
                      }
                    />
                  )}

                  {activeApp === 'calendar' && (
                    <CalendarApp
                      events={calendarEvents}
                      currentDay={dayNumber}
                      onAddEvent={(day, title, time, location, month) => {
                        const newEvt: CalendarEvent = {
                          id: `evt-${Date.now()}`,
                          day,
                          month: month ?? 'oct',
                          title,
                          time,
                          location,
                          color:
                            EVENT_COLORS[
                              calendarEvents.length % EVENT_COLORS.length
                            ],
                        };
                        setCalendarEvents((prev) => [...prev, newEvt]);
                      }}
                    />
                  )}

                  {activeApp === 'notes' && (
                    <NotesApp
                      notes={notes}
                      soundMuted={soundMuted}
                      onSaveNote={handleSaveNote}
                      onCreateNote={handleCreateNote}
                      onDeleteNote={handleDeleteNote}
                    />
                  )}

                  {activeApp === 'maps' && (
                    <MapsApp initialFocusPinId={mapsFocusPinId} />
                  )}

                  {activeApp === 'clock' && (
                    <ClockApp
                      alarms={alarms}
                      onToggleAlarm={(id) =>
                        setAlarms((prev) =>
                          prev.map((a) =>
                            a.id === id ? { ...a, enabled: !a.enabled } : a
                          )
                        )
                      }
                    />
                  )}

                  {activeApp === 'x' && (
                    <XApp
                      posts={tweets}
                      dmThreads={dmThreads.filter((t) => t.platform === 'x')}
                      activeUserAccountId="me"
                      onToggleLike={(id) =>
                        setTweets((prev) =>
                          prev.map((t) =>
                            t.id === id
                              ? {
                                  ...t,
                                  liked: !t.liked,
                                  likes: t.liked ? t.likes - 1 : t.likes + 1,
                                }
                              : t
                          )
                        )
                      }
                      onToggleRepost={(id) =>
                        setTweets((prev) =>
                          prev.map((t) =>
                            t.id === id
                              ? {
                                  ...t,
                                  reposted: !t.reposted,
                                  reposts: t.reposted
                                    ? t.reposts - 1
                                    : t.reposts + 1,
                                }
                              : t
                          )
                        )
                      }
                      onToggleBookmark={(id) =>
                        setTweets((prev) =>
                          prev.map((t) =>
                            t.id === id
                              ? { ...t, bookmarked: !t.bookmarked }
                              : t
                          )
                        )
                      }
                      onCreatePost={(text, community) => {
                        const created: SocialPost = {
                          id: `tw-${Date.now()}`,
                          accountId: DEFAULT_USER_ACCOUNT.id,
                          author: DEFAULT_USER_ACCOUNT.name,
                          handle: DEFAULT_USER_ACCOUNT.xHandle,
                          time: 'now',
                          text,
                          likes: 0,
                          liked: false,
                          reposts: 0,
                          reposted: false,
                          community,
                        };
                        setTweets((prev) => [created, ...prev]);
                      }}
                      onAddComment={(postId, text) =>
                        setTweets((prev) =>
                          prev.map((t) =>
                            t.id === postId
                              ? {
                                  ...t,
                                  comments: [
                                    ...(t.comments ?? []),
                                    {
                                      id: `xc-${Date.now()}`,
                                      accountId: DEFAULT_USER_ACCOUNT.id,
                                      author: DEFAULT_USER_ACCOUNT.name,
                                      handle: DEFAULT_USER_ACCOUNT.xHandle,
                                      time: 'now',
                                      text,
                                    },
                                  ],
                                }
                              : t
                          )
                        )
                      }
                      onSendDm={(accountId, text) =>
                        handleSendDirectMessage('x', accountId, text)
                      }
                      onReadDm={(accountId) => handleMarkDmRead('x', accountId)}
                    />
                  )}

                  {activeApp === 'journal' && (
                    <JournalApp
                      entries={journalEntries}
                      soundMuted={soundMuted}
                      onAddEntry={(title, body) => {
                        const created: JournalEntry = {
                          id: `j-${Date.now()}`,
                          title: title || 'New Entry',
                          body,
                          date: `${dateLabel} · ${formatClockTime(new Date())}`,
                        };
                        setJournalEntries((prev) => [created, ...prev]);
                      }}
                      onDetailViewChange={setJournalIsDarkView}
                    />
                  )}

                  {activeApp === 'instagram' && (
                    <InstagramApp
                      posts={igPosts}
                      stories={DEFAULT_IG_STORIES}
                      dmThreads={dmThreads.filter(
                        (t) => t.platform === 'instagram'
                      )}
                      activeUserAccountId="me"
                      initialDmAccountId={activeIgDmAccountId}
                      onConsumeInitialDm={() => setActiveIgDmAccountId(null)}
                      onSendDm={(accountId, text, timeOverride) =>
                        handleSendDirectMessage(
                          'instagram',
                          accountId,
                          text,
                          timeOverride
                        )
                      }
                      onReadDm={(accountId) =>
                        handleMarkDmRead('instagram', accountId)
                      }
                      onActiveDmChange={setActiveIgDmAccountId}
                      onStoryOpenChange={setIgStoryOpen}
                      onToggleLike={(id) =>
                        setIgPosts((prev) =>
                          prev.map((p) =>
                            p.id === id
                              ? {
                                  ...p,
                                  liked: !p.liked,
                                  likes: p.liked ? p.likes - 1 : p.likes + 1,
                                }
                              : p
                          )
                        )
                      }
                      onToggleSave={(id) =>
                        setIgPosts((prev) =>
                          prev.map((p) =>
                            p.id === id ? { ...p, saved: !p.saved } : p
                          )
                        )
                      }
                      onAddComment={(postId, text) =>
                        setIgPosts((prev) =>
                          prev.map((p) =>
                            p.id === postId
                              ? {
                                  ...p,
                                  comments: [
                                    ...(p.comments ?? []),
                                    {
                                      id: `igc-${Date.now()}`,
                                      accountId: DEFAULT_USER_ACCOUNT.id,
                                      author: DEFAULT_USER_ACCOUNT.name,
                                      handle: DEFAULT_USER_ACCOUNT.igHandle,
                                      time: 'now',
                                      text,
                                    },
                                  ],
                                }
                              : p
                          )
                        )
                      }
                    />
                  )}

                  {activeApp === 'phone' && (
                    <PhoneApp
                      activeCall={activeCall}
                      callLogs={callLogs}
                      contacts={contacts}
                      onAddContact={handleAddContact}
                      onStartCall={handleStartCall}
                      onEndCall={handleEndCall}
                      onAcceptCall={handleAcceptCall}
                    />
                  )}

                  {activeApp === 'safari' && (
                    <SafariApp
                      tabs={safariTabs}
                      activeTabId={activeSafariTabId}
                      onSelectTab={setActiveSafariTabId}
                      onCloseTab={handleCloseSafariTab}
                      onOpenArticleTab={handleOpenArticleTab}
                      onCreateGoogleTab={handleCreateGoogleTab}
                      onUpdateTabQuery={handleUpdateSafariTabQuery}
                    />
                  )}
                </div>

                {/* Swipe-up or Tap Home Indicator Bar inside any open app */}
                <motion.button
                  type="button"
                  drag="y"
                  dragConstraints={{ top: -80, bottom: 0 }}
                  dragSnapToOrigin
                  onDragEnd={handleHomeBarDragEnd}
                  onClick={handleGoHome}
                  aria-label="Return to Home Screen"
                  className="absolute right-0 bottom-0 left-0 z-40 flex h-6 cursor-pointer items-end justify-center pb-1.5"
                >
                  <span
                    className={`h-[5px] w-[134px] rounded-full ${
                      isLightActiveScreen
                        ? 'bg-zinc-900/75'
                        : 'bg-white/90 shadow'
                    }`}
                  />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live Top iOS Push Notification Banner Stack when unlocked */}
          <AnimatePresence>
            {!isLocked && bannerNotifications.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -36, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -28, scale: 0.96 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-[52px] right-3 left-3 z-50 flex flex-col gap-2"
              >
                {bannerNotifications.map((banner) => {
                  const isEmergency = banner.app === 'emergency';
                  return (
                    <div
                      key={banner.id}
                      className={`flex items-start gap-2.5 rounded-[22px] border p-3 shadow-[0_14px_34px_rgba(0,0,0,0.68)] backdrop-blur-xl ${
                        isEmergency
                          ? 'border-red-500/50 bg-[#2a090d]/95'
                          : 'border-white/15 bg-[#1b1c22]/92'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleTapNotification(banner)}
                        className="flex min-w-0 flex-1 items-start gap-3 text-left"
                      >
                        <div className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-700 text-[13px] font-bold text-white">
                          {isEmergency ? (
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white shadow-inner">
                              <AlertTriangle className="h-4 w-4" />
                            </span>
                          ) : banner.app === 'google' ? (
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[16px] font-black text-[#4285F4]">
                              G
                            </span>
                          ) : banner.app === 'mail' ? (
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white shadow-inner">
                              <Mail className="h-4 w-4" />
                            </span>
                          ) : banner.app === 'phone' ? (
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#34c759] text-white shadow-inner">
                              <Phone className="h-4 w-4" />
                            </span>
                          ) : banner.app === 'instagram' ? (
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-white shadow-inner">
                              <Instagram className="h-4 w-4" />
                            </span>
                          ) : (
                            <>
                              <span>{banner.title[0]}</span>
                              <span className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-[5px] bg-[#25d366] text-[9px] font-bold text-white">
                                W
                              </span>
                            </>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`truncate ${
                                isEmergency
                                  ? 'text-[11.5px] font-bold tracking-wider text-red-400 uppercase'
                                  : 'text-[13px] font-semibold text-white'
                              }`}
                            >
                              {banner.title}
                            </span>
                            <span className="shrink-0 text-[10.5px] text-zinc-400 tabular-nums">
                              {banner.time}
                            </span>
                          </div>
                          {banner.subtitle && (
                            <p className="mt-0.5 truncate text-[12px] font-semibold text-white">
                              {banner.subtitle}
                            </p>
                          )}
                          <p
                            className={`mt-0.5 text-[12px] leading-snug ${
                              isEmergency
                                ? 'line-clamp-3 text-red-100/90'
                                : 'line-clamp-2 text-zinc-200'
                            }`}
                          >
                            {banner.body}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBannerNotifications((prev) =>
                            prev.filter((n) => n.id !== banner.id)
                          )
                        }
                        aria-label="Dismiss notification"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Spotlight Search Overlay */}
          <AnimatePresence>
            {searchOpen && !isLocked && (
              <SpotlightSearch
                notes={notes}
                chats={chats}
                onClose={() => setSearchOpen(false)}
                onOpenApp={handleOpenApp}
              />
            )}
          </AnimatePresence>

          {/* Control Center Overlay */}
          <AnimatePresence>
            {controlCenterOpen && (
              <ControlCenter
                airplaneMode={airplaneMode}
                wifiEnabled={wifiEnabled}
                bluetoothEnabled={bluetoothEnabled}
                flashlightOn={flashlightOn}
                soundMuted={soundMuted}
                brightness={brightness}
                onToggleAirplane={() => setAirplaneMode((v) => !v)}
                onToggleWifi={() => setWifiEnabled((v) => !v)}
                onToggleBluetooth={() => setBluetoothEnabled((v) => !v)}
                onToggleFlashlight={() => setFlashlightOn((v) => !v)}
                onToggleSoundMuted={() => setSoundMuted((v) => !v)}
                onChangeBrightness={setBrightness}
                onLockPhone={() => {
                  setControlCenterOpen(false);
                  setIsLocked(true);
                }}
                onResetPhone={handleResetPhone}
                onClose={() => setControlCenterOpen(false)}
              />
            )}
          </AnimatePresence>

          {/* Brightness Overlay */}
          {brightness < 100 && (
            <div
              className="pointer-events-none absolute inset-0 z-50 bg-black"
              style={{ opacity: (100 - brightness) / 130 }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
