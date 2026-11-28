'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Bookmark,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Database,
  ExternalLink,
  FileUp,
  FlaskConical,
  HelpCircle,
  Loader2,
  Play,
  RotateCcw,
  Upload,
} from 'lucide-react';
import TurnstileWidget from '@/components/TurnstileWidget';
import { withBasePath } from '@/lib/base-path';
import { buildJobBookmark } from '@/lib/job-bookmark';

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';

const DEMO_ACCESSIONS = 'Q01883\nP0C510\nP0C432';

const DEMO_FASTA = `>sp|Q01883|RAG1_ORYSJ Seed allergenic protein RAG1 OS=Oryza sativa subsp. japonica OX=39947 GN=RAG1 PE=1 SV=2
MASNKVVFSVLLLVVLSVLAAAMATMADHHQVYSPGEQCRPGISYPTYSLPQCRTLVRRQ
CVGRGAASAADEQVWQDCCRQLAAVDDGWCRCGALDHMLSGIYRELGATEAGHPMAEVFP
GCRRGDLERAAASLPAFCNVDIPNGPGGVCYWLGYPRTPRTGH
>sp|P0C510|RBL_ORYSA Ribulose bisphosphate carboxylase large chain OS=Oryza sativa OX=4530 GN=rbcL PE=1 SV=1
MSPQTETKASVGFKAGVKDYKLTYYTPEYETKDTDILAAFRVTPQPGVPPEEAGAAVAAE
SSTGTWTTVWTDGLTSLDRYKGRCYHIEPVVGEDNQYIAYVAYPLDLFEEGSVTNMFTSI
VGNVFGFKALRALRLEDLRIPPTYSKTFQGPPHGIQVERDKLNKYGRPLLGCTIKPKLGL
SAKNYGRACYECLRGGLDFTKDDENVNSQPFMRWRDRFVFCAEAIYKSQAETGEIKGHYL
NATAGTCEEMIKRAVFARELGVPIVMHDYLTGGFTANTSLAHYCRDNGLLLHIHRAMHAV
IDRQKNHGMHFRVLAKALRMSGGDHIHAGTVVGKLEGEREMTLGFVDLLRDDFIEKDRAR
GIFFTQDWVSMPGVIPVASGGIHVWHMPALTEIFGDDSVLQFGGGTLGHPWGNAPGAAAN
RVALEACVQARNEGRDLAREGNEIIRSACKWSPELAAACEIWKAIKFEFEPVDKLDS
>sp|P0C432|PSBA_ORYSA Photosystem II protein D1 OS=Oryza sativa OX=4530 GN=psbA PE=3 SV=1
MTAILERRESTSLWGRFCNWITSTENRLYIGWFGVLMIPTLLTATSVFIIAFIAAPPVDI
DGIREPVSGSLLYGNNIISGAIIPTSAAIGLHFYPIWEAASVDEWLYNGGPYELIVLHFL
LGVACYMGREWELSFRLGMRPWIAVAYSAPVAAATAVFLIYPIGQGSFSDGMPLGISGTF
NFMIVFQAEHNILMHPFHMLGVAGVFGGSLFSAMHGSLVTSSLIRETTENESANEGYRFG
QEEETYNIVAAHGYFGRLIFQYASFNNSRSLHFFLAAWPVVGIWFTALGISTMAFNLNGF
NFNQSVVDSQGRVINTWADIINRANLGMEVMHERNAHNFPLDLAALEVPSLNG`;

type PredictionLevel = 'level1' | 'level2' | 'level3' | 'level4';

const LEVEL_OPTIONS: {
  value: PredictionLevel;
  title: string;
  scopeBadge: string;
  description: string;
}[] = [
  {
    value: 'level1',
    title: 'Level I only · Single vs. Dual Routing',
    scopeBadge: 'Tier I',
    description: 'Classifies query rice sequences into single or dual organelle localization.',
  },
  {
    value: 'level2',
    title: 'Up through Level II · 10 Single Rice Compartments',
    scopeBadge: 'Tiers I–II',
    description:
      'Assigns single-localized proteins across Plastid, Mitochondria, Cytoplasm, ER, Golgi, Membrane, Peroxisome, Vacuole, Secreted, and Cell Wall.',
  },
  {
    value: 'level3',
    title: 'Up through Level III · 6 Dual-Localization Pairs',
    scopeBadge: 'Tiers I–III',
    description:
      'Adds dual-compartment resolution across Plastid & Mitochondria, Nucleus & Cytoplasm, Cytoplasm & Membrane, ER & Membrane, Golgi & Membrane, and Membrane & Mitochondria.',
  },
  {
    value: 'level4',
    title: 'Complete Hierarchy (Levels I–IV) · Membrane Topology',
    scopeBadge: 'Tiers I–IV',
    description:
      'Executes all four tiers including Single-Pass vs. Multi-Pass transmembrane classification.',
  },
];

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'An unexpected error occurred.';

