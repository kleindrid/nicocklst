import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Heart,
  ListMusic,
  Music2,
  Pause,
  Play,
  Plus,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';

interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  coverGradient: [string, string, string];
  accent: string;
  bpm: number;
  notes: number[];
  audioUrl?: string;
}

const DEFAULT_TRACKS: MusicTrack[] = [
  {
    id: 'trk-berlin-dawn',
    title: 'Spree Morning',
    artist: 'Mitte Tapes',
    album: 'Berlin Sessions',
    durationSec: 194,
    coverGradient: ['#1e3a8a', '#3b82f6', '#93c5fd'],
    accent: '#60a5fa',
    bpm: 78,
    notes: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63],
  },
  {
    id: 'trk-tiergarten',
    title: 'Tiergarten Rain',
    artist: 'Klang & Licht',
    album: 'Nocturne 02',
    durationSec: 218,
    coverGradient: ['#312e81', '#7c3aed', '#f472b6'],
    accent: '#c084fc',
    bpm: 70,
    notes: [220.0, 261.63, 329.63, 392.0, 329.63, 293.66],
  },
  {
    id: 'trk-seine-velvet',
    title: 'Café Montmartre',
    artist: 'Claire Moreau',
    album: 'Parisian Blue',
    durationSec: 176,
    coverGradient: ['#881337', '#e11d48', '#fb7185'],
    accent: '#fb7185',
    bpm: 84,
    notes: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23],
  },
  {
    id: 'trk-han-river',
    title: 'Hangang Skyline',
    artist: 'Namsan Lo-Fi',
    album: 'Seoul Late Night',
    durationSec: 205,
    coverGradient: ['#064e3b', '#059669', '#34d399'],
    accent: '#34d399',
    bpm: 74,
    notes: [246.94, 293.66, 369.99, 440.0, 369.99, 329.63],
  },
  {
    id: 'trk-kreuzberg',
    title: 'U-Bahn Echoes',
    artist: 'Kottbusser Synth',
    album: 'Analog City',
    durationSec: 232,
    coverGradient: ['#451a03', '#d97706', '#fbbf24'],
    accent: '#fbbf24',
    bpm: 92,
    notes: [196.0, 246.94, 293.66, 392.0, 329.63, 293.66],
  },
  {
    id: 'trk-cyanotype',
    title: 'Blue Migration',
    artist: 'Nordic Drift',
    album: 'Winter Prints',
    durationSec: 188,
    coverGradient: ['#0f172a', '#1d4ed8', '#38bdf8'],
    accent: '#38bdf8',
    bpm: 68,
    notes: [261.63, 293.66, 392.0, 523.25, 440.0, 392.0],
  },
];

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MusicApp: React.FC<{
  soundMuted?: boolean;
}> = ({ soundMuted = false }) => {
  const [tracks, setTracks] = useState<MusicTrack[]>(DEFAULT_TRACKS);
  const [currentTrackId, setCurrentTrackId] = useState<string>(DEFAULT_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [shuffleOn, setShuffleOn] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('all');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    'trk-berlin-dawn': true,
    'trk-cyanotype': true,
  });
  const [tab, setTab] = useState<'listen' | 'library' | 'search'>('listen');
  const [searchQuery, setSearchQuery] = useState('');
  const [playerExpanded, setPlayerExpanded] = useState(false);
  const [volume, setVolume] = useState(0.7);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noteIdxRef = useRef(0);
  const objectUrlsRef = useRef<string[]>([]);

  const currentTrack =
    tracks.find((t) => t.id === currentTrackId) ?? tracks[0];

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playNextTrack = (manual = false) => {
    if (!manual && repeatMode === 'one') {
      setElapsedSec(0);
      if (audioElRef.current) {
        audioElRef.current.currentTime = 0;
        audioElRef.current.play().catch(() => {});
      }
      return;
    }

    const idx = tracks.findIndex((t) => t.id === currentTrack.id);
    if (shuffleOn && tracks.length > 1) {
      const candidates = tracks.filter((t) => t.id !== currentTrack.id);
      const next = candidates[Math.floor(Math.random() * candidates.length)];
      setCurrentTrackId(next.id);
      setElapsedSec(0);
      return;
    }

    const nextIdx = idx + 1;
    if (nextIdx >= tracks.length) {
      if (!manual && repeatMode === 'off') {
        setIsPlaying(false);
        setElapsedSec(0);
        return;
      }
      setCurrentTrackId(tracks[0].id);
      setElapsedSec(0);
      return;
    }

    setCurrentTrackId(tracks[nextIdx].id);
    setElapsedSec(0);
  };

  const playPrevTrack = () => {
    if (elapsedSec > 4) {
      setElapsedSec(0);
      if (audioElRef.current) {
        audioElRef.current.currentTime = 0;
      }
      return;
    }
    const idx = tracks.findIndex((t) => t.id === currentTrack.id);
    const prevIdx = (idx - 1 + tracks.length) % tracks.length;
    setCurrentTrackId(tracks[prevIdx].id);
    setElapsedSec(0);
  };

  // Manage real audio playback for uploaded audio files OR ambient Web Audio synth for built-in tracks
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }

    if (currentTrack.audioUrl) {
      const audio = new Audio(currentTrack.audioUrl);
      audio.volume = soundMuted ? 0 : volume;
      audio.currentTime = Math.min(elapsedSec, currentTrack.durationSec);
      audioElRef.current = audio;

      const onTimeUpdate = () => {
        setElapsedSec(Math.floor(audio.currentTime));
      };
      const onEnded = () => {
        playNextTrack(false);
      };
      audio.addEventListener('timeupdate', onTimeUpdate);
      audio.addEventListener('ended', onEnded);

      if (isPlaying) {
        audio.play().catch(() => {});
      }

      return () => {
        audio.removeEventListener('timeupdate', onTimeUpdate);
        audio.removeEventListener('ended', onEnded);
        audio.pause();
      };
    }

    if (!isPlaying) return;

    const progressTimer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          window.setTimeout(() => playNextTrack(false), 0);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    const stepMs = Math.round((60 / currentTrack.bpm) * 1000);
    const triggerSynthNote = () => {
      if (soundMuted || volume <= 0.01) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const now = ctx.currentTime;
        const freq =
          currentTrack.notes[noteIdxRef.current % currentTrack.notes.length];
        noteIdxRef.current += 1;

        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        sub.type = 'sine';
        sub.frequency.setValueAtTime(freq / 2, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, now);

        const peak = Math.min(0.11, volume * 0.11);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peak, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + stepMs / 1000);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        sub.start(now);
        osc.stop(now + stepMs / 1000 + 0.04);
        sub.stop(now + stepMs / 1000 + 0.04);
      } catch {
        // Ignore audio context errors in restricted contexts
      }
    };

    triggerSynthNote();
    const synthTimer = window.setInterval(triggerSynthNote, stepMs);

    return () => {
      window.clearInterval(progressTimer);
      window.clearInterval(synthTimer);
    };
  }, [currentTrack.id, currentTrack.audioUrl, isPlaying, soundMuted]);

  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = soundMuted ? 0 : volume;
    }
  }, [volume, soundMuted]);

  const handleSelectTrack = (track: MusicTrack) => {
    if (track.id === currentTrack.id) {
      setIsPlaying((p) => !p);
    } else {
      setCurrentTrackId(track.id);
      setElapsedSec(0);
      setIsPlaying(true);
    }
  };

  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
    const probe = new Audio(url);
    const newId = `local-${Date.now()}`;
    const localTrack: MusicTrack = {
      id: newId,
      title: cleanTitle,
      artist: 'Local Audio',
      album: 'Imported',
      durationSec: 180,
      coverGradient: ['#1e1b4b', '#ec4899', '#38bdf8'],
      accent: '#f472b6',
      bpm: 80,
      notes: [261.63, 329.63, 392.0],
      audioUrl: url,
    };

    probe.addEventListener('loadedmetadata', () => {
      const dur = Number.isFinite(probe.duration)
        ? Math.max(1, Math.round(probe.duration))
        : 180;
      setTracks((prev) =>
        prev.map((t) => (t.id === newId ? { ...t, durationSec: dur } : t))
      );
    });

    setTracks((prev) => [localTrack, ...prev]);
    setCurrentTrackId(newId);
    setElapsedSec(0);
    setIsPlaying(true);
    e.target.value = '';
  };

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tracks;
    return tracks.filter((t) =>
      `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(q)
    );
  }, [tracks, searchQuery]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const progressPct = Math.min(
    100,
    Math.round((elapsedSec / Math.max(1, currentTrack.durationSec)) * 100)
  );

  return (
    <div className="relative flex h-full flex-col bg-[#0c0c0f] pt-[88px] pb-6 text-white">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleUploadAudio}
        className="hidden"
      />

      {/* Main Content */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-24">
        <div className="flex items-center justify-between pb-3">
          <h1 className="text-[28px] font-bold tracking-tight">
            {tab === 'listen'
              ? 'Listen Now'
              : tab === 'library'
              ? 'Library'
              : 'Search'}
          </h1>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-3 py-1.5 text-[12px] font-semibold text-rose-400 hover:bg-rose-500/30"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Audio</span>
          </button>
        </div>

        {tab === 'search' && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl bg-[#1c1c1e] px-3 py-2.5">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Songs, artists, albums..."
              className="min-w-0 flex-1 bg-transparent text-[13.5px] text-white outline-none placeholder:text-zinc-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-zinc-400 hover:text-white"
                aria-label="Clear music search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {tab === 'listen' && (
          <>
            {/* Featured Hero Card */}
            <button
              type="button"
              onClick={() => setPlayerExpanded(true)}
              className="relative w-full overflow-hidden rounded-[22px] p-4 text-left shadow-lg transition-transform active:scale-[0.99]"
              style={{
                background: `linear-gradient(135deg, ${currentTrack.coverGradient[0]} 0%, ${currentTrack.coverGradient[1]} 55%, ${currentTrack.coverGradient[2]} 100%)`,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-white/80 uppercase">
                  {isPlaying ? 'Now Playing' : 'Up Next'}
                </span>
                <Music2 className="h-4 w-4 text-white/85" />
              </div>
              <p className="mt-8 text-[21px] font-bold leading-tight">
                {currentTrack.title}
              </p>
              <p className="mt-0.5 text-[13.5px] text-white/85">
                {currentTrack.artist} · {currentTrack.album}
              </p>
            </button>

            {/* Quick Albums Grid */}
            <h2 className="mt-5 mb-2.5 text-[16px] font-bold">Recently Played</h2>
            <div className="grid grid-cols-2 gap-3">
              {tracks.slice(0, 4).map((track) => {
                const active = track.id === currentTrack.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrack(track)}
                    className="group text-left"
                  >
                    <div
                      className="relative aspect-square w-full overflow-hidden rounded-2xl p-3 shadow-md transition-transform group-active:scale-95"
                      style={{
                        background: `linear-gradient(145deg, ${track.coverGradient[0]}, ${track.coverGradient[1]}, ${track.coverGradient[2]})`,
                      }}
                    >
                      <div className="flex h-full flex-col justify-between">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/30 backdrop-blur-md">
                          {active && isPlaying ? (
                            <Pause className="h-3.5 w-3.5 text-white" />
                          ) : (
                            <Play className="ml-0.5 h-3.5 w-3.5 text-white" />
                          )}
                        </span>
                        <Music2 className="ml-auto h-6 w-6 text-white/40" />
                      </div>
                    </div>
                    <p className="mt-1.5 truncate text-[13px] font-semibold text-white">
                      {track.title}
                    </p>
                    <p className="truncate text-[11.5px] text-zinc-400">
                      {track.artist}
                    </p>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Track List */}
        <h2 className="mt-5 mb-2 text-[16px] font-bold">
          {tab === 'listen' ? 'All Tracks' : tab === 'library' ? 'Songs' : 'Results'}
        </h2>
        <div className="divide-y divide-white/10">
          {filteredTracks.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-zinc-500">
              No matching songs found.
            </p>
          ) : (
            filteredTracks.map((track) => {
              const active = track.id === currentTrack.id;
              return (
                <div
                  key={track.id}
                  className="flex items-center justify-between gap-2.5 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectTrack(track)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        background: `linear-gradient(135deg, ${track.coverGradient[0]}, ${track.coverGradient[1]})`,
                      }}
                    >
                      {active && isPlaying ? (
                        <Pause className="h-4 w-4 text-white" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4 text-white/90" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-[14px] font-semibold ${
                          active ? 'text-rose-400' : 'text-white'
                        }`}
                      >
                        {track.title}
                      </p>
                      <p className="truncate text-[12px] text-zinc-400">
                        {track.artist} · {formatDuration(track.durationSec)}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(track.id)}
                    aria-label="Toggle favorite"
                    className="p-2 text-zinc-400 hover:text-rose-400"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        favorites[track.id] ? 'fill-rose-500 text-rose-500' : ''
                      }`}
                    />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Mini Player Bar above Tabs */}
      <div className="absolute right-0 bottom-[56px] left-0 px-3 pb-2">
        <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#1c1c1e]/95 px-3 py-2 shadow-xl backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setPlayerExpanded(true)}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              style={{
                background: `linear-gradient(135deg, ${currentTrack.coverGradient[0]}, ${currentTrack.coverGradient[1]})`,
              }}
            >
              <Music2 className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">
                {currentTrack.title}
              </p>
              <p className="truncate text-[11px] text-zinc-400">
                {currentTrack.artist}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-white" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-white" />
            )}
          </button>
          <button
            type="button"
            onClick={() => playNextTrack(true)}
            aria-label="Next track"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10"
          >
            <SkipForward className="h-4 w-4 fill-white" />
          </button>
        </div>
      </div>

      {/* Bottom Tab Bar */}
      <div className="flex justify-around border-t border-white/10 bg-[#0c0c0f]/95 pt-2 pb-1 text-[11px] font-medium">
        <button
          type="button"
          onClick={() => setTab('listen')}
          className={`flex flex-col items-center gap-0.5 ${
            tab === 'listen' ? 'text-rose-500' : 'text-zinc-500'
          }`}
        >
          <Play className="h-4 w-4" />
          <span>Listen Now</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('library')}
          className={`flex flex-col items-center gap-0.5 ${
            tab === 'library' ? 'text-rose-500' : 'text-zinc-500'
          }`}
        >
          <ListMusic className="h-4 w-4" />
          <span>Library</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('search')}
          className={`flex flex-col items-center gap-0.5 ${
            tab === 'search' ? 'text-rose-500' : 'text-zinc-500'
          }`}
        >
          <Search className="h-4 w-4" />
          <span>Search</span>
        </button>
      </div>

      {/* Fullscreen Now Playing Sheet */}
      {playerExpanded && (
        <div
          className="absolute inset-0 z-30 flex flex-col justify-between px-6 pt-[92px] pb-8 text-white"
          style={{
            background: `linear-gradient(180deg, ${currentTrack.coverGradient[0]} 0%, #111115 65%, #09090b 100%)`,
          }}
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPlayerExpanded(false)}
              aria-label="Collapse player"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
            <span className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">
              {currentTrack.album}
            </span>
            <button
              type="button"
              onClick={() => toggleFavorite(currentTrack.id)}
              aria-label="Favorite current track"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"
            >
              <Heart
                className={`h-4 w-4 ${
                  favorites[currentTrack.id] ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
            </button>
          </div>

          <div
            className="mx-auto my-4 flex aspect-square w-full max-w-[235px] items-center justify-center rounded-[26px] shadow-2xl"
            style={{
              background: `linear-gradient(145deg, ${currentTrack.coverGradient[0]}, ${currentTrack.coverGradient[1]}, ${currentTrack.coverGradient[2]})`,
            }}
          >
            <Music2 className="h-20 w-20 text-white/85 drop-shadow" />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-[20px] font-bold">
                  {currentTrack.title}
                </h2>
                <p className="truncate text-[14px] text-white/75">
                  {currentTrack.artist}
                </p>
              </div>
            </div>

            {/* Scrubber */}
            <div className="mt-4">
              <input
                type="range"
                min={0}
                max={currentTrack.durationSec}
                value={elapsedSec}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setElapsedSec(val);
                  if (audioElRef.current) {
                    audioElRef.current.currentTime = val;
                  }
                }}
                className="h-1.5 w-full cursor-pointer accent-white"
              />
              <div className="mt-1 flex justify-between text-[11px] text-white/60 tabular-nums">
                <span>{formatDuration(elapsedSec)}</span>
                <span>
                  -{formatDuration(currentTrack.durationSec - elapsedSec)}
                </span>
              </div>
              <div className="mt-1 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-white/40"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Transport Controls */}
            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShuffleOn((s) => !s)}
                aria-label="Shuffle"
                className={shuffleOn ? 'text-rose-400' : 'text-white/60'}
              >
                <Shuffle className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={playPrevTrack}
                aria-label="Previous track"
                className="p-2"
              >
                <SkipBack className="h-7 w-7 fill-white" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-black shadow-lg active:scale-95"
              >
                {isPlaying ? (
                  <Pause className="h-7 w-7 fill-black" />
                ) : (
                  <Play className="ml-1 h-7 w-7 fill-black" />
                )}
              </button>
              <button
                type="button"
                onClick={() => playNextTrack(true)}
                aria-label="Next track"
                className="p-2"
              >
                <SkipForward className="h-7 w-7 fill-white" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setRepeatMode((m) =>
                    m === 'all' ? 'one' : m === 'one' ? 'off' : 'all'
                  )
                }
                aria-label="Repeat mode"
                className={`relative ${
                  repeatMode === 'off' ? 'text-white/60' : 'text-rose-400'
                }`}
              >
                <Repeat className="h-4 w-4" />
                {repeatMode === 'one' && (
                  <span className="absolute -top-1 -right-1.5 text-[8px] font-bold">
                    1
                  </span>
                )}
              </button>
            </div>

            {/* Volume */}
            <div className="mt-5 flex items-center gap-2.5 text-white/60">
              <Volume2 className="h-4 w-4 shrink-0" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={soundMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="h-1 flex-1 cursor-pointer accent-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
