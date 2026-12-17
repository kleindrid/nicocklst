import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Copy,
  Delete,
  FastForward,
  FileText,
  Globe,
  Heart,
  Home,
  LayoutGrid,
  Lock,
  Mail,
  MessageCircle,
  MoreHorizontal,
  MoreVertical,
  Pencil,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  PhoneOutgoing,
  Plus,
  Repeat2,
  RotateCw,
  Search,
  Send,
  Share,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  ActiveCall,
  CallLogItem,
  DirectMessageThread,
  IgActivityAlert,
  IgPost,
  IgStoryItem,
  JournalEntry,
  JournalScriptedIntro,
  SafariTab,
  SocialPost,
} from '../../types/phone';
import {
  CHARACTER_ACCOUNTS,
  DEFAULT_USER_ACCOUNT,
  NEWS_ARTICLES,
} from '../../data/initialData';
import { resolveMessageDateLabel } from '../../utils/chatDates';
import {
  getDialogueCardBorderClass,
  getDialogueTextColorClass,
  getSpeakerColorClass,
} from '../../utils/speakerColors';
import { playPageTurnSound } from '../../utils/sounds';

const USER_ACCOUNT = DEFAULT_USER_ACCOUNT;

const isVerifiedAccount = (accountId: string): boolean =>
  CHARACTER_ACCOUNTS.some((a) => a.id === accountId && Boolean(a.verified));

