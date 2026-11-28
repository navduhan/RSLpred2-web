'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bookmark,
  Check,
  Copy,
  Download,
  Files,
  FlaskConical,
  Loader2,
} from 'lucide-react';
import { withBasePath } from '@/lib/base-path';
import { buildJobBookmark, expiresAt, readJobBookmark, type JobBookmark } from '@/lib/job-bookmark';

type ResultValue = string | number | boolean | null;
type ResultRow = Record<string, ResultValue>;
type StoredResults = {
  jobId?: string;
  status?: 'queued' | 'running' | 'completed' | 'failed';
  level?: string;
  model?: string;
  message?: string;
  error?: string;
  createdAt?: string;
  updatedAt?: string;
  results?: Record<string, ResultRow[]>;
};

async function fetchJob(job: JobBookmark) {
  const response = await fetch(
    withBasePath(`/api/predict?jobId=${encodeURIComponent(job.jobId)}`),
    { cache: 'no-store', headers: { 'X-RSLpred2-Job-Token': job.jobToken } },
  );
  const raw = await response.text();
  let result: StoredResults;
  try {
    result = JSON.parse(raw) as StoredResults;
  } catch {
    throw new Error(`The prediction service returned ${response.status} ${response.statusText}.`);
  }
  if (!response.ok) throw new Error(result.error || 'This saved result could not be found.');
  return result;
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

const levelMeta = (fileName: string) => {
  if (fileName.includes('single_vs_dual')) {
    return { level: 'Level I', title: 'Single vs. Dual Localization', note: 'Primary routing' };
  }
  if (fileName.includes('single_class')) {
    return { level: 'Level II', title: 'Single-Organelle Classification', note: '10 rice classes' };
  }
  if (fileName.includes('dual_class')) {
    return { level: 'Level III', title: 'Dual-Localization Pairs', note: '6 organelle pairs' };
  }
  if (fileName.includes('membrane')) {
    return { level: 'Level IV', title: 'Membrane Pass Topology', note: 'Single- or multi-pass' };
  }
  return { level: 'Output', title: fileName, note: 'Prediction table' };
};

const levelRank = (fileName: string) => {
  if (fileName.includes('single_vs_dual')) return 1;
  if (fileName.includes('single_class')) return 2;
  if (fileName.includes('dual_class')) return 3;
  if (fileName.includes('membrane')) return 4;
  return 99;
};

const sortByLevel = (files: string[]) => [...files].sort((a, b) => levelRank(a) - levelRank(b));

const rowsToTsv = (rows: ResultRow[]) => {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  return [
    headers.join('\t'),
    ...rows.map((row) => headers.map((header) => String(row[header] ?? '')).join('\t')),
  ].join('\n');
};

const saveTextFile = (content: string, fileName: string) => {
  const blob = new Blob([content], { type: 'text/tab-separated-values;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
};

export default function ResultsPage() {
  const [data, setData] = useState<StoredResults | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activeLevel, setActiveLevel] = useState('');
  const [loadMessage, setLoadMessage] = useState('Retrieving saved rice localization report…');
  const [loadError, setLoadError] = useState('');
  const [bookmark, setBookmark] = useState<JobBookmark | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const savedJob = readJobBookmark();
      if (!savedJob) {
        const saved = localStorage.getItem('rslpred2_last_results');
        if (saved) {
          try {
            const parsed = JSON.parse(saved) as StoredResults;
            setData(parsed);
            setActiveLevel(sortByLevel(Object.keys(parsed.results || {}))[0] || '');
          } catch (error: unknown) {
            console.error('Unable to read stored RSLpred2 results.', error);
          }
        }
        setLoaded(true);
        return;
      }
      setBookmark(savedJob);
      void (async () => {
        try {
          let result = await fetchJob(savedJob);
          while (!cancelled && (result.status === 'queued' || result.status === 'running')) {
            setLoadMessage(result.message || 'Prediction job is currently running…');
            await wait(3000);
            result = await fetchJob(savedJob);
          }
          if (cancelled) return;
          if (result.status === 'failed') throw new Error(result.error || 'Prediction failed.');
          localStorage.setItem('rslpred2_last_results', JSON.stringify(result));
          setData(result);
          setActiveLevel(sortByLevel(Object.keys(result.results || {}))[0] || '');
        } catch (error: unknown) {
          if (!cancelled) {
            setLoadError(
              error instanceof Error ? error.message : 'Unable to open the saved result.',
            );
          }
        } finally {
          if (!cancelled) setLoaded(true);
        }
      })();
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const resultFiles = useMemo(() => sortByLevel(Object.keys(data?.results || {})), [data]);
  const activeRows = data?.results?.[activeLevel] || [];
  const totalRows = useMemo(
    () => Math.max(0, ...resultFiles.map((file) => data?.results?.[file]?.length || 0)),
    [data, resultFiles],
  );
  const resultBookmarkUrl = bookmark ? buildJobBookmark(bookmark) : '';
  const expiryDate = data?.updatedAt ? expiresAt(data.updatedAt) : null;

  const downloadActive = () => {
    if (activeRows.length) {
      saveTextFile(rowsToTsv(activeRows), activeLevel || 'RSLpred2_results.tsv');
    }
  };

  const downloadAll = () => {
    const content = resultFiles
      .map(
        (file) =>
          `# ${levelMeta(file).level}: ${levelMeta(file).title}\n${rowsToTsv(
            data?.results?.[file] || [],
          )}`,
      )
      .join('\n\n');
    if (content) saveTextFile(content, 'RSLpred2_all_levels.tsv');
  };

  if (!loaded) {
    return (
      <div className="mx-auto max-w-3xl py-16" aria-live="polite">
        <div className="space-y-3 border-t-2 border-[var(--accent)] pt-8">
          <div className="flex items-center gap-2.5 text-base font-bold text-[var(--accent)]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Loading rice localization report</span>
          </div>
          <p className="text-[15px] text-[var(--ink-secondary)]">{loadMessage}</p>
        </div>
      </div>
    );
  }

  if (!data || resultFiles.length === 0) {
    return (
      <div className="mx-auto max-w-3xl py-12">
        <section className="space-y-4 border-t-2 border-[var(--ink)] pt-8">
          <p className="sci-kicker">Results Workspace</p>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">
            No active rice localization report loaded
          </h1>
          <p className="text-base leading-7 text-[var(--ink)]">
            {loadError ||
              'Submit Oryza sativa protein sequences on the Predict page, or open a saved private bookmark URL (#job=...&token=...). Completed analyses remain accessible for 30 days.'}
          </p>
          <div className="pt-2">
            <Link href="/prediction" className="btn-primary">
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              <span>Open Prediction Workspace</span>
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const activeMeta = levelMeta(activeLevel);

  return (
    <div className="space-y-8 pb-12">
      {/* Compact Report Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--line-strong)] pb-5 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-[1.65rem]">
            RSLpred-2.0 Localization Report
          </h1>
          <p className="mt-1 text-[15px] text-[var(--ink-secondary)]">
            <em>Oryza sativa</em> classification scores &amp; tab-delimited exports
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/prediction" className="btn-outline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>New Prediction</span>
          </Link>
          <button type="button" onClick={downloadAll} className="btn-primary">
            <Files className="h-4 w-4" aria-hidden="true" />
            <span>Download All Levels (.tsv)</span>
          </button>
        </div>
      </header>

      {/* Architectural Summary Ledger */}
      <dl className="grid grid-cols-2 gap-6 border-b border-[var(--line-strong)] pb-6 sm:grid-cols-4">
        <div className="border-l-2 border-[var(--accent)] pl-3.5">
          <dt className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
            Query Proteins
          </dt>
          <dd className="mt-1 text-2xl font-bold text-[var(--ink)]">{totalRows}</dd>
        </div>
        <div className="border-l-2 border-[var(--cobalt)] pl-3.5">
          <dt className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
            Completed Tiers
          </dt>
          <dd className="mt-1 text-2xl font-bold text-[var(--accent)]">{resultFiles.length}</dd>
        </div>
        <div className="border-l-2 border-[var(--accent)] pl-3.5">
          <dt className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
            Model Strategy
          </dt>
          <dd className="mt-1 text-base font-bold uppercase text-[var(--cobalt)]">
            {data.model || 'Fast'}
          </dd>
        </div>
        <div className="min-w-0 border-l-2 border-[var(--cobalt)] pl-3.5">
          <dt className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
            Job ID &amp; Expiry
          </dt>
          <dd className="mt-1 truncate font-mono text-sm font-bold text-[var(--ink)]" title={data.jobId}>
            {data.jobId || 'Local Browser Session'}
          </dd>
          {expiryDate && (
            <dd className="mt-0.5 text-xs font-medium text-[var(--ink-secondary)]">
              Valid until {expiryDate.toLocaleDateString()}
            </dd>
          )}
        </div>
      </dl>

      {/* Private Bookmark Strip */}
      {bookmark && (
        <section
          aria-label="Private results bookmark"
          className="flex flex-col gap-3 rounded-xl border border-[var(--line-strong)] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
              <Bookmark className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Private 30-day results link</span>
            </div>
            <p className="truncate font-mono text-xs text-[var(--ink-secondary)]" title={resultBookmarkUrl}>
              {resultBookmarkUrl}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              void navigator.clipboard.writeText(resultBookmarkUrl).then(() => {
                setLinkCopied(true);
                window.setTimeout(() => setLinkCopied(false), 1800);
              })
            }
            className="btn-outline shrink-0 py-2 px-4 text-sm"
          >
            {linkCopied ? (
              <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{linkCopied ? 'Copied Link' : 'Copy Private URL'}</span>
          </button>
        </section>
      )}

      {/* Tier Tabs + Output Table */}
      <section className="space-y-4" aria-labelledby="rsl-active-tier-heading">
        <div
          className="flex flex-wrap gap-2 border-b border-[var(--line-strong)] pb-2"
          role="tablist"
          aria-label="Prediction output tiers"
        >
          {resultFiles.map((fileName) => {
            const meta = levelMeta(fileName);
            const isActive = activeLevel === fileName;
            const count = data?.results?.[fileName]?.length || 0;
            return (
              <button
                key={fileName}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveLevel(fileName)}
                className={`rounded-lg border px-4 py-3 text-left transition ${
                  isActive
                    ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--line-strong)] bg-white text-[var(--ink)] hover:border-[var(--accent)]'
                }`}
              >
                <span className="block font-mono text-xs font-bold uppercase tracking-wider">
                  {meta.level} · {count} row{count === 1 ? '' : 's'}
                </span>
                <span className="mt-0.5 block text-sm font-bold text-[var(--ink)]">
                  {meta.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 id="rsl-active-tier-heading" className="text-xl font-bold text-[var(--ink)]">
              {activeMeta.level}: {activeMeta.title}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              {activeRows.length} protein record{activeRows.length === 1 ? '' : 's'} in this tier ·{' '}
              {activeMeta.note}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] sm:inline-flex">
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              <span>Scroll horizontally for all score columns</span>
            </span>
            <button
              type="button"
              onClick={downloadActive}
              disabled={!activeRows.length}
              className="btn-outline py-2 px-4 text-sm"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download {activeMeta.level} (.tsv)</span>
            </button>
          </div>
        </div>

        <div className="sci-table-wrap results-table-scroll overflow-x-auto" tabIndex={0}>
          <table className="sci-table min-w-[680px]">
            <thead>
              <tr>
                {activeRows.length > 0 &&
                  Object.keys(activeRows[0]).map((header) => (
                    <th key={header} className="whitespace-nowrap">
                      {header}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody className="font-mono text-sm">
              {activeRows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {Object.entries(row).map(([key, value]) => (
                    <td key={key} className="whitespace-nowrap">
                      {key.toLowerCase().includes('prediction') ? (
                        <span className="rounded-md border border-[#b8d8bf] bg-[var(--accent-soft)] px-2.5 py-1 font-sans text-sm font-bold text-[var(--accent)]">
                          {String(value ?? '')}
                        </span>
                      ) : (
                        <span>{String(value ?? '')}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              {!activeRows.length && (
                <tr>
                  <td colSpan={8} className="py-10 text-center font-sans text-base text-[var(--ink-secondary)]">
                    No records were routed to this localization tier for the submitted sequence set.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
