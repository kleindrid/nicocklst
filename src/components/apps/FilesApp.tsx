import React, { useMemo, useState } from 'react';
import { FileText, FolderClosed, Search, X } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/assets';

export interface StoredFileItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'documents' | 'downloads';
  date: string;
}

export interface FilesAppProps {
  files?: StoredFileItem[];
}

type FilesCategoryFilter = 'all' | 'documents' | 'downloads';

export const FilesApp: React.FC<FilesAppProps> = ({ files = [] }) => {
  const [categoryFilter, setCategoryFilter] = useState<FilesCategoryFilter>('all');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredFiles = useMemo(() => {
    return files.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!normalizedQuery) return true;
      return `${item.title} ${item.subtitle}`.toLowerCase().includes(normalizedQuery);
    });
  }, [files, categoryFilter, normalizedQuery]);

  return (
    <div className="flex h-full flex-col bg-[#0c1017] pt-[90px] pb-6 text-white select-none">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#111722] px-4 pt-2 pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 p-1.5">
              <img
                src={resolveAssetUrl('/assets/media/pasta_41688744.png')}
                alt="Files"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-white">
                Files
              </h1>
              <p className="text-[11px] text-zinc-400">
                On My iPhone · Documents &amp; Downloads
              </p>
            </div>
          </div>
          <span className="rounded-lg border border-white/10 bg-white/[0.05] px-2 py-1 text-[11px] font-semibold text-zinc-300 tabular-nums">
            {files.length} {files.length === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {/* Search */}
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-[#0b0f16] px-3 py-2">
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files or folders..."
            className="w-full bg-transparent text-[12.5px] text-white outline-none placeholder:text-zinc-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="mt-2.5 flex items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Files' },
              { id: 'documents', label: 'Documents' },
              { id: 'downloads', label: 'Downloads' },
            ] as { id: FilesCategoryFilter; label: string }[]
          ).map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                  active
                    ? 'border border-amber-400/35 bg-amber-400/20 text-amber-200'
                    : 'border border-transparent bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* File Browser Content */}
      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <div>
          <p className="mb-2 px-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            Locations
          </p>
          <div className="flex w-full items-center gap-3.5 rounded-2xl border border-white/10 bg-[#141925] p-3.5 text-left">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
              <FolderClosed className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-bold text-white">
                On My iPhone
              </p>
              <p className="mt-0.5 truncate text-[11.5px] text-zinc-400">
                Local device storage
              </p>
            </div>
          </div>
        </div>

        <div>
          <p className="mb-2 px-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            Recent Files
          </p>

          {filteredFiles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/12 bg-[#121722]/70 px-5 py-8 text-center">
              <FileText className="mx-auto h-7 w-7 text-zinc-500" />
              <p className="mt-2.5 text-[13.5px] font-semibold text-zinc-200">
                {normalizedQuery ? 'No matching files found' : 'No files yet'}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-400">
                {normalizedQuery
                  ? 'Try another file name or keyword.'
                  : 'Files saved or downloaded to this device will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredFiles.map((item) => (
                <div
                  key={item.id}
                  className="flex w-full items-center gap-3.5 rounded-2xl border border-white/12 bg-[#151b27] p-3.5 text-left"
                >
                  <div className="flex h-12 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-sky-500/20 font-bold text-sky-300">
                    <FileText className="h-5 w-5" />
                    <span className="mt-0.5 text-[9px] tracking-wider uppercase">
                      FILE
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-bold text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-zinc-400">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
