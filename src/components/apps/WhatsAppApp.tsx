import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Camera,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  ExternalLink,
  FastForward,
  FileText,
  MapPin,
  Mic,
  Navigation,
  Newspaper,
  Pause,
  Phone,
  Play,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { WhatsAppChat } from '../../types/phone';
import { resolveMessageDateLabel } from '../../utils/chatDates';
import { getChatOnlineStatus } from '../../utils/chatStatus';
import { getGroupSenderColor } from '../../utils/speakerColors';

interface WhatsAppAppProps {
  chats: WhatsAppChat[];
  activeChatId: string | null;
  onSelectChat: (id: string | null) => void;
  onSendMessage: (chatId: string, text: string, timeOverride?: string) => void;
  onCreateChat?: (name: string, number: string) => void;
  onSkipMessages?: (chatId: string) => void;
  onAdvanceTime?: (time: string) => void;
  onStartCall: (name: string, number: string) => void;
  onOpenMaps: (focusPinId?: string) => void;
  onOpenArticleLink?: (articleId: string) => void;
  onOpenPdfDocument?: (pdfId: string) => void;
  readOnly?: boolean;
  readOnlyNotice?: string;
  theme?: 'dark' | 'light';
  currentChapter?: number;
}


const VOICE_WAVEFORM_BARS = [
  5, 11, 8, 15, 20, 13, 7, 17, 22, 14, 9, 18, 12, 6, 16, 21, 14, 10, 19, 15, 8,
  13, 18, 11, 7, 15, 20, 12, 9, 14, 10, 6,
];

function formatVoiceSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function getLiveLocationHoursTag(durationLabel: string): string {
  const match = durationLabel.match(/(\d+)\s*h(?:ours?)?/i);
  return match ? match[1] : '15';
}

const VoiceMessageBubble: React.FC<{
  durationLabel: string;
  durationSeconds: number;
  transcription: string;
  avatarUrl?: string;
  senderInitial: string;
  isMe: boolean;
  isLight?: boolean;
}> = ({
  durationLabel,
  durationSeconds,
  transcription,
  avatarUrl,
  senderInitial,
  isMe,
  isLight = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [transcriptOpen, setTranscriptOpen] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 0.25;
        if (next >= durationSeconds) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [isPlaying, durationSeconds]);

  const progress =
    durationSeconds > 0 ? Math.min(1, elapsedSeconds / durationSeconds) : 0;
  const activeBars = Math.round(progress * VOICE_WAVEFORM_BARS.length);
  const displayTime =
    isPlaying || elapsedSeconds > 0
      ? formatVoiceSeconds(elapsedSeconds)
      : durationLabel;

  return (
    <div className="w-[248px] max-w-full select-none pt-0.5">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          aria-label={isPlaying ? 'Pause voice message' : 'Play voice message'}
          className={`flex h-8 w-7 shrink-0 items-center justify-center rounded-full transition-colors active:scale-95 ${
            isLight
              ? 'text-[#54656f] hover:text-[#111b21]'
              : 'text-[#aebac1] hover:text-white'
          }`}
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(
                0,
                Math.min(1, (e.clientX - rect.left) / rect.width)
              );
              setElapsedSeconds(ratio * durationSeconds);
            }}
            className="relative flex h-6 cursor-pointer items-center gap-[2px]"
            title="Seek voice message"
          >
            {VOICE_WAVEFORM_BARS.map((height, idx) => {
              const isPlayed = idx < activeBars;
              return (
                <span
                  key={idx}
                  className={`w-[2px] flex-1 rounded-full transition-colors ${
                    isPlayed
                      ? isLight
                        ? 'bg-[#34b7f1]'
                        : 'bg-[#53bdeb]'
                      : isLight
                      ? 'bg-[#b3c0c7]'
                      : 'bg-[#667781]'
                  }`}
                  style={{ height: `${height}px` }}
                />
              );
            })}
            <span
              className={`pointer-events-none absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full transition-[left] duration-150 ${
                isLight
                  ? 'bg-[#34b7f1] shadow-[0_0_6px_rgba(52,183,241,0.5)]'
                  : 'bg-[#53bdeb] shadow-[0_0_6px_rgba(83,189,235,0.65)]'
              }`}
              style={{
                left: `calc(${Math.min(96, progress * 100)}% - 4px)`,
              }}
            />
          </div>
          <div
            className={`mt-0.5 flex items-center justify-between text-[11px] leading-none tabular-nums ${
              isLight ? 'text-[#667781]' : 'text-[#8696a0]'
            }`}
          >
            <span>{displayTime}</span>
          </div>
        </div>

        <div className="relative h-11 w-11 shrink-0">
          <div
            className={`h-11 w-11 overflow-hidden rounded-full ${
              isLight ? 'bg-[#dfe5e7]' : 'bg-[#2a3942]'
            }`}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={senderInitial}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className={`flex h-full w-full items-center justify-center text-[14px] font-semibold ${
                  isLight ? 'text-[#54656f]' : 'text-white'
                }`}
              >
                {senderInitial}
              </div>
            )}
          </div>
          <span
            className={`absolute -bottom-0.5 -left-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
              isLight
                ? isMe
                  ? 'border-[#d9fdd3] bg-[#d9fdd3]'
                  : 'border-white bg-white'
                : isMe
                ? 'border-[#005c4b] bg-[#005c4b]'
                : 'border-[#202c33] bg-[#202c33]'
            }`}
          >
            <Mic className={`h-3.5 w-3.5 ${isLight ? 'text-[#34b7f1]' : 'text-[#53bdeb]'}`} />
          </span>
        </div>
      </div>

      <div
        className={`mt-2 border-t pt-2 ${
          isLight ? 'border-black/[0.08]' : 'border-white/10'
        }`}
      >
        <button
          type="button"
          onClick={() => setTranscriptOpen((prev) => !prev)}
          className={`flex w-full items-center justify-between gap-2 text-left text-[11px] font-medium transition-colors ${
            isLight
              ? 'text-[#667781] hover:text-[#111b21]'
              : 'text-[#8696a0] hover:text-zinc-200'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isLight ? 'bg-[#34b7f1]' : 'bg-[#53bdeb]'
              }`}
            />
            <span>Voice transcript</span>
          </span>
          {transcriptOpen ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>
        {transcriptOpen && (
          <p
            className={`mt-1.5 select-text text-[12.8px] leading-[1.45] whitespace-pre-wrap break-words ${
              isLight ? 'text-[#111b21]' : 'text-[#e9edef]/95'
            }`}
          >
            {transcription}
          </p>
        )}
      </div>
    </div>
  );
};