type PredictionJobResponse = {
  jobId: string;
  jobToken?: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  message?: string;
  error?: string;
  results?: Record<string, Record<string, string | number>[]>;
  [key: string]: unknown;
};

async function readPredictionResponse(response: Response) {
  const raw = await response.text();
  try {
    return JSON.parse(raw) as PredictionJobResponse;
  } catch {
    const status = `${response.status} ${response.statusText}`.trim();
    throw new Error(
      `The prediction service returned an unexpected response (${status}). Please contact the server administrator.`,
    );
  }
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

async function pollPredictionJob(
  jobId: string,
  jobToken: string,
  onUpdate: (message: string) => void,
  isCancelled: () => boolean,
) {
  while (!isCancelled()) {
    const response = await fetch(withBasePath(`/api/predict?jobId=${encodeURIComponent(jobId)}`), {
      cache: 'no-store',
      headers: { 'X-RSLpred2-Job-Token': jobToken },
    });
    const job = await readPredictionResponse(response);
    if (!response.ok) throw new Error(job.error || 'Unable to read prediction status.');
    onUpdate(job.message || `Job status: ${job.status}`);
    if (job.status === 'completed' || job.status === 'failed') return job;
    await wait(3000);
  }
  return null;
}

function attachLightDismissFallback(dialog: HTMLDialogElement | null) {
  if (!dialog || typeof HTMLDialogElement === 'undefined') return () => {};
  if ('closedBy' in HTMLDialogElement.prototype) return () => {};

  const handleClick = (event: MouseEvent) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const isInside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!isInside) dialog.close();
  };

  dialog.addEventListener('click', handleClick);
  return () => dialog.removeEventListener('click', handleClick);
}