const formatSocialCount = (value: number): string => {
  if (value >= 10000) {
    return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  if (value >= 1000) {
    return value.toLocaleString('en-US');
  }
  return String(value);
};

const VerifiedBadge: React.FC<{ className?: string }> = ({ className = 'h-[14px] w-[14px]' }) => (
  <svg
    viewBox="0 0 24 24"
    aria-label="Verified account"
    className={`inline-block shrink-0 ${className}`}
  >
    <path
      fill="#1d9bf0"
      d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34z"
    />
    <path
      fill="#ffffff"
      d="M10.54 16.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z"
    />
  </svg>
);

const getPostImages = (post: { imageUrl?: string; imageUrls?: string[] }): string[] => {
  if (post.imageUrls && post.imageUrls.length > 0) return post.imageUrls;
  return post.imageUrl ? [post.imageUrl] : [];
};

const XPostMedia: React.FC<{
  images: string[];
  alt: string;
  singleHeightClass?: string;
  gridItemHeightClass?: string;
  wrapperMarginClass?: string;
}> = ({
  images,
  alt,
  singleHeightClass = 'max-h-52',
  gridItemHeightClass = 'h-40',
  wrapperMarginClass = 'mt-2.5',
}) => {
  if (images.length === 0) return null;
  if (images.length === 1) {
    return (
      <div className={`${wrapperMarginClass} overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100`}>
        <img
          src={images[0]}
          alt={alt}
          className={`${singleHeightClass} w-full object-cover`}
        />
      </div>
    );
  }
  const visible = images.slice(0, 4);
  const extraCount = images.length - 4;
  return (
    <div
      className={`${wrapperMarginClass} grid grid-cols-2 gap-0.5 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100`}
    >
      {visible.map((src, idx) => {
        const spanFull = visible.length === 3 && idx === 0;
        const showMoreBadge = idx === 3 && extraCount > 0;
        return (
          <div
            key={`${src}-${idx}`}
            className={`relative overflow-hidden bg-zinc-100 ${spanFull ? 'col-span-2' : ''}`}
          >
            <img
              src={src}
              alt={`${alt} (${idx + 1})`}
              className={`${gridItemHeightClass} w-full object-cover`}
            />
            {showMoreBadge && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-[16px] font-bold text-white">
                +{extraCount}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const IgPostMedia: React.FC<{
  images: string[];
  alt: string;
  containerClassName: string;
  onClick?: () => void;
  onDoubleClick?: () => void;
}> = ({ images, alt, containerClassName, onClick, onDoubleClick }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(0, images.length - 1));

  if (images.length === 0) return null;
  if (images.length === 1) {
    return (
      <div
        onDoubleClick={onDoubleClick}
        onClick={onClick}
        className={containerClassName}
      >
        <img
          src={images[0]}
          alt={alt}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      onDoubleClick={onDoubleClick}
      onClick={onClick}
      className={`${containerClassName} relative select-none`}
    >
      <img
        src={images[safeIndex]}
        alt={`${alt} (${safeIndex + 1})`}
        className="h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-black/60 px-2 py-0.5 text-[10.5px] font-semibold text-white tabular-nums">
        {safeIndex + 1}/{images.length}
      </div>
      {safeIndex > 0 && (
        <button
          type="button"
          aria-label="Previous photo"
          onClick={(e) => {
            e.stopPropagation();
            setActiveIndex((prev) => Math.max(0, prev - 1));
          }}
          className="absolute top-1/2 left-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}
      {safeIndex < images.length - 1 && (
        <button
          type="button"
          aria-label="Next photo"
          onClick={(e) => {
            e.stopPropagation();
            setActiveIndex((prev) => Math.min(images.length - 1, prev + 1));
          }}
          className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
      <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/35 px-2 py-1">
        {images.map((_, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`View photo ${idx + 1}`}
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex(idx);
            }}
            className={`h-1.5 rounded-full transition-all ${
              idx === safeIndex ? 'w-3 bg-white' : 'w-1.5 bg-white/55'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

/* ---------------- 9. X (TWITTER) ---------------- */
export const XApp: React.FC<{
  posts: SocialPost[];
  dmThreads?: DirectMessageThread[];
  activeUserAccountId?: string;
  readOnly?: boolean;
  highlightAccountId?: string;
  highlightPostNeedle?: string;
  tweetCaptured?: boolean;
  blockLeaveProfile?: boolean;
  screenshotPreviewUrl?: string;
  onTweetCaptured?: () => void;
  onProfileViewChange?: (accountId: string | null) => void;
  onAttemptLeaveBlockedProfile?: () => void;
  onTweetAnimationChange?: (animating: boolean) => void;
  onToggleLike: (id: string) => void;
  onToggleRepost: (id: string) => void;
  onToggleBookmark?: (id: string) => void;
  onCreatePost: (text: string, community?: 'general') => void;
  onAddComment?: (postId: string, text: string) => void;
  onSelectProfile?: (accountId: string) => void;
  onSendDm?: (accountId: string, text: string) => void;
  onReadDm?: (accountId: string) => void;
  currentChapter?: number;
}> = ({
  posts,
  dmThreads = [],
  activeUserAccountId = DEFAULT_USER_ACCOUNT.id,
  readOnly = false,
  highlightAccountId,
  highlightPostNeedle,
  tweetCaptured = false,
  blockLeaveProfile = false,
  screenshotPreviewUrl = '',
  onTweetCaptured,
  onProfileViewChange,
  onAttemptLeaveBlockedProfile,
  onTweetAnimationChange,
  onToggleLike,
  onToggleRepost,
  onToggleBookmark,
  onCreatePost,
  onAddComment,
  onSelectProfile,
  onSendDm,
  onReadDm,
  currentChapter = 1,
}) => {
  const [navTab, setNavTab] = useState<
    'home' | 'search' | 'community' | 'notifications' | 'messages'
  >('home');
  const [feedMode, setFeedMode] = useState<'foryou' | 'following'>('foryou');
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [composeOpen, setComposeOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [composeCommunity, setComposeCommunity] = useState<'feed' | 'general'>('feed');
  const [activeDmAccountId, setActiveDmAccountId] = useState<string | null>(null);
  const [dmDraft, setDmDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [tweetAnimPhase, setTweetAnimPhase] = useState<
    'idle' | 'selecting' | 'selected' | 'flash' | 'preview'
  >('idle');
  const [highlightCharCount, setHighlightCharCount] = useState(0);
  const dmScrollRef = useRef<HTMLDivElement>(null);
  const profileScrollRef = useRef<HTMLDivElement>(null);
  const targetPostRef = useRef<HTMLDivElement>(null);
  const autoOpenedTargetRef = useRef(false);
  const animTriggeredPostIdRef = useRef<string | null>(null);

  const selfAccount = useMemo(
    () =>
      CHARACTER_ACCOUNTS.find((a) => a.id === activeUserAccountId) ??
      USER_ACCOUNT,
    [activeUserAccountId]
  );
  const sortedAccounts = useMemo(
    () =>
      [...CHARACTER_ACCOUNTS].sort((a, b) => {
        if (a.id === activeUserAccountId) return -1;
        if (b.id === activeUserAccountId) return 1;
        return 0;
      }),
    [activeUserAccountId]
  );

  useEffect(() => {
    setSelectedAccountId(null);
    setSelectedPostId(null);
    setActiveDmAccountId(null);
    setComposeOpen(false);
    setNavTab('home');
    setTweetAnimPhase('idle');
    setHighlightCharCount(0);
    autoOpenedTargetRef.current = false;
    animTriggeredPostIdRef.current = null;
  }, [activeUserAccountId]);

  useEffect(() => {
    if (!tweetCaptured) {
      autoOpenedTargetRef.current = false;
      animTriggeredPostIdRef.current = null;
    }
  }, [tweetCaptured, highlightPostNeedle]);

  useEffect(() => {
    onProfileViewChange?.(selectedAccountId);
  }, [selectedAccountId, onProfileViewChange]);

  useEffect(() => {
    onTweetAnimationChange?.(tweetAnimPhase !== 'idle');
  }, [tweetAnimPhase, onTweetAnimationChange]);

  const selectedAccount =
    CHARACTER_ACCOUNTS.find((a) => a.id === selectedAccountId) ?? null;
  const selectedPost = posts.find((p) => p.id === selectedPostId) ?? null;
  const unreadDmCount = dmThreads.reduce((sum, t) => sum + t.unread, 0);

  const matchesTargetTweet = (post: SocialPost): boolean => {
    if (!highlightAccountId || !highlightPostNeedle) return false;
    return (
      post.accountId === highlightAccountId &&
      post.text.toLowerCase().includes(highlightPostNeedle.toLowerCase())
    );
  };

  const isTargetPostSelected = Boolean(
    selectedPost && matchesTargetTweet(selectedPost)
  );

  useEffect(() => {
    if (
      !selectedPost ||
      !matchesTargetTweet(selectedPost) ||
      tweetCaptured ||
      animTriggeredPostIdRef.current === selectedPost.id
    ) {
      return;
    }

    animTriggeredPostIdRef.current = selectedPost.id;
    setHighlightCharCount(0);
    setTweetAnimPhase('idle');

    const fullLength = selectedPost.text.length;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const startTimer = setTimeout(() => {
      setTweetAnimPhase('selecting');
      const totalDurationMs = 1050;
      const tickMs = 20;
      const startedAt = Date.now();
      intervalId = setInterval(() => {
        const elapsed = Date.now() - startedAt;
        const progress = Math.min(1, elapsed / totalDurationMs);
        setHighlightCharCount(Math.round(fullLength * progress));
        if (progress >= 1) {
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
          setTweetAnimPhase('selected');
          const flashTimer = setTimeout(() => {
            setTweetAnimPhase('flash');
            const previewTimer = setTimeout(() => {
              setTweetAnimPhase('preview');
              const doneTimer = setTimeout(() => {
                setTweetAnimPhase('idle');
                setHighlightCharCount(0);
                onTweetCaptured?.();
              }, 1850);
              timers.push(doneTimer);
            }, 340);
            timers.push(previewTimer);
          }, 480);
          timers.push(flashTimer);
        }
      }, tickMs);
    }, 420);
    timers.push(startTimer);

    return () => {
      if (intervalId) clearInterval(intervalId);
      timers.forEach((id) => clearTimeout(id));
    };
  }, [selectedPost?.id, tweetCaptured, highlightAccountId, highlightPostNeedle]);

  const handleProfileScroll = () => {
    if (
      !highlightAccountId ||
      !highlightPostNeedle ||
      selectedAccountId !== highlightAccountId ||
      selectedPostId !== null ||
      tweetCaptured ||
      autoOpenedTargetRef.current
    ) {
      return;
    }
    const container = profileScrollRef.current;
    const card = targetPostRef.current;
    if (!container || !card) return;
    const cRect = container.getBoundingClientRect();
    const pRect = card.getBoundingClientRect();
    const reachedUpperHalf = pRect.top <= cRect.top + cRect.height * 0.46;
    const nearScrollBottom =
      container.scrollTop + container.clientHeight >= container.scrollHeight - 28 &&
      pRect.top < cRect.bottom - 24;
    if (reachedUpperHalf || nearScrollBottom) {
      const targetPost = posts.find((p) => matchesTargetTweet(p));
      if (targetPost) {
        autoOpenedTargetRef.current = true;
        setSelectedPostId(targetPost.id);
      }
    }
  };

  const triggerRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 450);
  };

  const openDmWithAccount = (accountId: string) => {
    if (
      blockLeaveProfile &&
      !tweetCaptured &&
      selectedAccountId === highlightAccountId
    ) {
      onAttemptLeaveBlockedProfile?.();
      return;
    }
    setSelectedAccountId(null);
    setSelectedPostId(null);
    setNavTab('messages');
    setActiveDmAccountId(accountId);
    onReadDm?.(accountId);
  };

  useEffect(() => {
    if (navTab === 'messages' && activeDmAccountId && dmScrollRef.current) {
      dmScrollRef.current.scrollTop = dmScrollRef.current.scrollHeight;
    }
  }, [navTab, activeDmAccountId, dmThreads]);

  const renderAvatar = (accountId: string, authorName: string, sizeClass = 'h-10 w-10') => {
    const acc = CHARACTER_ACCOUNTS.find((a) => a.id === accountId);
    if (!acc) {
      return (
        <span
          className={`flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-200 text-zinc-400`}
        >
          <User className="h-[52%] w-[52%]" />
        </span>
      );
    }
    return (
      <span
        className={`flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-full text-[13px] font-bold text-white`}
        style={{
          background: `linear-gradient(135deg, ${acc.avatarPalette[0]}, ${acc.avatarPalette[1]})`,
        }}
      >
        {acc.avatarUrl ? (
          <img src={acc.avatarUrl} alt={authorName} className="h-full w-full object-cover" />
        ) : (
          authorName[0]
        )}
      </span>
    );
  };

  const renderPostCard = (post: SocialPost, attachTargetRef = false) => {
    const commentCount = post.comments?.length ?? 0;
    const isVerified = isVerifiedAccount(post.accountId);
    const hasProfile = CHARACTER_ACCOUNTS.some((a) => a.id === post.accountId);
    const isTarget = attachTargetRef && matchesTargetTweet(post);
    return (
      <div
        key={post.id}
        ref={isTarget ? targetPostRef : undefined}
        onClick={() => setSelectedPostId(post.id)}
        className={`cursor-pointer px-4 py-3 transition-colors ${
          isVerified
            ? 'border-l-2 border-l-[#1d9bf0] bg-sky-50/35 hover:bg-sky-50/55'
            : 'hover:bg-zinc-50/80'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!hasProfile) {
                setSelectedPostId(post.id);
                return;
              }
              setSelectedAccountId(post.accountId);
              onSelectProfile?.(post.accountId);
            }}
            className="shrink-0 transition-transform active:scale-95"
          >
            {renderAvatar(post.accountId, post.author, 'h-10 w-10')}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!hasProfile) {
                    setSelectedPostId(post.id);
                    return;
                  }
                  setSelectedAccountId(post.accountId);
                  onSelectProfile?.(post.accountId);
                }}
                className="flex min-w-0 items-center gap-1 text-left text-[13.5px]"
              >
                <span className="truncate font-bold text-[#0f1419]">
                  {post.author}
                </span>
                {isVerified && <VerifiedBadge />}
                <span className="truncate text-[12.5px] text-[#536471]">
                  {post.handle}
                </span>
                <span className="shrink-0 text-[12.5px] text-[#536471]">
                  · {post.time}
                </span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPostId(post.id);
                }}
                aria-label="Inspect post"
                className="shrink-0 rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>
            </div>

            {post.community === 'general' && navTab !== 'community' && (
              <p className="mt-0.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#1d9bf0]">
                <Globe className="h-3 w-3" />
                Community
              </p>
            )}

            <p className="mt-0.5 text-[14px] leading-snug text-[#0f1419]">
              {post.text}
            </p>

            <XPostMedia
              images={getPostImages(post)}
              alt={post.author}
              singleHeightClass="max-h-52"
              gridItemHeightClass="h-40"
              wrapperMarginClass="mt-2.5"
            />

            <div className="mt-2.5 flex items-center justify-between pr-2 text-[12px] text-[#536471]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPostId(post.id);
                }}
                className="inline-flex items-center gap-1 rounded-full py-0.5 transition-colors hover:text-[#1d9bf0]"
              >
                <MessageCircle className="h-[15px] w-[15px]" />
                <span className="tabular-nums">{formatSocialCount(commentCount)}</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleRepost(post.id);
                }}
                className={`inline-flex items-center gap-1 rounded-full py-0.5 transition-colors ${
                  post.reposted ? 'text-emerald-600' : 'hover:text-emerald-600'
                }`}
              >
                <Repeat2 className="h-[15px] w-[15px]" />
                {post.reposts > 0 && (
                  <span className="tabular-nums">{formatSocialCount(post.reposts)}</span>
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLike(post.id);
                }}
                className={`inline-flex items-center gap-1 rounded-full py-0.5 transition-colors ${
                  post.liked ? 'text-pink-600' : 'hover:text-pink-600'
                }`}
              >
                <Heart className={`h-[15px] w-[15px] ${post.liked ? 'fill-pink-600' : ''}`} />
                {post.likes > 0 && (
                  <span className="tabular-nums">{formatSocialCount(post.likes)}</span>
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark?.(post.id);
                }}
                aria-label="Bookmark post"
                className={`inline-flex items-center py-0.5 transition-colors ${
                  post.bookmarked ? 'text-[#1d9bf0]' : 'hover:text-[#1d9bf0]'
                }`}
              >
                <Bookmark className={`h-[15px] w-[15px] ${post.bookmarked ? 'fill-[#1d9bf0]' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPostId(post.id);
                }}
                aria-label="Open post replies"
                className="inline-flex items-center py-0.5 hover:text-[#1d9bf0]"
              >
                <Share className="h-[14px] w-[14px]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  /* ---- POST DETAIL & COMMENTS SCREEN ---- */
  if (selectedPost) {
    const comments = selectedPost.comments ?? [];
    const sendReply = () => {
      const trimmed = commentDraft.trim();
      if (!trimmed) return;
      onAddComment?.(selectedPost.id, trimmed);
      setCommentDraft('');
    };

    return (
      <div className="relative flex h-full flex-col bg-white pt-[90px] pb-6 text-[#0f1419]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-3 pb-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (tweetAnimPhase !== 'idle') return;
                setSelectedPostId(null);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-zinc-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="text-[16px] font-bold">Post</h2>
          </div>
          {selectedPost.community === 'general' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1d9bf0]">
              <Globe className="h-3 w-3" />
              Community
            </span>
          )}
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto">
          <div className="border-b border-zinc-100 px-4 py-3.5">
            <button
              type="button"
              onClick={() => {
                if (tweetAnimPhase !== 'idle') return;
                if (!CHARACTER_ACCOUNTS.some((a) => a.id === selectedPost.accountId)) return;
                setSelectedPostId(null);
                setSelectedAccountId(selectedPost.accountId);
                onSelectProfile?.(selectedPost.accountId);
              }}
              className="flex items-center gap-2.5 text-left"
            >
              {renderAvatar(selectedPost.accountId, selectedPost.author, 'h-10 w-10')}
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-[14.5px] font-bold text-[#0f1419]">
                    {selectedPost.author}
                  </span>
                  {isVerifiedAccount(selectedPost.accountId) && <VerifiedBadge />}
                </div>
                <p className="text-[12.5px] text-[#536471]">{selectedPost.handle}</p>
              </div>
            </button>

            <p className="mt-3 text-[15.5px] leading-relaxed text-[#0f1419]">
              {isTargetPostSelected && tweetAnimPhase !== 'idle' ? (
                <>
                  <span className="box-decoration-clone rounded-[2px] bg-[#cfd6ff] py-[1px] text-[#0f1419]">
                    {selectedPost.text.slice(0, highlightCharCount)}
                  </span>
                  {selectedPost.text.slice(highlightCharCount)}
                </>
              ) : (
                selectedPost.text
              )}
            </p>

            <XPostMedia
              images={getPostImages(selectedPost)}
              alt={selectedPost.author}
              singleHeightClass="max-h-60"
              gridItemHeightClass="h-48"
              wrapperMarginClass="mt-3"
            />

            <p className="mt-3 border-b border-zinc-100 pb-3 text-[12px] text-[#536471]">
              {selectedPost.time}
              {selectedPost.reposts > 0 && (
                <>
                  {' '}
                  ·{' '}
                  <strong className="text-[#0f1419]">
                    {formatSocialCount(selectedPost.reposts)}
                  </strong>{' '}
                  Reposts
                </>
              )}
              {selectedPost.likes > 0 && (
                <>
                  {' '}
                  ·{' '}
                  <strong className="text-[#0f1419]">
                    {formatSocialCount(selectedPost.likes)}
                  </strong>{' '}
                  Likes
                </>
              )}
            </p>

            <div className="flex items-center justify-around pt-2.5 text-[#536471]">
              <span className="inline-flex items-center gap-1.5 text-[12.5px]">
                <MessageCircle className="h-4.5 w-4.5" />
                <span className="tabular-nums">{formatSocialCount(comments.length)}</span>
              </span>
              <button
                type="button"
                onClick={() => onToggleRepost(selectedPost.id)}
                className={`inline-flex items-center gap-1.5 text-[12.5px] ${
                  selectedPost.reposted ? 'text-emerald-600' : ''
                }`}
              >
                <Repeat2 className="h-4.5 w-4.5" />
                {selectedPost.reposts > 0 && (
                  <span className="tabular-nums">
                    {formatSocialCount(selectedPost.reposts)}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onToggleLike(selectedPost.id)}
                className={`inline-flex items-center gap-1.5 text-[12.5px] ${
                  selectedPost.liked ? 'text-pink-600' : ''
                }`}
              >
                <Heart className={`h-4.5 w-4.5 ${selectedPost.liked ? 'fill-pink-600' : ''}`} />
                {selectedPost.likes > 0 && (
                  <span className="tabular-nums">
                    {formatSocialCount(selectedPost.likes)}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onToggleBookmark?.(selectedPost.id)}
                className={selectedPost.bookmarked ? 'text-[#1d9bf0]' : ''}
              >
                <Bookmark
                  className={`h-4.5 w-4.5 ${selectedPost.bookmarked ? 'fill-[#1d9bf0]' : ''}`}
                />
              </button>
            </div>
          </div>

          <div className="divide-y divide-zinc-100">
            {comments.length > 0 ? (
              comments.map((c) => {
                const hasProfile = CHARACTER_ACCOUNTS.some((a) => a.id === c.accountId);
                return (
                  <div key={c.id} className="flex items-start gap-2.5 px-4 py-3">
                    {hasProfile ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPostId(null);
                          setSelectedAccountId(c.accountId);
                          onSelectProfile?.(c.accountId);
                        }}
                      >
                        {renderAvatar(c.accountId, c.author, 'h-8 w-8')}
                      </button>
                    ) : (
                      <div className="shrink-0">
                        {renderAvatar(c.accountId, c.author, 'h-8 w-8')}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-[12.5px]">
                        <span className="font-bold text-[#0f1419]">{c.author}</span>
                        {isVerifiedAccount(c.accountId) && (
                          <VerifiedBadge className="h-[13px] w-[13px]" />
                        )}
                        <span className="truncate text-[#536471]">{c.handle}</span>
                        <span className="shrink-0 text-[#536471]">· {c.time}</span>
                      </div>
                      <p className="mt-0.5 text-[13.5px] leading-snug text-[#0f1419]">
                        {c.text}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="px-4 py-10 text-center">
                <p className="text-[13.5px] font-semibold text-zinc-700">
                  No comments yet.
                </p>
                <p className="mt-1 text-[12px] text-zinc-400">
                  Replies to this post will appear here.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-zinc-100 bg-white px-3 pt-2.5 pb-1">
          {readOnly ? (
            <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-center text-[12.5px] text-zinc-400">
              Read-only on {selfAccount?.name ?? 'this'}&apos;s phone
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5">
              <input
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') sendReply();
                }}
                placeholder="Post your reply"
                className="flex-1 bg-transparent text-[13.5px] text-[#0f1419] outline-none placeholder:text-zinc-400"
              />
              <button
                type="button"
                onClick={sendReply}
                disabled={!commentDraft.trim()}
                className="rounded-full bg-[#1d9bf0] px-3 py-1 text-[12px] font-bold text-white disabled:opacity-40"
              >
                Reply
              </button>
            </div>
          )}
        </div>

        {/* Printscreen Flash + iOS Screenshot Thumbnail Overlay */}
        <AnimatePresence>
          {tweetAnimPhase === 'flash' && (
            <motion.div
              key="x-screenshot-flash"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.96, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.34, times: [0, 0.25, 1] }}
              className="pointer-events-none absolute inset-0 z-40 bg-white"
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {tweetAnimPhase === 'preview' && (
            <motion.div
              key="x-screenshot-preview"
              initial={{ opacity: 0, scale: 1.45, x: 40, y: -40 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: -90, scale: 0.85 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute bottom-20 left-4 z-40 w-[92px] overflow-hidden rounded-xl border-[2.5px] border-white bg-white shadow-[0_14px_34px_rgba(0,0,0,0.38)]"
            >
              {screenshotPreviewUrl ? (
                <img
                  src={screenshotPreviewUrl}
                  alt="Post screenshot"
                  className="aspect-[9/16] w-full object-cover object-top"
                />
              ) : (
                <div className="flex aspect-[9/16] w-full items-center justify-center bg-zinc-100 text-[10px] font-semibold text-zinc-500">
                  Capture
                </div>
              )}
              <div className="bg-zinc-900/90 px-1.5 py-0.5 text-center text-[8.5px] font-semibold tracking-wide text-white">
                Screenshot saved
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  /* ---- PROFILE VIEW ---- */
  if (selectedAccount) {
    const accountPosts = posts.filter((p) => p.accountId === selectedAccount.id);
    const isSelf = selectedAccount.id === activeUserAccountId;
    const isProfileLeaveBlocked = Boolean(
      blockLeaveProfile && !tweetCaptured && selectedAccount.id === highlightAccountId
    );
    return (
      <div className="flex h-full flex-col bg-white pt-[90px] pb-6 text-[#0f1419]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-3 pb-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (isProfileLeaveBlocked) {
                  onAttemptLeaveBlockedProfile?.();
                  return;
                }
                setSelectedAccountId(null);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-zinc-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-[15px] font-bold leading-tight">
                  {selectedAccount.name}
                </p>
                {selectedAccount.verified && <VerifiedBadge />}
                {isSelf && (
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-700">
                    You
                  </span>
                )}
              </div>
              <p className="text-[11.5px] text-[#536471]">
                {accountPosts.length} {accountPosts.length === 1 ? 'post' : 'posts'}
              </p>
            </div>
          </div>
          {!isSelf && (
            <button
              type="button"
              onClick={() => openDmWithAccount(selectedAccount.id)}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[12px] font-semibold text-[#0f1419] transition-colors hover:bg-zinc-100"
            >
              <Mail className="h-3.5 w-3.5 text-[#1d9bf0]" />
              Message
            </button>
          )}
        </div>

        <div
          ref={profileScrollRef}
          onScroll={handleProfileScroll}
          className="no-scrollbar flex-1 overflow-y-auto pb-8"
        >
          <div
            className="h-20 w-full"
            style={{
              background: `linear-gradient(135deg, ${selectedAccount.avatarPalette[0]}, ${selectedAccount.avatarPalette[1]})`,
            }}
          />
          <div className="px-4 pb-4">
            <div className="flex items-end justify-between">
              <div
                className="-mt-7 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-4 border-white text-[18px] font-bold text-white shadow-sm"
                style={{
                  background: `linear-gradient(135deg, ${selectedAccount.avatarPalette[0]}, ${selectedAccount.avatarPalette[1]})`,
                }}
              >
                {selectedAccount.avatarUrl ? (
                  <img
                    src={selectedAccount.avatarUrl}
                    alt={selectedAccount.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  selectedAccount.name[0]
                )}
              </div>
              {!isSelf && (
                <button
                  type="button"
                  onClick={() => openDmWithAccount(selectedAccount.id)}
                  aria-label={`Direct message ${selectedAccount.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 text-[#0f1419] transition-colors hover:bg-zinc-100"
                >
                  <Mail className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <h2 className="text-[18px] font-bold">{selectedAccount.name}</h2>
              {selectedAccount.verified && (
                <VerifiedBadge className="h-[17px] w-[17px]" />
              )}
              {isSelf && (
                <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[10.5px] font-semibold text-[#1d9bf0]">
                  Signed in
                </span>
              )}
            </div>
            <p className="text-[13px] text-[#536471]">{selectedAccount.xHandle}</p>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#0f1419]">
              {selectedAccount.bio}
            </p>
            <div className="mt-3 flex gap-4 text-[12.5px] text-[#536471]">
              <span>
                <strong className="text-[#0f1419] tabular-nums">
                  {selectedAccount.following}
                </strong>{' '}
                Following
              </span>
              <span>
                <strong className="text-[#0f1419] tabular-nums">
                  {selectedAccount.followers}
                </strong>{' '}
                Followers
              </span>
            </div>
          </div>

          <div className="divide-y divide-zinc-100 border-t border-zinc-100">
            {accountPosts.length > 0 ? (
              accountPosts.map((post) => renderPostCard(post, true))
            ) : (
              <p className="px-4 py-10 text-center text-[13px] text-zinc-400">
                No posts yet.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---- DM THREAD VIEW ---- */
  const activeDmAccount = activeDmAccountId
    ? CHARACTER_ACCOUNTS.find((a) => a.id === activeDmAccountId) ?? null
    : null;
  const activeDmThread = activeDmAccountId
    ? dmThreads.find((t) => t.accountId === activeDmAccountId) ?? null
    : null;

  if (navTab === 'messages' && activeDmAccount) {
    const messages = activeDmThread?.messages ?? [];
    const sendCurrentDm = () => {
      const trimmed = dmDraft.trim();
      if (!trimmed) return;
      onSendDm?.(activeDmAccount.id, trimmed);
      setDmDraft('');
    };

    return (
      <div className="flex h-full flex-col bg-white pt-[90px] pb-6 text-[#0f1419]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-3 pb-2.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveDmAccountId(null)}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-zinc-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedAccountId(activeDmAccount.id);
                onSelectProfile?.(activeDmAccount.id);
              }}
              className="flex items-center gap-2.5 text-left"
            >
              {renderAvatar(activeDmAccount.id, activeDmAccount.name, 'h-8 w-8')}
              <div>
                <div className="flex items-center gap-1">
                  <p className="text-[14px] font-bold leading-tight">
                    {activeDmAccount.name}
                  </p>
                  {activeDmAccount.verified && (
                    <VerifiedBadge className="h-[13px] w-[13px]" />
                  )}
                </div>
                <p className="text-[11px] text-[#536471]">
                  {activeDmAccount.xHandle}
                </p>
              </div>
            </button>
          </div>
          <span className="text-[11px] font-medium text-zinc-400">DM</span>
        </div>

        <div
          ref={dmScrollRef}
          className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-4 py-3"
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <p className="text-[14px] font-semibold text-[#0f1419]">
                Say hello to {activeDmAccount.name}
              </p>
              <p className="mt-1 text-[12px] text-[#536471]">
                Direct messages on X are private between {activeDmAccount.xHandle} and{' '}
                {selfAccount?.xHandle ?? '@user'}.
              </p>
            </div>
          ) : (
            messages.map((m, idx) => {
              const dateLabel = resolveMessageDateLabel(m, currentChapter);
              const prevDateLabel =
                idx > 0
                  ? resolveMessageDateLabel(messages[idx - 1], currentChapter)
                  : null;
              const showDateSeparator = idx === 0 || dateLabel !== prevDateLabel;
              return (
                <React.Fragment key={m.id}>
                  {showDateSeparator && (
                    <div className="my-2 flex justify-center">
                      <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-500">
                        {dateLabel}
                      </span>
                    </div>
                  )}
                  <div
                    className={`flex flex-col ${m.sender === 'me' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-[13.5px] leading-snug ${
                        m.sender === 'me'
                          ? 'rounded-br-sm bg-[#1d9bf0] text-white'
                          : 'rounded-bl-sm bg-zinc-100 text-[#0f1419]'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="mt-0.5 px-1 text-[10px] text-zinc-400 tabular-nums">
                      {m.time}
                    </span>
                  </div>
                </React.Fragment>
              );
            })
          )}
        </div>

        <div className="border-t border-zinc-100 px-3 pt-2.5 pb-1">
          {readOnly ? (
            <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-center text-[12.5px] text-zinc-400">
              Read-only on {selfAccount?.name ?? 'this'}&apos;s phone
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5">
              <input
                value={dmDraft}
                onChange={(e) => setDmDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') sendCurrentDm();
                }}
                placeholder={`Message ${activeDmAccount.name}...`}
                className="flex-1 bg-transparent text-[13.5px] text-[#0f1419] outline-none placeholder:text-zinc-400"
              />
              <button
                type="button"
                onClick={sendCurrentDm}
                disabled={!dmDraft.trim()}
                aria-label="Send direct message"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1d9bf0] text-white disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const displayedFeedPosts =
    feedMode === 'following'
      ? posts.filter((p) => p.accountId === activeUserAccountId)
      : posts;

  const communityPosts = posts.filter((p) => p.community === 'general');

  const qLower = searchQuery.trim().toLowerCase();
  const filteredAccounts = sortedAccounts.filter(
    (a) =>
      !qLower ||
      a.name.toLowerCase().includes(qLower) ||
      a.xHandle.toLowerCase().includes(qLower) ||
      a.bio.toLowerCase().includes(qLower)
  );
  const filteredSearchPosts = qLower
    ? posts.filter(
        (p) =>
          p.text.toLowerCase().includes(qLower) ||
          p.author.toLowerCase().includes(qLower) ||
          p.handle.toLowerCase().includes(qLower)
      )
    : [];

  const dmContacts = CHARACTER_ACCOUNTS.filter((a) => a.id !== activeUserAccountId);
  const recentNotifications = posts
    .filter((p) => p.comments?.length || p.community === 'general')
    .slice(0, 6);

  return (
    <div className="relative flex h-full flex-col bg-white pt-[90px] text-[#0f1419]">
      {/* Top Bar matching Reference */}
      <div className="flex items-center justify-between px-4 pb-2">
        <button
          type="button"
          onClick={() => {
            setSelectedAccountId(activeUserAccountId);
            onSelectProfile?.(activeUserAccountId);
          }}
          title={`${selfAccount?.name ?? 'Profile'} (${selfAccount?.xHandle ?? ''})`}
          aria-label={`Open ${selfAccount?.name ?? 'user'} profile`}
          className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 text-[11px] font-bold text-[#0f1419] shadow-xs transition-transform active:scale-95"
        >
          {selfAccount?.avatarUrl ? (
            <img
              src={selfAccount.avatarUrl}
              alt={selfAccount.name}
              className="h-full w-full object-cover"
            />
          ) : (
            selfAccount?.name?.[0] ?? 'U'
          )}
        </button>

        <span className="text-[22px] leading-none font-black tracking-tight text-[#0f1419]">
          𝕏
        </span>

        <button
          type="button"
          onClick={triggerRefresh}
          aria-label="Refresh timeline"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#0f1419] shadow-xs transition-colors hover:bg-zinc-50 active:scale-95"
        >
          <RotateCw
            className={`h-3.5 w-3.5 transition-transform duration-300 ${
              isRefreshing ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* For you / Following Bar on Home */}
      {navTab === 'home' && (
        <div className="grid grid-cols-2 border-b border-zinc-100 text-[13.5px]">
          <button
            type="button"
            onClick={() => setFeedMode('foryou')}
            className="flex flex-col items-center pt-2 pb-0 transition-colors"
          >
            <span
              className={`pb-2 ${
                feedMode === 'foryou'
                  ? 'font-bold text-[#0f1419]'
                  : 'font-medium text-[#536471]'
              }`}
            >
              For you
            </span>
            <span
              className={`h-[3px] w-14 rounded-full transition-colors ${
                feedMode === 'foryou' ? 'bg-[#1d9bf0]' : 'bg-transparent'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => setFeedMode('following')}
            className="flex flex-col items-center pt-2 pb-0 transition-colors"
          >
            <span
              className={`pb-2 ${
                feedMode === 'following'
                  ? 'font-bold text-[#0f1419]'
                  : 'font-medium text-[#536471]'
              }`}
            >
              Following
            </span>
            <span
              className={`h-[3px] w-16 rounded-full transition-colors ${
                feedMode === 'following' ? 'bg-[#1d9bf0]' : 'bg-transparent'
              }`}
            />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {navTab === 'home' && (
        <div className="no-scrollbar flex-1 divide-y divide-zinc-100 overflow-y-auto pb-28">
          {displayedFeedPosts.length > 0 ? (
            displayedFeedPosts.map((post) => renderPostCard(post))
          ) : (
            <div className="px-6 py-16 text-center">
              <p className="text-[15px] font-bold text-[#0f1419]">No posts yet</p>
              <p className="mt-1 text-[12.5px] text-[#536471]">
                Tap the compose button below to share a post.
              </p>
            </div>
          )}
        </div>
      )}

      {navTab === 'search' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="border-b border-zinc-100 px-4 py-2.5">
            <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2">
              <Search className="h-3.5 w-3.5 text-zinc-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search accounts or posts..."
                className="w-full bg-transparent text-[13px] text-[#0f1419] outline-none placeholder:text-zinc-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-zinc-400 hover:text-zinc-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          <div className="no-scrollbar flex-1 divide-y divide-zinc-100 overflow-y-auto pb-28">
            {filteredSearchPosts.length > 0 && (
              <div>
                <p className="bg-zinc-50 px-4 py-1.5 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                  Matching Posts ({filteredSearchPosts.length})
                </p>
                <div className="divide-y divide-zinc-100">
                  {filteredSearchPosts.map((p) => renderPostCard(p))}
                </div>
              </div>
            )}
            <p className="bg-zinc-50 px-4 py-1.5 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
              Accounts ({filteredAccounts.length})
            </p>
            {filteredAccounts.map((acc) => {
              const isSelf = acc.id === activeUserAccountId;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setSelectedAccountId(acc.id);
                    onSelectProfile?.(acc.id);
                  }}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-50"
                >
                  {renderAvatar(acc.id, acc.name, 'h-10 w-10')}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[14px] font-bold text-[#0f1419]">
                        {acc.name}
                      </span>
                      {acc.verified && <VerifiedBadge />}
                      {isSelf && (
                        <span className="shrink-0 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#1d9bf0]">
                          You
                        </span>
                      )}
                      <span className="truncate text-[12px] text-[#536471]">
                        {acc.xHandle}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[12.5px] text-zinc-600">
                      {acc.bio}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {navTab === 'community' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="border-b border-zinc-100 bg-gradient-to-br from-sky-50 via-white to-indigo-50/40 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f1419] text-white shadow-xs">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-[14.5px] font-extrabold text-[#0f1419]">
                    Community
                  </h2>
                  <p className="text-[11.5px] text-[#536471]">
                    Public Discussions
                  </p>
                </div>
              </div>
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setComposeCommunity('general');
                    setComposeOpen(true);
                  }}
                  className="rounded-full bg-[#1d9bf0] px-3 py-1 text-[11.5px] font-bold text-white"
                >
                  Post
                </button>
              )}
            </div>
          </div>

          <div className="no-scrollbar flex-1 divide-y divide-zinc-100 overflow-y-auto pb-28">
            {communityPosts.length > 0 ? (
              communityPosts.map((post) => renderPostCard(post))
            ) : (
              <p className="px-4 py-10 text-center text-[13px] text-zinc-400">
                No community posts yet.
              </p>
            )}
          </div>
        </div>
      )}

      {navTab === 'notifications' && (
        <div className="no-scrollbar flex-1 divide-y divide-zinc-100 overflow-y-auto pb-28">
          <div className="px-4 py-2.5">
            <p className="text-[13px] font-bold text-[#0f1419]">Notifications</p>
          </div>
          {recentNotifications.length === 0 ? (
            <p className="px-4 py-12 text-center text-[13px] text-zinc-400">
              No notifications yet.
            </p>
          ) : (
            recentNotifications.map((p) => (
              <button
                key={`notif-${p.id}`}
                type="button"
                onClick={() => setSelectedPostId(p.id)}
                className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-zinc-50"
              >
                {renderAvatar(p.accountId, p.author, 'h-9 w-9')}
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-[#0f1419]">
                    <span className="font-bold">{p.author}</span>{' '}
                    {p.community === 'general'
                      ? 'posted in Community'
                      : 'received new activity'}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[12.5px] text-[#536471]">
                    {p.text}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-zinc-400">{p.time}</span>
              </button>
            ))
          )}
        </div>
      )}

      {navTab === 'messages' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="border-b border-zinc-100 px-4 py-2.5">
            <p className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Start Direct Message
            </p>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
              {dmContacts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => openDmWithAccount(acc.id)}
                  className="flex shrink-0 flex-col items-center gap-1"
                >
                  {renderAvatar(acc.id, acc.name, 'h-10 w-10 ring-1 ring-zinc-200')}
                  <span className="max-w-[52px] truncate text-[10.5px] text-zinc-600">
                    {acc.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="no-scrollbar flex-1 divide-y divide-zinc-100 overflow-y-auto pb-28">
            {dmThreads.length > 0 ? (
              dmThreads.map((thread) => {
                const acc = CHARACTER_ACCOUNTS.find((a) => a.id === thread.accountId);
                if (!acc) return null;
                const lastMsg = thread.messages[thread.messages.length - 1];
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => openDmWithAccount(acc.id)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-50"
                  >
                    {renderAvatar(acc.id, acc.name, 'h-11 w-11')}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-[14px] font-bold text-[#0f1419]">
                            {acc.name}
                          </span>
                          {acc.verified && <VerifiedBadge className="h-[13px] w-[13px]" />}
                          <span className="truncate text-[12px] text-[#536471]">
                            {acc.xHandle}
                          </span>
                        </div>
                        <span className="shrink-0 text-[11px] text-zinc-400 tabular-nums">
                          {lastMsg?.time ?? ''}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="truncate text-[12.5px] text-[#536471]">
                          {lastMsg
                            ? `${lastMsg.sender === 'me' ? 'You: ' : ''}${lastMsg.text}`
                            : 'Tap to start messaging'}
                        </p>
                        {thread.unread > 0 && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#1d9bf0]" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <p className="px-4 py-10 text-center text-[13px] text-zinc-400">
                No direct messages yet. Pick a contact above to message.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Floating Blue Compose Button */}
      {!readOnly && (navTab === 'home' || navTab === 'community') && (
        <button
          type="button"
          onClick={() => {
            setComposeCommunity(navTab === 'community' ? 'general' : 'feed');
            setComposeOpen(true);
          }}
          aria-label="Compose new X post"
          className="absolute right-4 bottom-[86px] z-20 flex h-12 w-12 items-center justify-center rounded-full bg-[#1d9bf0] text-white shadow-[0_6px_20px_rgba(29,155,240,0.45)] transition-transform hover:bg-[#1a8cd8] active:scale-95"
        >
          <Pencil className="h-5 w-5" />
        </button>
      )}

      {/* Floating Frosted-Glass Bottom 5-Icon Pill */}
      <div className="pointer-events-none absolute right-4 bottom-7 left-4 z-20 flex justify-center">
        <div className="pointer-events-auto grid w-full grid-cols-5 items-center rounded-full border border-zinc-200/90 bg-white/85 px-1.5 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.14)] backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setNavTab('home')}
            aria-label="Home feed"
            className={`mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'home'
                ? 'bg-zinc-900/10 text-[#0f1419]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <Home className="h-5 w-5" strokeWidth={navTab === 'home' ? 2.4 : 1.9} />
          </button>

          <button
            type="button"
            onClick={() => setNavTab('search')}
            aria-label="Search X"
            className={`mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'search'
                ? 'bg-zinc-900/10 text-[#0f1419]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <Search className="h-5 w-5" strokeWidth={navTab === 'search' ? 2.4 : 1.9} />
          </button>

          <button
            type="button"
            onClick={() => setNavTab('community')}
            aria-label="Community"
            className={`mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'community'
                ? 'bg-zinc-900/10 text-[#1d9bf0]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <Globe
              className="h-5 w-5"
              strokeWidth={navTab === 'community' ? 2.4 : 1.9}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setNavTab('notifications');
              setNotificationsRead(true);
            }}
            aria-label="Notifications"
            className={`relative mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'notifications'
                ? 'bg-zinc-900/10 text-[#0f1419]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <Bell
              className="h-5 w-5"
              strokeWidth={navTab === 'notifications' ? 2.4 : 1.9}
            />
            {!notificationsRead && (
              <span className="absolute top-2 right-3.5 h-2 w-2 rounded-full bg-[#1d9bf0]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setNavTab('messages');
              setActiveDmAccountId(null);
            }}
            aria-label="Direct Messages"
            className={`relative mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'messages'
                ? 'bg-zinc-900/10 text-[#0f1419]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <Mail className="h-5 w-5" strokeWidth={navTab === 'messages' ? 2.4 : 1.9} />
            {unreadDmCount > 0 && (
              <span className="absolute top-1.5 right-3 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1d9bf0] px-1 text-[9.5px] font-bold text-white tabular-nums">
                {unreadDmCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Compose Sheet Modal */}
      {composeOpen && (
        <div className="absolute inset-0 z-30 flex flex-col bg-white pt-[90px] pb-6 text-[#0f1419]">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 pb-3">
            <button
              type="button"
              onClick={() => setComposeOpen(false)}
              className="text-[14px] font-medium text-zinc-600"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (!draft.trim()) return;
                onCreatePost(
                  draft.trim(),
                  composeCommunity === 'general' ? 'general' : undefined
                );
                setDraft('');
                setComposeOpen(false);
              }}
              disabled={!draft.trim()}
              className="rounded-full bg-[#1d9bf0] px-4 py-1.5 text-[13px] font-bold text-white disabled:opacity-40"
            >
              Post
            </button>
          </div>
          <div className="flex items-center gap-2 border-b border-zinc-100 px-4 py-2.5">
            <span className="text-[12px] text-zinc-500">Audience:</span>
            <button
              type="button"
              onClick={() => setComposeCommunity('feed')}
              className={`rounded-full px-3 py-1 text-[11.5px] font-semibold ${
                composeCommunity === 'feed'
                  ? 'bg-[#0f1419] text-white'
                  : 'bg-zinc-100 text-zinc-600'
              }`}
            >
              Public Timeline
            </button>
            <button
              type="button"
              onClick={() => setComposeCommunity('general')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold ${
                composeCommunity === 'general'
                  ? 'bg-[#1d9bf0] text-white'
                  : 'bg-zinc-100 text-zinc-600'
              }`}
            >
              <Globe className="h-3 w-3" />
              Community
            </button>
          </div>
          <div className="flex flex-1 gap-3 p-4">
            {renderAvatar(
              activeUserAccountId,
              selfAccount?.name ?? 'User',
              'h-10 w-10'
            )}
            <textarea
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                composeCommunity === 'general'
                  ? 'Share an update with the community...'
                  : 'What is happening?!'
              }
              className="flex-1 resize-none bg-transparent text-[15px] leading-relaxed text-[#0f1419] outline-none placeholder:text-zinc-400"
            />
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- 10. JOURNAL ---------------- */
function getJournalMonthGroup(dateStr: string): string {
  const lower = dateStr.toLowerCase();
  if (lower.includes('nov')) return 'November';
  if (lower.includes('oct')) return 'October';
  if (lower.includes('sep')) return 'September';
  if (lower.includes('dec')) return 'December';
  return 'Recent';
}

export const JournalApp: React.FC<{
  entries: JournalEntry[];
  readOnly?: boolean;
  soundMuted?: boolean;
  scriptedIntro?: JournalScriptedIntro | null;
  autoStartScripted?: boolean;
  onAddEntry: (title: string, body: string) => void;
  onCompleteScriptedIntro?: (entry: JournalEntry) => void;
  onDetailViewChange?: (isDarkDetail: boolean) => void;
}> = ({
  entries,
  readOnly = false,
  soundMuted = false,
  scriptedIntro = null,
  autoStartScripted = false,
  onAddEntry,
  onCompleteScriptedIntro,
  onDetailViewChange,
}) => {
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [detailMenuOpen, setDetailMenuOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [typedIndex, setTypedIndex] = useState(0);
  const completedIntroRef = useRef<string | null>(null);
  const scriptScrollRef = useRef<HTMLDivElement>(null);
  const detailScrollRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const onCompleteScriptedIntroRef = useRef(onCompleteScriptedIntro);
  onCompleteScriptedIntroRef.current = onCompleteScriptedIntro;

  const selectedEntry = useMemo(
    () => entries.find((e) => e.id === selectedEntryId) ?? null,
    [entries, selectedEntryId]
  );

  useEffect(() => {
    if (selectedEntryId && detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [selectedEntryId]);

  const isDarkDetail = Boolean(scriptedIntro || composing || selectedEntry);

  useEffect(() => {
    onDetailViewChange?.(isDarkDetail);
  }, [isDarkDetail, onDetailViewChange]);

  useEffect(() => {
    return () => {
      onDetailViewChange?.(false);
    };
  }, [onDetailViewChange]);

  useEffect(() => {
    setTypedIndex(0);
    completedIntroRef.current = null;
    prevScrollHeightRef.current = 0;
  }, [scriptedIntro?.id]);

  useLayoutEffect(() => {
    const el = scriptScrollRef.current;
    if (!el || !scriptedIntro) return;

    if (typedIndex === 0) {
      el.scrollTop = el.scrollHeight;
      prevScrollHeightRef.current = el.scrollHeight;
      return;
    }

    const nextHeight = el.scrollHeight;
    if (nextHeight !== prevScrollHeightRef.current) {
      const distanceFromBottom = nextHeight - el.clientHeight - el.scrollTop;
      prevScrollHeightRef.current = nextHeight;
      if (distanceFromBottom > 120) {
        el.scrollTop = nextHeight;
      } else {
        el.scrollTo({ top: nextHeight, behavior: 'smooth' });
      }
    }
  }, [typedIndex, scriptedIntro?.id, autoStartScripted]);

  useEffect(() => {
    if (!scriptedIntro || !autoStartScripted) return;
    if (typedIndex >= scriptedIntro.typedText.length) {
      if (completedIntroRef.current === scriptedIntro.id) return;
      const doneTimer = setTimeout(() => {
        if (completedIntroRef.current === scriptedIntro.id) return;
        completedIntroRef.current = scriptedIntro.id;
        onCompleteScriptedIntroRef.current?.({
          id: scriptedIntro.id,
          title: scriptedIntro.title,
          date: scriptedIntro.date,
          body: scriptedIntro.prefilledText + scriptedIntro.typedText,
        });
      }, 900);
      return () => clearTimeout(doneTimer);
    }

    const stepDelay = typedIndex === 0 ? 450 : 22;
    const typeTimer = setTimeout(() => {
      setTypedIndex((prev) => Math.min(scriptedIntro.typedText.length, prev + 1));
    }, stepDelay);
    return () => clearTimeout(typeTimer);
  }, [scriptedIntro, autoStartScripted, typedIndex]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (!q) return true;
      return `${entry.title} ${entry.body} ${entry.date}`
        .toLowerCase()
        .includes(q);
    });
  }, [entries, searchQuery]);

  const groupedEntries = useMemo(() => {
    const groups: { month: string; items: JournalEntry[] }[] = [];
    filteredEntries.forEach((entry) => {
      const month = getJournalMonthGroup(entry.date);
      const last = groups[groups.length - 1];
      if (last && last.month === month) {
        last.items.push(entry);
      } else {
        groups.push({ month, items: [entry] });
      }
    });
    return groups;
  }, [filteredEntries]);

  /* 1. Scripted Auto-Typing View (Dark Apple Journal Entry Surface) */
  if (scriptedIntro) {
    const isTyping = typedIndex < scriptedIntro.typedText.length;
    const isUpdatingExisting = scriptedIntro.prefilledText.trim().length > 0;

    return (
      <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#1b1926] pt-[90px] pb-6 text-white select-none">
        <div className="flex shrink-0 items-center justify-between px-4 pb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[11.5px] font-medium text-[#c7c5ff]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#7c7aff]" />
            {isTyping
              ? isUpdatingExisting
                ? 'Updating entry...'
                : 'Writing entry...'
              : 'Saving entry...'}
          </span>
          <button
            type="button"
            onClick={() => {
              if (completedIntroRef.current === scriptedIntro.id) return;
              completedIntroRef.current = scriptedIntro.id;
              onCompleteScriptedIntroRef.current?.({
                id: scriptedIntro.id,
                title: scriptedIntro.title,
                date: scriptedIntro.date,
                body: scriptedIntro.prefilledText + scriptedIntro.typedText,
              });
            }}
            className="rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/[0.15]"
          >
            Skip
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 px-4 pt-1 text-[12px] font-medium text-[#9895aa]">
          <Calendar className="h-3.5 w-3.5" />
          <span>{scriptedIntro.date}</span>
        </div>

        <div
          ref={scriptScrollRef}
          className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-10"
        >
          <h2 className="text-[20px] font-bold leading-snug text-white">
            {scriptedIntro.title}
          </h2>
          <div className="mt-4 text-[14.5px] leading-[1.68] whitespace-pre-line text-[#eceaf4]/92">
            <span>{scriptedIntro.prefilledText}</span>
            <span>{scriptedIntro.typedText.slice(0, typedIndex)}</span>
            {isTyping && (
              <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#8d8bff] align-middle" />
            )}
          </div>
        </div>
      </div>
    );
  }

  /* 2. Compose New Entry View (Dark Apple Journal Editor Surface) */
  if (composing && !readOnly) {
    return (
      <div className="flex h-full flex-col bg-[#1b1926] pt-[90px] pb-6 text-white select-none">
        <div className="flex shrink-0 items-center justify-between px-4 pb-3">
          <button
            type="button"
            onClick={() => setComposing(false)}
            aria-label="Cancel new entry"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.08] text-white transition-colors hover:bg-white/[0.15]"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!body.trim()) return;
                onAddEntry(title.trim() || 'Untitled Reflection', body.trim());
                setTitle('');
                setBody('');
                setComposing(false);
              }}
              className="rounded-full border border-white/15 bg-white/[0.12] px-4 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#5e5ce6]"
            >
              Done
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1.5 px-4 pt-1 text-[12px] font-medium text-[#9895aa]">
          <Calendar className="h-3.5 w-3.5" />
          <span>New Entry</span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 pt-4">

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="mt-1 bg-transparent text-[20px] font-bold text-white outline-none placeholder:text-[#6f6b82]"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Start writing..."
            className="no-scrollbar flex-1 resize-none bg-transparent text-[14.5px] leading-[1.68] text-[#eceaf4] outline-none placeholder:text-[#6f6b82]"
          />
        </div>
      </div>
    );
  }

  /* 3. Entry Reader View (Dark Apple Journal Detail Surface - matches screenshot 2) */
  if (selectedEntry) {
    const wordCount = selectedEntry.body.trim().split(/\s+/).filter(Boolean).length;
    const orderedEntries = filteredEntries.some((e) => e.id === selectedEntry.id)
      ? filteredEntries
      : entries;
    const currentIndex = orderedEntries.findIndex((e) => e.id === selectedEntry.id);
    // entries are sorted newest-first, so index + 1 is chronologically earlier (anterior)
    // and index - 1 is chronologically later (sucessor)
    const prevEntry =
      currentIndex >= 0 && currentIndex < orderedEntries.length - 1
        ? orderedEntries[currentIndex + 1]
        : null;
    const nextEntry = currentIndex > 0 ? orderedEntries[currentIndex - 1] : null;
    const chronologicalPos =
      currentIndex >= 0 ? orderedEntries.length - currentIndex : 1;

    return (
      <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-[#1b1926] pt-[90px] pb-6 text-white select-none">
        <div className="flex shrink-0 items-center justify-between px-4 pb-2">
          <button
            type="button"
            onClick={() => {
              setSelectedEntryId(null);
              setDetailMenuOpen(false);
            }}
            aria-label="Back to All Entries"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.08] text-white transition-colors hover:bg-white/[0.16]"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDetailMenuOpen((v) => !v)}
              aria-label="Entry options"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.08] text-white transition-colors hover:bg-white/[0.16]"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>

        {detailMenuOpen && (
          <div className="mx-4 mb-2 flex items-center justify-end rounded-2xl border border-white/10 bg-[#252234] px-3.5 py-2 text-[11.5px] text-[#c5c1d8]">
            <span className="tabular-nums">{wordCount} words</span>
          </div>
        )}

        <div className="flex shrink-0 items-center justify-center gap-1.5 px-4 pt-1 text-[12px] font-medium text-[#9895aa]">
          <Calendar className="h-3.5 w-3.5" />
          <span>{selectedEntry.date}</span>
        </div>

        <div
          ref={detailScrollRef}
          className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-6"
        >
          <h2 className="text-[20px] font-bold leading-snug text-white">
            {selectedEntry.title}
          </h2>
          <p className="mt-4 text-[14.5px] leading-[1.68] whitespace-pre-line text-[#eceaf4]/92">
            {selectedEntry.body}
          </p>
        </div>

        {orderedEntries.length > 1 && (
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/10 bg-[#1b1926] px-4 pt-2.5 pb-1">
            <button
              type="button"
              disabled={!prevEntry}
              onClick={() => {
                if (!prevEntry) return;
                if (!soundMuted) playPageTurnSound('prev');
                setDetailMenuOpen(false);
                setSelectedEntryId(prevEntry.id);
              }}
              aria-label="Previous journal entry"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-white/12 bg-white/[0.08] px-3 text-[12.5px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/[0.16] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4 shrink-0" />
              <span>Previous</span>
            </button>

            <span className="text-[11.5px] font-medium text-[#9895aa] tabular-nums">
              {chronologicalPos} / {orderedEntries.length}
            </span>

            <button
              type="button"
              disabled={!nextEntry}
              onClick={() => {
                if (!nextEntry) return;
                if (!soundMuted) playPageTurnSound('next');
                setDetailMenuOpen(false);
                setSelectedEntryId(nextEntry.id);
              }}
              aria-label="Next journal entry"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-white/12 bg-white/[0.08] px-3 text-[12.5px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/[0.16] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        )}
      </div>
    );
  }

  /* 4. All Entries List View (Light Apple Journal Feed - matches screenshot 1) */
  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-[#f4f3f7] pt-[48px] pb-6 text-[#111827] select-none">
      {/* Top Right Pill Control (Search) aligned with < Home capsule */}
      <div className="flex shrink-0 items-center justify-end px-3.5 pb-2">
        <div className="flex items-center gap-0.5 rounded-full border border-black/[0.06] bg-white/95 p-0.5 shadow-[0_2px_10px_rgba(0,0,0,0.06)] backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search journal entries"
            className={`flex h-7 w-8 items-center justify-center rounded-full transition-colors ${
              searchOpen
                ? 'bg-[#5e5ce6]/12 text-[#5e5ce6]'
                : 'text-[#1c1c1e] hover:bg-black/[0.05]'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="shrink-0 px-4 pt-1 pb-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-[28px] font-bold tracking-tight text-[#111827] leading-none">
            All Entries
          </h1>
          {readOnly && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[10.5px] font-medium text-[#6b7280]">
              <Lock className="h-2.5 w-2.5" />
              Read-only
            </span>
          )}
        </div>
        <p className="mt-1 text-[12.5px] font-medium text-[#7c7c8a] tabular-nums">
          {filteredEntries.length} {filteredEntries.length === 1 ? 'Entry' : 'Entries'}
        </p>

        {searchOpen && (
          <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-black/[0.07] bg-white px-3 py-2 shadow-xs">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#8e8e93]" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entries..."
              className="w-full bg-transparent text-[13px] text-[#111827] outline-none placeholder:text-[#8e8e93]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#8e8e93] hover:text-[#111827]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Entry Cards Feed */}
      <div className="no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pt-1 pb-20">
        {groupedEntries.length === 0 ? (
          <div className="rounded-[20px] bg-white p-6 text-center shadow-[0_2px_12px_rgba(17,24,39,0.05)]">
            <p className="text-[14px] font-semibold text-[#111827]">
              No matching entries
            </p>
            <p className="mt-1 text-[12px] text-[#7c7c8a]">
              Try clearing your search or filter.
            </p>
          </div>
        ) : (
          groupedEntries.map((group, groupIdx) => (
            <div key={group.month} className="space-y-3">
              {groupIdx > 0 && (
                <h2 className="px-0.5 pt-1 text-[18px] font-bold tracking-tight text-[#111827]">
                  {group.month}
                </h2>
              )}
              {group.items.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setDetailMenuOpen(false);
                    setSelectedEntryId(entry.id);
                  }}
                  className="block w-full rounded-[20px] bg-white p-4 text-left shadow-[0_2px_14px_rgba(17,24,39,0.06)] transition-transform active:scale-[0.985]"
                >
                  <h3 className="text-[15.5px] font-bold leading-snug text-[#111827]">
                    {entry.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-5 text-[13.5px] leading-[1.48] whitespace-pre-line text-[#3a3a44]">
                    {entry.body}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2.5">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#e9e8ff] text-[#5e5ce6]">
                        <Sparkles className="h-2.5 w-2.5" />
                      </span>
                      <span className="truncate text-[11.5px] font-medium text-[#7c7c8a]">
                        {entry.date}
                      </span>
                    </div>
                    <MoreHorizontal className="h-4 w-4 shrink-0 text-[#9ca3af]" />
                  </div>
                </button>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Floating Indigo '+' Action Button (matches screenshot 1) */}
      {!readOnly && (
        <button
          type="button"
          onClick={() => setComposing(true)}
          aria-label="New journal entry"
          className="absolute right-4 bottom-6 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-[#5e5ce6] text-white shadow-[0_8px_22px_rgba(94,92,230,0.42)] transition-transform hover:bg-[#5250dc] active:scale-95"
        >
          <Plus className="h-6 w-6" />
        </button>
      )}
    </div>
  );
};

/* ---------------- 11. INSTAGRAM ---------------- */
export const InstagramApp: React.FC<{
  posts: IgPost[];
  stories?: IgStoryItem[];
  dmThreads?: DirectMessageThread[];
  activityAlerts?: IgActivityAlert[];
  activeUserAccountId?: string;
  readOnly?: boolean;
  initialDmAccountId?: string | null;
  onConsumeInitialDm?: () => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onAddComment?: (postId: string, text: string) => void;
  onSelectProfile?: (accountId: string) => void;
  onViewStory?: (storyId: string, accountId: string) => void;
  onSendDm?: (accountId: string, text: string, timeOverride?: string) => void;
  onSkipDm?: (accountId: string) => void;
  onAdvanceTime?: (time: string) => void;
  onReadDm?: (accountId: string) => void;
  onActiveDmChange?: (accountId: string | null) => void;
  onStoryOpenChange?: (open: boolean) => void;
  onOpenWhatsAppChat?: (chatId: string) => void;
  currentChapter?: number;
}> = ({
  posts,
  stories = [],
  dmThreads = [],
  activityAlerts = [],
  activeUserAccountId = DEFAULT_USER_ACCOUNT.id,
  readOnly = false,
  initialDmAccountId = null,
  onConsumeInitialDm,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onSelectProfile,
  onViewStory,
  onSendDm,
  onSkipDm,
  onAdvanceTime,
  onReadDm,
  onActiveDmChange,
  onStoryOpenChange,
  onOpenWhatsAppChat,
  currentChapter = 1,
}) => {
  const [navTab, setNavTab] = useState<
    'home' | 'search' | 'explore' | 'notifications' | 'messages'
  >('home');
  const [activeDmAccountId, setActiveDmAccountId] = useState<string | null>(null);
  const [dmDraft, setDmDraft] = useState('');
  const [isDmAutoTyping, setIsDmAutoTyping] = useState(false);
  const [isPressingDmSend, setIsPressingDmSend] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [activeDetailPostId, setActiveDetailPostId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [activeStoryAccountId, setActiveStoryAccountId] = useState<string | null>(null);
  const [storyReplyDraft, setStoryReplyDraft] = useState('');
  const [likedStoryIds, setLikedStoryIds] = useState<Record<string, boolean>>({});
  const [storySentNotice, setStorySentNotice] = useState(false);
  const [query, setQuery] = useState('');
  const [activityRead, setActivityRead] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const dmScrollRef = useRef<HTMLDivElement>(null);
  const dmTextareaRef = useRef<HTMLTextAreaElement>(null);
  const igDetailScrollRef = useRef<HTMLDivElement>(null);
  const igPostItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const igLastScrolledPostIdRef = useRef<string | null>(null);
  const igCommentInputRef = useRef<HTMLInputElement>(null);
  const prevAlertCountRef = useRef(activityAlerts.length);
  const onSendDmRef = useRef(onSendDm);
  onSendDmRef.current = onSendDm;
  const onAdvanceTimeRef = useRef(onAdvanceTime);
  onAdvanceTimeRef.current = onAdvanceTime;

  const selfAccount = useMemo(
    () =>
      CHARACTER_ACCOUNTS.find((a) => a.id === activeUserAccountId) ??
      USER_ACCOUNT,
    [activeUserAccountId]
  );
  const sortedAccounts = useMemo(
    () =>
      [...CHARACTER_ACCOUNTS].sort((a, b) => {
        if (a.id === activeUserAccountId) return -1;
        if (b.id === activeUserAccountId) return 1;
        return 0;
      }),
    [activeUserAccountId]
  );

  useEffect(() => {
    setSelectedAccountId(null);
    setSelectedPostId(null);
    setActiveDmAccountId(null);
    setActiveStoryAccountId(null);
    setNavTab('home');
  }, [activeUserAccountId]);

  const visiblePosts = posts;
  const selectedAccount = selectedAccountId
    ? CHARACTER_ACCOUNTS.find((a) => a.id === selectedAccountId) ?? null
    : null;
  const selectedPost = visiblePosts.find((p) => p.id === selectedPostId) ?? null;
  const activeStoryAccount =
    CHARACTER_ACCOUNTS.find((a) => a.id === activeStoryAccountId) ?? null;
  const activeStoryItem =
    stories.find((s) => s.accountId === activeStoryAccountId) ?? null;
  const unreadDmCount = dmThreads.reduce((sum, t) => sum + t.unread, 0);

  const storyOrderAccounts = sortedAccounts
    .filter((a) => stories.some((s) => s.accountId === a.id))
    .sort((a, b) => {
      const aUnseen = stories.some((s) => s.accountId === a.id && !s.seen) ? 1 : 0;
      const bUnseen = stories.some((s) => s.accountId === b.id && !s.seen) ? 1 : 0;
      return bUnseen - aUnseen;
    });

  const openDmWithAccount = (accountId: string) => {
    setSelectedAccountId(null);
    setSelectedPostId(null);
    setNavTab('messages');
    setActiveDmAccountId(accountId);
    onReadDm?.(accountId);
  };

  useEffect(() => {
    if (initialDmAccountId) {
      openDmWithAccount(initialDmAccountId);
      onConsumeInitialDm?.();
    }
  }, [initialDmAccountId]);

  useEffect(() => {
    if (activityAlerts.length > prevAlertCountRef.current) {
      setActivityRead(false);
    }
    prevAlertCountRef.current = activityAlerts.length;
  }, [activityAlerts.length]);

  useEffect(() => {
    onActiveDmChange?.(navTab === 'messages' ? activeDmAccountId : null);
    return () => onActiveDmChange?.(null);
  }, [navTab, activeDmAccountId, onActiveDmChange]);

  const activeDmThreadForEffect = activeDmAccountId
    ? dmThreads.find((t) => t.accountId === activeDmAccountId) ?? null
    : null;
  const dmScriptIndex = activeDmThreadForEffect?.scriptIndex ?? 0;
  const nextDmStep =
    activeDmThreadForEffect?.script &&
    dmScriptIndex < activeDmThreadForEffect.script.length
      ? activeDmThreadForEffect.script[dmScriptIndex]
      : null;
  const shouldAutoTypeDmMe = Boolean(
    navTab === 'messages' &&
      activeDmAccountId &&
      activeDmThreadForEffect &&
      nextDmStep &&
      nextDmStep.sender === 'me' &&
      !activeDmThreadForEffect.isTyping
  );

  useEffect(() => {
    if (navTab === 'messages' && activeDmAccountId && dmScrollRef.current) {
      dmScrollRef.current.scrollTop = dmScrollRef.current.scrollHeight;
    }
  }, [
    navTab,
    activeDmAccountId,
    dmThreads,
    activeDmThreadForEffect?.messages.length,
    activeDmThreadForEffect?.isTyping,
  ]);

  useEffect(() => {
    const el = dmTextareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  }, [dmDraft, activeDmAccountId]);

  useEffect(() => {
    if (!shouldAutoTypeDmMe || !activeDmAccountId || !nextDmStep) {
      setIsDmAutoTyping(false);
      setIsPressingDmSend(false);
      return;
    }

    const peerId = activeDmAccountId;
    const replyText = nextDmStep.text;
    const replyTime = nextDmStep.time;
    const initialPauseMs = dmScriptIndex === 0 ? 550 : 1050;
    const charDelayMs = 22;
    const preSendPauseMs = 240;

    setIsDmAutoTyping(true);
    setIsPressingDmSend(false);
    setDmDraft('');

    let charIndex = 0;
    let typeInterval: ReturnType<typeof setInterval> | null = null;
    let pressTimer: ReturnType<typeof setTimeout> | null = null;
    let sendTimer: ReturnType<typeof setTimeout> | null = null;

    const startDelay = setTimeout(() => {
      if (replyTime) {
        onAdvanceTimeRef.current?.(replyTime);
      }
      typeInterval = setInterval(() => {
        charIndex += 1;
        setDmDraft(replyText.slice(0, charIndex));

        if (charIndex >= replyText.length) {
          if (typeInterval) clearInterval(typeInterval);
          pressTimer = setTimeout(() => {
            setIsPressingDmSend(true);
            sendTimer = setTimeout(() => {
              setDmDraft('');
              setIsPressingDmSend(false);
              setIsDmAutoTyping(false);
              onSendDmRef.current?.(peerId, replyText, replyTime);
            }, 180);
          }, preSendPauseMs);
        }
      }, charDelayMs);
    }, initialPauseMs);

    return () => {
      clearTimeout(startDelay);
      if (typeInterval) clearInterval(typeInterval);
      if (pressTimer) clearTimeout(pressTimer);
      if (sendTimer) clearTimeout(sendTimer);
    };
  }, [
    shouldAutoTypeDmMe,
    activeDmAccountId,
    dmScriptIndex,
    nextDmStep?.id,
    nextDmStep?.text,
    nextDmStep?.time,
  ]);

  useEffect(() => {
    onStoryOpenChange?.(Boolean(activeStoryAccountId));
    return () => {
      onStoryOpenChange?.(false);
    };
  }, [activeStoryAccountId, onStoryOpenChange]);

  useLayoutEffect(() => {
    if (!selectedPostId) {
      igLastScrolledPostIdRef.current = null;
      setActiveDetailPostId(null);
      return;
    }
    setActiveDetailPostId(selectedPostId);
    if (igLastScrolledPostIdRef.current === selectedPostId) return;
    const container = igDetailScrollRef.current;
    const targetEl = igPostItemRefs.current[selectedPostId];
    if (container && targetEl) {
      const delta =
        targetEl.getBoundingClientRect().top -
        container.getBoundingClientRect().top;
      container.scrollTop += delta;
      igLastScrolledPostIdRef.current = selectedPostId;
    }
  }, [selectedPostId, selectedAccountId]);

  const renderIgAvatar = (
    accountId: string,
    labelName: string,
    sizeClass = 'h-9 w-9'
  ) => {
    const acc = CHARACTER_ACCOUNTS.find((a) => a.id === accountId);
    if (!acc) {
      return (
        <div
          className={`flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-200 text-zinc-400`}
        >
          <User className="h-[52%] w-[52%]" />
        </div>
      );
    }
    return (
      <div
        className={`flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-full text-[12px] font-bold text-white uppercase`}
        style={{
          background: `linear-gradient(135deg, ${acc.avatarPalette[0]}, ${acc.avatarPalette[1]})`,
        }}
      >
        {acc.avatarUrl ? (
          <img src={acc.avatarUrl} alt={labelName} className="h-full w-full object-cover" />
        ) : (
          labelName[0]
        )}
      </div>
    );
  };

  /* ---- INSTAGRAM POST DETAIL & COMMENTS (CONTINUOUS SCROLL) ---- */
  if (selectedPost) {
    const detailPosts = selectedAccount
      ? visiblePosts.filter((p) => p.accountId === selectedAccount.id)
      : visiblePosts;
    const activePosts = detailPosts.length > 0 ? detailPosts : [selectedPost];
    const focusedPost =
      activePosts.find((p) => p.id === activeDetailPostId) ?? selectedPost;

    const handleDetailScroll = () => {
      const container = igDetailScrollRef.current;
      if (!container || activePosts.length === 0) return;
      const containerRect = container.getBoundingClientRect();
      const threshold = containerRect.top + Math.min(130, containerRect.height * 0.32);

      let currentId = activePosts[0].id;
      for (const post of activePosts) {
        const el = igPostItemRefs.current[post.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          currentId = post.id;
        } else {
          break;
        }
      }
      if (currentId !== activeDetailPostId) {
        setActiveDetailPostId(currentId);
      }
    };

    const submitIgComment = () => {
      const trimmed = commentDraft.trim();
      if (!trimmed) return;
      onAddComment?.(focusedPost.id, trimmed);
      setCommentDraft('');
    };

    return (
      <div className="flex h-full flex-col bg-white pt-[90px] pb-6 text-[#0f1419]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-3 pb-2.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSelectedPostId(null);
                setCommentDraft('');
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-zinc-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-[15.5px] font-bold leading-tight">
                {selectedAccount ? `${selectedAccount.igHandle} · Posts` : 'Posts & Comments'}
              </h2>
            </div>
          </div>
          <span className="text-[11.5px] text-zinc-400">{focusedPost.time}</span>
        </div>

        <div
          ref={igDetailScrollRef}
          onScroll={handleDetailScroll}
          className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-8"
        >
          <div className="divide-y-4 divide-zinc-100">
            {activePosts.map((post) => {
              const postComments = post.comments ?? [];
              return (
                <div
                  key={post.id}
                  ref={(el) => {
                    igPostItemRefs.current[post.id] = el;
                  }}
                  className="pb-4"
                >
                  <div className="border-b border-zinc-100 pb-3">
                    <div className="flex items-center justify-between px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPostId(null);
                          setSelectedAccountId(post.accountId);
                          onSelectProfile?.(post.accountId);
                        }}
                        className="flex items-center gap-2.5 text-left"
                      >
                        {renderIgAvatar(post.accountId, post.user, 'h-8 w-8')}
                        <div>
                          <p className="flex items-center gap-1 text-[13.5px] font-semibold text-[#0f1419]">
                            <span>{post.user}</span>
                            {isVerifiedAccount(post.accountId) && (
                              <VerifiedBadge className="h-[13px] w-[13px]" />
                            )}
                          </p>
                          <p className="text-[11px] text-[#536471]">{post.location}</p>
                        </div>
                      </button>
                      <span className="text-[11px] text-zinc-400">{post.time}</span>
                    </div>

                    {getPostImages(post).length > 0 ? (
                      <div className="relative">
                        <IgPostMedia
                          images={getPostImages(post)}
                          alt={post.caption}
                          onDoubleClick={() => onToggleLike(post.id)}
                          containerClassName="aspect-[4/5] w-full overflow-hidden bg-zinc-100"
                        />
                        {post.taggedHandle && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (post.taggedAccountId) {
                                setSelectedPostId(null);
                                setSelectedAccountId(post.taggedAccountId);
                                onSelectProfile?.(post.taggedAccountId);
                              }
                            }}
                            className="absolute bottom-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-black/85"
                          >
                            <User className="h-3 w-3" />
                            <span>{post.taggedHandle}</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div
                        onDoubleClick={() => onToggleLike(post.id)}
                        className="flex aspect-[4/5] w-full items-end p-5"
                        style={{
                          background: `linear-gradient(155deg, ${post.palette[0]}, ${post.palette[1]}, ${post.palette[2]})`,
                        }}
                      >
                        <p className="text-[13px] font-medium text-white/90">
                          {post.location}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between px-4 pt-2.5">
                      <div className="flex items-center gap-4">
                        <button type="button" onClick={() => onToggleLike(post.id)}>
                          <Heart
                            className={`h-5.5 w-5.5 ${
                              post.liked ? 'fill-red-500 text-red-500' : 'text-[#0f1419]'
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveDetailPostId(post.id);
                            igCommentInputRef.current?.focus();
                          }}
                          className="inline-flex items-center gap-1 text-zinc-600"
                          aria-label={`Comment on ${post.user}'s post`}
                        >
                          <MessageCircle className="h-5.5 w-5.5 text-[#0f1419]" />
                          <span className="tabular-nums text-[12.5px]">{postComments.length}</span>
                        </button>
                      </div>
                      <button type="button" onClick={() => onToggleSave(post.id)}>
                        <Bookmark
                          className={`h-5.5 w-5.5 ${
                            post.saved ? 'fill-[#0f1419] text-[#0f1419]' : 'text-[#0f1419]'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="px-4 pt-2 text-[13px]">
                      {post.likes > 0 && (
                        <p className="font-semibold tabular-nums">
                          {formatSocialCount(post.likes)}{' '}
                          {post.likes === 1 ? 'like' : 'likes'}
                        </p>
                      )}
                      <p className="mt-0.5 whitespace-pre-line">
                        <span className="font-semibold">{post.user}</span>{' '}
                        {post.caption}
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-zinc-100">
                    {postComments.length > 0 ? (
                      postComments.map((c) => {
                        const hasProfile = CHARACTER_ACCOUNTS.some(
                          (a) => a.id === c.accountId
                        );
                        return (
                          <div key={c.id} className="flex items-start gap-2.5 px-4 py-2.5">
                            {hasProfile ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedPostId(null);
                                  setSelectedAccountId(c.accountId);
                                  onSelectProfile?.(c.accountId);
                                }}
                              >
                                {renderIgAvatar(c.accountId, c.author, 'h-7 w-7')}
                              </button>
                            ) : (
                              <div className="shrink-0">
                                {renderIgAvatar(c.accountId, c.author, 'h-7 w-7')}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-[13px] leading-snug">
                                <span className="font-bold text-[#0f1419]">{c.handle}</span>{' '}
                                <span className="text-[#0f1419]">{c.text}</span>
                              </p>
                              <p className="mt-0.5 text-[11px] text-zinc-400">{c.time}</p>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="px-4 py-3 text-[12px] text-zinc-400">
                        No comments yet.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-zinc-100 bg-white px-3 pt-2.5 pb-1">
          {readOnly ? (
            <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-center text-[12.5px] text-zinc-400">
              Read-only on {selfAccount?.name ?? 'this'}&apos;s phone
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5">
              <input
                ref={igCommentInputRef}
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitIgComment();
                }}
                placeholder={`Comment on ${focusedPost.user}'s post...`}
                className="flex-1 bg-transparent text-[13.5px] text-[#0f1419] outline-none placeholder:text-zinc-400"
              />
              <button
                type="button"
                onClick={submitIgComment}
                disabled={!commentDraft.trim()}
                className="px-2 text-[13px] font-bold text-[#0095f6] disabled:opacity-40"
              >
                Post
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ---- INSTAGRAM PROFILE VIEW ---- */
  if (selectedAccount) {
    const accountPosts = visiblePosts.filter((p) => p.accountId === selectedAccount.id);
    const isSelf = selectedAccount.id === activeUserAccountId;
    return (
      <div className="flex h-full flex-col bg-white pt-[90px] pb-6 text-[#0f1419]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-3 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedAccountId(null)}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-zinc-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="text-[15px] font-bold">{selectedAccount.igHandle}</span>
            {selectedAccount.verified && <VerifiedBadge />}
            {isSelf && (
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-700">
                You
              </span>
            )}
          </div>
          {!isSelf && (
            <button
              type="button"
              onClick={() => openDmWithAccount(selectedAccount.id)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0095f6] px-3 py-1 text-[12px] font-semibold text-white"
            >
              <Send className="h-3 w-3" />
              Message
            </button>
          )}
        </div>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-8">
          <div className="flex items-center gap-5">
            {renderIgAvatar(selectedAccount.id, selectedAccount.name, 'h-16 w-16 text-[20px]')}
            <div className="flex flex-1 justify-around text-center">
              <div>
                <p className="text-[15px] font-bold tabular-nums">
                  {accountPosts.length}
                </p>
                <p className="text-[11px] text-[#536471]">Posts</p>
              </div>
              <div>
                <p className="text-[15px] font-bold tabular-nums">
                  {selectedAccount.followers}
                </p>
                <p className="text-[11px] text-[#536471]">Followers</p>
              </div>
              <div>
                <p className="text-[15px] font-bold tabular-nums">
                  {selectedAccount.following}
                </p>
                <p className="text-[11px] text-[#536471]">Following</p>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <p className="text-[14px] font-semibold">{selectedAccount.name}</p>
            <p className="mt-1 text-[13px] leading-snug text-zinc-600">
              {selectedAccount.bio}
            </p>
            {!isSelf && (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => openDmWithAccount(selectedAccount.id)}
                  className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 text-[12.5px] font-semibold text-[#0f1419] transition-colors hover:bg-zinc-100"
                >
                  Message
                </button>
              </div>
            )}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-1 border-t border-zinc-100 pt-3">
            {accountPosts.length > 0 ? (
              accountPosts.map((p) => {
                const imgs = getPostImages(p);
                return imgs.length > 0 ? (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPostId(p.id)}
                    className="relative aspect-[4/5] overflow-hidden bg-zinc-100"
                  >
                    <img
                      src={imgs[0]}
                      alt={p.caption}
                      className="h-full w-full object-cover"
                    />
                    {imgs.length > 1 && (
                      <Copy className="pointer-events-none absolute top-1.5 right-1.5 h-3.5 w-3.5 text-white drop-shadow" />
                    )}
                  </button>
                ) : (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPostId(p.id)}
                    className="flex aspect-[4/5] items-end p-2 text-left"
                    style={{
                      background: `linear-gradient(155deg, ${p.palette[0]}, ${p.palette[1]}, ${p.palette[2]})`,
                    }}
                  >
                    <span className="line-clamp-2 text-[9.5px] font-medium text-white/95">
                      {p.location}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="col-span-3 py-8 text-center text-[12.5px] text-zinc-400">
                No photos posted yet.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---- INSTAGRAM DM THREAD VIEW ---- */
  const activeDmAccount = activeDmAccountId
    ? CHARACTER_ACCOUNTS.find((a) => a.id === activeDmAccountId) ?? null
    : null;
  const activeDmThread = activeDmAccountId
    ? dmThreads.find((t) => t.accountId === activeDmAccountId) ?? null
    : null;

  if (navTab === 'messages' && activeDmAccount) {
    const messages = activeDmThread?.messages ?? [];
    const isPeerTyping = Boolean(activeDmThread?.isTyping);
    const hasRemainingDmScript = Boolean(
      activeDmThread &&
        (isPeerTyping ||
          (activeDmThread.script &&
            (activeDmThread.scriptIndex ?? 0) < activeDmThread.script.length))
    );
    const sendCurrentIgDm = () => {
      const trimmed = dmDraft.trim();
      if (!trimmed || isDmAutoTyping) return;
      onSendDm?.(activeDmAccount.id, trimmed);
      setDmDraft('');
    };

    return (
      <div className="flex h-full flex-col bg-white pt-[90px] pb-6 text-[#0f1419]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-3 pb-2.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setDmDraft('');
                setActiveDmAccountId(null);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-zinc-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedAccountId(activeDmAccount.id);
                onSelectProfile?.(activeDmAccount.id);
              }}
              className="flex items-center gap-2.5 text-left"
            >
              {renderIgAvatar(activeDmAccount.id, activeDmAccount.name, 'h-8 w-8')}
              <div>
                <p className="text-[14px] font-semibold leading-tight">
                  {activeDmAccount.name}
                </p>
                <p
                  className={`text-[11px] ${
                    isPeerTyping ? 'font-medium text-[#0095f6]' : 'text-[#536471]'
                  }`}
                >
                  {isPeerTyping ? 'Typing...' : `@${activeDmAccount.igHandle}`}
                </p>
              </div>
            </button>
          </div>
          {hasRemainingDmScript && onSkipDm && (
            <button
              type="button"
              onClick={() => {
                setDmDraft('');
                setIsDmAutoTyping(false);
                setIsPressingDmSend(false);
                onSkipDm(activeDmAccount.id);
              }}
              className="flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11.5px] font-semibold text-[#0095f6] hover:bg-zinc-100"
            >
              <FastForward className="h-3 w-3" />
              <span>Skip</span>
            </button>
          )}
        </div>

        <div
          ref={dmScrollRef}
          className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-4 py-3"
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <p className="text-[14px] font-semibold text-[#0f1419]">
                Instagram Direct · @{activeDmAccount.igHandle}
              </p>
              <p className="mt-1 text-[12px] text-[#536471]">
                Send a private message from @{selfAccount?.igHandle ?? 'user'}.
              </p>
            </div>
          ) : (
            <>
              {messages.map((m, idx) => {
                const dateLabel = resolveMessageDateLabel(m, currentChapter);
                const prevDateLabel =
                  idx > 0
                    ? resolveMessageDateLabel(messages[idx - 1], currentChapter)
                    : null;
                const showDateSeparator =
                  idx === 0 || dateLabel !== prevDateLabel;
                return (
                  <React.Fragment key={m.id}>
                    {showDateSeparator && (
                      <div className="my-2 flex justify-center">
                        <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-500">
                          {dateLabel}
                        </span>
                      </div>
                    )}
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex flex-col ${m.sender === 'me' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-[13.5px] leading-snug ${
                          m.sender === 'me'
                            ? 'rounded-br-sm bg-gradient-to-tr from-[#6366f1] via-[#a855f7] to-[#ec4899] text-white'
                            : 'rounded-bl-sm bg-zinc-100 text-[#0f1419]'
                        }`}
                      >
                        {m.text && <p>{m.text}</p>}
                        {m.whatsappContact && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenWhatsAppChat?.(m.whatsappContact!.chatId)
                            }
                            className="mt-2 flex w-full items-center gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-2 text-left transition-colors hover:bg-emerald-500/20"
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#25D366] text-white">
                              <MessageCircle className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[12px] font-bold text-[#0f1419]">
                                {m.whatsappContact.name} · {m.whatsappContact.number}
                              </p>
                              <p className="truncate text-[10.5px] font-medium text-emerald-700">
                                {m.whatsappContact.subtitle ??
                                  'Tap to open in WhatsApp'}
                              </p>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-emerald-700" />
                          </button>
                        )}
                      </div>
                      <span className="mt-0.5 px-1 text-[10px] text-zinc-400 tabular-nums">
                        {m.time}
                      </span>
                    </motion.div>
                  </React.Fragment>
                );
              })}
              {isPeerTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-zinc-100 px-3.5 py-2.5">
                    {[0, 0.18, 0.36].map((delay, idx) => (
                      <motion.span
                        key={idx}
                        animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
                        transition={{
                          duration: 0.85,
                          repeat: Infinity,
                          delay,
                          ease: 'easeInOut',
                        }}
                        className="h-1.5 w-1.5 rounded-full bg-zinc-400"
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </>
          )}
        </div>

        <div className="border-t border-zinc-100 px-3 pt-2.5 pb-1">
          {readOnly ? (
            <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-center text-[12.5px] text-zinc-400">
              Read-only on {selfAccount?.name ?? 'this'}&apos;s phone
            </div>
          ) : (
            <div className="flex items-end gap-2 rounded-[22px] border border-zinc-200 bg-zinc-50 px-3.5 py-2">
              <textarea
                ref={dmTextareaRef}
                rows={1}
                value={dmDraft}
                readOnly={isDmAutoTyping}
                onChange={(e) => {
                  if (!isDmAutoTyping) setDmDraft(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendCurrentIgDm();
                  }
                }}
                placeholder="Message..."
                className="no-scrollbar max-h-[108px] flex-1 resize-none overflow-y-auto bg-transparent text-[13.5px] leading-snug text-[#0f1419] outline-none placeholder:text-zinc-400"
              />
              <motion.button
                type="button"
                onClick={sendCurrentIgDm}
                disabled={!dmDraft.trim() || isDmAutoTyping}
                animate={{ scale: isPressingDmSend ? 0.86 : 1 }}
                transition={{ duration: 0.12 }}
                aria-label="Send Instagram Direct message"
                className="pb-0.5 px-2 text-[13px] font-semibold text-[#0095f6] disabled:opacity-40"
              >
                Send
              </motion.button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const qLower = query.trim().toLowerCase();
  const filteredAccounts = sortedAccounts.filter(
    (a) =>
      !qLower ||
      a.name.toLowerCase().includes(qLower) ||
      a.igHandle.toLowerCase().includes(qLower) ||
      a.bio.toLowerCase().includes(qLower)
  );
  const igContacts = CHARACTER_ACCOUNTS.filter(
    (a) => a.id !== activeUserAccountId
  );
  const hasUnseenStories = stories.some((s) => !s.seen);

  return (
    <div className="relative flex h-full flex-col bg-white pt-[90px] text-[#0f1419]">
      {/* Light Top Header matching Reference */}
      <div className="flex items-center justify-between border-b border-zinc-100 px-4 pb-2.5">
        <button
          type="button"
          onClick={() => {
            setSelectedAccountId(activeUserAccountId);
            onSelectProfile?.(activeUserAccountId);
          }}
          aria-label={`Open ${selfAccount?.name ?? 'user'} Instagram profile`}
          className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 text-[11px] font-bold shadow-xs transition-transform active:scale-95"
        >
          {selfAccount?.avatarUrl ? (
            <img
              src={selfAccount.avatarUrl}
              alt={selfAccount.name}
              className="h-full w-full object-cover"
            />
          ) : (
            selfAccount?.name?.[0] ?? 'U'
          )}
        </button>

        <h1 className="text-[19px] font-extrabold tracking-tight text-[#0f1419]">
          Instagram
        </h1>

        <button
          type="button"
          onClick={() => {
            setIsRefreshing(true);
            setTimeout(() => setIsRefreshing(false), 450);
          }}
          aria-label="Refresh Instagram feed"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#0f1419] shadow-xs hover:bg-zinc-50 active:scale-95"
        >
          <RotateCw
            className={`h-3.5 w-3.5 transition-transform duration-300 ${
              isRefreshing ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {navTab === 'home' && (
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-28">
          {/* Stories Strip */}
          {storyOrderAccounts.length > 0 && (
            <div className="no-scrollbar flex gap-3.5 overflow-x-auto border-b border-zinc-100 px-4 py-3">
              {storyOrderAccounts.map((acc) => {
                const isSelf = acc.id === activeUserAccountId;
                const activeStory = stories.find((s) => s.accountId === acc.id);
                const isUnseen = Boolean(activeStory && !activeStory.seen);
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      setActiveStoryAccountId(acc.id);
                      if (activeStory) {
                        onViewStory?.(activeStory.id, acc.id);
                      }
                    }}
                    className="flex shrink-0 flex-col items-center gap-1"
                  >
                    <div
                      className={`relative flex h-14 w-14 items-center justify-center rounded-full p-[2px] ${
                        isSelf
                          ? 'bg-zinc-200'
                          : activeStory && !isUnseen
                          ? 'bg-zinc-300'
                          : 'bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600'
                      }`}
                    >
                      <div
                        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-white text-[13px] font-bold text-white uppercase"
                        style={{
                          background: `linear-gradient(135deg, ${acc.avatarPalette[0]}, ${acc.avatarPalette[1]})`,
                        }}
                      >
                        {acc.avatarUrl ? (
                          <img
                            src={acc.avatarUrl}
                            alt={acc.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          acc.name[0]
                        )}
                      </div>
                      {isUnseen && (
                        <span className="absolute -bottom-0.5 rounded-full border border-white bg-[#ff3040] px-1.5 py-[1px] text-[8px] font-bold tracking-wider text-white uppercase">
                          New
                        </span>
                      )}
                    </div>
                    <span
                      className={`max-w-[60px] truncate text-[11px] ${
                        isUnseen ? 'font-semibold text-[#0f1419]' : 'text-[#536471]'
                      }`}
                    >
                      {isSelf ? 'Your Story' : acc.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Light-mode Feed */}
          <div className="divide-y divide-zinc-100">
            {visiblePosts.map((post) => {
              const commentCount = post.comments?.length ?? 0;
              return (
                <div key={post.id} className="py-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAccountId(post.accountId);
                      onSelectProfile?.(post.accountId);
                    }}
                    className="flex items-center gap-2.5 px-3.5 pb-2 text-left"
                  >
                    {renderIgAvatar(post.accountId, post.user, 'h-8 w-8')}
                    <div>
                      <p className="flex items-center gap-1 text-[13px] font-bold text-[#0f1419]">
                        <span>{post.user}</span>
                        {isVerifiedAccount(post.accountId) && (
                          <VerifiedBadge className="h-[13px] w-[13px]" />
                        )}
                      </p>
                      <p className="text-[11px] text-[#536471]">{post.location}</p>
                    </div>
                  </button>

                  {getPostImages(post).length > 0 ? (
                    <div className="relative">
                      <IgPostMedia
                        images={getPostImages(post)}
                        alt={post.caption}
                        onDoubleClick={() => onToggleLike(post.id)}
                        onClick={() => setSelectedPostId(post.id)}
                        containerClassName="relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-zinc-100"
                      />
                      {post.taggedHandle && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (post.taggedAccountId) {
                              setSelectedAccountId(post.taggedAccountId);
                              onSelectProfile?.(post.taggedAccountId);
                            }
                          }}
                          className="absolute bottom-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-black/85"
                        >
                          <User className="h-3 w-3" />
                          <span>{post.taggedHandle}</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div
                      onDoubleClick={() => onToggleLike(post.id)}
                      onClick={() => setSelectedPostId(post.id)}
                      className="flex aspect-[4/5] w-full cursor-pointer items-end p-5"
                      style={{
                        background: `linear-gradient(155deg, ${post.palette[0]}, ${post.palette[1]}, ${post.palette[2]})`,
                      }}
                    >
                      <p className="text-[13px] font-medium text-white/90">
                        {post.location}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between px-3.5 pt-2.5">
                    <div className="flex items-center gap-4">
                      <button type="button" onClick={() => onToggleLike(post.id)}>
                        <Heart
                          className={`h-6 w-6 ${
                            post.liked ? 'fill-red-500 text-red-500' : 'text-[#0f1419]'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPostId(post.id)}
                        className="inline-flex items-center gap-1 text-[#0f1419]"
                        aria-label="Open comments"
                      >
                        <MessageCircle className="h-6 w-6" />
                        {commentCount > 0 && (
                          <span className="text-[12.5px] font-semibold tabular-nums">
                            {commentCount}
                          </span>
                        )}
                      </button>
                    </div>
                    <button type="button" onClick={() => onToggleSave(post.id)}>
                      <Bookmark
                        className={`h-6 w-6 ${
                          post.saved ? 'fill-[#0f1419] text-[#0f1419]' : 'text-[#0f1419]'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="px-3.5 pt-1.5 text-[13px]">
                    {post.likes > 0 && (
                      <p className="font-bold tabular-nums">
                        {formatSocialCount(post.likes)}{' '}
                        {post.likes === 1 ? 'like' : 'likes'}
                      </p>
                    )}
                    <p className="mt-0.5 whitespace-pre-line text-[#0f1419]">
                      <span className="font-bold">{post.user}</span> {post.caption}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedPostId(post.id)}
                      className="mt-1 block text-left text-[12px] font-medium text-[#536471] hover:text-[#0f1419]"
                    >
                      {commentCount > 0
                        ? `View ${commentCount === 1 ? '1 comment' : `all ${commentCount} comments`}`
                        : 'No comments yet · Tap to view'}
                    </button>
                    <p className="mt-0.5 text-[10.5px] text-zinc-400">{post.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {navTab === 'search' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="border-b border-zinc-100 px-4 py-2.5">
            <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2">
              <Search className="h-3.5 w-3.5 text-zinc-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Instagram accounts..."
                className="w-full bg-transparent text-[13px] text-[#0f1419] outline-none placeholder:text-zinc-400"
              />
            </div>
          </div>
          <div className="no-scrollbar flex-1 divide-y divide-zinc-100 overflow-y-auto pb-28">
            {filteredAccounts.map((acc) => {
              const isSelf = acc.id === activeUserAccountId;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setSelectedAccountId(acc.id);
                    onSelectProfile?.(acc.id);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-zinc-50"
                >
                  {renderIgAvatar(acc.id, acc.name, 'h-11 w-11 text-[15px]')}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-[14px] font-bold text-[#0f1419]">
                        {acc.igHandle}
                      </p>
                      {acc.verified && <VerifiedBadge />}
                      {isSelf && (
                        <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-700">
                          You
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[12px] text-[#536471]">
                      {acc.name} · {acc.bio}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {navTab === 'explore' && (
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-28">
          <div className="border-b border-zinc-100 px-4 py-2.5">
            <p className="text-[13px] font-bold text-[#0f1419]">
              Explore
            </p>
            <p className="text-[11px] text-[#536471]">
              {visiblePosts.length > 0
                ? 'Tap any post to inspect photos and comments'
                : 'No posts available right now'}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-0.5 pt-0.5">
            {visiblePosts.map((p) => {
              const imgs = getPostImages(p);
              return imgs.length > 0 ? (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPostId(p.id)}
                  className="relative aspect-[4/5] overflow-hidden bg-zinc-100"
                >
                  <img
                    src={imgs[0]}
                    alt={p.caption}
                    className="h-full w-full object-cover"
                  />
                  {imgs.length > 1 && (
                    <Copy className="pointer-events-none absolute top-1.5 right-1.5 h-3.5 w-3.5 text-white drop-shadow" />
                  )}
                </button>
              ) : (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPostId(p.id)}
                  className="flex aspect-[4/5] flex-col justify-between p-2 text-left"
                  style={{
                    background: `linear-gradient(155deg, ${p.palette[0]}, ${p.palette[1]}, ${p.palette[2]})`,
                  }}
                >
                  <span className="text-[9.5px] font-bold text-white/95">
                    @{p.user}
                  </span>
                  <span className="line-clamp-2 text-[9px] text-white/85">
                    {p.location}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {navTab === 'notifications' && (
        <div className="no-scrollbar flex-1 divide-y divide-zinc-100 overflow-y-auto pb-28">
          <div className="px-4 py-2.5">
            <p className="text-[13px] font-bold text-[#0f1419]">Activity</p>
          </div>
          {activityAlerts.map((alert) => {
            const acc = CHARACTER_ACCOUNTS.find((a) => a.id === alert.accountId);
            if (!acc) return null;
            return (
              <button
                key={alert.id}
                type="button"
                onClick={() => {
                  if (alert.postId) {
                    setSelectedPostId(alert.postId);
                  } else {
                    setSelectedAccountId(acc.id);
                    onSelectProfile?.(acc.id);
                  }
                }}
                className="flex w-full items-center gap-3 bg-rose-50/70 px-4 py-3 text-left hover:bg-rose-50"
              >
                {renderIgAvatar(acc.id, acc.name, 'h-9 w-9')}
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-[#0f1419]">
                    <span className="font-bold">{acc.igHandle}</span> {alert.text}
                  </p>
                  <p className="text-[11px] text-[#536471]">{alert.time}</p>
                </div>
                <Heart className="h-4 w-4 shrink-0 fill-red-500 text-red-500" />
              </button>
            );
          })}
          {stories.map((story) => {
            const acc = CHARACTER_ACCOUNTS.find((a) => a.id === story.accountId);
            if (!acc) return null;
            return (
              <button
                key={`st-notif-${story.id}`}
                type="button"
                onClick={() => {
                  setActiveStoryAccountId(acc.id);
                  onViewStory?.(story.id, acc.id);
                }}
                className="flex w-full items-center gap-3 bg-sky-50/50 px-4 py-3 text-left hover:bg-sky-50"
              >
                {renderIgAvatar(acc.id, acc.name, 'h-9 w-9')}
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-[#0f1419]">
                    <span className="font-bold">{acc.igHandle}</span> shared a new story
                    {story.taggedHandle ? ` tagging ${story.taggedHandle}` : ''}.
                  </p>
                  <p className="text-[11px] text-[#536471]">{story.time}</p>
                </div>
              </button>
            );
          })}
          {visiblePosts.slice(0, 6).map((p) => (
            <button
              key={`ig-notif-${p.id}`}
              type="button"
              onClick={() => setSelectedPostId(p.id)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-zinc-50"
            >
              {renderIgAvatar(p.accountId, p.user, 'h-9 w-9')}
              <div className="min-w-0 flex-1">
                <p className="text-[13px] text-[#0f1419]">
                  <span className="font-bold">{p.user}</span> shared a photo from{' '}
                  <span className="font-medium">{p.location}</span>
                </p>
                <p className="mt-0.5 truncate text-[12px] text-[#536471]">
                  {p.caption}
                </p>
              </div>
              <span className="shrink-0 text-[10.5px] text-zinc-400">{p.time}</span>
            </button>
          ))}
        </div>
      )}

      {navTab === 'messages' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="border-b border-zinc-100 px-4 py-2.5">
            <p className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Direct · Message Someone
            </p>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
              {igContacts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => openDmWithAccount(acc.id)}
                  className="flex shrink-0 flex-col items-center gap-1"
                >
                  {renderIgAvatar(acc.id, acc.name, 'h-11 w-11 ring-1 ring-zinc-200')}
                  <span className="max-w-[54px] truncate text-[10.5px] text-zinc-600">
                    {acc.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="no-scrollbar flex-1 divide-y divide-zinc-100 overflow-y-auto pb-28">
            {dmThreads.length > 0 ? (
              dmThreads.map((thread) => {
                const acc = CHARACTER_ACCOUNTS.find((a) => a.id === thread.accountId);
                if (!acc) return null;
                const lastMsg = thread.messages[thread.messages.length - 1];
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => openDmWithAccount(acc.id)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-zinc-50"
                  >
                    {renderIgAvatar(acc.id, acc.name, 'h-11 w-11')}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[14px] font-bold text-[#0f1419]">
                          {acc.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-zinc-400 tabular-nums">
                          {lastMsg?.time ?? ''}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p
                          className={`truncate text-[12.5px] ${
                            thread.isTyping
                              ? 'font-medium text-[#0095f6]'
                              : 'text-[#536471]'
                          }`}
                        >
                          {thread.isTyping
                            ? 'Typing...'
                            : lastMsg
                            ? `${lastMsg.sender === 'me' ? 'You: ' : ''}${lastMsg.text}`
                            : `@${acc.igHandle}`}
                        </p>
                        {thread.unread > 0 && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#0095f6]" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <p className="px-4 py-10 text-center text-[13px] text-zinc-400">
                No direct messages yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Floating Frosted-Glass Bottom 5-Icon Pill */}
      <div className="pointer-events-none absolute right-4 bottom-7 left-4 z-20 flex justify-center">
        <div className="pointer-events-auto grid w-full grid-cols-5 items-center rounded-full border border-zinc-200/90 bg-white/85 px-1.5 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.14)] backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setNavTab('home')}
            aria-label="Instagram feed"
            className={`mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'home'
                ? 'bg-zinc-900/10 text-[#0f1419]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <Home className="h-5 w-5" strokeWidth={navTab === 'home' ? 2.4 : 1.9} />
          </button>

          <button
            type="button"
            onClick={() => setNavTab('search')}
            aria-label="Search accounts"
            className={`mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'search'
                ? 'bg-zinc-900/10 text-[#0f1419]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <Search className="h-5 w-5" strokeWidth={navTab === 'search' ? 2.4 : 1.9} />
          </button>

          <button
            type="button"
            onClick={() => setNavTab('explore')}
            aria-label="Explore photo grid"
            className={`mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'explore'
                ? 'bg-zinc-900/10 text-[#0f1419]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <LayoutGrid
              className="h-5 w-5"
              strokeWidth={navTab === 'explore' ? 2.4 : 1.9}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setNavTab('notifications');
              setActivityRead(true);
            }}
            aria-label="Activity notifications"
            className={`relative mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'notifications'
                ? 'bg-zinc-900/10 text-[#0f1419]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <Bell
              className="h-5 w-5"
              strokeWidth={navTab === 'notifications' ? 2.4 : 1.9}
            />
            {(hasUnseenStories || (!activityRead && activityAlerts.length > 0) || !activityRead) && (
              <span className="absolute top-2 right-3.5 h-2 w-2 rounded-full bg-[#1d9bf0]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setNavTab('messages');
              setActiveDmAccountId(null);
            }}
            aria-label="Instagram Direct Messages"
            className={`relative mx-auto flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
              navTab === 'messages'
                ? 'bg-zinc-900/10 text-[#0f1419]'
                : 'text-zinc-600 hover:text-[#0f1419]'
            }`}
          >
            <Send className="h-5 w-5" strokeWidth={navTab === 'messages' ? 2.4 : 1.9} />
            {unreadDmCount > 0 && (
              <span className="absolute top-1.5 right-3 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ff3040] px-1 text-[9.5px] font-bold text-white tabular-nums">
                {unreadDmCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Story Overlay */}
      {activeStoryAccount && activeStoryItem && (
        <div
          onClick={() => {
            setActiveStoryAccountId(null);
            setStoryReplyDraft('');
            setStorySentNotice(false);
          }}
          className="absolute inset-0 z-30 flex flex-col justify-between overflow-hidden bg-black pt-[52px] pb-6"
        >
          {/* Media Layer */}
          <div className="relative flex-1 overflow-hidden bg-black">
            {activeStoryItem?.imageUrl ? (
              <>
                <img
                  src={activeStoryItem.imageUrl}
                  alt={activeStoryItem.caption}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/75" />
              </>
            ) : (
              <div className="pointer-events-none absolute inset-0 bg-black" />
            )}

            {/* Top Progress & Author Bar */}
            <div className="relative z-10 px-3 pt-1">
              <div className="mb-2.5 h-[2px] w-full overflow-hidden rounded-full bg-white/30">
                <div className="h-full w-full rounded-full bg-white" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-[11px] font-bold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${activeStoryAccount.avatarPalette[0]}, ${activeStoryAccount.avatarPalette[1]})`,
                    }}
                  >
                    {activeStoryAccount.avatarUrl ? (
                      <img
                        src={activeStoryAccount.avatarUrl}
                        alt={activeStoryAccount.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      activeStoryAccount.name[0]
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[13.5px] font-semibold text-white">
                        {activeStoryAccount.igHandle}
                      </span>
                      {activeStoryItem && (
                        <span className="shrink-0 text-[12.5px] font-normal text-white/70">
                          {activeStoryItem.time}
                        </span>
                      )}
                    </div>
                    {activeStoryItem?.location && (
                      <p className="truncate text-[10.5px] text-white/75">
                        {activeStoryItem.location}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    aria-label="Story options"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white/90 hover:bg-white/10"
                  >
                    <MoreVertical className="h-4.5 w-4.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveStoryAccountId(null);
                      setStoryReplyDraft('');
                      setStorySentNotice(false);
                    }}
                    aria-label="Close story"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white/90 hover:bg-white/10"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Story Sticker / Caption Content */}
            <div className="relative z-10 flex h-[calc(100%-64px)] flex-col items-center justify-end px-5 pb-5">
              {activeStoryItem.taggedHandle && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveStoryAccountId(null);
                    setStoryReplyDraft('');
                    setStorySentNotice(false);
                    if (activeStoryItem.taggedAccountId) {
                      setSelectedAccountId(activeStoryItem.taggedAccountId);
                      onSelectProfile?.(activeStoryItem.taggedAccountId);
                    }
                  }}
                  className="mb-2.5 rounded-lg bg-white/95 px-3 py-1 text-[12.5px] font-bold tracking-tight text-black shadow-md transition-transform hover:scale-105"
                >
                  {activeStoryItem.taggedHandle}
                </button>
              )}
              {activeStoryItem.caption && (
                <p className="max-w-full text-center text-[15px] font-medium text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                  {activeStoryItem.caption}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Instagram Story Bar: "Send message" pill + Heart + Send */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex items-center gap-3 bg-black px-3.5 pt-3 pb-1"
          >
            <div className="flex min-h-[42px] flex-1 items-center rounded-full border border-white/35 px-4">
              <input
                type="text"
                value={storyReplyDraft}
                disabled={readOnly}
                onChange={(e) => setStoryReplyDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (readOnly) return;
                    const trimmed = storyReplyDraft.trim();
                    if (!trimmed) return;
                    onSendDm?.(
                      activeStoryAccount.id,
                      `Replied to story: ${trimmed}`
                    );
                    setStoryReplyDraft('');
                    setStorySentNotice(true);
                    setTimeout(() => setStorySentNotice(false), 1800);
                  }
                }}
                placeholder={
                  readOnly
                    ? 'Read-only preview'
                    : storySentNotice
                    ? 'Sent'
                    : 'Send message'
                }
                className="w-full bg-transparent text-[13.5px] text-white outline-none placeholder:text-white/85 disabled:opacity-60"
              />
            </div>

            {(() => {
              const storyKey = activeStoryItem?.id ?? activeStoryAccount.id;
              const isStoryLiked = Boolean(likedStoryIds[storyKey]);
              return (
                <button
                  type="button"
                  onClick={() =>
                    setLikedStoryIds((prev) => ({
                      ...prev,
                      [storyKey]: !prev[storyKey],
                    }))
                  }
                  aria-label="Like story"
                  className="flex h-9 w-9 shrink-0 items-center justify-center text-white transition-transform active:scale-90"
                >
                  <Heart
                    className={`h-6 w-6 ${
                      isStoryLiked ? 'fill-[#ff3040] text-[#ff3040]' : 'text-white'
                    }`}
                  />
                </button>
              );
            })()}

            {!readOnly && (
              <button
                type="button"
                onClick={() => {
                  const trimmed = storyReplyDraft.trim();
                  if (trimmed) {
                    onSendDm?.(
                      activeStoryAccount.id,
                      `Replied to story: ${trimmed}`
                    );
                    setStoryReplyDraft('');
                    setStorySentNotice(true);
                    setTimeout(() => setStorySentNotice(false), 1800);
                  } else {
                    const targetAcc = activeStoryAccount.id;
                    setActiveStoryAccountId(null);
                    setStoryReplyDraft('');
                    setStorySentNotice(false);
                    openDmWithAccount(targetAcc);
                  }
                }}
                aria-label="Send story reply"
                className="flex h-9 w-9 shrink-0 items-center justify-center text-white transition-transform active:scale-90"
              >
                <Send className="h-5.5 w-5.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- 12. PHONE ---------------- */
function playDtmfTone(digit: string) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const map: Record<string, number> = {
      '1': 697, '2': 740, '3': 784,
      '4': 830, '5': 880, '6': 932,
      '7': 987, '8': 1046, '9': 1108,
      '*': 620, '0': 659, '#': 1174,
    };
    osc.frequency.value = map[digit] ?? 740;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, 90);
  } catch {
    // AudioContext blocked or unavailable
  }
}

export const PhoneApp: React.FC<{
  activeCall: ActiveCall | null;
  callLogs?: CallLogItem[];
  contacts?: { name: string; num: string }[];
  onAddContact?: (name: string, num: string) => void;
  onStartCall: (name: string, number: string) => void;
  onEndCall: () => void;
  onAcceptCall?: () => void;
  onCompleteScriptedCall?: () => void;
}> = ({
  activeCall,
  callLogs = [],
  contacts = [],
  onAddContact,
  onStartCall,
  onEndCall,
  onAcceptCall,
  onCompleteScriptedCall,
}) => {
  const [tab, setTab] = useState<'keypad' | 'recents' | 'contacts'>('keypad');
  const [recentsFilter, setRecentsFilter] = useState<'all' | 'missed'>('all');
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [digits, setDigits] = useState('');
  const [addingContact, setAddingContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactNum, setNewContactNum] = useState('');
  const [callElapsed, setCallElapsed] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2>(1);
  const completedCallIdRef = useRef<string | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  const selectedLog = selectedLogId
    ? callLogs.find((log) => log.id === selectedLogId) ?? null
    : null;
  const filteredCallLogs =
    recentsFilter === 'missed'
      ? callLogs.filter(
          (log) => log.status === 'Missed' || log.status === 'Call Dropped'
        )
      : callLogs;

  useEffect(() => {
    if (!activeCall) {
      setCallElapsed(0);
      setPlaybackSpeed(1);
      completedCallIdRef.current = null;
      return;
    }
    if (activeCall.status === 'Incoming...' || activeCall.status === 'Calling...') {
      setCallElapsed(0);
      completedCallIdRef.current = null;
    }
  }, [activeCall?.id, activeCall?.startedAt, activeCall?.status]);

  useEffect(() => {
    if (
      !activeCall ||
      activeCall.status !== 'Connected' ||
      !activeCall.lines?.length
    ) {
      return;
    }
    const duration = activeCall.durationSeconds ?? 60;
    const interval = setInterval(
      () => {
        setCallElapsed((prev) => {
          const next = prev + 1;
          if (next >= duration) {
            return duration;
          }
          return next;
        });
      },
      playbackSpeed === 2 ? 480 : 1000
    );
    return () => clearInterval(interval);
  }, [activeCall?.id, activeCall?.status, activeCall?.durationSeconds, activeCall?.lines?.length, playbackSpeed]);

  useEffect(() => {
    if (!activeCall || !activeCall.lines?.length) return;
    const duration = activeCall.durationSeconds ?? 60;
    if (
      activeCall.status === 'Connected' &&
      callElapsed >= duration &&
      completedCallIdRef.current !== (activeCall.id ?? 'scripted')
    ) {
      completedCallIdRef.current = activeCall.id ?? 'scripted';
      onCompleteScriptedCall?.();
    }
  }, [activeCall, callElapsed, onCompleteScriptedCall]);

  const revealedLines =
    activeCall?.lines?.filter(
      (line) =>
        activeCall.status === 'Call Dropped' || line.atSeconds <= callElapsed
    ) ?? [];

  useEffect(() => {
    if (revealedLines.length > 0) {
      transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [revealedLines.length]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (activeCall) {
    if (activeCall.status === 'Incoming...') {
      return (
        <div className="flex h-full flex-col items-center justify-between bg-gradient-to-b from-[#162133] via-[#0e1524] to-[#07090e] px-6 pt-[90px] pb-14 text-white">
          <div className="text-center">
            <span className="inline-block rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold tracking-wider text-emerald-300 uppercase">
              Incoming Audio Call
            </span>
            <div className="relative mx-auto mt-6 flex h-24 w-24 items-center justify-center rounded-full bg-white/10 text-[32px] font-semibold ring-2 ring-emerald-400/40">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/15" />
              <span className="relative">{activeCall.name[0]?.toUpperCase()}</span>
            </div>
            <h2 className="mt-5 text-[24px] font-bold tracking-tight">
              {activeCall.name}
            </h2>
            {activeCall.subtitle && (
              <p className="mt-1 text-[13px] font-medium text-sky-300">
                {activeCall.subtitle}
              </p>
            )}
            <p className="mt-1 text-[13px] text-zinc-400 tabular-nums">
              {activeCall.number}
            </p>
          </div>

          <div className="flex w-full max-w-[240px] items-center justify-between px-4">
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={onEndCall}
                aria-label="Decline Call"
                className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ff3b30] text-white shadow-lg transition-transform active:scale-90"
              >
                <PhoneOff className="h-7 w-7" />
              </button>
              <span className="text-[12px] text-zinc-400">Decline</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => onAcceptCall?.()}
                aria-label="Answer Call"
                className="flex h-16 w-16 animate-pulse items-center justify-center rounded-full bg-[#34c759] text-white shadow-lg transition-transform active:scale-90"
              >
                <Phone className="h-7 w-7" />
              </button>
              <span className="text-[12px] font-medium text-emerald-300">Answer</span>
            </div>
          </div>
        </div>
      );
    }

    if (activeCall.lines && activeCall.lines.length > 0) {
      const duration = activeCall.durationSeconds ?? 60;
      const isDropped =
        activeCall.status === 'Call Dropped' || callElapsed >= duration;

      return (
        <div className="flex h-full flex-col bg-gradient-to-b from-[#131b2b] via-[#0b1019] to-[#06080c] pt-[90px] pb-6 text-white">
          <div className="border-b border-white/10 px-4 pb-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-[17px] font-bold">{activeCall.name}</h2>
                <p className="truncate text-[11px] text-zinc-400">
                  {activeCall.subtitle || activeCall.number}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {!isDropped && (
                  <>
                    <button
                      type="button"
                      onClick={() => setPlaybackSpeed((s) => (s === 1 ? 2 : 1))}
                      className="rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-white/15"
                    >
                      {playbackSpeed}x
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCallElapsed(duration);
                        if (
                          completedCallIdRef.current !==
                          (activeCall.id ?? 'scripted')
                        ) {
                          completedCallIdRef.current = activeCall.id ?? 'scripted';
                          onCompleteScriptedCall?.();
                        }
                      }}
                      className="rounded-lg border border-sky-400/30 bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/30"
                    >
                      Skip
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between text-[12px]">
              <span
                className={`flex items-center gap-1.5 font-medium ${
                  isDropped ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isDropped ? 'bg-red-500' : 'animate-pulse bg-emerald-400'
                  }`}
                />
                {isDropped ? 'Call Ended' : 'Call Connected'}
              </span>
              <span className="font-mono text-[12px] text-zinc-400 tabular-nums">
                {formatTimer(isDropped ? duration : callElapsed)}
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
            {revealedLines.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-zinc-500">
                Connecting call...
              </div>
            ) : (
              revealedLines.map((line) => {
                if (line.kind === 'thought') {
                  return (
                    <div
                      key={line.id}
                      className="rounded-2xl border border-dashed border-emerald-400/35 bg-emerald-950/35 px-3.5 py-2.5"
                    >
                      <p className="text-[11px] font-semibold text-emerald-300">
                        {line.speaker}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed italic text-emerald-100">
                        {line.text}
                      </p>
                    </div>
                  );
                }
                if (line.kind === 'system') {
                  return (
                    <div
                      key={line.id}
                      className="rounded-xl border border-red-500/35 bg-red-950/40 px-3.5 py-2 text-center"
                    >
                      <p className="text-[11px] font-bold tracking-wider text-red-300 uppercase">
                        {line.speaker}
                      </p>
                      <p className="mt-0.5 text-[12px] text-red-200">
                        {line.text}
                      </p>
                    </div>
                  );
                }
                return (
                  <div
                    key={line.id}
                    className={`rounded-2xl border px-3.5 py-2.5 ${getDialogueCardBorderClass(
                      line.speaker
                    )}`}
                  >
                    <p
                      className={`text-[11px] font-semibold ${getSpeakerColorClass(
                        line.speaker
                      )}`}
                    >
                      {line.speaker}
                    </p>
                    <p
                      className={`mt-1 text-[13px] leading-relaxed ${getDialogueTextColorClass(
                        line.speaker
                      )}`}
                    >
                      {line.text}
                    </p>
                  </div>
                );
              })
            )}
            <div ref={transcriptEndRef} />
          </div>

          <div className="border-t border-white/10 px-4 pt-3 pb-2">
            {isDropped ? (
              <button
                type="button"
                onClick={onEndCall}
                className="w-full rounded-2xl bg-red-500/90 py-3 text-[14px] font-semibold text-white transition-transform active:scale-95"
              >
                Close Call
              </button>
            ) : (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={onEndCall}
                  aria-label="End Call"
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ff3b30] text-white shadow-lg transition-transform active:scale-90"
                >
                  <PhoneOff className="h-6 w-6" />
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col items-center justify-between bg-gradient-to-b from-[#1a2233] to-[#080a0f] px-6 pt-[90px] pb-14 text-white">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/10 text-[28px] font-semibold">
            {activeCall.name[0]?.toUpperCase()}
          </div>
          <h2 className="mt-4 text-[26px] font-bold">{activeCall.name}</h2>
          <p className="mt-1 text-[14px] text-zinc-400 tabular-nums">
            {activeCall.number}
          </p>
          <p className="mt-3 text-[14px] font-medium text-emerald-400">
            {activeCall.status}
          </p>
        </div>

        <button
          type="button"
          onClick={onEndCall}
          aria-label="End Call"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ff3b30] text-white shadow-lg transition-transform active:scale-90"
        >
          <PhoneOff className="h-7 w-7" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between bg-black pt-[90px] pb-6 text-white">
      <div className="flex-1 overflow-y-auto px-5">
        {tab === 'keypad' && (
          <div className="flex h-full flex-col items-center justify-end pb-4">
            <div className="mb-5 flex min-h-[44px] items-center justify-center text-[28px] font-light tracking-wider tabular-nums">
              {digits || <span className="text-zinc-700">Enter number</span>}
            </div>
            <div className="grid grid-cols-3 gap-4">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      playDtmfTone(key);
                      setDigits((d) => (d.length < 14 ? d + key : d));
                    }}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2c2c2e] text-[24px] font-medium transition-colors active:bg-zinc-600"
                  >
                    {key}
                  </button>
                )
              )}
            </div>
            <div className="mt-5 flex items-center gap-8">
              <span className="w-12" />
              <button
                type="button"
                onClick={() => {
                  if (!digits) return;
                  onStartCall(digits, digits);
                }}
                aria-label="Call"
                className="flex h-16 w-16 items-center justify-center rounded-full bg-[#34c759] text-white"
              >
                <Phone className="h-7 w-7" />
              </button>
              <button
                type="button"
                onClick={() => setDigits((d) => d.slice(0, -1))}
                aria-label="Delete digit"
                className="flex h-12 w-12 items-center justify-center text-zinc-400"
              >
                <Delete className="h-6 w-6" />
              </button>
            </div>
          </div>
        )}

        {tab === 'recents' && (
          <div className="pt-2 pb-4">
            {selectedLog ? (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setSelectedLogId(null)}
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-blue-400"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Recents
                </button>

                <div className="rounded-2xl border border-white/10 bg-[#15171e] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-[18px] font-bold text-white">
                        {selectedLog.name}
                      </h2>
                      {selectedLog.subtitle && (
                        <p className="mt-0.5 text-[12px] text-zinc-400">
                          {selectedLog.subtitle}
                        </p>
                      )}
                      <p className="mt-1 text-[12px] text-zinc-400 tabular-nums">
                        {selectedLog.number}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartCall(selectedLog.name, selectedLog.number)}
                      aria-label={`Call ${selectedLog.name}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 transition-colors hover:bg-emerald-500/30"
                    >
                      <Phone className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11.5px]">
                    <span
                      className={`font-semibold ${
                        selectedLog.status === 'Missed' ||
                        selectedLog.status === 'Call Dropped'
                          ? 'text-red-400'
                          : selectedLog.status === 'Incoming'
                          ? 'text-sky-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {selectedLog.status}
                      {selectedLog.durationLabel ? ` · ${selectedLog.durationLabel}` : ''}
                    </span>
                    <span className="text-zinc-400 tabular-nums">
                      {selectedLog.dateLabel} · {selectedLog.time}
                    </span>
                  </div>
                </div>

                {selectedLog.lines && selectedLog.lines.length > 0 ? (
                  <div className="space-y-2">
                    <p className="px-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      Saved Call Transcript
                    </p>
                    {selectedLog.lines.map((line) => {
                      if (line.kind === 'thought') {
                        return (
                          <div
                            key={line.id}
                            className="rounded-2xl border border-dashed border-emerald-400/35 bg-emerald-950/35 px-3.5 py-2.5"
                          >
                            <p className="text-[11px] font-semibold text-emerald-300">
                              {line.speaker}
                            </p>
                            <p className="mt-1 text-[12.5px] leading-relaxed italic text-emerald-100">
                              {line.text}
                            </p>
                          </div>
                        );
                      }
                      if (line.kind === 'system') {
                        return (
                          <div
                            key={line.id}
                            className="rounded-xl border border-red-500/35 bg-red-950/40 px-3.5 py-2 text-center"
                          >
                            <p className="text-[11px] font-bold tracking-wider text-red-300 uppercase">
                              {line.speaker}
                            </p>
                            <p className="mt-0.5 text-[12px] text-red-200">
                              {line.text}
                            </p>
                          </div>
                        );
                      }
                      return (
                        <div
                          key={line.id}
                          className={`rounded-2xl border px-3.5 py-2.5 ${getDialogueCardBorderClass(
                            line.speaker
                          )}`}
                        >
                          <p
                            className={`text-[11px] font-semibold ${getSpeakerColorClass(
                              line.speaker
                            )}`}
                          >
                            {line.speaker}
                          </p>
                          <p
                            className={`mt-1 text-[12.5px] leading-relaxed ${getDialogueTextColorClass(
                              line.speaker
                            )}`}
                          >
                            {line.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-center text-[12.5px] text-zinc-500">
                    No audio transcript saved for this call.
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h1 className="text-[28px] font-bold">Recents</h1>
                  <div className="flex rounded-xl bg-zinc-900 p-0.5 text-[11.5px] font-medium">
                    {(['all', 'missed'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setRecentsFilter(mode)}
                        className={`rounded-lg px-2.5 py-1 capitalize transition-colors ${
                          recentsFilter === mode
                            ? 'bg-zinc-700 text-white'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredCallLogs.length === 0 ? (
                  <p className="py-12 text-center text-[14px] text-zinc-500">
                    {recentsFilter === 'missed'
                      ? 'No missed or dropped calls.'
                      : 'No recent calls.'}
                  </p>
                ) : (
                  <div className="divide-y divide-white/10">
                    {filteredCallLogs.map((log) => {
                      const isAlert =
                        log.status === 'Missed' || log.status === 'Call Dropped';
                      const hasTranscript = Boolean(log.lines && log.lines.length > 0);
                      return (
                        <div
                          key={log.id}
                          className="flex items-center justify-between gap-2.5 py-3"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedLogId(log.id)}
                            className="flex min-w-0 flex-1 items-start gap-3 text-left"
                          >
                            <div className="mt-1 shrink-0">
                              {isAlert ? (
                                <PhoneMissed className="h-4 w-4 text-red-400" />
                              ) : log.status === 'Incoming' ? (
                                <PhoneIncoming className="h-4 w-4 text-sky-400" />
                              ) : (
                                <PhoneOutgoing className="h-4 w-4 text-emerald-400" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <p
                                  className={`truncate text-[15px] font-semibold ${
                                    isAlert ? 'text-red-400' : 'text-white'
                                  }`}
                                >
                                  {log.name}
                                </p>
                                {hasTranscript && (
                                  <span className="shrink-0 rounded-md border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                                    Transcript
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 truncate text-[12px] text-zinc-400">
                                {log.status}
                                {log.durationLabel ? ` · ${log.durationLabel}` : ''}
                                {log.subtitle ? ` · ${log.subtitle}` : ''}
                              </p>
                              <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                                {log.dateLabel} · {log.time}
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => onStartCall(log.name, log.number)}
                            aria-label={`Call back ${log.name}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-emerald-400 hover:bg-white/10"
                          >
                            <Phone className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'contacts' && (
          <div className="pt-2">
            <div className="mb-3 flex items-center justify-between">
              <h1 className="text-[28px] font-bold">Contacts</h1>
              {onAddContact && (
                <button
                  type="button"
                  onClick={() => setAddingContact((v) => !v)}
                  aria-label="Add contact"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-blue-400 hover:bg-white/15"
                >
                  <Plus className="h-5 w-5" />
                </button>
              )}
            </div>
            {addingContact && onAddContact && (
              <div className="mb-3 space-y-2 rounded-2xl border border-white/10 bg-[#15171e] p-3">
                <input
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Contact name"
                  className="w-full rounded-lg bg-black/40 px-3 py-2 text-[13px] text-white outline-none placeholder:text-zinc-500"
                />
                <div className="flex gap-2">
                  <input
                    value={newContactNum}
                    onChange={(e) => setNewContactNum(e.target.value)}
                    placeholder="Phone number"
                    className="flex-1 rounded-lg bg-black/40 px-3 py-2 text-[13px] text-white outline-none placeholder:text-zinc-500 tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newContactName.trim() || !newContactNum.trim()) return;
                      onAddContact(newContactName.trim(), newContactNum.trim());
                      setNewContactName('');
                      setNewContactNum('');
                      setAddingContact(false);
                    }}
                    className="rounded-lg bg-blue-500 px-3.5 py-2 text-[13px] font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
            {contacts.length === 0 ? (
              <p className="py-12 text-center text-[14px] text-zinc-500">
                No contacts saved yet.
              </p>
            ) : (
              <div className="divide-y divide-white/10">
                {contacts.map((c, idx) => (
                  <button
                    key={`${c.name}-${idx}`}
                    type="button"
                    onClick={() => onStartCall(c.name, c.num)}
                    className="flex w-full items-center justify-between py-3 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800">
                        <User className="h-4 w-4 text-zinc-300" />
                      </div>
                      <div>
                        <p className="text-[15px] font-semibold">{c.name}</p>
                        <p className="text-[12px] text-zinc-400 tabular-nums">{c.num}</p>
                      </div>
                    </div>
                    <Phone className="h-4 w-4 text-emerald-400" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-around border-t border-white/10 pt-3 text-[12px] font-medium">
        {(['recents', 'contacts', 'keypad'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t);
              if (t !== 'recents') setSelectedLogId(null);
            }}
            className={`capitalize ${tab === t ? 'text-blue-400' : 'text-zinc-500'}`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 13. SAFARI / GOOGLE (MULTI-TAB) ---------------- */
export const SafariApp: React.FC<{
  tabs: SafariTab[];
  activeTabId: string;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onOpenArticleTab: (articleId: string) => void;
  onCreateGoogleTab: () => void;
  onUpdateTabQuery: (tabId: string, query: string) => void;
  onReachArticleBottom?: (articleId: string) => void;
}> = ({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onOpenArticleTab,
  onCreateGoogleTab,
  onUpdateTabQuery,
  onReachArticleBottom,
}) => {
  const [showTabGrid, setShowTabGrid] = useState(false);
  const [topicFilter, setTopicFilter] = useState<'all' | 'news' | 'saved'>('all');
  const [readProgress, setReadProgress] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomNotifiedSetRef = useRef<Set<string>>(new Set());

  const availableArticles = NEWS_ARTICLES;

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const query = activeTab?.query ?? '';
  const activeArticle =
    activeTab?.kind === 'article'
      ? availableArticles.find((a) => a.id === activeTab.articleId) ?? null
      : null;

  useEffect(() => {
    setReadProgress(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [activeTab?.id, activeArticle?.id, showTabGrid]);

  const handleArticleScroll = () => {
    const el = scrollRef.current;
    if (!el || !activeArticle) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) return;

    const ratio = Math.min(1, Math.max(0, el.scrollTop / maxScroll));
    setReadProgress(ratio);

    if (
      el.scrollTop > 32 &&
      el.scrollTop + el.clientHeight >= el.scrollHeight - 28 &&
      !bottomNotifiedSetRef.current.has(activeArticle.id)
    ) {
      bottomNotifiedSetRef.current.add(activeArticle.id);
      onReachArticleBottom?.(activeArticle.id);
    }
  };

  const q = query.trim().toLowerCase();
  const queryWords = q ? q.split(/\s+/).filter(Boolean) : [];
  const matchingArticles = availableArticles.filter((article) => {
    if (queryWords.length === 0) return true;
    const blob = [
      article.headline,
      article.byline,
      article.source,
      ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ]
      .join(' ')
      .toLowerCase();
    return queryWords.some((word) => blob.includes(word));
  });

  if (showTabGrid) {
    return (
      <div className="flex h-full flex-col justify-between bg-[#0f1014] pt-[90px] pb-5 text-white">
        <div className="flex items-center justify-between border-b border-white/10 px-4 pb-3">
          <h1 className="text-[18px] font-bold tracking-tight">
            Tabs ({tabs.length})
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onCreateGoogleTab();
                setShowTabGrid(false);
              }}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-blue-500/20 px-3 text-[12px] font-semibold text-blue-300 hover:bg-blue-500/30"
            >
              <Plus className="h-3.5 w-3.5" />
              New Tab
            </button>
            <button
              type="button"
              onClick={() => setShowTabGrid(false)}
              className="min-h-[34px] px-2 text-[13px] font-semibold text-blue-400"
            >
              Done
            </button>
          </div>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 gap-3">
            {tabs.map((tab) => {
              const article = tab.articleId
                ? availableArticles.find((a) => a.id === tab.articleId)
                : null;
              const isCurrent = tab.id === activeTab?.id;
              return (
                <div
                  key={tab.id}
                  className={`relative flex h-[170px] flex-col justify-between rounded-2xl border p-3 transition-all ${
                    isCurrent
                      ? 'border-blue-400 bg-[#1a1c24] shadow-[0_0_0_1px_rgba(96,165,250,0.4)]'
                      : 'border-white/10 bg-[#16171d] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[10.5px] font-semibold text-zinc-400">
                      {tab.kind === 'article' ? 'article' : 'google.com'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseTab(tab.id);
                      }}
                      aria-label={`Close ${tab.title}`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-white/20"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab(tab.id);
                      setShowTabGrid(false);
                    }}
                    className="flex flex-1 flex-col justify-between pt-2 text-left"
                  >
                    <div>
                      <p className="line-clamp-3 text-[12.5px] font-bold leading-snug text-white">
                        {article ? article.headline : tab.title}
                      </p>
                      {article && (
                        <p className="mt-1.5 line-clamp-2 text-[10.5px] text-zinc-400">
                          {article.byline}
                        </p>
                      )}
                    </div>
                    <span className="text-[10.5px] font-medium text-blue-400">
                      {isCurrent ? 'Active Tab' : 'Switch to tab'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between bg-[#101216] pt-[90px] pb-5 text-white">
      {/* Compact Multi-Tab Strip */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-white/10 bg-[#0b0d10] px-3 py-2">
        {tabs.map((tab) => {
          const isCurrent = tab.id === activeTab?.id;
          return (
            <div
              key={tab.id}
              className={`flex max-w-[152px] shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11.5px] transition-colors ${
                isCurrent
                  ? 'border-blue-400/50 bg-[#1b202b] font-semibold text-white'
                  : 'border-white/10 bg-[#16181f] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className="truncate text-left"
              >
                {tab.title}
              </button>
              <button
                type="button"
                onClick={() => onCloseTab(tab.id)}
                aria-label={`Close ${tab.title}`}
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          );
        })}
        <button
          type="button"
          onClick={onCreateGoogleTab}
          aria-label="New tab"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#16181f] text-zinc-300 hover:bg-white/10"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Article Reading Progress Bar */}
      {activeArticle && (
        <div className="h-[2px] w-full bg-white/5">
          <div
            className="h-full bg-blue-400 transition-[width] duration-100"
            style={{ width: `${Math.round(readProgress * 100)}%` }}
          />
        </div>
      )}

      <div
        ref={scrollRef}
        onScroll={handleArticleScroll}
        className="no-scrollbar flex-1 overflow-y-auto px-4 pt-3.5 pb-5"
      >
        {/* Google Header */}
        <div className="mb-3.5 flex items-center justify-between">
          <button
            type="button"
            onClick={onCreateGoogleTab}
            className="text-[22px] font-bold tracking-tight"
          >
            <span className="text-[#4285F4]">G</span>
            <span className="text-[#EA4335]">o</span>
            <span className="text-[#FBBC05]">o</span>
            <span className="text-[#4285F4]">g</span>
            <span className="text-[#34A853]">l</span>
            <span className="text-[#EA4335]">e</span>
          </button>
          <button
            type="button"
            onClick={() => setShowTabGrid(true)}
            className="min-h-[32px] rounded-lg px-2 text-[12px] font-medium text-blue-400 hover:bg-white/5"
          >
            Open Tabs ({tabs.length})
          </button>
        </div>

        {activeTab?.kind === 'google' || !activeArticle ? (
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="flex min-h-[44px] items-center gap-2.5 rounded-full border border-white/15 bg-[#1b1e25] px-4 shadow-inner focus-within:border-blue-400/60">
              <Search className="h-4 w-4 shrink-0 text-blue-400" />
              <input
                value={query}
                onChange={(e) =>
                  activeTab && onUpdateTabQuery(activeTab.id, e.target.value)
                }
                placeholder="Search the web..."
                className="w-full bg-transparent text-[13.5px] text-white outline-none placeholder:text-zinc-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => activeTab && onUpdateTabQuery(activeTab.id, '')}
                  aria-label="Clear search query"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Category Filters */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'news', label: 'News' },
                  { id: 'saved', label: 'Bookmarks' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setTopicFilter(cat.id)}
                  className={`min-h-[32px] shrink-0 rounded-full border px-3 text-[11.5px] font-medium transition-colors ${
                    topicFilter === cat.id
                      ? 'border-blue-400/60 bg-blue-500/20 text-blue-300'
                      : 'border-white/10 bg-[#171a21] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Results Section Label */}
            <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[11.5px] text-zinc-400">
              <span className="font-semibold tracking-wider uppercase">
                Search Results
              </span>
              <span className="tabular-nums">
                {matchingArticles.length}{' '}
                {matchingArticles.length === 1 ? 'result' : 'results'}
              </span>
            </div>

            {matchingArticles.length > 0 ? (
              <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#171a21]">
                {matchingArticles.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => onOpenArticleTab(article.id)}
                    className="w-full p-4 text-left transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-[#1e222b]"
                  >
                    <div className="flex items-center gap-2 text-[11px]">
                      <Globe className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      <span className="truncate font-semibold text-zinc-300">
                        {article.source}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-[15px] leading-snug font-bold text-[#8ab4f8]">
                      {article.headline}
                    </h2>
                    <p className="mt-1 text-[11.5px] text-zinc-400">
                      {article.byline}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#171a21] p-5 text-center text-[13px] text-zinc-400">
                {query.trim()
                  ? `No saved pages matching "${query.trim()}".`
                  : 'Start a new tab or type in the search bar.'}
              </div>
            )}
          </div>
        ) : (
          <article className="rounded-2xl border border-white/10 bg-[#161920] p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold tracking-wide text-blue-400 uppercase">
                {activeArticle.source}
              </p>
              <FileText className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            </div>
            <h1 className="mt-2 text-[18px] leading-snug font-bold text-white">
              {activeArticle.headline}
            </h1>
            <p className="mt-2 border-b border-white/10 pb-3 text-[12px] text-zinc-400">
              {activeArticle.byline}
            </p>

            <div className="mt-3.5 space-y-4 text-[13.5px] leading-relaxed text-zinc-200">
              {activeArticle.sections.map((section, idx) => (
                <div key={idx} className="space-y-2.5">
                  {section.heading && (
                    <h2 className="pt-1 text-[13px] font-bold tracking-wide text-white">
                      {section.heading}
                    </h2>
                  )}
                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-white/10 pt-3.5 text-center">
              <button
                type="button"
                onClick={onCreateGoogleTab}
                className="min-h-[36px] text-[12.5px] font-semibold text-blue-400 hover:underline"
              >
                Back to Search
              </button>
            </div>
          </article>
        )}
      </div>

      {/* Bottom Address & Nav */}
      <div className="border-t border-white/10 bg-[#181a20] px-3 pt-2.5 pb-1">
        <div className="flex items-center gap-2 rounded-xl bg-black/45 px-3 py-2">
          <Lock className="h-3.5 w-3.5 text-emerald-400" />
          <span className="truncate text-[13px] text-zinc-200">
            {activeArticle ? 'article.local' : 'google.com/search'}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between px-3 text-blue-400">
          <button
            type="button"
            disabled={tabs.length <= 1}
            onClick={() => {
              const idx = tabs.findIndex((t) => t.id === activeTab?.id);
              if (idx > 0) onSelectTab(tabs[idx - 1].id);
              else if (tabs.length > 0) onSelectTab(tabs[tabs.length - 1].id);
            }}
            aria-label="Previous tab"
            className="disabled:opacity-30"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            disabled={tabs.length <= 1}
            onClick={() => {
              const idx = tabs.findIndex((t) => t.id === activeTab?.id);
              if (idx >= 0 && idx < tabs.length - 1) onSelectTab(tabs[idx + 1].id);
              else if (tabs.length > 0) onSelectTab(tabs[0].id);
            }}
            aria-label="Next tab"
            className="disabled:opacity-30"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onCreateGoogleTab}
            aria-label="New Google search tab"
          >
            <Plus className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setShowTabGrid(true)}
            aria-label="Show tabs"
          >
            <Bookmark className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setShowTabGrid(true)}
            aria-label="Show all tabs"
            className="relative flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-white/10"
          >
            <Copy className="h-4.5 w-4.5" />
            <span className="text-[11px] font-bold tabular-nums">
              {tabs.length}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