export const WhatsAppApp: React.FC<WhatsAppAppProps> = ({
  chats,
  activeChatId,
  onSelectChat,
  onSendMessage,
  onCreateChat,
  onSkipMessages,
  onAdvanceTime,
  onStartCall,
  onOpenMaps,
  onOpenArticleLink,
  onOpenPdfDocument,
  readOnly = false,
  readOnlyNotice,
  theme = 'dark',
  currentChapter = 1,
}) => {
  const isLight = theme === 'light';
  const [draft, setDraft] = useState('');
  const [isAutoTyping, setIsAutoTyping] = useState(false);
  const [isPressingSend, setIsPressingSend] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatName, setNewChatName] = useState('');
  const [newChatNumber, setNewChatNumber] = useState('');
  const [activeLiveLocation, setActiveLiveLocation] = useState<{
    senderName: string;
    locationLabel: string;
    durationLabel: string;
    statusLabel: string;
    expiresAtLabel?: string;
    avatarUrl?: string;
    time: string;
    mapTheme?: 'berlin';
    mapPinId?: string;
  } | null>(null);
  const [activeImageGallery, setActiveImageGallery] = useState<{
    images: string[];
    index: number;
  } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const onSendMessageRef = useRef(onSendMessage);
  onSendMessageRef.current = onSendMessage;
  const onAdvanceTimeRef = useRef(onAdvanceTime);
  onAdvanceTimeRef.current = onAdvanceTime;

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const scriptIndex = activeChat?.scriptIndex ?? 0;
  const nextStep =
    activeChat?.script && scriptIndex < activeChat.script.length
      ? activeChat.script[scriptIndex]
      : null;
  const shouldAutoTypeMe = Boolean(
    !readOnly && activeChat && nextStep && nextStep.sender === 'me' && !activeChat.isTyping
  );

  const isPeerTypingReply = Boolean(activeChat?.isTyping);
  const activeChatStatus = activeChat
    ? getChatOnlineStatus(activeChat)
    : 'Offline';
  const hasRemainingScript = Boolean(
    activeChat &&
      (isPeerTypingReply ||
        (activeChat.script && scriptIndex < activeChat.script.length))
  );

  useEffect(() => {
    setActiveLiveLocation(null);
    setActiveImageGallery(null);
  }, [activeChatId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
    const settleTimer = window.setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 260);
    return () => window.clearTimeout(settleTimer);
  }, [activeChatId, activeChat?.messages.length, isPeerTypingReply, draft]);

  // Keep textarea height responsive to the amount of text being typed
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [draft, activeChat?.id]);

  // Animate typing and sending scripted replies step-by-step if configured
  useEffect(() => {
    if (!shouldAutoTypeMe || !activeChat || !nextStep) {
      setIsAutoTyping(false);
      setIsPressingSend(false);
      return;
    }

    const chatId = activeChat.id;
    const replyText = nextStep.text;
    const replyTime = nextStep.time;
    const hesitationText = nextStep.hesitationDraft;
    const isPhotoAttachmentOnly =
      (Boolean(nextStep.imageUrl) || Boolean(nextStep.imageUrls?.length)) &&
      (!replyText || replyText === '📷 Image attached');
    const isPdfAttachmentOnly = Boolean(nextStep.pdfAttachment) && !replyText;
    const isLiveLocationAttachment =
      nextStep.media?.type === 'live-location';
    const isNonTypedAttachment =
      isPhotoAttachmentOnly || isPdfAttachmentOnly || isLiveLocationAttachment;
    const initialPauseMs = scriptIndex === 0 ? 450 : 1100;

    setIsAutoTyping(true);
    setIsPressingSend(false);
    setDraft('');

    let charIndex = 0;
    let hesitationInterval: ReturnType<typeof setInterval> | null = null;
    let pauseBeforeDeleteTimer: ReturnType<typeof setTimeout> | null = null;
    let deleteInterval: ReturnType<typeof setInterval> | null = null;
    let pauseAfterDeleteTimer: ReturnType<typeof setTimeout> | null = null;
    let typeInterval: ReturnType<typeof setInterval> | null = null;
    let pressTimer: ReturnType<typeof setTimeout> | null = null;
    let sendTimer: ReturnType<typeof setTimeout> | null = null;

    const startTypingFinalReply = () => {
      if (isNonTypedAttachment) {
        pressTimer = setTimeout(() => {
          setIsPressingSend(true);
          sendTimer = setTimeout(() => {
            setDraft('');
            setIsPressingSend(false);
            setIsAutoTyping(false);
            onSendMessageRef.current(chatId, replyText, replyTime);
          }, 180);
        }, 420);
        return;
      }

      charIndex = 0;
      typeInterval = setInterval(() => {
        charIndex += 1;
        setDraft(replyText.slice(0, charIndex));

        if (charIndex >= replyText.length) {
          if (typeInterval) clearInterval(typeInterval);
          pressTimer = setTimeout(() => {
            setIsPressingSend(true);
            sendTimer = setTimeout(() => {
              setDraft('');
              setIsPressingSend(false);
              setIsAutoTyping(false);
              onSendMessageRef.current(chatId, replyText, replyTime);
            }, 180);
          }, 260);
        }
      }, 26);
    };

    const startDelay = setTimeout(() => {
      if (replyTime) {
        onAdvanceTimeRef.current?.(replyTime);
      }

      if (hesitationText) {
        let hesIndex = 0;
        hesitationInterval = setInterval(() => {
          hesIndex += 1;
          setDraft(hesitationText.slice(0, hesIndex));

          if (hesIndex >= hesitationText.length) {
            if (hesitationInterval) clearInterval(hesitationInterval);
            pauseBeforeDeleteTimer = setTimeout(() => {
              let remaining = hesitationText.length;
              deleteInterval = setInterval(() => {
                remaining -= 1;
                setDraft(hesitationText.slice(0, Math.max(0, remaining)));
                if (remaining <= 0) {
                  if (deleteInterval) clearInterval(deleteInterval);
                  pauseAfterDeleteTimer = setTimeout(() => {
                    startTypingFinalReply();
                  }, 360);
                }
              }, 24);
            }, 780);
          }
        }, 28);
      } else {
        startTypingFinalReply();
      }
    }, initialPauseMs);

    return () => {
      clearTimeout(startDelay);
      if (hesitationInterval) clearInterval(hesitationInterval);
      if (pauseBeforeDeleteTimer) clearTimeout(pauseBeforeDeleteTimer);
      if (deleteInterval) clearInterval(deleteInterval);
      if (pauseAfterDeleteTimer) clearTimeout(pauseAfterDeleteTimer);
      if (typeInterval) clearInterval(typeInterval);
      if (pressTimer) clearTimeout(pressTimer);
      if (sendTimer) clearTimeout(sendTimer);
    };
  }, [
    shouldAutoTypeMe,
    activeChat?.id,
    scriptIndex,
    nextStep?.id,
    nextStep?.text,
    nextStep?.time,
    nextStep?.hesitationDraft,
    nextStep?.imageUrl,
    nextStep?.imageUrls,
    nextStep?.media?.type,
  ]);

  const handleSend = () => {
    if (!activeChat || !draft.trim() || isAutoTyping) return;
    onSendMessage(activeChat.id, draft.trim());
    setDraft('');
  };

  if (!activeChat) {
    return (
      <div
        className={`flex h-full flex-col pt-[90px] pb-6 ${
          isLight ? 'bg-white text-[#111b21]' : 'bg-[#0b141a] text-white'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b px-4 pb-3 ${
            isLight ? 'border-black/[0.07]' : 'border-white/10'
          }`}
        >
          <h1 className="text-[26px] font-bold tracking-tight">Chats</h1>
          {!readOnly && onCreateChat && (
            <button
              type="button"
              onClick={() => setNewChatOpen((v) => !v)}
              aria-label="New chat"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#00a884] text-[#0b141a] transition-transform active:scale-95"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>
        {newChatOpen && onCreateChat && (
          <div
            className={`space-y-2 border-b px-4 py-3 ${
              isLight
                ? 'border-black/[0.07] bg-zinc-50'
                : 'border-white/10 bg-[#111b21]'
            }`}
          >
            <input
              value={newChatName}
              onChange={(e) => setNewChatName(e.target.value)}
              placeholder="Contact name"
              className={`w-full rounded-lg border px-3 py-1.5 text-[13px] outline-none ${
                isLight
                  ? 'border-black/10 bg-white text-[#111b21]'
                  : 'border-white/10 bg-[#202c33] text-white placeholder:text-zinc-400'
              }`}
            />
            <div className="flex gap-2">
              <input
                value={newChatNumber}
                onChange={(e) => setNewChatNumber(e.target.value)}
                placeholder="Phone number (optional)"
                className={`flex-1 rounded-lg border px-3 py-1.5 text-[13px] outline-none ${
                  isLight
                    ? 'border-black/10 bg-white text-[#111b21]'
                    : 'border-white/10 bg-[#202c33] text-white placeholder:text-zinc-400'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  if (!newChatName.trim()) return;
                  onCreateChat(
                    newChatName.trim(),
                    newChatNumber.trim() || '+1 555-0100'
                  );
                  setNewChatName('');
                  setNewChatNumber('');
                  setNewChatOpen(false);
                }}
                className="rounded-lg bg-[#00a884] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0b141a]"
              >
                Start
              </button>
            </div>
          </div>
        )}
        <div
          className={`no-scrollbar flex-1 divide-y overflow-y-auto ${
            isLight ? 'divide-black/[0.06]' : 'divide-white/5'
          }`}
        >
          {chats.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <p
                className={`text-[15px] font-semibold ${
                  isLight ? 'text-[#111b21]' : 'text-white'
                }`}
              >
                No chats yet
              </p>
              <p
                className={`mt-1 text-[12.5px] ${
                  isLight ? 'text-[#667781]' : 'text-zinc-400'
                }`}
              >
                Tap + above to start a new conversation.
              </p>
            </div>
          ) : (
            chats.map((chat) => {
            const last = chat.messages[chat.messages.length - 1];
            return (
              <button
                key={chat.id}
                type="button"
                onClick={() => onSelectChat(chat.id)}
                className={`flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors ${
                  isLight ? 'hover:bg-black/[0.03]' : 'hover:bg-white/5'
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full text-[16px] font-semibold uppercase ${
                    isLight
                      ? 'bg-[#dfe5e7] text-[#54656f]'
                      : 'bg-[#2a3942] text-white/80'
                  }`}
                >
                  {chat.avatarUrl ? (
                    <img
                      src={chat.avatarUrl}
                      alt={chat.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    chat.name[0]
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[15px] font-semibold ${
                        isLight ? 'text-[#111b21]' : 'text-white'
                      }`}
                    >
                      {chat.name}
                    </span>
                    {chat.lastTime && (
                      <span
                        className={`text-[11.5px] ${
                          isLight ? 'text-[#667781]' : 'text-zinc-400'
                        }`}
                      >
                        {chat.lastTime}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p
                      className={`truncate text-[13px] ${
                        chat.isTyping
                          ? isLight
                            ? 'font-medium text-[#00a884]'
                            : 'font-medium text-emerald-400'
                          : isLight
                          ? 'text-[#667781]'
                          : 'text-zinc-400'
                      }`}
                    >
                      {chat.isTyping
                        ? 'typing...'
                        : last
                        ? last.media?.type === 'live-location'
                          ? (
                            <span className="inline-flex items-center gap-1">
                              <MapPin
                                className={`h-3 w-3 shrink-0 ${
                                  isLight ? 'text-[#00a884]' : 'text-emerald-400'
                                }`}
                              />
                              <span>
                                {last.senderName ? `${last.senderName}: ` : ''}
                                {last.media.durationLabel}
                              </span>
                            </span>
                          )
                          : last.media?.type === 'voice-message'
                          ? (
                            <span className="inline-flex items-center gap-1">
                              <Mic
                                className={`h-3 w-3 shrink-0 ${
                                  isLight ? 'text-[#34b7f1]' : 'text-[#53bdeb]'
                                }`}
                              />
                              <span>
                                {last.senderName ? `${last.senderName}: ` : ''}
                                Voice message ({last.media.durationLabel})
                              </span>
                            </span>
                          )
                          : last.senderName
                          ? (
                            <>
                              <span
                                className="font-semibold"
                                style={{
                                  color: getGroupSenderColor(last.senderName, isLight),
                                }}
                              >
                                {last.senderName}:
                              </span>{' '}
                              {last.text ||
                                (last.imageUrls?.length
                                  ? '📷 Photos'
                                  : last.imageUrl
                                  ? '📷 Photo'
                                  : '')}
                            </>
                          )
                          : last.text ||
                            (last.imageUrls?.length
                              ? '📷 Photos'
                              : last.imageUrl
                              ? '📷 Photo'
                              : '')
                        : getChatOnlineStatus(chat)}
                    </p>
                    {chat.unread > 0 && (
                      <span
                        className={`flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#25d366] px-1.5 text-[11px] font-bold ${
                          isLight ? 'text-white' : 'text-[#0b141a]'
                        }`}
                      >
                        {chat.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full flex-col pt-[90px] pb-5 ${
        isLight ? 'bg-[#efeae2] text-[#111b21]' : 'bg-[#0b141a] text-white'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between gap-2 border-b px-2.5 py-2.5 ${
          isLight
            ? 'border-black/[0.08] bg-[#f7f7f7]/95 backdrop-blur-md'
            : 'border-white/10 bg-[#111b21]'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDraft('');
              onSelectChat(null);
            }}
            aria-label="Back to chats"
            className={`flex h-9 w-8 shrink-0 items-center justify-center rounded-lg ${
              isLight
                ? 'text-[#111b21]/85 hover:bg-black/5'
                : 'text-white/85 hover:bg-white/10'
            }`}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-[13px] font-semibold ${
              isLight ? 'bg-[#dfe5e7] text-[#54656f]' : 'bg-[#2a3942]'
            }`}
          >
            {activeChat.avatarUrl ? (
              <img
                src={activeChat.avatarUrl}
                alt={activeChat.name}
                className="h-full w-full object-cover"
              />
            ) : (
              activeChat.name[0]
            )}
          </div>
          <div className="min-w-0">
            <p
              className={`truncate text-[15px] font-semibold leading-tight ${
                isLight ? 'text-[#111b21]' : 'text-white'
              }`}
            >
              {activeChat.name}
            </p>
            <p
              className={`truncate text-[11px] ${
                isPeerTypingReply || activeChatStatus === 'Online'
                  ? isLight
                    ? 'font-medium text-[#00a884]'
                    : 'font-medium text-emerald-400'
                  : isLight
                  ? 'text-[#667781]'
                  : 'text-zinc-400'
              }`}
            >
              {isPeerTypingReply ? 'typing...' : activeChatStatus}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {hasRemainingScript && onSkipMessages && (
            <button
              type="button"
              onClick={() => {
                setDraft('');
                setIsAutoTyping(false);
                setIsPressingSend(false);
                onSkipMessages(activeChat.id);
              }}
              aria-label="Skip remaining messages"
              title="Show all messages without waiting"
              className={`flex h-9 items-center gap-1 rounded-lg border px-2.5 text-[11.5px] font-semibold transition-colors active:scale-95 ${
                isLight
                  ? 'border-emerald-600/30 bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20'
                  : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
              }`}
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>Skip</span>
            </button>
          )}
          {!readOnly && (
            <button
              type="button"
              onClick={() => onStartCall(activeChat.name, activeChat.number)}
              aria-label={`Call ${activeChat.name}`}
              className={`flex h-9 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                isLight
                  ? 'border-black/10 bg-white text-[#111b21] hover:bg-zinc-100'
                  : 'border-white/10 bg-[#1d272d] text-white/90 hover:bg-[#27343c]'
              }`}
            >
              <Phone className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages Stream */}
      <div
        className="no-scrollbar min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pt-3 pb-5"
        style={{
          backgroundImage: isLight
            ? 'radial-gradient(rgba(17,27,33,0.06) 1px, transparent 0)'
            : 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)',
          backgroundSize: '18px 18px',
        }}
      >
        {activeChat.messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div
              className={`rounded-2xl border px-4 py-3 text-[12.5px] leading-relaxed ${
                isLight
                  ? 'border-black/10 bg-white/90 text-[#54656f]'
                  : 'border-white/10 bg-[#111b21]/90 text-zinc-400'
              }`}
            >
              No messages in this chat yet. Messages are end-to-end encrypted.
            </div>
          </div>
        ) : (
          activeChat.messages.map((msg, idx) => {
            const isMe = msg.sender === 'me';
            const dateLabel = resolveMessageDateLabel(msg, currentChapter);
            const prevDateLabel =
              idx > 0
                ? resolveMessageDateLabel(
                    activeChat.messages[idx - 1],
                    currentChapter
                  )
                : null;
            const showDateSeparator = idx === 0 || dateLabel !== prevDateLabel;
            return (
              <React.Fragment key={msg.id}>
                {showDateSeparator && (
                  <div className="my-2 flex justify-center">
                    <span
                      className={`rounded-lg border px-3 py-1 text-[11px] font-medium shadow-xs ${
                        isLight
                          ? 'border-black/[0.06] bg-white/95 text-[#54656f]'
                          : 'border-white/[0.06] bg-[#182229]/95 text-[#8696a0]'
                      }`}
                    >
                      {dateLabel}
                    </span>
                  </div>
                )}
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                <div
                  className={`relative max-w-[84%] rounded-[14px] px-3 py-2 text-[14px] leading-[1.38] shadow-sm ${
                    isLight
                      ? isMe
                        ? 'rounded-tr-[4px] bg-[#d9fdd3] text-[#111b21]'
                        : 'rounded-tl-[4px] bg-white text-[#111b21]'
                      : isMe
                      ? 'rounded-tr-[4px] bg-[#005c4b] text-[#e9edef]'
                      : 'rounded-tl-[4px] bg-[#202c33] text-[#e9edef]'
                  }`}
                >
                  {!isMe && msg.senderName && (
                    <p
                      className="mb-0.5 text-[11.5px] font-bold"
                      style={{ color: getGroupSenderColor(msg.senderName, isLight) }}
                    >
                      {msg.senderName}
                    </p>
                  )}
                  {msg.attachment && (
                    <div
                      className={`mb-1.5 flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left ${
                        isLight
                          ? 'border-black/10 bg-black/[0.04]'
                          : 'border-white/15 bg-black/35'
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          isLight
                            ? 'bg-blue-500/15 text-blue-600'
                            : 'bg-blue-500/20 text-blue-300'
                        }`}
                      >
                        <FileText className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-[12.5px] font-semibold ${
                            isLight ? 'text-[#111b21]' : 'text-white'
                          }`}
                        >
                          {msg.attachment.title}
                        </p>
                        <p
                          className={`truncate text-[11px] ${
                            isLight ? 'text-[#54656f]' : 'text-zinc-400'
                          }`}
                        >
                          {msg.attachment.subtitle}
                        </p>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 ${
                          isLight ? 'text-blue-600' : 'text-blue-300'
                        }`}
                      />
                    </div>
                  )}
                  {msg.pdfAttachment && (
                    <button
                      type="button"
                      onClick={() => onOpenPdfDocument?.(msg.pdfAttachment!.id)}
                      className={`mb-1.5 flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                        isLight
                          ? 'border-red-500/20 bg-red-500/[0.06] hover:bg-red-500/[0.1]'
                          : 'border-red-400/25 bg-black/35 hover:bg-black/50'
                      }`}
                    >
                      <div
                        className={`flex h-10 w-9 shrink-0 flex-col items-center justify-center rounded-lg ${
                          isLight
                            ? 'bg-red-500/15 text-red-600'
                            : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        <FileText className="h-4 w-4" />
                        <span className="mt-0.5 text-[8px] font-bold tracking-wider uppercase">
                          PDF
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-[12.5px] font-semibold ${
                            isLight ? 'text-[#111b21]' : 'text-white'
                          }`}
                        >
                          {msg.pdfAttachment.title}
                        </p>
                        <p
                          className={`truncate text-[11px] ${
                            isLight ? 'text-[#54656f]' : 'text-zinc-400'
                          }`}
                        >
                          {msg.pdfAttachment.subtitle}
                        </p>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 ${
                          isLight ? 'text-red-600' : 'text-red-300'
                        }`}
                      />
                    </button>
                  )}

                  {msg.media?.type === 'live-location' && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveLiveLocation({
                          senderName:
                            msg.media?.type === 'live-location'
                              ? msg.media.senderName
                              : activeChat.name,
                          locationLabel:
                            msg.media?.type === 'live-location'
                              ? msg.media.locationLabel
                              : '',
                          durationLabel:
                            msg.media?.type === 'live-location'
                              ? msg.media.durationLabel
                              : 'Sharing live location · 15 hours',
                          statusLabel:
                            msg.media?.type === 'live-location'
                              ? msg.media.statusLabel
                              : 'Live now',
                          expiresAtLabel:
                            msg.media?.type === 'live-location'
                              ? msg.media.expiresAtLabel
                              : undefined,
                          avatarUrl:
                            (msg.media?.type === 'live-location'
                              ? msg.media.avatarUrl
                              : undefined) ?? activeChat.avatarUrl,
                          time: msg.time,
                          mapTheme:
                            msg.media?.type === 'live-location'
                              ? msg.media.mapTheme
                              : undefined,
                          mapPinId:
                            msg.media?.type === 'live-location'
                              ? msg.media.mapPinId
                              : undefined,
                        })
                      }
                      className={`mb-1.5 block w-[238px] max-w-full overflow-hidden rounded-xl border text-left transition-colors ${
                        isLight
                          ? 'border-black/10 bg-white hover:border-emerald-600/35 hover:bg-zinc-50'
                          : 'border-white/12 bg-[#142027] hover:border-emerald-400/35 hover:bg-[#17262e]'
                      }`}
                    >
                      <div className="relative h-[126px] w-full overflow-hidden bg-[#102028]">
                        <svg
                          viewBox="0 0 240 126"
                          className="h-full w-full"
                          aria-hidden="true"
                        >
                          <rect width="240" height="126" fill="#131c27" />
                          <rect x="12" y="14" width="56" height="32" rx="5" fill="#1a2636" />
                          <rect x="82" y="10" width="68" height="36" rx="5" fill="#183229" />
                          <rect x="166" y="14" width="60" height="34" rx="5" fill="#1a2636" />
                          <rect x="16" y="72" width="60" height="42" rx="6" fill="#1a2636" />
                          <rect x="94" y="70" width="60" height="42" rx="6" fill="#1b293a" />
                          <rect x="170" y="68" width="56" height="44" rx="6" fill="#183229" />
                          {/* Spree curve */}
                          <path
                            d="M0 54 Q65 44 120 60 T240 52"
                            fill="none"
                            stroke="#123d63"
                            strokeWidth="12"
                          />
                          <path d="M0 62 L240 58" stroke="#2d4159" strokeWidth="5.5" />
                          <path d="M76 0 L80 126" stroke="#26384d" strokeWidth="5" />
                          <path d="M160 0 L156 126" stroke="#2d4159" strokeWidth="6" />
                          <circle
                            cx="120"
                            cy="60"
                            r="30"
                            fill="#10b981"
                            fillOpacity="0.14"
                            stroke="#34d399"
                            strokeOpacity="0.35"
                            strokeWidth="1"
                          />
                        </svg>

                        <div className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-300 backdrop-blur-sm">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                          <span>LIVE · {getLiveLocationHoursTag(msg.media.durationLabel)}H</span>
                        </div>

                        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                          <span className="absolute -inset-2.5 animate-ping rounded-full bg-emerald-400/30" />
                          <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-400 bg-[#1f2c34] text-[12px] font-bold text-white shadow-lg">
                            {((msg.media.type === 'live-location'
                              ? msg.media.avatarUrl
                              : undefined) ?? activeChat.avatarUrl) ? (
                              <img
                                src={
                                  (msg.media.type === 'live-location'
                                    ? msg.media.avatarUrl
                                    : undefined) ?? activeChat.avatarUrl
                                }
                                alt={msg.media.senderName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              msg.media.senderName[0]
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="px-3 py-2.5">
                        <p
                          className={`truncate text-[12.5px] font-semibold ${
                            isLight ? 'text-[#111b21]' : 'text-white'
                          }`}
                        >
                          {msg.media.durationLabel}
                        </p>
                        <p
                          className={`mt-0.5 truncate text-[11px] ${
                            isLight ? 'text-[#54656f]' : 'text-zinc-300'
                          }`}
                        >
                          {msg.media.locationLabel}
                        </p>
                        <p
                          className={`mt-1 flex items-center gap-1 text-[10.5px] font-medium ${
                            isLight ? 'text-emerald-700' : 'text-emerald-300'
                          }`}
                        >
                          <Clock className="h-3 w-3 shrink-0" />
                          <span>{msg.media.statusLabel}</span>
                        </p>
                        <div
                          className={`mt-2 flex items-center justify-between border-t pt-2 text-[11.5px] font-semibold ${
                            isLight
                              ? 'border-black/[0.08] text-[#027eb5]'
                              : 'border-white/10 text-[#53bdeb]'
                          }`}
                        >
                          <span>View live location</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </div>
                      </div>
                    </button>
                  )}
                  {msg.media?.type === 'voice-message' && (
                    <VoiceMessageBubble
                      durationLabel={msg.media.durationLabel}
                      durationSeconds={msg.media.durationSeconds}
                      transcription={msg.media.transcription}
                      avatarUrl={msg.media.avatarUrl ?? activeChat.avatarUrl}
                      senderInitial={
                        isMe ? 'M' : (msg.senderName ?? activeChat.name)[0] ?? 'S'
                      }
                      isMe={isMe}
                      isLight={isLight}
                    />
                  )}
                  {msg.imageUrls && msg.imageUrls.length > 0 && (
                    <div
                      className={`mb-1.5 grid w-[224px] grid-cols-2 gap-1 overflow-hidden rounded-xl border p-1 ${
                        isLight
                          ? 'border-black/10 bg-black/5'
                          : 'border-white/10 bg-black/30'
                      }`}
                    >
                      {msg.imageUrls.slice(0, 3).map((imgUrl, imgIdx) => (
                        <button
                          key={`${msg.id}-img-${imgIdx}`}
                          type="button"
                          onClick={() =>
                            setActiveImageGallery({
                              images: msg.imageUrls!,
                              index: imgIdx,
                            })
                          }
                          className="group relative aspect-square w-full overflow-hidden rounded-lg bg-black/40 focus:outline-none"
                        >
                          <img
                            src={imgUrl}
                            alt={`Attachment ${imgIdx + 1}`}
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                        </button>
                      ))}
                      {msg.blurredPhotoLabel && (
                        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-black/60 select-none">
                          <img
                            src={
                              msg.imageUrls[msg.imageUrls.length - 1] ??
                              msg.imageUrls[0]
                            }
                            alt=""
                            aria-hidden="true"
                            className="h-full w-full scale-110 object-cover brightness-50 blur-[6px]"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/45 px-2 text-center">
                            <span className="text-[12.5px] font-semibold tracking-tight text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                              {msg.blurredPhotoLabel}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {msg.imageUrl && (
                    <div
                      className={`mb-1.5 overflow-hidden rounded-xl border ${
                        isLight
                          ? 'border-black/10 bg-black/5'
                          : 'border-white/10 bg-black/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageGallery({
                            images: [msg.imageUrl!],
                            index: 0,
                          })
                        }
                        className="block w-full focus:outline-none"
                      >
                        <img
                          src={msg.imageUrl}
                          alt={msg.senderName ?? 'Photo attachment'}
                          className="max-h-[240px] w-full object-cover"
                        />
                      </button>
                    </div>
                  )}
                  {msg.articleAttachment && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenArticleLink?.(msg.articleAttachment!.articleId)
                      }
                      className={`mb-2 flex w-full flex-col gap-1.5 rounded-xl border p-2.5 text-left transition-colors ${
                        isLight
                          ? 'border-red-500/20 bg-red-500/[0.05] hover:bg-red-500/[0.09]'
                          : 'border-red-400/25 bg-black/40 hover:bg-black/55'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          className={`inline-flex min-w-0 items-center gap-1.5 text-[10.5px] font-bold tracking-wide uppercase ${
                            isLight ? 'text-red-600' : 'text-red-400'
                          }`}
                        >
                          <Newspaper className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{msg.articleAttachment.source}</span>
                        </span>
                        <ExternalLink
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isLight ? 'text-sky-600' : 'text-sky-400'
                          }`}
                        />
                      </div>
                      <p
                        className={`line-clamp-3 text-[12.5px] leading-snug font-semibold ${
                          isLight ? 'text-[#111b21]' : 'text-white'
                        }`}
                      >
                        {msg.articleAttachment.title}
                      </p>
                      <p
                        className={`truncate text-[10.5px] ${
                          isLight ? 'text-sky-700' : 'text-sky-300/90'
                        }`}
                      >
                        Tap to read full breaking report
                      </p>
                    </button>
                  )}
                  {msg.articleAttachment ? (
                    <div className="flex flex-col gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenArticleLink?.(msg.articleAttachment!.articleId)
                        }
                        className={`block w-full cursor-pointer text-left text-[12.5px] leading-[1.45] break-all underline underline-offset-2 ${
                          isLight
                            ? 'text-[#027eb5] decoration-[#027eb5]/60 hover:text-sky-700'
                            : 'text-[#53bdeb] decoration-[#53bdeb]/70 hover:text-sky-200'
                        }`}
                      >
                        {msg.text}
                      </button>
                      <div
                        className={`flex items-center justify-end gap-1 text-[10px] leading-none tabular-nums ${
                          isLight ? 'text-[#667781]' : 'text-white/60'
                        }`}
                      >
                        <span>{msg.time}</span>
                        {isMe && (
                          <CheckCheck
                            className={`h-3.5 w-3.5 ${
                              msg.read
                                ? isLight
                                  ? 'text-[#34b7f1]'
                                  : 'text-[#53bdeb]'
                                : isLight
                                ? 'text-[#667781]'
                                : 'text-white/50'
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  ) : msg.media?.type === 'voice-message' ||
                    (Boolean(msg.pdfAttachment) && !msg.text) ||
                    ((Boolean(msg.imageUrl) || Boolean(msg.imageUrls?.length)) &&
                      (!msg.text || msg.text === '📷 Image attached')) ||
                    (msg.media?.type === 'live-location' &&
                      (!msg.text ||
                        msg.text === msg.media.durationLabel ||
                        msg.text === 'Live location · 15 hours' ||
                        msg.text === 'Live location · 8 hours' ||
                        msg.text === '📍 Live location shared (8 hours)' ||
                        msg.text === 'Live location')) ? (
                    <div
                      className={`mt-1 flex items-center justify-end gap-1 text-[10px] leading-none tabular-nums ${
                        isLight ? 'text-[#667781]' : 'text-white/60'
                      }`}
                    >
                      <span>{msg.time}</span>
                      {isMe && (
                        <CheckCheck
                          className={`h-3.5 w-3.5 ${
                            msg.read
                              ? isLight
                                ? 'text-[#34b7f1]'
                                : 'text-[#53bdeb]'
                              : isLight
                              ? 'text-[#667781]'
                              : 'text-white/50'
                          }`}
                        />
                      )}
                    </div>
                  ) : (
                    <>
                      <span className="whitespace-pre-wrap break-words">{msg.text}</span>
                      <span
                        className={`ml-2 inline-flex translate-y-[2px] items-center gap-1 text-[10px] tabular-nums ${
                          isLight ? 'text-[#667781]' : 'text-white/60'
                        }`}
                      >
                        {msg.time}
                        {isMe && (
                          <CheckCheck
                            className={`h-3.5 w-3.5 ${
                              msg.read
                                ? isLight
                                  ? 'text-[#34b7f1]'
                                  : 'text-[#53bdeb]'
                                : isLight
                                ? 'text-[#667781]'
                                : 'text-white/50'
                            }`}
                          />
                        )}
                      </span>
                    </>
                  )}
                </div>
                </motion.div>
              </React.Fragment>
            );
          })
        )}

        {isPeerTypingReply && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div
              className={`flex items-center gap-1.5 rounded-[14px] rounded-tl-[4px] px-3.5 py-2.5 ${
                isLight ? 'bg-white text-[#667781] shadow-xs' : 'bg-[#202c33] text-zinc-300'
              }`}
            >
              {[0, 0.18, 0.36].map((delay, idx) => (
                <motion.span
                  key={idx}
                  animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    delay,
                    ease: 'easeInOut',
                  }}
                  className={`h-1.5 w-1.5 rounded-full ${
                    isLight ? 'bg-[#667781]' : 'bg-zinc-300'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        )}
        <div ref={endRef} />
      </div>

      {!readOnly && showAttachMenu && (
        <div className="flex items-center gap-2 border-t border-white/10 bg-[#111b21] px-4 py-2.5">
          <button
            type="button"
            onClick={() => {
              setShowAttachMenu(false);
              onOpenMaps();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/20 px-3 py-1.5 text-[12px] font-medium text-emerald-300"
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Open Maps</span>
          </button>
        </div>
      )}

      {/* Bottom Responsive Input Bar or Read-Only Notice */}
      {readOnly ? (
        <div
          className={`flex items-center justify-center border-t px-4 py-2.5 text-[11.5px] font-medium ${
            isLight
              ? 'border-black/[0.08] bg-[#f7f7f7] text-[#54656f]'
              : 'border-white/10 bg-[#111b21] text-zinc-400'
          }`}
        >
          {readOnlyNotice || 'Read only'}
        </div>
      ) : (
        <div className="flex items-end gap-2 bg-[#111b21] px-2.5 pt-2 pb-1">
          <button
            type="button"
            onClick={() => setShowAttachMenu((v) => !v)}
            aria-label="Attach"
            className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1d272d] text-zinc-300 hover:text-white"
          >
            <Plus className="h-5 w-5" />
          </button>

          <div className="flex flex-1 items-center rounded-[20px] bg-[#202c33] px-3.5 py-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={draft}
              readOnly={isAutoTyping}
              onChange={(e) => {
                if (!isAutoTyping) setDraft(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Message"
              className="no-scrollbar max-h-[128px] w-full resize-none overflow-y-auto bg-transparent text-[14px] leading-[1.35] text-white outline-none placeholder:text-zinc-400"
            />
          </div>

          {draft.trim() ? (
            <motion.button
              type="button"
              onClick={handleSend}
              animate={{ scale: isPressingSend ? 0.84 : 1 }}
              transition={{ duration: 0.12 }}
              aria-label="Send message"
              className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-[#0b141a]"
            >
              <Send className="h-4 w-4" />
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={() => setShowAttachMenu((v) => !v)}
              aria-label="Camera"
              className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1d272d] text-zinc-300 hover:text-white"
            >
              <Camera className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {activeLiveLocation && (
        <div
          className={`absolute inset-0 z-30 flex flex-col pt-[90px] pb-5 ${
            isLight ? 'bg-white text-[#111b21]' : 'bg-[#0b141a] text-white'
          }`}
        >
          <div
            className={`flex items-center justify-between border-b px-3 py-2.5 ${
              isLight
                ? 'border-black/[0.08] bg-[#f7f7f7]'
                : 'border-white/10 bg-[#111b21]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveLiveLocation(null)}
                aria-label="Close live location"
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  isLight
                    ? 'text-[#111b21]/80 hover:bg-black/5'
                    : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <X className="h-5 w-5" />
              </button>
              <div>
                <p
                  className={`text-[14.5px] font-semibold ${
                    isLight ? 'text-[#111b21]' : 'text-white'
                  }`}
                >
                  {activeLiveLocation.senderName}&apos;s live location
                </p>
                <p
                  className={`text-[11px] ${
                    isLight ? 'text-emerald-700' : 'text-emerald-400'
                  }`}
                >
                  {activeLiveLocation.statusLabel}
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-semibold ${
                isLight
                  ? 'bg-emerald-500/15 text-emerald-700'
                  : 'bg-emerald-500/15 text-emerald-300'
              }`}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              {getLiveLocationHoursTag(activeLiveLocation.durationLabel)}h Live
            </span>
          </div>

          <div className="relative flex-1 overflow-hidden bg-[#101924]">
            <svg
              viewBox="0 0 360 440"
              className="h-full w-full"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <rect width="360" height="440" fill="#131c27" />
              <rect x="20" y="28" width="96" height="68" rx="10" fill="#192536" />
              <rect x="136" y="22" width="108" height="74" rx="10" fill="#173329" />
              <rect x="262" y="30" width="80" height="66" rx="10" fill="#192536" />
              <rect x="20" y="122" width="98" height="84" rx="10" fill="#192536" />
              <rect x="138" y="124" width="104" height="82" rx="10" fill="#1c2a3c" />
              <rect x="262" y="120" width="80" height="86" rx="10" fill="#173329" />
              <rect x="24" y="236" width="96" height="78" rx="10" fill="#192536" />
              <rect x="138" y="234" width="104" height="80" rx="10" fill="#192536" />
              <rect x="262" y="238" width="78" height="76" rx="10" fill="#162e26" />
              <path
                d="M0 108 Q120 96 220 116 T360 104"
                fill="none"
                stroke="#123d63"
                strokeWidth="18"
              />
              <path d="M0 220 L360 224" stroke="#2d4159" strokeWidth="12" />
              <path d="M0 328 L360 332" stroke="#223246" strokeWidth="8" />
              <path d="M126 0 L130 440" stroke="#27394f" strokeWidth="10" />
              <path d="M250 0 L252 440" stroke="#2d4159" strokeWidth="11" />
              <text
                x="188"
                y="174"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontWeight="600"
                letterSpacing="1.4"
                opacity="0.7"
              >
                BERLIN · MITTE
              </text>
              <circle
                cx="188"
                cy="166"
                r="58"
                fill="#10b981"
                fillOpacity="0.12"
                stroke="#34d399"
                strokeOpacity="0.35"
                strokeWidth="1.5"
              />
            </svg>

            <div className="pointer-events-none absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2">
              <span className="absolute -inset-4 animate-ping rounded-full bg-emerald-400/25" />
              <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-400 bg-[#1f2c34] text-[15px] font-bold text-white shadow-xl">
                {activeLiveLocation.avatarUrl ? (
                  <img
                    src={activeLiveLocation.avatarUrl}
                    alt={activeLiveLocation.senderName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  activeLiveLocation.senderName[0]
                )}
              </div>
            </div>
          </div>

          <div
            className={`border-t px-4 py-3.5 ${
              isLight
                ? 'border-black/[0.08] bg-[#f7f7f7]'
                : 'border-white/10 bg-[#111b21]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-[14px] font-semibold ${
                  isLight ? 'bg-[#dfe5e7] text-[#54656f]' : 'bg-[#2a3942]'
                }`}
              >
                {activeLiveLocation.avatarUrl ? (
                  <img
                    src={activeLiveLocation.avatarUrl}
                    alt={activeLiveLocation.senderName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  activeLiveLocation.senderName[0]
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-[14px] font-semibold ${
                    isLight ? 'text-[#111b21]' : 'text-white'
                  }`}
                >
                  {activeLiveLocation.senderName}
                </p>
                <p
                  className={`text-[12px] ${
                    isLight ? 'text-[#54656f]' : 'text-zinc-300'
                  }`}
                >
                  {activeLiveLocation.locationLabel}
                </p>
                <p
                  className={`mt-1 text-[11px] ${
                    isLight ? 'text-emerald-700' : 'text-emerald-400'
                  }`}
                >
                  {activeLiveLocation.durationLabel} · Started {activeLiveLocation.time}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const pinId = activeLiveLocation.mapPinId;
                setActiveLiveLocation(null);
                onOpenMaps(pinId);
              }}
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00a884] px-4 py-2.5 text-[13px] font-semibold transition-colors hover:bg-[#06bf97] ${
                isLight ? 'text-white' : 'text-[#0b141a]'
              }`}
            >
              <Navigation className="h-4 w-4" />
              <span>Open Maps</span>
            </button>
          </div>
        </div>
      )}

      {activeImageGallery && (
        <div className="absolute inset-0 z-30 flex flex-col bg-black/95 pt-[52px] pb-6 text-white">
          <div className="flex items-center justify-between px-4 py-2.5">
            <span className="text-[13px] font-medium text-white/80 tabular-nums">
              {activeImageGallery.index + 1} / {activeImageGallery.images.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveImageGallery(null)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-3">
            <img
              src={activeImageGallery.images[activeImageGallery.index]}
              alt={`Attachment ${activeImageGallery.index + 1}`}
              className="max-h-full max-w-full rounded-xl object-contain"
            />
            {activeImageGallery.images.length > 1 && (
              <>
                <button
                  type="button"
                  disabled={activeImageGallery.index === 0}
                  onClick={() =>
                    setActiveImageGallery((prev) =>
                      prev
                        ? { ...prev, index: Math.max(0, prev.index - 1) }
                        : null
                    )
                  }
                  className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition-opacity disabled:opacity-25"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  disabled={
                    activeImageGallery.index >=
                    activeImageGallery.images.length - 1
                  }
                  onClick={() =>
                    setActiveImageGallery((prev) =>
                      prev
                        ? {
                            ...prev,
                            index: Math.min(
                              prev.images.length - 1,
                              prev.index + 1
                            ),
                          }
                        : null
                    )
                  }
                  className="absolute right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition-opacity disabled:opacity-25"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