export default function PredictionPage() {
  const [inputMode, setInputMode] = useState<'paste' | 'upload' | 'accession'>('paste');
  const [accType, setAccType] = useState<'ncbi' | 'uniprot'>('uniprot');
  const [accession, setAccession] = useState('');
  const [textareaSeq, setTextareaSeq] = useState('');
  const [fileName, setFileName] = useState('');

  const [predictionLevel, setPredictionLevel] = useState<PredictionLevel>('level4');
  const [predMethod, setPredMethod] = useState<'fast' | 'sensitive'>('fast');

  const [errorText, setErrorText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [jobStatusText, setJobStatusText] = useState('Submitting the job…');
  const [fetchingAcc, setFetchingAcc] = useState(false);
  const [turnstileRequired, setTurnstileRequired] = useState(Boolean(TURNSTILE_SITE_KEY));
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [jobReceipt, setJobReceipt] = useState<{ jobId: string; url: string } | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const levelDialogRef = useRef<HTMLDialogElement>(null);
  const strategyDialogRef = useRef<HTMLDialogElement>(null);
  const errorAlertRef = useRef<HTMLDivElement>(null);

  const sequenceCount = (textareaSeq.match(/^>/gm) || []).length;

  useEffect(() => {
    const cleanLevel = attachLightDismissFallback(levelDialogRef.current);
    const cleanStrategy = attachLightDismissFallback(strategyDialogRef.current);
    return () => {
      cleanLevel();
      cleanStrategy();
    };
  }, []);

  useEffect(() => {
    const storedJob = localStorage.getItem('rslpred2_active_job');
    if (!storedJob) return;
    let activeJob: { jobId: string; jobToken: string };
    try {
      activeJob = JSON.parse(storedJob) as { jobId: string; jobToken: string };
      if (!activeJob.jobId || !activeJob.jobToken || activeJob.jobId.includes('-')) {
        throw new Error('Invalid stored job.');
      }
    } catch {
      localStorage.removeItem('rslpred2_active_job');
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setSubmitting(true);
      setJobStatusText('Resuming job monitoring…');
      const bookmarkUrl = buildJobBookmark(activeJob);
      setJobReceipt({ jobId: activeJob.jobId, url: bookmarkUrl });
      void pollPredictionJob(activeJob.jobId, activeJob.jobToken, setJobStatusText, () => cancelled)
        .then((job) => {
          if (!job || cancelled) return;
          localStorage.removeItem('rslpred2_active_job');
          if (job.status === 'failed') throw new Error(job.error || 'Prediction failed.');
          localStorage.setItem('rslpred2_last_results', JSON.stringify(job));
          window.location.assign(bookmarkUrl);
        })
        .catch((error: unknown) => {
          if (!cancelled) {
            setSubmitting(false);
            setErrorText(getErrorMessage(error));
          }
        });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const reportError = (msg: string) => {
    setErrorText(msg);
    requestAnimationFrame(() => {
      errorAlertRef.current?.focus();
    });
  };

  const fetchAccessionsData = async (accString: string, db: 'ncbi' | 'uniprot') => {
    setFetchingAcc(true);
    setErrorText('');
    try {
      const res = await fetch(withBasePath('/api/accession'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessions: accString, db }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch accession sequences');
      }
      setTextareaSeq(data.fasta);
    } catch (err: unknown) {
      reportError(getErrorMessage(err));
    } finally {
      setFetchingAcc(false);
    }
  };

  const handleFetchAccessions = async () => {
    if (!accession.trim()) {
      reportError('Please enter one or more NCBI or UniProt accession IDs.');
      return;
    }
    await fetchAccessionsData(accession, accType);
  };

  const loadDemoFasta = () => {
    setInputMode('paste');
    setTextareaSeq(DEMO_FASTA);
    setAccession('');
    setFileName('');
    setErrorText('');
  };

  const loadDemoAccession = () => {
    setInputMode('accession');
    setAccType('uniprot');
    setAccession(DEMO_ACCESSIONS);
    setTextareaSeq('');
    setFileName('');
    setErrorText('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setErrorText('');
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = (event.target?.result as string) || '';
      const trimmed = text.trim();
      if (trimmed.startsWith('>')) {
        setTextareaSeq(trimmed);
      } else {
        const cleanedAccessions = trimmed
          .split(/[\r\n,;\s]+/)
          .map((item) => item.trim())
          .filter((item) => item.length > 0)
          .join(', ');
        setAccession(cleanedAccessions);
        if (cleanedAccessions) {
          await fetchAccessionsData(cleanedAccessions, accType);
        }
      }
    };
    reader.readAsText(file);
  };

  const handleRunPrediction = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    let seqToRun = textareaSeq;

    if (!seqToRun.trim() && accession.trim()) {
      setFetchingAcc(true);
      try {
        const res = await fetch(withBasePath('/api/accession'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accessions: accession, db: accType }),
        });
        const data = await res.json();
        if (res.ok && data.fasta) {
          seqToRun = data.fasta;
          setTextareaSeq(data.fasta);
        } else {
          throw new Error(data.error || 'Could not fetch accession sequence');
        }
      } catch (err: unknown) {
        setFetchingAcc(false);
        reportError(getErrorMessage(err));
        return;
      }
      setFetchingAcc(false);
    }

    if (!seqToRun.trim() || !seqToRun.includes('>')) {
      reportError(
        'Please paste valid protein FASTA sequence(s) starting with ">" or provide valid NCBI/UniProt accession IDs.',
      );
      return;
    }
    if (turnstileRequired && !turnstileToken) {
      reportError('Please complete the verification check before submitting.');
      return;
    }

    setSubmitting(true);
    setJobStatusText('Submitting job to the prediction service…');

    try {
      const res = await fetch(withBasePath('/api/predict'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sequence: seqToRun,
          level: predictionLevel,
          model: predMethod,
          turnstileToken,
        }),
      });

      const data = await readPredictionResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Job submission failed');
      }
      if (!data.jobToken) throw new Error('The server did not return a private job token.');
      const activeJob = { jobId: data.jobId, jobToken: data.jobToken };
      const bookmarkUrl = buildJobBookmark(activeJob);
      localStorage.setItem('rslpred2_active_job', JSON.stringify(activeJob));
      setJobReceipt({ jobId: data.jobId, url: bookmarkUrl });
      setJobStatusText(data.message || 'Job accepted. Queued for execution…');
      const completedJob = await pollPredictionJob(
        data.jobId,
        data.jobToken,
        setJobStatusText,
        () => false,
      );
      if (!completedJob) return;
      localStorage.removeItem('rslpred2_active_job');
      if (completedJob.status === 'failed') {
        throw new Error(completedJob.error || 'Prediction failed.');
      }
      localStorage.setItem('rslpred2_last_results', JSON.stringify(completedJob));
      window.location.assign(bookmarkUrl);
    } catch (err: unknown) {
      setSubmitting(false);
      setTurnstileToken('');
      setTurnstileResetKey((value) => value + 1);
      reportError(getErrorMessage(err));
    }
  };

  const handleReset = () => {
    setInputMode('paste');
    setAccession('');
    setTextareaSeq('');
    setFileName('');
    setPredictionLevel('level4');
    setPredMethod('fast');
    setErrorText('');
    setTurnstileToken('');
    setJobReceipt(null);
    setLinkCopied(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 pb-12">
      {/* Compact Workbench Title Row */}
      <header className="flex flex-col justify-between gap-3 border-b border-[var(--line-strong)] pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-[1.65rem]">
            Sequence Prediction Workspace
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            <em>Oryza sativa</em> subcellular localization · Up to 10,000 protein FASTA records ·
            30-day private results retention
          </p>
        </div>
        <Link href="/help" className="text-sm font-semibold text-[var(--cobalt)] hover:underline">
          Input rules &amp; quotas →
        </Link>
      </header>

      <form
        onSubmit={handleRunPrediction}
        aria-label="RSLpred-2.0 prediction configuration"
        noValidate
        className="space-y-12"
      >
        {/* Step 01: Rice Sequence Input */}
        <section aria-labelledby="step1-heading" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-strong)] pb-3.5">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-base font-bold text-[var(--accent)]">01</span>
              <h2 id="step1-heading" className="text-xl font-bold text-[var(--ink)]">
                Rice protein sequence input
              </h2>
            </div>

            {/* Prominent Sample Sequence Loader Toolbar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button type="button" onClick={loadDemoFasta} className="btn-sample">
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                <span>Load Rice Example FASTA (3 Proteins)</span>
              </button>
              <button
                type="button"
                onClick={loadDemoAccession}
                className="btn-outline py-2 px-3.5 text-sm"
              >
                <Database className="h-4 w-4" aria-hidden="true" />
                <span>Sample Rice UniProt IDs</span>
              </button>
            </div>
          </div>

          {/* Unmistakable 3-Option Interactive Input Source Selector */}
          <div className="space-y-2.5">
            <span
              id="rsl-input-mode-label"
              className="block text-base font-bold text-[var(--ink)]"
            >
              Choose sequence input method (select one):
            </span>
            <div
              className="grid grid-cols-1 gap-3.5 sm:grid-cols-3"
              role="tablist"
              aria-labelledby="rsl-input-mode-label"
            >
              {[
                {
                  id: 'paste' as const,
                  label: 'Paste FASTA',
                  hint: 'FASTA sequences',
                  icon: ClipboardPaste,
                },
                {
                  id: 'upload' as const,
                  label: 'Upload File',
                  hint: '.fasta, .fa, .txt',
                  icon: FileUp,
                },
                {
                  id: 'accession' as const,
                  label: 'Accession IDs',
                  hint: 'UniProt or NCBI IDs',
                  icon: Database,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const selected = inputMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setInputMode(tab.id);
                      setErrorText('');
                    }}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition ${
                      selected
                        ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] shadow-[0_2px_8px_rgba(37,92,52,0.10)]'
                        : 'border-[var(--line-strong)] bg-white hover:border-[var(--accent)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)]'
                          : 'border-[#5a705e] bg-white'
                      }`}
                    >
                      {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 whitespace-nowrap text-base font-bold text-[var(--ink)]">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            selected ? 'text-[var(--accent)]' : 'text-[var(--ink-secondary)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{tab.label}</span>
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-[var(--ink-secondary)]">
                        {tab.hint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {inputMode === 'paste' && (
            <div className="space-y-2.5 pt-1" role="tabpanel">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="rsl-fasta" className="text-base font-bold text-[var(--ink)]">
                  Protein sequences in FASTA format
                </label>
                <div className="flex items-center gap-4 text-sm">
                  {sequenceCount > 0 && (
                    <span className="font-mono font-semibold text-[var(--cobalt)]">
                      {sequenceCount} sequence{sequenceCount === 1 ? '' : 's'} ready
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={loadDemoFasta}
                    className="font-bold text-[var(--accent)] hover:underline"
                  >
                    Load sample (RAG1, RBL, PSBA)
                  </button>
                  {textareaSeq && (
                    <button
                      type="button"
                      onClick={() => setTextareaSeq('')}
                      className="font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <p id="rsl-fasta-hint" className="text-sm text-[var(--muted)]">
                Each protein must begin with a <code>&gt;</code> header line followed by single-letter
                amino-acid residues. Nucleotide sequences are not accepted.
              </p>
              <textarea
                id="rsl-fasta"
                name="sequence"
                rows={11}
                value={textareaSeq}
                onChange={(e) => {
                  setTextareaSeq(e.target.value);
                  if (errorText) setErrorText('');
                }}
                aria-describedby="rsl-fasta-hint"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                placeholder={'>sp|Q01883|RAG1_ORYSJ\nMASNKVVFSVLLLVVLSVLAAAMATMADHHQVYSPGEQCR...'}
                className="sci-input w-full resize-y font-mono text-sm leading-6"
              />
            </div>
          )}

          {inputMode === 'upload' && (
            <div className="space-y-3 pt-1" role="tabpanel">
              <div>
                <label htmlFor="rsl-file" className="block text-base font-bold text-[var(--ink)]">
                  Upload FASTA or accession list file
                </label>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Supported formats: <code>.fasta</code>, <code>.fa</code>, <code>.txt</code>,{' '}
                  <code>.csv</code>, and <code>.tsv</code>.
                </p>
              </div>
              <label
                htmlFor="rsl-file"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--line-strong)] bg-white px-6 py-11 text-center transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
              >
                <input
                  id="rsl-file"
                  name="sequenceFile"
                  type="file"
                  accept=".fasta,.fa,.txt,.csv,.tsv"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
                <Upload className="h-7 w-7 text-[var(--accent)]" aria-hidden="true" />
                <span className="mt-3 text-base font-bold text-[var(--ink)]">
                  {fileName ? `Selected: ${fileName}` : 'Choose a FASTA or accession file'}
                </span>
                <span className="mt-1 text-sm text-[var(--muted)]">
                  Click to select from disk (max 1 MB)
                </span>
              </label>
            </div>
          )}

          {inputMode === 'accession' && (
            <div className="space-y-4 pt-1" role="tabpanel">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--line-strong)] bg-white px-4 py-3">
                <fieldset className="flex flex-wrap items-center gap-5">
                  <legend className="sr-only">Source protein database</legend>
                  <span className="text-sm font-bold text-[var(--ink-secondary)]">
                    Source Database:
                  </span>
                  {(['uniprot', 'ncbi'] as const).map((db) => (
                    <label
                      key={db}
                      className="inline-flex cursor-pointer items-center gap-2 text-[15px] font-bold text-[var(--ink)]"
                    >
                      <input
                        type="radio"
                        name="accDatabase"
                        value={db}
                        checked={accType === db}
                        onChange={() => setAccType(db)}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>{db === 'uniprot' ? 'UniProtKB' : 'NCBI Protein'}</span>
                    </label>
                  ))}
                </fieldset>

                <button
                  type="button"
                  onClick={loadDemoAccession}
                  className="text-sm font-bold text-[var(--accent)] hover:underline"
                >
                  Load 3 Rice UniProt IDs (Q01883, P0C510, P0C432)
                </button>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rsl-accessions" className="block text-base font-bold text-[var(--ink)]">
                  Accession identifiers (up to 50)
                </label>
                <p id="rsl-acc-hint" className="text-sm text-[var(--muted)]">
                  Separate multiple IDs with newlines, commas, or spaces. Sequences are fetched
                  automatically when submitting, or preview them below.
                </p>
                <textarea
                  id="rsl-accessions"
                  name="accessions"
                  rows={4}
                  value={accession}
                  onChange={(e) => {
                    setAccession(e.target.value);
                    setTextareaSeq('');
                    if (errorText) setErrorText('');
                  }}
                  aria-describedby="rsl-acc-hint"
                  spellCheck={false}
                  autoCapitalize="none"
                  autoCorrect="off"
                  placeholder={'Q01883\nP0C510\nP0C432'}
                  className="sci-input w-full resize-y font-mono text-sm leading-6"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-[var(--muted)]">
                  Optional sequence retrieval check before starting the job
                </span>
                <button
                  type="button"
                  onClick={handleFetchAccessions}
                  disabled={fetchingAcc}
                  className="btn-outline py-2 px-4 text-sm"
                >
                  {fetchingAcc ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Database className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{fetchingAcc ? 'Retrieving FASTA…' : 'Fetch & Preview FASTA'}</span>
                </button>
              </div>
            </div>
          )}

          {textareaSeq && inputMode !== 'paste' && (
            <div className="space-y-2 border-t border-[var(--line)] pt-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-bold text-[var(--cobalt)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {sequenceCount} FASTA sequence{sequenceCount === 1 ? '' : 's'} ready for
                    submission
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setTextareaSeq('')}
                  className="text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  Clear preview
                </button>
              </div>
              <textarea
                rows={6}
                value={textareaSeq}
                onChange={(e) => setTextareaSeq(e.target.value)}
                aria-label="Fetched FASTA preview"
                spellCheck={false}
                className="sci-input w-full resize-y bg-white font-mono text-sm leading-6"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--line-strong)] bg-[var(--cobalt-soft)] px-4 py-3 text-sm text-[var(--ink-secondary)]">
            <span>
              Screening whole-genome rice assemblies (&gt;10,000 proteins)? Run the standalone CLI
              locally.
            </span>
            <Link href="/download" className="font-bold text-[var(--cobalt)] hover:underline">
              Download CLI Package →
            </Link>
          </div>
        </section>

        {/* Step 02: Classification Depth & Feature Descriptor */}
        <section aria-labelledby="step2-heading" className="space-y-6">
          <div className="flex items-baseline gap-3 border-b border-[var(--line-strong)] pb-3.5">
            <span className="font-mono text-base font-bold text-[var(--accent)]">02</span>
            <h2 id="step2-heading" className="text-xl font-bold text-[var(--ink)]">
              Classification depth &amp; prediction strategy
            </h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr]">
            {/* Cumulative Hierarchy Depth */}
            <fieldset className="space-y-3">
              <legend className="sr-only">Cumulative localization tier</legend>
              <div className="flex items-center justify-between">
                <span aria-hidden="true" className="text-base font-bold text-[var(--ink)]">
                  Cumulative localization tier
                </span>
                <button
                  type="button"
                  onClick={() => levelDialogRef.current?.showModal()}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                  <span>About levels</span>
                </button>
              </div>

              <div className="divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--line-strong)] bg-white">
                {LEVEL_OPTIONS.map((opt) => {
                  const active = predictionLevel === opt.value;
                  return (
                    <label
                      key={opt.value}
                      className={`flex cursor-pointer items-start gap-3.5 px-4 py-4 transition ${
                        active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="predictionLevel"
                        value={opt.value}
                        checked={active}
                        onChange={() => setPredictionLevel(opt.value)}
                        className="mt-1 h-4.5 w-4.5 shrink-0 accent-[var(--accent)]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[15px] font-bold text-[var(--ink)] sm:text-base">
                            {opt.title}
                          </span>
                          <span className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-xs font-bold uppercase text-[var(--accent)]">
                            {opt.scopeBadge}
                          </span>
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-[var(--muted)]">
                          {opt.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Fast vs Sensitive Feature Strategy */}
            <fieldset className="space-y-3">
              <legend className="sr-only">Prediction strategy</legend>
              <div className="flex items-center justify-between">
                <span aria-hidden="true" className="text-base font-bold text-[var(--ink)]">
                  Prediction strategy
                </span>
                <button
                  type="button"
                  onClick={() => strategyDialogRef.current?.showModal()}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                  <span>About strategies</span>
                </button>
              </div>

              <div className="divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--line-strong)] bg-white">
                <label
                  className={`flex cursor-pointer items-start gap-3.5 px-4 py-4 transition ${
                    predMethod === 'fast'
                      ? 'bg-[var(--accent-soft)]'
                      : 'hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="predMethod"
                    value="fast"
                    checked={predMethod === 'fast'}
                    onChange={() => setPredMethod('fast')}
                    className="mt-1 h-4.5 w-4.5 shrink-0 accent-[var(--accent)]"
                  />
                  <span>
                    <span className="block text-[15px] font-bold text-[var(--ink)] sm:text-base">
                      Fast · DPCP Vector (400 features)
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-[var(--muted)]">
                      Dipeptide composition encoding for rapid large-batch rice proteome annotation.
                    </span>
                  </span>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3.5 px-4 py-4 transition ${
                    predMethod === 'sensitive'
                      ? 'bg-[var(--accent-soft)]'
                      : 'hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="predMethod"
                    value="sensitive"
                    checked={predMethod === 'sensitive'}
                    onChange={() => setPredMethod('sensitive')}
                    className="mt-1 h-4.5 w-4.5 shrink-0 accent-[var(--accent)]"
                  />
                  <span>
                    <span className="block text-[15px] font-bold text-[var(--ink)] sm:text-base">
                      Sensitive · TPC Vector (8,000 features)
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-[var(--muted)]">
                      Tripeptide composition encoding for maximum localization sensitivity.
                    </span>
                  </span>
                </label>
              </div>
            </fieldset>
          </div>
        </section>

        {/* Step 03: Verification & Launch */}
        <section aria-labelledby="step3-heading" className="space-y-5 border-t border-[var(--line-strong)] pt-6">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-base font-bold text-[var(--accent)]">03</span>
            <h2 id="step3-heading" className="text-xl font-bold text-[var(--ink)]">
              Verification &amp; execution
            </h2>
          </div>

          <TurnstileWidget
            siteKey={TURNSTILE_SITE_KEY}
            onToken={setTurnstileToken}
            onRequirementChange={setTurnstileRequired}
            resetKey={turnstileResetKey}
          />

          {errorText && (
            <div
              ref={errorAlertRef}
              tabIndex={-1}
              role="alert"
              aria-live="assertive"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-[var(--danger-soft)] px-4 py-3.5 text-sm text-[var(--danger)]"
            >
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>{errorText}</span>
            </div>
          )}

          {submitting && (
            <div
              className="space-y-3 rounded-xl border border-[var(--line-strong)] bg-white px-5 py-4"
              role="status"
              aria-live="polite"
            >
              <div className="flex items-center gap-2.5 text-sm font-bold text-[var(--accent)]">
                <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                <span>{jobStatusText}</span>
              </div>
              <p className="text-sm leading-6 text-[var(--muted)]">
                Status is polled automatically every 3 seconds; your browser navigates to the
                Results report upon completion.
              </p>
              {jobReceipt && (
                <div className="space-y-2 border-t border-[var(--line)] pt-3">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--cobalt)]">
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                    <span>Private 30-Day Results Link ({jobReceipt.jobId})</span>
                  </div>
                  <div className="flex gap-2.5">
                    <input
                      readOnly
                      value={jobReceipt.url}
                      aria-label="Bookmarkable results URL"
                      className="sci-input min-w-0 flex-1 py-2 px-3 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void navigator.clipboard.writeText(jobReceipt.url).then(() => {
                          setLinkCopied(true);
                          window.setTimeout(() => setLinkCopied(false), 1800);
                        })
                      }
                      className="btn-outline py-2 px-3.5 text-sm"
                    >
                      {linkCopied ? (
                        <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{linkCopied ? 'Copied' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3.5">
            <button type="submit" disabled={submitting} className="btn-primary py-3.5 px-7 text-base">
              {submitting ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                  <span>Monitoring Analysis…</span>
                </>
              ) : (
                <>
                  <Play className="h-4.5 w-4.5 fill-current" aria-hidden="true" />
                  <span>Run Rice Localization Prediction</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={submitting}
              className="btn-outline py-3.5 px-5 text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Form</span>
            </button>
          </div>
        </section>
      </form>

      {/* Compact Reference Line */}
      <section
        aria-labelledby="rsl-pred-citation"
        className="border-t border-[var(--line-strong)] pt-6 text-sm text-[var(--ink-secondary)]"
      >
        <span id="rsl-pred-citation" className="font-bold text-[var(--ink)]">
          Citation:{' '}
        </span>
        Duhan, N., &amp; Kaundal, R. (2025). RSLpred2: An Integrated Web Server for the Annotation
        of Rice Proteome Subcellular Localization Using Deep Learning. <em>Rice</em>, 18, 58.{' '}
        <a
          href="https://doi.org/10.1186/s12284-025-00767-7"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-[var(--accent)] hover:underline"
        >
          <span>DOI: 10.1186/s12284-025-00767-7</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>

      {/* Native Modal Dialog 1: Prediction Levels */}
      <dialog
        ref={levelDialogRef}
        closedby="any"
        aria-labelledby="rsl-level-dialog-title"
        className="sci-dialog"
      >
        <div className="space-y-4 p-6">
          <div className="border-b border-[var(--line)] pb-3">
            <p className="sci-kicker">RSLpred-2.0 Classification Depth</p>
            <h1 id="rsl-level-dialog-title" className="mt-1 text-xl font-bold text-[var(--ink)]">
              Four-level rice subcellular localization hierarchy
            </h1>
          </div>
          <div className="space-y-3 text-sm leading-6 text-[var(--ink-secondary)]">
            <p>
              <strong className="text-[var(--ink)]">Level I:</strong> Primary binary classification
              routing each query protein into single-compartment or dual-compartment localization.
            </p>
            <p>
              <strong className="text-[var(--ink)]">Level II (10 Single Classes):</strong> Assigns
              single-localized rice proteins into Vacuole, Cytoplasm, Peroxisome, Golgi, Endoplasmic
              Reticulum, Membrane, Secreted, Cell Wall/Cell, Mitochondria, or Plastid.
            </p>
            <p>
              <strong className="text-[var(--ink)]">Level III (6 Dual Pairs):</strong> Resolves
              dual-localized rice proteins into Plastid &amp; Mitochondria, Nucleus &amp; Cytoplasm,
              Cytoplasm &amp; Membrane, ER &amp; Membrane, Golgi &amp; Membrane, or Membrane &amp;
              Mitochondria.
            </p>
            <p>
              <strong className="text-[var(--ink)]">Level IV (Membrane Topology):</strong>{' '}
              Sub-classifies predicted membrane proteins into Single-Pass or Multi-Pass
              transmembrane architecture.
            </p>
          </div>
          <form method="dialog" className="border-t border-[var(--line)] pt-3 text-right">
            <button type="submit" autoFocus className="btn-primary py-2 px-5 text-sm">
              Close
            </button>
          </form>
        </div>
      </dialog>

      {/* Native Modal Dialog 2: Model Strategies */}
      <dialog
        ref={strategyDialogRef}
        closedby="any"
        aria-labelledby="rsl-strategy-dialog-title"
        className="sci-dialog"
      >
        <div className="space-y-4 p-6">
          <div className="border-b border-[var(--line)] pb-3">
            <p className="sci-kicker">Prediction Strategy</p>
            <h1 id="rsl-strategy-dialog-title" className="mt-1 text-xl font-bold text-[var(--ink)]">
              Fast (DPCP) vs. Sensitive (TPC) strategies
            </h1>
          </div>
          <div className="space-y-3 text-sm leading-6 text-[var(--ink-secondary)]">
            <p>
              <strong className="text-[var(--ink)]">Fast Strategy (DPCP · 400 features):</strong>{' '}
              Uses Dipeptide Amino-Acid Composition descriptors for rapid turnaround across large
              sets of <em>Oryza sativa</em> protein sequences.
            </p>
            <p>
              <strong className="text-[var(--ink)]">
                Sensitive Strategy (TPC · 8,000 features):
              </strong>{' '}
              Uses Tripeptide Amino-Acid Composition descriptors for maximum sensitivity on smaller
              candidate lists at slightly longer runtime.
            </p>
          </div>
          <form method="dialog" className="border-t border-[var(--line)] pt-3 text-right">
            <button type="submit" autoFocus className="btn-primary py-2 px-5 text-sm">
              Close
            </button>
          </form>
        </div>
      </dialog>
    </div>
  );
}
